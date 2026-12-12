/* Moduł 02 — Routing */
(function (LQ) {
    'use strict';

    LQ.addLessons([
        {
            id: 'm02-l1',
            module: 'm02',
            title: 'Routing od podstaw',
            summary: 'Metody HTTP, parametry, nazwy tras i kolejność dopasowania.',
            lead: 'Routing to publiczny kontrakt aplikacji. Adresy, metody i nazwy tras widzi klient, logi, testy i cache. Projektując je niedbale, tworzysz problem, który zostaje na lata.',
            level: 'start',
            minutes: 13,
            objectives: [
                'Zarejestrować trasę dla właściwej metody HTTP',
                'Odróżnić trasę domknięcia od trasy kontrolera',
                'Nazywać trasy i generować adresy przez <code>route()</code>',
                'Przewidzieć, która trasa zostanie dopasowana jako pierwsza'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Trasa to deklaracja, nie funkcja',
                    html: '<p>W Laravelu trasa łączy <strong>metodę HTTP + URI</strong> z kodem, który ma obsłużyć żądanie. Definicje trafiają do <code>routes/web.php</code> (aplikacja z sesją i CSRF) lub <code>routes/api.php</code> (API bezstanowe, po <code>install:api</code>). Pliki są ładowane przy starcie aplikacji, więc każda nowa trasa wymaga przeładowania procesu lub wyczyszczenia cache tras.</p>' +
                        '<p>Najprostsza trasa może zwracać string albo widok. W prawdziwej aplikacji powinna wskazywać kontroler, bo domknięcie w pliku tras trudno testować i nie da się go poprawnie cache\'ować w <code>route:cache</code>. Domknięcia są dobre do prototypu i małych narzędzi, nie do logiki biznesowej.</p>' +
                        '<p><strong>Kolejność ma znaczenie.</strong> Laravel dopasowuje trasy w kolejności rejestracji. Jeśli <code>/posts/{post}</code> stoi przed <code>/posts/create</code>, adres <code>/posts/create</code> zostanie potraktowany jako post o identyfikatorze „create”. Trasy statyczne umieszczaj przed dynamicznymi.</p>'
                },
                {
                    kind: 'code',
                    title: 'Podstawowe trasy w praktyce',
                    file: 'routes/web.php',
                    lang: 'php',
                    code: String.raw`<?php

use App\Http\Controllers\PostController;
use Illuminate\Support\Facades\Route;

Route::get('/posts', [PostController::class, 'index'])->name('posts.index');

Route::get('/posts/create', [PostController::class, 'create'])->name('posts.create');

Route::get('/posts/{post}', [PostController::class, 'show'])
    ->whereNumber('post')
    ->name('posts.show');

Route::post('/posts', [PostController::class, 'store'])->name('posts.store');

Route::match(['put', 'patch'], '/posts/{post}', [PostController::class, 'update'])
    ->name('posts.update');

Route::delete('/posts/{post}', [PostController::class, 'destroy'])
    ->name('posts.destroy');`,
                    notes: [
                        { label: 'Route::get', text: 'Odpowiada tylko na GET/HEAD. HEAD jest obsługiwany automatycznie i zwraca same nagłówki.' },
                        { label: 'Tablica [klasa, metoda]', text: 'Wskazuje konkretną metodę kontrolera. Laravel rozwiąże kontroler z kontenera, więc możesz wstrzyknąć zależności przez konstruktor.' },
                        { label: '->name()', text: 'Nadaje trasie unikalną nazwę. Adresy generujesz przez <code>route(\'posts.show\', $post)</code>, a nie przez ręczne sklejanie stringów.' },
                        { label: 'whereNumber', text: 'Ogranicza parametr do cyfr. Jeśli segment nie jest liczbą, trasa nie pasuje i zwykle kończy się 404.' },
                        { label: 'match([...])', text: 'Rejestruje jedną trasę dla wielu metod. <code>PUT</code> i <code>PATCH</code> często obsługuje się tą samą metodą kontrolera.' }
                    ],
                    note: 'Trasa <code>/posts/create</code> musi być zarejestrowana przed <code>/posts/{post}</code>. Inaczej dynamiczny parametr przechwyci literał „create”.'
                },
                {
                    kind: 'table',
                    title: 'Metody HTTP i ich znaczenie',
                    head: ['Metoda', 'Znaczenie', 'Bezpieczna?', 'Idempotentna?'],
                    rows: [
                        ['<code>GET</code>', 'Pobiera zasób lub widok. Nie zmienia stanu.', 'Tak', 'Tak'],
                        ['<code>POST</code>', 'Tworzy zasób lub uruchamia operację. Często z formularza.', 'Nie', 'Nie'],
                        ['<code>PUT</code>', 'Zastępuje cały zasób nową reprezentacją.', 'Nie', 'Tak'],
                        ['<code>PATCH</code>', 'Częściowo aktualizuje zasób.', 'Nie', 'Zwykle tak'],
                        ['<code>DELETE</code>', 'Usuwa zasób.', 'Nie', 'Tak'],
                        ['<code>HEAD</code>', 'Jak GET, ale bez body. Sprawdza nagłówki i istnienie.', 'Tak', 'Tak'],
                        ['<code>OPTIONS</code>', 'Pyta o dostępne metody i politykę CORS.', 'Tak', 'Tak']
                    ],
                    note: 'Formularz HTML obsługuje tylko GET i POST. Dla PUT/PATCH/DELETE używaj <code>@method</code> w Blade i trasy <code>Route::match</code> lub <code>Route::resource</code>.'
                },
                {
                    kind: 'prose',
                    title: 'Nazwy tras jako API wewnętrzne',
                    html: '<p>Nazwa trasy jest stabilnym identyfikatorem wewnątrz aplikacji. Dzięki niej możesz zmienić URL, nie zmieniając dziesiątek wywołań w widokach i kontrolerach. <code>route(\'posts.show\', [\'post\' => $post])</code> wygeneruje poprawny adres także wtedy, gdy dodasz prefiks języka albo wersję API.</p>' +
                        '<p>Nazwy powinny być spójne: <code>posts.index</code>, <code>posts.show</code>, <code>posts.store</code>. Resource controller generuje je automatycznie. Jeśli tworzysz trasy ręcznie, trzymaj ten sam wzorzec — przyszły ty stwierdzi, że połowa projektu używa <code>post.show</code>, a połowa <code>posts.show</code>.</p>' +
                        '<p>Do generowania adresów w kodzie używaj <code>route()</code>; w Blade — <code>{{ route(\'posts.show\', $post) }}</code>. Do przekierowań — <code>redirect()->route()</code>. Ręczne <code>url(\'/posts/\'.$post->id)</code> działa, dopóki URL się nie zmieni.</p>'
                },
                {
                    kind: 'callout',
                    tone: 'why',
                    title: 'Dlaczego nazwy tras mają znaczenie',
                    html: '<p>Adres URL jest częścią interfejsu publicznego, ale nazwa trasy jest częścią interfejsu wewnętrznego. Pierwszy może się zmienić przy zmianie struktury serwisu, drugi powinien pozostać stabilny. Nazwy tras są też używane przez <code>route:cache</code>, testy i generatory linków. Bez nazw każda zmiana URL-a oznacza wyszukiwanie stringów w całym projekcie.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Trasa łączy metodę HTTP i URI z kodem obsługi.',
                        'Statyczne trasy rejestruj przed dynamicznymi.',
                        'Nazwy tras są stabilnym API wewnętrznym aplikacji.',
                        'Domknięcia są wygodne, ale nie nadają się do logiki biznesowej ani <code>route:cache</code>.'
                    ]
                }
            ]
        },
        {
            id: 'm02-l2',
            module: 'm02',
            title: 'Parametry i route model binding',
            summary: 'Od {id} do gotowego modelu — z ograniczeniami i zasięgiem.',
            lead: 'Route model binding usuwa ręczne <code>findOrFail</code>, ale nie usuwa odpowiedzialności. Musisz wiedzieć, po czym szuka, kiedy zwróci 404 i jak nie pozwolić użytkownikowi sięgnąć po cudzy zasób.',
            level: 'start',
            minutes: 14,
            objectives: [
                'Definiować parametry wymagane i opcjonalne oraz ich ograniczenia',
                'Stosować implicit i explicit binding',
                'Używać własnego klucza i scope\'owanego bindingu',
                'Rozpoznać ryzyko IDOR w zagnieżdżonych zasobach'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Parametry to dane wejściowe trasy',
                    html: '<p>Segment w nawiasach klamrowych, np. <code>{post}</code>, jest parametrem. Laravel przekazuje go do kontrolera w kolejności wystąpienia. Parametr opcjonalny oznaczasz znakiem zapytania (<code>{page?}</code>) i nadajesz mu wartość domyślną w sygnaturze metody. Ograniczenia (<code>where</code>, <code>whereNumber</code>, <code>whereUuid</code>) sprawiają, że trasa nie pasuje do niepoprawnego formatu — to lepsze niż walidacja dopiero w kontrolerze, bo od razu daje 404 lub 405.</p>' +
                        '<p>Bez bindingu kontroler musiałby wykonać <code>Post::findOrFail($id)</code>. To powtarzalny kod i łatwe miejsce na pomyłkę. Binding robi to automatycznie: jeśli w sygnaturze jest <code>Post $post</code>, a w trasie <code>{post}</code>, Laravel pobierze model po kluczu głównym. Brak rekordu oznacza 404, zanim kontroler się uruchomi.</p>' +
                        '<p>Domyślnie binding szuka po <code>id</code>. Możesz wskazać inną kolumnę przez <code>getRouteKeyName()</code> (np. <code>slug</code>) albo zdefiniować explicit binding w providerze. Pamiętaj: binding pobiera rekord po kluczu, nie sprawdza właściciela. Autoryzację nadal musisz dodać — polityką, scope\'em lub <code>scopeBindings()</code>.</p>'
                },
                {
                    kind: 'code',
                    title: 'Parametry, ograniczenia i binding',
                    file: 'routes/web.php',
                    lang: 'php',
                    code: String.raw`<?php

use App\Http\Controllers\PostController;
use App\Models\Post;
use Illuminate\Support\Facades\Route;

Route::get('/archive/{year}/{month?}', function (int $year, ?int $month = null) {
    return "Archiwum: {$year}-" . ($month ?? 'all');
})->whereNumber('year')->whereNumber('month')->name('archive');

Route::get('/posts/{post:slug}', [PostController::class, 'show'])
    ->name('posts.show');

Route::get('/users/{user}/posts/{post}', [PostController::class, 'showForUser'])
    ->scopeBindings()
    ->name('users.posts.show');`,
                    notes: [
                        { label: '{year}/{month?}', text: 'Pierwszy parametr jest wymagany, drugi opcjonalny. Wartość domyślna musi być w sygnaturze funkcji, inaczej wywołanie bez miesiąca zakończy się błędem.' },
                        { label: 'whereNumber', text: 'Odrzuca segmenty nieliczbowe. <code>whereAlpha</code>, <code>whereAlphaNumeric</code>, <code>whereIn</code> i <code>whereUuid</code> działają analogicznie.' },
                        { label: '{post:slug}', text: 'Skrót do explicit bindingu po kolumnie <code>slug</code>. Laravel wykona zapytanie po tej kolumnie, a nie po <code>id</code>.' },
                        { label: 'scopeBindings()', text: 'Włącza scope\'owany binding: <code>{post}</code> zostanie pobrany tylko w kontekście użytkownika z trasy. To chroni przed IDOR w zagnieżdżonych zasobach.' },
                        { label: 'Post $post', text: 'W kontrolerze otrzymujesz gotowy model, nie string. Jeśli rekord nie istnieje — framework zwraca 404 przed wejściem do metody.' }
                    ],
                    note: '<code>{post:slug}</code> wymaga unikalnego indeksu na kolumnie <code>slug</code>. Bez niego zapytanie będzie skanować tabelę, a duplikaty dadzą nieprzewidywalny wynik.'
                },
                {
                    kind: 'table',
                    title: 'Warianty bindingu',
                    head: ['Wariant', 'Jak wygląda', 'Kiedy używać'],
                    rows: [
                        ['Implicit po ID', '<code>Route::get(\'/posts/{post}\', ...)</code> + <code>Post $post</code>', 'Domyślny, gdy ID jest publicznym identyfikatorem.'],
                        ['Implicit po kolumnie', '<code>{post:slug}</code> + <code>Post $post</code>', 'Przyjazne adresy. Wymaga unikalnego indeksu.'],
                        ['Custom key', '<code>getRouteKeyName(): string { return \'slug\'; }</code>', 'Gdy cały model ma być identyfikowany po slugu.'],
                        ['Explicit', '<code>Route::bind(\'post\', fn ($value) => ...)</code>', 'Gdy potrzebujesz własnej logiki wyszukiwania, np. z cache lub tenantem.'],
                        ['Scoped', '<code>->scopeBindings()</code> lub <code>{user}/posts/{post}</code>', 'Zawsze, gdy zasób należy do zasobu nadrzędnego.'],
                        ['Soft deletes', '<code>->withTrashed()</code> na trasie', 'Gdy chcesz pokazać usunięty rekord, np. w panelu admina.']
                    ],
                    note: 'Scope\'owany binding wymaga, aby relacja między modelami istniała i miała poprawną nazwę. Laravel dopasuje <code>{post}</code> do relacji <code>posts()</code> na modelu <code>User</code>.'
                },
                {
                    kind: 'code',
                    title: 'Scope w modelu i własny klucz',
                    file: 'app/Models/Post.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Post extends Model
{
    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    public function comments()
    {
        return $this->hasMany(Comment::class);
    }
}`,
                    notes: [
                        { label: 'getRouteKeyName', text: 'Mówi frameworkowi, że trasowe <code>{post}</code> ma być wyszukiwane po <code>slug</code>. Działa globalnie dla tego modelu.' },
                        { label: 'comments()', text: 'Relacja potrzebna, jeśli trasa używa <code>/posts/{post}/comments/{comment}</code> i <code>scopeBindings()</code>. Binding sprawdzi, czy komentarz należy do posta.' },
                        { label: 'Brak autoryzacji', text: 'Nawet scope\'owany binding nie zastępuje polityki. Scope ogranicza zasięg wyszukiwania, polityka decyduje, czy użytkownik może wykonać operację.' }
                    ],
                    note: 'Jeśli używasz slugu, pamiętaj o zmianie sluga przy edycji tytułu. Stare linki przestaną działać — zaplanuj przekierowania lub historię slugów.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Binding nie jest autoryzacją',
                    html: '<p>Trasa <code>/users/{user}/posts/{post}</code> z <code>scopeBindings()</code> chroni przed pobraniem posta innego użytkownika, ale nie chroni przed edycją, jeśli kontroler nie sprawdzi uprawnień. IDOR (Insecure Direct Object Reference) powstaje wtedy, gdy wystarczy zmienić ID w URL. Zawsze łącz binding z polityką: <code>$this->authorize(\'update\', $post)</code>.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Parametry opcjonalne wymagają wartości domyślnej w sygnaturze.',
                        'Ograniczenia parametrów działają przed kontrolerem.',
                        'Binding po slugu wymaga unikalnego indeksu.',
                        'Zagnieżdżone zasoby zawsze scope\'uj i autoryzuj.'
                    ]
                }
            ]
        },
        {
            id: 'm02-l3',
            module: 'm02',
            title: 'Grupy, prefiksy i middleware',
            summary: 'Jak nie powtarzać tych samych reguł na każdej trasie.',
            lead: 'Grupy tras są jak foldery w systemie plików: porządkują adresy i wspólne reguły. Ale middleware w grupie to nie deklaracja intencji — to realna brama, która może zatrzymać żądanie.',
            level: 'core',
            minutes: 12,
            objectives: [
                'Grupować trasy po prefiksie, nazwie i middleware',
                'Zagnieżdżać grupy i rozumieć łączenie atrybutów',
                'Rejestrować aliasy middleware w <code>bootstrap/app.php</code>',
                'Unikać typowych błędów kolejności i podwójnego middleware'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Atrybuty grup się sumują',
                    html: '<p>Grupa pozwala ustawić wspólny prefiks URL, prefiks nazw tras, middleware, przestrzeń nazw kontrolerów lub domenę. Atrybuty grup zagnieżdżonych łączą się: prefiksy sklejają się, nazwy dostają kolejne segmenty, a middleware się sumują. To wygodne, ale wymaga dyscypliny — zbyt głębokie zagnieżdżanie utrudnia przewidzenie finalnego adresu.</p>' +
                        '<p>Middleware w grupie uruchamia się dla każdej trasy w grupie. Kolejność ma znaczenie: <code>auth</code> przed <code>verified</code>, <code>throttle</code> przed kosztowną operacją, własne middleware po ustaleniu użytkownika. Jeśli ta sama middleware pojawia się w grupie i na trasie, Laravel zwykle uruchomi ją raz, ale nie licz na to jako na mechanizm optymalizacji.</p>' +
                        '<p>W Laravelu 11/12 aliasy middleware rejestrujesz w <code>bootstrap/app.php</code> przez <code>$middleware->alias([...])</code>. W starszych wersjach robiło się to w <code>app/Http/Kernel.php</code>. Alias jest krótką nazwą, ale nadal wskazuje konkretną klasę — czytelność trasy nie zwalnia z wiedzy, co ta klasa robi.</p>'
                },
                {
                    kind: 'code',
                    title: 'Panel administracyjny w jednej grupie',
                    file: 'routes/web.php',
                    lang: 'php',
                    code: String.raw`<?php

use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\UserController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/', DashboardController::class)->name('dashboard');

        Route::middleware('can:manage-users')
            ->prefix('users')
            ->name('users.')
            ->group(function () {
                Route::get('/', [UserController::class, 'index'])->name('index');
                Route::patch('/{user}/role', [UserController::class, 'updateRole'])->name('role');
            });
    });`,
                    notes: [
                        { label: 'middleware([...])', text: 'Obie reguły muszą przejść, zanim żądanie dotrze do kontrolera. <code>auth</code> sprawdza login, <code>verified</code> — potwierdzenie e-maila.' },
                        { label: 'prefix(\'admin\')', text: 'Dodaje <code>/admin</code> do każdego adresu w grupie. Nie zmienia nazw tras — od tego jest <code>name()</code>.' },
                        { label: 'name(\'admin.\')', text: 'Dodaje prefiks do nazw. Wewnętrzna trasa <code>users.index</code> staje się <code>admin.users.index</code>.' },
                        { label: 'can:manage-users', text: 'Middleware autoryzacji uruchamia gate lub politykę. Brak uprawnień oznacza 403, a nie 404 — użytkownik wie, że zasób istnieje, ale nie ma dostępu.' },
                        { label: 'Zagnieżdżona grupa', text: 'Dziedziczy <code>auth</code> i <code>verified</code>, a dodaje własny prefiks i nazwę. Finalny adres to <code>/admin/users/{user}/role</code>.' }
                    ],
                    note: 'Nie wkładaj do grupy <code>admin</code> tras publicznych „na wszelki wypadek”. Middleware <code>auth</code> przekieruje gościa na login, zamiast pokazać stronę.'
                },
                {
                    kind: 'code',
                    title: 'Alias middleware w nowym szkielecie',
                    file: 'bootstrap/app.php',
                    lang: 'php',
                    code: String.raw`->withMiddleware(function (Middleware $middleware) {
    $middleware->alias([
        'subscribed' => \App\Http\Middleware\EnsureSubscribed::class,
        'admin' => \App\Http\Middleware\EnsureUserIsAdmin::class,
    ]);

    $middleware->web(append: [
        \App\Http\Middleware\SetLocale::class,
    ]);
})`,
                    notes: [
                        { label: 'alias', text: 'Rejestruje nazwę używaną w trasach. Bez tego musiałbyś podać pełną nazwę klasy w każdym <code>middleware()</code>.' },
                        { label: 'web(append: ...)', text: 'Dodaje middleware do całej grupy <code>web</code>, czyli do sesji, ciasteczek i CSRF. Dobre miejsce dla ustawiania języka.' },
                        { label: 'Kolejność', text: 'Dodane middleware działa po domyślnych. Jeśli musi ustalić użytkownika przed <code>auth</code>, użyj <code>prepend</code> lub <code>priority</code>.' }
                    ],
                    note: 'Alias nie tworzy nowej logiki. To tylko nazwa. Prawdziwe zachowanie nadal jest w metodzie <code>handle()</code> klasy middleware.'
                },
                {
                    kind: 'table',
                    title: 'Metody grupowania',
                    head: ['Metoda', 'Efekt', 'Przykład'],
                    rows: [
                        ['<code>prefix()</code>', 'Prefiks URL', '<code>/api/v1/posts</code>'],
                        ['<code>name()</code>', 'Prefiks nazwy trasy', '<code>admin.users.index</code>'],
                        ['<code>middleware()</code>', 'Dodaje middleware do wszystkich tras', '<code>auth</code>, <code>throttle:60,1</code>'],
                        ['<code>controller()</code>', 'Wspólna klasa kontrolera dla grupy', '<code>Route::controller(PostController::class)</code>'],
                        ['<code>domain()</code>', 'Ogranicza do domeny', '<code>{account}.example.com</code>'],
                        ['<code>where()</code>', 'Wspólne ograniczenia parametrów', '<code>whereNumber(\'id\')</code>']
                    ],
                    note: 'Grupowanie nie zmienia kolejności rejestracji tras. Nadal obowiązuje zasada: statyczne przed dynamicznymi.'
                },
                {
                    kind: 'callout',
                    tone: 'tip',
                    title: 'Nazwy grupują się same',
                    html: '<p>Używaj spójnych prefiksów nazw: <code>admin.</code>, <code>api.v1.</code>, <code>account.</code>. Dzięki temu w <code>route(\'admin.users.index\')</code> od razu widać kontekst, a w testach można filtrować trasy po nazwie. To drobiazg, który oszczędza czas przy dużym projekcie.</p>'
                },
                {
                    kind: 'checklist',
                    title: 'Zanim przejdziesz dalej',
                    items: [
                        'Wiem, że prefiks URL i prefiks nazwy to dwie różne rzeczy.',
                        'Umiem zarejestrować alias middleware w <code>bootstrap/app.php</code>.',
                        'Rozumiem, że zagnieżdżona grupa dziedziczy middleware rodzica.',
                        'Sprawdzam finalne trasy przez <code>route:list</code>, zamiast zgadywać.'
                    ]
                }
            ]
        },
        {
            id: 'm02-l4',
            module: 'm02',
            title: 'Resource, API i trasa awaryjna',
            summary: 'Standardowe siedem akcji, wersjonowanie i kontrolowane 404.',
            lead: 'Resource controller to konwencja CRUD w jednej linii. Ale „resource” nie znaczy „bez decyzji”: nazwy parametrów, zagnieżdżenia i zachowanie przy błędzie nadal projektujesz.',
            level: 'core',
            minutes: 13,
            objectives: [
                'Wygenerować i ograniczyć trasy resource',
                'Odróżnić <code>resource</code> od <code>apiResource</code>',
                'Zaprojektować zagnieżdżone zasoby bez pułapek',
                'Dodać kontrolowany fallback i zrozumieć ograniczenia cache tras'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Siedem akcji, jeden wzorzec',
                    html: '<p><code>Route::resource(\'posts\', PostController::class)</code> rejestruje siedem tras: listę, formularz tworzenia, zapis, podgląd, formularz edycji, aktualizację i usunięcie. Nazwy akcji są standardem, więc nowy programista od razu wie, gdzie szukać kodu. <code>apiResource</code> pomija <code>create</code> i <code>edit</code>, bo API nie serwuje formularzy HTML.</p>' +
                        '<p>Ograniczaj resource do potrzeb: <code>only([\'index\', \'show\'])</code> dla publicznego katalogu, <code>except([\'destroy\'])</code> dla zasobów, których nie wolno usuwać. Nie zostawiaj wygenerowanych tras, których nie używasz — to dodatkowa powierzchnia ataku i szum w <code>route:list</code>.</p>' +
                        '<p>Zagnieżdżone resource (<code>/posts/{post}/comments</code>) wymagają scope\'owanego bindingu. W przeciwnym razie można edytować komentarz innego posta, zmieniając segment URL. Używaj <code>->scoped()</code> lub <code>->scopeBindings()</code> i nazywaj parametry jednoznacznie, np. <code>{post}/comments/{comment}</code>.</p>'
                },
                {
                    kind: 'code',
                    title: 'Zasoby publiczne, administracyjne i zagnieżdżone',
                    file: 'routes/web.php',
                    lang: 'php',
                    code: String.raw`<?php

use App\Http\Controllers\CommentController;
use App\Http\Controllers\PostController;
use Illuminate\Support\Facades\Route;

Route::resource('posts', PostController::class)
    ->only(['index', 'show']);

Route::middleware('auth')->group(function () {
    Route::resource('posts', PostController::class)
        ->except(['index', 'show'])
        ->scoped();

    Route::resource('posts.comments', CommentController::class)
        ->shallow()
        ->scoped();
});

Route::fallback(function () {
    return response()->view('errors.404', [], 404);
});`,
                    notes: [
                        { label: 'only([...])', text: 'Rejestruje wyłącznie publiczne odczyty. Reszta akcji jest chroniona i zarejestrowana w drugiej grupie.' },
                        { label: 'except([...])', text: 'Pomija akcje obsłużone publicznie, żeby nie tworzyć duplikatów. Laravel dopasuje pierwszą pasującą trasę, ale duplikaty utrudniają utrzymanie.' },
                        { label: 'scoped()', text: 'Włącza scope\'owany binding dla zasobów zagnieżdżonych. <code>{comment}</code> musi należeć do <code>{post}</code>.' },
                        { label: 'shallow()', text: 'Trasy edycji i usuwania komentarza nie wymagają segmentu posta, ale trasy tworzenia i listy nadal są zagnieżdżone.' },
                        { label: 'fallback', text: 'Łapie żądania, które nie pasują do żadnej trasy. Zwraca kontrolowane 404 zamiast domyślnej strony.' }
                    ],
                    note: 'Kolejność ma znaczenie: publiczny resource przed grupą <code>auth</code> pozwala gościowi czytać posty, ale nie edytować. Podwójna rejestracja tego samego URI z różnymi metodami jest poprawna.'
                },
                {
                    kind: 'table',
                    title: 'Trasy generowane przez resource',
                    head: ['Metoda', 'URI', 'Akcja', 'Nazwa'],
                    rows: [
                        ['GET', '<code>/posts</code>', '<code>index</code>', '<code>posts.index</code>'],
                        ['GET', '<code>/posts/create</code>', '<code>create</code>', '<code>posts.create</code>'],
                        ['POST', '<code>/posts</code>', '<code>store</code>', '<code>posts.store</code>'],
                        ['GET', '<code>/posts/{post}</code>', '<code>show</code>', '<code>posts.show</code>'],
                        ['GET', '<code>/posts/{post}/edit</code>', '<code>edit</code>', '<code>posts.edit</code>'],
                        ['PUT/PATCH', '<code>/posts/{post}</code>', '<code>update</code>', '<code>posts.update</code>'],
                        ['DELETE', '<code>/posts/{post}</code>', '<code>destroy</code>', '<code>posts.destroy</code>']
                    ],
                    note: '<code>apiResource</code> nie zawiera <code>create</code> i <code>edit</code>. Nazwy parametru można zmienić przez <code>parameters([\'posts\' => \'article\'])</code>, ale rób to tylko wtedy, gdy naprawdę poprawia czytelność.'
                },
                {
                    kind: 'terminal',
                    title: 'Sprawdź kontrakt, zanim napiszesz klienta',
                    entries: [
                        {
                            cmd: 'php artisan route:list --name=posts --columns=method,uri,name,action,middleware',
                            out: 'GET|HEAD  posts ................ posts.index › PostController@index\nGET|HEAD  posts/{post} ......... posts.show › PostController@show\nPOST      posts ................ posts.store › PostController@store\nPUT|PATCH posts/{post} ......... posts.update › PostController@update\nDELETE    posts/{post} ......... posts.destroy › PostController@destroy'
                        },
                        {
                            cmd: 'php artisan route:list --path=api',
                            out: 'GET|HEAD  api/v1/posts ......... api.v1.posts.index › Api\\PostController@index\nGET|HEAD  api/v1/posts/{post} .. api.v1.posts.show › Api\\PostController@show'
                        }
                    ],
                    note: 'Filtry <code>--name</code>, <code>--path</code>, <code>--method</code> i <code>--middleware</code> działają razem. To najszybszy sposób sprawdzenia, czy trasa istnieje i jaka jest jej kolejność.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Cache tras nie lubi domknięć',
                    html: '<p><code>php artisan route:cache</code> serializuje trasy, żeby szybciej je dopasowywać. Domknięcia (closures) nie są serializowalne w sposób, na którym opiera się ten mechanizm — w praktyce <code>route:cache</code> zgłosi błąd lub pominie takie trasy. W produkcji używaj kontrolerów. To także lepszy punkt wejścia dla testów i autoryzacji.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Resource to standard CRUD, ale rejestruj tylko potrzebne akcje.',
                        'API resource nie generuje formularzy.',
                        'Zagnieżdżone zasoby wymagają scope\'owanego bindingu.',
                        'Fallback daje kontrolowane 404, a nie domyślną stronę frameworka.'
                    ]
                }
            ]
        }
    ]);
})(window.LARAVELQUEST);
