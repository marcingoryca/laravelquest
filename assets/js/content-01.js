/* Moduł 01 — Fundamenty Laravela */
(function (LQ) {
    'use strict';

    LQ.addLessons([
        {
            id: 'm01-l1',
            module: 'm01',
            title: 'Czym jest Laravel i po co go wybierać',
            summary: 'Framework jako zestaw decyzji: MVC, ekosystem i filozofia konwencji.',
            lead: 'Laravel nie jest zbiorem funkcji do wyklikania. To opinionated framework: proponuje konkretny podział odpowiedzialności i konkretne narzędzia. Zrozumienie tej propozycji jest ważniejsze niż zapamiętanie listy komend.',
            level: 'start',
            minutes: 12,
            objectives: [
                'Wyjaśnić, co Laravel robi za aplikację, a czego nadal wymaga od programisty',
                'Powiązać MVC z katalogami i klasami w projekcie',
                'Wymienić główne komponenty ekosystemu i ich rolę',
                'Rozpoznać sytuację, w której framework bardziej przeszkadza niż pomaga'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Framework, czyli umowa',
                    html: '<p><strong>Laravel to framework aplikacji webowych w PHP.</strong> Dostarcza szkielet: sposób odbierania żądań HTTP, warstwę widoków, dostęp do bazy, walidację, uwierzytelnianie, kolejkę zadań, testy i narzędzia wdrożeniowe. Nie zastępuje architektury — narzuca punkt startowy, od którego trzeba świadomie odejść albo go rozwinąć.</p>' +
                        '<p>Najważniejsze słowo to <em>konwencja</em>. Jeśli model nazywa się <code>Post</code>, Laravel domyślnie szuka tabeli <code>posts</code>. Jeśli kontroler nazywa się <code>PostController</code>, trafia do <code>app/Http/Controllers</code>. Dzięki temu nowa osoba w projekcie szybciej znajduje kod, a programista podejmuje mniej decyzji, które nie wnoszą wartości biznesowej.</p>' +
                        '<p>Laravel jest też <strong>full-stack</strong>: ma warstwę serwerową i zestaw narzędzi do warstwy klienta (Vite, Livewire, Inertia, starter kity). To nie znaczy, że musisz używać wszystkiego. Znaczy, że elementy są zaprojektowane, by ze sobą współpracować.</p>'
                },
                {
                    kind: 'cards',
                    title: 'Ekosystem w jednym rzucie oka',
                    items: [
                        { title: 'Routing', icon: 'route', html: 'Mapuje adresy HTTP na kontrolery. Publiczny kontrakt aplikacji.' },
                        { title: 'Eloquent', icon: 'database', html: 'ORM: modele, relacje, casts i zapytania do bazy.' },
                        { title: 'Blade', icon: 'layout', html: 'Silnik szablonów z escapingiem i komponentami.' },
                        { title: 'Artisan', icon: 'terminal', html: 'CLI do generowania kodu, migracji, testów i diagnostyki.' },
                        { title: 'Kolejki', icon: 'zap', html: 'Praca w tle: maile, webhooki, raporty, przetwarzanie plików.' },
                        { title: 'Sanctum', icon: 'shield', html: 'Tokeny API i uwierzytelnianie SPA bez dokładania OAuth.' },
                        { title: 'PHPUnit / Pest', icon: 'checkCircle', html: 'Testy jednostkowe i funkcjonalne na prawdziwej aplikacji.' },
                        { title: 'Vite', icon: 'code', html: 'Build assetów, HMR i wersjonowanie plików frontendowych.' }
                    ]
                },
                {
                    kind: 'prose',
                    title: 'MVC bez mistyki',
                    html: '<p><strong>Model</strong> opisuje dane i reguły z nimi związane — najczęściej klasa Eloquent, ale też serwis domenowy. <strong>Widok</strong> odpowiada za prezentację: szablon Blade, komponent Livewire albo strona Inertia. <strong>Kontroler</strong> odbiera żądanie, uruchamia właściwą operację i zwraca odpowiedź.</p>' +
                        '<p>MVC nie mówi, że cała logika musi być w modelu. W praktyce kontroler powinien być cienki: walidacja trafia do FormRequest, złożona operacja do akcji lub serwisu, a model trzyma mapowanie danych i relacje. Framework daje warstwy, ale granice odpowiedzialności ustala zespół.</p>' +
                        '<p>W Laravelu 11 i 12 uproszczono szkielet: nie ma już <code>app/Http/Kernel.php</code> ani <code>app/Console/Kernel.php</code>. Konfiguracja middleware i routingu znajduje się w <code>bootstrap/app.php</code>. To ważne, bo wiele starszych poradników pokazuje pliki, których w nowym projekcie po prostu nie ma.</p>'
                },
                {
                    kind: 'code',
                    title: 'Najmniejsza możliwa aplikacja',
                    file: 'routes/web.php',
                    lang: 'php',
                    code: String.raw`<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/o-nas', function () {
    return 'Strona o nas';
});`,
                    notes: [
                        { label: 'use ...Route', text: 'Importuje fasadę routingu. Dzięki niej wywołujesz statyczne metody, które trafiają do obiektu routera z kontenera.' },
                        { label: 'Route::get', text: 'Rejestruje trasę tylko dla metody HTTP GET. Inne metody (POST, PUT, PATCH, DELETE) wymagają osobnych deklaracji lub <code>Route::match</code>.' },
                        { label: 'Ścieżka i domknięcie', text: 'Pierwszy argument to adres względny. Drugi to funkcja, która ma zwrócić odpowiedź. Laravel zamienia zwrócony widok lub string na obiekt Response.' },
                        { label: 'view(\'welcome\')', text: 'Renderuje szablon <code>resources/views/welcome.blade.php</code>. Nazwa widoku używa kropek zamiast katalogów.' }
                    ],
                    note: 'To wystarczy, by uruchomić stronę, ale w prawdziwej aplikacji trasy powinny wskazywać kontrolery. Domknięcia są wygodne w prototypach i w małych aplikacjach.'
                },
                {
                    kind: 'compare',
                    title: 'Kiedy framework pomaga, a kiedy przeszkadza',
                    left: {
                        title: 'Laravel ma sens',
                        tone: 'good',
                        html: '<ul><li>Aplikacja webowa lub API z typowymi potrzebami: auth, formularze, baza, mail, kolejki.</li><li>Zespół chce wspólnych konwencji i szybkiego startu.</li><li>Rozwój ma być przewidywalny, a nie eksperymentalny.</li><li>Potrzebujesz gotowych, sprawdzonych mechanizmów bezpieczeństwa.</li></ul>'
                    },
                    right: {
                        title: 'Rozważ coś innego',
                        tone: 'bad',
                        html: '<ul><li>Mikroserwis o jednym endpoincie i minimalnych zależnościach.</li><li>Bardzo specyficzny model domenowy, w którym framework narzucałby walkę.</li><li>Środowisko bez PHP 8.2+ i bez możliwości utrzymania zależności Composera.</li><li>Zespół nie zna PHP i nie chce go poznawać — framework nie zastąpi języka.</li></ul>'
                    },
                    note: 'Laravel jest optymalny dla zespołów, które cenią spójność. Nie jest uniwersalnym rozwiązaniem każdego problemu.'
                },
                {
                    kind: 'callout',
                    tone: 'why',
                    title: 'Dlaczego „full-stack” ma znaczenie',
                    html: '<p>Większość problemów aplikacji webowej to nie pojedyncze funkcje, a ich połączenia: sesja użytkownika wpływa na uprawnienia, uprawnienia na widok, widok na formularz, formularz na walidację, walidacja na zapis, zapis na kolejkę i mail. Laravel dostarcza te elementy w jednym, spójnym modelu. Dzięki temu integracja jest tańsza niż składanie pięciu niezależnych bibliotek.</p><p>Cena jest równie realna: musisz znać sposób myślenia frameworka. Kopiowanie kodu bez zrozumienia prowadzi do aplikacji, która „działa”, ale nie wiadomo dlaczego.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Laravel to opinionated framework: proponuje strukturę i konwencje, nie tylko biblioteki.',
                        'MVC rozdziela dane, prezentację i koordynację, ale nie zwalnia z projektowania granic.',
                        'W nowych wersjach konfiguracja startowa jest w <code>bootstrap/app.php</code>, nie w Kernelu.',
                        'Wybór frameworka to decyzja o koszcie utrzymania, nie tylko o szybkości pierwszego commita.'
                    ]
                }
            ]
        },
        {
            id: 'm01-l2',
            module: 'm01',
            title: 'Instalacja i anatomia projektu',
            summary: 'Co dokładnie leży w katalogach i które pliki naprawdę się edytuje.',
            lead: 'Drzewo katalogów Laravela wygląda na duże tylko na początku. W praktyce 90% pracy dzieje się w kilku miejscach. Ta lekcja mapuje projekt tak, żebyś nie szukał plików metodą prób i błędów.',
            level: 'start',
            minutes: 14,
            objectives: [
                'Wybrać poprawny sposób utworzenia projektu',
                'Opisać rolę każdego katalogu najwyższego poziomu',
                'Wskazać pliki odpowiedzialne za routing, konfigurację i wejście HTTP',
                'Bezpiecznie skonfigurować środowisko lokalne'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Wymagania, które warto sprawdzić przed instalacją',
                    html: '<p>Laravel 11 i 12 wymagają <strong>PHP 8.2+</strong> oraz Composera. Do frontendu przydaje się Node.js i npm. Baza danych nie jest obowiązkowa na start, ale prędzej czy później potrzebna: SQLite wystarczy do nauki i testów, MySQL/PostgreSQL/MariaDB w produkcji.</p>' +
                        '<p>Do pracy lokalnej możesz użyć <strong>Herd</strong> (Windows/macOS), <strong>Laravel Sail</strong> (Docker), Valet (macOS) albo zwykłego <code>php artisan serve</code>. Herd i Sail rozwiązują problemy z rozszerzeniami PHP i serwerem, ale nie są wymagane. Zanim wybierzesz narzędzie, sprawdź wersję PHP i dostępne rozszerzenia: <code>pdo</code>, <code>mbstring</code>, <code>openssl</code>, <code>fileinfo</code>, <code>tokenizer</code>.</p>'
                },
                {
                    kind: 'terminal',
                    title: 'Trzy drogi utworzenia projektu',
                    entries: [
                        {
                            cmd: 'composer create-project laravel/laravel blog',
                            out: 'Creating a "laravel/laravel" project at "./blog"\nInstalling laravel/laravel (v12.x)\n...\nApplication ready! Build something amazing.'
                        },
                        {
                            cmd: 'laravel new blog',
                            out: '┌ Which starter kit would you like to install? ─────────────┐\n│ None                                                      │\n│ React                                                     │\n│ Vue                                                       │\n│ Livewire                                                  │\n└───────────────────────────────────────────────────────────┘'
                        },
                        {
                            cmd: 'cd blog && php artisan serve',
                            out: 'INFO  Server running on [http://127.0.0.1:8000].\nPress Ctrl+C to stop the server'
                        }
                    ],
                    note: '<code>composer create-project</code> działa wszędzie i nie wymaga globalnego instalatora. <code>laravel new</code> daje interaktywny wybór starter kitu. Sail uruchomisz później przez <code>php artisan sail:install</code>.'
                },
                {
                    kind: 'table',
                    title: 'Mapa katalogów — co gdzie trafia',
                    head: ['Ścieżka', 'Rola', 'Kiedy tam zaglądasz'],
                    rows: [
                        ['<code>app/</code>', 'Kod aplikacji: modele, kontrolery, requesty, polityki, joby, providery.', 'Codziennie. To serce projektu.'],
                        ['<code>bootstrap/</code>', 'Start aplikacji. <code>app.php</code> konfiguruje routing, middleware i obsługę wyjątków.', 'Gdy dodajesz alias middleware, globalny middleware lub własny handler wyjątków.'],
                        ['<code>config/</code>', 'Pliki konfiguracyjne: baza, cache, sesje, mail, kolejki, logi.', 'Gdy zmieniasz zachowanie frameworka. Wartości pochodzą z <code>.env</code>.'],
                        ['<code>database/</code>', 'Migracje, seedery, fabryki, katalog SQLite.', 'Przy każdej zmianie schematu i danych testowych.'],
                        ['<code>public/</code>', 'Docroot serwera: <code>index.php</code>, assety publiczne, <code>build/</code> z Vite.', 'Gdy konfigurujesz serwer lub dodajesz statyczne pliki.'],
                        ['<code>resources/</code>', 'Widoki Blade, CSS/JS źródłowe, pliki językowe.', 'Przy pracy nad interfejsem i tłumaczeniami.'],
                        ['<code>routes/</code>', '<code>web.php</code>, <code>console.php</code>, opcjonalnie <code>api.php</code>.', 'Przy dodawaniu adresów i zadań cyklicznych.'],
                        ['<code>storage/</code>', 'Logi, cache frameworka, sesje, prywatne uploady, widoki skompilowane.', 'Gdy debugujesz, czyścisz cache lub naprawiasz uprawnienia.'],
                        ['<code>tests/</code>', 'Testy Feature i Unit, konfiguracja Pest/PHPUnit.', 'Przy każdej istotnej zmianie zachowania.'],
                        ['<code>vendor/</code>', 'Zależności Composera.', 'Prawie nigdy ręcznie. Nie commituj do repozytorium.'],
                        ['<code>.env</code>', 'Konfiguracja środowiska i sekrety.', 'Lokalnie i na serwerze. Nigdy w repozytorium.'],
                        ['<code>artisan</code>', 'Punkt wejścia CLI.', 'Uruchamiasz komendy: <code>php artisan ...</code>.']
                    ],
                    note: 'Pamiętaj o <code>public/</code>: serwer WWW musi wskazywać właśnie tam. Wystawienie katalogu głównego projektu ujawniłoby <code>.env</code>, kod i logi.'
                },
                {
                    kind: 'code',
                    title: 'Najważniejszy plik startowy nowego Laravela',
                    file: 'bootstrap/app.php',
                    lang: 'php',
                    code: String.raw`<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        //
    })
    ->withExceptions(function (Exceptions $exceptions) {
        //
    })->create();`,
                    notes: [
                        { label: 'Application::configure', text: 'Tworzy i konfiguruje instancję aplikacji. To nowy, płynny interfejs zamiast dawnych klas Kernel.' },
                        { label: 'withRouting', text: 'Rejestruje pliki tras. <code>web.php</code> dostaje grupę middleware <code>web</code>, a <code>commands.php</code> obsługuje zadania CLI i scheduler.' },
                        { label: 'health: \'/up\'', text: 'Dodaje endpoint zdrowia. Przydaje się w monitoringu i load balancerach.' },
                        { label: 'withMiddleware', text: 'Miejsce na aliasy, grupy i globalne middleware. Tutaj dopiszesz np. <code>$middleware->alias([...])</code>.' },
                        { label: 'withExceptions', text: 'Miejsce na własne raportowanie i renderowanie wyjątków, np. JSON dla API.' }
                    ],
                    note: 'Jeśli poradnik każe edytować <code>app/Http/Kernel.php</code>, dotyczy Laravela 10 lub starszego. W 11/12 ten plik nie istnieje.'
                },
                {
                    kind: 'code',
                    title: 'Konfiguracja środowiska — tylko to, co istotne',
                    file: '.env',
                    lang: 'bash',
                    code: String.raw`APP_NAME=Laravel
APP_ENV=local
APP_KEY=base64:...
APP_DEBUG=true
APP_URL=http://localhost

DB_CONNECTION=sqlite
# DB_DATABASE=/absolute/path/to/database.sqlite

SESSION_DRIVER=database
QUEUE_CONNECTION=database
CACHE_STORE=database`,
                    notes: [
                        { label: 'APP_KEY', text: 'Klucz szyfrowania. Generuje go <code>php artisan key:generate</code>. Bez niego sesje, cookies i dane szyfrowane nie zadziałają.' },
                        { label: 'APP_DEBUG', text: 'Na produkcji musi być <code>false</code>. Włączony debug pokazuje stack trace, ścieżki i fragmenty konfiguracji.' },
                        { label: 'DB_CONNECTION', text: 'Wybiera sterownik. SQLite jest wygodny lokalnie i w testach, ale nie jest docelowym wyborem dla dużego ruchu.' },
                        { label: 'SESSION_DRIVER', text: 'Sesje w bazie przeżywają restart procesu i działają w wielu instancjach. <code>file</code> jest prostszy, ale gorszy w skalowaniu.' },
                        { label: 'QUEUE_CONNECTION', text: 'Określa, gdzie trafiają joby. <code>sync</code> wykonuje je od razu; <code>database</code> lub <code>redis</code> — w tle.' }
                    ],
                    note: 'W plikach <code>config/</code> czytaj wartości przez <code>env()</code>, ale poza nimi używaj <code>config()</code>. Po <code>config:cache</code> bezpośrednie wywołania <code>env()</code> poza configiem mogą zwracać <code>null</code>.'
                },
                {
                    kind: 'steps',
                    title: 'Pierwsze pięć minut w nowym projekcie',
                    items: [
                        'Uruchom <code>php artisan about</code>, aby zobaczyć wersję PHP, Laravela, sterownik bazy i cache.',
                        'Skonfiguruj <code>.env</code>, a następnie wykonaj <code>php artisan key:generate</code> (jeśli klucz nie istnieje).',
                        'Utwórz bazę i uruchom <code>php artisan migrate</code>. Na start SQLite wystarczy.',
                        'Sprawdź <code>php artisan route:list</code>. Zobaczysz, które adresy już istnieją i jakie middleware je otaczają.',
                        'Otwórz <code>resources/views/welcome.blade.php</code> i zmień tekst, żeby potwierdzić, że edytujesz właściwy plik.'
                    ],
                    note: 'Dopiero potem dodawaj pierwszy model i trasę. Najczęstszy błąd początkujących to generowanie dziesiątek plików bez sprawdzenia, czy aplikacja w ogóle startuje.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Czego nie commitować',
                    html: '<p><code>.env</code> zawiera sekrety i konfigurację środowiska — powinien być w <code>.gitignore</code>. Podobnie <code>vendor/</code>, <code>node_modules/</code>, <code>storage/logs/</code> i skompilowane assety. Repozytorium ma opisywać kod i zależności, nie zawierać maszynę dewelopera.</p><p>Jeśli sekret przypadkiem trafił do repozytorium, nie wystarczy go usunąć w kolejnym commicie. Trzeba unieważnić klucz i oczyścić historię.</p>'
                },
                {
                    kind: 'checklist',
                    title: 'Zanim przejdziesz dalej',
                    items: [
                        'Wiem, że docrootem jest <code>public/</code>, a nie katalog projektu.',
                        'Umiem wskazać plik odpowiedzialny za routing i konfigurację middleware.',
                        'Rozumiem, do czego służy <code>APP_KEY</code> i dlaczego <code>APP_DEBUG</code> musi być wyłączony na produkcji.',
                        'Wiem, że <code>vendor/</code> i <code>.env</code> nie trafiają do repozytorium.'
                    ]
                }
            ]
        },
        {
            id: 'm01-l3',
            module: 'm01',
            title: 'Cykl życia żądania HTTP',
            summary: 'Od public/index.php przez middleware i router do odpowiedzi i terminate.',
            lead: 'Gdy coś nie działa, najważniejsze pytanie brzmi: na którym etapie? Cykl życia żądania to mapa diagnostyczna Laravela. Bez niej debugowanie jest zgadywaniem.',
            level: 'start',
            minutes: 15,
            objectives: [
                'Prześledzić żądanie od wejścia HTTP do odpowiedzi',
                'Wyjaśnić rolę bootstrap/app.php, middleware i routera',
                'Rozróżnić middleware globalne, grupowe i trasowe',
                'Wskazać miejsce, w którym najlepiej debugować dany problem'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Jedno żądanie, wiele warstw',
                    html: '<p>Każde żądanie HTTP wchodzi przez <code>public/index.php</code>. To jedyny plik PHP, który widzi serwer WWW. Ładuje autoloader Composera, tworzy aplikację z <code>bootstrap/app.php</code> i przekazuje żądanie do warstwy HTTP.</p>' +
                        '<p>Dalej działa <strong>potok middleware</strong>. Każde middleware może coś zrobić przed kontrolerem, wywołać następne ogniwo i coś zrobić po powrocie. Na końcu router dopasowuje metodę i ścieżkę, uruchamia kontroler, a wynik zamienia na odpowiedź. Po wysłaniu odpowiedzi mogą jeszcze działać zadania <code>terminate</code> — np. zapis logów.</p>' +
                        '<p>W Laravelu 11/12 nie ma klas <code>Http\Kernel</code> i <code>Console\Kernel</code>. Aplikacja jest konfigurowana deklaratywnie w <code>bootstrap/app.php</code>, a framework sam tworzy potrzebne obiekty. Mniej plików, ale trzeba wiedzieć, gdzie trafić z konfiguracją.</p>'
                },
                {
                    kind: 'steps',
                    title: 'Ścieżka żądania krok po kroku',
                    items: [
                        '<strong>Serwer → public/index.php.</strong> PHP uruchamia jedyny publiczny punkt wejścia. Nagłówki i body trafiają do obiektu Request.',
                        '<strong>Autoload i bootstrap.</strong> Composer ładuje klasy, a <code>bootstrap/app.php</code> tworzy aplikację i rejestruje providery.',
                        '<strong>Middleware globalne.</strong> Np. obsługa błędów, trimowanie stringów, CORS, zaufane proxy. Działają dla każdego żądania.',
                        '<strong>Router.</strong> Dopasowuje metodę HTTP i URI. Uwzględnia prefiksy, domeny i ograniczenia parametrów.',
                        '<strong>Middleware trasy i grupy.</strong> Np. <code>auth</code>, <code>verified</code>, <code>throttle</code>, własne uprawnienia. Kolejność ma znaczenie.',
                        '<strong>Kontroler / domknięcie.</strong> Odbiera parametry, wywołuje logikę i zwraca widok, JSON, redirect lub plik.',
                        '<strong>Response.</strong> Framework normalizuje wynik, ustawia nagłówki, ciasteczka i status.',
                        '<strong>Terminate.</strong> Po wysłaniu odpowiedzi uruchamiane są ewentualne zadania kończące (np. zapis sesji, logowanie).'
                    ],
                    note: 'Błąd 404 powstaje zwykle na etapie routera. Błąd 500 — w kontrolerze, widoku lub serwisie. Przekierowanie na login — w middleware <code>auth</code>. Sama informacja „nie działa” nie wskazuje etapu.'
                },
                {
                    kind: 'code',
                    title: 'Konfiguracja potoku na starcie',
                    file: 'bootstrap/app.php',
                    lang: 'php',
                    code: String.raw`return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: function () {
            Route::middleware('api')
                ->prefix('api/v1')
                ->group(base_path('routes/api_v1.php'));
        },
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->append(\App\Http\Middleware\TrackRequest::class);
        $middleware->alias([
            'subscribed' => \App\Http\Middleware\EnsureSubscribed::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->shouldRenderJsonWhen(
            fn ($request) => $request->is('api/*'),
        );
    })->create();`,
                    notes: [
                        { label: 'withRouting(api: ...)', text: 'Rejestruje plik API z prefiksem <code>/api</code> i grupą middleware <code>api</code>. Plik nie istnieje domyślnie w Laravelu 11/12 — dodaje go <code>php artisan install:api</code>.' },
                        { label: 'then: function ()', text: 'Pozwala zarejestrować dodatkowe trasy po głównym routingu, np. wersjonowane API z prefiksem <code>api/v1</code>.' },
                        { label: 'append', text: 'Dodaje middleware na koniec globalnego stosu. <code>prepend</code> wstawia je na początek — ma to znaczenie, gdy middleware zależy od kolejności.' },
                        { label: 'alias', text: 'Tworzy krótką nazwę do użycia w trasach: <code>->middleware(\'subscribed\')</code>. Bez aliasu musiałbyś podawać pełną nazwę klasy.' },
                        { label: 'shouldRenderJsonWhen', text: 'Wymusza odpowiedzi JSON dla wyjątków w API, zamiast HTML-owej strony błędu.' }
                    ],
                    note: 'Globalne middleware działają nawet dla tras, które nie istnieją. Middleware trasowe uruchamiają się dopiero po dopasowaniu trasy.'
                },
                {
                    kind: 'table',
                    title: 'Gdzie szukać problemu',
                    head: ['Objaw', 'Najprawdopodobniejszy etap', 'Co sprawdzić'],
                    rows: [
                        ['404 dla istniejącego adresu', 'Router', '<code>route:list</code>, metoda HTTP, prefiks, konflikt kolejności tras.'],
                        ['Przekierowanie na <code>/login</code>', 'Middleware trasy', 'Obecność <code>auth</code>, stan sesji, guard i model użytkownika.'],
                        ['419 Page Expired', 'Middleware CSRF', 'Token w formularzu, sesja, domena cookie, odświeżenie strony.'],
                        ['Błąd 500 bez kontekstu', 'Kontroler lub widok', '<code>storage/logs/laravel.log</code>, <code>APP_DEBUG</code>, stack trace.'],
                        ['Brak danych w widoku', 'Kontroler / widok', 'Nazwy zmiennych, <code>compact()</code>, eager loading, cache.'],
                        ['Wolna odpowiedź', 'Baza / zewnętrzne API', 'Liczba zapytań, N+1, timeouty, cache, profilowanie.']
                    ],
                    note: 'Diagnostyka zaczyna się od ustalenia etapu, nie od losowej zmiany kodu. Logi i <code>route:list</code> są tańsze niż restart serwera.'
                },
                {
                    kind: 'callout',
                    tone: 'why',
                    title: 'Dlaczego kolejność middleware jest kontraktem',
                    html: '<p>Middleware działa jak cebula: pierwsze dodane może przerwać żądanie przed następnymi. Jeśli <code>auth</code> stoi przed middleware ładującym użytkownika z tokenu, autoryzacja nie zadziała. Jeśli CORS jest po handlerze błędów, odpowiedź błędu może nie mieć nagłówków CORS. Framework ma domyślną kolejność, ale własne middleware musisz wstawiać świadomie — przez <code>append</code>, <code>prepend</code> lub <code>priority</code>.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Każde żądanie wchodzi przez <code>public/index.php</code> i jest konfigurowane w <code>bootstrap/app.php</code>.',
                        'Middleware tworzą potok: przed, wokół i po kontrolerze.',
                        'Router dopasowuje trasę dopiero po globalnym middleware.',
                        'Objaw wskazuje etap — naucz się mapować 404, 419, 403 i 500 na właściwe warstwy.'
                    ]
                }
            ]
        },
        {
            id: 'm01-l4',
            module: 'm01',
            title: 'Konwencje, Artisan i codzienne narzędzia',
            summary: 'Nazewnictwo, które czyta framework, oraz komendy, które oszczędzają czas.',
            lead: 'Artisan nie jest magicznym generatorem. To zestaw komend, które tworzą pliki według konwencji i pokazują stan aplikacji. Gdy rozumiesz konwencje, generatory przestają być czarną skrzynką.',
            level: 'start',
            minutes: 13,
            objectives: [
                'Stosować konwencje nazewnictwa modeli, tabel i klas',
                'Używać generatorów Artisan z właściwymi flagami',
                'Diagnozować projekt przez <code>about</code>, <code>route:list</code> i <code>tinker</code>',
                'Wiedzieć, kiedy wygenerowany kod wymaga ręcznej korekty'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Konwencja zamiast konfiguracji',
                    html: '<p>Laravel czerpie nazwy z konwencji. Model <code>Post</code> w namespace <code>App\Models</code> odpowiada tabeli <code>posts</code>. Klucz główny to <code>id</code>, a znaczniki czasu <code>created_at</code> i <code>updated_at</code>. Jeśli trzymasz się tych zasad, nie musisz niczego konfigurować.</p>' +
                        '<p>Konwencje obejmują też relacje: metoda <code>comments()</code> w modelu <code>Post</code> wskazuje model <code>Comment</code> i domyślnie klucz obcy <code>post_id</code>. Metoda <code>author()</code> wymaga już jawnego wskazania klasy, bo „author” nie jest nazwą modelu. Framework nie zgaduje intencji — korzysta z nazw, które podałeś.</p>' +
                        '<p>Warto znać granice: konwencja jest domyślna, nie przymusowa. Starsza baza z tabelą <code>articles</code> może wymagać <code>protected $table = \'articles\'</code>. To normalne. Gorzej, gdy każdy model łamie konwencję bez powodu — wtedy zespół traci przewidywalność.</p>'
                },
                {
                    kind: 'table',
                    title: 'Najważniejsze konwencje',
                    head: ['Element', 'Konwencja', 'Przykład'],
                    rows: [
                        ['Model', 'Pojedyncza nazwa, StudlyCase', '<code>App\\Models\\Post</code>'],
                        ['Tabela', 'Mnoga, snake_case', '<code>posts</code>, <code>blog_posts</code>'],
                        ['Klucz główny', 'Kolumna <code>id</code>, auto-increment lub UUID', '<code>id</code>'],
                        ['Klucz obcy', 'Singular modelu + <code>_id</code>', '<code>post_id</code>'],
                        ['Kontroler', 'Rzeczownik + <code>Controller</code>', '<code>PostController</code>'],
                        ['FormRequest', 'Czasownik + model + <code>Request</code>', '<code>StorePostRequest</code>'],
                        ['Policy', 'Model + <code>Policy</code>', '<code>PostPolicy</code>'],
                        ['Job', 'Czasownik + rzeczownik', '<code>PublishPost</code>'],
                        ['Event', 'Rzeczownik w czasie przeszłym', '<code>PostPublished</code>'],
                        ['Widok', 'Kropki zamiast katalogów', '<code>posts.show</code> → <code>posts/show.blade.php</code>']
                    ],
                    note: 'Nazwy w liczbie mnogiej i czasy przeszłe nie są estetycznym kaprysem. Czytają je generatory, relacje, fabryki i polityki. Spójność zmniejsza liczbę jawnych konfiguracji.'
                },
                {
                    kind: 'code',
                    title: 'Jeden generator, kilka plików',
                    file: 'terminal',
                    lang: 'bash',
                    code: String.raw`php artisan make:model Post -mfc

# -m  migration
# -f  factory
# -c  controller
# -s  seeder
# -r  resource controller
# -R  requests (store/update)
# -p  policy`,
                    notes: [
                        { label: 'make:model Post', text: 'Tworzy <code>app/Models/Post.php</code>. Model dziedziczy po <code>Illuminate\\Database\\Eloquent\\Model</code>.' },
                        { label: '-m', text: 'Dodaje migrację z sygnaturą czasu. To ona tworzy tabelę — sam model nie zmienia schematu.' },
                        { label: '-f', text: 'Dodaje fabrykę do generowania danych testowych i seedowania.' },
                        { label: '-c', text: 'Dodaje kontroler. W połączeniu z <code>-r</code> otrzymasz metody resource.' },
                        { label: '-R', text: 'Generuje FormRequesty dla zapisu i aktualizacji. Wymaga wcześniejszego istnienia kontrolera lub modelu.' }
                    ],
                    note: 'Flagi można łączyć, ale nie generuj wszystkiego „na zapas”. Każdy pusty plik to dług techniczny i miejsce, w którym ktoś później dopisze logikę bez planu.'
                },
                {
                    kind: 'terminal',
                    title: 'Cztery komendy na start dnia',
                    entries: [
                        {
                            cmd: 'php artisan about',
                            out: 'Environment ...................................................... local\nDebug Mode ........................................................ ENABLED\nCache ............................................................. file\nSession ........................................................... database\nQueue ............................................................. database\nPHP ............................................................... 8.4.14\nLaravel ........................................................... 12.x'
                        },
                        {
                            cmd: 'php artisan route:list --except-vendor',
                            out: 'GET|HEAD  / ............................................................ \nGET|HEAD  up ........................................................... \nGET|HEAD  posts ....................... posts.index › PostController@index\nPOST      posts ....................... posts.store › PostController@store'
                        },
                        {
                            cmd: 'php artisan tinker',
                            out: 'Psy Shell v0.12.7 (PHP 8.4.14 — cli)\n> App\\Models\\User::count()\n= 3\n> User::first()->email\n= "demo@example.com"'
                        },
                        {
                            cmd: 'php artisan help make:controller',
                            out: 'Description:\n  Create a new controller class\n\nUsage:\n  make:controller [options] [--] <name>'
                        }
                    ],
                    note: '<code>about</code> pokazuje środowisko, <code>route:list</code> — realny kontrakt HTTP, <code>tinker</code> — szybkie sprawdzenie danych, a <code>help</code> — składnię bez szukania w dokumentacji.'
                },
                {
                    kind: 'cards',
                    title: 'Komendy, które warto znać wcześnie',
                    items: [
                        { title: 'route:list', icon: 'route', html: 'Filtruje trasy po nazwie, metodzie i middleware. Podstawa diagnostyki 404.' },
                        { title: 'migrate', icon: 'database', html: 'Wykonuje niezastosowane migracje. <code>migrate:status</code> pokazuje stan.' },
                        { title: 'db:show', icon: 'gauge', html: 'Podgląd bazy: tabele, rozmiary, połączenia. Wymaga skonfigurowanego połączenia.' },
                        { title: 'model:show', icon: 'layers', html: 'Atrybuty, relacje i casts modelu bez czytania kodu.' },
                        { title: 'config:show', icon: 'file', html: 'Wartość konfiguracji po uwzględnieniu <code>.env</code>.' },
                        { title: 'optimize', icon: 'zap', html: 'Cache konfiguracji, tras, widoków i zdarzeń. Na produkcji.' }
                    ]
                },
                {
                    kind: 'callout',
                    tone: 'tip',
                    title: 'Czytaj wygenerowany kod',
                    html: '<p>Po <code>make:model Post -mfc</code> otwórz wszystkie cztery pliki. Zobaczysz, co framework uważa za szkielet: pusty model, migrację z <code>id</code> i <code>timestamps</code>, kontroler z metodami resource i fabrykę z losowymi danymi. To najszybszy sposób nauki konwencji — generator pokazuje oczekiwany kształt, zanim dopiszesz logikę.</p>'
                },
                {
                    kind: 'checklist',
                    title: 'Zanim przejdziesz dalej',
                    items: [
                        'Wiem, dlaczego model <code>Post</code> domyślnie używa tabeli <code>posts</code>.',
                        'Umiem wygenerować model z migracją, fabryką i kontrolerem jedną komendą.',
                        'Potrafię sprawdzić realne trasy przez <code>route:list</code>.',
                        'Wiem, że <code>tinker</code> służy do eksperymentów, nie do logiki produkcyjnej.'
                    ]
                }
            ]
        }
    ]);
})(window.LARAVELQUEST);
