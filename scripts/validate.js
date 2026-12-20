/* LaravelQuest — walidacja treści i struktury kursu
   Uruchomienie: node scripts/validate.js
*/
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const jsDir = path.join(root, 'assets', 'js');
const errors = [];
const warnings = [];

function err(message) { errors.push(message); }
function warn(message) { warnings.push(message); }

const context = { console };
context.window = context;
context.global = context;
vm.createContext(context);

const files = ['data.js']
    .concat(fs.readdirSync(jsDir).filter((file) => /^content-\d+\.js$/.test(file)).sort())
    .concat(['cheatsheet.js', 'glossary.js']);

for (const file of files) {
    const full = path.join(jsDir, file);
    if (!fs.existsSync(full)) {
        err(`Brak pliku: ${file}`);
        continue;
    }
    try {
        vm.runInContext(fs.readFileSync(full, 'utf8'), context, { filename: file });
    } catch (error) {
        err(`Błąd wykonania ${file}: ${error.message}`);
    }
}

const LQ = context.LARAVELQUEST;
if (!LQ) {
    console.error('Nie udało się wczytać window.LARAVELQUEST.');
    process.exit(1);
}

const KNOWN_KINDS = new Set(['prose', 'table', 'code', 'terminal', 'callout', 'steps', 'checklist', 'cards', 'compare', 'recap']);
const KNOWN_LEVELS = new Set(Object.keys(LQ.levels || {}));
const KNOWN_LANGS = new Set(['php', 'blade', 'bash', 'js', 'vue', 'javascript', 'shell']);
const KNOWN_TONES = new Set(['why', 'tip', 'warn', 'danger', 'info']);

function isString(value, min = 1) {
    return typeof value === 'string' && value.trim().length >= min;
}

function stripHtml(value) {
    return String(value || '')
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/\s+/g, ' ')
        .trim();
}

/* ---------- Moduły i etapy ---------- */
const modules = LQ.modules || [];
const stages = LQ.stages || [];
const lessons = LQ.lessons || [];

if (modules.length !== 12) err(`Oczekiwano 12 modułów, jest ${modules.length}.`);
if (stages.length !== 4) err(`Oczekiwano 4 etapów, jest ${stages.length}.`);
if (lessons.length !== 49) err(`Oczekiwano 49 lekcji, jest ${lessons.length}.`);

