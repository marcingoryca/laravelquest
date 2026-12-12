/* Moduł 11 — Frontend w Laravelu */
(function (LQ) {
    'use strict';

    LQ.addLessons([
        {
            id: 'm11-l1',
            module: 'm11',
            title: 'Vite i zarządzanie assetami',
            summary: 'Dev server, build produkcyjny i wersjonowanie plików bez ręcznej roboty.',
            lead: 'Laravel nie wymusza jednego frontendu, ale wymusza jakiś sposób dostarczania CSS i JS. Vite zastąpił Mix: daje szybki HMR w development i zoptymalizowany build w produkcji.',
            level: 'core',
            minutes: 12,
            objectives: [
                'Skonfigurować Vite i podłączyć assety przez <code>@vite</code>',
                'Uruchomić tryb deweloperski i build produkcyjny',
                'Bezpiecznie używać zmiennych <code>VITE_</code>',
                'Zrozumieć manifest i cache busting'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Dwa tryby, jeden punkt wejścia',
                    html: '<p>W trybie deweloperskim Vite uruchamia serwer z HMR. Zmiana CSS lub JS odświeża moduł bez pełnego przeładowania strony. Laravel wykrywa, że dev server działa, i generuje odpowiednie tagi. W produkcji Vite buduje pliki do <code>public/build</code> i tworzy manifest z nazwami zawierającymi hash.</p>' +
                        '<p>Dyrektywa <code>@vite([...])</code> przyjmuje ścieżki źródeł, nie plików wynikowych. W layoutcie umieszczasz ją raz. Vite sam doda CSS i JS, a w produkcji odczyta manifest i wygeneruje poprawne URL-e. Hash w nazwie pliku rozwiązuje problem cache przeglądarki: nowa wersja to nowa nazwa.</p>' +
                        '<p>Zmienne środowiskowe frontendu muszą zaczynać się od <code>VITE_</code> i są wbudowywane w bundle. To oznacza, że są publiczne. Nigdy nie umieszczaj tam sekretów, kluczy prywatnych ani tokenów administracyjnych. Sekret zostaje po stronie serwera.</p>'
                },
                {
                    kind: 'code',
                    title: 'Konfiguracja Vite',
                    file: 'vite.config.js',
                    lang: 'js',
                    code: String.raw`import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [
        laravel({
            input: [
                'resources/css/app.css',
                'resources/js/app.js',
            ],
            refresh: [
                'resources/views/**',
                'routes/**',
            ],
        }),
        tailwindcss(),
    ],
});`,
                    notes: [
                        { label: 'input', text: 'Lista źródeł, które mają trafić do builda. Każdy plik to punkt wejścia; importy w środku są łączone.' },
                        { label: 'refresh', text: 'Pliki, których zmiana ma odświeżyć przeglądarkę w trybie dev. Widoki i trasy są dobrym wyborem.' },
                        { label: 'tailwindcss()', text: 'Plugin Tailwind 4. Jeśli nie używasz Tailwinda, usuń tę linię i zależność.' },
                        { label: 'laravel()', text: 'Plugin integruje Vite z Laravelem: manifest, HMR i ścieżki publiczne.' }
                    ],
                    note: 'Nie dodawaj do <code>input</code> plików, które nie są importowane nigdzie indziej. Każdy punkt wejścia zwiększa liczbę żądań i komplikuje build.'
                },
                {
                    kind: 'code',
                    title: 'Podłączenie w layoucie',
                    file: 'resources/views/layouts/app.blade.php',
                    lang: 'blade',
                    code: String.raw`<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">

    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>`,
                    notes: [
                        { label: '@vite', text: 'W dev generuje tagi do serwera Vite, w produkcji do plików z manifestu. Nie dodawaj ręcznie <code>&lt;script src="/build/..."></code>.' },
                        { label: 'Kolejność', text: 'CSS przed JS. Vite i tak zachowa zależności, ale czytelność się liczy.' },
                        { label: 'Brak CDN', text: 'Assety są serwowane lokalnie. Dla bibliotek używaj npm, nie losowych linków z CDN.' }
                    ],
                    note: 'Jeśli w produkcji widzisz błąd „Vite manifest not found”, nie uruchomiłeś <code>npm run build</code> lub build trafił do złego katalogu.'
                },
                {
                    kind: 'terminal',
                    title: 'Cykl pracy',
                    entries: [
                        {
                            cmd: 'npm install',
                            out: 'added 142 packages, and audited 143 packages in 3s'
                        },
                        {
                            cmd: 'npm run dev',
                            out: 'VITE v6.0.0  ready in 312 ms\n➜  Local:   http://localhost:5173/\n➜  press h + enter to show help'
                        },
                        {
                            cmd: 'npm run build',
                            out: 'vite v6.0.0 building for production...\n✓ 42 modules transformed.\ndist/assets/app-C3f9a1.js   18.42 kB │ gzip: 6.21 kB\n✓ built in 1.24s'
                        }
                    ],
                    note: 'W produkcji uruchamiasz <code>npm ci && npm run build</code> w pipeline. Katalog <code>node_modules</code> nie jest wdrażany.'
                },
                {
                    kind: 'table',
                    title: 'Gdzie co trafia',
                    head: ['Ścieżka', 'Rola', 'Publiczne?'],
                    rows: [
                        ['<code>resources/css</code>', 'Źródła CSS', 'Nie'],
                        ['<code>resources/js</code>', 'Źródła JS', 'Nie'],
                        ['<code>public/build</code>', 'Wynik builda Vite', 'Tak'],
                        ['<code>public/images</code>', 'Statyczne obrazy', 'Tak'],
                        ['<code>storage/app/public</code>', 'Uploady przez storage:link', 'Tak, przez link'],
                        ['<code>public/hot</code>', 'Znacznik dev servera', 'Tylko lokalnie'],
                        ['<code>vite.config.js</code>', 'Konfiguracja builda', 'Nie']
                    ],
                    note: 'Nie edytuj plików w <code>public/build</code>. Są generowane i zostaną nadpisane przy następnym buildzie.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'VITE_ nie jest sekretem',
                    html: '<p>Wszystko, co trafia do bundle, jest widoczne w przeglądarce. <code>VITE_API_KEY</code> to nie sekret, a publiczny identyfikator. Klucze prywatne, tokeny serwerowe i hasła zostają w <code>.env</code> po stronie serwera i nigdy nie są importowane do JS. Jeśli klucz musi być użyty w przeglądarce, musi być ograniczony domeną i uprawnieniami.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Vite działa inaczej w dev i produkcji.',
                        '@vite wskazuje źródła, nie pliki wynikowe.',
                        'Hash w nazwie pliku rozwiązuje cache.',
                        'Zmienne VITE_ są publiczne.'
                    ]
                }
            ]
        },
        {
            id: 'm11-l2',
            module: 'm11',
            title: 'Livewire: interaktywność bez SPA',
            summary: 'Komponenty po stronie serwera, które zachowują się jak dynamiczny frontend.',
            lead: 'Livewire pozwala budować interaktywne fragmenty bez pisania osobnego API i klienta SPA. Stan żyje na serwerze, a przeglądarka wysyła aktualizacje. To nie magia — to żądania HTTP i diff HTML.',
            level: 'core',
            minutes: 14,
            objectives: [
                'Utworzyć komponent Livewire z właściwościami i akcjami',
                'Wiązać pola formularza przez <code>wire:model</code>',
                'Walidować dane w komponencie',
                'Wiedzieć, kiedy Livewire wystarcza, a kiedy potrzebny jest SPA'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Stan na serwerze',
                    html: '<p>Komponent Livewire to klasa PHP i widok Blade. Publiczne właściwości są stanem, który przeglądarka synchronizuje z serwerem. Akcje (<code>save()</code>, <code>increment()</code>) wywołują metodę po stronie serwera, a Livewire odsyła zaktualizowany HTML. Nie musisz pisać endpointu API ani osobnego store\'a.</p>' +
                        '<p><code>wire:model</code> wiąże pole z właściwością. Domyślnie synchronizacja następuje przy zmianie (debounce), a <code>wire:model.live</code> wymusza natychmiastowe żądanie. Każde takie żądanie to round-trip do serwera. Przy dużych formularzach i częstych zmianach może to być kosztowne — używaj <code>.debounce</code> i <code>.blur</code> świadomie.</p>' +
                        '<p>Livewire świetnie nadaje się do paneli, formularzy, tabel z filtrami i prostych interakcji. Nie zastępuje aplikacji SPA, w której potrzebujesz offline, złożonego stanu klienta lub natychmiastowej reakcji bez sieci. Wybór jest kompromisem, nie religią.</p>'
                },
                {
                    kind: 'code',
                    title: 'Komponent wyszukiwarki',
                    file: 'app/Livewire/PostSearch.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Livewire;

use App\Models\Post;
use Livewire\Component;
use Livewire\WithPagination;

class PostSearch extends Component
{
    use WithPagination;

    public string $search = '';

    public string $status = 'published';

    protected function rules(): array
    {
        return [
            'search' => ['nullable', 'string', 'max:80'],
            'status' => ['required', 'in:draft,published,archived'],
        ];
    }

    public function updatingSearch(): void
    {
        $this->resetPage();
    }

    public function render()
    {
        $this->validate();

        $posts = Post::query()
            ->when($this->search, fn ($q, $search) => $q->where('title', 'like', "%{$search}%"))
            ->where('status', $this->status)
            ->latest()
            ->paginate(10);

        return view('livewire.post-search', compact('posts'));
    }
}`,
                    notes: [
                        { label: 'public $search', text: 'Stan publiczny jest synchronizowany z przeglądarką. Nie trzymaj tu sekretów ani całych modeli.' },
                        { label: 'rules()', text: 'Walidacja po stronie serwera. Livewire może pokazać błędy w widoku, ale reguły nadal są egzekwowane.' },
                        { label: 'updatingSearch()', text: 'Hook przed aktualizacją właściwości. Resetuje paginację, żeby wyniki nie zaczynały się od nieistniejącej strony.' },
                        { label: 'when(...)', text: 'Warunkowy filtr. Gdy search jest puste, zapytanie nie dodaje <code>where</code>.' },
                        { label: 'render()', text: 'Zwraca widok z danymi. Livewire wyrenderuje go ponownie po każdej akcji.' }
                    ],
                    note: 'Nie wykonuj ciężkich zapytań w <code>render()</code> bez cache ani limitu. Każda zmiana pola może wywołać render.'
                },
                {
                    kind: 'code',
                    title: 'Widok komponentu Livewire',
                    file: 'resources/views/livewire/post-search.blade.php',
                    lang: 'blade',
                    code: String.raw`<div>
    <input
        type="search"
        wire:model.live.debounce.300ms="search"
        placeholder="Szukaj postów..."
        class="input"
    >

    <select wire:model.live="status" class="input">
        <option value="published">Opublikowane</option>
        <option value="draft">Szkice</option>
        <option value="archived">Archiwum</option>
    </select>

    @error('search')
        <p class="error">{{ $message }}</p>
    @enderror

    <ul>
        @forelse ($posts as $post)
            <li wire:key="post-{{ $post->id }}">
                <a href="{{ route('posts.show', $post) }}">{{ $post->title }}</a>
            </li>
        @empty
            <li>Brak wyników.</li>
        @endforelse
    </ul>

    {{ $posts->links() }}
</div>`,
                    notes: [
                        { label: 'wire:model.live.debounce.300ms', text: 'Wysyła żądanie po 300 ms od ostatniej zmiany. <code>.live</code> wymusza aktualizację na bieżąco.' },
                        { label: 'wire:model.live', text: 'Select aktualizuje się natychmiast po zmianie. Dla filtrów to zwykle pożądane.' },
                        { label: '@error', text: 'Pokazuje błąd walidacji właściwości. Livewire integruje się z systemem błędów Laravela.' },
                        { label: 'wire:key', text: 'Stabilny klucz elementu listy. Pomaga Livewire poprawnie odróżnić elementy przy zmianie kolejności.' },
                        { label: '$posts->links()', text: 'Paginacja Livewire. Linki działają bez przeładowania strony.' }
                    ],
                    note: 'Nie ustawiaj <code>.live</code> na każdym polu dużego formularza. Każde żądanie kosztuje; często wystarczy walidacja przy submit.'
                },
                {
                    kind: 'table',
                    title: 'Livewire w praktyce',
                    head: ['Element', 'Rola', 'Uwaga'],
                    rows: [
                        ['<code>public</code> property', 'Stan komponentu', 'Synchronizowany z klientem.'],
                        ['<code>wire:model</code>', 'Wiązanie pola', 'Domyślnie po zmianie; <code>.live</code> natychmiast.'],
                        ['Akcja publiczna', 'Metoda wywoływana z UI', 'Może przyjmować parametry.'],
                        ['<code>wire:click</code>', 'Wywołanie akcji', 'Używaj na przyciskach, nie na divach bez ARIA.'],
                        ['<code>wire:key</code>', 'Tożsamość elementu w pętli', 'Wymagane przy listach.'],
                        ['<code>wire:poll</code>', 'Odpytywanie serwera', 'Nie nadużywaj; to ruch HTTP.'],
                        ['<code>wire:loading</code>', 'Stan ładowania', 'Dobre dla UX przy wolnym żądaniu.']
                    ],
                    note: 'Livewire nie zwalnia z myślenia o wydajności. Każda akcja to żądanie HTTP, serializacja stanu i render HTML.'
                },
                {
                    kind: 'callout',
                    tone: 'why',
                    title: 'Livewire skraca odległość między backendem a UI',
                    html: '<p>W klasycznym SPA musisz zaprojektować API, klienta, stan i synchronizację. W Livewire logika zostaje w PHP, blisko modeli i walidacji. Dla zespołu Laravelowego to ogromna przewaga. Cena: każde zdarzenie to round-trip, a stan jest publiczny. Nie nadaje się do aplikacji offline ani do bardzo częstych interakcji, gdzie liczy się każda milisekunda.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Livewire trzyma stan na serwerze.',
                        'Każda akcja to żądanie HTTP i render.',
                        '<code>wire:model.live</code> jest kosztowny — używaj debounce.',
                        'Livewire nie zastępuje SPA w każdej sytuacji.'
                    ]
                }
            ]
        },
        {
            id: 'm11-l3',
            module: 'm11',
            title: 'Inertia.js: SPA bez API',
            summary: 'Routing po stronie Laravela, komponenty po stronie klienta.',
            lead: 'Inertia łączy serwerowy routing z reaktywnym frontendem. Nie budujesz osobnego API — kontroler zwraca komponent i propsy. Klient dostaje JSON, a nie HTML, ale adresy i kontrolery pozostają Laravelowe.',
            level: 'core',
            minutes: 14,
            objectives: [
                'Wyjaśnić model działania Inertia',
                'Zwracać komponenty przez <code>Inertia::render()</code>',
                'Przekazywać propsy i dane współdzielone',
                'Ocenić, kiedy Inertia jest lepsza od Livewire'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Jedna aplikacja, dwa środowiska',
                    html: '<p>W Inertia przeglądarka wysyła żądanie do Laravela. Kontroler zwraca <code>Inertia::render(\'Posts/Index\', [\'posts\' => $posts])</code>. Przy pierwszym wejściu Laravel zwraca HTML z danymi osadzonymi w atrybucie <code>data-page</code>. Kolejne nawigacje przechwytuje klient Inertia i pobiera tylko JSON z nowymi propsami, bez pełnego przeładowania.</p>' +
                        '<p>Nie ma <code>routes/api.php</code> dla własnego frontendu. Routing, middleware, autoryzacja i walidacja zostają po stronie Laravela. Komponenty Vue/React odpowiadają za UI. To zmniejsza liczbę warstw, ale wymaga znajomości frameworka frontendowego i builda Vite.</p>' +
                        '<p>Inertia ma tryb SSR, który renderuje pierwszą stronę po stronie serwera. To poprawia SEO i pierwsze malowanie, ale komplikuje deployment (dodatkowy proces Node). Dla aplikacji za loginem SSR często nie jest potrzebne.</p>'
                },
                {
                    kind: 'code',
                    title: 'Kontroler zwracający stronę Inertia',
                    file: 'app/Http/Controllers/PostController.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Inertia\Inertia;

class PostController extends Controller
{
    public function index()
    {
        return Inertia::render('Posts/Index', [
            'posts' => Post::query()
                ->with('author:id,name')
                ->latest()
                ->paginate(12),
            'filters' => request()->only('search'),
        ]);
    }

    public function show(Post $post)
    {
        return Inertia::render('Posts/Show', [
            'post' => $post->load('author', 'tags'),
        ]);
    }
}`,
                    notes: [
                        { label: 'Inertia::render', text: 'Pierwszy argument to nazwa komponentu frontendowego, drugi — propsy przekazywane do niego.' },
                        { label: 'Paginator', text: 'Inertia rozumie paginator Laravela i przekazuje dane oraz linki do klienta.' },
                        { label: 'filters', text: 'Tylko wybrane parametry trafiają do frontendu. Nie przekazuj całego requestu.' },
                        { label: 'load(...)', text: 'Eager loading przed serializacją. Inertia nie robi tego automatycznie.' }
                    ],
                    note: 'Nie zwracaj modeli bez mapowania, jeśli zawierają dane wrażliwe. Użyj API Resource lub jawnej tablicy propsów.'
                },
                {
                    kind: 'code',
                    title: 'Komponent Vue z formularzem',
                    file: 'resources/js/Pages/Posts/Create.vue',
                    lang: 'vue',
                    code: String.raw`<script setup>
import { useForm } from '@inertiajs/vue3';

const form = useForm({
    title: '',
    body: '',
});

function submit() {
    form.post('/posts', {
        onSuccess: () => form.reset(),
    });
}
</script>

<template>
    <form @submit.prevent="submit">
        <input v-model="form.title" type="text">
        <p v-if="form.errors.title">{{ form.errors.title }}</p>

        <textarea v-model="form.body"></textarea>
        <p v-if="form.errors.body">{{ form.errors.body }}</p>

        <button type="submit" :disabled="form.processing">Zapisz</button>
    </form>
</template>`,
                    notes: [
                        { label: 'useForm', text: 'Inertia dostarcza helper do stanu formularza, błędów i stanu przetwarzania.' },
                        { label: 'form.post', text: 'Wysyła żądanie do Laravela. Po sukcesie Inertia przeładuje props, bez pełnej nawigacji.' },
                        { label: 'form.errors', text: 'Błędy walidacji z serwera. Nie musisz budować własnego mechanizmu.' },
                        { label: 'form.processing', text: 'Blokuje przycisk w trakcie żądania. Dobre dla UX i zapobiegania duplikatom.' }
                    ],
                    note: 'CSRF jest obsługiwany przez Laravela i klienta Inertia. Nie musisz ręcznie dodawać tokenu do każdego żądania, ale nie wyłączaj middleware.'
                },
                {
                    kind: 'table',
                    title: 'Wybór warstwy frontendowej',
                    head: ['Podejście', 'Zalety', 'Kiedy wybrać'],
                    rows: [
                        ['Blade + Alpine', 'Najprostsze, mało JS, szybki start', 'Aplikacje CRUD, małe interakcje.'],
                        ['Livewire', 'Stan w PHP, mało JS, szybkie iteracje', 'Panele, formularze, tabele.'],
                        ['Inertia + Vue/React', 'SPA bez osobnego API, routing Laravela', 'Zespoły znające Vue/React, złożony UI.'],
                        ['Osobne API + SPA', 'Pełna separacja, wielu klientów', 'Aplikacje mobilne, publiczne API, duży zespół frontendowy.'],
                        ['Statyczny frontend + API', 'CDN, niezależny deployment', 'Marketing, dokumentacja, osobny zespół.']
                    ],
                    note: 'Nie wybieraj SPA, jeśli wystarczy Blade. Każda warstwa to koszt utrzymania, buildów i błędów integracji.'
                },
                {
                    kind: 'callout',
                    tone: 'why',
                    title: 'Inertia nie usuwa złożoności',
                    html: '<p>Inertia upraszcza integrację, bo nie masz osobnego API i klienta HTTP. Nadal jednak masz dwa środowiska: PHP i JavaScript. Nadal musisz myśleć o propsach, serializacji, błędach i wydajności. To dobry kompromis dla zespołów, które chcą SPA bez podwójnego modelu danych. Nie jest skrótem do „frontendu bez wiedzy o frontendzie”.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Inertia używa routingu Laravela, ale renderuje komponenty klienta.',
                        'Props są kontraktem — nie wysyłaj całych modeli bez kontroli.',
                        'Formularze mają gotowe wsparcie błędów i stanu.',
                        'Inertia to kompromis, nie uniwersalny najlepszy wybór.'
                    ]
                }
            ]
        },
        {
            id: 'm11-l4',
            module: 'm11',
            title: 'Alpine, Tailwind i wybór stosu',
            summary: 'Małe narzędzia do małych problemów i świadoma decyzja o reszcie.',
            lead: 'Nie każda interakcja wymaga SPA. Alpine potrafi obsłużyć dropdown, modal i toggle w kilku atrybutach. Tailwind porządkuje stylowanie. Razem dają lekki frontend bez builda złożonego jak aplikacja.',
            level: 'core',
            minutes: 13,
            objectives: [
                'Używać podstawowych dyrektyw Alpine',
                'Stylować komponenty Tailwindem bez duplikacji',
                'Dobierać stos do złożoności interfejsu',
                'Dbać o dostępność i progresywne ulepszanie'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Alpine to lokalny stan',
                    html: '<p>Alpine.js działa na poziomie znacznika: <code>x-data</code> definiuje stan, <code>x-show</code> przełącza widoczność, <code>x-on</code> wiąże zdarzenia, a <code>x-bind</code> atrybuty. Nie ma globalnego store\'a ani routingu. To idealne do dropdownów, modali, zakładek i prostych formularzy. Kod jest blisko HTML, więc łatwo zobaczyć, co robi.</p>' +
                        '<p>Tailwind to zestaw klas użytkowych. Zamiast pisać własny CSS dla każdego komponentu, komponujesz klasy w markupie. W Laravelu często łączy się Tailwind z komponentami Blade, żeby powtarzalne warianty nie rozjeżdżały się. Nie oznacza to, że każdy element musi mieć dziesięć klas — komponenty i <code>@apply</code> nadal mają sens.</p>' +
                        '<p>Dostępność nie jest opcjonalna. Modal powinien mieć <code>role="dialog"</code>, <code>aria-modal</code>, zamknięcie klawiszem Escape i zarządzanie fokusem. Dropdown powinien być obsługiwany klawiaturą. Alpine ułatwia implementację, ale nie robi tego automatycznie.</p>'
                },
                {
                    kind: 'code',
                    title: 'Modal w Alpine',
                    file: 'resources/views/components/modal.blade.php',
                    lang: 'blade',
                    code: String.raw`<div
    x-data="{ open: false }"
    x-on:keydown.escape.window="open = false"
>
    <button type="button" x-on:click="open = true">
        Otwórz szczegóły
    </button>

    <div
        x-show="open"
        x-cloak
        role="dialog"
        aria-modal="true"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
    >
        <div class="w-full max-w-lg rounded-xl bg-white p-6">
            <h2 class="text-lg font-semibold">Szczegóły</h2>
            <p class="mt-2 text-sm text-gray-600">{{ $slot }}</p>

            <button type="button" x-on:click="open = false">
                Zamknij
            </button>
        </div>
    </div>
</div>`,
                    notes: [
                        { label: 'x-data', text: 'Definiuje lokalny stan komponentu. <code>open</code> jest prywatny dla tego fragmentu.' },
                        { label: 'x-on:keydown.escape.window', text: 'Zamyka modal klawiszem Escape, nawet gdy fokus jest gdzie indziej. Dobre dla dostępności.' },
                        { label: 'x-show + x-cloak', text: 'Ukrywa element bez usuwania z DOM. <code>x-cloak</code> zapobiega mignięciu przed inicjalizacją Alpine.' },
                        { label: 'role="dialog"', text: 'Informuje technologie asystujące o typie okna. <code>aria-modal</code> wskazuje, że tło jest nieaktywne.' },
                        { label: 'Tailwind', text: 'Klasy użytkowe budują układ i wygląd bez osobnego pliku CSS. Powtarzalne warianty wydziel do komponentu.' }
                    ],
                    note: 'Prawdziwy modal powinien jeszcze przenosić fokus do środka i przywracać go po zamknięciu. Alpine pomaga, ale trzeba to jawnie zaimplementować.'
                },
                {
                    kind: 'code',
                    title: 'Inicjalizacja Alpine w Vite',
                    file: 'resources/js/app.js',
                    lang: 'js',
                    code: String.raw`import Alpine from 'alpinejs';

window.Alpine = Alpine;

Alpine.start();`,
                    notes: [
                        { label: 'import Alpine', text: 'Alpine jest zależnością npm, nie skryptem z CDN. Dzięki temu wersja jest kontrolowana.' },
                        { label: 'Alpine.start()', text: 'Inicjalizuje dyrektywy na istniejącym DOM. Wywołaj po zaimportowaniu, przed interakcją użytkownika.' },
                        { label: 'window.Alpine', text: 'Przydatne do debugowania w konsoli. Nie jest wymagane do działania.' }
                    ],
                    note: 'Jeśli używasz Livewire, Alpine jest już dołączony. Nie inicjalizuj drugiej kopii, bo dyrektywy mogą się konfliktować.'
                },
                {
                    kind: 'table',
                    title: 'Kiedy jaki stos',
                    head: ['Złożoność', 'Rekomendacja', 'Uzasadnienie'],
                    rows: [
                        ['Strona z kilkoma toggle', 'Blade + Alpine', 'Najmniej kodu i zależności.'],
                        ['Panel z filtrami i tabelą', 'Livewire', 'Stan i walidacja zostają w PHP.'],
                        ['Rozbudowany interfejs SPA', 'Inertia + Vue/React', 'Komponenty i reaktywność bez osobnego API.'],
                        ['Wielu klientów, mobile', 'API + SPA', 'Kontrakt niezależny od frontendu.'],
                        ['Landing page', 'Blade + Tailwind', 'Szybko, SEO, mało JS.'],
                        ['Aplikacja offline', 'SPA/PWA', 'Livewire wymaga sieci.']
                    ],
                    note: 'Wybór stosu powinien wynikać z zespołu, wymagań i kosztu utrzymania. Nie z mody na Twitterze.'
                },
                {
                    kind: 'callout',
                    tone: 'tip',
                    title: 'Progresywne ulepszanie nadal ma sens',
                    html: '<p>Formularz powinien działać bez JavaScriptu, jeśli to możliwe. Alpine może dodać wygodę, ale nie powinien być jedyną drogą do zapisania danych. Przycisk wysyłający formularz przez <code>fetch</code> bez fallbacku jest kruchy. Blade + POST + redirect działa wszędzie i jest łatwiejszy w testach.</p>'
                },
                {
                    kind: 'checklist',
                    title: 'Zanim przejdziesz dalej',
                    items: [
                        'Alpine jest używany do lokalnego stanu, nie do całej aplikacji.',
                        'Modal i dropdown mają obsługę klawiatury.',
                        'Komponenty Blade redukują duplikację klas Tailwind.',
                        'Wybór stosu wynika z wymagań, nie z mody.'
                    ]
                }
            ]
        }
    ]);
})(window.LARAVELQUEST);
