/* Moduł 10 — API i integracje */
(function (LQ) {
    'use strict';

    LQ.addLessons([
        {
            id: 'm10-l1',
            module: 'm10',
            title: 'API routes i Sanctum',
            summary: 'Bezstanowy kontrakt, tokeny i granica między SPA a API.',
            lead: 'API ma innych klientów i inne wymagania niż aplikacja HTML. Nie ma sesji formularza, CSRF ani widoków. Jest kontrakt, token i stabilny format błędów.',
            level: 'advanced',
            minutes: 14,
            objectives: [
                'Włączyć routing API w Laravelu 11/12',
                'Wydawać i unieważniać tokeny Sanctum',
                'Chronić trasy przez <code>auth:sanctum</code>',
                'Odróżnić token API od cookie SPA'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'API nie jest webem bez widoków',
                    html: '<p>W Laravelu 11/12 plik <code>routes/api.php</code> nie istnieje domyślnie. Dodaje go <code>php artisan install:api</code>, który instaluje Sanctum i rejestruje routing API. Trasy w tym pliku dostają prefiks <code>/api</code> i grupę middleware <code>api</code> — bez sesji i bez CSRF.</p>' +
                        '<p>Sanctum obsługuje dwa scenariusze. Dla aplikacji mobilnych i integracji wydajesz <strong>token</strong>, który klient wysyła w nagłówku <code>Authorization: Bearer ...</code>. Dla własnego SPA możesz użyć uwierzytelniania przez ciasteczko, jeśli domena jest ta sama lub skonfigurowana w Sanctum. Nie mieszaj obu mechanizmów w jednym endpoincie bez jasnej decyzji.</p>' +
                        '<p>Tokeny mają uprawnienia (<code>abilities</code>). Możesz wydać token tylko do odczytu i sprawdzać go przez <code>tokenCan()</code>. To nie zastępuje polityk, ale ogranicza skutki wycieku. Token powinien mieć nazwę, dzięki której można go rozpoznać i unieważnić.</p>'
                },
                {
                    kind: 'code',
                    title: 'Wydanie tokenu i trasa chroniona',
                    file: 'routes/api.php',
                    lang: 'php',
                    code: String.raw`<?php

use App\Http\Controllers\Api\PostController;
use App\Http\Controllers\Api\TokenController;
use Illuminate\Support\Facades\Route;

Route::post('/tokens', [TokenController::class, 'store']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', fn (Request $request) => $request->user());

    Route::apiResource('posts', PostController::class)
        ->only(['index', 'show']);

    Route::apiResource('posts', PostController::class)
        ->except(['index', 'show'])
        ->middleware('ability:posts:write');
});`,
                    notes: [
                        { label: 'install:api', text: 'Komenda dodaje Sanctum, plik <code>routes/api.php</code> i konfigurację. Nie musisz ręcznie tworzyć routingu.' },
                        { label: 'auth:sanctum', text: 'Guard sprawdza token lub cookie SPA. Bez ważnego tokenu żądanie kończy się 401.' },
                        { label: 'ability:posts:write', text: 'Wymaga tokenu z odpowiednim uprawnieniem. Nie każdy token powinien móc tworzyć i usuwać dane.' },
                        { label: 'apiResource', text: 'Generuje trasy API bez formularzy create/edit. Publiczne odczyty i zapisy są rozdzielone.' }
                    ],
                    note: 'Dla API nie używaj middleware <code>web</code> ani CSRF. Token Bearer jest przesyłany jawnie w nagłówku, a przeglądarka nie dołącza go automatycznie.'
                },
                {
                    kind: 'code',
                    title: 'Kontroler tokenów',
                    file: 'app/Http/Controllers/Api/TokenController.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class TokenController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
            'device_name' => ['required', 'string', 'max:100'],
        ]);

        $user = User::where('email', $data['email'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Nieprawidłowe dane logowania.'],
            ]);
        }

        $token = $user->createToken(
            $data['device_name'],
            ['posts:read', 'posts:write'],
        );

        return response()->json([
            'token' => $token->plainTextToken,
            'type' => 'Bearer',
        ], 201);
    }
}`,
                    notes: [
                        { label: 'Hash::check', text: 'Porównuje hasło z hashem. Nie porównuj stringów bezpośrednio i nie loguj hasła.' },
                        { label: 'createToken', text: 'Tworzy token powiązany z urządzeniem i uprawnieniami. Zwraca obiekt z <code>plainTextToken</code>.' },
                        { label: 'plainTextToken', text: 'Wartość widoczna tylko teraz. W bazie przechowywany jest hash, więc nie da się jej odzyskać później.' },
                        { label: '201 Created', text: 'Poprawny status po utworzeniu zasobu. W nagłówku możesz też zwrócić informację o typie tokenu.' },
                        { label: 'Brak ujawniania konta', text: 'Komunikat jest ogólny. Nie zdradzaj, czy e-mail istnieje.' }
                    ],
                    note: 'Do wydawania tokenów dodaj rate limiting. Bez tego endpoint logowania staje się miejscem brute force. Rozważ też wymóg HTTPS i krótszy czas życia tokenu.'
                },
                {
                    kind: 'table',
                    title: 'Sanctum czy Passport?',
                    head: ['Kryterium', 'Sanctum', 'Passport'],
                    rows: [
                        ['Tokeny API', 'Tak, proste', 'Tak, OAuth2'],
                        ['SPA first-party', 'Tak', 'Możliwe, ale cięższe'],
                        ['OAuth2 /Granty', 'Nie', 'Tak'],
                        ['Złożoność', 'Niska', 'Wyższa'],
                        ['Zastosowanie', 'Większość aplikacji', 'Integracje wymagające OAuth2']
                    ],
                    note: 'Nie wybieraj Passporta „bo brzmi poważniej”. Jeśli nie potrzebujesz OAuth2, Sanctum jest prostsze i wystarczające.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Token to hasło',
                    html: '<p>Token Bearer daje dostęp do konta. Nie umieszczaj go w URL, logach ani w kodzie frontendu. Przechowuj go w bezpiecznym miejscu (keychain, pamięć aplikacji, httpOnly cookie dla SPA) i zawsze używaj HTTPS. Jeśli token wyciekł, unieważnij go: <code>$user->tokens()->where(\'id\', $id)->delete()</code>.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'API w Laravelu 11/12 dodaje <code>install:api</code>.',
                        'Sanctum obsługuje tokeny i SPA.',
                        'Uprawnienia tokenu ograniczają zakres.',
                        'Token jest sekretem — nigdy w URL ani logach.'
                    ]
                }
            ]
        },
        {
            id: 'm10-l2',
            module: 'm10',
            title: 'API Resources i kształt odpowiedzi',
            summary: 'Stabilny kontrakt ważniejszy niż wygoda serializacji modelu.',
            lead: 'Zwracanie modelu bezpośrednio z kontrolera jest szybkie, ale wiąże API z wewnętrznym schematem bazy. API Resource pozwala jawnie zdecydować, co i kiedy trafia do klienta.',
            level: 'advanced',
            minutes: 13,
            objectives: [
                'Zbudować Resource i kolekcję',
                'Warunkowo dołączać relacje przez <code>whenLoaded</code>',
                'Projektować paginację i format błędów',
                'Unikać wycieku pól i N+1 w API'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Kontrakt, nie serializacja',
                    html: '<p>Model Eloquent może mieć dziesiątki kolumn, w tym wewnętrzne znaczniki i dane wrażliwe. Jeśli zwrócisz go bezpośrednio, każde dodanie kolumny zmienia API. Resource to warstwa mapowania: jawnie wybierasz pola, zmieniasz nazwy i formatujesz wartości. Dzięki temu refaktor bazy nie musi łamać klientów.</p>' +
                        '<p><code>JsonResource</code> opakowuje pojedynczy model, a <code>ResourceCollection</code> — kolekcję. Metoda <code>toArray()</code> zwraca tablicę. Relacje dołączaj warunkowo przez <code>whenLoaded()</code>, aby uniknąć N+1 i niepotrzebnych danych. <code>when()</code> pozwala ukryć pole zależnie od uprawnień lub kontekstu.</p>' +
                        '<p>Paginacja powinna mieć spójny format: dane, metadane, linki. Laravel robi to domyślnie, ale możesz dostosować. Dla dużych zbiorów rozważ <code>cursorPaginate()</code> — nie ma problemu offsetu, ale nie pozwala skakać do dowolnej strony. Wybór zależy od interfejsu klienta.</p>'
                },
                {
                    kind: 'code',
                    title: 'Resource z warunkową relacją',
                    file: 'app/Http/Resources/PostResource.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PostResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'excerpt' => $this->excerpt,
            'status' => $this->status->value,
            'published_at' => $this->published_at?->toIso8601String(),
            'author' => new UserResource($this->whenLoaded('author')),
            'tags' => TagResource::collection($this->whenLoaded('tags')),
            'comments_count' => $this->whenCounted('comments'),
            'links' => [
                'self' => route('api.posts.show', $this),
            ],
        ];
    }
}`,
                    notes: [
                        { label: 'toArray()', text: 'Jawne mapowanie pól. Kolumna dodana do bazy nie pojawi się w API, dopóki jej tu nie dodasz.' },
                        { label: 'status->value', text: 'Enum jest serializowany do wartości string. Nie wysyłaj całego obiektu enuma.' },
                        { label: 'whenLoaded(\'author\')', text: 'Dołącza autora tylko wtedy, gdy relacja została załadowana. Jeśli kontroler nie użył <code>with</code>, pole zniknie, zamiast wywołać N+1.' },
                        { label: 'whenCounted(\'comments\')', text: 'Dodaje licznik tylko wtedy, gdy użyto <code>withCount</code>. Unika niepotrzebnego zapytania.' },
                        { label: 'links.self', text: 'Stabilny link do zasobu. Klient nie musi sklejać URL-i.' }
                    ],
                    note: 'Nie używaj <code>$this->all()</code> w Resource. To zaprzeczenie idei jawnego kontraktu. Wypisz pola, które naprawdę są publiczne.'
                },
                {
                    kind: 'code',
                    title: 'Kontroler API z paginacją',
                    file: 'app/Http/Controllers/Api/PostController.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PostResource;
use App\Models\Post;
use Illuminate\Http\Request;

class PostController extends Controller
{
    public function index(Request $request)
    {
        $posts = Post::query()
            ->published()
            ->with(['author:id,name', 'tags:id,name,slug'])
            ->withCount('comments')
            ->latest('published_at')
            ->cursorPaginate(20);

        return PostResource::collection($posts);
    }

    public function show(Post $post)
    {
        abort_unless($post->status === 'published', 404);

        $post->loadMissing(['author', 'tags', 'comments.user']);

        return new PostResource($post);
    }
}`,
                    notes: [
                        { label: 'PostResource::collection', text: 'Opakowuje kolekcję i automatycznie dodaje metadane paginacji. Każdy element przechodzi przez Resource.' },
                        { label: 'cursorPaginate(20)', text: 'Paginacja kursorowa. Wydajna przy dużych zbiorach, ale klient nie może przeskoczyć do strony 5.' },
                        { label: 'with([...])', text: 'Eager loading dla relacji użytych w Resource. Bez tego <code>whenLoaded</code> pominie dane.' },
                        { label: 'abort_unless(..., 404)', text: 'Szkic nie powinien być widoczny publicznie. 404 nie ujawnia, czy post istnieje.' },
                        { label: 'loadMissing', text: 'Doładowuje relacje przed serializacją. Działa też wtedy, gdy część została już załadowana.' }
                    ],
                    note: 'W API nie zwracaj widoków ani przekierowań. Odpowiedzią powinien być JSON z właściwym kodem statusu, także w przypadku błędów.'
                },
                {
                    kind: 'table',
                    title: 'Paginacja i odpowiedzi',
                    head: ['Element', 'Zwykła paginacja', 'Kursorowa'],
                    rows: [
                        ['Metoda', '<code>paginate()</code>', '<code>cursorPaginate()</code>'],
                        ['Skakanie do strony', 'Tak', 'Nie'],
                        ['Wydajność przy dużym offset', 'Gorsza', 'Lepsza'],
                        ['Metadane', 'total, current_page, last_page', 'next_cursor, prev_cursor'],
                        ['Zastosowanie', 'Panel, małe zbiory', 'Feed, nieskończone listy'],
                        ['Zmiany w danych', 'Może przesuwać rekordy', 'Stabilniejsza kolejność']
                    ],
                    note: 'Kształt odpowiedzi powinien być udokumentowany. Zmiana nazwy pola to breaking change, nawet jeśli aplikacja wewnętrzna „się dostosuje”.'
                },
                {
                    kind: 'callout',
                    tone: 'why',
                    title: 'API żyje dłużej niż frontend',
                    html: '<p>Klient mobilny może być zainstalowany na urządzeniach, których nie zaktualizujesz. Integracja partnera może działać latami. Dlatego API potrzebuje wersjonowania, jawnego kontraktu i ostrożnych zmian. Dodawanie pól jest zwykle bezpieczne; usuwanie i zmiana typów — nie. Resource pomaga utrzymać tę granicę.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Resource to jawny kontrakt, nie automatyczna serializacja.',
                        '<code>whenLoaded</code> zapobiega N+1 i zbędnym danym.',
                        'Paginacja kursorowa jest lepsza dla dużych, zmiennych zbiorów.',
                        'Zmiany API planuj jak zmiany publicznego interfejsu.'
                    ]
                }
            ]
        },
        {
            id: 'm10-l3',
            module: 'm10',
            title: 'HTTP Client i integracje zewnętrzne',
            summary: 'Timeouty, retry i testy — zanim zewnętrzne API zawiedzie.',
            lead: 'Każde zewnętrzne API w końcu zawiedzie: timeout, 500, zmiana formatu. Integracja powinna być przewidywalna, ograniczona czasowo i testowalna bez prawdziwej sieci.',
            level: 'advanced',
            minutes: 14,
            objectives: [
                'Budować klienta HTTP z timeoutem i retry',
                'Obsługiwać błędy i mapować je na wyjątki domenowe',
                'Testować integrację przez <code>Http::fake()</code>',
                'Weryfikować webhooki i zapewniać idempotencję'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Sieć jest zawodna',
                    html: '<p>Laravelowy <code>Http</code> to wrapper na Guzzle. Pozwala ustawić bazowy URL, nagłówki, timeout, retry i rzucanie wyjątków. Domyślny timeout bywa zbyt długi dla żądania webowego. Ustawiaj go świadomie: 2–5 sekund dla API w ścieżce użytkownika, więcej dla zadań w tle.</p>' +
                        '<p><strong>Retry</strong> ma sens dla błędów przejściowych (timeout, 5xx, 429), ale nie dla 400 czy 401. Ponawianie żądania, które zmienia stan, może stworzyć duplikat. Używaj idempotency keys lub sprawdzaj, czy operacja już została wykonana. <code>retry()</code> z opóźnieniem i limitem to minimum.</p>' +
                        '<p>W testach nie uderzaj do prawdziwego API. <code>Http::fake()</code> podstawia odpowiedzi, a <code>Http::assertSent()</code> pozwala sprawdzić nagłówki i body. To szybkie i deterministyczne. Testy integracyjne z prawdziwym dostawcą zostaw jako osobne, rzadkie i oznaczone.</p>'
                },
                {
                    kind: 'code',
                    title: 'Klient API z timeoutem i retry',
                    file: 'app/Services/CurrencyApi.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Http\Client\RequestException;

class CurrencyApi
{
    public function rates(string $base = 'PLN'): array
    {
        return Http::baseUrl(config('services.currency.url'))
            ->withToken(config('services.currency.key'))
            ->acceptJson()
            ->timeout(5)
            ->retry(3, 200, function ($exception) {
                return $exception instanceof RequestException
                    && $exception->response->serverError();
            })
            ->get('/latest', ['base' => $base])
            ->throw()
            ->json('rates');
    }
}`,
                    notes: [
                        { label: 'baseUrl', text: 'Ustawia prefiks dla wszystkich żądań. Nie sklejaj URL-i ręcznie w każdej metodzie.' },
                        { label: 'withToken', text: 'Dodaje nagłówek Authorization. Klucz pochodzi z konfiguracji, nie z kodu.' },
                        { label: 'timeout(5)', text: 'Maksymalny czas żądania. Bez tego użytkownik może czekać bardzo długo na zawieszone API.' },
                        { label: 'retry(3, 200, ...)', text: 'Trzy próby co 200 ms, ale tylko dla błędów serwera. Nie ponawiaj błędów klienta.' },
                        { label: 'throw()', text: 'Zamienia odpowiedź 4xx/5xx na wyjątek. Dzięki temu nie sprawdzasz ręcznie <code>successful()</code> w każdym miejscu.' },
                        { label: 'json(\'rates\')', text: 'Wyciąga konkretne pole. Jeśli dostawca zmieni format, błąd będzie widoczny od razu.' }
                    ],
                    note: 'Nie loguj całego body odpowiedzi, jeśli może zawierać dane osobowe lub tokeny. Loguj status, czas i identyfikator korelacji.'
                },
                {
                    kind: 'code',
                    title: 'Test integracji bez sieci',
                    file: 'tests/Feature/CurrencyApiTest.php',
                    lang: 'php',
                    code: String.raw`<?php

use App\Services\CurrencyApi;
use Illuminate\Support\Facades\Http;

it('pobiera kursy walut', function () {
    Http::fake([
        'api.example.com/*' => Http::response([
            'rates' => ['EUR' => 4.32, 'USD' => 3.98],
        ], 200),
    ]);

    $rates = app(CurrencyApi::class)->rates();

    expect($rates)->toHaveKey('EUR', 4.32);

    Http::assertSent(function ($request) {
        return $request->hasHeader('Authorization')
            && $request['base'] === 'PLN';
    });
});`,
                    notes: [
                        { label: 'Http::fake', text: 'Przechwytuje żądania i zwraca przygotowaną odpowiedź. Test nie zależy od sieci ani limitów dostawcy.' },
                        { label: 'wzorzec URL', text: 'Możesz dopasować konkretny host i ścieżkę. Uważaj, aby nie zamockować zbyt szeroko i nie przeoczyć błędu w URL.' },
                        { label: 'assertSent', text: 'Sprawdza, że żądanie zostało wysłane z właściwym nagłówkiem i parametrem. To test kontraktu, nie tylko wyniku.' },
                        { label: 'expect', text: 'Pest-owa asercja. W PHPUnit użyj <code>$this->assertArrayHasKey</code>.' }
                    ],
                    note: 'Dodaj też test ścieżki błędu: 500, timeout, niepoprawny JSON. Integracja bez testu błędu jest jak brak testu w ogóle.'
                },
                {
                    kind: 'table',
                    title: 'Ustawienia klienta HTTP',
                    head: ['Metoda', 'Znaczenie', 'Rekomendacja'],
                    rows: [
                        ['<code>timeout()</code>', 'Limit czasu żądania', 'Ustawiaj zawsze.'],
                        ['<code>connectTimeout()</code>', 'Limit nawiązania połączenia', 'Krótszy niż timeout całkowity.'],
                        ['<code>retry()</code>', 'Ponowienie żądania', 'Tylko błędy przejściowe.'],
                        ['<code>throw()</code>', 'Wyjątek dla 4xx/5xx', 'W serwisach, nie w każdym kontrolerze.'],
                        ['<code>acceptJson()</code>', 'Nagłówek Accept', 'Wymagane przez wiele API.'],
                        ['<code>asJson()</code>', 'Wysyła body jako JSON', 'Gdy API nie akceptuje formularza.'],
                        ['<code>pool()</code>', 'Równoległe żądania', 'Dla wielu niezależnych zapytań.'],
                        ['<code>fake()</code>', 'Mock w testach', 'Podstawa testów integracji.']
                    ],
                    note: 'Pool przyspiesza wiele niezależnych żądań, ale zwiększa szczytowe obciążenie zewnętrznego API. Uważaj na limity.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Webhook to nie zaufane żądanie',
                    html: '<p>Webhook przychodzi z internetu. Każdy może wysłać POST na twój endpoint. Weryfikuj podpis dostawcy (HMAC), sprawdzaj timestamp, aby odrzucić replay, i upewniaj się, że zdarzenie jest idempotentne. Nie ufaj polu <code>status</code> ani kwocie bez weryfikacji u źródła, jeśli dotyczą pieniędzy.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Zawsze ustawiaj timeout.',
                        'Retry tylko dla błędów przejściowych.',
                        'Testuj sukces i porażkę przez <code>Http::fake()</code>.',
                        'Webhook wymaga weryfikacji podpisu i idempotencji.'
                    ]
                }
            ]
        },
        {
            id: 'm10-l4',
            module: 'm10',
            title: 'Rate limiting, CORS i Reverb',
            summary: 'Ochrona API i komunikacja czasu rzeczywistego bez chaosu.',
            lead: 'Publiczne API musi mieć limity. SPA musi mieć skonfigurowany CORS. Aplikacja czasu rzeczywistego potrzebuje uwierzytelnionych kanałów. Te trzy elementy często są pomijane do pierwszego incydentu.',
            level: 'advanced',
            minutes: 13,
            objectives: [
                'Definiować limitery dla użytkowników i IP',
                'Konfigurować CORS dla SPA',
                'Uruchomić Reverb i zabezpieczyć kanały prywatne',
                'Rozumieć, kiedy WebSocket jest właściwym wyborem'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Limit chroni nie tylko serwer',
                    html: '<p><strong>Rate limiting</strong> ogranicza liczbę żądań w czasie. Chroni przed brute force, scrapingiem i przypadkowym przeciążeniem. Możesz limitować po IP, użytkowniku, tokenie lub własnym kluczu. Odpowiedź 429 powinna zawierać <code>Retry-After</code>, żeby klient wiedział, kiedy spróbować ponownie.</p>' +
                        '<p><strong>CORS</strong> decyduje, które domeny mogą wywoływać API z przeglądarki. To nie mechanizm bezpieczeństwa serwera — to polityka przeglądarki. Nie ustawiaj <code>*</code> dla API z ciasteczkami; przeglądarka i tak tego nie pozwoli, a konfiguracja będzie myląca. Dla SPA podaj dokładne domeny i metody.</p>' +
                        '<p><strong>Reverb</strong> to serwer WebSocket dla Laravela. Kanały publiczne są otwarte, prywatne wymagają autoryzacji przez <code>/broadcasting/auth</code>. Broadcasting to nie zamiennik API — to push zdarzeń do klienta. Jeśli potrzebujesz tylko odświeżenia listy, prostszy może być polling.</p>'
                },
                {
                    kind: 'code',
                    title: 'Limitery w providerze',
                    file: 'app/Providers/AppServiceProvider.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        RateLimiter::for('api', function (Request $request) {
            return $request->user()
                ? Limit::perMinute(120)->by($request->user()->id)
                : Limit::perMinute(20)->by($request->ip());
        });

        RateLimiter::for('login', function (Request $request) {
            return Limit::perMinute(5)->by(
                $request->input('email') . '|' . $request->ip()
            );
        });
    }
}`,
                    notes: [
                        { label: 'RateLimiter::for(\'api\')', text: 'Definiuje nazwany limiter. Użyjesz go przez <code>throttle:api</code> na trasach.' },
                        { label: 'user() ? ... : ...', text: 'Zalogowani mają wyższy limit niż goście. To uczciwsze i chroni API przed anonimowym nadużyciem.' },
                        { label: 'by($request->user()->id)', text: 'Klucz limitu. Dla użytkownika licz po ID, dla gościa po IP.' },
                        { label: 'login', text: 'Osobny, niski limit dla logowania. Łączy e-mail i IP, żeby atakujący nie mógł zgadywać haseł bez ograniczeń.' }
                    ],
                    note: 'Limit po IP zawodzi za NAT-em, gdzie wielu użytkowników ma jeden adres. Dla API zalogowanych zawsze limit po użytkowniku lub tokenie.'
                },
                {
                    kind: 'code',
                    title: 'Trasa z limitem i kanał prywatny',
                    file: 'routes/channels.php',
                    lang: 'php',
                    code: String.raw`<?php

