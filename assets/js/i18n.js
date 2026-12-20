/* LaravelQuest — i18n: PL / EN
   - wybór języka: ?lang=pl|en lub localStorage("laravelquest-lang")
   - podmienia aktywne zestawy danych (poziomy, moduły, etapy, lekcje, ściągawka, słownik)
   - LQI18n.t(pl, en) dla tekstów interfejsu
   - przycisk [data-lang-btn] przełącza język bez przeładowania strony
*/
(function () {
    'use strict';

    var KEY = 'laravelquest-lang';
    var query = '';
    try { query = new URLSearchParams(location.search).get('lang') || ''; } catch (error) { /* brak URLSearchParams */ }
    var saved = '';
    try { saved = localStorage.getItem(KEY) || ''; } catch (error) { /* tryb prywatny */ }
    var lang = query === 'en' || query === 'pl' ? query : (saved === 'en' ? 'en' : 'pl');

    var LQ = window.LARAVELQUEST || {};
    var RAW_EN = window.LQ_EN || {};

    var PL = {
        levels: LQ.levels || {},
        modules: LQ.modules || [],
        stages: LQ.stages || [],
        guidelines: LQ.guidelines || [],
        lessons: (LQ.lessons || []).slice(),
        cheatsheet: LQ.cheatsheet || [],
        glossary: LQ.glossary || [],
        glossaryCategories: LQ.glossaryCategories || []
    };
    var EN = {
        levels: RAW_EN.levels || {},
        modules: RAW_EN.modules || [],
        stages: RAW_EN.stages || [],
        guidelines: RAW_EN.guidelines || [],
        lessons: (RAW_EN.lessons || []).slice(),
        cheatsheet: RAW_EN.cheatsheet || [],
        glossary: RAW_EN.glossary || [],
        glossaryCategories: RAW_EN.glossaryCategories || []
    };
    var hasEn = EN.lessons.length > 0;

    var META = {
        pl: {
            title: 'LaravelQuest — teoria Laravela bez skrótów',
            desc: 'LaravelQuest — kompletna teoria Laravela 11/12: routing, Eloquent, Blade, bezpieczeństwo, kolejki, API, frontend i produkcja. Przykłady z komentarzem, bez sandboxa i sztucznych zadań.'
        },
        en: {
            title: 'LaravelQuest — Laravel theory without shortcuts',
            desc: 'LaravelQuest — complete Laravel 11/12 theory: routing, Eloquent, Blade, security, queues, API, frontend and production. Annotated examples, with no sandbox or artificial exercises.'
        }
    };

    var DICT = {
        skip: ['Przejdź do treści', 'Skip to content']
    };

    var I = {};

    I.t = function (pl, en) {
        return lang === 'en' && hasEn ? en : pl;
    };

    Object.defineProperty(I, 'lang', {
        get: function () { return lang; },
        enumerable: true
    });
    Object.defineProperty(I, 'isEn', {
        get: function () { return lang === 'en' && hasEn; },
        enumerable: true
    });
    Object.defineProperty(I, 'hasEn', {
        get: function () { return hasEn; },
        enumerable: true
    });

    I.meta = META;
    I.dict = DICT;

    function applyData(target) {
        var useEn = target === 'en' && hasEn;
        var sets = useEn ? EN : PL;
        LQ.levels = sets.levels;
        LQ.modules = sets.modules;
        LQ.stages = sets.stages;
        LQ.guidelines = sets.guidelines;
        LQ.lessons = sets.lessons;
        LQ.cheatsheet = sets.cheatsheet;
        LQ.glossary = sets.glossary;
        LQ.glossaryCategories = sets.glossaryCategories;
        document.documentElement.setAttribute('lang', useEn ? 'en' : 'pl');
    }

    function applyStatic() {
        var meta = document.querySelector('meta[name="description"]');
        if (meta) meta.setAttribute('content', (META[lang] || META.pl).desc);
        Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (element) {
            var pair = DICT[element.getAttribute('data-i18n')];
            if (pair) element.textContent = I.isEn ? pair[1] : pair[0];
        });
        Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-aria-label]'), function (element) {
            var pair = DICT[element.getAttribute('data-i18n-aria-label')];
            if (pair) element.setAttribute('aria-label', I.isEn ? pair[1] : pair[0]);
        });
        Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-placeholder]'), function (element) {
            var pair = DICT[element.getAttribute('data-i18n-placeholder')];
            if (pair) element.setAttribute('placeholder', I.isEn ? pair[1] : pair[0]);
        });
        if (!document.body || !document.getElementById('main') || !document.getElementById('main').children.length) {
            document.title = (META[lang] || META.pl).title;
        }
    }

    function syncButtons() {
        Array.prototype.forEach.call(document.querySelectorAll('[data-lang-btn]'), function (button) {
            var active = button.getAttribute('data-lang-btn') === lang;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
    }

    I.syncButtons = syncButtons;
    I.applyStatic = applyStatic;

    I.setLang = function (next) {
        var target = next === 'en' && hasEn ? 'en' : 'pl';
        if (target === lang) {
            syncButtons();
            return;
        }
        lang = target;
        try { localStorage.setItem(KEY, target); } catch (error) { /* ignoruj */ }
        applyData(target);
        applyStatic();
        syncButtons();
        try {
            var url = new URL(location.href);
            if (target === 'pl') url.searchParams.delete('lang');
            else url.searchParams.set('lang', target);
            history.replaceState(null, '', url.toString());
        } catch (error) { /* file:// lub brak history API */ }
        document.dispatchEvent(new CustomEvent('lq:langchange', { detail: { lang: target } }));
    };

    document.addEventListener('click', function (event) {
        var button = event.target.closest ? event.target.closest('[data-lang-btn]') : null;
        if (!button) return;
        var next = button.getAttribute('data-lang-btn');
        if (next && next !== lang) I.setLang(next);
    });

    applyData(lang);
    applyStatic();
    document.title = (META[lang] || META.pl).title;
    syncButtons();

    window.LQI18n = I;
}());
