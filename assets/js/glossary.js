/* LaravelQuest — słownik pojęć z odnośnikami do lekcji */
(function (LQ) {
    'use strict';

    LQ.glossaryCategories = [
        { id: 'all', label: 'Wszystko' },
        { id: 'fundamenty', label: 'Fundamenty' },
        { id: 'http', label: 'HTTP i routing' },
        { id: 'dane', label: 'Dane i Eloquent' },
        { id: 'bezpieczenstwo', label: 'Bezpieczeństwo' },
        { id: 'architektura', label: 'Architektura' },
        { id: 'async', label: 'Tło i wydajność' },
        { id: 'frontend', label: 'Frontend' },
        { id: 'jakosc', label: 'Jakość i produkcja' }
    ];

    LQ.glossary = [
        {
            term: 'Artisan',
            category: 'fundamenty',
            short: 'Wiersz poleceń Laravela: generatory, migracje, diagnostyka.',
            body: `<p><code>php artisan</code> to wejście do narzędzi frameworka. Generuje klasy (<code>make:model</code>, <code>make:controller</code>), uruchamia migracje, kolejkę, scheduler i testy. Własne komendy dodajesz przez <code>make:command</code>, gdy operacja ma być powtarzalna z terminala lub w pipeline.</p><p>Artisan nie jest magią: każda komenda to klasa PHP z sygnaturą, argumentami i opcjami. Zanim napiszesz skrypt w bashu, sprawdź, czy nie wystarczy komenda Artisana.</p>`,
            see: ['m01-l4']
        },
        {
            term: 'Kontener usług',
            category: 'architektura',
            short: 'Rejestr obiektów i ich zależności, zarządzany przez framework.',
            body: `<p>Service container wie, jak zbudować obiekt i co mu wstrzyknąć. Zamiast tworzyć <code>new ReportService(new PdfBuilder(), new Storage())</code> w kontrolerze, deklarujesz zależność w konstruktorze, a kontener rozwiązuje graf.</p><p>Kontener nie jest pojemnikiem na dowolne dane. To mechanizm kompozycji. Nadużywanie <code>app()</code> i ukrytych zależności utrudnia testy bardziej niż ręczne <code>new</code>.</p>`,
            see: ['m08-l1']
        },
        {
            term: 'Service provider',
            category: 'architektura',
            short: 'Miejsce rejestracji usług, bindingów i konfiguracji pakietu.',
            body: `<p>Providery uruchamiają się przy starcie aplikacji. W <code>register()</code> wiążesz interfejs z implementacją, w <code>boot()</code> rejestrujesz zdarzenia, widoki lub reguły, które wymagają już gotowego kontenera.</p><p>Dobry provider ma jedno zadanie i nie wykonuje ciężkich operacji przy każdym żądaniu. Logikę Biznesową trzymaj w serwisach, nie w providerze.</p>`,
            see: ['m08-l2']
        },
        {
            term: 'Facade',
            category: 'architektura',
            short: 'Statyczny interfejs do obiektu rozwiązywanego z kontenera.',
            body: `<p><code>Cache::get()</code> wygląda jak metoda statyczna, ale pod spodem trafia do instancji z kontenera. Dzięki temu testy mogą podmienić implementację przez <code>Cache::fake()</code> lub binding.</p><p>Facada jest wygodna w kodzie aplikacji, ale w klasach domenowych lepsza bywa jawna zależność w konstruktorze. Statyczne wywołanie ukrywa zależność przed czytelnikiem i analizą statyczną.</p>`,
            see: ['m08-l2']
        },
        {
            term: 'Middleware',
            category: 'http',
            short: 'Warstwa przetwarzająca żądanie przed lub po kontrolerze.',
            body: `<p>Middleware tworzy potok: sprawdza sesję, uwierzytelnienie, uprawnienia, nagłówki lub limit żądań. Może przerwać łańcuch odpowiedzią albo przekazać żądanie dalej przez <code>$next($request)</code>.</p><p>Kolejność ma znaczenie. <code>auth</code> przed <code>verified</code> ma sens, odwrotnie — nie. Middleware nie zastępuje autoryzacji zasobu: polityka wie, czy użytkownik może edytować konkretny rekord.</p>`,
            see: ['m07-l1', 'm02-l3']
        },
        {
            term: 'Route model binding',
            category: 'http',
            short: 'Automatyczne zamienienie parametru trasy na model.',
            body: `<p>Para <code>{post}</code> i argument <code>Post $post</code> sprawia, że Laravel sam pobiera rekord i zwraca 404, gdy go nie ma. Zamiast ręcznego <code>findOrFail()</code> dostajesz czysty kontroler.</p><p>Z <code>{post:slug}</code> wiążesz po innej kolumnie. W zagnieżdżonych zasobach dodaj <code>scopeBindings()</code>, żeby komentarz musiał należeć do wskazanego posta — inaczej łatwo o IDOR.</p>`,
            see: ['m02-l2']
        },
        {
            term: 'Resource controller',
            category: 'http',
            short: 'Siedem konwencjonalnych akcji CRUD w jednej klasie.',
            body: `<p><code>Route::resource('posts', PostController::class)</code> generuje trasy index, create, store, show, edit, update i destroy. Konwencja nazw i metod zmniejsza liczbę decyzji oraz ułatwia nawigację w projekcie.</p><p><code>apiResource</code> usuwa create i edit, bo API nie renderuje formularzy. Gdy operacja nie pasuje do CRUD, dodaj osobną trasę zamiast naginać resource.</p>`,
            see: ['m02-l4']
        },
        {
            term: 'FormRequest',
            category: 'http',
            short: 'Klasa grupująca autoryzację i reguły walidacji żądania.',
            body: `<p>FormRequest przenosi walidację poza kontroler. Metoda <code>rules()</code> opisuje kształt danych, <code>authorize()</code> sprawdza prawo do operacji, a <code>messages()</code> pozwala doprecyzować komunikaty.</p><p>Walidacja nigdy nie jest autoryzacją. Poprawne dane od użytkownika bez uprawnień nadal muszą zostać odrzucone przez politykę lub gate.</p>`,
            see: ['m03-l4']
        },
        {
            term: 'CSRF',
            category: 'bezpieczenstwo',
            short: 'Ochrona przed żądaniem wykonanym w imieniu zalogowanego użytkownika.',
            body: `<p>Token CSRF potwierdza, że formularz pochodzi z Twojej aplikacji. W Blade dodajesz <code>@csrf</code>; Laravel weryfikuje token dla metod zmieniających stan.</p><p>Nie wyłączaj CSRF „bo API nie działa”. Dla API używaj tokenów Sanctum lub prawidłowo skonfigurowanego cookie SPA. Wyjątki dodawaj punktowo i świadomie.</p>`,
            see: ['m04-l4', 'm07-l4']
        },
        {
            term: 'XSS',
            category: 'bezpieczenstwo',
            short: 'Wstrzyknięcie skryptu przez dane wyświetlone bez escapowania.',
            body: `<p>Blade domyślnie escapuje <code>{{ $value }}</code>. Surowe <code>{!! $value !!}</code> jest bezpieczne tylko dla treści zaufanej lub wcześniej oczyszczonej z HTML.</p><p>Escaping zależy od kontekstu: HTML, atrybut, URL i JavaScript mają inne reguły. Dane do JS przekazuj przez <code>@json</code> lub <code>Js::from()</code>, a nie przez ręczne sklejanie stringów.</p>`,
            see: ['m04-l1']
        },
        {
            term: 'Mass assignment',
            category: 'bezpieczenstwo',
            short: 'Zbiorczy zapis pól z tablicy, kontrolowany przez fillable lub guarded.',
            body: `<p><code>Post::create($request->all())</code> zapisze wszystko, co znajdzie się w żądaniu, jeśli model na to pozwala. Atakujący może dopisać <code>is_admin</code> albo <code>user_id</code>.</p><p>Chroń model przez <code>$fillable</code> lub <code>$guarded</code>, ale przede wszystkim przekazuj <code>$request->validated()</code> i ustawiaj krytyczne pola jawnie po stronie serwera.</p>`,
            see: ['m05-l1']
        },
        {
            term: 'SQL injection',
            category: 'bezpieczenstwo',
            short: 'Wstrzyknięcie SQL przez niebezpieczne sklejanie zapytań.',
            body: `<p>Query builder i Eloquent używają bindingów, więc <code>where('email', $email)</code> jest bezpieczne. Problem pojawia się przy <code>DB::raw()</code>, dynamicznych nazwach kolumn i sklejaniu warunków stringiem.</p><p>Wartości zawsze przekazuj jako parametry. Nazwy kolumn i kierunki sortowania waliduj białą listą, bo binding nie obejmuje identyfikatorów SQL.</p>`,
            see: ['m06-l4']
        },
        {
            term: 'Sanctum',
            category: 'bezpieczenstwo',
            short: 'Lekkie tokeny API i uwierzytelnianie SPA w Laravelu.',
            body: `<p>Sanctum obsługuje tokeny osobiste dla klientów API oraz cookie-based auth dla aplikacji SPA w tej samej domenie. Nie wymaga pełnego OAuth, dopóki nie potrzebujesz delegacji uprawnień między usługami.</p><p>Tokenowi nadaj minimalne abilities, ustaw termin ważności i unieważniaj go przy wylogowaniu. Token w localStorage jest podatny na XSS — dla SPA bezpieczniejsze bywa cookie HttpOnly.</p>`,
            see: ['m10-l1']
        },
        {
            term: 'Gate',
            category: 'bezpieczenstwo',
            short: 'Reguła uprawnienia bez modelu lub dla prostej decyzji.',
            body: `<p><code>Gate::define('manage-users', fn ($user) => $user->is_admin)</code> sprawdza uprawnienie globalne. Używasz <code>Gate::allows()</code>, <code>@can</code> lub <code>authorize()</code>.</p><p>Gate nadaje się do decyzji niezależnych od rekordu. Gdy reguła dotyczy konkretnego modelu, policy jest czytelniejsza i lepiej się skaluje.</p>`,
            see: ['m07-l3']
        },
        {
            term: 'Policy',
            category: 'bezpieczenstwo',
            short: 'Klasa z regułami uprawnień dla konkretnego modelu.',
            body: `<p>Policy grupuje metody <code>view</code>, <code>update</code>, <code>delete</code> i inne decyzje dotyczące modelu. Laravel mapuje ją po nazwie lub rejestruje jawnie w <code>AppServiceProvider</code>.</p><p>Wywołuj <code>$this->authorize('update', $post)</code> w kontrolerze lub FormRequeście. Ukrycie przycisku w Blade to UX, nie zabezpieczenie endpointu.</p>`,
            see: ['m07-l3', 'm04-l4']
        },
        {
            term: 'Guard',
            category: 'bezpieczenstwo',
            short: 'Sposób uwierzytelnienia: sesja, token, inny dostawca.',
            body: `<p>Guard definiuje, skąd pochodzi tożsamość użytkownika. Domyślny <code>web</code> korzysta z sesji, <code>sanctum</code> z tokenu lub cookie, a własny guard może obsłużyć inny typ konta.</p><p>Guard odpowiada na pytanie „kim jesteś”, nie „co wolno ci zrobić”. Autoryzację zawsze realizuj przez gates i policies.</p>`,
            see: ['m07-l2']
        },
        {
            term: 'Rate limiting',
            category: 'bezpieczenstwo',
            short: 'Ograniczenie liczby żądań w jednostce czasu.',
            body: `<p>Limiter chroni logowanie, API i kosztowne endpointy przed nadużyciem oraz przypadkowymi pętlami klienta. Definiujesz go przez <code>RateLimiter::for()</code> i middleware <code>throttle</code>.</p><p>Limit ustawiaj per użytkownik lub IP i zwracaj nagłówki <code>Retry-After</code>. Zbyt agresywny limit psuje integracje; zbyt łagodny nie zatrzymuje ataku.</p>`,
            see: ['m10-l4']
        },
        {
            term: 'Eloquent',
            category: 'dane',
            short: 'ORM Laravela: model jako reprezentacja wiersza tabeli.',
            body: `<p>Model mapuje rekord, definiuje relacje, casts i zachowania. <code>Post::find(1)</code> zwraca obiekt z atrybutami i metodami, a nie surową tablicę.</p><p>Eloquent jest wygodny, ale nie zwalnia z myślenia o SQL-u. Każde wywołanie może wygenerować zapytanie, a relacje w pętli — problem N+1.</p>`,
            see: ['m05-l1']
        },
        {
            term: 'N+1',
            category: 'dane',
            short: 'Jedno zapytanie bazowe i dodatkowe zapytanie dla każdego rekordu.',
            body: `<p>Pobierasz 50 postów, a w widoku odwołujesz się do <code>$post->author</code>. Bez eager loadingu powstaje 1 + 50 zapytań. Przy większej skali to główna przyczyna wolnych list.</p><p>Lekarstwem jest <code>with('author')</code>, <code>withCount()</code> lub świadome ograniczenie danych. Włącz <code>preventLazyLoading()</code> lokalnie, żeby problem ujawnił się jako wyjątek, a nie cichy spadek wydajności.</p>`,
            see: ['m05-l3']
        },
        {
            term: 'Eager loading',
            category: 'dane',
            short: 'Wcześniejsze pobranie relacji jednym dodatkowym zapytaniem.',
            body: `<p><code>Post::with('author', 'tags')->get()</code> pobiera posty i ich relacje z góry, zamiast pytać o każdą relację osobno. To najprostsza optymalizacja list i widoków szczegółów.</p><p>Nie ładuj wszystkiego „na wszelki wypadek”. Zbyt szeroki eager loading zwiększa pamięć i czas odpowiedzi. Wybieraj relacje, których naprawdę używa widok.</p>`,
            see: ['m05-l3']
        },
        {
            term: 'Lazy loading',
            category: 'dane',
            short: 'Pobranie relacji dopiero przy pierwszym odwołaniu.',
            body: `<p>Eloquent domyślnie dociąga relację, gdy jej potrzebujesz. W pojedynczym rekordzie to wygodne, w pętli prowadzi do N+1.</p><p>Lazy loading nie jest zły sam w sobie. Zły jest nieświadomy lazy loading w miejscu, gdzie liczba rekordów rośnie.</p>`,
            see: ['m05-l3']
        },
        {
            term: 'Accessor i mutator',
            category: 'dane',
            short: 'Transformacja wartości przy odczycie i zapisie atrybutu.',
            body: `<p>Accessor formatuje dane wychodzące z modelu, np. skraca tekst lub dokleja URL. Mutator normalizuje dane przed zapisem, np. usuwa spacje z e-maila.</p><p>Accessor nie powinien wykonywać zapytań. Wywołuje się przy każdym odczycie, więc lista rekordów zamieni się w lawinę SQL-a. Agregacje licz w zapytaniu.</p>`,
            see: ['m05-l4']
        },
        {
            term: 'Cast',
            category: 'dane',
            short: 'Deklaracja typu atrybutu modelu, np. datetime lub enum.',
            body: `<p><code>protected $casts = ['published_at' => 'datetime']</code> sprawia, że model zwraca obiekt Carbon, a nie string. Casty obejmują JSON, kolekcje, enumy, decimal, encrypted i hashed.</p><p>Cast to kontrakt typu w całym modelu. Ustawiaj go świadomie, bo zmienia zachowanie odczytu i zapisu, a nie tylko wygląd w widoku.</p>`,
            see: ['m05-l4']
        },
        {
            term: 'Scope',
            category: 'dane',
            short: 'Nazwany fragment warunku wielokrotnego użytku.',
            body: `<p><code>Post::published()->recent(7)</code> czyta się lepiej niż powtarzany łańcuch <code>where()</code>. Scope lokalny definiujesz w modelu i możesz łączyć z innymi warunkami.</p><p>Global scope działa na każde zapytanie modelu i bywa niebezpieczny, bo ukrywa dane także w administracji. Stosuj go rzadko i dokumentuj.</p>`,
            see: ['m05-l5']
        },
        {
            term: 'Soft delete',
            category: 'dane',
            short: 'Ukrycie rekordu przez deleted_at zamiast trwałego usunięcia.',
            body: `<p>Po dodaniu <code>SoftDeletes</code> i kolumny <code>deleted_at</code> model znika z domyślnych zapytań, ale wiersz zostaje w bazie. Możesz go przywrócić przez <code>restore()</code> lub usunąć trwale przez <code>forceDelete()</code>.</p><p>Soft delete nie zwalnia z RODO i polityki retencji. Dane nadal istnieją i nadal trzeba je chronić oraz kiedyś usuwać.</p>`,
            see: ['m05-l1']
        },
        {
            term: 'Migracja',
            category: 'dane',
            short: 'Wersjonowana zmiana schematu bazy danych.',
            body: `<p>Migracja to plik z metodami <code>up()</code> i <code>down()</code>, uruchamiany przez Artisan. Dzięki temu każdy członek zespołu i każdy pipeline odtwarza ten sam schemat.</p><p>Po wdrożeniu nie edytuj starej migracji — dodaj nową. <code>migrate:fresh</code> jest destrukcyjne i nie należy do produkcyjnego rytuału.</p>`,
            see: ['m06-l1']
        },
        {
            term: 'Seeder',
            category: 'dane',
            short: 'Klasa wypełniająca bazę danymi startowymi lub demo.',
            body: `<p>Seeder uruchamiany przez <code>db:seed</code> tworzy role, kategorie, konto administratora lub dane demonstracyjne. Powinien być idempotentny, jeśli uruchamiasz go wielokrotnie.</p><p>Nie umieszczaj w seederze produkcyjnym danych testowych ani haseł. Dane demo powinny być wyraźnie oddzielone od danych wymaganych do działania aplikacji.</p>`,
            see: ['m06-l2']
        },
        {
            term: 'Fabryka',
            category: 'dane',
            short: 'Przepis na przykładowy model dla testów i seedów.',
            body: `<p>Fabryka generuje rekordy z losowymi, sensownymi danymi. <code>Post::factory()->count(10)->create()</code> daje gotowy zestaw do testu bez ręcznego wypełniania każdego pola.</p><p>Stany (<code>published()</code>, <code>draft()</code>) opisują warianty. Relacje ustawiaj przez <code>for()</code> i <code>has()</code>, żeby klucze obce były spójne.</p>`,
            see: ['m06-l2']
        },
        {
            term: 'Query builder',
            category: 'dane',
            short: 'Programowe budowanie zapytań SQL bez modeli Eloquenta.',
            body: `<p><code>DB::table('posts')->where(...)</code> daje mniejszy narzut niż Eloquent i pełną kontrolę nad kształtem zapytania. Dobrze sprawdza się w raportach, agregacjach i operacjach wsadowych.</p><p>Query builder nie zna relacji ani castów, więc nie dostajesz modeli. Wybieraj go wtedy, gdy liczy się zapytanie, a nie obiektowa wygoda.</p>`,
            see: ['m06-l4', 'm05-l5']
        },
        {
            term: 'Transakcja',
            category: 'dane',
            short: 'Atomowa grupa operacji: wszystko albo nic.',
            body: `<p><code>DB::transaction()</code> zatwierdza zmiany dopiero po zakończeniu wszystkich operacji. Błąd wycofuje całość, co chroni przed częściowym zapisem, np. obciążeniem konta bez utworzenia zamówienia.</p><p>Transakcja powinna być krótka. Nie wysyłaj maili ani nie wołaj zewnętrznego API w środku, bo trzymasz blokady i wydłużasz czas odpowiedzi.</p>`,
            see: ['m06-l3']
        },
        {
            term: 'Indeks',
            category: 'dane',
            short: 'Struktura przyspieszająca wyszukiwanie kolumn.',
            body: `<p>Indeks na kolumnie filtrowanej lub sortowanej zmniejsza skanowanie tabeli. Indeks złożony ma znaczenie, gdy zapytanie filtruje po kilku kolumnach w konkretnej kolejności.</p><p>Indeksy nie są darmowe: zwiększają rozmiar bazy i spowalniają zapis. Dodawaj je na podstawie realnych zapytań i planu wykonania, nie na wszelki wypadek.</p>`,
            see: ['m06-l3']
        },
        {
            term: 'Klucz obcy',
            category: 'dane',
            short: 'Więz bazy pilnujący spójności powiązanych rekordów.',
            body: `<p><code>foreignId('user_id')->constrained()</code> tworzy kolumnę i więz. Baza odrzuci post wskazujący nieistniejącego użytkownika, nawet jeśli aplikacja ma błąd.</p><p>Zachowanie przy usunięciu rodzica wybierz świadomie: <code>cascadeOnDelete</code>, <code>restrictOnDelete</code> lub <code>nullOnDelete</code>. Kaskada jest wygodna, ale może usunąć więcej, niż zakładasz.</p>`,
            see: ['m06-l3']
        },
        {
            term: 'Job',
            category: 'async',
            short: 'Zadanie wykonane w tle przez worker kolejki.',
            body: `<p>Job przenosi kosztowną pracę poza cykl żądania: wysyłkę maila, generowanie PDF, przetwarzanie obrazu. <code>dispatch()</code> zapisuje zadanie, a worker wykonuje je później.</p><p>Job powinien być idempotentny, mieć limit prób i obsługę błędu. Efekt uboczny uruchamiany dwa razy nie może zniszczyć danych.</p>`,
            see: ['m09-l1']
        },
        {
            term: 'Queue worker',
            category: 'async',
            short: 'Proces pobierający i wykonujący joby z kolejki.',
            body: `<p><code>php artisan queue:work</code> działa jako długo żyjący proces. W produkcji uruchamiasz go pod nadzorem (Supervisor, systemd, kontener) i restartujesz po wdrożeniu przez <code>queue:restart</code>.</p><p>Worker trzyma kod w pamięci. Bez restartu po deployu może wykonywać starą wersję klasy przez wiele godzin.</p>`,
            see: ['m09-l1']
        },
        {
            term: 'Scheduler',
            category: 'async',
            short: 'Harmonogram zadań cyklicznych uruchamianych przez cron.',
            body: `<p>W <code>routes/console.php</code> deklarujesz <code>Schedule::job(...)->dailyAt('07:00')</code>. Jeden wpis cron wywołuje <code>schedule:run</code> co minutę, a Laravel decyduje, co ma się wydarzyć.</p><p>Zadania muszą być idempotentne i odporne na nakładanie. Używaj <code>withoutOverlapping()</code> i monitoruj, czy scheduler faktycznie się uruchamia.</p>`,
            see: ['m09-l3']
        },
        {
            term: 'Cache',
            category: 'async',
            short: 'Przechowywanie wyniku w szybkim magazynie na określony czas.',
            body: `<p><code>Cache::remember('stats', 300, fn () => ...)</code> zwraca wartość z cache albo oblicza ją i zapisuje. Cache zmniejsza obciążenie bazy i zewnętrznych API.</p><p>Cache trzeba unieważniać. Kluczuj go wersją lub tagiem, ustaw TTL i pamiętaj, że stare dane mogą być gorsze niż wolne, ale poprawne.</p>`,
            see: ['m09-l4']
        },
        {
            term: 'Blokada atomowa',
            category: 'async',
            short: 'Mechanizm zapewniający, że operację wykonuje tylko jeden proces.',
            body: `<p><code>Cache::lock('sync:prices', 120)->get()</code> chroni krytyczną sekcję przed równoległym wykonaniem. To prostsze niż własna tabela flag, ale nadal wymaga obsługi sytuacji, gdy poprzedni proces padnie.</p><p>Blokada nie zastępuje transakcji. Transakcja chroni spójność danych, blokada — wyłączność operacji.</p>`,
            see: ['m09-l4']
        },
        {
            term: 'Event i listener',
            category: 'architektura',
            short: 'Zdarzenie opisuje fakt, listener reaguje efektem ubocznym.',
            body: `<p>Event mówi „co się stało” (<code>OrderPlaced</code>), listener — „co zrobić” (<code>SendOrderConfirmation</code>). Pozwala rozdzielić główną operację od efektów pobocznych.</p><p>Listener nie powinien być obowiązkowym krokiem transakcji. Jeśli efekt musi być gwarantowany, użyj joba z retry i monitoringiem.</p>`,
            see: ['m08-l3']
        },
        {
            term: 'Observer',
            category: 'architektura',
            short: 'Reakcja na cykl życia modelu: creating, updated, deleted.',
            body: `<p>Observer grupuje reakcje na zdarzenia Eloquenta. Nadaje się do audytu, czyszczenia powiązanych danych lub ustawiania pól pochodnych.</p><p>Observery działają przy każdym zapisie modelu, także w seedach i testach. Ciężkie operacje przenieś do joba, a logikę biznesową, która wymaga kontekstu, trzymaj w serwisie lub akcji.</p>`,
            see: ['m08-l3']
        },
        {
            term: 'DTO',
            category: 'architektura',
            short: 'Obiekt przenoszący ustrukturyzowane dane między warstwami.',
            body: `<p>Data Transfer Object zastępuje luźną tablicę konkretnym kształtem: polami, typami i walidacją konstruktora. Dzięki temu serwis nie zgaduje, czy klucz istnieje.</p><p>DTO nie jest encją ani modelem. Nie zapisuje się go do bazy i nie powinien zawierać logiki biznesowej.</p>`,
            see: ['m08-l4']
        },
        {
            term: 'API Resource',
            category: 'http',
            short: 'Klasa definiująca kształt odpowiedzi API.',
            body: `<p>Resource oddziela model od kontraktu API. Możesz ukryć pola, zmienić nazwy i dołączyć relacje tylko wtedy, gdy są załadowane (<code>whenLoaded</code>).</p><p>Kształt odpowiedzi jest umową z klientem. Zmieniaj go wersjonowaniem lub okresem przejściowym, a nie przypadkową modyfikacją.</p>`,
            see: ['m10-l2']
        },
        {
            term: 'Webhook',
            category: 'http',
            short: 'Żądanie wysłane przez usługę zewnętrzną po zdarzeniu.',
            body: `<p>Webhook informuje Twoją aplikację o płatności, dostawie lub zmianie statusu. Odbierasz go jako zwykły endpoint POST, ale musisz zweryfikować podpis i obsłużyć powtórzenia.</p><p>Nie zakładaj kolejności ani jednokrotności dostarczenia. Zapisuj identyfikator zdarzenia i czyń obsługę idempotentną.</p>`,
            see: ['m10-l3']
        },
        {
            term: 'Idempotencja',
            category: 'http',
            short: 'Wielokrotne wykonanie operacji daje ten sam efekt.',
            body: `<p>Ponowienie żądania, retry joba lub duplikat webhooka nie może utworzyć dwóch zamówień ani pobrać płatności dwa razy. Idempotencję osiągasz przez unikalny klucz, stan operacji lub <code>firstOrCreate()</code>.</p><p>To wymóg systemów rozproszonych, nie elegancki dodatek. Sieć zawodzi, a klient nie wie, czy żądanie dotarło.</p>`,
            see: ['m10-l3', 'm09-l1']
        },
        {
            term: 'Vite',
            category: 'frontend',
            short: 'Build tool do assetów, HMR i wersjonowania plików.',
            body: `<p>Laravel używa Vite do CSS i JavaScriptu. W development działa serwer HMR, w produkcji <code>npm run build</code> tworzy zminifikowane pliki z hashami.</p><p>Nie commituj <code>node_modules</code>, ale commituj lockfile. Manifest Vite musi istnieć przed deployem, inaczej <code>@vite</code> nie znajdzie assetów.</p>`,
            see: ['m11-l1']
        },
        {
            term: 'Livewire',
            category: 'frontend',
            short: 'Interaktywne komponenty PHP bez pisania osobnego SPA.',
            body: `<p>Livewire utrzymuje stan komponentu po stronie serwera i aktualizuje DOM przez żądania. Daje reaktywność zbliżoną do SPA, zachowując Blade i routing Laravela.</p><p>Każda interakcja to żądanie HTTP. Projektuj komponenty tak, aby nie odświeżały całych list i nie wykonywały ciężkich zapytań przy każdym znaku.</p>`,
            see: ['m11-l2']
        },
        {
            term: 'Inertia.js',
            category: 'frontend',
            short: 'SPA z routingiem po stronie serwera bez osobnego API.',
            body: `<p>Inertia renderuje strony React/Vue/Svelte, ale kontrolery zwracają propsy zamiast JSON API. Nawigacja odbywa się bez pełnego przeładowania, a adresy nadal obsługuje Laravel.</p><p>To dobre rozwiązanie, gdy chcesz SPA bez utrzymywania dwóch kontraktów. Nadal musisz zaprojektować propsy, autoryzację i obsługę błędów.</p>`,
            see: ['m11-l3']
        },
        {
            term: 'Komponent Blade',
            category: 'frontend',
            short: 'Wielokrotnego użytku fragment widoku z propsami i slotem.',
            body: `<p><code><x-alert type="success">...</x-alert></code> używa klasy lub anonimowego szablonu. Komponent dostaje propsy, slot i attribute bag, więc może być spójny wizualnie i dostępny.</p><p>Trzymaj w komponencie prezentację, nie zapytania do bazy. Ciężkie dane przekazuj z kontrolera lub view composera.</p>`,
            see: ['m04-l3']
        },
        {
            term: 'Slot',
            category: 'frontend',
            short: 'Miejsce w komponencie, w które trafia przekazana treść.',
            body: `<p><code>{{ $slot }}</code> wstawia zawartość między tagami komponentu. Nazwane sloty pozwalają wypełnić kilka obszarów, np. nagłówek i stopkę.</p><p>Slot jest treścią wywołującego, więc escaping nadal obowiązuje. Nie zakładaj, że dane w slocie są bezpieczne.</p>`,
            see: ['m04-l3']
        },
        {
            term: 'Pest i PHPUnit',
            category: 'jakosc',
            short: 'Narzędzia do testów jednostkowych i funkcjonalnych.',
            body: `<p>PHPUnit to standardowy runner, Pest dodaje czytelniejszą składnię. Testy feature przechodzą przez routing, middleware i bazę; testy unit sprawdzają pojedynczą klasę w izolacji.</p><p>Test ma być deterministyczny. Używaj fabryk i <code>RefreshDatabase</code> zamiast polegać na stanie lokalnej bazy.</p>`,
            see: ['m12-l1']
        },
        {
            term: 'Telescope',
            category: 'jakosc',
            short: 'Panel diagnostyczny: żądania, zapytania, joby, logi.',
            body: `<p>Telescope pokazuje, co aplikacja robi w danym żądaniu: SQL, czas, mail, cache, eventy i wyjątki. To pierwsze narzędzie przy „dlaczego ta strona jest wolna”.</p><p>Nie włączaj pełnego Telescope na produkcji bez ograniczeń dostępu i próbkowania. Zbiera wrażliwe dane.</p>`,
            see: ['m12-l2']
        },
        {
            term: 'Horizon',
            category: 'jakosc',
            short: 'Panel i konfiguracja kolejek Redis w Laravelu.',
            body: `<p>Horizon pokazuje throughput, czas oczekiwania, nieudane joby i procesy workerów. Pozwala skalować kolejki i diagnozować zatory.</p><p>Wymaga Redis. Dla małej aplikacji kolejka database i <code>queue:failed</code> mogą wystarczyć; Horizon ma sens, gdy kolejki są krytyczne.</p>`,
            see: ['m09-l2']
        },
        {
            term: 'Octane',
            category: 'jakosc',
            short: 'Utrzymywanie aplikacji w pamięci między żądaniami.',
            body: `<p>Octane uruchamia Laravela raz i obsługuje wiele żądań bez pełnego bootstrapu. Daje duży zysk wydajności, ale wymaga ostrożności ze stanem globalnym i długo żyjącymi obiektami.</p><p>Nie zakładaj, że stan statyczny resetuje się między żądaniami. Testuj pod Octane, jeśli go używasz.</p>`,
            see: ['m12-l4']
        },
        {
            term: 'Zero-downtime deploy',
            category: 'jakosc',
            short: 'Wdrożenie bez przerwy w działaniu aplikacji.',
            body: `<p>Strategia zakłada nową wersję obok starej, migracje kompatybilne w obie strony, health check i przełączenie ruchu po sukcesie. Stara wersja musi działać z nowym schematem przez czas wdrożenia.</p><p>To proces, nie pojedyncza komenda. Wymaga planu rollbacku i świadomego zarządzania migracjami.</p>`,
            see: ['m12-l3']
        },
        {
            term: 'Test feature',
            category: 'jakosc',
            short: 'Test przechodzący przez publiczne wejście aplikacji.',
            body: `<p>Test feature wysyła żądanie HTTP, sprawdza status, przekierowanie, zawartość odpowiedzi i stan bazy. Dzięki temu testuje routing, middleware i kontroler razem.</p><p>Nie testuj każdego detalu implementacji. Testuj kontrakt: co użytkownik widzi i co dzieje się z danymi.</p>`,
            see: ['m12-l1']
        }
    ];
})(window.LARAVELQUEST);
