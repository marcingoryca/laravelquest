/* Moduł 07 — Middleware, uwierzytelnianie i bezpieczeństwo */
(function (LQ) {
    'use strict';

    LQ.addLessons([
        {
            id: 'm07-l1',
            module: 'm07',
            title: 'Middleware: bramy w potoku żądania',
            summary: 'Jedno miejsce na przekrojowe reguły, ale nie na logikę biznesową.',
            lead: 'Middleware sprawdza lub modyfikuje żądanie przed kontrolerem. Dobre middleware jest krótkie, przewidywalne i dotyczy całej grupy tras. Złe middleware ukrywa logikę, którą trudno znaleźć podczas debugowania.',
            level: 'advanced',
            minutes: 13,
            objectives: [
                'Napisać własne middleware z metodą <code>handle</code>',
                'Zarejestrować alias i dodać middleware do grupy',
                'Rozumieć kolejność i działanie przed/po <code>$next</code>',
                'Odróżnić middleware od polityki i serwisu'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Potok, nie pojedyncza funkcja',
                    html: '<p>Middleware otrzymuje żądanie i <code>Closure $next</code>. Wywołanie <code>$next($request)</code> przekazuje żądanie dalej. Kod przed wywołaniem działa „na wejściu”, a kod po — „na wyjściu”, już z odpowiedzią. To pozwala np. zmierzyć czas, dodać nagłówki lub zalogować wynik.</p>' +
                        '<p>Middleware nadaje się do rzeczy przekrojowych: uwierzytelniania, autoryzacji, limitów, języka, nagłówków bezpieczeństwa, logowania. Nie nadaje się do logiki biznesowej typu „jeśli zamówienie jest opłacone, wyślij maila”. Taka reguła należy do akcji lub listenera, bo dotyczy konkretnej operacji, nie całej grupy tras.</p>' +
                        '<p>Kolejność jest częścią zachowania. Jeśli middleware sprawdza uprawnienia przed ustaleniem użytkownika, nie zadziała. Jeśli dodaje nagłówki po wyjątku, może ich nie dodać do odpowiedzi błędu. W Laravelu 11/12 aliasy rejestrujesz w <code>bootstrap/app.php</code>, a kolejność możesz regulować przez <code>priority</code>.</p>'
                },
                {
                    kind: 'code',
                    title: 'Middleware sprawdzające subskrypcję',
                    file: 'app/Http/Middleware/EnsureSubscribed.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureSubscribed
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user || ! $user->subscribed()) {
            return redirect()
                ->route('billing.index')
                ->with('status', 'Ta sekcja wymaga aktywnej subskrypcji.');
        }

        return $next($request);
    }
}`,
                    notes: [
                        { label: 'handle()', text: 'Otrzymuje żądanie i następne ogniwo. Zwraca odpowiedź — własną lub przekazaną dalej.' },
                        { label: '$request->user()', text: 'Użytkownik z aktualnego guardu. Middleware musi działać po <code>auth</code>, inaczej wartość będzie pusta.' },
                        { label: 'redirect()->route()', text: 'Przerywa potok i zwraca przekierowanie. Kontroler w ogóle się nie uruchomi.' },
                        { label: '$next($request)', text: 'Przekazuje żądanie dalej. Jeśli zapomnisz tego wywołania, żądanie „zawiesi się” na middleware i kontroler nie odpowie.' }
                    ],
                    note: 'Do API zamiast redirectu zwróć JSON z kodem 402 lub 403. Jedno middleware może obsługiwać oba konteksty, ale musi rozpoznać, czy żądanie oczekuje HTML, czy JSON.'
                },
                {
                    kind: 'code',
                    title: 'Rejestracja i użycie',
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
                        { label: 'alias', text: 'Nazwa używana w trasach. Po rejestracji możesz napisać <code>->middleware(\'subscribed\')</code>.' },
                        { label: 'web(append: ...)', text: 'Dodaje middleware do całej grupy web. Działa po domyślnych, więc ma już sesję i CSRF.' },
                        { label: 'Grupa', text: 'Możesz też stworzyć własną grupę middleware i przypisać ją do zestawu tras, np. <code>admin</code>.' }
                    ],
                    note: 'Po zmianie <code>bootstrap/app.php</code> wyczyść cache konfiguracji i tras, jeśli pracujesz na zbuforowanej aplikacji: <code>php artisan optimize:clear</code>.'
                },
                {
                    kind: 'code',
                    title: 'Middleware mierzące czas — kod po $next',
                    file: 'app/Http/Middleware/MeasureRequest.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class MeasureRequest
{
    public function handle(Request $request, Closure $next): Response
    {
        $start = microtime(true);

        $response = $next($request);

        $duration = (microtime(true) - $start) * 1000;

        if ($duration > 500) {
            Log::warning('Wolne żądanie', [
                'uri' => $request->path(),
                'ms' => round($duration),
            ]);
        }

        return $response;
    }
}`,
                    notes: [
                        { label: 'Przed $next', text: 'Mierzy start. Tutaj można też ustawić nagłówki żądania lub sprawdzić warunki wstępne.' },
                        { label: 'Po $next', text: 'Otrzymujesz już gotową odpowiedź. Możesz dodać nagłówek, zalogować czas lub zmodyfikować treść.' },
                        { label: 'Log::warning', text: 'Loguje tylko wolne żądania. Context jako tablica jest czytelniejszy w logach niż sklejony string.' },
                        { label: 'return $response', text: 'Musisz zwrócić odpowiedź. Middleware nie może „zgubić” wyniku.' }
                    ],
                    note: 'Nie loguj całych nagłówków ani body — mogą zawierać tokeny i dane osobowe. Loguj identyfikator żądania, ścieżkę i czas.'
                },
                {
                    kind: 'table',
                    title: 'Middleware, polityka czy serwis?',
                    head: ['Problem', 'Właściwe miejsce', 'Dlaczego'],
                    rows: [
                        ['Czy użytkownik jest zalogowany?', 'Middleware <code>auth</code>', 'Dotyczy całej grupy tras.'],
                        ['Czy użytkownik może edytować ten post?', 'Polityka', 'Zależy od konkretnego modelu.'],
                        ['Czy subskrypcja jest aktywna?', 'Middleware', 'Przekrojowa reguła dostępu.'],
                        ['Czy zamówienie można opłacić?', 'Akcja / serwis', 'Reguła biznesowa konkretnej operacji.'],
                        ['Czy dodać nagłówek bezpieczeństwa?', 'Middleware', 'Dotyczy każdej odpowiedzi.'],
                        ['Czy wysłać maila po zapisie?', 'Event / listener', 'Efekt uboczny operacji, nie dostęp.']
                    ],
                    note: 'Jeśli middleware zaczyna mieć kilka warunków biznesowych i odwołania do wielu modeli, prawdopodobnie powinno być akcją lub polityką.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Nie zapomnij o kolejności',
                    html: '<p>Middleware <code>subscribed</code> ustawione przed <code>auth</code> nie zobaczy użytkownika. Middleware dodające CORS po obsłudze wyjątków może nie dodać nagłówków do odpowiedzi błędu. Laravel ma domyślną kolejność, ale własne middleware musisz wstawiać świadomie. Test integracyjny z gościem i zalogowanym użytkownikiem wyłapie większość takich błędów.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Middleware działa przed i po <code>$next</code>.',
                        'Nadaje się do reguł przekrojowych, nie do logiki biznesowej.',
                        'Kolejność middleware jest częścią zachowania.',
                        'Brak <code>$next</code> oznacza brak odpowiedzi kontrolera.'
                    ]
                }
            ]
        },
        {
            id: 'm07-l2',
            module: 'm07',
            title: 'Uwierzytelnianie bez wynalazków',
            summary: 'Guardy, sesje, starter kity i zasady, których nie warto łamać.',
            lead: 'Logowanie wygląda prosto, dopóki nie dochodzą reset hasła, weryfikacja e-maila, zapamiętanie sesji i rate limiting. Laravel ma to rozwiązane — korzystaj z gotowych mechanizmów zamiast pisać własne.',
            level: 'advanced',
            minutes: 14,
            objectives: [
                'Wyjaśnić rolę guardu i providera',
                'Użyć starter kitu lub Fortify zamiast ręcznego logowania',
                'Zabezpieczyć logowanie limitem prób',
                'Poprawnie kończyć sesję i unieważniać tokeny'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Guard, provider, sesja',
                    html: '<p><strong>Guard</strong> odpowiada na pytanie „jak sprawdzasz tożsamość?”. Domyślny guard <code>web</code> używa sesji i ciasteczka. Guard <code>sanctum</code> obsługuje tokeny API i SPA. <strong>Provider</strong> odpowiada na pytanie „skąd bierzesz użytkowników?” — domyślnie z modelu <code>User</code> przez Eloquent.</p>' +
                        '<p>Logowanie przez sesję zapisuje identyfikator użytkownika po stronie serwera i podpisane ciasteczko u klienta. Po zalogowaniu sesja powinna zostać odświeżona (<code>session()->regenerate()</code>), aby zapobiec session fixation. Wylogowanie powinno unieważnić sesję i wygenerować nowy token CSRF.</p>' +
                        '<p>Nie pisz własnego systemu haseł. Laravel ma <code>Hash::make()</code>, <code>Hash::check()</code> i cast <code>hashed</code>. Reset hasła, weryfikacja e-maila i rate limiting są już zaimplementowane w starter kitach (Breeze, Jetstream) oraz Fortify. Twoja praca to konfiguracja i zrozumienie przepływu, nie wymyślanie kryptografii.</p>'
                },
                {
                    kind: 'cards',
                    title: 'Co daje starter kit',
                    items: [
                        { title: 'Rejestracja', icon: 'users', html: 'Formularz, walidacja, utworzenie użytkownika i zalogowanie.' },
                        { title: 'Logowanie', icon: 'key', html: 'Sesja, remember me, komunikaty błędów, rate limiting.' },
                        { title: 'Reset hasła', icon: 'refresh', html: 'Token jednorazowy, e-mail, formularz nowego hasła.' },
                        { title: 'Weryfikacja e-maila', icon: 'mail', html: 'Podpisany link, middleware <code>verified</code>, ponowna wysyłka.' },
                        { title: 'Profil', icon: 'users', html: 'Edycja danych, zmiana hasła, usunięcie konta.' },
                        { title: 'UI', icon: 'layout', html: 'Blade + Tailwind, React, Vue lub Livewire — zależnie od kitu.' }
                    ]
                },
                {
                    kind: 'code',
                    title: 'Minimalny, poprawny przepływ logowania',
                    file: 'app/Http/Controllers/Auth/LoginController.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class LoginController extends Controller
{
    public function store(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::attempt($credentials, $request->boolean('remember'))) {
            throw ValidationException::withMessages([
                'email' => 'Nieprawidłowy e-mail lub hasło.',
            ]);
        }

        $request->session()->regenerate();

        return redirect()->intended(route('dashboard'));
    }

    public function destroy(Request $request)
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('home');
    }
}`,
                    notes: [
                        { label: 'validate', text: 'Sprawdza format, nie poprawność hasła. Komunikat o błędzie logowania nie powinien ujawniać, które pole jest złe.' },
                        { label: 'Auth::attempt', text: 'Pobiera użytkownika przez providera i weryfikuje hash hasła. Drugi argument włącza „remember me”.' },
                        { label: 'ValidationException', text: 'Zwraca błąd walidacji do formularza. Dla bezpieczeństwa używaj jednego komunikatu dla złego e-maila i hasła.' },
                        { label: 'session()->regenerate()', text: 'Zmienia ID sesji po logowaniu. Chroni przed session fixation.' },
                        { label: 'intended()', text: 'Wraca do adresu, który użytkownik próbował otworzyć przed logowaniem. Jeśli go nie ma — do dashboardu.' },
                        { label: 'invalidate + regenerateToken', text: 'Usuwa dane sesji i zmienia token CSRF. Samo <code>logout()</code> nie czyści wszystkiego.' }
                    ],
                    note: 'Do logowania dodaj rate limiting, np. <code>RateLimiter::for(\'login\', ...)</code> lub throttle na trasie. Bez tego hasła można zgadywać bez ograniczeń.'
                },
                {
                    kind: 'table',
                    title: 'Guardy i ich zastosowanie',
                    head: ['Guard', 'Mechanizm', 'Kiedy używać'],
                    rows: [
                        ['<code>web</code>', 'Sesja + ciasteczko', 'Klasyczna aplikacja HTML.'],
                        ['<code>sanctum</code>', 'Token API lub cookie SPA', 'API mobilne, integracje, SPA.'],
                        ['<code>api</code>', 'Token lub brak stanu', 'Starsze konfiguracje; często Sanctum.'],
                        ['własny', 'Niestandardowy provider', 'Rzadko; np. logowanie przez zewnętrzny system.']
                    ],
                    note: 'Guard <code>web</code> nie jest przeznaczony do API. Mieszanie sesji i tokenów w jednym endpoincie utrudnia testy i analizę bezpieczeństwa.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Nie ujawniaj, co poszło nie tak',
                    html: '<p>Komunikat „konto o tym adresie nie istnieje” pomaga atakującemu ustalić, które adresy są zarejestrowane. Używaj ogólnego „nieprawidłowy e-mail lub hasło”. To samo dotyczy resetu hasła: zawsze odpowiadaj, że jeśli konto istnieje, wiadomość została wysłana. Nie potwierdzaj istnienia konta.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Guard określa mechanizm, provider — źródło użytkowników.',
                        'Po logowaniu regeneruj sesję, po wylogowaniu unieważnij ją.',
                        'Hashowanie haseł zostaw Laravelowi.',
                        'Rate limiting logowania jest obowiązkowy, nie opcjonalny.'
                    ]
                }
            ]
        },
        {
            id: 'm07-l3',
            module: 'm07',
            title: 'Autoryzacja: gates i policies',
            summary: 'Kim jesteś to za mało — trzeba jeszcze wiedzieć, co wolno ci zrobić.',
            lead: 'Uwierzytelnianie odpowiada na pytanie „kto?”. Autoryzacja na „co?”. Można być zalogowanym i nie mieć prawa do zasobu — i właśnie dlatego potrzebne są polityki, a nie warunki rozsiane po widokach.',
            level: 'advanced',
            minutes: 14,
            objectives: [
                'Odróżnić gate od polityki',
                'Zdefiniować politykę dla modelu i wywołać ją w kontrolerze',
                'Używać <code>can</code> w Blade i middleware',
                'Unikać wycieku informacji przez kody 403 i 404'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Gate czy polityka?',
                    html: '<p><strong>Gate</strong> to prosta funkcja uprawnienia, niezwiązana z modelem: „czy użytkownik może zarządzać użytkownikami?”. <strong>Polityka</strong> to klasa powiązana z modelem, z metodami <code>view</code>, <code>create</code>, <code>update</code>, <code>delete</code> i własnymi. Dla operacji na konkretnym rekordzie prawie zawsze lepsza jest polityka.</p>' +
                        '<p>Laravel odkrywa polityki po konwencji: <code>App\\Models\\Post</code> → <code>App\\Policies\\PostPolicy</code>. Metody otrzymują użytkownika i model. Jeśli <code>before()</code> zwróci <code>true</code>, reszta metod jest pomijana — dobre dla administratora. Zwrócenie <code>null</code> w <code>before()</code> oznacza „nie rozstrzygam”.</p>' +
                        '<p>Autoryzacja musi być po stronie serwera. <code>@can</code> w Blade tylko ukrywa element interfejsu. Middleware <code>can:update,post</code> sprawdza uprawnienie przed kontrolerem, a <code>$this->authorize()</code> wewnątrz metody daje większą kontrolę nad kontekstem. Wybierz jedną strategię i bądź konsekwentny.</p>'
                },
                {
                    kind: 'code',
                    title: 'Polityka dla postów',
                    file: 'app/Policies/PostPolicy.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Policies;

use App\Models\Post;
use App\Models\User;

class PostPolicy
{
    public function before(User $user, string $ability): ?bool
    {
        return $user->is_admin ? true : null;
    }

    public function view(User $user, Post $post): bool
    {
        return $post->status === 'published' || $post->user_id === $user->id;
    }

    public function create(User $user): bool
    {
        return $user->hasVerifiedEmail();
    }

    public function update(User $user, Post $post): bool
    {
        return $user->id === $post->user_id;
    }

    public function delete(User $user, Post $post): bool
    {
        return $user->id === $post->user_id && $post->status !== 'published';
    }
}`,
                    notes: [
                        { label: 'before()', text: 'Administrator przechodzi wszystkie sprawdzenia. <code>null</code> oznacza brak decyzji, więc Laravel sprawdzi konkretną metodę.' },
                        { label: 'view()', text: 'Opublikowany post widzi każdy; szkic tylko autor. Reguła dotyczy konkretnego rekordu, więc należy do polityki.' },
                        { label: 'create()', text: 'Uprawnienie bez modelu. W wywołaniu podajesz klasę: <code>Gate::allows(\'create\', Post::class)</code>.' },
                        { label: 'update()', text: 'Porównuje właściciela. Nie ufaj <code>user_id</code> z formularza — model pochodzi z bindingu.' },
                        { label: 'delete()', text: 'Autor może usunąć tylko szkic. Opublikowany post wymaga archiwizacji. Polityka wyraża regułę biznesową w jednym miejscu.' }
                    ],
                    note: 'Polityka nie powinna wykonywać zapytań ani wysyłać maili. Ma być szybką, czystą decyzją na podstawie danych już dostępnych w modelu i użytkowniku.'
                },
                {
                    kind: 'code',
                    title: 'Autoryzacja w kontrolerze i widoku',
                    file: 'app/Http/Controllers/PostController.php',
                    lang: 'php',
                    code: String.raw`public function update(UpdatePostRequest $request, Post $post)
{
    $this->authorize('update', $post);

    $post->update($request->validated());

    return back()->with('status', 'Zapisano.');
}

public function destroy(Post $post)
{
    $this->authorize('delete', $post);

    $post->delete();

    return redirect()->route('posts.index');
}`,
                    notes: [
                        { label: 'authorize(\'update\', $post)', text: 'Uruchamia <code>PostPolicy::update()</code>. Brak uprawnienia oznacza 403 i przerwanie metody.' },
                        { label: 'authorize(\'delete\', $post)', text: 'Sprawdzenie przed usunięciem. Nawet jeśli przycisk jest ukryty w UI, endpoint musi być chroniony.' },
                        { label: 'Brak ręcznego if', text: 'Nie pisz <code>if ($post->user_id !== auth()->id()) abort(403)</code> w każdym kontrolerze. Polityka jest testowalna i spójna.' }
                    ],
                    note: 'W Laravelu możesz też użyć middleware <code>can:update,post</code> na trasie. Wtedy autoryzacja dzieje się przed kontrolerem, ale tracisz możliwość warunkowego zachowania wewnątrz metody.'
                },
                {
                    kind: 'table',
                    title: 'Sposoby sprawdzania uprawnień',
                    head: ['Miejsce', 'Składnia', 'Zastosowanie'],
                    rows: [
                        ['Kontroler', '<code>$this->authorize(\'update\', $post)</code>', 'Najczęstsze, pełna kontrola.'],
                        ['Middleware trasy', '<code>->middleware(\'can:update,post\')</code>', 'Sprawdzenie przed wejściem do metody.'],
                        ['Blade', '<code>@can(\'update\', $post)</code>', 'Ukrycie akcji w UI.'],
                        ['Gate', '<code>Gate::allows(\'manage-users\')</code>', 'Uprawnienie bez modelu.'],
                        ['FormRequest', '<code>$this->user()->can(...)</code>', 'Autoryzacja wejścia przed walidacją.'],
                        ['Test', '<code>$this->actingAs($user)->get(...)</code>', 'Weryfikacja scenariuszy 403.']
                    ],
                    note: 'Wybierz jedną warstwę dla danej reguły. Jeśli sprawdzasz to samo w middleware, kontrolerze i FormRequeście, łatwo o rozjazd.'
                },
                {
                    kind: 'callout',
                    tone: 'why',
                    title: '403 czy 404?',
                    html: '<p>Jeśli użytkownik nie ma prawa wiedzieć, że zasób istnieje, zwróć 404. Jeśli może wiedzieć, ale nie może działać — 403. W praktyce prywatne zasoby często lepiej maskować jako 404, aby nie ujawniać identyfikatorów. Polityka może zwrócić <code>false</code>, a kontroler — <code>abort(404)</code>. Konsekwencja jest ważniejsza niż jeden konkretny wybór.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Gate jest dla uprawnień ogólnych, polityka — dla modeli.',
                        'Polityka musi być wywołana po stronie serwera.',
                        '<code>@can</code> ukrywa UI, nie chroni endpointu.',
                        'Administrator przez <code>before()</code>, nie przez kopiowanie warunków.'
                    ]
                }
            ]
        },
        {
            id: 'm07-l4',
            module: 'm07',
            title: 'Bezpieczeństwo aplikacji w praktyce',
            summary: 'OWASP w Laravelu: co framework robi za ciebie, a o czym musisz pamiętać.',
            lead: 'Laravel domyślnie chroni przed wieloma klasami ataków, ale nie przed błędami projektowymi. Bezpieczeństwo to zestaw warstw: framework, konfiguracja, kod aplikacji i operacje.',
            level: 'advanced',
            minutes: 15,
            objectives: [
                'Mapować typowe ryzyka OWASP na mechanizmy Laravela',
                'Rozpoznać, gdzie framework nie ochroni przed błędem',
                'Skonfigurować bezpieczne ciasteczka, sesje i nagłówki',
                'Unikać wycieku sekretów i danych w produkcji'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Framework chroni przed klasami błędów, nie przed decyzjami',
                    html: '<p>Laravel escapuje Blade, dodaje CSRF, używa prepared statements, hashuje hasła i oferuje polityki. To dużo. Ale nadal możesz oddać cudzy zasób przez brak scope\'a, wyłączyć CSRF dla wygody, wstawić dane do SQL-a przez <code>DB::raw</code> albo ujawnić <code>.env</code> przez zły docroot. Bezpieczeństwo to nie lista funkcji, a dyscyplina w każdym miejscu styku z danymi.</p>' +
                        '<p>Najważniejsze zasady: nie ufaj wejściu, egzekwuj uprawnienia po stronie serwera, nie ujawniaj szczegółów błędów, przechowuj sekrety poza kodem, aktualizuj zależności. W produkcji <code>APP_DEBUG=false</code>, HTTPS, bezpieczne ciasteczka, rate limiting i kopie zapasowe to nie „nice to have”, a warunek podstawowej higieny.</p>' +
                        '<p>Bezpieczeństwo jest procesem. Nowa funkcja oznacza nową powierzchnię ataku. Code review powinien obejmować uprawnienia, walidację, zapytania i obsługę plików — nie tylko styl kodu.</p>'
                },
                {
                    kind: 'table',
                    title: 'Ryzyko → mechanizm ochrony',
                    head: ['Ryzyko', 'Jak chroni Laravel', 'Gdzie musisz uważać'],
                    rows: [
                        ['SQL injection', 'Prepared statements w Eloquencie i query builderze', '<code>DB::raw</code>, <code>orderByRaw</code>, nazwy kolumn od użytkownika.'],
                        ['XSS', 'Escaping <code>{{ }}</code> w Blade', '<code>{!! !!}</code>, dane w atrybutach JS, sanityzacja HTML.'],
                        ['CSRF', 'Token <code>@csrf</code> i middleware VerifyCsrfToken', 'Wyłączanie dla API lub webhooków bez alternatywnej weryfikacji.'],
                        ['Mass assignment', '<code>$fillable</code> / <code>$guarded</code>', 'Używanie <code>$request->all()</code>, pola uprawnień w formularzu.'],
                        ['IDOR', 'Polityki i scope\'owany binding', 'Brak autoryzacji po pobraniu modelu.'],
                        ['Open redirect', 'Brak automatycznego zaufania do <code>redirect()->to()</code>', 'Przekierowania na URL z parametru żądania.'],
                        ['File upload', 'Walidacja <code>image</code>, <code>mimes</code>, <code>max</code>', 'Wykonywalne pliki, oryginalne nazwy, publiczny storage.'],
                        ['Session hijacking', 'Szyfrowane ciasteczka, regeneracja sesji', 'Brak HTTPS, zbyt długi czas życia, współdzielone domeny.'],
                        ['Brute force', 'Rate limiting', 'Brak limitu na logowaniu i resetach hasła.'],
                        ['Secrets leak', '<code>.env</code> poza repo', 'Debug w produkcji, logi z tokenami, publiczny storage.']
                    ],
                    note: 'Każdy wiersz to miejsce, w którym framework daje narzędzie, ale użycie zależy od ciebie. Bezpieczeństwo nie jest automatyczne.'
                },
                {
                    kind: 'code',
                    title: 'Bezpieczna konfiguracja produkcyjna',
                    file: '.env (produkcja)',
                    lang: 'bash',
                    code: String.raw`APP_ENV=production
APP_DEBUG=false
APP_URL=https://example.com

SESSION_DRIVER=redis
SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=lax
SESSION_HTTP_ONLY=true

LOG_CHANNEL=stack
LOG_LEVEL=warning`,
                    notes: [
                        { label: 'APP_DEBUG=false', text: 'Bez tego użytkownik zobaczy stack trace, ścieżki i fragmenty konfiguracji. To jedna z najczęstszych przyczyn wycieku.' },
                        { label: 'SESSION_SECURE_COOKIE=true', text: 'Ciasteczko wysyłane tylko po HTTPS. Wymaga certyfikatu — bez niego logowanie nie zadziała.' },
                        { label: 'SESSION_SAME_SITE=lax', text: 'Ogranicza wysyłanie ciasteczka w żądaniach cross-site. Dla typowej aplikacji to dobry domyślny wybór.' },
                        { label: 'SESSION_HTTP_ONLY=true', text: 'Blokuje dostęp do ciasteczka z JavaScriptu, utrudniając kradzież sesji przez XSS.' },
                        { label: 'LOG_LEVEL=warning', text: 'Nie loguj wszystkiego na produkcji. Nadmiar logów zwiększa koszty i ryzyko wycieku danych.' }
                    ],
                    note: 'Nie wklejaj sekretów do kodu ani do repozytorium. W pipeline używaj zmiennych środowiskowych lub menedżera sekretów.'
                },
                {
                    kind: 'code',
                    title: 'Podpisany URL zamiast publicznego ID',
                    file: 'app/Http/Controllers/InvoiceController.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Http\Controllers;

use App\Models\Invoice;
use Illuminate\Support\Facades\URL;

class InvoiceController extends Controller
{
    public function link(Invoice $invoice): string
    {
        return URL::temporarySignedRoute(
            'invoices.download',
            now()->addMinutes(30),
            ['invoice' => $invoice],
        );
    }

    public function download(Invoice $invoice)
    {
        abort_unless(request()->hasValidSignature(), 403);

        return $invoice->download();
    }
}`,
                    notes: [
                        { label: 'temporarySignedRoute', text: 'Tworzy URL z podpisem i terminem ważności. Nie da się go zgadnąć ani zmodyfikować bez unieważnienia podpisu.' },
                        { label: 'hasValidSignature', text: 'Sprawdza podpis i czas ważności. To alternatywa dla publicznego linku do pliku.' },
                        { label: '30 minut', text: 'Krótki czas życia ogranicza skutki wycieku linku. Dla wrażliwych plików używaj jeszcze krótszych terminów.' }
                    ],
                    note: 'Podpisany URL nie zastępuje autoryzacji, jeśli dokument ma być dostępny tylko dla właściciela. Możesz połączyć podpis z polityką.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Nie wyłączaj CSRF „bo API”',
                    html: '<p>API z tokenem Bearer nie potrzebuje CSRF, bo przeglądarka nie dołącza tokenu automatycznie. Ale endpoint webowy oparty na ciasteczku sesyjnym nadal go potrzebuje. Wyłączenie CSRF dla całej grupy tras, w tym formularzy, otwiera drogę do żądań z innych stron. Jeśli masz webhook, weryfikuj podpis dostawcy, a nie tylko wyłączaj middleware.</p>'
                },
                {
                    kind: 'checklist',
                    title: 'Minimalny audyt przed wdrożeniem',
                    items: [
                        'Każdy endpoint zmieniający stan ma autoryzację i CSRF (lub token).',
                        'Wszystkie zapytania z danymi użytkownika używają bindings.',
                        'Treść HTML od użytkownika jest sanityzowana przed <code>{!! !!}</code>.',
                        'Produkcja ma <code>APP_DEBUG=false</code>, HTTPS i bezpieczne ciasteczka.',
                        'Logowanie i reset hasła mają rate limiting.',
                        'Sekrety nie są w repozytorium ani w logach.'
                    ]
                }
            ]
        }
    ]);
})(window.LARAVELQUEST);
