/* Moduł 12 — Jakość, testy i produkcja */
(function (LQ) {
    'use strict';

    LQ.addLessons([
        {
            id: 'm12-l1',
            module: 'm12',
            title: 'Testy feature i unit',
            summary: 'Siatka bezpieczeństwa, która pozwala refaktoryzować bez strachu.',
            lead: 'Test nie jest dowodem, że aplikacja jest bezbłędna. Jest dowodem, że konkretne zachowanie nadal działa. Dobry zestaw testów pozwala zmieniać kod szybciej, bo szybciej wykrywasz regresje.',
            level: 'prod',
            minutes: 15,
            objectives: [
                'Odróżnić test feature od testu jednostkowego',
                'Używać <code>RefreshDatabase</code> i fabryk',
                'Testować autoryzację i walidację przez HTTP',
                'Stosować fake\'i dla kolejek, maili i HTTP'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Testuj zachowanie, nie implementację',
                    html: '<p><strong>Test feature</strong> przechodzi przez HTTP: wysyła żądanie, sprawdza status, odpowiedź i stan bazy. To najbardziej realistyczny poziom dla kontrolerów, routingu, middleware i walidacji. <strong>Test unit</strong> sprawdza pojedynczą klasę bez HTTP i bazy — akcję, serwis, politykę. Jest szybszy i precyzyjniejszy.</p>' +
                        '<p><code>RefreshDatabase</code> odtwarza bazę przed każdym testem (lub transakcyjnie), więc testy nie zależą od kolejności. Fabryki tworzą potrzebne dane. <code>actingAs($user)</code> loguje użytkownika bez przechodzenia przez formularz. Dzięki temu test koncentruje się na sprawdzanym zachowaniu.</p>' +
                        '<p>Nie testuj każdego gettera i nie mockuj wszystkiego. Testuj reguły, które mogą się zepsuć: dostęp, walidację, obliczenia, efekty zapisu. Jeśli test jest trudny do napisania, często oznacza, że kod ma zbyt wiele zależności — to sygnał architektoniczny.</p>'
                },
                {
                    kind: 'code',
                    title: 'Test feature: tworzenie posta',
                    file: 'tests/Feature/PostTest.php',
                    lang: 'php',
                    code: String.raw`<?php

use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('pozwala zalogowanemu użytkownikowi utworzyć post', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post('/posts', [
        'title' => 'Pierwszy post',
        'body' => 'To jest treść testowego posta.',
    ]);

    $response->assertRedirect();

    $this->assertDatabaseHas('posts', [
        'user_id' => $user->id,
        'title' => 'Pierwszy post',
    ]);
});

it('odrzuca post bez tytułu', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post('/posts', [
        'body' => 'Treść bez tytułu',
    ]);

    $response->assertSessionHasErrors('title');
    $this->assertDatabaseCount('posts', 0);
});

it('nie pozwala edytować cudzego posta', function () {
    $owner = User::factory()->create();
    $other = User::factory()->create();
    $post = Post::factory()->for($owner)->create();

    $this->actingAs($other)
        ->patch("/posts/{$post->id}", ['title' => 'Hack'])
        ->assertForbidden();

    expect($post->fresh()->title)->not->toBe('Hack');
});`,
                    notes: [
                        { label: 'uses(RefreshDatabase::class)', text: 'Zapewnia czystą bazę dla każdego testu. W Pest to odpowiednik traitu PHPUnit.' },
                        { label: 'actingAs($user)', text: 'Loguje użytkownika na czas żądania. Nie testujesz formularza logowania przy każdym teście.' },
                        { label: 'assertRedirect()', text: 'Sprawdza, że operacja zakończyła się przekierowaniem. Możesz też sprawdzić konkretny adres.' },
                        { label: 'assertDatabaseHas', text: 'Weryfikuje stan bazy. Status 200 to za mało — liczy się efekt.' },
                        { label: 'assertSessionHasErrors', text: 'Sprawdza, że walidacja odrzuciła pole i przekazała błąd do sesji.' },
                        { label: 'assertForbidden()', text: 'Oczekuje 403. Dobry test autoryzacji powinien też sprawdzić, że dane się nie zmieniły.' }
                    ],
                    note: 'Test „nie pozwala edytować cudzego posta” jest ważniejszy niż dziesięć testów szczęśliwej ścieżki. Regresje bezpieczeństwa są kosztowne.'
                },
                {
                    kind: 'code',
                    title: 'Test jednostkowy akcji',
                    file: 'tests/Unit/CreateOrderTest.php',
                    lang: 'php',
                    code: String.raw`<?php

use App\Actions\CreateOrder;
use App\Data\CreateOrderData;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('tworzy zamówienie i zmniejsza stan magazynu', function () {
    $user = User::factory()->create();
    $product = Product::factory()->create([
        'price' => 1000,
        'stock' => 5,
    ]);

    $order = app(CreateOrder::class)->handle(new CreateOrderData(
        userId: $user->id,
        items: [
            ['product_id' => $product->id, 'quantity' => 2],
        ],
    ));

    expect($order->total)->toBe(2000)
        ->and($product->fresh()->stock)->toBe(3);
});`,
                    notes: [
                        { label: 'app(CreateOrder::class)', text: 'Rozwiązuje akcję z kontenera, więc testuje też jej zależności. Nie tworzysz obiektu ręcznie z <code>new</code>.' },
                        { label: 'CreateOrderData', text: 'DTO izoluje wejście od HTTP. Test nie potrzebuje requestu ani trasy.' },
                        { label: 'expect(...)->and(...)', text: 'Pest pozwala łączyć asercje. Sprawdzasz zarówno wynik, jak i skutek w bazie.' }
                    ],
                    note: 'Test akcji nadal używa bazy, jeśli operacja jej dotyczy. To nie jest „czysty unit”, ale jest szybszy i bardziej precyzyjny niż test przez HTTP.'
                },
                {
                    kind: 'table',
                    title: 'Fake\'i w testach',
                    head: ['Fake', 'Co blokuje', 'Kiedy używać'],
                    rows: [
                        ['<code>Queue::fake()</code>', 'Wysyłanie jobów', 'Sprawdzenie, że job został dispatchowany.'],
                        ['<code>Mail::fake()</code>', 'Wysyłkę maili', 'Asercja na klasę i odbiorcę.'],
                        ['<code>Event::fake()</code>', 'Listenery', 'Test samego faktu, nie reakcji.'],
                        ['<code>Http::fake()</code>', 'Zewnętrzne HTTP', 'Test integracji bez sieci.'],
                        ['<code>Storage::fake()</code>', 'Zapis plików', 'Test uploadów bez śmieci na dysku.'],
                        ['<code>Notification::fake()</code>', 'Powiadomienia', 'Sprawdzenie kanału i odbiorcy.'],
                        ['<code>Bus::fake()</code>', 'Batch i chain', 'Asercja orkiestracji.'],
                        ['<code>Time</code> / <code>travelTo</code>', 'Czas', 'Testy dat i wygasania.']
                    ],
                    note: 'Fake nie testuje prawdziwej integracji. To test Twojego kodu i kontraktu. Osobno, rzadko, testuj prawdziwe połączenie w stagingu.'
                },
                {
                    kind: 'callout',
                    tone: 'why',
                    title: 'Testy są dokumentacją',
                    html: '<p>Dobrze nazwany test opisuje regułę biznesową: „nie pozwala edytować cudzego posta”, „odrzuca post bez tytułu”. Nowy członek zespołu czyta testy szybciej niż kontrolery. Test, który trzeba co chwilę poprawiać przy refaktorze, testuje implementację, nie zachowanie. To sygnał, by zmienić poziom abstrakcji.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Feature testuje przez HTTP, unit — pojedynczą klasę.',
                        '<code>RefreshDatabase</code> i fabryki dają izolację.',
                        'Testuj autoryzację i walidację, nie tylko happy path.',
                        'Fake\'i izolują testy od kolejek, maili i sieci.'
                    ]
                }
            ]
        },
        {
            id: 'm12-l2',
            module: 'm12',
            title: 'Debugowanie i narzędzia jakości',
            summary: 'Od pierwszego błędu do statycznej analizy i czystego kodu.',
            lead: 'Debugowanie to nie wstawianie <code>dd()</code> w losowych miejscach. To umiejętność zawężania problemu: logi, żądania, zapytania, wyjątki. Do tego narzędzia, które wyłapują błędy przed wdrożeniem.',
            level: 'prod',
            minutes: 14,
            objectives: [
                'Używać logów, Debugbara i Telescope lokalnie',
                'Konfigurować własne raportowanie wyjątków',
                'Utrzymywać styl i typy przez Pint i PHPStan',
                'Nie debugować na produkcji bez zabezpieczeń'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Zawężaj, nie zgaduj',
                    html: '<p>Masz błąd 500. Pierwszy krok to log: <code>storage/logs/laravel.log</code> lub kanał skonfigurowany w <code>config/logging.php</code>. Stack trace wskaże plik i linię. Jeśli błąd dotyczy zapytań, Debugbar lub Telescope pokażą SQL i czas. Jeśli dotyczy żądania, <code>dumpServer</code> lub Ray pozwolą zobaczyć zmienne bez przerywania odpowiedzi.</p>' +
                        '<p>Na produkcji nie włączaj Debugbara ani Telescope bez ograniczeń. Mogą ujawniać dane i zwiększać koszty. Używaj logów, metryk i monitoringu. Wyjątki powinny być raportowane do Sentry, Flare lub innego systemu, z kontekstem żądania i użytkownika, ale bez sekretów.</p>' +
                        '<p><strong>Pint</strong> formatuje kod według standardu, <strong>PHPStan/Larastan</strong> wykrywa błędy typów i nieistniejące metody, a <strong>Rector</strong> pomaga w migracjach. Te narzędzia nie zastępują testów, ale wyłapują całą klasę błędów przed uruchomieniem aplikacji.</p>'
                },
                {
                    kind: 'code',
                    title: 'Własna obsługa wyjątków',
                    file: 'bootstrap/app.php',
                    lang: 'php',
                    code: String.raw`->withExceptions(function (Exceptions $exceptions) {
    $exceptions->report(function (\App\Exceptions\PaymentFailed $e) {
        \Illuminate\Support\Facades\Log::error('Płatność nie powiodła się', [
            'order_id' => $e->orderId,
            'code' => $e->getCode(),
        ]);
    });

    $exceptions->render(function (\App\Exceptions\PaymentFailed $e, $request) {
        if ($request->expectsJson()) {
            return response()->json([
                'message' => 'Nie udało się przetworzyć płatności.',
            ], 402);
        }

        return back()->withErrors([
            'payment' => 'Spróbuj ponownie lub wybierz inną metodę płatności.',
        ]);
    });
})`,
                    notes: [
                        { label: 'report', text: 'Rejestruje wyjątek w logach lub zewnętrznym systemie. Nie zwraca odpowiedzi, więc nie ujawnia szczegółów klientowi.' },
                        { label: 'render', text: 'Decyduje, jak wyjątek wygląda dla klienta. JSON dla API, komunikat w formularzu dla web.' },
                        { label: 'expectsJson', text: 'Rozpoznaje kontekst żądania. Dzięki temu ten sam wyjątek ma dwie reprezentacje.' },
                        { label: '402', text: 'Kod płatności wymaganej. Wybierz kod zgodny z semantyką błędu.' }
                    ],
                    note: 'Nie loguj całego obiektu wyjątku z danymi karty. Loguj identyfikator zamówienia i kod błędu. Dane wrażliwe nigdy nie powinny trafić do logów.'
                },
                {
                    kind: 'terminal',
                    title: 'Narzędzia jakości',
                    entries: [
                        {
                            cmd: './vendor/bin/pint --test',
                            out: 'FAIL  app/Http/Controllers/PostController.php\n  +3 style issues'
                        },
                        {
                            cmd: './vendor/bin/phpstan analyse --memory-limit=1G',
                            out: 'Note: Using configuration file phpstan.neon.\n 0 errors'
                        },
                        {
                            cmd: 'php artisan telescope:install',
                            out: 'Telescope scaffolding installed successfully.\nTelescope assets published successfully.'
                        },
                        {
                            cmd: 'php artisan test --parallel',
                            out: '   PASS  Tests\\Feature\\PostTest\n  ✓ it creates a post\n\n  Tests:  42 passed\n  Time:   1.82s'
                        }
                    ],
                    note: 'Uruchamiaj Pint i PHPStan w CI. Lokalnie możesz użyć hooka pre-commit, ale CI jest ostatnią linią obrony.'
                },
                {
                    kind: 'table',
                    title: 'Narzędzia i ich rola',
                    head: ['Narzędzie', 'Wykrywa', 'Produkcja?'],
                    rows: [
                        ['Laravel Debugbar', 'Zapytania, czas, widoki', 'Nie.'],
                        ['Telescope', 'Żądania, joby, wyjątki', 'Tylko w stagingu lub z ograniczeniami.'],
                        ['Pulse', 'Metryki aplikacji', 'Tak, lekki monitoring.'],
                        ['Horizon', 'Kolejki Redis', 'Tak, jeśli używasz Redisa.'],
                        ['Pint', 'Styl kodu', 'CI / lokalnie.'],
                        ['PHPStan / Larastan', 'Typy i błędy statyczne', 'CI.'],
                        ['Rector', 'Migracje i refaktoryzacje', 'Lokalnie / CI.'],
                        ['Sentry / Flare', 'Wyjątki w produkcji', 'Tak.'],
                        ['Ray', 'Debugowanie bez przerywania', 'Lokalnie.']
                    ],
                    note: 'Telescope w produkcji może zapisywać dane osobowe i obciążać bazę. Jeśli musisz go użyć, ogranicz dostęp i czas retencji.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'dd() na produkcji to incydent',
                    html: '<p>Pozostawione <code>dd()</code>, <code>dump()</code> lub <code>var_dump()</code> może ujawnić dane i zepsuć odpowiedź. Podobnie <code>APP_DEBUG=true</code> pokazuje stack trace z konfiguracją. Przed wdrożeniem sprawdź diff i uruchom testy. Debugowanie w produkcji powinno opierać się na logach i monitoringu, nie na wstrzykiwaniu kodu.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Zaczynaj od logów i stack trace.',
                        'Debugbar i Telescope są do lokalnego rozwoju.',
                        'Pint i PHPStan wyłapują błędy przed testami.',
                        'W produkcji raportuj wyjątki, nie pokazuj ich klientowi.'
                    ]
                }
            ]
        },
        {
            id: 'm12-l3',
            module: 'm12',
            title: 'Wdrożenie na produkcję',
            summary: 'Powtarzalny deploy, cache, migracje i bezpieczne restarty.',
            lead: 'Wdrożenie to nie „git pull i działa”. To sekwencja, w której kolejność ma znaczenie: zależności, build, konfiguracja, migracje, cache, restarty workerów. Każdy krok można zautomatyzować.',
            level: 'prod',
            minutes: 15,
            objectives: [
                'Zbudować poprawną sekwencję wdrożenia',
                'Skonfigurować cache produkcyjny i uprawnienia',
                'Bezpiecznie uruchomić migracje',
                'Zrestartować workery i zweryfikować aplikację'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Kolejność jest częścią deployu',
                    html: '<p>Na produkcji nie instalujesz pakietów dev, nie budujesz assetów na serwerze bez potrzeby i nie uruchamiasz migracji bez kopii zapasowej. Typowa sekwencja: pobierz kod, zainstaluj zależności produkcyjne, zbuduj frontend, ustaw środowisko, wygeneruj klucz (jeśli brak), uruchom migracje, zoptymalizuj cache, zrestartuj workery, sprawdź zdrowie.</p>' +
                        '<p><code>composer install --no-dev --optimize-autoloader</code> instaluje tylko zależności produkcyjne i generuje zoptymalizowany autoloader. <code>npm ci && npm run build</code> buduje assety z lockfile. <code>php artisan migrate --force</code> uruchamia migracje bez pytania o potwierdzenie — tylko w kontrolowanym pipeline.</p>' +
                        '<p>Cache produkcyjny (<code>config:cache</code>, <code>route:cache</code>, <code>view:cache</code>, <code>event:cache</code>) przyspiesza start, ale trzeba go odświeżyć po każdej zmianie konfiguracji lub tras. <code>php artisan optimize</code> robi kilka z tych rzeczy naraz. Workery kolejek trzeba zrestartować, bo trzymają stary kod w pamięci.</p>'
                },
                {
                    kind: 'code',
                    title: 'Sekwencja wdrożenia',
                    file: 'deploy.sh (skrót)',
                    lang: 'bash',
                    code: String.raw`set -e

composer install --no-dev --optimize-autoloader
npm ci
npm run build

php artisan down --retry=60 || true

php artisan migrate --force

php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan event:cache

php artisan queue:restart
php artisan up

php artisan about`,
                    notes: [
                        { label: 'set -e', text: 'Zatrzymuje skrypt przy pierwszym błędzie. Nie chcesz kontynuować deployu po nieudanej instalacji.' },
                        { label: '--no-dev', text: 'Nie instaluje PHPUnit, Debugbara i innych zależności deweloperskich. Mniejszy obraz i mniejsza powierzchnia ataku.' },
                        { label: 'npm ci', text: 'Instaluje dokładnie wersje z lockfile. Szybsze i deterministyczne w porównaniu do <code>npm install</code>.' },
                        { label: 'artisan down', text: 'Tryb serwisowy. Krótki, kontrolowany przestój jest lepszy niż migracja w trakcie ruchu.' },
                        { label: 'migrate --force', text: 'Wykonuje migracje bez interakcji. Tylko po backupie i testach na stagingu.' },
                        { label: 'queue:restart', text: 'Sygnuje workerom restart po zakończeniu bieżącego joba. Bez tego pracują na starym kodzie.' }
                    ],
                    note: 'Przy zerowym przestoju użyj narzędzi do blue-green lub rolling deploy. Sekwencja nadal obowiązuje, ale wdrażasz na nowe instancje.'
                },
                {
                    kind: 'table',
                    title: 'Komendy produkcyjne',
                    head: ['Komenda', 'Efekt', 'Kiedy'],
                    rows: [
                        ['<code>composer install --no-dev</code>', 'Zależności produkcyjne', 'Każdy deploy.'],
                        ['<code>npm ci && npm run build</code>', 'Assety z manifestem', 'Każdy deploy frontendu.'],
                        ['<code>migrate --force</code>', 'Migracje bez pytania', 'Po backupie.'],
                        ['<code>config:cache</code>', 'Kompiluje konfigurację', 'Po zmianie env/config.'],
                        ['<code>route:cache</code>', 'Kompiluje trasy', 'Po zmianie tras; bez domknięć.'],
                        ['<code>view:cache</code>', 'Kompiluje widoki', 'Po zmianie Blade.'],
                        ['<code>event:cache</code>', 'Odkrywa listenery', 'Po zmianie zdarzeń.'],
                        ['<code>queue:restart</code>', 'Restart workerów', 'Po każdym deployu.'],
                        ['<code>storage:link</code>', 'Link publiczny do storage', 'Raz, przy konfiguracji.'],
                        ['<code>optimize:clear</code>', 'Czyści cache', 'Diagnostyka, nie rutynowy deploy.']
                    ],
                    note: 'Nie uruchamiaj <code>optimize:clear</code> na produkcji „na wszelki wypadek”. Usuwa cache i zwiększa obciążenie. Po deployu buduj cache, nie czyść.'
                },
                {
                    kind: 'code',
                    title: 'Uprawnienia i docroot',
                    file: 'serwer WWW',
                    lang: 'bash',
                    code: String.raw`# Docroot wskazuje public/, nie katalog projektu
/var/www/app/public

# Właściciel kodu i storage
chown -R deploy:www-data /var/www/app
chown -R www-data:www-data /var/www/app/storage /var/www/app/bootstrap/cache
chmod -R 775 /var/www/app/storage /var/www/app/bootstrap/cache

# HTTPS wymuszony na poziomie serwera
# OPcache włączony, APP_DEBUG=false`,
                    notes: [
                        { label: 'Docroot public/', text: 'Serwer nie może udostępniać <code>.env</code>, <code>vendor</code> ani kodu źródłowego. To najczęstszy błąd konfiguracji.' },
                        { label: 'storage', text: 'Katalog storage musi być zapisywalny przez proces PHP. Logi, cache i sesje tego wymagają.' },
                        { label: 'bootstrap/cache', text: 'Cache konfiguracji i tras również wymaga zapisu. Po deployu sprawdź uprawnienia.' },
                        { label: 'HTTPS', text: 'Ciasteczka secure, HSTS i bezpieczne sesje wymagają HTTPS. Nie konfiguruj tego „później”.' },
                        { label: 'OPcache', text: 'Włączony OPcache znacząco przyspiesza PHP. Upewnij się, że unieważnia pliki po deployu.' }
                    ],
                    note: 'Nie ustawiaj <code>chmod -R 777</code>. To szeroko otwarte uprawnienia. Przyznaj zapis tylko tam, gdzie naprawdę jest potrzebny.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Migracje w trakcie ruchu',
                    html: '<p>Migracja, która blokuje tabelę na minutę, może wywołać lawinę timeoutów. Na dużych tabelach unikaj dodawania NOT NULL bez wartości domyślnej, długichALTER-ów i przebudowy indeksów w godzinach szczytu. Używaj migracji rozłożonych na etapy: dodaj kolumnę nullable, backfill partiami, potem dodaj constraint. Planuj to jak zmianę API, nie jak skrypt lokalny.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Deploy to powtarzalna sekwencja, nie ręczne kliknięcie.',
                        'Instaluj zależności produkcyjne i buduj assety w pipeline.',
                        'Cache buduj po deployu, nie czyść na wszelki wypadek.',
                        'Restart workerów jest częścią wdrożenia.'
                    ]
                }
            ]
        },
        {
            id: 'm12-l4',
            module: 'm12',
            title: 'Monitoring, skalowanie i utrzymanie',
            summary: 'Co mierzyć po wdrożeniu i kiedy naprawdę trzeba skalować.',
            lead: 'Produkcja nie kończy się na deployu. Trzeba wiedzieć, czy aplikacja działa, gdzie traci czas i co się stanie, gdy baza lub kolejka przestanie odpowiadać. Monitoring to nie luksus, to część produktu.',
            level: 'prod',
            minutes: 14,
            objectives: [
                'Dobierać metryki do monitorowania',
                'Bezpiecznie używać Telescope, Pulse i Horizon',
                'Rozumieć podstawy skalowania bazy i aplikacji',
                'Planować backup, aktualizacje i utrzymanie'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Mierz to, co ważne',
                    html: '<p>Monitoring powinien odpowiadać na pytania: czy aplikacja odpowiada, czy błędy rosną, czy kolejka się nie zapycha, czy baza nie jest przeciążona, czy backup działa. Samo „serwer żyje” nie wystarcza. Potrzebne są metryki biznesowe i techniczne: czas odpowiedzi, odsetek 5xx, liczba jobów, czas oczekiwania w kolejce, użycie połączeń do bazy.</p>' +
                        '<p><strong>Pulse</strong> zbiera lekkie metryki Laravela: wolne żądania, wolne joby, użycie cache, błędy. <strong>Horizon</strong> monitoruje kolejki Redis. <strong>Sentry</strong> lub Flare — wyjątki. Zewnętrzny monitoring (UptimeRobot, Better Stack, CloudWatch) sprawdza dostępność z zewnątrz. Każde narzędzie ma inne zadanie; nie próbuj zastąpić wszystkich jednym.</p>' +
                        '<p><strong>Skalowanie</strong> zaczynaj od wąskiego gardła. Jeśli baza jest przeciążona, dodanie serwerów aplikacji nic nie da. Jeśli kolejka rośnie, dodaj workery. Jeśli żądania są wolne z powodu zewnętrznego API, dodaj cache i timeouty. Dopiero potem rozważ repliki bazy, Octane, CDN czy sharding.</p>'
                },
                {
                    kind: 'cards',
                    title: 'Co monitorować',
                    items: [
                        { title: 'Dostępność', icon: 'activity', html: 'Health check <code>/up</code>, zewnętrzny uptime, czas odpowiedzi.' },
                        { title: 'Błędy', icon: 'alert', html: 'Odsetek 5xx, wyjątki, alerty na wzrost.' },
                        { title: 'Baza', icon: 'database', html: 'Wolne zapytania, połączenia, replikacja, rozmiar.' },
                        { title: 'Kolejki', icon: 'zap', html: 'Długość, czas oczekiwania, failed jobs.' },
                        { title: 'Cache', icon: 'gauge', html: 'Hit rate, rozmiar, eviction.' },
                        { title: 'Bezpieczeństwo', icon: 'shield', html: 'Aktualizacje, certyfikaty, nieudane logowania.' }
                    ]
                },
                {
                    kind: 'code',
                    title: 'Health check i monitor kolejki',
                    file: 'routes/web.php / terminal',
                    lang: 'php',
                    code: String.raw`// Laravel 11/12 rejestruje /up domyślnie w bootstrap/app.php.
// Możesz rozszerzyć health check o bazę i cache:

Route::get('/health', function () {
    \Illuminate\Support\Facades\DB::select('select 1');
    \Illuminate\Support\Facades\Cache::put('health', 'ok', 10);

    return response()->json(['status' => 'ok']);
});`,
                    notes: [
                        { label: '/up', text: 'Domyślny endpoint zdrowia. Zwraca 200, jeśli aplikacja startuje. Nie sprawdza bazy ani kolejek.' },
                        { label: 'DB::select', text: 'Proste zapytanie weryfikuje połączenie z bazą. Nie używaj ciężkich zapytań w health checku.' },
                        { label: 'Cache::put', text: 'Sprawdza zapis do cache. Jeśli cache jest krytyczny, to ważna część zdrowia.' },
                        { label: 'JSON', text: 'Load balancer i monitoring oczekują kodu 200 i prostego body. Nie renderuj widoku.' }
                    ],
                    note: 'Health check nie powinien wymagać logowania ani ujawniać szczegółów infrastruktury. Publiczny endpoint ma zwracać minimum informacji.'
                },
                {
                    kind: 'terminal',
                    title: 'Monitorowanie kolejki bez Horizon',
                    entries: [
                        {
                            cmd: 'php artisan queue:monitor default,reports --max=100',
                            out: 'No failed jobs. Queue size: default=12, reports=3'
                        },
                        {
                            cmd: 'php artisan horizon:status',
                            out: 'Horizon is running.'
                        },
                        {
                            cmd: 'php artisan schedule:list',
                            out: '0 7 * * *  App\\Jobs\\SendDailyDigest ................ Next Due: 18 hours from now'
                        }
                    ],
                    note: '<code>queue:monitor</code> można uruchomić w schedulerze i wysłać alert, gdy kolejka przekroczy limit. To prosty monitoring bez dodatkowej infrastruktury.'
                },
                {
                    kind: 'table',
                    title: 'Kiedy co skalować',
                    head: ['Objaw', 'Wąskie gardło', 'Pierwszy krok'],
                    rows: [
                        ['Wysokie CPU aplikacji', 'PHP / żądania', 'Więcej instancji, OPcache, Octane.'],
                        ['Wolne zapytania', 'Baza', 'Indeksy, eager loading, cache.'],
                        ['Długie kolejki', 'Workery', 'Więcej workerów, priorytety, Horizon.'],
                        ['Dużo odczytów', 'Baza', 'Repliki odczytu, cache, CDN.'],
                        ['Duże pliki', 'Storage / transfer', 'S3, CDN, signed URLs.'],
                        ['Zbyt wiele połączeń', 'Baza', 'Pooling, PgBouncer, krótsze transakcje.'],
                        ['Powolne API zewnętrzne', 'Integracja', 'Timeout, cache, kolejka, circuit breaker.']
                    ],
                    note: 'Skalowanie bez pomiaru to zgadywanie. Najpierw profil, potem zmiana. Często jedno brakujące ogniwo indeksu rozwiązuje problem taniej niż nowy serwer.'
                },
                {
                    kind: 'callout',
                    tone: 'why',
                    title: 'Backup bez testu przywracania nie istnieje',
                    html: '<p>Kopia zapasowa, której nigdy nie próbowałeś odtworzyć, jest tylko plikiem. Ustal harmonogram, retencję i regularnie testuj odtworzenie na osobnym środowisku. Dla bazy rób kopie logiczne i snapshoty, dla plików — wersjonowanie lub replikację. Backup powinien być poza serwerem aplikacji. To jedna z niewielu rzeczy, których nie da się „dodać później”.</p>'
                },
                {
                    kind: 'checklist',
                    title: 'Lista kontrolna utrzymania',
                    items: [
                        'Mam zewnętrzny uptime i alerty na 5xx.',
                        'Kolejka ma monitor długości i failed jobs.',
                        'Backup jest automatyczny i testowany.',
                        'Aktualizacje bezpieczeństwa są planowane.',
                        'Wiem, które zapytania i endpointy są najwolniejsze.',
                        'Mam plan skalowania oparty na metrykach, nie na przeczuciu.'
                    ]
                }
            ]
        }
    ]);
})(window.LARAVELQUEST);
