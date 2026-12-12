/* Moduł 08 — Architektura aplikacji */
(function (LQ) {
    'use strict';

    LQ.addLessons([
        {
            id: 'm08-l1',
            module: 'm08',
            title: 'Kontener i wstrzykiwanie zależności',
            summary: 'Jak Laravel tworzy obiekty i dlaczego interfejsy mają znaczenie.',
            lead: 'Service container to rejestr i fabryka obiektów. Zamiast tworzyć zależności przez <code>new</code>, deklarujesz je w konstruktorze, a Laravel rozwiązuje je automatycznie. To fundament testowalności i podmiany implementacji.',
            level: 'advanced',
            minutes: 14,
            objectives: [
                'Wyjaśnić autowiring i rolę kontenera',
                'Rejestrować bindingi, singletony i implementacje interfejsów',
                'Stosować wstrzykiwanie przez konstruktor i metodę',
                'Unikać nadmiarowych abstrakcji'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Kontener to nie magia',
                    html: '<p>Gdy Laravel tworzy kontroler, sprawdza jego konstruktor. Jeśli parametr ma typ klasy, kontener spróbuje utworzyć tę klasę i przekazać ją do konstruktora. To <strong>autowiring</strong>. Jeśli klasa ma własne zależności, kontener rozwiąże je rekurencyjnie. Nie musisz ręcznie tworzyć grafów obiektów.</p>' +
                        '<p><strong>Binding</strong> mówi kontenerowi, co zwrócić dla danego klucza. <code>bind()</code> tworzy nową instancję przy każdym rozwiązaniu, <code>singleton()</code> — jedną na cykl życia aplikacji, a <code>scoped()</code> — jedną na żądanie lub job. To rozróżnienie ma znaczenie przy stanie współdzielonym i testach.</p>' +
                        '<p>Interfejs + binding pozwalają podmienić implementację bez zmiany konsumenta. Kontroler zależy od <code>PaymentGateway</code>, a provider decyduje, czy to Stripe, Przelewy24, czy fake w testach. Nie każda klasa potrzebuje interfejsu. Abstrakcja ma sens, gdy istnieje realna alternatywa lub granica systemu.</p>'
                },
                {
                    kind: 'code',
                    title: 'Interfejs, implementacja i binding',
                    file: 'app/Contracts/PaymentGateway.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Contracts;

use App\Models\Order;

interface PaymentGateway
{
    public function charge(Order $order): string;
}`,
                    notes: [
                        { label: 'Interfejs', text: 'Opisuje kontrakt: co potrafi bramka płatności. Nie zawiera szczegółów providera.' },
                        { label: 'Order $order', text: 'Metoda przyjmuje model domenowy, nie surową tablicę. Dzięki temu implementacja ma pełny kontekst.' },
                        { label: 'string', text: 'Zwraca identyfikator transakcji. Reszta szczegółów należy do implementacji.' }
                    ],
                    note: 'Nie twórz interfejsu „na przyszłość”, jeśli nigdy nie będzie drugiej implementacji. Testy mogą użyć mocka bez interfejsu, choć interfejs ułatwia podmianę.'
                },
                {
                    kind: 'code',
                    title: 'Implementacja i rejestracja w providerze',
                    file: 'app/Providers/AppServiceProvider.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Providers;

use App\Contracts\PaymentGateway;
use App\Services\StripePaymentGateway;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(PaymentGateway::class, function ($app) {
            return new StripePaymentGateway(
                config('services.stripe.secret'),
            );
        });
    }

    public function boot(): void
    {
        //
    }
}`,
                    notes: [
                        { label: 'singleton', text: 'Jedna instancja na cykl życia aplikacji. Klient HTTP może być współdzielony, ale nie trzymaj w nim stanu użytkownika.' },
                        { label: 'config(\'services.stripe.secret\')', text: 'Sekret pochodzi z konfiguracji, nie z <code>env()</code> bezpośrednio. Po <code>config:cache</code> to jedyna poprawna droga.' },
                        { label: 'register()', text: 'Miejsce na rejestrację bindingów. Nie wykonuj tu zapytań do bazy ani nie wysyłaj maili — aplikacja jeszcze nie jest w pełni wystartowana.' },
                        { label: 'boot()', text: 'Miejsce na rejestrację listenerów, dyrektyw Blade, rozszerzeń. Uruchamia się po wszystkich providerach.' }
                    ],
                    note: 'W testach możesz podmienić binding przez <code>$this->app->instance(PaymentGateway::class, $fake)</code>. To znacznie szybsze niż prawdziwe API.'
                },
                {
                    kind: 'code',
                    title: 'Wstrzykiwanie w kontrolerze',
                    file: 'app/Http/Controllers/CheckoutController.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Http\Controllers;

use App\Contracts\PaymentGateway;
use App\Models\Order;
use Illuminate\Http\Request;

class CheckoutController extends Controller
{
    public function __construct(
        private readonly PaymentGateway $payments,
    ) {
    }

    public function store(Request $request)
    {
        $order = Order::create([
            'user_id' => $request->user()->id,
            'total' => $request->integer('total'),
            'status' => 'pending',
        ]);

        $transactionId = $this->payments->charge($order);

        $order->update([
            'status' => 'paid',
            'transaction_id' => $transactionId,
        ]);

        return redirect()->route('orders.show', $order);
    }
}`,
                    notes: [
                        { label: 'Konstruktor', text: 'Kontener widzi interfejs i podstawia zarejestrowaną implementację. Kontroler nie wie, czy to Stripe, czy fake.' },
                        { label: 'readonly', text: 'Właściwość tylko do odczytu. Zmniejsza ryzyko przypadkowej zmiany zależności w metodzie.' },
                        { label: 'charge($order)', text: 'Kod wywołuje kontrakt. Szczegóły API, timeouty i mapowanie błędów są ukryte w implementacji.' },
                        { label: 'Brak new', text: 'Nie twórz <code>new StripePaymentGateway()</code>. Wtedy tracisz podmianę i konfigurację z kontenera.' }
                    ],
                    note: 'W prawdziwej płatności nie zapisuj zamówienia jako opłaconego przed potwierdzeniem. To przykład struktury, nie gotowy przepływ finansowy.'
                },
                {
                    kind: 'table',
                    title: 'Metody kontenera',
                    head: ['Metoda', 'Zachowanie', 'Kiedy używać'],
                    rows: [
                        ['<code>bind()</code>', 'Nowa instancja przy każdym rozwiązaniu', 'Lekkie serwisy bez stanu.'],
                        ['<code>singleton()</code>', 'Jedna instancja w całej aplikacji', 'Klienci, konfiguracja, współdzielone zasoby.'],
                        ['<code>scoped()</code>', 'Jedna instancja na żądanie/job', 'Stan żądania, tenancy.'],
                        ['<code>instance()</code>', 'Konkretny obiekt', 'Testy, podmiana implementacji.'],
                        ['<code>when()->needs()->give()</code>', 'Binding kontekstowy', 'Różne implementacje dla różnych konsumentów.'],
                        ['<code>app()->make()</code>', 'Ręczne rozwiązanie', 'Rzadko; w fabrykach i kodzie dynamicznym.']
                    ],
                    note: 'Zbyt wiele singletonów ze stanem prowadzi do wycieków między żądaniami. W Octane i długo działających procesach szczególnie uważaj na stan współdzielony.'
                },
                {
                    kind: 'callout',
                    tone: 'why',
                    title: 'DI ułatwia testy, ale nie jest celem samym w sobie',
                    html: '<p>Wstrzykiwanie zależności pozwala w teście podstawić fake bramki płatności i sprawdzić, że kontroler wywołał ją z właściwym zamówieniem. Nie oznacza, że każda klasa musi mieć interfejs i fabrykę. Zaczynaj od konkretnej klasy. Interfejs dodaj, gdy pojawia się druga implementacja, granica systemu lub potrzeba izolacji w testach.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Kontener rozwiązuje zależności na podstawie typów.',
                        '<code>bind</code>, <code>singleton</code> i <code>scoped</code> mają różne cykle życia.',
                        'Interfejs + binding pozwalają podmienić implementację.',
                        'Nie twórz abstrakcji bez realnej potrzeby.'
                    ]
                }
            ]
        },
        {
            id: 'm08-l2',
            module: 'm08',
            title: 'Providery, konfiguracja i facades',
            summary: 'Miejsce startu aplikacji i granica między env a configiem.',
            lead: 'Service provider to punkt rejestracji usług. Config to warstwa, która czyta środowisko raz i udostępnia wartości resztcie aplikacji. Facades upraszczają dostęp, ale mogą ukrywać zależności.',
            level: 'advanced',
            minutes: 13,
            objectives: [
                'Odróżnić <code>register()</code> od <code>boot()</code>',
                'Czytać konfigurację przez <code>config()</code>, nie <code>env()</code>',
                'Rozumieć, co robi <code>config:cache</code>',
                'Świadomie używać facades i real-time facades'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Dwa etapy startu',
                    html: '<p>Podczas startu Laravel uruchamia providery. Najpierw wszystkie metody <code>register()</code>, potem wszystkie <code>boot()</code>. W <code>register()</code> rejestrujesz bindingi i nie zakładasz, że inne usługi już działają. W <code>boot()</code> możesz korzystać z zarejestrowanych usług, dodawać listenery, dyrektywy i rozszerzenia.</p>' +
                        '<p>Pliki <code>config/*.php</code> zwracają tablice konfiguracji. Wartości środowiskowe czytaj przez <code>env()</code> tylko w tych plikach. Reszta aplikacji powinna używać <code>config(\'app.name\')</code>. Po <code>php artisan config:cache</code> Laravel kompiluje konfigurację i <code>env()</code> poza plikami config może zwracać <code>null</code>, bo nie jest już wywoływane.</p>' +
                        '<p><strong>Facade</strong> to statyczny interfejs do obiektu z kontenera. <code>Cache::get()</code> wygląda jak metoda statyczna, ale pod spodem trafia do instancji. Facades są wygodne, ale utrudniają zobaczenie zależności w konstruktorze. W testach można je mockować, jednak wstrzykiwanie jest bardziej jawne.</p>'
                },
                {
                    kind: 'code',
                    title: 'Provider z konfiguracją i bindingiem',
                    file: 'app/Providers/AppServiceProvider.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Providers;

use App\Contracts\PaymentGateway;
use App\Services\StripePaymentGateway;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(PaymentGateway::class, fn () => new StripePaymentGateway(
            config('services.stripe.secret'),
        ));
    }

    public function boot(): void
    {
        Blade::directive('money', function (string $expression) {
            return "<?php echo number_format($expression, 2, ',', ' '); ?>";
        });
    }
}`,
                    notes: [
                        { label: 'register()', text: 'Rejestruje binding. Nie wykonuj tu operacji zależnych od innych usług ani od bazy.' },
                        { label: 'fn () => ...', text: 'Krótka fabryka. Kontener wywoła ją, gdy ktoś poprosi o interfejs.' },
                        { label: 'boot()', text: 'Bezpieczne miejsce na rozszerzenia frameworka. Tutaj rejestrujesz dyrektywę Blade <code>@money</code>.' },
                        { label: 'Blade::directive', text: 'Dyrektywa generuje kod PHP. Pamiętaj o escapingu i o tym, że wyrażenie pochodzi z szablonu, nie od użytkownika.' }
                    ],
                    note: 'Nie dodawaj dziesiątek dyrektyw Blade do globalnego providera. Jeśli projekt ma ich wiele, wydziel dedykowany provider.'
                },
                {
                    kind: 'code',
                    title: 'Konfiguracja usługi',
                    file: 'config/services.php',
                    lang: 'php',
                    code: String.raw`<?php

return [
    'stripe' => [
        'key' => env('STRIPE_KEY'),
        'secret' => env('STRIPE_SECRET'),
        'webhook_secret' => env('STRIPE_WEBHOOK_SECRET'),
        'timeout' => (int) env('STRIPE_TIMEOUT', 5),
    ],
];`,
                    notes: [
                        { label: 'env() w configu', text: 'To jedyne właściwe miejsce na odczyt środowiska. Wartości są cache\'owane razem z konfiguracją.' },
                        { label: 'STRIPE_SECRET', text: 'Sekret nigdy nie trafia do kodu ani do repozytorium. Na produkcji ustawiasz go w environment variables.' },
                        { label: '(int)', text: 'Rzutowanie typu. Zmienne środowiskowe są stringami, a timeout powinien być liczbą.' },
                        { label: 'Domyślna wartość', text: 'Drugi argument <code>env()</code> zapewnia sensowny fallback w środowisku lokalnym.' }
                    ],
                    note: 'Po zmianie <code>.env</code> w środowisku z <code>config:cache</code> uruchom <code>php artisan config:cache</code> ponownie. Inaczej aplikacja nadal widzi stare wartości.'
                },
                {
                    kind: 'table',
                    title: 'Providery w praktyce',
                    head: ['Miejsce', 'Co robić', 'Czego nie robić'],
                    rows: [
                        ['<code>register()</code>', 'Bindingi, singletony, konfiguracja usług', 'Zapytań do bazy, maili, zależności od innych providerów.'],
                        ['<code>boot()</code>', 'Listenery, dyrektywy, rozszerzenia, route bindingi', 'Ciężkich operacji przy każdym żądaniu.'],
                        ['<code>AppServiceProvider</code>', 'Podstawowe bindingi aplikacji', 'Wszystkiego naraz; dziel na dedykowane providery.'],
                        ['Dedykowany provider', 'Jedna integracja lub moduł', 'Ukrywania logiki biznesowej.'],
                        ['Deferred provider', 'Usługa ładowana tylko gdy potrzebna', 'Przedwczesnej optymalizacji.']
                    ],
                    note: 'W Laravelu 11/12 providery nadal są rejestrowane w <code>bootstrap/providers.php</code>. Sprawdź ten plik, gdy dodajesz własny provider.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'env() poza configiem to pułapka',
                    html: '<p>W lokalnym środowisku <code>env(\'APP_NAME\')</code> w kontrolerze działa, bo plik <code>.env</code> jest czytany przy każdym żądaniu. Po <code>config:cache</code> Laravel nie ładuje <code>.env</code> w ten sam sposób, więc takie wywołanie może zwrócić <code>null</code>. Zasada jest prosta: <code>env()</code> tylko w <code>config/</code>, wszędzie indziej <code>config()</code>.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Najpierw <code>register()</code>, potem <code>boot()</code>.',
                        '<code>env()</code> tylko w plikach konfiguracji.',
                        '<code>config:cache</code> zmienia sposób czytania środowiska.',
                        'Facades są wygodne, ale mniej jawne niż wstrzykiwanie.'
                    ]
                }
            ]
        },
        {
            id: 'm08-l3',
            module: 'm08',
            title: 'Zdarzenia, listenery i observery',
            summary: 'Odklejanie efektów ubocznych bez ukrywania przepływu.',
            lead: 'Po zapisie użytkownika chcesz wysłać maila, dodać do newslettera i zapisać log. Wszystko w kontrolerze tworzy długą, kruchą metodę. Zdarzenia pozwalają rozdzielić fakty od reakcji — pod warunkiem, że nie przesadzisz.',
            level: 'advanced',
            minutes: 14,
            objectives: [
                'Utworzyć zdarzenie i listener',
                'Kolejkować listenery i rozumieć <code>afterCommit</code>',
                'Używać observerów do cyklu życia modelu',
                'Odróżnić zdarzenie od joba i serwisu'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Fakt i reakcja',
                    html: '<p><strong>Zdarzenie</strong> opisuje coś, co się wydarzyło: <code>UserRegistered</code>, <code>OrderPaid</code>, <code>PostPublished</code>. <strong>Listener</strong> reaguje na to zdarzenie: wysyła maila, tworzy fakturę, synchronizuje CRM. Kontroler lub akcja publikuje zdarzenie, nie wiedząc, kto i jak zareaguje.</p>' +
                        '<p>Listener może implementować <code>ShouldQueue</code>, aby działał w tle. To szczególnie ważne dla maili i zewnętrznych API. Jeśli listener działa po commicie transakcji, użyj <code>afterCommit()</code> lub konfiguracji <code>after_commit</code> — inaczej może wysłać maila o zamówieniu, które zostanie wycofane.</p>' +
                        '<p><strong>Observer</strong> to listener przypięty do modelu: <code>creating</code>, <code>created</code>, <code>updating</code>, <code>saved</code>, <code>deleted</code>. Nadaje się do automatycznych pól (slug, autor) i porządkowania danych. Nie nadaje się do ciężkich operacji ani wysyłki maili w <code>created</code>, bo model może jeszcze nie być zatwierdzony w transakcji.</p>'
                },
                {
                    kind: 'code',
                    title: 'Zdarzenie i kolejkowany listener',
                    file: 'app/Events/UserRegistered.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Events;

use App\Models\User;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class UserRegistered
{
    use Dispatchable, SerializesModels;

    public function __construct(
        public readonly User $user,
    ) {
    }
}`,
                    notes: [
                        { label: 'Dispatchable', text: 'Dodaje metodę <code>dispatch()</code>, więc możesz wywołać <code>UserRegistered::dispatch($user)</code>.' },
                        { label: 'SerializesModels', text: 'Przy kolejkowaniu zapisuje identyfikator modelu, a nie cały obiekt. Listener odtworzy model z bazy.' },
                        { label: 'readonly User $user', text: 'Zdarzenie jest niemutowalnym faktem. Nie zmieniaj danych w listenerze przez to zdarzenie.' }
                    ],
                    note: 'Nie wkładaj do zdarzenia całych kolekcji ani danych wrażliwych. Zdarzenie powinno nieść identyfikator i minimalny kontekst.'
                },
                {
                    kind: 'code',
                    title: 'Listener wysyłający mail w tle',
                    file: 'app/Listeners/SendWelcomeEmail.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Listeners;

use App\Events\UserRegistered;
use App\Mail\WelcomeMail;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Support\Facades\Mail;

class SendWelcomeEmail implements ShouldQueue
{
    public int $tries = 3;

    public int $backoff = 30;

    public function handle(UserRegistered $event): void
    {
        Mail::to($event->user->email)
            ->send(new WelcomeMail($event->user));
    }
}`,
                    notes: [
                        { label: 'ShouldQueue', text: 'Listener trafia do kolejki zamiast blokować żądanie. Wymaga działającego workera.' },
                        { label: '$tries', text: 'Maksymalna liczba prób. Po wyczerpaniu listener trafi do failed jobs.' },
                        { label: '$backoff', text: 'Oczekiwanie w sekundach między próbami. Chroni zewnętrzne usługi przed natychmiastowym retry.' },
                        { label: 'handle()', text: 'Otrzymuje zdarzenie. Wysyła maila na adres z modelu, a nie z danych żądania.' }
                    ],
                    note: 'Mail powinien być idempotentny w miarę możliwości. Jeśli listener zostanie uruchomiony dwa razy, użytkownik nie powinien dostać dwóch powitań, jeśli to możliwe do uniknięcia.'
                },
                {
                    kind: 'code',
                    title: 'Publikacja zdarzenia po commicie',
                    file: 'app/Actions/RegisterUser.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Actions;

use App\Events\UserRegistered;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class RegisterUser
{
    public function handle(array $data): User
    {
        return DB::transaction(function () use ($data) {
            $user = User::create($data);

            UserRegistered::dispatch($user)->afterCommit();

            return $user;
        });
    }
}`,
                    notes: [
                        { label: 'DB::transaction', text: 'Tworzy użytkownika atomowo. Jeśli coś pójdzie nie tak, rekord zostanie wycofany.' },
                        { label: 'dispatch($user)', text: 'Publikuje zdarzenie. Listenery decydują, co zrobić — akcja nie wie o mailu ani CRM.' },
                        { label: 'afterCommit()', text: 'Zdarzenie zostanie wysłane dopiero po zatwierdzeniu transakcji. To chroni przed mailami o rekordach, które nie istnieją.' }
                    ],
                    note: 'Nie publikuj zdarzeń wewnątrz pętli po tysiącach rekordów bez planu. Każde zdarzenie może uruchomić listenery i kolejne zapytania.'
                },
                {
                    kind: 'table',
                    title: 'Zdarzenie, job, observer — co wybrać',
                    head: ['Narzędzie', 'Do czego', 'Uwaga'],
                    rows: [
                        ['Event + listener', 'Reakcje na fakt domenowy', 'Dobre do odklejania efektów ubocznych.'],
                        ['Job', 'Konkretna praca w tle', 'Można kolejkować, retry, priorytetyzować.'],
                        ['Observer', 'Automatyzacja cyklu modelu', 'Łatwo ukryć logikę; nie nadużywaj.'],
                        ['Service/Action', 'Operacja biznesowa', 'Jawne wywołanie, transakcja, testy.'],
                        ['Model event', 'Hook na save/delete', 'Ryzyko rekurencji i niespodzianek.']
                    ],
                    note: 'Jeśli efekt musi być gwarantowany i wielokrotnie ponawiany, job jest zwykle lepszy niż listener. Zdarzenie mówi „co się stało”, job — „co trzeba zrobić”.',
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Nie zamień kontrolera w fabrykę zdarzeń',
                    html: '<p>Zdarzenia są świetne, gdy reakcji jest wiele lub są opcjonalne. Jeśli jedynym listenerem jest wysłanie maila, bezpośrednie wywołanie joba może być prostsze i bardziej czytelne. Zbyt wiele zdarzeń utrudnia prześledzenie przepływu: „gdzie ten mail jest wysyłany?”. Zdarzenia dodają pośredniość — używaj ich, gdy ta pośredniość jest warta zachodu.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Zdarzenie opisuje fakt, listener — reakcję.',
                        'Kolejkuj listenery, które wykonują I/O.',
                        '<code>afterCommit()</code> chroni przed reakcją na wycofaną transakcję.',
                        'Observer automatyzuje model, ale może ukryć logikę.'
                    ]
                }
            ]
        },
        {
            id: 'm08-l4',
            module: 'm08',
            title: 'Serwisy, akcje i DTO',
            summary: 'Kiedy wyciągnąć logikę z kontrolera i kiedy odpuścić.',
            lead: 'Nie każda aplikacja potrzebuje repozytoriów i pięciu warstw. Ale gdy kontroler zaczyna sterować wieloetapowym procesem, warto wydzielić akcję. Klucz to robić to z powodu, nie z mody.',
            level: 'advanced',
            minutes: 14,
            objectives: [
                'Rozpoznać moment na wydzielenie akcji lub serwisu',
                'Zbudować DTO i akcję z transakcją',
                'Odróżnić walidację wejścia od reguł domenowych',
                'Unikać nadmiarowych abstrakcji i repozytoriów bez potrzeby'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Kontroler czyta się jak scenariusz',
                    html: '<p>Dobra metoda kontrolera mieści się na ekranie i opowiada prostą historię: odbierz wejście, wykonaj operację, zwróć odpowiedź. Gdy pojawia się transakcja, kilka modeli, zewnętrzne API i obsługa błędów, metoda puchnie. Wtedy wydzielenie akcji ma sens.</p>' +
                        '<p><strong>Akcja</strong> to klasa z jedną metodą <code>handle()</code> lub <code>execute()</code>, która robi jedną rzecz biznesową: <code>CreateOrder</code>, <code>PublishPost</code>, <code>RegisterUser</code>. <strong>Serwis</strong> to zwykle szersza grupa operacji wokół jednego obszaru. DTO to obiekt przenoszący dane wejściowe bez logiki — czytelniejszy niż tablica z dziesięcioma kluczami.</p>' +
                        '<p>Nie przenoś do akcji wszystkiego. Proste CRUD w kontrolerze jest w porządku. Repozytorium nad modelem Eloquent ma sens, gdy naprawdę chcesz ukryć źródło danych lub podmienić je w testach. W większości aplikacji Eloquent już jest abstrakcją bazy i dodatkowa warstwa tylko dodaje kod.</p>'
                },
                {
                    kind: 'code',
                    title: 'DTO dla zamówienia',
                    file: 'app/Data/CreateOrderData.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Data;

use Illuminate\Http\Request;

final readonly class CreateOrderData
{
    public function __construct(
        public int $userId,
        public array $items,
        public string $currency = 'PLN',
    ) {
    }

    public static function fromRequest(Request $request): self
    {
        return new self(
            userId: $request->user()->id,
            items: $request->validated('items'),
            currency: $request->string('currency', 'PLN')->toString(),
        );
    }
}`,
                    notes: [
                        { label: 'final readonly', text: 'Obiekt niemutowalny. DTO przenosi dane, nie zmienia ich w trakcie przepływu.' },
                        { label: 'userId', text: 'Pochodzi z sesji, nie z formularza. DTO powstaje po walidacji i autoryzacji.' },
                        { label: 'fromRequest', text: 'Fabryka mapuje żądanie na DTO. Dzięki temu kontroler nie skleja tablicy ręcznie.' },
                        { label: 'currency', text: 'Wartość domyślna. Walidacja powinna ograniczyć możliwe waluty do zamkniętej listy.' }
                    ],
                    note: 'DTO nie powinno zawierać modeli, jeśli będzie serializowane lub kolejkowane. Noś identyfikatory i proste wartości.'
                },
                {
                    kind: 'code',
                    title: 'Akcja z transakcją',
                    file: 'app/Actions/CreateOrder.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Actions;

use App\Data\CreateOrderData;
use App\Events\OrderPlaced;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class CreateOrder
{
    public function handle(CreateOrderData $data): Order
    {
        return DB::transaction(function () use ($data) {
            $total = 0;

            $order = Order::create([
                'user_id' => $data->userId,
                'currency' => $data->currency,
                'status' => 'pending',
                'total' => 0,
            ]);

            foreach ($data->items as $item) {
                $product = Product::query()
                    ->lockForUpdate()
                    ->findOrFail($item['product_id']);

                if ($product->stock < $item['quantity']) {
                    throw new RuntimeException('Brak produktu w magazynie.');
                }

                $product->decrement('stock', $item['quantity']);

                $order->items()->create([
                    'product_id' => $product->id,
                    'quantity' => $item['quantity'],
                    'unit_price' => $product->price,
                ]);

                $total += $product->price * $item['quantity'];
            }

            $order->update(['total' => $total]);

            OrderPlaced::dispatch($order)->afterCommit();

            return $order;
        }, attempts: 3);
    }
}`,
                    notes: [
                        { label: 'DB::transaction', text: 'Całe zamówienie powstaje atomowo. Błąd w połowie wycofuje wszystkie zmiany.' },
                        { label: 'lockForUpdate', text: 'Blokuje produkt na czas transakcji, aby dwa zamówienia nie sprzedały tego samego stanu.' },
                        { label: 'decrement', text: 'Zmniejsza stan w bazie. To operacja SQL, nie obliczenie w pamięci.' },
                        { label: 'items()->create', text: 'Tworzy pozycje przez relację, automatycznie ustawiając <code>order_id</code>.' },
                        { label: 'OrderPlaced::dispatch', text: 'Publikuje fakt po commicie. Listenery mogą wysłać maila, ale nie zrobią tego dla wycofanego zamówienia.' }
                    ],
                    note: 'Nie wysyłaj maila ani nie wołaj płatności wewnątrz transakcji. Trzymaj ją krótko i opieraj efekty zewnętrzne na zdarzeniach po commicie.'
                },
                {
                    kind: 'table',
                    title: 'Kiedy wydzielać, a kiedy nie',
                    head: ['Sygnał', 'Wydziel', 'Zostaw w kontrolerze'],
                    rows: [
                        ['Metoda ma ponad ~30 linii', 'Tak, jeśli proces jest złożony', 'Nie, jeśli to proste mapowanie.'],
                        ['Wiele modeli i transakcja', 'Akcja', '—'],
                        ['Ta sama operacja w kilku miejscach', 'Serwis/akcja', '—'],
                        ['Zewnętrzne API i retry', 'Serwis z adapterem', '—'],
                        ['Prosty CRUD jednego modelu', '—', 'Tak'],
                        ['Tylko walidacja i redirect', '—', 'Tak'],
                        ['Repozytorium „bo wypada”', '—', 'Prawdopodobnie nie']
                    ],
                    note: 'Abstrakcja powinna rozwiązywać konkretny problem: powtórzenie, złożoność, testowalność lub granicę systemu. Nie dodawaj warstw, żeby kod „wyglądał enterprise”.'
                },
                {
                    kind: 'callout',
                    tone: 'why',
                    title: 'Akcja jest testowalna bez HTTP',
                    html: '<p>Test akcji <code>CreateOrder</code> tworzy DTO, wywołuje <code>handle()</code> i sprawdza stan bazy. Nie potrzebuje trasy, sesji, CSRF ani widoku. Test jest szybszy i precyzyjniej wskazuje błąd. Kontroler nadal potrzebuje testu integracyjnego, ale tylko po to, by sprawdzić mapowanie żądania i odpowiedź — nie całą logikę biznesową.</p>'
                },
                {
                    kind: 'checklist',
                    title: 'Zanim przejdziesz dalej',
                    items: [
                        'Umiem rozpoznać, kiedy kontroler jest zbyt gruby.',
                        'DTO przenosi dane, nie logikę.',
                        'Akcja może mieć transakcję i publikować zdarzenie po commicie.',
                        'Nie dodaję repozytorium, jeśli Eloquent wystarcza.'
                    ]
                }
            ]
        }
    ]);
})(window.LARAVELQUEST);
