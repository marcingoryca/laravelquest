/* Moduł 03 — Kontrolery, żądania i odpowiedzi */
(function (LQ) {
    'use strict';

    LQ.addLessons([
        {
            id: 'm03-l1',
            module: 'm03',
            title: 'Kontrolery i granice odpowiedzialności',
            summary: 'Cienki kontroler: koordynacja zamiast logiki biznesowej.',
            lead: 'Kontroler jest miejscem styku HTTP z aplikacją. Ma odczytać intencję żądania, uruchomić właściwą operację i zwrócić odpowiedź. Wszystko ponadto powinno trafić gdzie indziej.',
            level: 'core',
            minutes: 12,
            objectives: [
                'Utworzyć kontroler i wstrzyknąć zależności',
                'Odróżnić kontroler resource od pojedynczego action controllera',
                'Rozpoznać logikę, która nie należy do kontrolera',
                'Zwracać widoki, JSON i przekierowania w przewidywalny sposób'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Koordynator, nie omnibus',
                    html: '<p>Kontroler odbiera żądanie, wywołuje model, serwis lub akcję, a następnie wybiera odpowiedź. Nie powinien zawierać szczegółów płatności, generowania PDF ani wieloetapowego procesu biznesowego. Im więcej logiki w kontrolerze, tym trudniej ją przetestować bez HTTP i tym częściej duplikuje się między endpointami.</p>' +
                        '<p>Dobry podział: <strong>FormRequest</strong> waliduje wejście, <strong>polityka</strong> decyduje o uprawnieniach, <strong>akcja lub serwis</strong> wykonuje operację, <strong>model</strong> odpowiada za dane i relacje, a <strong>kontroler</strong> spina to w odpowiedź HTTP. To nie jest sztywny przepis, ale punkt wyjścia, który działa w większości aplikacji CRUD.</p>' +
                        '<p>Kontroler może być invokable — mieć tylko metodę <code>__invoke()</code>. To dobry wybór, gdy endpoint robi jedną rzecz, np. publikuje post lub pobiera raport. Resource controller ma sens dla pełnego CRUD. Nie mieszaj obu wzorców w jednej klasie bez powodu.</p>'
                },
                {
                    kind: 'code',
                    title: 'Kontroler, który tylko koordynuje',
                    file: 'app/Http/Controllers/PostController.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Http\Controllers;

use App\Actions\PublishPost;
use App\Http\Requests\StorePostRequest;
use App\Http\Requests\UpdatePostRequest;
use App\Models\Post;
use Illuminate\Http\RedirectResponse;
use Illuminate\View\View;

class PostController extends Controller
{
    public function index(): View
    {
        $posts = Post::query()
            ->with('author')
            ->latest()
            ->paginate(15);

        return view('posts.index', compact('posts'));
    }

    public function store(StorePostRequest $request, PublishPost $publishPost): RedirectResponse
    {
        $post = $request->user()->posts()->create($request->validated());

        $publishPost->handle($post);

        return redirect()
            ->route('posts.show', $post)
            ->with('status', 'Post został opublikowany.');
    }

    public function show(Post $post): View
    {
        $post->load(['author', 'comments.user']);

        return view('posts.show', compact('post'));
    }
}`,
                    notes: [
                        { label: 'index()', text: 'Pobiera dane z eager loadingiem i paginacją, a potem zwraca widok. Brak logiki biznesowej — tylko zapytanie i prezentacja.' },
                        { label: 'StorePostRequest', text: 'Walidacja i autoryzacja wejścia są już wykonane, zanim metoda się uruchomi. Kontroler dostaje tylko <code>validated()</code>.' },
                        { label: 'PublishPost', text: 'Akcja biznesowa wstrzyknięta przez konstruktor lub parametr metody. Kontener rozwiąże ją automatycznie.' },
                        { label: 'request->user()', text: 'Autor pochodzi z sesji, nie z pola formularza. Nie ufaj <code>user_id</code> przysłanemu przez klienta.' },
                        { label: 'redirect()->route()', text: 'Po zapisie wracasz do widoku z nazwą trasy, a nie ręcznie sklejonym URL-em. Komunikat trafia do sesji.' }
                    ],
                    note: 'Metoda <code>show()</code> nie musi sprawdzać, czy post istnieje — route model binding zwróci 404. Nadal powinna sprawdzić uprawnienia, jeśli post może być prywatny.'
                },
                {
                    kind: 'table',
                    title: 'Co zostaje w kontrolerze',
                    head: ['Należy', 'Nie należy'],
                    rows: [
                        ['Odbiór zwalidowanego wejścia', 'Parsowanie i walidacja surowego requestu w każdym miejscu'],
                        ['Wybór widoku, JSON lub redirectu', 'Budowanie dużych struktur HTML w PHP'],
                        ['Wywołanie akcji, serwisu, modelu', 'Wieloetapowe procesy biznesowe i integracje'],
                        ['Autoryzacja na poziomie akcji', 'Ręczne sprawdzanie roli w każdym warunku'],
                        ['Ustawienie komunikatu flash', 'Generowanie PDF, faktur i maili synchronicznie'],
                        ['Paginacja i proste zapytania', 'Złożone raporty i surowy SQL bez powodu']
                    ],
                    note: 'Granica nie jest matematyczna. Jeśli metoda ma 15 linii i czyta się jak scenariusz, prawdopodobnie jest w porządku. Jeśli ma 150 linii i wiele poziomów <code>if</code> — trzeba ją rozbić.'
                },
                {
                    kind: 'callout',
                    tone: 'why',
                    title: 'Dlaczego cienki kontroler ułatwia testy',
                    html: '<p>Logikę w kontrolerze testujesz przez żądanie HTTP: trzeba przygotować trasę, sesję, CSRF, bazę i nagłówki. Logikę w akcji testujesz bezpośrednio: tworzysz obiekt, wywołujesz metodę, sprawdzasz skutek. Im więcej logiki poza kontrolerem, tym szybsze i bardziej precyzyjne testy. To nie teoria — to różnica między testem trwającym 5 ms a 500 ms.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Kontroler koordynuje, nie implementuje całego procesu.',
                        'FormRequest przejmuje walidację, polityka — uprawnienia.',
                        'Invokable controller jest dobry dla pojedynczej akcji.',
                        'Autora i właściciela zasobu bierz z sesji, nie z danych wejściowych.'
                    ]
                }
            ]
        },
        {
            id: 'm03-l2',
            module: 'm03',
            title: 'Request: czytanie danych wejściowych',
            summary: 'Parametry, nagłówki, pliki i pułapka zaufania do klienta.',
            lead: 'Obiekt Request to nie tylko tablica pól z formularza. To cały kontekst HTTP: query string, body, nagłówki, pliki, sesja i użytkownik. Trzeba wiedzieć, po co sięgać i czego nie traktować jako prawdy.',
            level: 'core',
            minutes: 13,
            objectives: [
                'Odczytywać dane z query string, body i nagłówków',
                'Rzutować typy i odróżniać brak wartości od wartości pustej',
                'Bezpiecznie obsługiwać pliki i tablice',
                'Wiedzieć, dlaczego surowe dane nie powinny trafiać do modelu'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Wejście ma wiele źródeł',
                    html: '<p>Laravel scala dane wejściowe w obiekcie <code>Illuminate\\Http\\Request</code>. Metoda <code>input()</code> sięga do body lub query string, <code>query()</code> tylko do query string, a <code>post()</code> tylko do body. W większości przypadków użyjesz <code>input()</code>, ale przy API i formularzach warto wiedzieć, skąd naprawdę pochodzi wartość.</p>' +
                        '<p>Warto odróżnić <strong>brak</strong> od <strong>pustej wartości</strong>. <code>has()</code> sprawdza obecność klucza, <code>filled()</code> — czy wartość nie jest pusta. Pole <code>newsletter</code> może nie istnieć (checkbox niezaznaczony) albo mieć wartość <code>"0"</code>. To różne sytuacje i różne decyzje.</p>' +
                        '<p>Request udostępnia wygodne rzutowania: <code>string()</code>, <code>integer()</code>, <code>boolean()</code>, <code>date()</code>, <code>enum()</code>. Nie zastępują walidacji, ale porządkują typy. Do dużych zestawów danych używaj <code>collect()</code> i metod kolekcji, zamiast ręcznych pętli.</p>'
                },
                {
                    kind: 'code',
                    title: 'Typowy odczyt żądania',
                    file: 'app/Http/Controllers/NewsletterController.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class NewsletterController extends Controller
{
    public function store(Request $request)
    {
        $email = $request->string('email')->trim()->lower()->toString();

        $wantsDigest = $request->boolean('digest');
        $topics = $request->input('topics', []);
        $source = $request->query('utm_source', 'direct');

        $request->validate([
            'email' => ['required', 'email'],
            'topics' => ['array'],
            'topics.*' => ['string', 'in:news,offers,events'],
            'digest' => ['boolean'],
        ]);

        $request->user()->update([
            'email' => $email,
            'digest' => $wantsDigest,
            'topics' => $topics,
        ]);

        return back()->with('status', 'Preferencje zapisane.');
    }
}`,
                    notes: [
                        { label: 'string(\'email\')', text: 'Zwraca obiekt Stringable z metodami <code>trim()</code>, <code>lower()</code>, <code>toString()</code>. Dzięki temu normalizacja jest jawna.' },
                        { label: 'boolean(\'digest\')', text: 'Interpretuje <code>"1"</code>, <code>"true"</code>, <code>"on"</code> jako prawdę, a brak wartości jako fałsz. Nie używaj <code>!!</code> — string <code>"0"</code> bywa zaskakujący.' },
                        { label: 'input(\'topics\', [])', text: 'Pobiera tablicę z domyślną wartością. Bez walidacji <code>topics.*</code> użytkownik mógłby przysłać dowolne wartości.' },
                        { label: 'query(\'utm_source\')', text: 'Czyta wyłącznie query string, więc nie da się nadpisać parametru polem formularza.' },
                        { label: 'validate([...])', text: 'Sprawdza dane przed zapisem. Po błędzie Laravel przekieruje z powrotem z błędami i starymi wartościami.' }
                    ],
                    note: 'Kolejność ma znaczenie: najpierw normalizacja i walidacja, potem zapis. <code>validated()</code> zwraca tylko pola objęte regułami, co chroni przed mass assignment.'
                },
                {
                    kind: 'table',
                    title: 'Metody Request, które naprawdę się przydają',
                    head: ['Metoda', 'Zwraca', 'Uwaga'],
                    rows: [
                        ['<code>input(\'name\', $default)</code>', 'Wartość z body lub query', 'Nie rzutuje typu.'],
                        ['<code>string(\'name\')</code>', 'Stringable', 'Wygodne łańcuchowe czyszczenie.'],
                        ['<code>integer(\'qty\')</code>', 'int', 'Rzutuje, ale nie waliduje zakresu.'],
                        ['<code>boolean(\'active\')</code>', 'bool', 'Obsługuje typowe wartości formularzy.'],
                        ['<code>has(\'key\')</code>', 'bool', 'Klucz istnieje, nawet jeśli wartość jest pusta.'],
                        ['<code>filled(\'key\')</code>', 'bool', 'Wartość istnieje i nie jest pusta.'],
                        ['<code>file(\'photo\')</code>', 'UploadedFile|null', 'Sprawdź poprawność i rozmiar przed zapisem.'],
                        ['<code>header(\'Accept\')</code>', 'string|null', 'Nagłówki również są danymi od klienta.'],
                        ['<code>user()</code>', 'Authenticatable|null', 'Użytkownik z guardu, nie z pola formularza.'],
                        ['<code>collect(\'items\')</code>', 'Collection', 'Wygodne dla tablic i transformacji.']
                    ],
                    note: 'Nie używaj <code>$request->all()</code> do zapisu modelu. To zaproszenie do mass assignment. Używaj <code>validated()</code> lub jawnej listy pól.'
                },
                {
                    kind: 'code',
                    title: 'Plik i tablica złożona',
                    file: 'app/Http/Controllers/AvatarController.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AvatarController extends Controller
{
    public function update(Request $request)
    {
        $validated = $request->validate([
            'avatar' => ['required', 'image', 'max:2048'],
            'socials' => ['array'],
            'socials.*.url' => ['required', 'url'],
        ]);

        $path = $request->file('avatar')->store('avatars', 'public');

        $request->user()->update([
            'avatar_path' => $path,
            'socials' => $validated['socials'] ?? [],
        ]);

        return back()->with('status', 'Awatar zaktualizowany.');
    }
}`,
                    notes: [
                        { label: 'image / max:2048', text: '<code>image</code> sprawdza typ obrazu, a <code>max:2048</code> rozmiar w kilobajtach. Nazwa pliku nadal może być niebezpieczna — nie używaj jej bezpośrednio.' },
                        { label: 'file(\'avatar\')', text: 'Zwraca <code>UploadedFile</code>. Metoda <code>store()</code> generuje bezpieczną nazwę i zapisuje plik na dysku.' },
                        { label: 'store(\'avatars\', \'public\')', text: 'Zapisuje w <code>storage/app/public/avatars</code>. Aby plik był publicznie dostępny, potrzebny jest <code>php artisan storage:link</code>.' },
                        { label: 'validated()[\'socials\']', text: 'Bierzesz tylko zwalidowane dane. Jeśli klucz nie istnieje, użyj wartości domyślnej.' }
                    ],
                    note: 'Pliki to szczególny rodzaj wejścia: mogą być ogromne, zainfekowane lub mieć podwójne rozszerzenie. Waliduj typ, rozmiar i przechowuj poza docrootem.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Klient może przysłać wszystko',
                    html: '<p>Nigdy nie zakładaj, że ukryte pole formularza jest ukryte dla użytkownika. <code>user_id</code>, <code>role</code>, <code>price</code> i <code>status</code> można zmienić w DevTools. Wszystko, co wpływa na uprawnienia lub pieniądze, musi być ustalone po stronie serwera. Request to dane, nie polecenie.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'input(), query() i post() mają różne źródła danych.',
                        'has() nie znaczy filled().',
                        'Rzutowania typów nie zastępują walidacji.',
                        'Do zapisu używaj validated(), nie all().'
                    ]
                }
            ]
        },
        {
            id: 'm03-l3',
            module: 'm03',
            title: 'Odpowiedzi, przekierowania i sesja',
            summary: 'HTTP to nie tylko widok: status, nagłówki, flash i PRG.',
            lead: 'Odpowiedź jest tym, co naprawdę widzi klient. Możesz zwrócić widok, JSON, plik, przekierowanie albo strumień. Każdy z tych formatów ma inne zasady i inne miejsce w cyklu żądania.',
            level: 'core',
            minutes: 12,
            objectives: [
                'Zwracać widoki, JSON i pliki z właściwym statusem',
                'Stosować przekierowania i wzorzec Post/Redirect/Get',
                'Przekazywać komunikaty i błędy przez sesję',
                'Dobierać kody statusu do sytuacji'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Response to obiekt, nie string',
                    html: '<p>Kontroler może zwrócić string, tablicę, widok lub obiekt <code>Response</code>. Laravel znormalizuje wynik: string stanie się odpowiedzią HTML, tablica — JSON-em, widok — odpowiedzią HTML z nagłówkami. Warto jednak być jawnym. <code>response()->json($data, 201)</code> komunikuje intencję lepiej niż zwrócenie tablicy i poleganie na konwencji.</p>' +
                        '<p>Typowy formularz HTML powinien kończyć się przekierowaniem, nie bezpośrednim renderowaniem po POST. To wzorzec <strong>Post/Redirect/Get</strong>: zapis, redirect, odświeżenie strony prowadzi do GET. Bez tego odświeżenie może powtórzyć operację i stworzyć duplikat.</p>' +
                        '<p>Sesja służy do przenoszenia krótkotrwałych informacji między żądaniami: komunikatu sukcesu, błędów walidacji i starych wartości formularza. <code>with()</code> zapisuje dane na jedno żądanie, <code>flash()</code> robi to samo, a <code>put()</code> zostaje na dłużej. Nie trzymaj w sesji całych modeli ani sekretów.</p>'
                },
                {
                    kind: 'code',
                    title: 'Cztery typowe odpowiedzi',
                    file: 'app/Http/Controllers/ReportController.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Http\Controllers;

use App\Models\Report;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ReportController extends Controller
{
    public function show(Report $report)
    {
        return view('reports.show', compact('report'));
    }

    public function data(Report $report)
    {
        return response()->json([
            'id' => $report->id,
            'title' => $report->title,
            'rows' => $report->rows,
        ])->header('Cache-Control', 'no-store');
    }

    public function store(Request $request)
    {
        $report = $request->user()->reports()->create(
            $request->validate(['title' => ['required', 'string', 'max:120']])
        );

        return redirect()
            ->route('reports.show', $report)
            ->with('status', 'Raport utworzony.');
    }

    public function download(Report $report)
    {
        abort_unless(Storage::disk('local')->exists($report->path), 404);

        return Storage::disk('local')->download($report->path, $report->title . '.pdf');
    }
}`,
                    notes: [
                        { label: 'view()', text: 'Renderuje szablon i zwraca status 200. Dane przekazujesz przez <code>compact()</code> lub tablicę asocjacyjną.' },
                        { label: 'response()->json()', text: 'Ustawia <code>Content-Type: application/json</code> i koduje dane. <code>Cache-Control: no-store</code> chroni prywatne dane przed cache przeglądarki.' },
                        { label: 'redirect()->route()', text: 'Zwraca 302 i Location. Po zapisie to standard: klient wykona GET na docelowy adres.' },
                        { label: 'abort_unless()', text: 'Przerywa żądanie z kodem 404, jeśli plik nie istnieje. Nie próbuj zwracać ścieżki, której nie ma.' },
                        { label: 'download()', text: 'Ustawia nagłówki pobierania i strumieniuje plik. Nie ładuje całego pliku do pamięci przy dużych rozmiarach.' }
                    ],
                    note: 'Do plików publicznych możesz zwrócić URL z <code>Storage::url()</code>. Do prywatnych używaj kontrolera, polityki i podpisanych URL-i, nigdy bezpośredniej ścieżki.'
                },
                {
                    kind: 'table',
                    title: 'Kody statusu, które musisz rozróżniać',
                    head: ['Kod', 'Znaczenie', 'Kiedy w praktyce'],
                    rows: [
                        ['200', 'OK', 'Widok, JSON, pobranie pliku.'],
                        ['201', 'Created', 'Po utworzeniu zasobu w API (z nagłówkiem Location).'],
                        ['204', 'No Content', 'Sukces bez body, np. DELETE.'],
                        ['302 / 303', 'Redirect', 'Po formularzu, do widoku lub listy.'],
                        ['400', 'Bad Request', 'Błędny format żądania, nie walidacja dziedzinowa.'],
                        ['401', 'Unauthorized', 'Brak uwierzytelnienia lub niepoprawny token.'],
                        ['403', 'Forbidden', 'Zalogowany, ale bez uprawnień.'],
                        ['404', 'Not Found', 'Zasób nie istnieje lub nie chcemy ujawniać, że istnieje.'],
                        ['419', 'Page Expired', 'Brak lub wygasł token CSRF.'],
                        ['422', 'Unprocessable Content', 'Błędy walidacji w API.'],
                        ['429', 'Too Many Requests', 'Rate limit. Dołącz nagłówek Retry-After.'],
                        ['500', 'Server Error', 'Nieoczekiwany wyjątek. Nie pokazuj szczegółów klientowi.']
                    ],
                    note: 'W formularzach HTML błędy walidacji wracają jako redirect 302 z sesją. W API ten sam błąd powinien być 422 z JSON-em — dlatego warto rozdzielać zachowanie web i API.'
                },
                {
                    kind: 'code',
                    title: 'Flash, błędy i stare wartości',
                    file: 'resources/views/posts/create.blade.php',
                    lang: 'blade',
                    code: String.raw`<form method="POST" action="{{ route('posts.store') }}">
    @csrf

    @if (session('status'))
        <p class="alert">{{ session('status') }}</p>
    @endif

    <label for="title">Tytuł</label>
    <input id="title" name="title" value="{{ old('title') }}">

    @error('title')
        <p class="error">{{ $message }}</p>
    @enderror

    <button type="submit">Zapisz</button>
</form>`,
                    notes: [
                        { label: '@csrf', text: 'Wstawia ukryte pole z tokenem CSRF. Bez niego Laravel odrzuci POST kodem 419.' },
                        { label: 'session(\'status\')', text: 'Odczytuje komunikat zapisany przez <code>with(\'status\', ...)</code>. Znika po jednym żądaniu.' },
                        { label: 'old(\'title\')', text: 'Przywraca wartość z poprzedniego żądania po błędzie walidacji. Bez tego użytkownik traci wpisany tekst.' },
                        { label: '@error(\'title\')', text: 'Wyświetla pierwszy błąd dla pola. <code>$message</code> jest dostępny w tej dyrektywie.' }
                    ],
                    note: 'Nie buduj komunikatów flash z danych użytkownika bez escapingu. Blade <code>{{ }}</code> escapuje, ale <code>{!! !!}</code> już nie.'
                },
                {
                    kind: 'callout',
                    tone: 'why',
                    title: 'PRG chroni przed duplikatami',
                    html: '<p>Wyobraź sobie formularz płatności, który po POST renderuje stronę sukcesu. Użytkownik odświeża stronę — przeglądarka pyta o ponowne wysłanie POST. Bez PRG może powstać druga płatność. Przekierowanie po zapisie zamienia odświeżenie w bezpieczny GET. To jeden z tych wzorców, których nie widać w kodzie, dopóki nie zabraknie go w produkcji.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Bądź jawny: response()->json(), redirect()->route(), view().',
                        'Po POST przekierowuj — wzorzec Post/Redirect/Get.',
                        'Kody 401, 403, 404 i 422 mają różne znaczenie.',
                        'Sesja przenosi flash, błędy i old input, nie dane biznesowe.'
                    ]
                }
            ]
        },
        {
            id: 'm03-l4',
            module: 'm03',
            title: 'Walidacja i FormRequest',
            summary: 'Jedna granica zaufania, wiele reguł, zero duplikacji.',
            lead: 'Walidacja nie jest uprzejmością wobec użytkownika. To granica zaufania: do aplikacji wchodzą tylko dane, które spełniają kontrakt. FormRequest pozwala zapisać ten kontrakt raz i używać go w kontrolerze, testach i API.',
            level: 'core',
            minutes: 15,
            objectives: [
                'Budować reguły walidacji i komunikaty',
                'Przenieść walidację do FormRequesta',
                'Obsłużyć unikalność, zależności i aktualizację rekordu',
                'Bezpiecznie korzystać z <code>validated()</code> i błędów w widoku'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Walidacja na granicy, nie w środku',
                    html: '<p>Dane z HTTP są niezaufane. Mogą być puste, za długie, w złym formacie albo sprzeczne. Walidacja powinna wydarzyć się raz, na wejściu, zanim dane trafią do modelu lub serwisu. Jeśli walidujesz w kilku miejscach, prędzej czy później jedno z nich pominie regułę.</p>' +
                        '<p><code>$request->validate([...])</code> jest wygodne w małych akcjach. <strong>FormRequest</strong> jest lepszy, gdy reguły są liczne, mają własne komunikaty, wymagają przygotowania danych albo autoryzacji. FormRequest to klasa z metodami <code>authorize()</code> i <code>rules()</code>. Laravel uruchomi ją przed kontrolerem i wstrzyknie już zwalidowane dane.</p>' +
                        '<p>Reguły mogą być stringami (<code>\'required|max:255\'</code>) lub tablicami (<code>[\'required\', \'max:255\']</code>). Tablice są czytelniejsze przy regułach obiektowych, np. <code>Rule::unique()</code>. Do złożonych warunków używaj <code>Rule::when()</code>, <code>sometimes</code> i <code>exclude</code> — ale nie buduj walidacji, która ukrywa intencję.</p>'
                },
                {
                    kind: 'code',
                    title: 'FormRequest dla zapisu posta',
                    file: 'app/Http/Requests/StorePostRequest.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePostRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', \App\Models\Post::class);
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'min:3', 'max:120'],
            'slug' => ['nullable', 'string', 'max:140', Rule::unique('posts', 'slug')],
            'excerpt' => ['nullable', 'string', 'max:300'],
            'body' => ['required', 'string', 'min:20'],
            'status' => ['required', Rule::in(['draft', 'published'])],
            'published_at' => ['nullable', 'date', 'after_or_equal:now'],
            'tags' => ['array', 'max:5'],
            'tags.*' => ['integer', Rule::exists('tags', 'id')],
        ];
    }

    public function messages(): array
    {
        return [
            'body.min' => 'Treść musi mieć co najmniej 20 znaków.',
            'tags.max' => 'Możesz przypisać maksymalnie 5 tagów.',
        ];
    }

    public function attributes(): array
    {
        return [
            'published_at' => 'data publikacji',
            'tags.*' => 'tag',
        ];
    }
}`,
                    notes: [
                        { label: 'authorize()', text: 'Sprawdza uprawnienie przed walidacją. Jeśli zwróci <code>false</code>, Laravel odpowie 403. To nie zastępuje polityki w kontrolerze dla operacji na istniejącym zasobie.' },
                        { label: 'rules()', text: 'Kontrakt danych. Każdy klucz to pole formularza; reguły opisują dopuszczalny kształt, nie logikę biznesową.' },
                        { label: 'Rule::unique', text: 'Sprawdza unikalność w tabeli. Przy aktualizacji dodaj <code>->ignore($post)</code>, inaczej rekord koliduje sam ze sobą.' },
                        { label: 'after_or_equal:now', text: 'Data nie może być z przeszłości. Pamiętaj o strefie czasowej — aplikacja powinna mieć jedną strategię.' },
                        { label: 'tags.*', text: 'Waliduje każdy element tablicy. Bez tego użytkownik może przysłać dowolne ID, mimo poprawnej tablicy.' }
                    ],
                    note: 'FormRequest nie zapisuje danych. Zwraca je przez <code>validated()</code>; kontroler decyduje, co z nimi zrobić.'
                },
                {
                    kind: 'code',
                    title: 'Kontroler korzysta z gotowego kontraktu',
                    file: 'app/Http/Controllers/PostController.php',
                    lang: 'php',
                    code: String.raw`public function store(StorePostRequest $request)
{
    $post = $request->user()->posts()->create($request->validated());

    return redirect()
        ->route('posts.show', $post)
        ->with('status', 'Post zapisany.');
}

