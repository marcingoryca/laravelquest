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
