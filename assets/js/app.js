/* LaravelQuest — powłoka, routing, widoki i interakcje */
(function () {
    'use strict';

    var LQ = window.LARAVELQUEST;
    var I = window.LQIcons;
    var I18n = window.LQI18n || { t: function (pl) { return pl; }, lang: 'pl' };
    function tr(pl, en) { return I18n.t(pl, en); }
    function locale() { return I18n.lang === 'en' ? 'en' : 'pl'; }
    var Store = LQ.Store;
    var app = document.getElementById('app');
    var toastEl = document.getElementById('toast');
    var toastTimer = null;
    var tocObserver = null;
    var searchIndex = null;
    var searchState = { results: [], selected: 0 };
    var cheatFilter = { category: 'all', query: '' };
    var glossaryFilter = { category: 'all', query: '' };

    var CALL_TONES = {
        why: { icon: 'bulb', label: ['Dlaczego to ważne', 'Why it matters'] },
        tip: { icon: 'sparkles', label: ['Wskazówka', 'Tip'] },
        warn: { icon: 'alert', label: ['Uwaga', 'Note'] },
        danger: { icon: 'alert', label: ['Ryzyko', 'Risk'] },
        info: { icon: 'info', label: ['Kontekst', 'Context'] }
    };

    /* ---------- Pomocnicze ---------- */
    function esc(value) { return LQ.escape(value); }
    function icon(name, cls) { return I.icon(name, cls); }

    function plural(n, one, few, many, enOne, enMany) {
        if (I18n.lang === 'en') return n === 1 ? (enOne || one) : (enMany || few);
        if (n === 1) return one;
        var rest = n % 10;
        var tens = n % 100;
        if (rest >= 2 && rest <= 4 && (tens < 10 || tens >= 20)) return few;
        return many;
    }

    function fold(value) {
        return String(value == null ? '' : value)
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/ł/g, 'l')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function toast(message) {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
    }

    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(function () {
                toast(tr('Skopiowano do schowka', 'Copied to clipboard'));
            }).catch(function () { fallbackCopy(text); });
            return;
        }
        fallbackCopy(text);
    }

    function fallbackCopy(text) {
        var area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.top = '-1000px';
        document.body.appendChild(area);
        area.select();
        try {
            document.execCommand('copy');
            toast(tr('Skopiowano do schowka', 'Copied to clipboard'));
        } catch (error) {
            toast(tr('Nie udało się skopiować', 'Could not copy'));
        }
        document.body.removeChild(area);
    }

    function levelBadge(level) {
        var data = LQ.levels[level] || LQ.levels.start;
        return '<span class="badge badge-' + data.tone + '">' + esc(data.label) + '</span>';
    }

    function moduleStyle(module) {
        var hex = String(module.color || '#f59e0b').replace('#', '');
        if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
        var num = parseInt(hex, 16);
        var rgb = [(num >> 16) & 255, (num >> 8) & 255, num & 255].join(',');
        return '--module-color:' + module.color + ';--module-rgb:' + rgb + ';';
    }

    function currentRoute() {
        var raw = (location.hash || '').replace(/^#\/?/, '');
        var parts = raw.split('/').filter(Boolean).map(function (part) {
            try { return decodeURIComponent(part); } catch (error) { return part; }
        });
        if (!parts.length) return { name: 'dashboard' };
        if (parts[0] === 'lekcja' && parts[1]) return { name: 'lesson', id: parts[1] };
        if (parts[0] === 'modul' && parts[1]) return { name: 'module', id: parts[1] };
        if (parts[0] === 'sciezka') return { name: 'path' };
        if (parts[0] === 'sciaga') return { name: 'cheatsheet' };
        if (parts[0] === 'slownik') return { name: 'glossary' };
        return { name: 'notfound' };
    }

    /* ---------- Kolorowanie kodu ---------- */
    var PHP_WORDS = 'abstract|and|array|as|break|callable|case|catch|class|clone|const|continue|declare|default|do|echo|else|elseif|empty|enddeclare|endfor|endforeach|endif|endswitch|endwhile|enum|extends|final|finally|fn|for|foreach|function|global|goto|if|implements|include|include_once|instanceof|insteadof|interface|isset|list|match|namespace|new|or|print|private|protected|public|readonly|require|require_once|return|static|switch|throw|trait|try|unset|use|var|while|xor|yield|true|false|null|void|int|float|string|bool|iterable|object|mixed|never|self|parent';
    var JS_WORDS = 'const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|super|this|import|export|from|default|try|catch|finally|throw|async|await|yield|typeof|instanceof|in|of|delete|void|true|false|null|undefined|static|get|set';

    function rulesFor(lang) {
        var rules = [];
        if (lang === 'bash' || lang === 'shell' || lang === 'sh') {
            rules.push({ re: '#[^\\n]*', cls: 'comment' });
            rules.push({ re: "'(?:[^']*)'|\"(?:\\\\.|[^\"\\\\])*\"", cls: 'string' });
            rules.push({ re: '\\$\\{[^}]+\\}|\\$[A-Za-z_]\\w*', cls: 'var' });
            rules.push({ re: '--?[A-Za-z][\\w-]*', cls: 'flag' });
            rules.push({ re: '\\b(?:php|artisan|composer|npm|npx|node|git|cd|cp|mv|rm|mkdir|touch|curl|docker|sail|pint|test|build|run|install)\\b', cls: 'keyword' });
            rules.push({ re: '\\b\\d+(?:\\.\\d+)?\\b', cls: 'number' });
            return rules;
        }

        var js = lang === 'js' || lang === 'javascript' || lang === 'vue';
        var words = js ? JS_WORDS : PHP_WORDS;

        if (lang === 'blade') rules.push({ re: '\\{\\{--[\\s\\S]*?--\\}\\}', cls: 'comment' });
        rules.push({ re: '\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*', cls: 'comment' });
        rules.push({ re: "'(?:\\\\.|[^'\\\\])*'|\"(?:\\\\.|[^\"\\\\])*\"|`(?:\\\\.|[^`\\\\])*`", cls: 'string' });
        if (lang === 'blade') rules.push({ re: '@[A-Za-z_]\\w*', cls: 'directive' });
        if (!js) rules.push({ re: '\\$[A-Za-z_]\\w*', cls: 'var' });
        if (lang === 'blade') rules.push({ re: '\\{\\{|\\}\\}|\\{!!|!!\\}', cls: 'echo' });
        if (lang === 'vue') rules.push({ re: '(?:v-|x-)[a-z][\\w.:-]*|@[a-z][\\w.:-]*|:[a-z][\\w.:-]*', cls: 'directive' });
        rules.push({ re: '\\b(?:' + words + ')\\b', cls: 'keyword' });
        rules.push({ re: '->|::|=>|\\?\\?|\\+=|===|!==', cls: 'op' });
        rules.push({ re: '\\b\\d+(?:\\.\\d+)?\\b', cls: 'number' });
        rules.push({ re: '[A-Za-z_]\\w*(?=\\s*\\()', cls: 'fn' });
        rules.push({ re: '\\b[A-Z][A-Za-z0-9_]*\\b', cls: 'type' });
        return rules;
    }

    function highlight(code, lang) {
        var language = String(lang || 'php').toLowerCase();
        var rules = rulesFor(language);
        var parts = rules.map(function (rule) { return '(' + rule.re + ')'; });
        var regex = new RegExp(parts.join('|'), 'g');
        var out = '';
        var last = 0;
        var match;
        while ((match = regex.exec(code)) !== null) {
            out += esc(code.slice(last, match.index));
            var cls = 'op';
            for (var g = 1; g < match.length; g += 1) {
                if (match[g] !== undefined) { cls = rules[g - 1].cls; break; }
            }
            out += '<span class="tok tok-' + cls + '">' + esc(match[0]) + '</span>';
            last = match.index + match[0].length;
        }
        out += esc(code.slice(last));
        return out;
    }

    /* ---------- Powłoka ---------- */
    function shellHtml() {
        return '' +
            '<div class="shell" id="shell">' +
                '<div class="scrim" data-scrim></div>' +
                '<aside class="sidebar" aria-label="' + esc(tr('Nawigacja', 'Navigation')) + '">' +
                    '<a class="brand" href="#/">' + I.logo() +
                        '<span class="brand-text"><span class="brand-name">Laravel<em>Quest</em></span>' +
                        '<span class="brand-tag">' + esc(tr('Teoria, która zostaje', 'Theory that sticks')) + '</span></span>' +
                    '</a>' +
                    '<div class="side-scroll">' +
                        '<div class="nav-section">' + esc(tr('Nauka', 'Learn')) + '</div>' +
                        '<nav class="nav" data-nav-main>' +
                            navLink('#/', tr('Pulpit', 'Dashboard'), 'dashboard', 'dashboard') +
                            navLink('#/sciezka', tr('Ścieżka nauki', 'Learning path'), 'path', 'path') +
                            navLink('#/sciaga', tr('Ściągawka', 'Cheatsheet'), 'terminal', 'cheatsheet') +
                            navLink('#/slownik', tr('Słownik pojęć', 'Glossary'), 'bookOpen', 'glossary') +
                        '</nav>' +
                        '<div class="nav-section nav-section-row"><span>' + esc(tr('Moduły', 'Modules')) + '</span><span class="nav-count">' + LQ.modules.length + '</span></div>' +
                        '<nav class="nav nav-modules" data-nav-modules></nav>' +
                    '</div>' +
                    '<div class="sidebar-foot">' +
                        '<div class="side-progress">' +
                            '<div class="side-progress-head"><span>' + esc(tr('Twój postęp', 'Your progress')) + '</span><strong data-side-pct>0%</strong></div>' +
                            '<div class="progress"><span class="progress-fill" data-side-bar style="width:0%"></span></div>' +
                            '<div class="side-progress-foot"><span data-side-count>0 / 0 ' + esc(tr('lekcji', 'lessons')) + '</span><span data-side-time>0 min</span></div>' +
                        '</div>' +
                        '<div class="side-actions">' +
                            '<button class="side-reset" type="button" data-reset>' + esc(tr('Resetuj postęp', 'Reset progress')) + '</button>' +
                            '<button class="icon-btn" type="button" data-theme-toggle aria-label="' + esc(tr('Przełącz motyw', 'Toggle theme')) + '">' + icon('moon') + '</button>' +
                        '</div>' +
                        '<div class="side-version">' + esc(tr('v1.0 · Laravel 11/12 · bez emulacji', 'v1.0 · Laravel 11/12 · no emulation')) + '</div>' +
                    '</div>' +
                '</aside>' +
                '<div class="workspace">' +
                    '<header class="topbar">' +
                        '<div class="topbar-left">' +
                            '<button class="icon-btn menu-btn" type="button" data-menu aria-label="' + esc(tr('Otwórz menu', 'Open menu')) + '">' + icon('menu') + '</button>' +
                            '<div class="crumbs" data-crumbs></div>' +
                        '</div>' +
                        '<div class="topbar-right">' +
                            '<button class="search-trigger" type="button" data-search aria-label="' + esc(tr('Szukaj w całej platformie… Ctrl K', 'Search the whole platform… Ctrl K')) + '">' +
                                icon('search') + '<span>' + esc(tr('Szukaj w całej platformie…', 'Search the whole platform…')) + '</span> <span class="kbd">Ctrl K</span>' +
                            '</button>' +
                            '<div class="lang-switch" role="group" aria-label="' + esc(tr('Język', 'Language')) + '">' +
                                '<button class="lang-btn" type="button" data-lang-btn="pl" lang="pl">PL</button>' +
                                '<button class="lang-btn" type="button" data-lang-btn="en" lang="en">EN</button>' +
                            '</div>' +
                            '<button class="icon-btn" type="button" data-theme-toggle aria-label="' + esc(tr('Przełącz motyw', 'Toggle theme')) + '">' + icon('moon') + '</button>' +
                        '</div>' +
                        '<div class="readbar" aria-hidden="true"><span data-readbar></span></div>' +
                    '</header>' +
                    '<main id="main" class="main" tabindex="-1"></main>' +
                    '<footer class="site-foot">' +
                        '<span>' + esc(tr('LaravelQuest · materiał referencyjny dla Laravela 11/12', 'LaravelQuest · reference material for Laravel 11/12')) + '</span>' +
                        '<span>' + esc(tr('Bez sandboxa i quizów — praktyka we własnym projekcie.', 'No sandbox or quizzes — practise in your own project.')) + '</span>' +
                    '</footer>' +
                '</div>' +
            '</div>';
    }

    function navLink(href, label, iconName, routeName) {
        return '<a class="nav-link" href="' + href + '" data-route="' + routeName + '">' +
            icon(iconName) + '<span>' + esc(label) + '</span></a>';
    }

    function renderSidebarModules() {
        var nav = document.querySelector('[data-nav-modules]');
        if (!nav) return;
        nav.innerHTML = LQ.modules.map(function (module) {
            var lessons = LQ.lessonsIn(module.id);
            var done = Store.moduleDone(module.id);
            var dots = lessons.map(function (lesson) {
                return '<i class="nav-dot' + (Store.isComplete(lesson.id) ? ' on' : '') + '"></i>';
            }).join('');
            return '<a class="nav-module" href="#/modul/' + module.id + '" data-module="' + module.id + '">' +
                '<span class="nav-num">' + module.num + '</span>' +
                '<span class="nav-module-title">' + esc(module.title) + '</span>' +
                '<span class="nav-dots" title="' + done + tr(' z ', ' of ') + lessons.length + '">' + dots + '</span>' +
            '</a>';
        }).join('');
    }

    function updateSidebar() {
        var stats = Store.stats();
        var pct = document.querySelector('[data-side-pct]');
        var bar = document.querySelector('[data-side-bar]');
        var count = document.querySelector('[data-side-count]');
        var time = document.querySelector('[data-side-time]');
        if (pct) pct.textContent = stats.percent + '%';
        if (bar) bar.style.width = stats.percent + '%';
        if (count) count.textContent = stats.done + ' / ' + stats.total + ' ' + tr('lekcji', 'lessons');
        if (time) time.textContent = Math.round(stats.minutesDone) + ' min';
        renderSidebarModules();
        updateActiveNav();
        updateThemeButtons();
    }

    function updateActiveNav() {
        var route = currentRoute();
        document.querySelectorAll('[data-route]').forEach(function (link) {
            var key = link.getAttribute('data-route');
            var active = (key === 'dashboard' && route.name === 'dashboard') ||
                (key === 'path' && route.name === 'path') ||
                (key === 'cheatsheet' && route.name === 'cheatsheet') ||
                (key === 'glossary' && route.name === 'glossary');
            link.classList.toggle('active', active);
            if (active) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
        document.querySelectorAll('[data-module]').forEach(function (link) {
            var active = route.name === 'module' && route.id === link.getAttribute('data-module');
            var lessonRoute = route.name === 'lesson' ? LQ.findLesson(route.id) : null;
            if (lessonRoute && lessonRoute.module === link.getAttribute('data-module')) active = true;
            link.classList.toggle('active', active);
        });
    }

    function updateThemeButtons() {
        var theme = document.documentElement.getAttribute('data-theme');
        document.querySelectorAll('[data-theme-toggle]').forEach(function (button) {
            button.innerHTML = icon(theme === 'light' ? 'moon' : 'sun');
            button.setAttribute('aria-label', theme === 'light' ? tr('Włącz ciemny motyw', 'Switch to dark theme') : tr('Włącz jasny motyw', 'Switch to light theme'));
        });
    }

    function setCrumbs(parts) {
        var el = document.querySelector('[data-crumbs]');
        if (!el) return;
        el.innerHTML = parts.map(function (part, index) {
            var isLast = index === parts.length - 1;
            var content = isLast
                ? '<span class="current">' + esc(part.label) + '</span>'
                : '<a href="' + part.href + '">' + esc(part.label) + '</a>';
            var sep = index > 0 ? '<span class="sep">/</span>' : '';
            return sep + content;
        }).join('');
    }

    /* ---------- Bloki lekcji ---------- */
    function renderCode(block) {
        var notes = Array.isArray(block.notes) ? block.notes : [];
        var notesHtml = '';
        if (notes.length) {
            notesHtml = '<div class="code-notes">' +
                '<div class="code-notes-title">' + icon('list') + tr('Co robi ten kod', 'What this code does') + '</div>' +
                '<dl>' + notes.map(function (note) {
                    return '<div class="code-note"><dt>' + esc(note.label) + '</dt><dd>' + note.text + '</dd></div>';
                }).join('') + '</dl></div>';
        }
        return '<div class="code-block">' +
            '<div class="code-bar">' +
                '<span class="code-dots"><i></i><i></i><i></i></span>' +
                '<span class="code-file">' + icon('file') + '<span>' + esc(block.file || tr('przykład', 'example')) + '</span></span>' +
                '<span class="code-lang">' + esc(block.lang || 'php') + '</span>' +
                '<button class="code-copy" type="button" data-copy-code aria-label="' + esc(tr('Kopiuj kod', 'Copy code')) + '">' + icon('copy') + '<span>' + esc(tr('Kopiuj', 'Copy')) + '</span></button>' +
            '</div>' +
            '<pre class="code-pre"><code>' + highlight(block.code || '', block.lang) + '</code></pre>' +
            notesHtml +
            (block.note ? '<div class="code-footnote">' + icon('info') + '<div>' + block.note + '</div></div>' : '') +
        '</div>';
    }

    function renderTerminal(block) {
        var entries = Array.isArray(block.entries) ? block.entries : [];
        var body = entries.map(function (entry) {
            var cmd = typeof entry === 'string' ? entry : (entry.cmd || '');
            var out = typeof entry === 'string' ? '' : (entry.out || '');
            return '<div class="term-entry">' +
                '<div class="term-cmd"><span class="term-prompt">$</span><code>' + esc(cmd) + '</code>' +
                    '<button class="term-copy" type="button" data-copy-cmd aria-label="' + esc(tr('Kopiuj polecenie', 'Copy command')) + '">' + icon('copy') + '</button>' +
                '</div>' +
                (out ? '<pre class="term-out">' + esc(out) + '</pre>' : '') +
            '</div>';
        }).join('');
        return '<div class="term">' +
            '<div class="term-bar">' +
                '<span class="term-dots"><i></i><i></i><i></i></span>' +
                '<span class="term-title">Terminal</span>' +
                '<button class="term-copy-all" type="button" data-copy-term aria-label="' + esc(tr('Kopiuj wszystkie polecenia', 'Copy all commands')) + '">' + icon('copy') + '<span>' + esc(tr('Kopiuj', 'Copy')) + '</span></button>' +
            '</div>' +
            '<div class="term-body">' + body + '</div>' +
            (block.note ? '<div class="term-foot">' + block.note + '</div>' : '') +
        '</div>';
    }

    function renderBlock(block, lesson, index) {
        var id = 'blk-' + lesson.id + '-' + index;
        var showTitle = block.title && block.kind !== 'checklist' && block.kind !== 'recap';
        var title = showTitle ? '<h2 class="block-title">' + esc(block.title) + '</h2>' : '';
        var inner = '';

        if (block.kind === 'prose') {
            inner = '<div class="prose">' + block.html + '</div>';
        } else if (block.kind === 'code') {
            inner = renderCode(block);
        } else if (block.kind === 'terminal') {
            inner = renderTerminal(block);
        } else if (block.kind === 'table') {
            var head = (block.head || []).map(function (cell) { return '<th>' + cell + '</th>'; }).join('');
            var rows = (block.rows || []).map(function (row) {
                return '<tr>' + row.map(function (cell) { return '<td>' + cell + '</td>'; }).join('') + '</tr>';
            }).join('');
            inner = '<div class="table-wrap"><div class="table-scroll"><table class="table"><thead><tr>' + head +
                '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
                (block.note ? '<div class="table-note">' + icon('info') + '<div>' + block.note + '</div></div>' : '') + '</div>';
        } else if (block.kind === 'callout') {
            var tone = CALL_TONES[block.tone] ? block.tone : 'info';
            var meta = CALL_TONES[tone];
            inner = '<div class="callout callout-' + tone + '">' +
                '<span class="callout-icon">' + icon(meta.icon) + '</span>' +
                '<div class="callout-body">' +
                    '<div class="callout-title">' + esc(block.title || tr(meta.label[0], meta.label[1])) + '</div>' +
                    '<div class="callout-text">' + block.html + '</div>' +
                '</div></div>';
        } else if (block.kind === 'steps') {
            inner = '<div class="steps">' +
                '<ol>' + (block.items || []).map(function (item, i) {
                    return '<li><span class="step-num">' + String(i + 1).padStart(2, '0') + '</span><div class="step-text">' + item + '</div></li>';
                }).join('') + '</ol>' +
                (block.note ? '<div class="steps-note">' + icon('bulb') + '<div>' + block.note + '</div></div>' : '') + '</div>';
        } else if (block.kind === 'checklist') {
            var checks = Store.checksFor(lesson.id);
            var doneCount = (block.items || []).filter(function (item, i) { return checks[i]; }).length;
            inner = '<div class="checklist" data-checklist="' + lesson.id + '">' +
                '<div class="checklist-head"><span class="checklist-title">' + icon('checkCircle') + esc(block.title || tr('Checklista', 'Checklist')) + '</span>' +
                '<span class="checklist-count" data-check-count>' + doneCount + ' / ' + (block.items || []).length + '</span></div>' +
                '<div class="checklist-items">' +
                    (block.items || []).map(function (item, i) {
                        return '<label class="check-item"><input type="checkbox" data-check="' + i + '"' + (checks[i] ? ' checked' : '') + '>' +
                            '<span class="check-box">' + icon('check') + '</span>' +
                            '<span class="check-text">' + item + '</span></label>';
                    }).join('') +
                '</div></div>';
        } else if (block.kind === 'cards') {
            inner = '<div class="card-grid">' + (block.items || []).map(function (item) {
                return '<div class="mini-card"><span class="mini-icon">' + icon(item.icon || 'sparkles') + '</span>' +
                    '<h3>' + esc(item.title) + '</h3><div class="mini-text">' + item.html + '</div></div>';
            }).join('') + '</div>';
        } else if (block.kind === 'compare') {
            inner = '<div class="compare">' +
                compareSide(block.left, 'good') +
                compareSide(block.right, 'bad') +
                (block.note ? '<div class="compare-note">' + icon('info') + '<div>' + block.note + '</div></div>' : '') +
            '</div>';
        } else if (block.kind === 'recap') {
            inner = '<div class="recap">' +
                '<div class="recap-head">' + icon('sparkles') + '<span>' + esc(block.title || tr('Zapamiętaj', 'Remember')) + '</span></div>' +
                '<ul class="recap-list">' + (block.items || []).map(function (item) {
                    return '<li>' + icon('check') + '<span>' + item + '</span></li>';
                }).join('') + '</ul></div>';
        }

        return '<section class="block block-' + block.kind + '" id="' + id + '">' + title + inner + '</section>';
    }

    function compareSide(side, fallbackTone) {
        side = side || {};
        var tone = side.tone || fallbackTone;
        return '<div class="compare-side compare-' + tone + '">' +
            '<div class="compare-head">' + icon(tone === 'good' ? 'checkCircle' : 'alert') + esc(side.title || '') + '</div>' +
            '<div class="compare-body">' + (side.html || '') + '</div>' +
        '</div>';
    }

    function renderToc(lesson) {
        var links = lesson.blocks.map(function (block, index) {
            if (!block.title) return '';
            return '<a href="#blk-' + lesson.id + '-' + index + '" data-target="blk-' + lesson.id + '-' + index + '">' +
                esc(block.title) + '</a>';
        }).join('');
        var module = LQ.moduleOf(lesson);
        return '<aside class="toc" aria-label="' + esc(tr('W tej lekcji', 'In this lesson')) + '">' +
            '<div class="toc-label">' + icon('list') + esc(tr('W tej lekcji', 'In this lesson')) + '</div>' +
            '<nav>' + links + '</nav>' +
            '<div class="toc-rule"></div>' +
            '<div class="toc-meta"><span>' + icon('layers') + esc(tr('Moduł ', 'Module ')) + module.num + '</span>' +
                '<span>' + icon('clock') + lesson.minutes + ' min</span></div>' +
            '<div class="lesson-progress-note">' + esc(tr('Postęp i checklisty zapisują się lokalnie w tej przeglądarce. Możesz wrócić do lekcji w każdej chwili.', 'Progress and checklists are saved locally in this browser. You can return to the lesson at any time.')) + '</div>' +
        '</aside>';
    }

    /* ---------- Pulpit ---------- */
    function dashboardView() {
        var stats = Store.stats();
        var next = Store.nextLesson();
        var last = Store.lastLesson();
        var cta = next || LQ.lessons[0] || null;
        var ctaLabel = stats.done > 0 ? tr('Kontynuuj naukę', 'Continue learning') : tr('Zacznij od fundamentów', 'Start with the fundamentals');

        var heroCode = highlight([
            '<?php',
            '',
            "Route::get('/posts', [PostController::class, 'index'])",
            "    ->middleware('auth')",
            "    ->name('posts.index');",
            '',
            tr('// 1. Router dopasowuje trasę', '// 1. Router matches the route'),
            tr('// 2. Middleware sprawdza sesję', '// 2. Middleware checks the session'),
            tr('// 3. Kontroler pobiera dane', '// 3. Controller fetches the data'),
            "$posts = Post::with('author')->latest()->paginate(12);",
            '',
            "return view('posts.index', compact('posts'));"
        ].join('\n'), 'php');

        var moduleCards = LQ.modules.map(function (module) {
            var lessons = LQ.lessonsIn(module.id);
            var done = Store.moduleDone(module.id);
            var pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
            return '<a class="module-card" href="#/modul/' + module.id + '" style="' + moduleStyle(module) + '">' +
                '<div class="module-card-top">' +
                    '<span class="module-icon">' + icon(module.icon) + '</span>' +
                    '<span class="module-num">' + esc(tr('MODUŁ', 'MODULE')) + ' <strong>' + module.num + '</strong></span>' +
                '</div>' +
                '<h3>' + esc(module.title) + '</h3>' +
                '<div class="module-tagline">' + esc(module.tagline) + '</div>' +
                '<p class="module-desc">' + esc(module.description) + '</p>' +
                '<div class="module-foot"><span>' + done + '/' + lessons.length + '</span>' +
                    '<span class="progress"><span class="progress-fill" style="width:' + pct + '%"></span></span>' +
                    '<span>' + pct + '%</span></div>' +
            '</a>';
        }).join('');

        return '<div class="view">' +
            '<section class="hero">' +
                '<div class="hero-copy">' +
                    '<span class="eyebrow">' + icon('sparkles') + esc(tr('Czysta teoria · przykłady · kontekst decyzji', 'Pure theory · examples · decision context')) + '</span>' +
                    '<h1>' + tr('Zrozum Laravela.<br><span class="accent">Pisz świadomie.</span>', 'Understand Laravel.<br><span class="accent">Write with intent.</span>') + '</h1>' +
                    '<p class="hero-lead">' + tr('Kompletny kurs teorii Laravela 11/12: <strong>jak działa framework, dlaczego podjął takie decyzje i co z tego wynika w praktyce</strong>. ', 'A complete Laravel 11/12 theory course: <strong>how the framework works, why it made the decisions it did and what follows from them in practice</strong>. ') +
                        esc(tr('Bez symulatora i bez sztucznych zadań — czytasz mechanizm, a potem sprawdzasz go we własnym projekcie.', 'No simulator and no artificial exercises — you read the mechanism, then verify it in your own project.')) + '</p>' +
                    '<div class="hero-actions">' +
                        '<a class="btn btn-primary" href="#/lekcja/' + (cta ? cta.id : '') + '">' + icon('arrowRight') + esc(ctaLabel) + '</a>' +
                        '<a class="btn btn-ghost" href="#/sciezka">' + icon('path') + esc(tr('Zobacz pełną ścieżkę', 'See the full path')) + '</a>' +
                    '</div>' +
                    '<div class="hero-meta">' +
                        '<span>' + icon('bookOpen') + stats.total + ' ' + esc(tr('lekcji', 'lessons')) + '</span>' +
                        '<span>' + icon('layers') + LQ.modules.length + ' ' + esc(tr('modułów', 'modules')) + '</span>' +
                        '<span>' + icon('clock') + '≈ ' + Math.round(stats.minutes / 60) + ' ' + esc(tr('h materiału', 'h of material')) + '</span>' +
                        '<span>' + icon('shield') + 'Laravel 11/12</span>' +
                    '</div>' +
                '</div>' +
                '<div class="hero-visual">' +
                    '<div class="hero-code">' +
                        '<div class="hero-code-bar"><span class="code-dots"><i></i><i></i><i></i></span>' +
                            '<span>' + esc(tr('cykl-zycia-requestu.php', 'request-lifecycle.php')) + '</span><span class="hero-code-tag">LIVE</span></div>' +
                        '<pre><code>' + heroCode + '</code></pre>' +
                        '<div class="hero-flow"><span>GET /posts</span>' + icon('chevronRight') +
                            '<span>Route</span>' + icon('chevronRight') + '<span>Middleware</span>' + icon('chevronRight') +
                            '<span>Controller</span>' + icon('chevronRight') + '<span class="ok">200 OK</span></div>' +
                    '</div>' +
                    '<span class="hero-orbit hero-orbit-a"></span>' +
                    '<span class="hero-orbit hero-orbit-b"></span>' +
                '</div>' +
            '</section>' +

            '<div class="stats">' +
                statCard(icon('checkCircle'), stats.done + ' <small>/ ' + stats.total + '</small>', tr('ukończone lekcje', 'lessons completed')) +
                statCard(icon('gauge'), stats.percent + '<small>%</small>', tr('postęp ścieżki', 'path progress')) +
                statCard(icon('layers'), String(LQ.modules.length), tr('modułów tematycznych', 'topic modules')) +
                statCard(icon('clock'), Math.round(stats.minutesDone) + ' <small>min</small>', tr('czasu nauki', 'study time')) +
            '</div>' +

            (stats.done > 0 && next ?
                '<div class="continue-card">' +
                    '<span class="continue-icon">' + icon('play') + '</span>' +
                    '<div class="continue-text">' +
                        '<div class="continue-kicker">' + esc(tr('Kontynuuj tam, gdzie skończyłeś', 'Continue where you left off')) + '</div>' +
                        '<div class="continue-title">' + esc(next.title) + '</div>' +
                        '<div class="continue-sub">' + esc(LQ.moduleOf(next).title) + ' · <span class="mono">' + next.minutes + ' min</span></div>' +
                    '</div>' +
                    '<a class="btn btn-soft btn-sm" href="#/lekcja/' + next.id + '">' + icon('arrowRight') + esc(tr('Wróć do lekcji', 'Back to the lesson')) + '</a>' +
                '</div>' : '') +

            (last && last.id !== (next ? next.id : '') ?
                '<div class="continue-card continue-last">' +
                    '<span class="continue-icon muted">' + icon('clock') + '</span>' +
                    '<div class="continue-text">' +
                        '<div class="continue-kicker">' + esc(tr('Ostatnio otwierane', 'Recently opened')) + '</div>' +
                        '<div class="continue-title">' + esc(last.title) + '</div>' +
                        '<div class="continue-sub">' + esc(LQ.moduleOf(last).title) + '</div>' +
                    '</div>' +
                    '<a class="btn btn-ghost btn-sm" href="#/lekcja/' + last.id + '">' + esc(tr('Otwórz', 'Open')) + '</a>' +
                '</div>' : '') +

            '<section class="section">' +
                '<div class="section-head">' +
                    '<div><span class="eyebrow">' + esc(tr('Program', 'Curriculum')) + '</span><h2>' + esc(tr('Dwanaście modułów, jedna historia', 'Twelve modules, one story')) + '</h2>' +
                    '<p>' + esc(tr('Od modelu mentalnego i routingu, przez dane i bezpieczeństwo, po API, frontend i produkcję. Każdy moduł kończy się konkretnym efektem.', 'From the mental model and routing, through data and security, to APIs, frontend and production. Every module ends with a concrete outcome.')) + '</p></div>' +
                    '<a class="section-link" href="#/sciezka">' + esc(tr('Pełna ścieżka', 'Full path')) + icon('arrowRight') + '</a>' +
                '</div>' +
                '<div class="module-grid">' + moduleCards + '</div>' +
            '</section>' +

            '<section class="section">' +
                '<div class="section-head"><div><span class="eyebrow">' + esc(tr('Zasady gry', 'Ground rules')) + '</span><h2>' + esc(tr('Jak uczyć się z LaravelQuest', 'How to learn with LaravelQuest')) + '</h2></div></div>' +
                '<div class="feature-grid">' + LQ.guidelines.map(function (guide) {
                    return '<div class="feature"><span class="icon-wrap">' + icon(guide.icon) + '</span>' +
                        '<h3>' + esc(guide.title) + '</h3><p>' + esc(guide.text) + '</p></div>';
                }).join('') + '</div>' +
            '</section>' +

            '<div class="note-strip">' + icon('info') +
                '<div>' + tr('<strong>Ta platforma niczego nie uruchamia.</strong> Nie ma sandboxa, edytora ani walidacji ćwiczeń. Dostajesz teorię, opisany kod i kryteria decyzji. Praktykę wykonujesz w środowisku, w którym naprawdę pracujesz.', '<strong>This platform does not run anything.</strong> There is no sandbox, editor or exercise validation. You get theory, annotated code and decision criteria. You practise in the environment where you actually work.') + '</div>' +
            '</div>' +
        '</div>';
    }

    function statCard(iconHtml, value, label) {
        return '<div class="stat"><span class="stat-icon">' + iconHtml + '</span>' +
            '<div class="stat-value">' + value + '</div><div class="stat-label">' + label + '</div></div>';
    }

    /* ---------- Ścieżka ---------- */
    function pathView() {
        var stats = Store.stats();
        var blocks = LQ.stages.map(function (stage) {
            var modulesHtml = stage.modules.map(function (moduleId) {
                var module = LQ.findModule(moduleId);
                if (!module) return '';
                var lessons = LQ.lessonsIn(module.id);
                var done = Store.moduleDone(module.id);
                var pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
                return '<div class="path-block" style="' + moduleStyle(module) + '">' +
                    '<div class="path-head">' +
                        '<span class="module-icon">' + icon(module.icon) + '</span>' +
                        '<div class="path-head-main">' +
                            '<div class="module-num">' + esc(tr('MODUŁ', 'MODULE')) + ' <strong>' + module.num + '</strong></div>' +
                            '<h3>' + esc(module.title) + '</h3>' +
                            '<p>' + esc(module.tagline) + '</p>' +
                        '</div>' +
                        '<div class="path-head-side">' +
                            '<span class="mono">' + done + '/' + lessons.length + ' · ' + pct + '%</span>' +
                            '<span class="progress"><span class="progress-fill" style="width:' + pct + '%"></span></span>' +
                            '<a class="section-link" href="#/modul/' + module.id + '">' + esc(tr('Otwórz', 'Open')) + icon('arrowRight') + '</a>' +
                        '</div>' +
                    '</div>' +
                    '<div class="lesson-list">' + lessons.map(function (lesson, index) {
                        return lessonRow(lesson, index);
                    }).join('') + '</div>' +
                '</div>';
            }).join('');
            return '<section class="stage">' +
                '<header class="stage-head">' +
                    '<span class="stage-num">' + stage.num + '</span>' +
                    '<div class="stage-copy"><h2>' + esc(stage.title) + '</h2><p>' + esc(stage.description) + '</p></div>' +
                    '<div class="stage-side"><span class="stage-icon">' + icon(stage.icon) + '</span>' +
                        '<span class="mono">' + stage.modules.length + ' ' + esc(plural(stage.modules.length, 'moduł', 'moduły', 'modułów', 'module', 'modules')) + '</span></div>' +
                '</header>' +
                '<div class="stage-body">' + modulesHtml + '</div>' +
            '</section>';
        }).join('');

        return '<div class="view">' +
            '<header class="page-head">' +
                '<div><span class="eyebrow">' + icon('path') + esc(tr('Kompletny program', 'Complete curriculum')) + '</span>' +
                    '<h1>' + tr('Ścieżka od fundamentów<br>do produkcji', 'Path from fundamentals<br>to production') + '</h1>' +
                    '<p>' + esc(tr('Przechodź moduły po kolei albo wskakuj w temat, który aktualnie rozwiązujesz. Każda lekcja kończy się checklistą, podsumowaniem i odnośnikami do praktyki.', 'Go through the modules in order or jump into the topic you are working on right now. Every lesson ends with a checklist, a recap and links to practice.')) + '</p></div>' +
                '<div class="head-count"><strong>' + stats.done + '/' + stats.total + '</strong><span>' + esc(tr('ukończone', 'completed')) + '</span></div>' +
            '</header>' +
            blocks +
        '</div>';
    }

    /* ---------- Moduł ---------- */
    function moduleView(module) {
        var lessons = LQ.lessonsIn(module.id);
        var done = Store.moduleDone(module.id);
        var pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
        var first = lessons.find(function (lesson) { return !Store.isComplete(lesson.id); }) || lessons[0];
        var minutes = lessons.reduce(function (sum, lesson) { return sum + lesson.minutes; }, 0);

        return '<div class="view" style="' + moduleStyle(module) + '">' +
            '<header class="module-hero">' +
                '<div class="module-hero-top">' +
                    '<span class="module-icon">' + icon(module.icon) + '</span>' +
                    '<div><div class="module-hero-kicker">' + esc(tr('Moduł', 'Module')) + ' <strong>' + module.num + '</strong> · ' + esc(module.tagline) + '</div>' +
                    '<h1>' + esc(module.title) + '</h1></div>' +
                '</div>' +
                '<p class="lead">' + esc(module.description) + '</p>' +
                '<div class="module-hero-meta">' +
                    levelBadge(module.level) +
                    '<span>' + icon('bookOpen') + ' ' + lessons.length + ' ' + esc(plural(lessons.length, 'lekcja', 'lekcje', 'lekcji', 'lesson', 'lessons')) + '</span>' +
                    '<span>' + icon('clock') + ' ' + minutes + ' min</span>' +
                    '<span class="progress"><span class="progress-fill" style="width:' + pct + '%"></span></span>' +
                    '<strong>' + done + ' / ' + lessons.length + '</strong>' +
                '</div>' +
                '<div class="outcome">' + icon('target') + '<div><strong>' + esc(tr('Efekt modułu:', 'Module outcome:')) + '</strong> <span>' + esc(module.outcome) + '</span></div></div>' +
            '</header>' +
            '<div class="section-head section-head-tight">' +
                '<div><span class="eyebrow">' + esc(tr('Lekcje', 'Lessons')) + '</span><h2>' + esc(tr('Plan modułu', 'Module plan')) + '</h2></div>' +
                (first ? '<a class="btn btn-primary btn-sm" href="#/lekcja/' + first.id + '">' + icon('arrowRight') +
                    esc(done ? tr('Kontynuuj moduł', 'Continue module') : tr('Zacznij moduł', 'Start module')) + '</a>' : '') +
            '</div>' +
            '<div class="lesson-list lesson-list-page">' + lessons.map(function (lesson, index) {
                return lessonRow(lesson, index);
            }).join('') + '</div>' +
        '</div>';
    }

    function lessonRow(lesson, index) {
        var done = Store.isComplete(lesson.id);
        return '<a class="lesson-row' + (done ? ' done' : '') + '" href="#/lekcja/' + lesson.id + '">' +
            '<span class="lesson-row-index">' + (done ? icon('check') : String(index + 1).padStart(2, '0')) + '</span>' +
            '<span class="lesson-row-main">' +
                '<span class="lesson-row-title">' + esc(lesson.title) + levelBadge(lesson.level) + '</span>' +
                '<span class="lesson-row-sum">' + esc(lesson.summary) + '</span>' +
            '</span>' +
            '<span class="lesson-row-side"><span>' + icon('clock') + ' ' + lesson.minutes + ' min</span>' +
                icon('chevronRight', 'lesson-row-chevron') + '</span>' +
        '</a>';
    }

    /* ---------- Lekcja ---------- */
    function lessonView(lesson) {
        var module = LQ.moduleOf(lesson);
        var lessons = LQ.lessonsIn(lesson.module);
        var moduleIndex = lessons.findIndex(function (item) { return item.id === lesson.id; });
        var prev = LQ.previousLesson(lesson.id);
        var next = LQ.nextLesson(lesson.id);
        var done = Store.isComplete(lesson.id);

        Store.setLastLesson(lesson.id);

        var blocks = lesson.blocks.map(function (block, index) {
            return renderBlock(block, lesson, index);
        }).join('');

        return '<div class="view view-lesson" style="' + moduleStyle(module) + '">' +
            '<header class="lesson-head">' +
                '<div class="lesson-kicker"><a href="#/modul/' + module.id + '">' + esc(tr('Moduł ', 'Module ')) + module.num + ' · ' + esc(module.title) + '</a>' +
                    '<span>·</span><span>' + esc(tr('Lekcja ', 'Lesson ')) + (moduleIndex + 1) + '/' + lessons.length + '</span></div>' +
                '<h1>' + esc(lesson.title) + '</h1>' +
                '<p class="lesson-lead">' + (lesson.lead || esc(lesson.summary)) + '</p>' +
                '<div class="lesson-meta">' +
                    levelBadge(lesson.level) +
                    '<span>' + icon('clock') + ' ' + lesson.minutes + ' min ' + esc(tr('czytania', 'read')) + '</span>' +
                    '<span data-done-badge' + (done ? '' : ' hidden') + '>' + icon('checkCircle') + ' ' + esc(tr('ukończona', 'completed')) + '</span>' +
                    '<span>' + icon('bookOpen') + ' ' + esc(tr('teoria + przykłady', 'theory + examples')) + '</span>' +
                '</div>' +
            '</header>' +

            (lesson.objectives && lesson.objectives.length ?
                '<div class="objectives"><h2>' + icon('target') + esc(tr('Po tej lekcji', 'After this lesson')) + '</h2><ul>' +
                    lesson.objectives.map(function (item) { return '<li>' + item + '</li>'; }).join('') + '</ul></div>' : '') +

            '<div class="lesson-layout">' +
                '<article class="lesson-body">' + blocks +
                    '<div class="lesson-finish">' +
                        '<div class="lesson-finish-top">' +
                            '<div><h2>' + esc(done ? tr('Lekcja ukończona', 'Lesson completed') : tr('Masz to za sobą?', 'Got it covered?')) + '</h2>' +
                                '<p>' + esc(done ? tr('Możesz wrócić do niej w każdej chwili. Postęp jest zapisany lokalnie.', 'You can come back to it at any time. Progress is saved locally.') : tr('Oznacz lekcję jako ukończoną, aby śledzić postęp ścieżki.', 'Mark the lesson as completed to track your path progress.')) + '</p></div>' +
                            '<button class="btn ' + (done ? 'btn-soft is-done' : 'btn-ghost') + '" type="button" data-complete="' + lesson.id + '">' +
                                icon('check') + '<span>' + esc(done ? tr('Ukończona', 'Completed') : tr('Oznacz jako ukończoną', 'Mark as completed')) + '</span></button>' +
                        '</div>' +
                    '</div>' +
                    '<nav class="lesson-pager" aria-label="' + esc(tr('Poprzednia i następna lekcja', 'Previous and next lesson')) + '">' +
                        (prev ? '<a class="pager-card prev" href="#/lekcja/' + prev.id + '">' + icon('arrowLeft') +
                            '<span><span class="pager-label">' + esc(tr('Poprzednia', 'Previous')) + '</span><span class="pager-title">' + esc(prev.title) + '</span></span></a>' : '<span></span>') +
                        (next ? '<a class="pager-card next" href="#/lekcja/' + next.id + '">' +
                            '<span><span class="pager-label">' + esc(tr('Następna', 'Next')) + '</span><span class="pager-title">' + esc(next.title) + '</span></span>' + icon('arrowRight') + '</a>' : '<span></span>') +
                    '</nav>' +
                '</article>' +
                renderToc(lesson) +
            '</div>' +
        '</div>';
    }

    /* ---------- Ściągawka ---------- */
    function countCheatItems() {
        return (LQ.cheatsheet || []).reduce(function (sum, group) { return sum + group.items.length; }, 0);
    }

    function cheatChip(id, label) {
        return '<button class="chip' + (cheatFilter.category === id ? ' active' : '') + '" type="button" data-cheat-cat="' + id + '">' + esc(label) + '</button>';
    }

    function cheatGroupsHtml() {
        var query = fold(cheatFilter.query);
        var visible = 0;
        var html = (LQ.cheatsheet || []).map(function (group) {
            if (cheatFilter.category !== 'all' && cheatFilter.category !== group.id) return '';
            var items = group.items.filter(function (item) {
                if (!query) return true;
                return fold(group.title + ' ' + item.cmd + ' ' + item.desc + ' ' + (item.tags || '')).indexOf(query) !== -1;
            });
            if (!items.length) return '';
            visible += items.length;
            return '<section class="cheat-group" id="cheat-' + group.id + '">' +
                '<div class="cheat-group-head">' + icon(group.icon || 'terminal') +
                    '<h2>' + esc(group.title) + '</h2><span class="cheat-num">' + items.length + '</span></div>' +
                '<div class="cmd-grid">' + items.map(commandCard).join('') + '</div>' +
            '</section>';
        }).join('');
        if (!visible) {
            return '<div class="empty-state">' + icon('search') +
                '<h3>' + esc(tr('Brak wyników', 'No results')) + '</h3><p>' + esc(tr('Spróbuj innej frazy albo wybierz kategorię „Wszystko”.', 'Try another phrase or choose the “All” category.')) + '</p></div>';
        }
        return html;
    }

    function commandCard(item) {
        return '<div class="cmd-card">' +
            '<div class="cmd-card-top"><code>' + esc(item.cmd) + '</code>' +
                '<button class="cmd-copy" type="button" data-copy-cmd aria-label="' + esc(tr('Kopiuj polecenie', 'Copy command')) + '">' + icon('copy') + '</button></div>' +
            '<p>' + item.desc + '</p>' +
        '</div>';
    }

    function cheatsheetView() {
        var total = countCheatItems();
        return '<div class="view">' +
            '<header class="page-head">' +
                '<div><span class="eyebrow">' + icon('terminal') + esc(tr('Szybka referencja', 'Quick reference')) + '</span>' +
                    '<h1>' + esc(tr('Ściągawka Laravela', 'Laravel cheatsheet')) + '</h1>' +
                    '<p>' + esc(tr('Komendy Artisana i snippets, które rozwiązują konkretny problem. Kliknij ikonę, aby skopiować. Każdy wpis ma jedno zdanie wyjaśnienia — bez ściany kodu.', 'Artisan commands and snippets that solve a specific problem. Click the icon to copy. Every entry has a one-sentence explanation — no wall of code.')) + '</p></div>' +
                '<div class="head-count"><strong data-cheat-total>' + total + '</strong><span>' + esc(plural(total, 'wpis', 'wpisy', 'wpisów', 'entry', 'entries')) + '</span></div>' +
            '</header>' +
            '<div class="cheat-controls">' +
                '<label class="cheat-search">' + icon('search') +
                    '<input type="search" id="cheat-query" placeholder="' + esc(tr('Filtruj: migrate, sanctum, N+1, queue…', 'Filter: migrate, sanctum, N+1, queue…')) + '" autocomplete="off" aria-label="' + esc(tr('Filtruj ściągawkę', 'Filter cheatsheet')) + '">' +
                '</label>' +
                '<div class="chips" role="group" aria-label="' + esc(tr('Filtr kategorii', 'Category filter')) + '">' +
                    cheatChip('all', tr('Wszystko', 'All')) + (LQ.cheatsheet || []).map(function (group) {
                        return cheatChip(group.id, group.title);
                    }).join('') +
                '</div>' +
                '<div class="filter-result" data-cheat-result></div>' +
            '</div>' +
            '<div id="cheat-groups">' + cheatGroupsHtml() + '</div>' +
        '</div>';
    }

    function bindCheatsheet() {
        var query = document.getElementById('cheat-query');
        if (query) {
            query.value = cheatFilter.query;
            query.addEventListener('input', function () {
                cheatFilter.query = query.value;
                refreshCheatGroups();
            });
        }
        document.querySelectorAll('[data-cheat-cat]').forEach(function (button) {
            button.addEventListener('click', function () {
                cheatFilter.category = button.getAttribute('data-cheat-cat');
                document.querySelectorAll('[data-cheat-cat]').forEach(function (item) {
                    item.classList.toggle('active', item === button);
                });
                refreshCheatGroups();
            });
        });
        updateCheatResult();
    }

    function refreshCheatGroups() {
        var box = document.getElementById('cheat-groups');
        if (!box) return;
        box.innerHTML = cheatGroupsHtml();
        updateCheatResult();
    }

    function updateCheatResult() {
        var el = document.querySelector('[data-cheat-result]');
        if (!el) return;
        var total = countCheatItems();
        var visible = document.querySelectorAll('#cheat-groups .cmd-card').length;
        var unit = plural(total, 'wpis', 'wpisy', 'wpisów', 'entry', 'entries');
        el.textContent = visible === total
            ? tr('Wszystkie ', 'All ') + total + ' ' + unit
            : visible + tr(' z ', ' of ') + total + ' ' + unit;
    }

    /* ---------- Słownik ---------- */
    function glossaryChip(id, label) {
        return '<button class="chip' + (glossaryFilter.category === id ? ' active' : '') + '" type="button" data-gloss-cat="' + id + '">' + esc(label) + '</button>';
    }

    function glossaryCategoryLabel(id) {
        var found = (LQ.glossaryCategories || []).find(function (item) { return item.id === id; });
        return found ? found.label : tr('Pojęcie', 'Concept');
    }

    function glossaryGroupsHtml() {
        var query = fold(glossaryFilter.query);
        var terms = (LQ.glossary || []).filter(function (item) {
            if (glossaryFilter.category !== 'all' && item.category !== glossaryFilter.category) return false;
            if (!query) return true;
            return fold(item.term + ' ' + item.short + ' ' + item.body + ' ' + glossaryCategoryLabel(item.category)).indexOf(query) !== -1;
        }).sort(function (a, b) { return a.term.localeCompare(b.term, locale()); });

        if (!terms.length) {
            return '<div class="empty-state">' + icon('search') +
                '<h3>' + esc(tr('Brak pojęć', 'No concepts')) + '</h3><p>' + esc(tr('Zmień frazę lub kategorię. Wyszukiwarka ignoruje polskie znaki diakrytyczne.', 'Change the phrase or category. Search ignores diacritics.')) + '</p></div>';
        }

        var groups = {};
        terms.forEach(function (item) {
            var letter = item.term.charAt(0).toUpperCase();
            if (!groups[letter]) groups[letter] = [];
            groups[letter].push(item);
        });

        return Object.keys(groups).sort(function (a, b) { return a.localeCompare(b, locale()); }).map(function (letter) {
            return '<section class="gloss-group"><h2 class="gloss-letter">' + esc(letter) + '</h2>' +
                '<div class="gloss-grid">' + groups[letter].map(glossaryCard).join('') + '</div></section>';
        }).join('');
    }

    function glossaryCard(item) {
        var open = glossaryFilter.query ? ' open' : '';
        var see = (item.see || []).map(function (lessonId) {
            var lesson = LQ.findLesson(lessonId);
            if (!lesson) return '';
            return '<a class="gloss-link" href="#/lekcja/' + lesson.id + '">' + icon('arrowRight') + esc(lesson.title) + '</a>';
        }).join('');
        return '<details class="gloss-card"' + open + '>' +
            '<summary><span class="gloss-term">' + esc(item.term) + '</span>' +
                '<span class="gloss-cat">' + esc(glossaryCategoryLabel(item.category)) + '</span>' +
                '<span class="gloss-short">' + esc(item.short) + '</span>' +
                '<span class="gloss-chev">' + icon('chevronDown') + '</span></summary>' +
            '<div class="gloss-body">' + item.body +
                (see ? '<div class="gloss-see"><span>' + esc(tr('Powiązane lekcje', 'Related lessons')) + '</span>' + see + '</div>' : '') +
            '</div>' +
        '</details>';
    }

    function glossaryView() {
        var count = (LQ.glossary || []).length;
        return '<div class="view">' +
            '<header class="page-head">' +
                '<div><span class="eyebrow">' + icon('bookOpen') + esc(tr('Pojęcia bez mgły', 'Concepts without the fog')) + '</span>' +
                    '<h1>' + esc(tr('Słownik Laravela', 'Laravel glossary')) + '</h1>' +
                    '<p>' + esc(tr('Krótkie definicje, które odsyłają do pełnych lekcji. Kiedy w dokumentacji spotkasz „service container” albo „eager loading”, wróć tutaj po kontekst.', 'Short definitions that point to full lessons. When you meet “service container” or “eager loading” in the docs, come back here for context.')) + '</p></div>' +
                '<div class="head-count"><strong data-gloss-total>' + count + '</strong><span>' + esc(plural(count, 'pojęcie', 'pojęcia', 'pojęć', 'concept', 'concepts')) + '</span></div>' +
            '</header>' +
            '<div class="cheat-controls">' +
                '<label class="cheat-search">' + icon('search') +
                    '<input type="search" id="gloss-query" placeholder="' + esc(tr('Szukaj pojęcia: policy, N+1, sanctum, Vite…', 'Search concepts: policy, N+1, sanctum, Vite…')) + '" autocomplete="off" aria-label="' + esc(tr('Filtruj słownik', 'Filter glossary')) + '">' +
                '</label>' +
                '<div class="chips" role="group" aria-label="' + esc(tr('Filtr kategorii', 'Category filter')) + '">' +
                    (LQ.glossaryCategories || []).map(function (category) {
                        return glossaryChip(category.id, category.label);
                    }).join('') +
                '</div>' +
                '<div class="filter-result" data-gloss-result></div>' +
            '</div>' +
            '<div id="gloss-groups">' + glossaryGroupsHtml() + '</div>' +
        '</div>';
    }

    function bindGlossary() {
        var query = document.getElementById('gloss-query');
        if (query) {
            query.value = glossaryFilter.query;
            query.addEventListener('input', function () {
                glossaryFilter.query = query.value;
                refreshGlossary();
            });
        }
        document.querySelectorAll('[data-gloss-cat]').forEach(function (button) {
            button.addEventListener('click', function () {
                glossaryFilter.category = button.getAttribute('data-gloss-cat');
                document.querySelectorAll('[data-gloss-cat]').forEach(function (item) {
                    item.classList.toggle('active', item === button);
                });
                refreshGlossary();
            });
        });
        updateGlossaryResult();
    }

    function refreshGlossary() {
        var box = document.getElementById('gloss-groups');
        if (!box) return;
        box.innerHTML = glossaryGroupsHtml();
        updateGlossaryResult();
    }

    function updateGlossaryResult() {
        var el = document.querySelector('[data-gloss-result]');
        if (!el) return;
        var total = (LQ.glossary || []).length;
        var visible = document.querySelectorAll('#gloss-groups .gloss-card').length;
        var unit = plural(total, 'pojęcie', 'pojęcia', 'pojęć', 'concept', 'concepts');
        el.textContent = visible === total
            ? tr('Wszystkie ', 'All ') + total + ' ' + unit
            : visible + tr(' z ', ' of ') + total + ' ' + unit;
    }

    /* ---------- Wyszukiwarka ---------- */
    function collectStrings(value, out) {
        if (value == null) return;
        if (typeof value === 'string') { out.push(value); return; }
        if (Array.isArray(value)) { value.forEach(function (item) { collectStrings(item, out); }); return; }
        if (typeof value === 'object') {
            Object.keys(value).forEach(function (key) { collectStrings(value[key], out); });
        }
    }

    function buildSearchIndex() {
        if (searchIndex) return searchIndex;
        searchIndex = LQ.lessons.map(function (lesson) {
            var module = LQ.moduleOf(lesson);
            var strings = [lesson.title, lesson.summary, lesson.lead || '', module.title, (lesson.objectives || []).join(' ')];
            lesson.blocks.forEach(function (block) { collectStrings(block, strings); });
            var text = LQ.stripHtml(strings.join(' '));
            return {
                kind: 'lesson',
                id: lesson.id,
                title: lesson.title,
                sub: tr('Moduł ', 'Module ') + module.num + ' · ' + module.title + ' · ' + lesson.summary,
                icon: module.icon,
                badge: tr('Lekcja', 'Lesson'),
                foldedTitle: fold(lesson.title),
                folded: fold(text)
            };
        });

        (LQ.glossary || []).forEach(function (item) {
            searchIndex.push({
                kind: 'glossary',
                title: item.term,
                sub: glossaryCategoryLabel(item.category) + ' · ' + item.short,
                icon: 'bookOpen',
                badge: tr('Pojęcie', 'Concept'),
                term: item.term,
                foldedTitle: fold(item.term),
                folded: fold(item.term + ' ' + item.short + ' ' + LQ.stripHtml(item.body))
            });
        });

        (LQ.cheatsheet || []).forEach(function (group) {
            group.items.forEach(function (item) {
                searchIndex.push({
                    kind: 'cheat',
                    title: item.cmd,
                    sub: group.title + ' · ' + LQ.stripHtml(item.desc),
                    icon: group.icon || 'terminal',
                    badge: tr('Komenda', 'Command'),
                    group: group.id,
                    cmd: item.cmd,
                    foldedTitle: fold(item.cmd),
                    folded: fold(item.cmd + ' ' + item.desc + ' ' + (item.tags || '') + ' ' + group.title)
                });
            });
        });

        return searchIndex;
    }

    function searchAll(query) {
        var q = fold(query);
        var index = buildSearchIndex();
        if (!q) {
            var results = [];
            var next = Store.nextLesson();
            if (next) {
                var module = LQ.moduleOf(next);
                results.push({
                    kind: 'lesson', id: next.id, title: next.title,
                    sub: tr('Kontynuuj · Moduł ', 'Continue · Module ') + module.num + ' · ' + next.summary,
                    icon: module.icon, badge: tr('Kontynuuj', 'Continue'), suggestion: true
                });
            }
            ['Route model binding', 'N+1', 'Sanctum'].forEach(function (term) {
                var found = (LQ.glossary || []).find(function (item) { return item.term === term || item.key === term; });
                if (found) results.push({
                    kind: 'glossary', term: found.term, title: found.term,
                    sub: tr('Słownik · ', 'Glossary · ') + found.short, icon: 'bookOpen', badge: tr('Pojęcie', 'Concept'), suggestion: true
                });
            });
            results.push({ kind: 'shortcut', title: tr('Ściągawka Laravela', 'Laravel cheatsheet'), sub: tr('Komendy Artisana, routing, Eloquent, deploy…', 'Artisan commands, routing, Eloquent, deploy…'), icon: 'terminal', badge: tr('Skrót', 'Shortcut'), href: '#/sciaga' });
            results.push({ kind: 'shortcut', title: tr('Słownik pojęć', 'Glossary'), sub: tr('Ponad 50 definicji z odnośnikami do lekcji.', 'Over 50 definitions with links to lessons.'), icon: 'bookOpen', badge: tr('Skrót', 'Shortcut'), href: '#/slownik' });
            return results.slice(0, 8);
        }

        var tokens = q.split(/\s+/).filter(Boolean);
        var hits = [];
        index.forEach(function (item) {
            var score = 0;
            var all = true;
            tokens.forEach(function (token) {
                if (item.folded.indexOf(token) === -1) { all = false; return; }
                if (item.foldedTitle.indexOf(token) !== -1) score += 10;
                if (item.foldedTitle.indexOf(token) === 0) score += 8;
                score += 2;
            });
            if (!all) return;
            if (item.foldedTitle.indexOf(q) !== -1) score += 24;
            if (item.kind === 'lesson') score += 2;
            hits.push({ item: item, score: score });
        });
        hits.sort(function (a, b) {
            if (b.score !== a.score) return b.score - a.score;
            return a.item.title.localeCompare(b.item.title, locale());
        });
        return hits.slice(0, 14).map(function (hit) { return hit.item; });
    }

    function openSearch() {
        var overlay = document.getElementById('search-overlay');
        if (!overlay) return;
        overlay.classList.add('open');
        document.body.style.overflow = 'hidden';
        var input = document.getElementById('search-input');
        input.value = '';
        searchState.results = [];
        searchState.selected = 0;
        renderSearchResults('');
        setTimeout(function () { input.focus(); }, 30);
    }

    function closeSearch() {
        var overlay = document.getElementById('search-overlay');
        if (!overlay) return;
        overlay.classList.remove('open');
        if (document.body.style.overflow === 'hidden') document.body.style.overflow = '';
    }

    function highlightText(text, query) {
        var safe = esc(text);
        var q = query.trim();
        if (!q) return safe;
        var parts = q.split(/\s+/).filter(Boolean).map(function (token) {
            return token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        });
        if (!parts.length) return safe;
        try {
            return safe.replace(new RegExp('(' + parts.join('|') + ')', 'ig'), '<mark>$1</mark>');
        } catch (error) {
            return safe;
        }
    }

    function renderSearchResults(query) {
        var box = document.getElementById('search-results');
        if (!box) return;
        var results = searchAll(query);
        searchState.results = results;
        searchState.selected = Math.min(searchState.selected, Math.max(0, results.length - 1));
        if (!results.length) {
            box.innerHTML = '<div class="search-empty">' + icon('search') +
                '<p>' + esc(tr('Nic nie znaleziono.', 'Nothing found.')) + '</p><span>' + esc(tr('Spróbuj: middleware, route model binding, N+1, Sanctum, migracje, Vite.', 'Try: middleware, route model binding, N+1, Sanctum, migrations, Vite.')) + '</span></div>';
            return;
        }
        box.innerHTML = results.map(function (item, index) {
            var selected = index === searchState.selected;
            return '<div class="search-result' + (selected ? ' selected' : '') + '" data-result="' + index + '" role="option" aria-selected="' + selected + '">' +
                '<span class="search-result-icon">' + icon(item.icon || 'file') + '</span>' +
                '<span class="search-result-main">' +
                    '<span class="search-result-title">' + highlightText(item.title, query) + '</span>' +
                    '<span class="search-result-sub">' + esc(item.sub) + '</span>' +
                '</span>' +
                '<span class="search-kind">' + esc(item.badge) + '</span>' +
            '</div>';
        }).join('');
    }

    function activateSearchResult(index) {
        var item = searchState.results[index];
        if (!item) return;
        closeSearch();
        if (item.kind === 'shortcut') {
            location.hash = item.href;
        } else if (item.kind === 'lesson') {
            location.hash = '#/lekcja/' + item.id;
        } else if (item.kind === 'glossary') {
            goToGlossary(item.term);
        } else if (item.kind === 'cheat') {
            goToCheat(item.group, item.cmd);
        }
    }

    function bindSearchModal() {
        if (document.getElementById('search-overlay')) return;
        var overlay = document.createElement('div');
        overlay.className = 'search-overlay';
        overlay.id = 'search-overlay';
        overlay.setAttribute('role', 'dialog');
        overlay.setAttribute('aria-modal', 'true');
        overlay.setAttribute('aria-label', tr('Wyszukiwarka platformy', 'Platform search'));
        overlay.innerHTML = '<div class="search-panel">' +
            '<div class="search-field">' + icon('search') +
                '<input id="search-input" type="search" placeholder="' + esc(tr('Szukaj lekcji, pojęć i komend…', 'Search lessons, concepts and commands…')) + '" autocomplete="off" aria-label="' + esc(tr('Szukaj', 'Search')) + '">' +
                '<button class="icon-btn search-close" type="button" data-close-search aria-label="' + esc(tr('Zamknij', 'Close')) + '">' + icon('close') + '</button>' +
            '</div>' +
            '<div class="search-results" id="search-results" role="listbox" aria-label="' + esc(tr('Wyniki wyszukiwania', 'Search results')) + '"></div>' +
            '<div class="search-foot"><span><span class="kbd">↑</span><span class="kbd">↓</span> ' + esc(tr('wybór', 'select')) + '</span>' +
                '<span><span class="kbd">Enter</span> ' + esc(tr('otwórz', 'open')) + '</span><span><span class="kbd">Esc</span> ' + esc(tr('zamknij', 'close')) + '</span>' +
                '<span class="search-foot-hint">' + esc(tr('Szuka też bez polskich znaków', 'Also searches without Polish diacritics')) + '</span></div>' +
        '</div>';
        document.body.appendChild(overlay);

        overlay.addEventListener('click', function (event) {
            if (event.target === overlay || event.target.closest('[data-close-search]')) closeSearch();
        });
        var input = document.getElementById('search-input');
        input.addEventListener('input', function () {
            searchState.selected = 0;
            renderSearchResults(input.value);
        });
        input.addEventListener('keydown', handleSearchKeys);

        document.getElementById('search-results').addEventListener('click', function (event) {
            var result = event.target.closest('[data-result]');
            if (!result) return;
            activateSearchResult(Number(result.getAttribute('data-result')));
        });
    }

    function handleSearchKeys(event) {
        if (event.key === 'Escape') { closeSearch(); return; }
        if (!searchState.results.length) return;
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            var delta = event.key === 'ArrowDown' ? 1 : -1;
            searchState.selected = (searchState.selected + delta + searchState.results.length) % searchState.results.length;
            document.querySelectorAll('.search-result').forEach(function (item, index) {
                item.classList.toggle('selected', index === searchState.selected);
                item.setAttribute('aria-selected', index === searchState.selected ? 'true' : 'false');
            });
            var selected = document.querySelector('.search-result.selected');
            if (selected) selected.scrollIntoView({ block: 'nearest' });
        } else if (event.key === 'Enter') {
            event.preventDefault();
            activateSearchResult(searchState.selected);
        }
    }

    function goToGlossary(term) {
        glossaryFilter.category = 'all';
        glossaryFilter.query = term;
        if (currentRoute().name === 'glossary') {
            var main = document.getElementById('main');
            main.innerHTML = glossaryView();
            bindGlossary();
            updateActiveNav();
            window.scrollTo({ top: 0, behavior: 'auto' });
        } else {
            location.hash = '#/slownik';
        }
    }

    function goToCheat(groupId, cmd) {
        cheatFilter.category = groupId || 'all';
        cheatFilter.query = cmd || '';
        if (currentRoute().name === 'cheatsheet') {
            var main = document.getElementById('main');
            main.innerHTML = cheatsheetView();
            bindCheatsheet();
            updateActiveNav();
            window.scrollTo({ top: 0, behavior: 'auto' });
        } else {
            location.hash = '#/sciaga';
        }
    }

    /* ---------- Routing ---------- */
    function route() {
        var current = currentRoute();
        var main = document.getElementById('main');
        if (!main) return;

        if (tocObserver) { tocObserver.disconnect(); tocObserver = null; }
        closeSearch();
        document.getElementById('shell').classList.remove('sidebar-open');
        document.body.style.overflow = '';
        document.body.setAttribute('data-route', current.name);

        if (current.name === 'dashboard') {
            main.innerHTML = dashboardView();
            setCrumbs([{ label: tr('Pulpit', 'Dashboard') }]);
            document.title = tr('LaravelQuest — teoria Laravela bez skrótów', 'LaravelQuest — Laravel theory without shortcuts');
        } else if (current.name === 'path') {
            main.innerHTML = pathView();
            setCrumbs([{ label: tr('Pulpit', 'Dashboard'), href: '#/' }, { label: tr('Ścieżka nauki', 'Learning path') }]);
            document.title = tr('Ścieżka nauki — LaravelQuest', 'Learning path — LaravelQuest');
        } else if (current.name === 'module') {
            var module = LQ.findModule(current.id);
            if (module) {
                main.innerHTML = moduleView(module);
                setCrumbs([{ label: tr('Pulpit', 'Dashboard'), href: '#/' }, { label: tr('Ścieżka', 'Path'), href: '#/sciezka' }, { label: module.title }]);
                document.title = module.title + ' — LaravelQuest';
            } else {
                main.innerHTML = notFoundView();
                setCrumbs([{ label: tr('Nie znaleziono', 'Not found') }]);
            }
        } else if (current.name === 'lesson') {
            var lesson = LQ.findLesson(current.id);
            if (lesson) {
                var moduleOfLesson = LQ.moduleOf(lesson);
                main.innerHTML = lessonView(lesson);
                setCrumbs([{ label: tr('Pulpit', 'Dashboard'), href: '#/' }, { label: moduleOfLesson.title, href: '#/modul/' + moduleOfLesson.id }, { label: lesson.title }]);
                document.title = lesson.title + ' — LaravelQuest';
                initToc(lesson);
            } else {
                main.innerHTML = notFoundView();
                setCrumbs([{ label: tr('Nie znaleziono', 'Not found') }]);
            }
        } else if (current.name === 'cheatsheet') {
            main.innerHTML = cheatsheetView();
            setCrumbs([{ label: tr('Pulpit', 'Dashboard'), href: '#/' }, { label: tr('Ściągawka', 'Cheatsheet') }]);
            document.title = tr('Ściągawka — LaravelQuest', 'Cheatsheet — LaravelQuest');
            bindCheatsheet();
        } else if (current.name === 'glossary') {
            main.innerHTML = glossaryView();
            setCrumbs([{ label: tr('Pulpit', 'Dashboard'), href: '#/' }, { label: tr('Słownik pojęć', 'Glossary') }]);
            document.title = tr('Słownik pojęć — LaravelQuest', 'Glossary — LaravelQuest');
            bindGlossary();
        } else {
            main.innerHTML = notFoundView();
            setCrumbs([{ label: tr('Nie znaleziono', 'Not found') }]);
            document.title = tr('Nie znaleziono — LaravelQuest', 'Not found — LaravelQuest');
        }

        updateActiveNav();
        updateThemeButtons();
        updateReadbar();
        window.scrollTo({ top: 0, behavior: 'auto' });
    }

    function notFoundView() {
        return '<div class="view">' +
            '<div class="empty-state empty-large">' + icon('compass') +
                '<h1>' + esc(tr('Nie ma takiej strony', 'Page not found')) + '</h1>' +
                '<p>' + esc(tr('Wróć na pulpit albo skorzystaj z wyszukiwarki. Adres mógł się zmienić lub prowadzić do lekcji, której nie ma.', 'Go back to the dashboard or use search. The address may have changed or point to a lesson that does not exist.')) + '</p>' +
                '<div class="empty-actions"><a class="btn btn-primary" href="#/">' + icon('home') + esc(tr('Wróć na pulpit', 'Back to dashboard')) + '</a>' +
                '<button class="btn btn-ghost" type="button" data-search>' + icon('search') + esc(tr('Szukaj', 'Search')) + '</button></div>' +
            '</div></div>';
    }

    function initToc(lesson) {
        var links = document.querySelectorAll('.toc a[data-target]');
        var sections = Array.prototype.slice.call(document.querySelectorAll('.lesson-body .block[id]'));
        if (!links.length || !sections.length || !('IntersectionObserver' in window)) return;

        links.forEach(function (link) {
            link.addEventListener('click', function (event) {
                event.preventDefault();
                var target = document.getElementById(link.getAttribute('data-target'));
                if (!target) return;
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                history.replaceState(null, '', '#/lekcja/' + lesson.id);
            });
        });

        tocObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                links.forEach(function (link) {
                    link.classList.toggle('active', link.getAttribute('data-target') === entry.target.id);
                });
            });
        }, { rootMargin: '-100px 0px -66% 0px', threshold: 0 });
        sections.forEach(function (section) { tocObserver.observe(section); });
    }

    /* ---------- Postęp czytania ---------- */
    function updateReadbar() {
        var bar = document.querySelector('[data-readbar]');
        if (!bar) return;
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
        bar.style.width = pct + '%';
    }

    /* ---------- Zdarzenia globalne ---------- */
    function bindGlobalEvents() {
        document.addEventListener('click', function (event) {
            if (event.target.closest('[data-menu]')) {
                document.getElementById('shell').classList.add('sidebar-open');
                return;
            }
            if (event.target.closest('[data-scrim]')) {
                document.getElementById('shell').classList.remove('sidebar-open');
                return;
            }
            if (event.target.closest('[data-search]')) {
                openSearch();
                return;
            }
            if (event.target.closest('[data-close-search]')) {
                closeSearch();
                return;
            }
            if (event.target.closest('[data-theme-toggle]')) {
                Store.toggleTheme();
                updateThemeButtons();
                return;
            }
            if (event.target.closest('[data-reset]')) {
                if (window.confirm(tr('Usunąć cały postęp i checklisty? Tej operacji nie można cofnąć.', 'Clear all progress and checklists? This cannot be undone.'))) {
                    Store.reset();
                    route();
                    toast(tr('Postęp został wyczyszczony', 'Progress cleared'));
                }
                return;
            }
            var complete = event.target.closest('[data-complete]');
            if (complete) {
                var lessonId = complete.getAttribute('data-complete');
                var isDone = Store.toggleComplete(lessonId);
                updateCompleteUi(lessonId, isDone);
                toast(isDone ? tr('Lekcja ukończona. Dobra robota.', 'Lesson completed. Well done.') : tr('Cofnięto oznaczenie lekcji', 'Lesson completion undone'));
                return;
            }
            var copyCode = event.target.closest('[data-copy-code]');
            if (copyCode) {
                var block = copyCode.closest('.code-block');
                var code = block ? block.querySelector('.code-pre code') : null;
                if (code) copyText(code.textContent);
                return;
            }
            var copyBtn = event.target.closest('[data-copy-cmd]');
            if (copyBtn) {
                var scope = copyBtn.closest('.term-entry') || copyBtn.closest('.cmd-card');
                var command = scope ? scope.querySelector('code') : null;
                if (command) copyText(command.textContent);
                return;
            }
            var copyAll = event.target.closest('[data-copy-term]');
            if (copyAll) {
                var term = copyAll.closest('.term');
                if (term) {
                    var commands = Array.prototype.map.call(term.querySelectorAll('.term-cmd code'), function (node) {
                        return node.textContent;
                    }).join('\n');
                    copyText(commands);
                }
                return;
            }
            if (event.target.closest('.nav-link, .nav-module')) {
                document.getElementById('shell').classList.remove('sidebar-open');
            }
        });

        document.addEventListener('change', function (event) {
            var input = event.target.closest('[data-check]');
            if (!input) return;
            var box = input.closest('[data-checklist]');
            if (!box) return;
            var lessonId = box.getAttribute('data-checklist');
            Store.setCheck(lessonId, Number(input.getAttribute('data-check')), input.checked);
            var count = box.querySelector('[data-check-count]');
            if (count) {
                var checked = box.querySelectorAll('input[data-check]:checked').length;
                var total = box.querySelectorAll('input[data-check]').length;
                count.textContent = checked + ' / ' + total;
            }
        });

        document.addEventListener('keydown', function (event) {
            var tag = (event.target.tagName || '').toLowerCase();
            var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || event.target.isContentEditable;
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                var overlay = document.getElementById('search-overlay');
                if (overlay && overlay.classList.contains('open')) closeSearch();
                else openSearch();
            } else if (event.key === '/' && !typing) {
                event.preventDefault();
                openSearch();
            } else if (event.key === 'Escape') {
                closeSearch();
                document.getElementById('shell').classList.remove('sidebar-open');
            } else if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'l') {
                event.preventDefault();
                Store.toggleTheme();
                updateThemeButtons();
            }
        });

        window.addEventListener('scroll', updateReadbar, { passive: true });
        window.addEventListener('resize', updateReadbar);
        window.addEventListener('hashchange', route);

        document.addEventListener('lq:change', function () {
            updateSidebar();
        });
    }

    function updateCompleteUi(lessonId, isDone) {
        var button = document.querySelector('[data-complete="' + lessonId + '"]');
        if (button) {
            button.classList.toggle('btn-soft', isDone);
            button.classList.toggle('is-done', isDone);
            button.classList.toggle('btn-ghost', !isDone);
            button.innerHTML = icon('check') + '<span>' + esc(isDone ? tr('Ukończona', 'Completed') : tr('Oznacz jako ukończoną', 'Mark as completed')) + '</span>';
        }
        var badge = document.querySelector('[data-done-badge]');
        if (badge) badge.hidden = !isDone;
        var title = document.querySelector('.lesson-finish h2');
        if (title) title.textContent = isDone ? tr('Lekcja ukończona', 'Lesson completed') : tr('Masz to za sobą?', 'Got it covered?');
        var copy = document.querySelector('.lesson-finish p');
        if (copy) {
            copy.textContent = isDone
                ? tr('Możesz wrócić do niej w każdej chwili. Postęp jest zapisany lokalnie.', 'You can come back to it at any time. Progress is saved locally.')
                : tr('Oznacz lekcję jako ukończoną, aby śledzić postęp ścieżki.', 'Mark the lesson as completed to track your path progress.');
        }
        updateSidebar();
    }

    /* ---------- Start ---------- */
    function boot() {
        Store.init();
        app.innerHTML = shellHtml();
        if (I18n.syncButtons) I18n.syncButtons();
        bindSearchModal();
        bindGlobalEvents();
        updateSidebar();
        route();
    }

    document.addEventListener('lq:langchange', function () {
        searchIndex = null;
        var overlay = document.getElementById('search-overlay');
        if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
        app.innerHTML = shellHtml();
        if (I18n.syncButtons) I18n.syncButtons();
        bindSearchModal();
        updateSidebar();
        route();
        updateThemeButtons();
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
    } else {
        boot();
    }
})();