const moduleIds = new Set();
const moduleOrder = new Map();
modules.forEach((module, index) => {
    moduleOrder.set(module.id, index);
    if (moduleIds.has(module.id)) err(`Duplikat modułu: ${module.id}`);
    moduleIds.add(module.id);
    if (!/^m\d{2}$/.test(module.id)) err(`Niepoprawny ID modułu: ${module.id}`);
    if (module.id !== `m${String(index + 1).padStart(2, '0')}`) err(`Moduł ${module.id} nie jest na oczekiwanej pozycji ${index + 1}.`);
    if (!isString(module.title, 3)) err(`${module.id}: brak tytułu.`);
    if (!isString(module.tagline, 5)) err(`${module.id}: brak tagline.`);
    if (!isString(module.description, 30)) err(`${module.id}: opis jest zbyt krótki.`);
    if (!isString(module.outcome, 15)) err(`${module.id}: brak efektu modułu.`);
    if (!KNOWN_LEVELS.has(module.level)) err(`${module.id}: nieznany poziom ${module.level}.`);
    if (!/^#[0-9a-f]{6}$/i.test(module.color || '')) err(`${module.id}: niepoprawny kolor ${module.color}.`);
    if (!isString(module.icon, 2)) err(`${module.id}: brak ikony.`);
    if (!Array.isArray(module.tags) || module.tags.length < 3) warn(`${module.id}: mniej niż 3 tagi.`);
});

const stagedModules = new Set();
stages.forEach((stage) => {
    if (!isString(stage.title)) err(`Etap ${stage.id}: brak tytułu.`);
    if (!Array.isArray(stage.modules) || !stage.modules.length) err(`Etap ${stage.id}: brak modułów.`);
    (stage.modules || []).forEach((id) => {
        if (!moduleIds.has(id)) err(`Etap ${stage.id}: nieznany moduł ${id}.`);
        if (stagedModules.has(id)) err(`Moduł ${id} występuje w więcej niż jednym etapie.`);
        stagedModules.add(id);
    });
});
moduleIds.forEach((id) => {
    if (!stagedModules.has(id)) err(`Moduł ${id} nie należy do żadnego etapu.`);
});

/* ---------- Lekcje ---------- */
const lessonIds = new Set();
const lessonOrder = new Map();
const allBlockKinds = {};

lessons.forEach((lesson, index) => {
    lessonOrder.set(lesson.id, index);
    if (lessonIds.has(lesson.id)) err(`Duplikat lekcji: ${lesson.id}`);
    lessonIds.add(lesson.id);

    if (!/^m\d{2}-l\d$/.test(lesson.id)) err(`Niepoprawny ID lekcji: ${lesson.id}`);
    if (!moduleIds.has(lesson.module)) err(`${lesson.id}: nieznany moduł ${lesson.module}.`);
    if (!lesson.id.startsWith(lesson.module + '-')) err(`${lesson.id}: ID nie pasuje do modułu ${lesson.module}.`);
    if (!isString(lesson.title, 5)) err(`${lesson.id}: brak tytułu.`);
    if (!isString(lesson.summary, 15)) err(`${lesson.id}: brak summary.`);
    if (!isString(lesson.lead, 30)) err(`${lesson.id}: brak lead.`);
    if (!KNOWN_LEVELS.has(lesson.level)) err(`${lesson.id}: nieznany poziom ${lesson.level}.`);
    if (!Number.isInteger(lesson.minutes) || lesson.minutes < 5 || lesson.minutes > 40) err(`${lesson.id}: niepoprawny czas ${lesson.minutes}.`);
    if (!Array.isArray(lesson.objectives) || lesson.objectives.length < 3) err(`${lesson.id}: mniej niż 3 cele.`);
    (lesson.objectives || []).forEach((objective, i) => {
        if (!isString(objective, 10)) err(`${lesson.id}: cel ${i + 1} jest zbyt krótki.`);
    });
    if (!Array.isArray(lesson.blocks) || lesson.blocks.length < 5) err(`${lesson.id}: mniej niż 5 bloków (jest ${(lesson.blocks || []).length}).`);

    const seenKinds = new Set();
    (lesson.blocks || []).forEach((block, blockIndex) => {
        const where = `${lesson.id} / blok ${blockIndex + 1}`;
        if (!block || typeof block !== 'object') { err(`${where}: blok nie jest obiektem.`); return; }
        if (!KNOWN_KINDS.has(block.kind)) { err(`${where}: nieznany rodzaj ${block.kind}.`); return; }
        allBlockKinds[block.kind] = (allBlockKinds[block.kind] || 0) + 1;
        seenKinds.add(block.kind);

        if (block.title != null && !isString(block.title, 2)) err(`${where}: pusty tytuł.`);

        if (block.kind === 'prose') {
            if (!isString(block.html, 40)) err(`${where}: za mało treści prose.`);
        } else if (block.kind === 'code') {
            if (!isString(block.file, 3)) err(`${where}: brak nazwy pliku.`);
            if (block.file && block.file.includes('\\')) warn(`${where}: ścieżka pliku zawiera backslash.`);
            if (!KNOWN_LANGS.has(block.lang)) err(`${where}: nieznany język ${block.lang}.`);
            if (!isString(block.code, 10)) err(`${where}: pusty kod.`);
            if (!Array.isArray(block.notes) || block.notes.length < 2) err(`${where}: mniej niż 2 adnotacje do kodu.`);
            (block.notes || []).forEach((note, i) => {
                if (!isString(note.label, 2)) err(`${where}: adnotacja ${i + 1} bez label.`);
                if (!isString(note.text, 10)) err(`${where}: adnotacja ${i + 1} bez opisu.`);
            });
            if (!isString(block.note, 15)) warn(`${where}: brak zbiorczej notatki pod kodem.`);
        } else if (block.kind === 'table') {
            if (!Array.isArray(block.head) || block.head.length < 2) err(`${where}: tabela bez nagłówków.`);
            if (!Array.isArray(block.rows) || block.rows.length < 2) err(`${where}: tabela bez wierszy.`);
            (block.rows || []).forEach((row, r) => {
                if (!Array.isArray(row)) { err(`${where}: wiersz ${r + 1} nie jest tablicą.`); return; }
                if ((block.head || []).length !== row.length) err(`${where}: wiersz ${r + 1} ma ${row.length} komórek, nagłówek ${(block.head || []).length}.`);
            });
        } else if (block.kind === 'terminal') {
            if (!Array.isArray(block.entries) || !block.entries.length) err(`${where}: terminal bez wpisów.`);
            (block.entries || []).forEach((entry, e) => {
                if (typeof entry === 'string') {
                    if (!entry.trim()) err(`${where}: pusty wpis terminala ${e + 1}.`);
                } else if (!entry || !isString(entry.cmd, 2)) {
                    err(`${where}: wpis terminala ${e + 1} bez komendy.`);
                }
            });
        } else if (block.kind === 'callout') {
            if (!isString(block.html, 20)) err(`${where}: callout bez treści.`);
            if (!KNOWN_TONES.has(block.tone)) err(`${where}: nieznany ton ${block.tone}.`);
        } else if (block.kind === 'steps') {
            if (!Array.isArray(block.items) || block.items.length < 2) err(`${where}: za mało kroków.`);
            (block.items || []).forEach((item, i) => {
                if (!isString(item, 10)) err(`${where}: krok ${i + 1} jest zbyt krótki.`);
            });
        } else if (block.kind === 'checklist') {
            if (!Array.isArray(block.items) || block.items.length < 2) err(`${where}: checklista bez pozycji.`);
            if ((block.items || []).length > 8) warn(`${where}: checklista ma ${block.items.length} pozycji.`);
            (block.items || []).forEach((item, i) => {
                if (!isString(item, 10)) err(`${where}: pozycja checklisty ${i + 1} jest zbyt krótka.`);
            });
        } else if (block.kind === 'cards') {
            if (!Array.isArray(block.items) || block.items.length < 2) err(`${where}: za mało kart.`);
            (block.items || []).forEach((item, i) => {
                if (!isString(item.title, 2)) err(`${where}: karta ${i + 1} bez tytułu.`);
                if (!isString(item.html, 10)) err(`${where}: karta ${i + 1} bez treści.`);
            });
        } else if (block.kind === 'compare') {
            if (!block.left || !isString(block.left.html, 20)) err(`${where}: brak lewej strony porównania.`);
            if (!block.right || !isString(block.right.html, 20)) err(`${where}: brak prawej strony porównania.`);
        } else if (block.kind === 'recap') {
            if (!Array.isArray(block.items) || block.items.length < 3) err(`${where}: za mało punktów podsumowania.`);
            (block.items || []).forEach((item, i) => {
                if (!isString(item, 10)) err(`${where}: punkt ${i + 1} jest zbyt krótki.`);
            });
        }
    });

    ['prose', 'code', 'callout'].forEach((kind) => {
        if (!seenKinds.has(kind)) warn(`${lesson.id}: brak bloku ${kind}.`);
    });
    if (!seenKinds.has('checklist') && !seenKinds.has('recap')) warn(`${lesson.id}: brak checklisty i podsumowania.`);
});

/* Kolejność i kompletność lekcji w modułach */
modules.forEach((module) => {
    const inModule = lessons.filter((lesson) => lesson.module === module.id);
    if (inModule.length < 4) err(`${module.id}: tylko ${inModule.length} lekcji (minimum 4).`);
    inModule.forEach((lesson, index) => {
        const expected = `${module.id}-l${index + 1}`;
        if (lesson.id !== expected) err(`${module.id}: oczekiwano lekcji ${expected}, jest ${lesson.id}.`);
    });
});

/* Globalna kolejność lekcji */
let expectedIndex = 0;
modules.forEach((module) => {
    lessons.filter((lesson) => lesson.module === module.id).forEach((lesson) => {
        if (lessonOrder.get(lesson.id) !== expectedIndex) {
            err(`${lesson.id}: lekcja nie jest na oczekiwanej pozycji ${expectedIndex + 1}.`);
        }
        expectedIndex += 1;
    });
});

/* ---------- Linki wewnętrzne ---------- */
function scanLinks(value, where) {
    if (value == null) return;
    if (typeof value === 'string') {
        const regex = /#\/(lekcja|modul)\/([a-z0-9-]+)/gi;
        let match;
        while ((match = regex.exec(value)) !== null) {
            const type = match[1].toLowerCase();
            const id = match[2];
            if (type === 'lekcja' && !lessonIds.has(id)) err(`${where}: link do nieistniejącej lekcji ${id}.`);
            if (type === 'modul' && !moduleIds.has(id)) err(`${where}: link do nieistniejącego modułu ${id}.`);
        }
        return;
    }
    if (Array.isArray(value)) { value.forEach((item) => scanLinks(item, where)); return; }
    if (typeof value === 'object') {
        Object.keys(value).forEach((key) => scanLinks(value[key], where));
    }
}
scanLinks(lessons, 'treść lekcji');

/* ---------- Ściągawka ---------- */
const cheatGroups = LQ.cheatsheet || [];
if (!Array.isArray(cheatGroups) || cheatGroups.length < 8) err('Ściągawka ma mniej niż 8 kategorii.');
const cheatIds = new Set();
const cheatCommands = new Set();
let cheatCount = 0;
cheatGroups.forEach((group) => {
    if (!isString(group.id, 2)) err('Ściągawka: kategoria bez ID.');
    if (cheatIds.has(group.id)) err(`Ściągawka: duplikat kategorii ${group.id}.`);
    cheatIds.add(group.id);
    if (!isString(group.title, 3)) err(`Ściągawka: kategoria ${group.id} bez tytułu.`);
    if (!isString(group.description, 10)) err(`Ściągawka: kategoria ${group.id} bez opisu.`);
    if (!isString(group.icon, 2)) err(`Ściągawka: kategoria ${group.id} bez ikony.`);
    if (!Array.isArray(group.items) || group.items.length < 5) err(`Ściągawka: kategoria ${group.id} ma mniej niż 5 wpisów.`);
    (group.items || []).forEach((item, index) => {
        cheatCount += 1;
        const where = `Ściągawka / ${group.id} / wpis ${index + 1}`;
        if (!isString(item.cmd, 2)) err(`${where}: brak komendy.`);
        if (!isString(item.desc, 8)) err(`${where}: brak opisu.`);
        if (item.cmd && cheatCommands.has(item.cmd)) err(`${where}: duplikat komendy „${item.cmd}”.`);
        cheatCommands.add(item.cmd);
        if (item.tags != null && !isString(item.tags, 2)) warn(`${where}: puste tagi.`);
    });
});
if (cheatCount < 80) warn(`Ściągawka ma tylko ${cheatCount} wpisów.`);

/* ---------- Słownik ---------- */
const glossary = LQ.glossary || [];
const categories = LQ.glossaryCategories || [];
const categoryIds = new Set();
if (glossary.length < 30) err(`Słownik ma tylko ${glossary.length} pojęć (minimum 30).`);
categories.forEach((category) => {
    if (categoryIds.has(category.id)) err(`Słownik: duplikat kategorii ${category.id}.`);
    categoryIds.add(category.id);
    if (!isString(category.label, 2)) err(`Słownik: kategoria ${category.id} bez etykiety.`);
});
const terms = new Set();
glossary.forEach((item, index) => {
    const where = `Słownik / pojęcie ${index + 1}`;
    if (!isString(item.term, 2)) err(`${where}: brak terminu.`);
    if (terms.has(item.term)) err(`${where}: duplikat terminu „${item.term}”.`);
    terms.add(item.term);
    if (!isString(item.short, 10)) err(`${where}: zbyt krótka definicja.`);
    if (!isString(item.body, 40)) err(`${where}: za krótki opis.`);
    if (!categoryIds.has(item.category)) err(`${where}: nieznana kategoria ${item.category}.`);
    if (!Array.isArray(item.see) || !item.see.length) err(`${where}: brak powiązanych lekcji.`);
    (item.see || []).forEach((id) => {
        if (!lessonIds.has(id)) err(`${where}: nieistniejąca lekcja ${id}.`);
    });
});

/* ---------- Kontrola jakości tekstu ---------- */
const forbidden = ['TODO', 'FIXME', 'lorem ipsum', 'placeholder text'];
function scanText(value, where) {
    if (value == null) return;
    if (typeof value === 'string') {
        const lower = value.toLowerCase();
        forbidden.forEach((word) => {
            if (lower.includes(word.toLowerCase())) err(`${where}: niedokończony tekst „${word}”.`);
        });
        return;
    }
    if (Array.isArray(value)) { value.forEach((item) => scanText(item, where)); return; }
    if (typeof value === 'object') {
        Object.keys(value).forEach((key) => scanText(value[key], where));
    }
}
scanText(lessons, 'Treść');
scanText(glossary, 'Słownik');

/* ---------- Wersja angielska (EN) ---------- */
const enDir = path.join(jsDir, 'en');
const enFiles = ['data.en.js']
    .concat(Array.from({ length: 12 }, (_, i) => `content-${String(i + 1).padStart(2, '0')}.en.js`))
    .concat(['cheatsheet.en.js', 'glossary.en.js']);
let enLoaded = true;
for (const file of enFiles) {
    const full = path.join(enDir, file);
    if (!fs.existsSync(full)) {
        err(`Brak pliku EN: en/${file}`);
        enLoaded = false;
        continue;
    }
    try {
        vm.runInContext(fs.readFileSync(full, 'utf8'), context, { filename: `en/${file}` });
    } catch (error) {
        err(`Błąd wykonania en/${file}: ${error.message}`);
        enLoaded = false;
    }
}
const EN = context.LQ_EN;
const DIACRITICS = /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/;
let enStats = null;

function enField(value, where, min = 1) {
    const trimmed = typeof value === 'string' ? value.trim() : '';
    if (trimmed === '—' || trimmed === '–' || trimmed === '-') return;
    if (typeof value !== 'string' || trimmed.length < min) err(`${where}: brak lub zbyt krótki tekst EN.`);
    else if (DIACRITICS.test(value)) err(`${where}: polskie znaki w treści EN.`);
}

function tagSeq(html) {
    const seq = [];
    const re = /<\/?([a-zA-Z][\w-]*)\b[^>]*>/g;
    let match;
    while ((match = re.exec(html)) !== null) seq.push((match[0][1] === '/' ? '/' : '') + match[1].toLowerCase());
    return seq;
}

function balancedTags(html) {
    const voidTags = new Set(['br', 'img', 'input', 'hr', 'meta', 'link']);
    const stack = [];
    const re = /<\/?([a-zA-Z][\w-]*)\b[^>]*>/g;
    let match;
    while ((match = re.exec(html)) !== null) {
        const closing = match[0][1] === '/';
        const name = match[1].toLowerCase();
        if (voidTags.has(name)) continue;
        if (!closing) stack.push(name);
        else {
            if (!stack.length || stack[stack.length - 1] !== name) return false;
            stack.pop();
        }
    }
    return stack.length === 0;
}

function compareHtml(plHtml, enHtml, where) {
    if (typeof plHtml !== 'string' || typeof enHtml !== 'string') return;
    if (!/[<>]/.test(plHtml)) return;
    const a = tagSeq(plHtml).join(',');
    const b = tagSeq(enHtml).join(',');
    if (a !== b) err(`${where}: struktura tagów HTML różni się od PL (${a} → ${b}).`);
    if (!balancedTags(enHtml)) err(`${where}: niezbalansowane tagi HTML.`);
}

function enHtml(plValue, enValue, where, min = 1) {
    enField(enValue, where, min);
    compareHtml(plValue, enValue, where);
}

function codeSkeleton(code) {
    let out = String(code || '');
    out = out.replace(/\{\{--[\s\S]*?--\}\}/g, '');
    out = out.replace(/\{\{[\s\S]*?\}\}/g, 'ZXQEXPR');
    out = out.replace(/\{!![\s\S]*?!!\}/g, 'ZXQEXPR');
    out = out.replace(/(['"])(?:\\.|(?!\1)[^\\])*\1/g, '$1$1');
    out = out.replace(/\/\/[^\n]*/g, '');
    out = out.replace(/\/\*[\s\S]*?\*\//g, '');
    out = out.replace(/^\s*#[^\n]*/gm, '');
    if (/<\/?[a-z][\w-]*\b/i.test(out)) out = out.replace(/>([^<>]*)</g, '><');
    return out.replace(/\s+/g, ' ').trim();
}

function validateEnBlocks(enBlocks, plBlocks, lessonId) {
    if (!Array.isArray(enBlocks) || enBlocks.length !== plBlocks.length) {
        err(`${lessonId}: liczba bloków EN się różni.`);
        return;
    }
    plBlocks.forEach((pb, i) => {
        const eb = enBlocks[i];
        const where = `${lessonId} / EN blok ${i + 1} (${pb.kind})`;
        if (!eb || typeof eb !== 'object' || eb.kind !== pb.kind) {
            err(`${where}: inny lub brakujący rodzaj bloku.`);
            return;
        }
        if (pb.title != null) enField(eb.title, `${where}: tytuł`, 2);

        if (pb.kind === 'prose') {
            enHtml(pb.html, eb.html, `${where}: treść`, 40);
        } else if (pb.kind === 'cards') {
            if (!Array.isArray(eb.items) || eb.items.length !== (pb.items || []).length) {
                err(`${where}: inna liczba kart.`);
                return;
            }
            eb.items.forEach((item, k) => {
                const plItem = pb.items[k];
                enField(item.title, `${where}: karta ${k + 1} tytuł`, 2);
                enHtml(plItem.html, item.html, `${where}: karta ${k + 1} treść`, 10);
            });
        } else if (pb.kind === 'code') {
            enField(eb.title, `${where}: tytuł`, 2);
            enField(eb.file, `${where}: plik`, 3);
            if (eb.lang !== pb.lang) err(`${where}: inny język kodu.`);
            enField(eb.code, `${where}: kod`, 10);
            if (typeof eb.code === 'string' && DIACRITICS.test(eb.code)) err(`${where}: polskie znaki w kodzie EN.`);
            if (codeSkeleton(pb.code) !== codeSkeleton(eb.code)) err(`${where}: szkielet kodu EN różni się od PL.`);
            if (!Array.isArray(eb.notes) || eb.notes.length !== (pb.notes || []).length) {
                err(`${where}: inna liczba adnotacji do kodu.`);
                return;
            }
            eb.notes.forEach((note, k) => {
                const plNote = pb.notes[k];
                enField(note.label, `${where}: adnotacja ${k + 1} label`, 2);
                if (note.label === plNote.label && !/[<>$(){}'"=\[\]]|->|::/.test(plNote.label) && DIACRITICS.test(plNote.label)) {
                    err(`${where}: nietłumaczona etykieta adnotacji ${k + 1}.`);
                }
                enHtml(plNote.text, note.text, `${where}: adnotacja ${k + 1} opis`, 10);
            });
            if (pb.note != null) enHtml(pb.note, eb.note, `${where}: notatka`, 15);
        } else if (pb.kind === 'terminal') {
            enField(eb.title, `${where}: tytuł`, 2);
            if (JSON.stringify(eb.entries) !== JSON.stringify(pb.entries)) err(`${where}: wpisy terminala EN różnią się od PL.`);
            if (pb.note != null) enHtml(pb.note, eb.note, `${where}: notatka`, 10);
        } else if (pb.kind === 'table') {
            if (!Array.isArray(eb.head) || eb.head.length !== (pb.head || []).length) err(`${where}: inna liczba kolumn.`);
            else eb.head.forEach((cell, k) => enHtml(pb.head[k], cell, `${where}: nagłówek ${k + 1}`, 2));
            if (!Array.isArray(eb.rows) || eb.rows.length !== (pb.rows || []).length) err(`${where}: inna liczba wierszy.`);
            else eb.rows.forEach((row, r) => {
                if (!Array.isArray(row) || row.length !== (pb.rows[r] || []).length) { err(`${where}: wiersz ${r + 1} ma inną liczbę komórek.`); return; }
                row.forEach((cell, k) => enHtml(pb.rows[r][k], cell, `${where}: komórka ${r + 1}.${k + 1}`, 2));
            });
            if (pb.note != null) enHtml(pb.note, eb.note, `${where}: notatka`, 10);
        } else if (pb.kind === 'callout') {
            if (eb.tone !== pb.tone) err(`${where}: inny ton callouta.`);
            enHtml(pb.html, eb.html, `${where}: treść`, 20);
        } else if (pb.kind === 'compare') {
            ['left', 'right'].forEach((side) => {
                const ps = pb[side] || {};
                const es = eb[side] || {};
                enField(es.title, `${where}: ${side} tytuł`, 2);
                enHtml(ps.html, es.html, `${where}: ${side} treść`, 20);
                if (es.tone !== ps.tone) err(`${where}: inny ton strony ${side}.`);
            });
            if (pb.note != null) enHtml(pb.note, eb.note, `${where}: notatka`, 10);
        } else if (pb.kind === 'recap' || pb.kind === 'checklist' || pb.kind === 'steps') {
            if (!Array.isArray(eb.items) || eb.items.length !== (pb.items || []).length) {
                err(`${where}: inna liczba pozycji.`);
                return;
            }
            eb.items.forEach((item, k) => enHtml(pb.items[k], item, `${where}: pozycja ${k + 1}`, 10));
            if (pb.note != null) enHtml(pb.note, eb.note, `${where}: notatka`, 10);
        }
    });
}

if (enLoaded && EN) {
    const enModules = EN.modules || [];
    const enStages = EN.stages || [];
    const enLessons = EN.lessons || [];
    const enGuidelines = EN.guidelines || [];
    if (enModules.length !== modules.length) err(`EN: liczba modułów ${enModules.length} ≠ ${modules.length}.`);
    if (enStages.length !== stages.length) err(`EN: liczba etapów ${enStages.length} ≠ ${stages.length}.`);
    if (enLessons.length !== lessons.length) err(`EN: liczba lekcji ${enLessons.length} ≠ ${lessons.length}.`);
    if (enGuidelines.length !== (LQ.guidelines || []).length) err('EN: inna liczba zasad.');

    modules.forEach((plModule, i) => {
        const em = enModules[i];
        const where = `EN / moduł ${plModule.id}`;
        if (!em || em.id !== plModule.id) { err(`${where}: ID lub kolejność modułu się różni.`); return; }
        enField(em.title, `${where}: tytuł`, 3);
        enField(em.tagline, `${where}: tagline`, 5);
        enField(em.description, `${where}: opis`, 30);
        enField(em.outcome, `${where}: efekt`, 15);
        if (!Array.isArray(em.tags) || em.tags.length !== (plModule.tags || []).length) err(`${where}: inna liczba tagów.`);
        else em.tags.forEach((tag, k) => enField(tag, `${where}: tag ${k + 1}`, 2));
        if (em.level !== plModule.level || em.color !== plModule.color || em.icon !== plModule.icon || em.num !== plModule.num) err(`${where}: zmienione pola techniczne.`);
    });

    stages.forEach((plStage, i) => {
        const es = enStages[i];
        const where = `EN / etap ${plStage.id}`;
        if (!es || es.id !== plStage.id) { err(`${where}: ID lub kolejność etapu się różni.`); return; }
        enField(es.title, `${where}: tytuł`, 3);
        enField(es.subtitle, `${where}: podtytuł`, 3);
        enField(es.description, `${where}: opis`, 20);
        if (JSON.stringify(es.modules) !== JSON.stringify(plStage.modules)) err(`${where}: zmieniona lista modułów.`);
    });

    (LQ.guidelines || []).forEach((pg, i) => {
        const eg = enGuidelines[i];
        if (!eg || eg.icon !== pg.icon) { err(`EN / zasada ${i + 1}: ikona się różni.`); return; }
        enField(eg.title, `EN / zasada ${i + 1}: tytuł`, 3);
        enField(eg.text, `EN / zasada ${i + 1}: tekst`, 20);
    });

    Object.keys(LQ.levels || {}).forEach((key) => {
        const plLevel = LQ.levels[key];
        const enLevel = (EN.levels || {})[key];
        if (!enLevel) { err(`EN / poziom ${key}: brak.`); return; }
        enField(enLevel.label, `EN / poziom ${key}: etykieta`, 2);
        enField(enLevel.description, `EN / poziom ${key}: opis`, 5);
        if (enLevel.tone !== plLevel.tone) err(`EN / poziom ${key}: ton się różni.`);
    });

    let enBlocksTotal = 0;
    let enCodeTotal = 0;
    lessons.forEach((plLesson, i) => {
        const el = enLessons[i];
        const where = `EN / lekcja ${plLesson.id}`;
        if (!el || el.id !== plLesson.id) { err(`${where}: ID lub kolejność lekcji się różni.`); return; }
        if (el.module !== plLesson.module || el.level !== plLesson.level || el.minutes !== plLesson.minutes) err(`${where}: zmienione pola techniczne.`);
        enField(el.title, `${where}: tytuł`, 5);
        enField(el.summary, `${where}: summary`, 15);
        enHtml(plLesson.lead, el.lead, `${where}: lead`, 30);
        if (!Array.isArray(el.objectives) || el.objectives.length !== (plLesson.objectives || []).length) err(`${where}: inna liczba celów.`);
        else el.objectives.forEach((objective, k) => enHtml(plLesson.objectives[k], objective, `${where}: cel ${k + 1}`, 10));
        validateEnBlocks(el.blocks, plLesson.blocks, where);
        enBlocksTotal += (el.blocks || []).length;
        enCodeTotal += (el.blocks || []).filter((block) => block.kind === 'code').length;
    });

    const plCheat = LQ.cheatsheet || [];
    const enCheat = EN.cheatsheet || [];
    if (enCheat.length !== plCheat.length) err(`EN / ściągawka: liczba kategorii ${enCheat.length} ≠ ${plCheat.length}.`);
    plCheat.forEach((pg, i) => {
        const eg = enCheat[i];
        const where = `EN / ściągawka ${pg.id}`;
        if (!eg || eg.id !== pg.id) { err(`${where}: ID lub kolejność kategorii się różni.`); return; }
        enField(eg.title, `${where}: tytuł`, 3);
        enField(eg.description, `${where}: opis`, 10);
        if (eg.icon !== pg.icon) err(`${where}: zmieniona ikona.`);
        if (!Array.isArray(eg.items) || eg.items.length !== (pg.items || []).length) { err(`${where}: inna liczba wpisów.`); return; }
        eg.items.forEach((item, k) => {
            const plItem = pg.items[k];
            if (item.cmd !== plItem.cmd) err(`${where} / wpis ${k + 1}: zmieniona komenda.`);
            enHtml(plItem.desc, item.desc, `${where} / wpis ${k + 1}: opis`, 8);
            enField(item.tags, `${where} / wpis ${k + 1}: tagi`, 2);
        });
    });

    const enCats = EN.glossaryCategories || [];
    if (enCats.length !== (LQ.glossaryCategories || []).length) err('EN / słownik: inna liczba kategorii.');
    else (LQ.glossaryCategories || []).forEach((pc, i) => {
        const ec = enCats[i];
        if (!ec || ec.id !== pc.id) { err(`EN / słownik: kategorii ${pc.id} brak lub zła kolejność.`); return; }
        enField(ec.label, `EN / słownik / kategoria ${pc.id}`, 2);
    });

    const enGloss = EN.glossary || [];
    if (enGloss.length !== glossary.length) err(`EN / słownik: liczba pojęć ${enGloss.length} ≠ ${glossary.length}.`);
    const enTerms = new Set();
    glossary.forEach((pg, i) => {
        const eg = enGloss[i];
        const where = `EN / słownik / pojęcie ${i + 1}`;
        if (!eg) { err(`${where}: brak.`); return; }
        if (eg.key !== pg.term) err(`${where}: klucz EN nie odpowiada terminowi PL „${pg.term}”.`);
        enField(eg.term, `${where}: termin`, 2);
        if (enTerms.has(eg.term)) err(`${where}: duplikat terminu EN „${eg.term}”.`);
        enTerms.add(eg.term);
        if (eg.category !== pg.category) err(`${where}: inna kategoria.`);
        if (JSON.stringify(eg.see || []) !== JSON.stringify(pg.see || [])) err(`${where}: inne powiązane lekcje.`);
        enField(eg.short, `${where}: krótka definicja`, 10);
        enHtml(pg.body, eg.body, `${where}: opis`, 40);
    });

    enStats = {
        lessons: enLessons.length,
        blocks: enBlocksTotal,
        code: enCodeTotal,
        cheatGroups: enCheat.length,
        cheatItems: enCheat.reduce((sum, group) => sum + (group.items || []).length, 0),
        glossary: enGloss.length
    };
} else if (!EN) {
    err('Brak window.LQ_EN — nie wczytano danych angielskich.');
}

/* ---------- Podsumowanie ---------- */
const totalMinutes = lessons.reduce((sum, lesson) => sum + lesson.minutes, 0);
const totalBlocks = lessons.reduce((sum, lesson) => sum + lesson.blocks.length, 0);
const totalObjectives = lessons.reduce((sum, lesson) => sum + lesson.objectives.length, 0);
const totalCode = lessons.reduce((sum, lesson) => sum + lesson.blocks.filter((block) => block.kind === 'code').length, 0);

console.log('');
console.log('LaravelQuest — raport walidacji');
console.log('================================');
console.log(`Moduły:        ${modules.length}`);
console.log(`Etapy:         ${stages.length}`);
console.log(`Lekcje:        ${lessons.length}`);
console.log(`Bloki:         ${totalBlocks}`);
console.log(`Cele:          ${totalObjectives}`);
console.log(`Przykłady:     ${totalCode}`);
console.log(`Czas:          ${totalMinutes} min (${(totalMinutes / 60).toFixed(1)} h)`);
console.log(`Ściągawka:     ${cheatGroups.length} kategorii, ${cheatCount} wpisów`);
console.log(`Słownik:       ${glossary.length} pojęć`);
console.log(`Rodzaje bloków: ${Object.keys(allBlockKinds).sort().map((kind) => `${kind} (${allBlockKinds[kind]})`).join(', ')}`);
if (enStats) {
    console.log(`EN / lekcje:   ${enStats.lessons}, bloki: ${enStats.blocks}, przykłady: ${enStats.code}`);
    console.log(`EN / ściągawka: ${enStats.cheatGroups} kategorii, ${enStats.cheatItems} wpisów`);
    console.log(`EN / słownik:  ${enStats.glossary} pojęć`);
}
console.log('');

if (warnings.length) {
    console.log(`Ostrzeżenia (${warnings.length}):`);
    warnings.forEach((message) => console.log(`  ! ${message}`));
    console.log('');
}

if (errors.length) {
    console.error(`Błędy (${errors.length}):`);
    errors.forEach((message) => console.error(`  x ${message}`));
    console.error('');
    process.exit(1);
}

console.log('Wynik: OK — struktura i treść są spójne.');
