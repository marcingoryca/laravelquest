/* Moduł 06 — Baza danych i migracje */
(function (LQ) {
    'use strict';

    LQ.addLessons([
        {
            id: 'm06-l1',
            module: 'm06',
            title: 'Migracje: schemat jako kod',
            summary: 'Wersjonowanie tabel, kluczy i zmian bez ręcznego klikania w bazie.',
            lead: 'Migracja to plik PHP, który opisuje zmianę schematu. Dzięki temu każdy członek zespołu i każde środowisko mogą odtworzyć tę samą bazę jedną komendą. Ręczne zmiany w phpMyAdmin nie są wersjonowane.',
            level: 'core',
            minutes: 14,
            objectives: [
                'Czytać i pisać migrację z metodami <code>up</code> i <code>down</code>',
                'Dobierać typy kolumn i klucze obce',
                'Rozumieć kolejność migracji i zachowanie na produkcji',
                'Bezpiecznie używać <code>migrate:fresh</code> i <code>rollback</code>'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Jedna zmiana, jeden plik',
                    html: '<p>Migracja ma dwie metody: <code>up()</code> wykonuje zmianę, a <code>down()</code> ją cofa. Laravel zapisuje wykonane migracje w tabeli <code>migrations</code>, więc wie, które już zastosowano. Nazwa pliku zaczyna się od znacznika czasu, co ustala kolejność wykonania.</p>' +
                        '<p>Schemat budujesz przez <code>Schema::create()</code> i <code>Schema::table()</code>. Kolumny mają typy: <code>string</code>, <code>text</code>, <code>integer</code>, <code>boolean</code>, <code>decimal</code>, <code>json</code>, <code>timestamp</code>. Klucze obce dodajesz przez <code>foreignId()->constrained()</code>. To nie tylko wygoda — baza wymusi integralność, jeśli użyjesz constraints.</p>' +
                        '<p>Migracje powinny być niezmienialne po wdrożeniu. Jeśli poprawiasz tabelę, dodaj nową migrację zamiast edytować starą. Wyjątkiem jest projekt lokalny, w którym nikt jeszcze nie pracuje na wspólnej bazie. Na produkcji zmiana istniejącej migracji nie zostanie ponownie wykonana.</p>'
                },
                {
                    kind: 'code',
                    title: 'Migracja tabeli postów',
                    file: 'database/migrations/2026_01_10_120000_create_posts_table.php',
                    lang: 'php',
                    code: String.raw`<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title', 120);
            $table->string('slug', 140)->unique();
            $table->text('excerpt')->nullable();
            $table->longText('body');
            $table->string('status', 20)->default('draft')->index();
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('posts');
    }
};`,
                    notes: [
                        { label: '$table->id()', text: 'Tworzy klucz główny <code>bigIncrements</code>. Dla UUID użyj <code>uuid(\'id\')->primary()</code> i odpowiedniego casta w modelu.' },
                        { label: 'foreignId(...)->constrained()', text: 'Tworzy kolumnę <code>user_id</code> i klucz obcy do <code>users.id</code>. <code>cascadeOnDelete</code> usuwa posty po usunięciu użytkownika.' },
                        { label: 'slug()->unique()', text: 'Dodaje unikalny indeks. Bez niego dwa posty mogą mieć ten sam slug, a route model binding zwróci nieprzewidywalny wynik.' },
                        { label: 'status()->default()->index()', text: 'Wartość domyślna i indeks pod filtrowanie. Indeks na statusie ma sens, jeśli często filtrujesz po nim.' },
                        { label: 'timestamps() / softDeletes()', text: 'Dodaje <code>created_at</code>, <code>updated_at</code> oraz <code>deleted_at</code>. Soft deletes wymaga też traitu w modelu.' }
                    ],
                    note: 'Nie dodawaj indeksu do każdej kolumny „na wszelki wypadek”. Indeks przyspiesza odczyt, ale spowalnia zapis i zajmuje miejsce. Indeksuj kolumny, po których naprawdę filtrujesz, sortujesz i łączysz.'
                },
                {
                    kind: 'table',
                    title: 'Komendy migracji',
                    head: ['Komenda', 'Działanie', 'Kiedy używać'],
                    rows: [
                        ['<code>migrate</code>', 'Wykonuje niezastosowane migracje', 'Po każdej zmianie schematu.'],
                        ['<code>migrate:status</code>', 'Pokazuje, które migracje czekają', 'Diagnostyka środowiska.'],
                        ['<code>migrate:rollback</code>', 'Cofa ostatnią partię', 'Lokalnie, przy błędzie.'],
                        ['<code>migrate:reset</code>', 'Cofa wszystkie migracje', 'Tylko lokalnie i świadomie.'],
                        ['<code>migrate:refresh</code>', 'Reset + migrate', 'Lokalne odtworzenie bazy.'],
                        ['<code>migrate:fresh</code>', 'Usuwa wszystkie tabele i migruje od zera', 'Tylko lokalnie/testy.'],
                        ['<code>migrate:fresh --seed</code>', 'Fresh + seedery', 'Świeże dane demonstracyjne.'],
                        ['<code>migrate --force</code>', 'Wymusza na produkcji', 'W pipeline, świadomie.']
                    ],
                    note: '<code>migrate:fresh</code> nie uruchamia <code>down()</code> — po prostu usuwa tabele. To szybkie, ale nieodwracalne. Na produkcji nigdy nie uruchamiaj go bez kopii zapasowej.'
                },
                {
                    kind: 'code',
                    title: 'Dodanie kolumny w nowej migracji',
                    file: 'database/migrations/2026_02_01_090000_add_featured_to_posts_table.php',
                    lang: 'php',
                    code: String.raw`<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('posts', function (Blueprint $table) {
            $table->boolean('is_featured')->default(false)->after('status');
            $table->index(['status', 'published_at']);
        });
    }

    public function down(): void
    {
        Schema::table('posts', function (Blueprint $table) {
            $table->dropIndex(['status', 'published_at']);
            $table->dropColumn('is_featured');
        });
    }
};`,
                    notes: [
                        { label: 'Schema::table', text: 'Modyfikuje istniejącą tabelę. <code>create</code> służy do nowych tabel, <code>table</code> do zmian.' },
                        { label: 'default(false)', text: 'Istniejące wiersze dostaną wartość domyślną. Bez niej kolumna NOT NULL na niepustej tabeli może zablokować migrację.' },
                        { label: 'after(\'status\')', text: 'Kolejność kolumny. Obsługiwane przez MySQL; inne bazy mogą ignorować. Nie opieraj logiki na kolejności kolumn.' },
                        { label: 'index([...])', text: 'Indeks złożony pod zapytania filtrujące po statusie i dacie. Kolejność kolumn w indeksie ma znaczenie.' },
                        { label: 'down()', text: 'Cofa zmiany w odwrotnej kolejności. Musi być możliwe do wykonania, jeśli chcesz używać rollbacku.' }
                    ],
                    note: 'Na dużych tabelach dodanie kolumny z wartością domyślną lub indeksu może zablokować zapisy. W produkcji planuj migracje w oknie serwisowym albo używaj narzędzi online DDL.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Nie edytuj wdrożonych migracji',
                    html: '<p>Po uruchomieniu migracji na produkcji jej suma kontrolna nie jest śledzona w prosty sposób, ale Laravel nie wykona jej ponownie. Jeśli zmienisz plik, środowisko deweloperskie może wyglądać inaczej niż produkcja. Zawsze dodawaj nową migrację. Wyjątek: projekt jednorozwojowy, w którym baza jest odtwarzana od zera i nikt nie ma danych, których nie można stracić.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Migracja to wersjonowana zmiana schematu.',
                        'Po wdrożeniu dodawaj nowe migracje, nie edytuj starych.',
                        'Klucze obce i indeksy to część projektu bazy, nie dodatek.',
                        '<code>migrate:fresh</code> jest destrukcyjne.'
                    ]
                }
            ]
        },
        {
            id: 'm06-l2',
            module: 'm06',
            title: 'Seedery i fabryki',
            summary: 'Powtarzalne dane demonstracyjne i testowe bez ręcznego klikania.',
            lead: 'Seedery wypełniają bazę danymi startowymi. Fabryki tworzą realistyczne rekordy na potrzeby testów i demo. Razem pozwalają odtworzyć środowisko od zera w kilka sekund.',
            level: 'core',
            minutes: 13,
            objectives: [
                'Utworzyć fabrykę z polami i stanami',
                'Powiązać fabryki relacjami',
                'Użyć seedera do danych startowych',
                'Ochronić produkcję przed przypadkowym seedowaniem'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Fabryka opisuje rekord, nie scenariusz',
                    html: '<p>Fabryka to klasa z metodą <code>definition()</code>, która zwraca domyślne wartości pól. Wywołanie <code>Post::factory()->create()</code> tworzy i zapisuje rekord. <code>make()</code> tworzy model bez zapisu, a <code>count(10)</code> — wiele rekordów. Fabryki korzystają z Faker, więc dane wyglądają realistycznie, ale są deterministyczne w granicach konfiguracji.</p>' +
                        '<p><strong>Stany</strong> (<code>published()</code>, <code>draft()</code>) opisują warianty. Zamiast kopiować definicję, nadpisujesz wybrane pola. Relacje tworzysz przez <code>for()</code> lub <code>has()</code>. To czytelniejsze niż ręczne ustawianie <code>user_id</code> i tworzenie powiązanych rekordów w złej kolejności.</p>' +
                        '<p>Seeder uruchamia fabryki lub jawne dane startowe. <code>DatabaseSeeder</code> jest punktem wejścia. Na produkcji seedery powinny być idempotentne i ostrożne: nie mogą usuwać danych użytkowników. Dane demo trzymaj w osobnym seederze i uruchamiaj go tylko lokalnie.</p>'
                },
                {
                    kind: 'code',
                    title: 'Fabryka postów ze stanami',
                    file: 'database/factories/PostFactory.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class PostFactory extends Factory
{
    public function definition(): array
    {
        $title = fake()->sentence(6);

        return [
            'user_id' => User::factory(),
            'title' => $title,
            'slug' => Str::slug($title) . '-' . fake()->unique()->numberBetween(1000, 9999),
            'excerpt' => fake()->paragraph(),
            'body' => fake()->paragraphs(4, true),
            'status' => 'draft',
            'published_at' => null,
        ];
    }

    public function published(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'published',
            'published_at' => now()->subDays(fake()->numberBetween(1, 30)),
        ]);
    }
}`,
                    notes: [
                        { label: 'User::factory()', text: 'Fabryka tworzy powiązanego użytkownika, jeśli nie został podany. To wygodne, ale w testach często lepiej przekazać istniejącego użytkownika.' },
                        { label: 'Str::slug($title) . ...', text: 'Slug musi być unikalny. Losowy suffix zmniejsza ryzyko kolizji przy wielu rekordach.' },
                        { label: 'status => draft', text: 'Domyślny wariant jest bezpieczny. Publikacja to świadomy stan, nie przypadkowa wartość.' },
                        { label: 'published(): static', text: 'Stan nadpisuje wybrane pola. Wywołanie <code>Post::factory()->published()->create()</code> jest czytelne w testach.' }
                    ],
                    note: 'Nie używaj <code>now()</code> bez zamrożenia czasu w testach, jeśli sprawdzasz konkretne daty. <code>$this->travelTo()</code> lub <code>Carbon::setTestNow()</code> dają powtarzalność.'
                },
                {
                    kind: 'code',
                    title: 'Seeder z relacjami',
                    file: 'database/seeders/DatabaseSeeder.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace Database\Seeders;

use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->environment('production')) {
            return;
        }

        $admin = User::factory()->create([
            'name' => 'Admin',
            'email' => 'admin@example.com',
        ]);

        Post::factory()
            ->count(30)
            ->for($admin)
            ->published()
            ->create();

        Post::factory()
            ->count(10)
            ->for($admin)
            ->create();
    }
}`,
                    notes: [
                        { label: 'environment(\'production\')', text: 'Seeder nie robi nic na produkcji. To prosta ochrona przed przypadkowym uruchomieniem danych demo.' },
                        { label: 'User::factory()->create([...])', text: 'Nadpisuje wybrane pola. Pozostałe pochodzą z definicji fabryki.' },
                        { label: 'for($admin)', text: 'Ustawia relację <code>belongsTo</code> na wskazany model. Wszystkie posty należą do admina.' },
                        { label: 'count(30)', text: 'Tworzy 30 rekordów. Każdy przechodzi przez fabrykę, więc ma unikalne dane.' }
                    ],
                    note: 'Na produkcji używaj osobnego seedera tylko dla danych słownikowych (role, statusy, ustawienia), który jest idempotentny przez <code>firstOrCreate</code>.'
                },
                {
                    kind: 'table',
                    title: 'Fabryki: najważniejsze metody',
                    head: ['Metoda', 'Efekt', 'Uwaga'],
                    rows: [
                        ['<code>make()</code>', 'Model bez zapisu', 'Szybsze testy jednostkowe.'],
                        ['<code>create()</code>', 'Model zapisany w bazie', 'Wymaga migracji i połączenia.'],
                        ['<code>count(n)</code>', 'Kolekcja n modeli', 'Działa z <code>make</code> i <code>create</code>.'],
                        ['<code>state([...])</code>', 'Nadpisuje atrybuty', 'Definicja wariantu.'],
                        ['<code>for($model)</code>', 'Ustawia belongsTo', 'Czytelniejsze niż ręczny klucz.'],
                        ['<code>has(Comment::factory()->count(3))</code>', 'Tworzy relację hasMany', 'Kolejność zapisu jest automatyczna.'],
                        ['<code>sequence()</code>', 'Różne wartości w serii', 'Np. rosnące numery.'],
                        ['<code>afterMaking()</code>', 'Hook po utworzeniu obiektu', 'Zaawansowane scenariusze.']
                    ],
                    note: 'W testach najczęściej wystarczy <code>create()</code> i jeden jawny model. Nadmierne fabrykowanie ukrywa, co tak naprawdę jest potrzebne do testu.'
                },
                {
                    kind: 'callout',
                    tone: 'why',
                    title: 'Dane też są kodem',
                    html: '<p>Jeśli dane startowe istnieją tylko w czyjejś lokalnej bazie, nowy członek zespołu nie odtworzy środowiska. Seeder i fabryka opisują je w repozytorium. To szczególnie ważne przy testach: test, który zakłada „użytkownik ID 1”, jest kruchy. Test, który tworzy fabrykę, jest niezależny od kolejności i stanu bazy.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Fabryka opisuje domyślny rekord, stan — wariant.',
                        'Relacje w fabrykach ustawiaj przez <code>for()</code> i <code>has()</code>.',
                        'Seeder danych demo nie powinien działać na produkcji.',
                        'Testy powinny tworzyć własne dane, nie zakładać stanu bazy.'
                    ]
                }
            ]
        },
        {
            id: 'm06-l3',
            module: 'm06',
            title: 'Indeksy, integralność i transakcje',
            summary: 'Jak baza chroni dane, gdy aplikacja zawiedzie.',
            lead: 'Aplikacja może mieć błąd, ale baza nie powinna zostawić danych w połowie zapisanych. Klucze obce, unique, transakcje i blokady to mechanizmy, które działają nawet wtedy, gdy kod nie jest idealny.',
            level: 'core',
            minutes: 15,
            objectives: [
                'Dobierać indeksy do realnych zapytań',
                'Egzekwować integralność przez klucze obce i unique',
                'Używać transakcji i rozumieć izolację',
                'Rozpoznać ryzyko deadlocka i długich blokad'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Indeks to struktura, nie magia',
                    html: '<p>Indeks przyspiesza wyszukiwanie kosztem miejsca i czasu zapisu. Indeks złożony działa jak książka telefoniczna: najpierw sortuje po pierwszej kolumnie, potem po drugiej. Dlatego kolejność kolumn ma znaczenie. Indeks na <code>(status, published_at)</code> pomoże zapytaniu filtrującemu po statusie i dacie, ale nie zapytaniu filtrującemu tylko po dacie, jeśli status nie jest w warunku.</p>' +
                        '<p><strong>Klucz obcy</strong> egzekwuje, że <code>posts.user_id</code> wskazuje istniejącego użytkownika. Bez niego można zapisać osierocony rekord, który wygląda poprawnie, dopóki nie spróbujesz go wyświetlić. <strong>Unique</strong> chroni przed duplikatami na poziomie bazy — aplikacyjna walidacja może zostać ominięta przez wyścig.</p>' +
                        '<p><strong>Transakcja</strong> grupuje operacje w całość: albo wszystkie się udadzą, albo żadna. <code>DB::transaction()</code> automatycznie wycofa zmiany po wyjątku. To nie zastępuje walidacji ani blokad — jeśli dwie transakcje modyfikują ten sam wiersz, mogą się zablokować lub nadpisać. O tym decyduje izolacja i <code>lockForUpdate()</code>.</p>'
                },
                {
                    kind: 'code',
                    title: 'Indeksy i klucze w migracji',
                    file: 'database/migrations/2026_03_01_100000_create_orders_table.php',
                    lang: 'php',
                    code: String.raw`<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->restrictOnDelete();
            $table->string('number', 32)->unique();
            $table->string('status', 20)->index();
            $table->decimal('total', 12, 2);
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'created_at']);
            $table->index(['status', 'paid_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};`,
                    notes: [
                        { label: 'unique()', text: 'Gwarantuje unikalny numer zamówienia. Nawet jeśli aplikacja ma błąd, baza nie pozwoli utworzyć duplikatu.' },
                        { label: 'restrictOnDelete()', text: 'Nie pozwala usunąć użytkownika, który ma zamówienia. To bezpieczniejsze niż kaskadowe usuwanie historii finansowej.' },
                        { label: 'decimal(12, 2)', text: 'Precyzyjna kwota. Nie używaj <code>float</code> do pieniędzy.' },
                        { label: 'index([\'user_id\', \'created_at\'])', text: 'Indeks złożony pod historię zamówień użytkownika sortowaną po dacie. Kolejność kolumn odpowiada typowemu zapytaniu.' },
                        { label: 'index([\'status\', \'paid_at\'])', text: 'Indeks pod raporty i kolejki zadań filtrujące po statusie i dacie płatności.' }
                    ],
                    note: 'Każdy dodatkowy indeks zwiększa koszt INSERT/UPDATE. Przed dodaniem sprawdź, czy zapytanie naprawdę go potrzebuje i czy nie wystarczy indeks złożony.'
                },
                {
                    kind: 'code',
                    title: 'Transakcja z blokadą wiersza',
                    file: 'app/Actions/ReserveStock.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Actions;

use App\Models\Product;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class ReserveStock
{
    public function handle(int $productId, int $quantity): void
    {
        DB::transaction(function () use ($productId, $quantity) {
            $product = Product::query()
                ->lockForUpdate()
                ->findOrFail($productId);

            if ($product->stock < $quantity) {
                throw new RuntimeException('Brak wystarczającego stanu.');
            }

            $product->decrement('stock', $quantity);
        }, attempts: 3);
    }
}`,
                    notes: [
                        { label: 'DB::transaction', text: 'Wszystkie operacje wewnątrz są atomowe. Jeśli wystąpi wyjątek, zmiany zostaną wycofane.' },
                        { label: 'lockForUpdate()', text: 'Blokuje wiersz do końca transakcji. Inna transakcja nie odczyta go do modyfikacji, więc stan nie zostanie nadpisany.' },
                        { label: 'findOrFail', text: 'Brak produktu kończy transakcję wyjątkiem. To poprawne — nie chcemy rezerwować nieistniejącego zasobu.' },
                        { label: 'throw new RuntimeException', text: 'Przerywa transakcję i wycofuje ewentualne wcześniejsze zmiany. Wyjątek powinien zostać obsłużony wyżej.' },
                        { label: 'attempts: 3', text: 'Laravel ponowi transakcję, jeśli wystąpi deadlock. To nie zastępuje poprawnego projektowania blokad, ale zwiększa odporność.' }
                    ],
                    note: 'Nie trzymaj transakcji otwartej podczas wywołań HTTP, wysyłki maila ani długich obliczeń. Blokady trwają wtedy dłużej i zwiększają ryzyko deadlocka.'
                },
                {
                    kind: 'table',
                    title: 'Mechanizmy integralności',
                    head: ['Mechanizm', 'Chroni przed', 'Koszt'],
                    rows: [
                        ['<code>foreign key</code>', 'Osieroconymi rekordami', 'Spowalnia zapis, wymaga planowania migracji.'],
                        ['<code>unique</code>', 'Duplikatami', 'Odrzuca zapis, wymaga obsługi wyjątku.'],
                        ['<code>not null</code>', 'Brakującymi wartościami', 'Wymaga wartości domyślnej lub backfillu.'],
                        ['<code>check</code>', 'Niepoprawnymi zakresami', 'Obsługa zależy od bazy.'],
                        ['<code>transaction</code>', 'Częściowym zapisem', 'Trzyma blokady, może powodować deadlocki.'],
                        ['<code>lockForUpdate</code>', 'Wyścigiem przy odczycie i zapisie', 'Blokuje wiersze, zmniejsza współbieżność.'],
                        ['<code>unique index</code>', 'Wyścigiem na poziomie aplikacji', 'Odrzuca duplikat, trzeba go obsłużyć.']
                    ],
                    note: 'Integralność egzekwuj w bazie, a walidację i komunikaty w aplikacji. To dwie warstwy: baza jest ostatnią linią obrony, aplikacja — pierwszą.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Długie transakcje zabijają przepustowość',
                    html: '<p>Transakcja, która trwa kilka sekund, blokuje wiersze i może zmusić inne żądania do czekania. Nie wysyłaj maili, nie wołaj zewnętrznego API i nie generuj PDF w środku transakcji. Wykonaj krótką operację bazodanową, zatwierdź, a efekty uboczne przenieś do kolejki lub zdarzenia po commicie.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Indeks dobieraj do zapytania, nie do liczby kolumn.',
                        'Klucz obcy i unique chronią dane na poziomie bazy.',
                        'Transakcja zapewnia atomowość, ale nie rozwiązuje wyścigów.',
                        'Krótkie transakcje i kolejki po commicie to podstawa skalowania.'
                    ]
                }
            ]
        },
        {
            id: 'm06-l4',
            module: 'm06',
            title: 'Query builder i wydajność zapytań',
            summary: 'Agregacje, joiny, strumieniowanie i mierzenie zamiast zgadywania.',
            lead: 'Eloquent jest wygodny, ale nie zawsze najlepszy. Raporty, migracje danych i operacje wsadowe często wymagają query buildera. Klucz to wiedzieć, kiedy zejść niżej i jak sprawdzić, co naprawdę wykonuje baza.',
            level: 'core',
            minutes: 14,
            objectives: [
                'Budować zapytania przez <code>DB::table()</code>',
                'Łączyć tabele i agregować dane',
                'Przetwarzać duże zbiory przez <code>chunkById</code> i <code>cursor</code>',
                'Diagnozować zapytania przez <code>toSql</code>, <code>DB::listen</code> i plan zapytania'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Kiedy query builder jest lepszy',
                    html: '<p>Query builder zwraca obiekty <code>stdClass</code> lub tablice, nie modele. Nie ma relacji, castów ani zdarzeń modelu. Dzięki temu jest lżejszy i prostszy w agregacjach. Jeśli potrzebujesz tylko sumy, liczby rekordów albo złączenia trzech tabel do raportu, tworzenie modeli to nadmiar.</p>' +
                        '<p>Joiny w Eloquencie są możliwe, ale przy złożonych raportach szybko stają się nieczytelne. Query builder pozwala pisać <code>selectRaw</code>, <code>groupBy</code>, <code>having</code> i <code>orderByRaw</code> bez walki z konwencjami modelu. Nadal pamiętaj o bindings — nigdy nie wstawiaj danych użytkownika bezpośrednio do SQL-a.</p>' +
                        '<p>Przy dużych zbiorach <code>get()</code> ładuje wszystko do pamięci. <code>chunkById()</code> przetwarza partiami po kluczu, a <code>cursor()</code> strumieniuje rekordy. Oba mają zastosowanie w migracjach danych, eksportach i zadaniach w tle, nie w zwykłym widoku.</p>'
                },
                {
                    kind: 'code',
                    title: 'Raport sprzedaży bez modeli',
                    file: 'app/Http/Controllers/SalesReportController.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SalesReportController extends Controller
{
    public function index(Request $request)
    {
        $from = $request->date('from') ?? now()->startOfMonth();
        $to = $request->date('to') ?? now();

        $rows = DB::table('orders')
            ->join('users', 'users.id', '=', 'orders.user_id')
            ->selectRaw('users.name as customer, COUNT(*) as orders, SUM(orders.total) as revenue')
            ->whereBetween('orders.paid_at', [$from, $to])
            ->where('orders.status', 'paid')
            ->groupBy('users.id', 'users.name')
            ->havingRaw('SUM(orders.total) > ?', [0])
            ->orderByDesc('revenue')
            ->paginate(25);

        return view('reports.sales', compact('rows', 'from', 'to'));
    }
}`,
                    notes: [
                        { label: 'join', text: 'Łączy zamówienia z użytkownikami. W query builderze sam podajesz warunek połączenia — nie ma konwencji relacji.' },
                        { label: 'selectRaw', text: 'Agreguje kolumny. Aliasy (<code>customer</code>, <code>orders</code>, <code>revenue</code>) są używane w wyniku i sortowaniu.' },
                        { label: 'whereBetween', text: 'Filtruje zakres dat. Upewnij się, że kolumna jest typu daty i ma indeks, jeśli raport jest częsty.' },
                        { label: 'groupBy', text: 'Grupuje po użytkowniku. W niektórych bazach trzeba pogrupować po wszystkich nieagregowanych kolumnach.' },
                        { label: 'havingRaw', text: 'Warunek na agregacie. Bindings <code>[0]</code> chronią przed wstrzyknięciem, nawet jeśli wartość pochodzi od użytkownika.' },
                        { label: 'paginate', text: 'Działa też na query builderze. Dla dużych offsetów rozważ <code>cursorPaginate</code>.' }
                    ],
                    note: 'Raporty mogą wymagać indeksu na <code>paid_at</code> i <code>status</code>. Zanim dodasz, sprawdź plan zapytania — czasem lepszy jest indeks złożony lub zmaterializowany widok.'
                },
                {
                    kind: 'code',
                    title: 'Przetwarzanie dużego zbioru',
                    file: 'app/Console/Commands/RecalculateTotals.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class RecalculateTotals extends Command
{
    protected $signature = 'orders:recalculate';

    protected $description = 'Przelicza sumy zamówień partiami';

    public function handle(): int
    {
        DB::table('orders')
            ->select('id', 'total')
            ->orderBy('id')
            ->chunkById(500, function ($orders) {
                foreach ($orders as $order) {
                    DB::table('order_summaries')->updateOrInsert(
                        ['order_id' => $order->id],
                        ['total' => $order->total, 'updated_at' => now()],
                    );
                }
            });

        return self::SUCCESS;
    }
}`,
                    notes: [
                        { label: 'chunkById(500, ...)', text: 'Pobiera 500 rekordów, przetwarza, potem kolejne 500. Nie ładuje całej tabeli do pamięci.' },
                        { label: 'orderBy(\'id\')', text: 'Jest wymagane przez <code>chunkById</code>. Bez stabilnej kolejności rekordy mogą zostać pominięte lub przetworzone dwa razy.' },
                        { label: 'updateOrInsert', text: 'Aktualizuje istniejący wiersz lub wstawia nowy. Wymaga unikalnego indeksu na <code>order_id</code>, aby uniknąć duplikatów.' },
                        { label: 'self::SUCCESS', text: 'Kod wyjścia komendy. <code>0</code> oznacza sukces i pozwala schedulerowi oraz pipeline\'owi wykryć błąd.' }
                    ],
                    note: 'Przy migracjach danych rób kopię zapasową i testuj na próbce. Przetwarzanie milionów rekordów w jednej transakcji może zablokować tabelę.'
                },
                {
                    kind: 'table',
                    title: 'Diagnostyka zapytań',
                    head: ['Narzędzie', 'Co pokazuje', 'Kiedy używać'],
                    rows: [
                        ['<code>toSql()</code>', 'SQL z placeholderami', 'Szybki podgląd kształtu zapytania.'],
                        ['<code>getBindings()</code>', 'Wartości placeholderów', 'Gdy SQL wygląda poprawnie, ale wynik nie.'],
                        ['<code>DB::listen()</code>', 'Każde zapytanie i czas', 'Lokalne wykrywanie N+1.'],
                        ['<code>explain</code>', 'Plan wykonania bazy', 'Wolne zapytania i indeksy.'],
                        ['Debugbar', 'Zapytania w kontekście żądania', 'Rozwój aplikacji.'],
                        ['Telescope', 'Historia zapytań i żądań', 'Lokalnie i w stagingu.'],
                        ['Pulse', 'Metryki produkcji', 'Wydajność po wdrożeniu.']
                    ],
                    note: 'Nie zgaduj, które zapytanie jest wolne. Zmierz. Często problemem nie jest pojedynczy SQL, a ich liczba w pętli.'
                },
                {
                    kind: 'callout',
                    tone: 'tip',
                    title: 'Bindings zamiast sklejania',
                    html: '<p><code>DB::select("SELECT * FROM users WHERE email = \'$email\'")</code> to zaproszenie do SQL injection. Używaj <code>DB::select(\'... WHERE email = ?\', [$email])</code>. Query builder robi to domyślnie. Wyjątkiem są nazwy tabel i kolumn, których nie można bindować — takie wartości muszą pochodzić z zamkniętej listy, nigdy od użytkownika.</p>'
                },
                {
                    kind: 'checklist',
                    title: 'Zanim przejdziesz dalej',
                    items: [
                        'Umiem napisać agregację w query builderze z bindings.',
                        'Wiem, kiedy <code>chunkById</code> jest lepszy od <code>get</code>.',
                        'Potrafię sprawdzić SQL przez <code>toSql</code> i plan przez <code>explain</code>.',
                        'Nie sklejam danych użytkownika z SQL-em.'
                    ]
                }
            ]
        }
    ]);
})(window.LARAVELQUEST);
