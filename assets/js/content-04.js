/* Moduł 04 — Blade */
(function (LQ) {
    'use strict';

    LQ.addLessons([
        {
            id: 'm04-l1',
            module: 'm04',
            title: 'Blade: składnia i escaping',
            summary: 'Szablony czytelne dla człowieka, bezpieczne dla użytkownika.',
            lead: 'Blade kompiluje się do zwykłego PHP, ale nie wygląda jak PHP. To celowe: widok ma opisywać interfejs, a nie mieszać HTML z logiką. Najważniejsza umiejętność to świadome wybieranie między escapowaniem a zaufanym HTML.',
            level: 'core',
            minutes: 13,
            objectives: [
                'Stosować <code>{{ }}</code> i rozumieć różnicę względem <code>{!! !!}</code>',
                'Używać pętli, warunków i zmiennej <code>$loop</code>',
                'Korzystać z dyrektyw pomocniczych: <code>@class</code>, <code>@checked</code>, <code>@json</code>',
                'Unikać logiki biznesowej w szablonie'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Blade nie jest drugim PHP',
                    html: '<p>Pliki <code>.blade.php</code> są kompilowane do PHP i cache\'owane w <code>storage/framework/views</code>. Dzięki temu w produkcji nie ma narzutu parsowania przy każdym żądaniu. Składnia jest minimalna: <code>{{ $zmienna }}</code> wypisuje wartość z escapowaniem HTML, <code>@if</code> i <code>@foreach</code> zastępują bloki PHP, a <code>@include</code> wstawia inny widok.</p>' +
                        '<p>Podwójne nawiasy <strong>escapują</strong> znaki <code>&lt;</code>, <code>&gt;</code>, <code>&</code> i cudzysłowy. To domyślna ochrona przed XSS. Potrójne <code>{!! $html !!}</code> wstawia surowy HTML — używaj tylko dla treści, która została wygenerowana przez zaufany parser lub została wcześniej sanityzowana. Jeśli nie masz pewności, użyj <code>{{ }}</code>.</p>' +
                        '<p>Widok nie powinien wykonywać zapytań do bazy, wysyłać maili ani podejmować decyzji biznesowych. Może formatować dane, wybierać klasę CSS i renderować komponent. Jeśli szablon robi więcej, przenieś logikę do kontrolera, view modelu lub komponentu.</p>'
                },
                {
                    kind: 'code',
                    title: 'Lista postów bez logiki biznesowej',
                    file: 'resources/views/posts/index.blade.php',
                    lang: 'blade',
                    code: String.raw`@extends('layouts.app')

@section('title', 'Posty')

@section('content')
    <h1>Posty</h1>

    @forelse ($posts as $post)
        <article @class(['post', 'post--featured' => $post->is_featured])>
            <h2>
                <a href="{{ route('posts.show', $post) }}">{{ $post->title }}</a>
            </h2>

            <p>{{ Str::limit($post->excerpt, 160) }}</p>

            <p class="meta">
                {{ $post->author->name }}
                · {{ $post->published_at?->translatedFormat('d M Y') }}
                · {{ $loop->iteration }} z {{ $loop->count }}
            </p>
        </article>
    @empty
        <p>Nie ma jeszcze żadnych postów.</p>
    @endforelse

    {{ $posts->links() }}
@endsection`,
                    notes: [
                        { label: '@extends / @section', text: 'Dziedziczy layout i wypełnia sekcje. <code>@section(\'title\', ...)</code> ustawia krótką wartość, a blok <code>@section ... @endsection</code> — dłuższą treść.' },
                        { label: '@forelse', text: 'Pętla z obsługą pustej kolekcji. <code>@empty</code> zastępuje ręczne <code>@if ($posts->isEmpty())</code>.' },
                        { label: '@class([...])', text: 'Buduje atrybut <code>class</code> na podstawie warunków. Czystsze niż sklejanie stringów i potrójne cudzysłowy.' },
                        { label: '{{ $post->title }}', text: 'Escapuje tytuł. Nawet jeśli użytkownik wpisze <code>&lt;script&gt;</code>, zobaczy tekst, a nie wykonany skrypt.' },
                        { label: '$loop', text: 'Dostępny w pętlach: <code>iteration</code>, <code>index</code>, <code>first</code>, <code>last</code>, <code>count</code>, <code>remaining</code>.' },
                        { label: '$posts->links()', text: 'Renderuje linki paginacji. Wymaga, aby kontroler użył <code>paginate()</code>, a nie <code>get()</code>.' }
                    ],
                    note: 'Dostęp do <code>$post->author->name</code> wymaga eager loadingu w kontrolerze. W przeciwnym razie widok wykona dodatkowe zapytanie dla każdego posta (N+1).'
                },
                {
                    kind: 'table',
                    title: 'Dyrektywy, które warto znać',
                    head: ['Dyrektywa', 'Działanie', 'Kiedy używać'],
                    rows: [
                        ['<code>@if / @elseif / @else</code>', 'Warunki', 'Proste decyzje prezentacyjne.'],
                        ['<code>@foreach / @forelse</code>', 'Pętle', 'Listy i tabele.'],
                        ['<code>@switch / @case</code>', 'Wybór wielowariantowy', 'Statusy i etykiety.'],
                        ['<code>@include</code>', 'Wstawia widok', 'Wspólny fragment HTML bez logiki.'],
                        ['<code>@push / @stack</code>', 'Dodaje skrypt lub styl do layoutu', 'Assety specyficzne dla strony.'],
                        ['<code>@json($data)</code>', 'Bezpieczny JSON', 'Przekazanie danych do JS.'],
                        ['<code>@class([...])</code>', 'Warunkowe klasy CSS', 'Stylowanie stanu.'],
                        ['<code>@checked / @selected / @disabled</code>', 'Stan atrybutu formularza', 'Checkboxy, selecty, przyciski.'],
                        ['<code>@once</code>', 'Wykonaj raz na render', 'Skrypty dołączane wielokrotnie.'],
                        ['<code>@php</code>', 'Blok PHP', 'Ostateczność. Zwykle oznacza logikę do przeniesienia.']
                    ],
                    note: '<code>@php</code> nie jest zakazane, ale w widoku prawie zawsze da się zastąpić metodą modelu, view modelem albo komponentem.'
                },
                {
                    kind: 'code',
                    title: 'Stan formularza bez ręcznego HTML-a',
                    file: 'resources/views/profile/edit.blade.php',
                    lang: 'blade',
                    code: String.raw`<form method="POST" action="{{ route('profile.update') }}">
    @csrf
    @method('PATCH')

    <input name="name" value="{{ old('name', $user->name) }}" @class(['input', 'input--error' => $errors->has('name')])>

    <label>
        <input type="checkbox" name="newsletter" value="1" @checked(old('newsletter', $user->newsletter))>
        Zapisz mnie na newsletter
    </label>

    <select name="locale">
        @foreach (['pl', 'en', 'de'] as $locale)
            <option value="{{ $locale }}" @selected(old('locale', $user->locale) === $locale)>
                {{ strtoupper($locale) }}
            </option>
        @endforeach
    </select>

    <button type="submit" @disabled($errors->isNotEmpty())>Zapisz</button>
</form>`,
                    notes: [
                        { label: '@csrf', text: 'Dodaje ukryty token. Bez niego żądanie POST/PATCH zostanie odrzucone kodem 419.' },
                        { label: '@method(\'PATCH\')', text: 'Formularz HTML obsługuje tylko GET/POST. Ta dyrektywa dodaje ukryte pole <code>_method</code>, które Laravel interpretuje jako PATCH.' },
                        { label: 'old(\'name\', $user->name)', text: 'Po błędzie walidacji pokazuje wpisaną wartość; przy pierwszym wejściu — wartość z modelu. Drugi argument to fallback.' },
                        { label: '@checked', text: 'Dodaje <code>checked</code>, jeśli warunek jest prawdziwy. To czytelniejsze niż ręczne <code>{{ $x ? \'checked\' : \'\' }}</code>.' },
                        { label: '@disabled', text: 'Blokuje przycisk, gdy są błędy. Uwaga: walidacja po stronie serwera i tak musi istnieć.' }
                    ],
                    note: 'Atrybuty <code>@checked</code>, <code>@selected</code> i <code>@disabled</code> nie zastępują logiki walidacji. To wyłącznie pomoc w renderowaniu stanu.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'XSS zaczyna się od {!! !!}',
                    html: '<p>Escapowanie w <code>{{ }}</code> chroni przed wstrzyknięciem znaczników. Jeśli używasz <code>{!! $post->body !!}</code> dla treści od użytkownika, otwierasz drzwi do XSS. Jeśli potrzebujesz HTML (np. z edytora), przepuść go przez sanityzer (HTML Purifier lub zaufany parser markdown) i dopiero wtedy renderuj jako zaufany. Nigdy nie sanityzuj po fakcie w JavaScript — atak już może być w DOM.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        '<code>{{ }}</code> escapuje, <code>{!! !!}</code> — nie.',
                        'Blade kompiluje do PHP i jest cache\'owany.',
                        'Widok formatuje dane, nie realizuje logiki biznesowej.',
                        'Dyrektywy formularzy upraszczają HTML, ale nie zastępują walidacji.'
                    ]
                }
            ]
        },
        {
            id: 'm04-l2',
            module: 'm04',
            title: 'Layouty, sekcje i partiale',
            summary: 'Jedna powłoka strony, wiele widoków i zero kopiowania HTML.',
            lead: 'Layout to szkielet strony: nagłówek, nawigacja, stopka i miejsce na treść. Sekcje pozwalają widokom wypełniać tylko swoje fragmenty. Dzięki temu zmiana menu nie wymaga edycji pięćdziesięciu plików.',
            level: 'core',
            minutes: 12,
            objectives: [
                'Zbudować layout z sekcjami i stosami assetów',
                'Dziedziczyć layout w widokach potomnych',
                'Wstawiać partiale i rozumieć różnicę względem komponentów',
                'Unikać zbyt głębokiego dziedziczenia i duplikacji'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Dziedziczenie zamiast kopiowania',
                    html: '<p>W typowej aplikacji każda strona ma ten sam nagłówek, stopkę i nawigację. Jeśli kopiujesz ten HTML do każdego widoku, każda zmiana w menu staje się wielokrotną edycją. Layout rozwiązuje to przez dziedziczenie: widok potomny mówi „użyj layoutu” i dostarcza tylko treść.</p>' +
                        '<p><code>@extends</code> wskazuje layout, <code>@section</code> wypełnia nazwane miejsce, a <code>@yield</code> w layoutcie wyświetla zawartość. <code>@push</code> i <code>@stack</code> działają podobnie, ale dla zasobów: skryptów i stylów, które mają trafić na koniec dokumentu. To czystsze niż wstawianie <code>&lt;script&gt;</code> w środku treści.</p>' +
                        '<p>Partial to po prostu mniejszy widok wstawiany przez <code>@include</code>. Nie ma własnej klasy ani propsów. Nadaje się do statycznych fragmentów, np. stopki newslettera. Jeśli fragment ma logikę, warianty lub atrybuty, lepszy będzie komponent.</p>'
                },
                {
                    kind: 'code',
                    title: 'Layout aplikacji',
                    file: 'resources/views/layouts/app.blade.php',
                    lang: 'blade',
                    code: String.raw`<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('title', config('app.name'))</title>

    @vite(['resources/css/app.css', 'resources/js/app.js'])
    @stack('head')
</head>
<body>
    @include('partials.navigation')

    <main class="container">
        @if (session('status'))
            <div class="alert alert--success">{{ session('status') }}</div>
        @endif

        @yield('content')
    </main>

    @include('partials.footer')
    @stack('scripts')
</body>
</html>`,
                    notes: [
                        { label: '@yield(\'title\', ...)', text: 'Wstawia sekcję <code>title</code> lub wartość domyślną, jeśli widok jej nie zdefiniuje. Dzięki temu każda strona ma sensowny tytuł.' },
                        { label: '@vite([...])', text: 'Generuje tagi do assetów z manifestu Vite. W trybie dev korzysta z serwera HMR, w produkcji z plików z hashami.' },
                        { label: '@stack(\'head\')', text: 'Miejsce na dodatkowe style lub meta tagi z widoków potomnych. Widok dodaje je przez <code>@push(\'head\')</code>.' },
                        { label: '@include', text: 'Wstawia partial. Ma dostęp do zmiennych bieżącego widoku, więc uważaj, aby nie tworzyć ukrytych zależności.' },
                        { label: 'session(\'status\')', text: 'Pokazuje komunikat flash po przekierowaniu. Sprawdzenie jest w layoutcie, więc nie powtarzasz go w każdej stronie.' }
                    ],
                    note: 'Layout nie powinien pobierać danych z bazy. Jeśli nawigacja wymaga listy kategorii, przekaż ją przez view composera lub współdzielone dane, a nie przez zapytanie w szablonie.'
                },
                {
                    kind: 'code',
                    title: 'Widok potomny i zasoby strony',
                    file: 'resources/views/posts/show.blade.php',
                    lang: 'blade',
                    code: String.raw`@extends('layouts.app')

@section('title', $post->title)

@push('head')
    <meta name="description" content="{{ Str::limit($post->excerpt, 155) }}">
@endpush

@section('content')
    <article class="post">
        <h1>{{ $post->title }}</h1>
        <p class="meta">Autor: {{ $post->author->name }}</p>

        <div class="prose">
            {!! $post->rendered_body !!}
        </div>
    </article>
@endsection

@push('scripts')
    <script src="{{ asset('js/reading-progress.js') }}" defer></script>
@endpush`,
                    notes: [
                        { label: '@section(\'title\', ...)', text: 'Krótka sekcja jednowartościowa. W layoutcie odczyta ją <code>@yield(\'title\')</code>.' },
                        { label: '@push(\'head\')', text: 'Dodaje meta description tylko na tej stronie. Nie zaśmieca layoutu warunkami dla każdego widoku.' },
                        { label: '{!! $post->rendered_body !!}', text: 'Surowy HTML. To bezpieczne tylko wtedy, gdy <code>rendered_body</code> pochodzi z zaufanego parsera lub sanityzera.' },
                        { label: '@push(\'scripts\')', text: 'Skrypt trafia do stosu na końcu body. Kilka widoków może dopychać własne skrypty bez nadpisywania się.' }
                    ],
                    note: 'Nie umieszczaj ciężkich zapytań w widoku tylko dlatego, że „layout i tak je potrzebuje”. Dane przygotuj w kontrolerze, view composerze lub współdzielonym providerze.'
                },
                {
                    kind: 'table',
                    title: 'Include czy komponent?',
                    head: ['Kryterium', '<code>@include</code>', 'Komponent Blade'],
                    rows: [
                        ['Własne propsy', 'Nie', 'Tak, deklarowane przez <code>@props</code>'],
                        ['Atrybuty HTML', 'Przekazywane jako zmienne', 'Automatycznie przez attribute bag'],
                        ['Sloty', 'Nie', 'Tak, w tym nazwane'],
                        ['Klasa PHP', 'Nie', 'Opcjonalnie, dla logiki'],
                        ['Prosty fragment', 'Idealny', 'Możliwy, ale nadmiarowy'],
                        ['Warianty i stany', 'Coraz trudniejsze', 'Naturalne'],
                        ['Testowanie', 'Przez widok rodzica', 'Można testować osobno']
                    ],
                    note: 'Zasada praktyczna: jeśli partial ma więcej niż dwa warunki lub przyjmuje więcej niż dwa parametry, zamień go w komponent.'
                },
                {
                    kind: 'callout',
                    tone: 'tip',
                    title: 'Nie dziedzicz głębiej niż potrzeba',
                    html: '<p>Trzy poziomy layoutów (<code>app</code> → <code>admin</code> → <code>admin.settings</code>) to zwykle maksimum. Każdy poziom utrudnia zrozumienie, gdzie faktycznie renderuje się dany fragment. Jeśli layouty zaczynają się różnić w kilkunastu miejscach, może to być sygnał, że potrzebujesz osobnej powłoki, a nie kolejnego <code>@extends</code>.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Layout definiuje szkielet, widok potomny — treść.',
                        '<code>@push/@stack</code> służą do zasobów, nie do treści.',
                        '<code>@include</code> jest prosty, komponent — konfigurowalny.',
                        'Nie pobieraj danych w layoutcie bez wyraźnego mechanizmu współdzielenia.'
                    ]
                }
            ]
        },
        {
            id: 'm04-l3',
            module: 'm04',
            title: 'Komponenty Blade',
            summary: 'Propsy, sloty i attribute bag — interfejs zamiast kopiowania.',
            lead: 'Komponent to nazwany, konfigurowalny fragment interfejsu. Ma kontrakt: przyjmuje propsy, renderuje slot i przekazuje atrybuty. Dzięki temu przycisk, alert czy karta wyglądają wszędzie tak samo.',
            level: 'core',
            minutes: 14,
            objectives: [
                'Utworzyć komponent anonimowy i użyć go z propsami',
                'Przekazywać sloty oraz atrybuty HTML',
                'Odróżnić komponent anonimowy od klasowego',
                'Unikać komponentów, które ukrywają zbyt wiele logiki'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Komponent ma kontrakt',
                    html: '<p>Komponent Blade tworzysz jako plik w <code>resources/views/components</code> (komponent anonimowy) albo jako klasę w <code>app/View/Components</code> z widokiem (komponent klasowy). Używasz go jak znacznika HTML: <code>&lt;x-alert type="success"&gt;Zapisano&lt;/x-alert&gt;</code>. Nazwa pliku <code>alert.blade.php</code> odpowiada tagowi <code>x-alert</code>, a katalog <code>components/forms/input.blade.php</code> — tagowi <code>x-forms.input</code>.</p>' +
                        '<p>Propsy deklarujesz przez <code>@props([...])</code>. Wartości przekazujesz jak atrybuty; dwukropek (<code>:type="$type"</code>) oznacza wyrażenie PHP, a bez dwukropka — string. Atrybuty, których nie zadeklarowałeś, trafiają do <code>$attributes</code>. Możesz je scalić z domyślnymi klasami przez <code>$attributes->merge([...])</code>.</p>' +
                        '<p>Slot to zawartość między tagami. Slot nazwany (<code>&lt;x-slot:title&gt;</code>) pozwala przekazać osobny fragment, np. nagłówek karty. To elastyczniejsze niż wiele propsów HTML-owych. Jeśli komponent potrzebuje danych z bazy lub decyzji biznesowej, prawdopodobnie powinien być klasą albo zwykłym widokiem — nie każdy fragment musi być komponentem.</p>'
                },
                {
                    kind: 'code',
                    title: 'Anonimowy komponent alertu',
                    file: 'resources/views/components/alert.blade.php',
                    lang: 'blade',
                    code: String.raw`@props([
    'type' => 'info',
    'dismissible' => false,
])

@php
    $styles = [
        'info' => 'alert--info',
        'success' => 'alert--success',
        'warning' => 'alert--warning',
        'danger' => 'alert--danger',
    ];
@endphp

<div {{ $attributes->merge(['class' => 'alert ' . ($styles[$type] ?? $styles['info'])]) }}
     role="alert">
    <div class="alert__content">
        {{ $slot }}
    </div>

    @if ($dismissible)
        <button type="button" class="alert__close" aria-label="Zamknij">×</button>
    @endif
</div>`,
                    notes: [
                        { label: '@props([...])', text: 'Deklaruje publiczne argumenty komponentu i wartości domyślne. Niezadeklarowane atrybuty trafiają do <code>$attributes</code>.' },
                        { label: ':dismissible="true"', text: 'Przekazuje wartość logiczną. Bez dwukropka string <code>"true"</code> byłby zawsze prawdziwy w kontekście PHP.' },
                        { label: '$attributes->merge', text: 'Łączy klasy i atrybuty przekazane przez wywołującego z domyślnymi. Dzięki temu <code>class="mt-4"</code> nie nadpisze stylu bazowego.' },
                        { label: '$slot', text: 'Zawartość między tagami komponentu. Jest już bezpieczna, jeśli wywołujący użył <code>{{ }}</code>.' },
                        { label: '@php', text: 'Mapa wariantów. W bardziej złożonym komponencie przenieś ją do klasy PHP, żeby widok pozostał prosty.' }
                    ],
                    note: 'Nie używaj <code>{!! $slot !!}</code> w komponencie ogólnym. Otrzymasz surowy HTML od wywołującego i stracisz kontrolę nad escapingiem.'
                },
                {
                    kind: 'code',
                    title: 'Użycie komponentu z slotem i atrybutami',
                    file: 'resources/views/auth/login.blade.php',
                    lang: 'blade',
                    code: String.raw`<x-alert type="danger" :dismissible="true" class="mb-6">
    <x-slot:title>Nie udało się zalogować</x-slot:title>

    Sprawdź adres e-mail i hasło, a następnie spróbuj ponownie.
</x-alert>

<x-forms.input
    name="email"
    type="email"
    label="Adres e-mail"
    :value="old('email')"
    autocomplete="username"
    required
/>`,
                    notes: [
                        { label: '<x-alert ...>', text: 'Renderuje komponent. Atrybuty <code>type</code> i <code>dismissible</code> trafiają do propsów, <code>class</code> do attribute bag.' },
                        { label: '<x-slot:title>', text: 'Nazwany slot. W komponencie odczytasz go jako <code>$title</code>, o ile zadeklarujesz go w propsach.' },
                        { label: 'Treść między tagami', text: 'Trafia do <code>$slot</code>. To domyślny, nienazwany slot.' },
                        { label: ':value="old(\'email\')"', text: 'Dwukropek oznacza wyrażenie, więc przekazujesz wynik funkcji, a nie literalny string.' }
                    ],
                    note: 'Nazwane sloty są wygodne, ale nie przesadzaj. Jeśli komponent ma pięć slotów i dziesięć propsów, być może próbujesz zbudować w szablonie cały framework UI.'
                },
                {
                    kind: 'table',
                    title: 'Anonimowy czy klasowy?',
                    head: ['Potrzeba', 'Anonimowy', 'Klasowy'],
                    rows: [
                        ['Prosty markup z propsami', 'Tak', 'Możliwy, ale zbędny'],
                        ['Logika w PHP', 'Ograniczona', 'Tak, w klasie'],
                        ['Dane z zależności', 'Nie', 'Tak, przez konstruktor'],
                        ['Test jednostkowy logiki', 'Trudny', 'Łatwy'],
                        ['Reużycie w pakiecie', 'Możliwe', 'Lepsze'],
                        ['Szybkość tworzenia', 'Wysoka', 'Niższa']
                    ],
                    note: 'Komponent klasowy generujesz przez <code>php artisan make:component Alert</code>. Otrzymasz klasę i widok; logikę trzymaj w klasie, markup w Blade.'
                },
                {
                    kind: 'callout',
                    tone: 'why',
                    title: 'Komponenty wymuszają spójność',
                    html: '<p>Bez komponentów każdy przycisk może mieć inne klasy, inny rozmiar i inny stan disabled. Komponent definiuje warianty raz. Gdy projektant zmieni promień zaokrąglenia, poprawiasz jedno miejsce. To nie tylko estetyka — spójne komponenty zmniejszają liczbę błędów dostępności, bo <code>aria-label</code>, <code>role</code> i stany są ustawiane w jednym szablonie.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Komponent ma nazwę, propsy, slot i attribute bag.',
                        'Dwukropek przekazuje wyrażenie PHP, bez dwukropka — string.',
                        '<code>$attributes->merge()</code> łączy klasy zamiast je nadpisywać.',
                        'Logikę złożoną przenieś do komponentu klasowego.'
                    ]
                }
            ]
        },
        {
            id: 'm04-l4',
            module: 'm04',
            title: 'Bezpieczeństwo i dyrektywy kontekstowe',
            summary: 'CSRF, autoryzacja w UI, lokalizacja i granice zaufania.',
            lead: 'Blade zna kontekst aplikacji: użytkownika, uprawnienia, środowisko i język. Dyrektywy potrafią skrócić kod, ale mogą też stworzyć złudzenie bezpieczeństwa. UI nie jest mechanizmem kontroli dostępu.',
            level: 'core',
            minutes: 13,
            objectives: [
                'Poprawnie budować formularze z CSRF i metodą HTTP',
                'Używać dyrektyw auth, can i env bez ukrywania logiki',
                'Bezpiecznie przekazywać dane do JavaScriptu',
                'Rozumieć, gdzie kończy się prezentacja, a zaczyna autoryzacja'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Dyrektywy to skróty, nie polityka',
                    html: '<p><code>@auth</code>, <code>@guest</code>, <code>@can</code> i <code>@cannot</code> sprawdzają stan i uprawnienia w widoku. Dzięki nim nie pokazujesz przycisku „Usuń” osobie, która nie ma prawa usunąć zasobu. To ważne dla UX, ale <strong>nie jest zabezpieczeniem</strong>. Użytkownik może wysłać żądanie bezpośrednio, więc kontroler i polityka muszą sprawdzić to samo jeszcze raz.</p>' +
                        '<p><code>@env</code> i <code>@production</code> pozwalają warunkowo renderować fragmenty zależnie od środowiska. Używaj ich oszczędnie — kod, który istnieje tylko w produkcji, jest trudny do przetestowania. Lepiej sterować konfiguracją niż rozgałęziać widok.</p>' +
                        '<p>Do przekazywania danych z PHP do JavaScriptu używaj <code>@json</code> lub <code>Js::from()</code>. Ręczne wstawianie danych w atrybut <code>onclick</code> albo w <code>&lt;script&gt;</code> bez escapingu prowadzi do XSS. Dane w atrybucie HTML też wymagają escapowania — <code>{{ }}</code> robi to poprawnie.</p>'
                },
                {
                    kind: 'code',
                    title: 'Formularz logowania z pełnym kontekstem',
                    file: 'resources/views/auth/login.blade.php',
                    lang: 'blade',
                    code: String.raw`@guest
    <form method="POST" action="{{ route('login') }}">
        @csrf

        <div>
            <label for="email">Adres e-mail</label>
            <input id="email"
                   name="email"
                   type="email"
                   value="{{ old('email') }}"
                   autocomplete="username"
                   required
                   autofocus>

            @error('email')
                <p class="error">{{ $message }}</p>
            @enderror
        </div>

        <div>
            <label for="password">Hasło</label>
            <input id="password" name="password" type="password" autocomplete="current-password" required>
            @error('password')
                <p class="error">{{ $message }}</p>
            @enderror
        </div>

        <label>
            <input type="checkbox" name="remember" value="1" @checked(old('remember'))>
            Zapamiętaj mnie
        </label>

        <button type="submit">Zaloguj się</button>
    </form>
@endguest

@auth
    <p>Jesteś zalogowany jako {{ auth()->user()->name }}.</p>

    @can('create', App\Models\Post::class)
        <a href="{{ route('posts.create') }}">Nowy post</a>
    @endcan
@endauth`,
                    notes: [
                        { label: '@guest / @auth', text: 'Warunkowo pokazują formularz lub informację o zalogowaniu. Nie zastępują middleware <code>auth</code> na trasie.' },
                        { label: '@csrf', text: 'Token chroni przed CSRF. Musi być w każdym formularzu zmieniającym stan, także w formularzu logowania.' },
                        { label: '@error(\'email\')', text: 'Wyświetla błąd walidacji dla pola. Komunikat pochodzi z walidatora, nie z widoku.' },
                        { label: '@checked(old(\'remember\'))', text: 'Przywraca stan checkboxa po błędzie. <code>old()</code> zwraca wartość z poprzedniego żądania.' },
                        { label: '@can(\'create\', Post::class)', text: 'Sprawdza politykę dla tworzenia. Ukrycie linku nie wystarczy — trasa <code>posts.create</code> i akcja <code>store</code> też muszą być chronione.' }
                    ],
                    note: 'Formularz logowania nie powinien ujawniać, czy podany e-mail istnieje. Komunikat „niepoprawne dane” jest bezpieczniejszy niż „takie konto nie istnieje”.'
                },
                {
                    kind: 'table',
                    title: 'Dyrektywy kontekstowe',
                    head: ['Dyrektywa', 'Działanie', 'Pamiętaj'],
                    rows: [
                        ['<code>@auth / @guest</code>', 'Stan zalogowania', 'Nie zastępuje middleware.'],
                        ['<code>@can / @cannot</code>', 'Sprawdza politykę lub gate', 'Tylko UI; serwer musi sprawdzić ponownie.'],
                        ['<code>@canany([...])</code>', 'Dowolne z uprawnień', 'Czytelniejsze niż kilka @canów.'],
                        ['<code>@env(\'local\')</code>', 'Środowisko', 'Nie używaj do sekretów.'],
                        ['<code>@production</code>', 'Tylko produkcja', 'Trudne do przetestowania.'],
                        ['<code>@once</code>', 'Raz na render', 'Dobre dla skryptów w pętlach.'],
                        ['<code>@json($data)</code>', 'Bezpieczny JSON', 'Nie wstawiaj danych w cudzysłowach ręcznie.'],
                        ['<code>@vite([...])</code>', 'Assety Vite', 'Wymaga manifestu lub dev servera.']
                    ],
                    note: '<code>@can</code> przyjmuje nazwę uprawnienia i opcjonalny model. <code>@can(\'update\', $post)</code> uruchomi <code>PostPolicy::update()</code>.'
                },
                {
                    kind: 'code',
                    title: 'Dane do JavaScriptu bez XSS',
                    file: 'resources/views/charts/show.blade.php',
                    lang: 'blade',
                    code: String.raw`<div id="chart" data-chart="{{ $chartId }}"></div>

<script>
    window.chartData = @json($chartData);
</script>

{{-- Bezpieczne wstawienie obiektu jako JSON w atrybucie: --}}
<div data-config="{{ Js::from($config) }}"></div>`,
                    notes: [
                        { label: '@json($chartData)', text: 'Koduje dane do JSON z odpowiednim escapowaniem. Nie sklejaj JSON-a ręcznie w cudzysłowach.' },
                        { label: 'Js::from($config)', text: 'Tworzy bezpieczną reprezentację JSON dla atrybutu HTML. Przydatne, gdy dane muszą być odczytane przez JS z DOM.' },
                        { label: '{{ $chartId }}', text: 'Zwykłe escapowanie atrybutu. Nawet identyfikator z bazy może zawierać cudzysłów — nie zakładaj, że dane są czyste.' }
                    ],
                    note: 'Dane w atrybucie <code>onclick</code> są szczególnie ryzykowne. Lepiej przekazać je przez <code>data-*</code> i obsłużyć w osobnym pliku JS.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Ukryty przycisk to nie uprawnienie',
                    html: '<p>Jeśli użytkownik nie widzi przycisku „Usuń”, ale endpoint nadal przyjmuje DELETE, wystarczy wysłać żądanie narzędziem. Każda trasa zmieniająca stan musi mieć middleware i politykę. <code>@can</code> poprawia UX, polityka zapewnia bezpieczeństwo. To dwie warstwy, nie dwie alternatywy.</p>'
                },
                {
                    kind: 'checklist',
                    title: 'Zanim przejdziesz dalej',
                    items: [
                        'Każdy formularz zmieniający stan ma <code>@csrf</code>.',
                        'Umiem użyć <code>@method</code> dla PUT/PATCH/DELETE.',
                        'Wiem, że <code>@can</code> nie zastępuje polityki w kontrolerze.',
                        'Przekazuję dane do JS przez <code>@json</code> lub <code>Js::from()</code>.'
                    ]
                }
            ]
        }
    ]);
})(window.LARAVELQUEST);