public function update(UpdatePostRequest $request, Post $post)
{
    $this->authorize('update', $post);

    $post->update($request->validated());

    return redirect()
        ->route('posts.edit', $post)
        ->with('status', 'Zmiany zapisane.');
}`,
                    notes: [
                        { label: 'StorePostRequest $request', text: 'Kontener rozwiąże FormRequest, uruchomi autoryzację i walidację, a następnie przekaże obiekt do metody.' },
                        { label: 'validated()', text: 'Zwraca wyłącznie pola z regułami. Pola spoza kontraktu są odrzucane, nawet jeśli klient je wyśle.' },
                        { label: 'authorize(\'update\', $post)', text: 'Dla istniejącego zasobu potrzebna jest polityka. FormRequest <code>authorize()</code> sprawdza zwykle możliwość utworzenia, nie edycji konkretnego posta.' },
                        { label: 'with(\'status\')', text: 'Komunikat trafia do sesji na jedno żądanie. W widoku odczytasz go przez <code>session(\'status\')</code>.' }
                    ],
                    note: 'Nie wywołuj <code>$request->validate()</code> ponownie w metodzie, jeśli używasz FormRequesta. To duplikacja i ryzyko rozjazdu reguł.'
                },
                {
                    kind: 'table',
                    title: 'Reguły, które warto znać na pamięć',
                    head: ['Reguła', 'Znaczenie', 'Uwaga'],
                    rows: [
                        ['<code>required</code>', 'Pole musi istnieć i nie być puste', 'Puste tablice i stringi też są odrzucane.'],
                        ['<code>nullable</code>', 'Pole może być puste', 'Bez tego <code>null</code> może nie przejść innych reguł.'],
                        ['<code>string / integer / boolean</code>', 'Typ wartości', 'Liczby z formularza przychodzą jako stringi.'],
                        ['<code>email / url / uuid</code>', 'Format', 'Nie sprawdza istnienia domeny ani zasobu.'],
                        ['<code>min / max</code>', 'Długość, rozmiar lub liczba', 'Dla plików — kilobajty.'],
                        ['<code>unique / exists</code>', 'Unikalność / istnienie w bazie', 'Zawsze podawaj tabelę i kolumnę.'],
                        ['<code>in / not_in</code>', 'Zamknięty zbiór wartości', 'Dobre dla statusów i enumów.'],
                        ['<code>confirmed</code>', 'Wymaga pola <code>_confirmation</code>', 'Hasło, e-mail, kod.'],
                        ['<code>image / mimes</code>', 'Typ pliku', 'Nie ufaj rozszerzeniu.'],
                        ['<code>date / after / before</code>', 'Daty', 'Ustal strefę czasową.'],
                        ['<code>array / *.rule</code>', 'Tablica i jej elementy', 'Waliduj każdy element osobno.'],
                        ['<code>Rule::when()</code>', 'Warunkowa reguła', 'Czytelniejsze niż ręczne <code>if</code> w rules().']
                    ],
                    note: 'Pełna lista jest w dokumentacji, ale najważniejsze jest myślenie: każde pole ma dopuszczalny kształt, a reguły powinny być testowalne.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Nie waliduj w modelu „dla pewności”',
                    html: '<p>Walidacja w modelu wydaje się bezpieczna, ale miesza warstwy. Model może być używany przez import, seed, CLI lub inne API, gdzie reguły HTTP nie mają sensu. Walidacja należy do granicy wejścia (FormRequest, walidator w serwisie), a integralność danych do bazy (constraints, typy, transakcje). To dwie różne warstwy ochrony.</p>'
                },
                {
                    kind: 'checklist',
                    title: 'Zanim przejdziesz dalej',
                    items: [
                        'Umiem przenieść reguły z kontrolera do FormRequesta.',
                        'Wiem, że <code>validated()</code> zwraca tylko pola objęte regułami.',
                        'Pamiętam o <code>Rule::unique()->ignore()</code> przy aktualizacji.',
                        'Rozumiem różnicę między autoryzacją w FormRequest a polityką dla istniejącego zasobu.'
                    ]
                }
            ]
        }
    ]);
})(window.LARAVELQUEST);
