/* Moduł 09 — Kolejki, scheduler i cache */
(function (LQ) {
    'use strict';

    LQ.addLessons([
        {
            id: 'm09-l1',
            module: 'm09',
            title: 'Kolejki i jobs',
            summary: 'Praca w tle bez blokowania odpowiedzi i bez gubienia zadań.',
            lead: 'Wysyłka maila, generowanie PDF i wywołanie zewnętrznego API nie powinny trwać w cyklu żądania. Kolejka przenosi je do workera, ale wprowadza nowe problemy: serializację, retry, idempotencję i monitoring.',
            level: 'advanced',
            minutes: 15,
            objectives: [
                'Utworzyć job i wysłać go do kolejki',
                'Skonfigurować próby, backoff i timeout',
                'Uruchomić workera i obsłużyć failed jobs',
                'Projektować joby idempotentne'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Synchronicznie czy asynchronicznie?',
                    html: '<p>Domyślny sterownik <code>sync</code> wykonuje job od razu, w tym samym procesie. To wygodne lokalnie, ale nie daje pracy w tle. W produkcji używa się <code>database</code>, <code>redis</code>, SQS lub Beanstalkd. Job trafia do kolejki jako rekord, a worker pobiera go i wykonuje.</p>' +
                        '<p>Job musi być serializowalny. Modele są zapisywane jako identyfikatory i odtwarzane z bazy. To oznacza, że job nie powinien polegać na stanie requestu, sesji ani obiektach, których nie da się odtworzyć. Jeśli job potrzebuje danych, przekaż identyfikatory i pobierz je ponownie w <code>handle()</code>.</p>' +
                        '<p><strong>Idempotencja</strong> to kluczowa cecha. Kolejka może dostarczyć job więcej niż raz — po timeoutcie, retry lub awarii workera. Wysyłka maila może się powtórzyć, płatność nie powinna. Projektuj operacje tak, aby powtórzenie nie tworzyło duplikatu: używaj unikalnych kluczy, statusów i sprawdzeń przed wykonaniem.</p>'
                },
                {
                    kind: 'code',
                    title: 'Job generujący raport',
                    file: 'app/Jobs/GenerateMonthlyReport.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Jobs;

use App\Models\Report;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Storage;

class GenerateMonthlyReport implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    public int $timeout = 120;

    public array $backoff = [10, 60, 300];

    public function __construct(
        public readonly int $reportId,
        public readonly string $month,
    ) {
    }

    public function handle(): void
    {
        $report = Report::find($this->reportId);

        if (! $report || $report->status === 'ready') {
            return;
        }

        $report->update(['status' => 'processing']);

        $pdf = app(\App\Services\ReportBuilder::class)->build($this->month);

        Storage::disk('local')->put($report->path, $pdf);

        $report->update(['status' => 'ready']);
    }
}`,
                    notes: [
                        { label: 'ShouldQueue', text: 'Oznacza job jako kolejkowany. Bez tego zostanie wykonany synchronicznie, nawet jeśli wywołasz <code>dispatch()</code>.' },
                        { label: '$tries', text: 'Liczba prób. Po wyczerpaniu job trafia do tabeli <code>failed_jobs</code>.' },
                        { label: '$timeout', text: 'Maksymalny czas wykonania. Worker przerwie job, jeśli przekroczy limit. Ustaw go większy niż najgorszy realny czas operacji.' },
                        { label: '$backoff', text: 'Opóźnienia między próbami w sekundach. Zmniejszają obciążenie zewnętrznych usług.' },
                        { label: 'reportId, month', text: 'Proste dane serializowalne. Nie przekazuj całego modelu ani obiektu żądania.' },
                        { label: 'if (...status === ready)', text: 'Idempotencja: jeśli raport już gotowy, job nic nie robi. Powtórne dostarczenie nie psuje danych.' }
                    ],
                    note: 'Nie ustawiaj <code>$timeout</code> większego niż <code>retry_after</code> w konfiguracji kolejki. Worker może uznać job za porzucony i uruchomić go drugi raz, podczas gdy pierwszy nadal działa.'
                },
                {
                    kind: 'code',
                    title: 'Wysłanie joba z kontrolera',
                    file: 'app/Http/Controllers/ReportController.php',
                    lang: 'php',
                    code: String.raw`public function store(Request $request)
{
    $validated = $request->validate([
        'month' => ['required', 'date_format:Y-m'],
    ]);

    $report = $request->user()->reports()->create([
        'month' => $validated['month'],
        'status' => 'queued',
        'path' => 'reports/' . $validated['month'] . '-' . Str::uuid() . '.pdf',
    ]);

    GenerateMonthlyReport::dispatch($report->id, $validated['month'])
        ->onQueue('reports');

    return redirect()
        ->route('reports.show', $report)
        ->with('status', 'Raport jest generowany w tle.');
}`,
                    notes: [
                        { label: 'dispatch($id, $month)', text: 'Tworzy job i wrzuca go do kolejki. Odpowiedź wraca natychmiast, bez czekania na PDF.' },
                        { label: 'onQueue(\'reports\')', text: 'Kieruje job do osobnej kolejki. Worker musi ją obsługiwać: <code>queue:work --queue=reports,default</code>.' },
                        { label: 'status queued', text: 'Użytkownik widzi stan pośredni. Interfejs może odpytywać o status lub użyć websocketów.' },
                        { label: 'Str::uuid()', text: 'Unikalna nazwa pliku zapobiega nadpisaniu raportu innego użytkownika.' }
                    ],
                    note: 'Nie generuj PDF w kontrolerze „na wszelki wypadek”. Jeśli operacja trwa dłużej niż kilkaset milisekund, powinna iść do kolejki.'
                },
                {
                    kind: 'terminal',
                    title: 'Uruchomienie workera',
                    entries: [
                        {
                            cmd: 'php artisan queue:work --queue=reports,default --tries=3',
                            out: '[2026-01-10 12:00:01] Processing: App\\Jobs\\GenerateMonthlyReport\n[2026-01-10 12:00:04] Processed:  App\\Jobs\\GenerateMonthlyReport'
                        },
                        {
                            cmd: 'php artisan queue:failed',
                            out: '+------+----------------+----------------------+---------------------+\n| ID   | Connection     | Queue                | Failed At           |\n+------+----------------+----------------------+---------------------+\n| 12   | database       | reports              | 2026-01-10 12:05:00 |\n+------+----------------+----------------------+---------------------+'
                        },
                        {
                            cmd: 'php artisan queue:retry 12',
                            out: 'Pushed job 12 back onto the queue.'
                        }
                    ],
                    note: 'W produkcji workerem zarządza supervisor, systemd lub platforma. Samo <code>queue:work</code> w terminalu nie przetrwa restartu serwera.'
                },
                {
                    kind: 'table',
                    title: 'Sterowniki kolejek',
                    head: ['Sterownik', 'Zalety', 'Wady'],
                    rows: [
                        ['<code>sync</code>', 'Zero konfiguracji, natychmiastowe wykonanie', 'Brak pracy w tle, blokuje żądanie.'],
                        ['<code>database</code>', 'Prosty, bez dodatkowej infrastruktury', 'Gorsza wydajność przy dużym ruchu, blokady tabeli.'],
                        ['<code>redis</code>', 'Szybki, dobre wsparcie Horizon', 'Wymaga Redisa i utrzymania.'],
                        ['SQS', 'Skalowalny, zarządzany', 'Opóźnienia, ograniczenia, koszt.'],
                        ['Beanstalkd', 'Lekki i szybki', 'Dodatkowa usługa do utrzymania.']
                    ],
                    note: 'Dla małej aplikacji <code>database</code> wystarczy. Dla wielu jobów i potrzeby monitoringu wybierz Redis + Horizon.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Job nie jest transakcją',
                    html: '<p>Job wykonuje się poza transakcją, która go wysłała. Jeśli dispatcher działa przed commitem, worker może zacząć pracę, zanim rekord będzie widoczny. Używaj <code>afterCommit()</code> lub konfiguracji <code>after_commit</code> dla jobów zależnych od zapisanych danych. To szczególnie ważne przy płatnościach i mailach.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Job przenosi pracę poza cykl żądania.',
                        'Przekazuj identyfikatory, nie duże obiekty.',
                        'Projektuj joby idempotentnie.',
                        'Worker wymaga nadzoru, a failed jobs — obsługi.'
                    ]
                }
            ]
        },
        {
            id: 'm09-l2',
            module: 'm09',
            title: 'Horizon, batch i łańcuchy',
            summary: 'Orkiestracja wielu jobów i widoczność tego, co dzieje się w tle.',
            lead: 'Pojedynczy job jest prosty. Problem zaczyna się, gdy trzeba przetworzyć tysiące rekordów, zagwarantować kolejność albo zobaczyć, które zadania padają. Wtedy potrzebna jest orkiestracja i monitoring.',
            level: 'advanced',
            minutes: 13,
            objectives: [
                'Używać batchy i łańcuchów jobów',
                'Rozumieć, kiedy potrzebny jest Horizon',
                'Dodawać unikalność i limity do jobów',
                'Monitorować kolejki i reagować na awarie'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Więcej niż dispatch',
                    html: '<p><strong>Batch</strong> grupuje wiele jobów i pozwala ustawić akcję po zakończeniu wszystkich (lub po dozwolonej liczbie błędów). <strong>Chain</strong> wykonuje joby po kolei, a błąd przerywa łańcuch. Oba mechanizmy zapisują stan w bazie, więc wymagają migracji <code>job_batches</code> (<code>php artisan queue:batches-table</code>).</p>' +
                        '<p><strong>Horizon</strong> to panel i supervisor dla kolejek Redis. Pokazuje przepustowość, czas oczekiwania, nieudane joby i metryki. Dla aplikacji z wieloma kolejkami i workerami to praktycznie standard. Dla małej aplikacji na <code>database</code> wystarczy <code>queue:work</code> i logi.</p>' +
                        '<p>Joby można ograniczać: <code>ShouldBeUnique</code> zapobiega duplikatom, a <code>RateLimited</code> ogranicza liczbę uruchomień w czasie. To ważne przy integracjach z API, które mają limity. Ustawiaj też priorytety kolejek — płatności nie powinny czekać za generowaniem miniatur.</p>'
                },
                {
                    kind: 'code',
                    title: 'Batch importu z obsługą błędów',
                    file: 'app/Http/Controllers/ImportController.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Http\Controllers;

use App\Jobs\ImportRow;
use Illuminate\Bus\Batch;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Bus;
use Throwable;

class ImportController extends Controller
{
    public function store(Request $request)
    {
        $rows = $request->validate([
            'rows' => ['required', 'array', 'max:5000'],
        ])['rows'];

        $batch = Bus::batch(
            collect($rows)->map(fn ($row) => new ImportRow($row))->all()
        )
            ->allowFailures()
            ->onQueue('imports')
            ->then(function (Batch $batch) {
                // wszystkie joby zakończone
            })
            ->catch(function (Batch $batch, Throwable $e) {
                // pierwszy błąd
            })
            ->finally(function (Batch $batch) {
                // zawsze na końcu
            })
            ->dispatch();

        return response()->json([
            'batch_id' => $batch->id,
            'total' => $batch->totalJobs,
        ], 202);
    }
}`,
                    notes: [
                        { label: 'Bus::batch([...])', text: 'Tworzy grupę jobów. Wszystkie są wysyłane razem i śledzone jako całość.' },
                        { label: 'allowFailures()', text: 'Pozwala batchowi kontynuować mimo błędów. Bez tego pierwszy błąd anuluje resztę.' },
                        { label: 'onQueue(\'imports\')', text: 'Wszystkie joby batcha trafiają do kolejki importów. Worker musi ją obsługiwać.' },
                        { label: 'then / catch / finally', text: 'Callbacki po sukcesie, błędzie i zawsze. Nie wykonuj w nich długiej pracy — to nadal kontekst workera.' },
                        { label: '202 Accepted', text: 'Poprawny status dla operacji przyjętej do przetwarzania. Klient nie dostaje gotowego wyniku.' }
                    ],
                    note: 'Batch z 5000 jobów to 5000 rekordów w kolejce. Rozważ mniejsze partie lub jeden job przetwarzający chunk danych, jeśli narzut jest zbyt duży.'
                },
                {
                    kind: 'code',
                    title: 'Łańcuch i unikalny job',
                    file: 'app/Jobs/PublishPost.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class PublishPost implements ShouldQueue, ShouldBeUnique
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $uniqueFor = 3600;

    public function __construct(
        public readonly int $postId,
    ) {
    }

    public function uniqueId(): string
    {
        return (string) $this->postId;
    }

    public function handle(): void
    {
        // publikacja posta
    }
}`,
                    notes: [
                        { label: 'ShouldBeUnique', text: 'Zapobiega równoległemu wykonaniu joba o tym samym <code>uniqueId</code>. Kolejny dispatch zostanie pominięty.' },
                        { label: '$uniqueFor', text: 'Czas blokady unikalności. Po godzinie ten sam job znów może zostać wysłany.' },
                        { label: 'uniqueId()', text: 'Klucz unikalności. Dla publikacji posta wystarczy identyfikator posta.' },
                        { label: 'Łańcuch', text: 'Do sekwencji użyj <code>Bus::chain([new A, new B])->dispatch()</code>. Błąd jednego joba zatrzyma kolejne.' }
                    ],
                    note: 'Unikalność wymaga wspólnego backendu (Redis, database, memcached). W klastrze z wieloma workerami lokalna pamięć nie wystarczy.'
                },
                {
                    kind: 'table',
                    title: 'Narzędzia orkiestracji',
                    head: ['Narzędzie', 'Zastosowanie', 'Uwaga'],
                    rows: [
                        ['<code>Bus::batch</code>', 'Wiele niezależnych jobów', 'Wymaga tabeli <code>job_batches</code>.'],
                        ['<code>Bus::chain</code>', 'Sekwencja zależnych jobów', 'Błąd przerywa łańcuch.'],
                        ['<code>ShouldBeUnique</code>', 'Zapobiega duplikatom', 'Wymaga wspólnego backendu.'],
                        ['<code>RateLimited</code>', 'Limit uruchomień', 'Dobre dla API z quota.'],
                        ['Horizon', 'Monitoring i supervisor Redis', 'Wymaga Redisa.'],
                        ['<code>queue:monitor</code>', 'Alert o zbyt długiej kolejce', 'Dobre bez Horizon.'],
                        ['Pulse', 'Metryki aplikacji', 'Nie zastępuje monitoringu kolejki.']
                    ],
                    note: 'Zacznij od prostych jobów i <code>queue:work</code>. Batch i Horizon dodawaj, gdy pojawia się realna potrzeba, nie na zapas.'
                },
                {
                    kind: 'callout',
                    tone: 'tip',
                    title: 'Kolejki mają priorytety',
                    html: '<p>Jeden worker domyślnie obsługuje kolejkę <code>default</code>. Jeśli wysyłasz płatności i generowanie miniaturek do tej samej kolejki, płatność może czekać za tysiącem obrazków. Rozdziel kolejki i uruchom workery w odpowiedniej kolejności: <code>queue:work --queue=payments,default,images</code>. To prosta zmiana, która ratuje UX.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Batch grupuje, chain sekwencjonuje.',
                        'Horizon daje monitoring i zarządzanie workerami Redis.',
                        'Unikalność i rate limit chronią przed duplikatami i przeciążeniem.',
                        'Priorytety kolejek są częścią projektu, nie detalem.'
                    ]
                }
            ]
        },
        {
            id: 'm09-l3',
            module: 'm09',
            title: 'Scheduler: zadania cykliczne',
            summary: 'Jedno wpisanie w cronie zamiast dziesiątek linii systemowych.',
            lead: 'Laravel ma wbudowany scheduler. Zamiast dodawać kolejne wpisy do crontab, definiujesz zadania w kodzie. To wersjonowane, testowalne i widoczne w repozytorium.',
            level: 'advanced',
            minutes: 12,
            objectives: [
                'Definiować zadania w <code>routes/console.php</code>',
                'Używać częstotliwości, stref czasowych i warunków',
                'Chronić przed nakładaniem się i wieloma serwerami',
                'Uruchamiać scheduler w produkcji'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Cron uruchamia jedno polecenie',
                    html: '<p>W Laravelu 11/12 zadania cykliczne definiujesz w <code>routes/console.php</code> przez <code>Schedule::command()</code> lub <code>Schedule::call()</code>. W systemie wystarczy jeden wpis cron uruchamiający <code>php artisan schedule:run</code> co minutę. Laravel sam sprawdza, które zadania powinny się teraz wykonać.</p>' +
                        '<p>Zadania mogą być uruchamiane co minutę, godzinę, dzień, w konkretnym dniu tygodnia lub z własnym wyrażeniem cron. Możesz ustawić strefę czasową, warunek <code>when()</code>, <code>withoutOverlapping()</code>, <code>onOneServer()</code> i <code>runInBackground()</code>. To nie kosmetyka — bez tych zabezpieczeń zadanie może nakładać się na siebie lub wykonać się na każdym serwerze klastra.</p>' +
                        '<p>Scheduler nie zastępuje kolejki. Długie zadanie uruchomione bezpośrednio w schedulerze blokuje inne. Lepiej, aby scheduler tylko dispatchował job do kolejki. Wtedy czas wykonania nie wpływa na harmonogram.</p>'
                },
                {
                    kind: 'code',
                    title: 'Zadania cykliczne w kodzie',
                    file: 'routes/console.php',
                    lang: 'php',
                    code: String.raw`<?php

use App\Jobs\SendDailyDigest;
use App\Jobs\SyncExternalOrders;
use Illuminate\Support\Facades\Schedule;

Schedule::job(new SendDailyDigest)->dailyAt('07:00');

Schedule::job(new SyncExternalOrders)
    ->everyFiveMinutes()
    ->withoutOverlapping()
    ->onOneServer()
    ->runInBackground();

Schedule::command('model:prune', ['--model' => [\App\Models\Report::class]])
    ->daily()
    ->at('03:30');

Schedule::call(function () {
    cache()->forget('homepage:stats');
})->hourly();
`,
                    notes: [
                        { label: 'Schedule::job', text: 'Dispatchuje job do kolejki o wyznaczonym czasie. Scheduler nie czeka na jego wykonanie.' },
                        { label: 'dailyAt(\'07:00\')', text: 'Codziennie o 7:00 w strefie czasowej aplikacji. Możesz ustawić <code>timezone()</code> na zadaniu.' },
                        { label: 'withoutOverlapping()', text: 'Nie uruchomi kolejnej instancji, jeśli poprzednia nadal działa. Domyślnie blokada trwa 24 godziny — możesz ją dostosować.' },
                        { label: 'onOneServer()', text: 'W klastrze tylko jeden serwer wykona zadanie. Wymaga wspólnego cache (Redis, database).' },
                        { label: 'runInBackground()', text: 'Uruchamia komendę w tle, więc nie blokuje reszty harmonogramu.' },
                        { label: 'Schedule::call', text: 'Dla bardzo krótkiej operacji. Jeśli rośnie, przenieś do joba lub komendy.' }
                    ],
                    note: 'Nie umieszczaj w schedulerze operacji, które mogą trwać dłużej niż interwał. Zadanie co 5 minut, które trwa 20 minut, bez <code>withoutOverlapping()</code> stworzy kolejkę nakładających się procesów.'
                },
                {
                    kind: 'code',
                    title: 'Jeden wpis w cronie',
                    file: 'crontab',
                    lang: 'bash',
                    code: String.raw`* * * * * cd /var/www/app && php artisan schedule:run >> /dev/null 2>&1`,
                    notes: [
                        { label: '* * * * *', text: 'Cron uruchamia polecenie co minutę. Laravel decyduje, które zadania są teraz due.' },
                        { label: 'cd /var/www/app', text: 'Scheduler musi działać w katalogu projektu, aby znalazł <code>artisan</code> i <code>.env</code>.' },
                        { label: 'schedule:run', text: 'Sprawdza harmonogram i uruchamia należne zadania. Nie uruchamia zadań, które już trwają, jeśli użyto blokad.' },
                        { label: '>> /dev/null', text: 'Odrzuca standardowe wyjście. Logi aplikacji i tak trafiają do <code>storage/logs</code>.' }
                    ],
                    note: 'Na Windows użyj Harmonogramu zadań lub <code>schedule:work</code> w środowisku deweloperskim. W produkcji <code>schedule:work</code> nie jest zalecany — użyj crona lub supervisora.'
                },
                {
                    kind: 'table',
                    title: 'Częstotliwości i zabezpieczenia',
                    head: ['Metoda', 'Znaczenie', 'Uwaga'],
                    rows: [
                        ['<code>everyMinute()</code>', 'Co minutę', 'Upewnij się, że zadanie jest krótkie.'],
                        ['<code>everyFiveMinutes()</code>', 'Co 5 minut', 'Dobre dla synchronizacji.'],
                        ['<code>hourly()</code>', 'O pełnej godzinie', 'Strefa czasowa aplikacji.'],
                        ['<code>dailyAt(\'07:00\')</code>', 'Codziennie o 7:00', 'Można ustawić <code>timezone()</code>.'],
                        ['<code>weeklyOn(1, \'08:00\')</code>', 'W poniedziałek o 8:00', 'Numer dnia tygodnia.'],
                        ['<code>withoutOverlapping()</code>', 'Blokada nakładania', 'Można ustawić czas blokady.'],
                        ['<code>onOneServer()</code>', 'Tylko jeden serwer', 'Wymaga wspólnego cache.'],
                        ['<code>when()</code>', 'Warunek uruchomienia', 'Nie wykonuje się, gdy false.'],
                        ['<code>environments()</code>', 'Tylko wybrane środowiska', 'Nie ukrywaj w ten sposób sekretów.']
                    ],
                    note: '<code>schedule:list</code> pokazuje zadania i następne uruchomienia, a <code>schedule:test</code> pozwala uruchomić wybrane zadanie bez czekania.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Scheduler nie jest workerem',
                    html: '<p>Jeśli zadanie trwa 30 minut i jest uruchamiane co 5 minut bez blokady, powstanie sześć równoległych procesów. Jeśli zadanie wysyła maile bez kolejki, może przeciążyć skrzynkę. Scheduler powinien dispatchować joby, a nie wykonywać ciężką pracę w procesie harmonogramu. <code>withoutOverlapping()</code> to minimum, nie pełne rozwiązanie.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Jeden cron uruchamia <code>schedule:run</code> co minutę.',
                        'Zadania definiuj w kodzie, nie w crontabie.',
                        'Używaj <code>withoutOverlapping</code> i <code>onOneServer</code>.',
                        'Scheduler powinien dispatchować joby, nie blokować się długą pracą.'
                    ]
                }
            ]
        },
        {
            id: 'm09-l4',
            module: 'm09',
            title: 'Cache i blokady atomowe',
            summary: 'Szybsze odczyty, świeże dane i ochrona przed wyścigiem.',
            lead: 'Cache potrafi zmniejszyć obciążenie bazy o rząd wielkości, ale potrafi też serwować nieaktualne dane i tworzyć wyścigi przy odświeżaniu. Trzeba wiedzieć, co cache\'ować i kiedy unieważniać.',
            level: 'advanced',
            minutes: 14,
            objectives: [
                'Używać <code>remember</code> i <code>rememberForever</code>',
                'Rozumieć problem cache stampede',
                'Unieważniać cache przy zapisie',
                'Stosować blokady atomowe do operacji krytycznych'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Cache to kopia, nie źródło prawdy',
                    html: '<p>Cache przechowuje wynik kosztownej operacji pod kluczem. <code>Cache::remember(\'key\', 3600, fn () => ...)</code> sprawdza, czy wartość istnieje; jeśli nie, wykonuje funkcję i zapisuje wynik na godzinę. To wygodne, ale wprowadza trzy problemy: nieaktualność, rozmiar i współbieżność.</p>' +
                        '<p><strong>Nieaktualność</strong> rozwiązujesz przez unieważnianie przy zapisie lub krótki TTL. Nie ma uniwersalnego TTL — dane produktu mogą żyć 5 minut, a licznik odwiedzin 10 sekund. <strong>Cache stampede</strong> to sytuacja, w której wiele żądań jednocześnie nie znajduje klucza i wszystkie wykonują ciężkie zapytanie. Blokada atomowa pozwala jednemu żądaniu odświeżyć cache, a reszcie poczekać.</p>' +
                        '<p><strong>Blokady</strong> (<code>Cache::lock</code>) przydają się też do operacji, które nie mogą się nakładać: wysyłki raportu, synchronizacji, rezerwacji. Wymagają wspólnego backendu, który wspiera atomowe operacje — Redis, Memcached, database. Sterownik <code>file</code> nie jest dobry do blokad w klastrze.</p>'
                },
                {
                    kind: 'code',
                    title: 'Cache z unieważnianiem',
                    file: 'app/Services/HomepageStats.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Services;

use App\Models\Order;
use App\Models\User;
use Illuminate\Support\Facades\Cache;

class HomepageStats
{
    public function get(): array
    {
        return Cache::remember('homepage:stats', now()->addMinutes(5), function () {
            return [
                'users' => User::count(),
                'orders' => Order::where('status', 'paid')->count(),
                'revenue' => Order::where('status', 'paid')->sum('total'),
            ];
        });
    }

    public function forget(): void
    {
        Cache::forget('homepage:stats');
    }
}`,
                    notes: [
                        { label: 'Cache::remember', text: 'Zwraca wartość z cache lub wykonuje funkcję i zapisuje wynik. Klucz powinien być unikalny i opisowy.' },
                        { label: 'addMinutes(5)', text: 'TTL. Krótszy dla danych, które mogą się często zmieniać; dłuższy dla stabilnych.' },
                        { label: 'Agregacje', text: 'Trzy zapytania do bazy wykonają się tylko przy zimnym cache. To główny zysk.' },
                        { label: 'forget()', text: 'Ręczne unieważnienie. Wywołaj po operacji, która zmienia dane, np. po nowym zamówieniu.' }
                    ],
                    note: 'Nie cache\'uj danych specyficznych dla użytkownika pod globalnym kluczem. <code>homepage:stats</code> jest wspólne dla wszystkich; koszyk użytkownika musi mieć klucz z ID.'
                },
                {
                    kind: 'code',
                    title: 'Blokada atomowa',
                    file: 'app/Actions/SyncPrices.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Actions;

use Illuminate\Support\Facades\Cache;

class SyncPrices
{
    public function handle(): bool
    {
        $lock = Cache::lock('sync:prices', 120);

        if (! $lock->get()) {
            return false;
        }

        try {
            // synchronizacja cen
            return true;
        } finally {
            $lock->release();
        }
    }
}`,
                    notes: [
                        { label: 'Cache::lock(\'sync:prices\', 120)', text: 'Tworzy blokadę na 120 sekund. Jeśli inny proces ją trzyma, <code>get()</code> zwróci false.' },
                        { label: 'if (! $lock->get())', text: 'Kończy operację, zamiast czekać. W innym scenariuszu możesz użyć <code>block(10)</code>, aby poczekać.' },
                        { label: 'try / finally', text: 'Zwalnia blokadę nawet przy wyjątku. Bez tego blokada wygaśnie dopiero po TTL.' },
                        { label: 'release()', text: 'Zwalnia blokadę natychmiast. Blokada i tak wygaśnie po 120 sekundach, jeśli proces padnie.' }
                    ],
                    note: 'Blokada nie jest transakcją. Nie chroni danych w bazie przed równoległym zapisem — do tego służą transakcje i <code>lockForUpdate</code>. Chroni przed równoległym wykonaniem tego samego procesu.'
                },
                {
                    kind: 'table',
                    title: 'Sterowniki cache',
                    head: ['Sterownik', 'Zalety', 'Wady'],
                    rows: [
                        ['<code>file</code>', 'Zero konfiguracji, lokalnie wygodny', 'Słaby w klastrze, brak tagów i dobrych blokad.'],
                        ['<code>database</code>', 'Prosty, wspólny dla serwerów', 'Wolniejszy, obciąża bazę.'],
                        ['<code>redis</code>', 'Szybki, tagi, blokady, Horizon', 'Wymaga utrzymania Redisa.'],
                        ['<code>memcached</code>', 'Szybki, prosty', 'Brak trwałości, ograniczenia rozmiaru.'],
                        ['<code>array</code>', 'Izolowany, do testów', 'Znika po żądaniu.']
                    ],
                    note: '<code>Cache::tags()</code> działają tylko na sterownikach, które wspierają tagowanie (Redis, Memcached). Na <code>file</code> i <code>database</code> rzucą błąd.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Cache nie naprawi złego zapytania',
                    html: '<p>Jeśli zapytanie trwa 5 sekund, cache sprawi, że pierwsze żądanie nadal będzie wolne, a przy wygaśnięciu klucza znowu. Cache to optymalizacja, nie zamiennik indeksów. Najpierw popraw zapytanie i model danych, potem dodaj cache dla powtarzalnych odczytów. Inaczej ukrywasz problem i zwiększasz złożoność.</p>'
                },
                {
                    kind: 'checklist',
                    title: 'Zanim przejdziesz dalej',
                    items: [
                        'Klucz cache jest unikalny i opisowy.',
                        'Wiem, kiedy unieważnić cache po zapisie.',
                        'Rozumiem ryzyko cache stampede.',
                        'Blokady atomowe stosuję tylko na wspólnym backendzie.'
                    ]
                }
            ]
        }
    ]);
})(window.LARAVELQUEST);