use App\Models\Order;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('orders.{orderId}', function ($user, int $orderId) {
    return $user->id === Order::find($orderId)?->user_id;
});

Broadcast::channel('admin.notifications', function ($user) {
    return $user->is_admin;
});`,
                    notes: [
                        { label: 'orders.{orderId}', text: 'Kanał prywatny dla konkretnego zamówienia. Nazwa może zawierać parametr.' },
                        { label: 'return $user->id === ...', text: 'Autoryzacja kanału. Zwrócenie <code>false</code> blokuje subskrypcję.' },
                        { label: 'admin.notifications', text: 'Kanał tylko dla administratorów. Nie wystarczy ukryć go w JS — autoryzacja jest po stronie serwera.' }
                    ],
                    note: 'Do tras broadcastu dodaj middleware <code>auth</code>. Kanał publiczny nie wymaga autoryzacji i nie powinien zawierać danych prywatnych.'
                },
                {
                    kind: 'table',
                    title: 'Kiedy WebSocket, a kiedy polling',
                    head: ['Potrzeba', 'WebSocket / Reverb', 'Polling'],
                    rows: [
                        ['Czat, obecność', 'Tak', 'Możliwy, ale gorszy UX'],
                        ['Postęp długiego zadania', 'Tak', 'Prosty polling co kilka sekund'],
                        ['Liczba nowych powiadomień', 'Tak', 'Polling wystarcza'],
                        ['Rzadkie aktualizacje', 'Nie', 'Tak, prostszy'],
                        ['Infrastruktura', 'Wymaga serwera i skalowania', 'Brak dodatkowej'],
                        ['Koszt', 'Wyższy', 'Niższy']
                    ],
                    note: 'Nie dodawaj WebSocketów, jeśli wystarczy odświeżenie co 30 sekund. Każda nowa infrastruktura to nowy punkt awarii.'
                },
                {
                    kind: 'callout',
                    tone: 'tip',
                    title: 'Zacznij od throttle:api',
                    html: '<p>Domyślna grupa <code>api</code> w Laravelu ma limit, ale warto go świadomie ustawić. Dla publicznego API 60 żądań na minutę na użytkownika to często za dużo, a dla wewnętrznego — za mało. Limit dopasuj do kosztu operacji: wyszukiwanie może mieć 30/min, a generowanie raportu 2/min. Jeden globalny limit rzadko jest optymalny.</p>'
                },
                {
                    kind: 'checklist',
                    title: 'Zanim przejdziesz dalej',
                    items: [
                        'API ma limit na użytkownika lub token.',
                        'Logowanie ma osobny, niski limit.',
                        'CORS nie używa <code>*</code> z ciasteczkami.',
                        'Kanały prywatne mają autoryzację po stronie serwera.'
                    ]
                }
            ]
        }
    ]);
})(window.LARAVELQUEST);
