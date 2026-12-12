/* LaravelQuest — ściągawka: komendy i snippets z krótkim wyjaśnieniem */
(function (LQ) {
    'use strict';

    LQ.cheatsheet = [
        {
            id: 'artisan',
            title: 'Artisan i projekt',
            icon: 'terminal',
            description: 'Generatory, diagnostyka i codzienne komendy.',
            items: [
                { cmd: 'php artisan about', desc: 'Wersje PHP, Laravela, sterowniki bazy, cache i kolejek.', tags: 'diagnostyka wersje środowisko' },
                { cmd: 'php artisan route:list', desc: 'Wszystkie trasy z metodą, akcją i middleware.', tags: 'routing debug trasy' },
                { cmd: 'php artisan route:list --path=api --except-vendor', desc: 'Filtruje trasy API i pomija trasy pakietów.', tags: 'routing api filtr' },
                { cmd: 'php artisan make:model Post -mfc', desc: 'Model + migracja + fabryka + kontroler.', tags: 'generator model migracja' },
                { cmd: 'php artisan make:controller PostController --resource', desc: 'Kontroler z siedmioma metodami CRUD.', tags: 'generator kontroler crud' },
                { cmd: 'php artisan make:request StorePostRequest', desc: 'FormRequest z autoryzacją i regułami walidacji.', tags: 'walidacja formrequest' },
                { cmd: 'php artisan make:middleware EnsureSubscribed', desc: 'Nowa klasa middleware z metodą handle.', tags: 'middleware generator' },
                { cmd: 'php artisan make:policy PostPolicy --model=Post', desc: 'Polityka dla modelu Post.', tags: 'autoryzacja polityka' },
                { cmd: 'php artisan make:job PublishPost', desc: 'Klasa joba do kolejki.', tags: 'kolejka job generator' },
                { cmd: 'php artisan make:event PostPublished', desc: 'Zdarzenie domenowe.', tags: 'event zdarzenie' },
                { cmd: 'php artisan make:listener SendWelcomeEmail --event=UserRegistered', desc: 'Listener powiązany ze zdarzeniem.', tags: 'listener event' },
                { cmd: 'php artisan tinker', desc: 'Interaktywna konsola do sprawdzania modeli i danych.', tags: 'repl debug dane' },
                { cmd: 'php artisan model:show Post', desc: 'Atrybuty, relacje i casts modelu.', tags: 'model diagnostyka' },
                { cmd: 'php artisan config:show services', desc: 'Wartości konfiguracji po uwzględnieniu .env.', tags: 'config diagnostyka' },
                { cmd: 'php artisan help make:controller', desc: 'Składnia i opcje wybranej komendy.', tags: 'pomoc dokumentacja' }
            ]
        },
        {
            id: 'routing',
            title: 'Routing',
            icon: 'route',
            description: 'Definiowanie adresów, parametrów i grup.',
            items: [
                { cmd: "Route::get('/posts', [PostController::class, 'index']);", desc: 'Trasa GET wskazująca metodę kontrolera.', tags: 'get trasa kontroler' },
                { cmd: "Route::post('/posts', [PostController::class, 'store'])->name('posts.store');", desc: 'Trasa POST z nazwą do generowania URL.', tags: 'post nazwa' },
                { cmd: "Route::get('/posts/{post}', [PostController::class, 'show'])->whereNumber('post');", desc: 'Parametr liczbowy; inny format nie pasuje.', tags: 'parametr ograniczenie' },
                { cmd: "Route::get('/archive/{year}/{month?}', $handler);", desc: 'Parametr opcjonalny z wartością domyślną w metodzie.', tags: 'parametr opcjonalny' },
                { cmd: "Route::get('/posts/{post:slug}', $handler);", desc: 'Implicit binding po kolumnie slug.', tags: 'binding slug' },
                { cmd: '->scopeBindings()', desc: 'Zagnieżdżony zasób musi należeć do rodzica.', tags: 'binding scope idor' },
                { cmd: 'Route::middleware([\'auth\', \'verified\'])->group(...);', desc: 'Grupa tras z wspólnym middleware.', tags: 'grupa middleware auth' },
                { cmd: 'Route::prefix(\'admin\')->name(\'admin.\')->group(...);', desc: 'Prefiks URL i nazw tras.', tags: 'grupa prefix nazwa' },
                { cmd: 'Route::resource(\'posts\', PostController::class);', desc: 'Siedem tras CRUD z konwencją nazw.', tags: 'resource crud' },
                { cmd: 'Route::apiResource(\'posts\', PostController::class);', desc: 'Resource bez create/edit — dla API.', tags: 'api resource' },
                { cmd: 'Route::fallback(fn () => response()->view(\'errors.404\', [], 404));', desc: 'Kontrolowane 404 dla niepasujących adresów.', tags: 'fallback 404' },
                { cmd: "redirect()->route('posts.show', $post);", desc: 'Przekierowanie po nazwie trasy, nie po URL.', tags: 'redirect url' }
            ]
        },
        {
            id: 'http',
            title: 'Kontrolery i żądania',
            icon: 'code',
            description: 'Wejście HTTP, odpowiedzi i sesja.',
            items: [
                { cmd: "$request->input('name', $default);", desc: 'Wartość z body lub query, z fallbackiem.', tags: 'request input' },
                { cmd: "$request->string('email')->trim()->lower();", desc: 'Normalizacja stringa przez Stringable.', tags: 'request string normalizacja' },
                { cmd: "$request->boolean('active');", desc: 'Interpretuje typowe wartości formularza jako bool.', tags: 'request boolean' },
                { cmd: "$request->file('avatar')->store('avatars', 'public');", desc: 'Bezpieczny zapis uploadu z losową nazwą.', tags: 'upload plik storage' },
                { cmd: 'return view(\'posts.index\', compact(\'posts\'));', desc: 'Renderuje widok z danymi.', tags: 'view odpowiedź' },
                { cmd: 'return response()->json($data, 201);', desc: 'Odpowiedź JSON z kodem 201.', tags: 'json api odpowiedź' },
                { cmd: "return redirect()->route('posts.show', $post)->with('status', 'Zapisano.');", desc: 'Przekierowanie z komunikatem flash.', tags: 'redirect flash' },
                { cmd: "return back()->withInput()->withErrors(['title' => 'Błąd']);", desc: 'Powrót z zachowaniem danych i błędów.', tags: 'back błędy formularz' },
                { cmd: "abort_unless($post->isPublic(), 404);", desc: 'Przerywa żądanie kodem 404, jeśli warunek fałszywy.', tags: 'abort 404' },
                { cmd: '$request->session()->regenerate();', desc: 'Nowe ID sesji po logowaniu — ochrona przed fixation.', tags: 'sesja bezpieczeństwo auth' }
            ]
        },
        {
            id: 'blade',
            title: 'Blade',
            icon: 'layout',
            description: 'Widoki, komponenty i dyrektywy.',
            items: [
                { cmd: '{{ $post->title }}', desc: 'Wypisuje wartość z escapowaniem HTML.', tags: 'escaping xss' },
                { cmd: '{!! $post->rendered_body !!}', desc: 'Surowy HTML — tylko dla zaufanej treści.', tags: 'html xss' },
                { cmd: '@if ($user->isAdmin()) ... @endif', desc: 'Warunek w szablonie.', tags: 'warunek' },
                { cmd: '@forelse ($posts as $post) ... @empty ... @endforelse', desc: 'Pętla z obsługą pustej kolekcji.', tags: 'petla empty' },
                { cmd: '@extends(\'layouts.app\') @section(\'content\') ... @endsection', desc: 'Dziedziczenie layoutu i wypełnienie sekcji.', tags: 'layout sekcja' },
                { cmd: '@include(\'partials.navigation\')', desc: 'Wstawia prosty partial.', tags: 'include partial' },
                { cmd: '@push(\'scripts\') ... @endpush', desc: 'Dodaje skrypt do stosu w layoucie.', tags: 'push stack assety' },
                { cmd: '<x-alert type="success">Zapisano</x-alert>', desc: 'Użycie komponentu Blade z propsem i slotem.', tags: 'komponent slot' },
                { cmd: '@csrf', desc: 'Token CSRF w formularzu.', tags: 'csrf formularz' },
                { cmd: '@method(\'PATCH\')', desc: 'Ukryta metoda HTTP dla formularza HTML.', tags: 'method patch formularz' },
                { cmd: '@error(\'email\') {{ $message }} @enderror', desc: 'Wyświetla błąd walidacji pola.', tags: 'błąd walidacja' },
                { cmd: '@can(\'update\', $post) ... @endcan', desc: 'Warunkowo pokazuje akcję w UI.', tags: 'autoryzacja can' },
                { cmd: '@json($data)', desc: 'Bezpieczne osadzenie danych jako JSON.', tags: 'json javascript xss' }
            ]
        },
        {
            id: 'eloquent',
            title: 'Eloquent',
            icon: 'database',
            description: 'Modele, relacje, zapytania i wydajność.',
            items: [
                { cmd: 'Post::findOrFail($id);', desc: 'Model albo 404.', tags: 'find 404' },
                { cmd: "Post::create(['title' => $title]);", desc: 'Tworzy rekord; wymaga fillable/guarded.', tags: 'create mass assignment' },
                { cmd: "Post::firstOrCreate(['slug' => $slug], ['title' => $title]);", desc: 'Znajdź lub utwórz rekord.', tags: 'firstorcreate idempotencja' },
                { cmd: "Post::updateOrCreate(['slug' => $slug], ['title' => $title]);", desc: 'Znajdź i zaktualizuj lub utwórz.', tags: 'updateorcreate' },
                { cmd: '$post->update($data);', desc: 'Aktualizuje przekazane pola.', tags: 'update' },
                { cmd: '$post->delete();', desc: 'Usuwa rekord lub ustawia deleted_at.', tags: 'delete softdeletes' },
                { cmd: 'Post::with(\'author\')->latest()->paginate(15);', desc: 'Eager loading i paginacja bez N+1.', tags: 'with n+1 paginacja' },
                { cmd: 'Post::withCount(\'comments\')->get();', desc: 'Dodaje comments_count bez ładowania kolekcji.', tags: 'withcount licznik' },
                { cmd: "Post::whereHas('tags', fn ($q) => $q->where('slug', 'php'))->get();", desc: 'Filtruje po relacji przez EXISTS.', tags: 'wherehas relacja' },
                { cmd: '$post->loadMissing([\'author\', \'comments.user\']);', desc: 'Doładowuje tylko brakujące relacje.', tags: 'loadmissing relacja' },
                { cmd: 'Post::published()->recent(7)->get();', desc: 'Łączenie lokalnych scope\'ów.', tags: 'scope' },
                { cmd: '$post->tags()->sync($ids);', desc: 'Ustawia dokładny zbiór powiązań wiele-do-wielu.', tags: 'sync belongstomany' },
                { cmd: '$post->tags()->attach($id);', desc: 'Dodaje powiązanie w tabeli pośredniej.', tags: 'attach relacja' },
                { cmd: 'Model::preventLazyLoading(! app()->isProduction());', desc: 'Wykrywa N+1 lokalnie przez wyjątek.', tags: 'n+1 lazy loading' },
                { cmd: 'Post::query()->select([\'id\', \'title\'])->get();', desc: 'Ogranicza kolumny; pamiętaj o kluczach relacji.', tags: 'select kolumny' },
                { cmd: 'Post::chunkById(500, fn ($posts) => ...);', desc: 'Przetwarza duży zbiór partiami.', tags: 'chunk duże dane' }
            ]
        },
        {
            id: 'database',
            title: 'Migracje i baza',
            icon: 'layers',
            description: 'Schemat, seedery, indeksy i transakcje.',
            items: [
                { cmd: 'php artisan make:migration create_posts_table', desc: 'Nowa migracja z sygnaturą czasu.', tags: 'migracja generator' },
                { cmd: '$table->id();', desc: 'Klucz główny bigIncrements.', tags: 'migracja id' },
                { cmd: "$table->foreignId('user_id')->constrained()->cascadeOnDelete();", desc: 'Klucz obcy i kaskadowe usuwanie.', tags: 'foreign key migracja' },
                { cmd: "$table->string('slug')->unique();", desc: 'Kolumna z unikalnym indeksem.', tags: 'unique indeks' },
                { cmd: '$table->index([\'status\', \'published_at\']);', desc: 'Indeks złożony pod filtr i sortowanie.', tags: 'indeks złożony' },
                { cmd: '$table->softDeletes();', desc: 'Kolumna deleted_at dla soft delete.', tags: 'softdeletes migracja' },
                { cmd: 'php artisan migrate', desc: 'Wykonuje niezastosowane migracje.', tags: 'migracja' },
                { cmd: 'php artisan migrate:status', desc: 'Pokazuje stan migracji.', tags: 'migracja status' },
                { cmd: 'php artisan migrate:fresh --seed', desc: 'Odtwarza bazę i uruchamia seedery — tylko lokalnie.', tags: 'fresh seed destrukcyjne' },
                { cmd: 'php artisan make:factory PostFactory --model=Post', desc: 'Fabryka powiązana z modelem.', tags: 'factory generator' },
                { cmd: 'Post::factory()->count(30)->published()->create();', desc: 'Tworzy dane testowe wariantem published.', tags: 'factory seed' },
                { cmd: 'DB::transaction(fn () => ..., attempts: 3);', desc: 'Atomowa operacja z ponowieniem przy deadlocku.', tags: 'transakcja deadlock' },
                { cmd: '$product->lockForUpdate();', desc: 'Blokuje wiersz do końca transakcji.', tags: 'blokada wyścig' }
            ]
        },
        {
            id: 'validation',
            title: 'Walidacja',
            icon: 'checkCircle',
            description: 'Reguły, FormRequesty i komunikaty.',
            items: [
                { cmd: "$request->validate(['email' => ['required', 'email']]);", desc: 'Walidacja inline i automatyczny redirect z błędami.', tags: 'walidacja request' },
                { cmd: "$request->validated();", desc: 'Zwraca tylko pola objęte regułami.', tags: 'validated mass assignment' },
                { cmd: "Rule::unique('posts', 'slug')->ignore($post);", desc: 'Unikalność z pominięciem aktualnego rekordu.', tags: 'unique update' },
                { cmd: "Rule::exists('tags', 'id');", desc: 'Sprawdza istnienie wartości w tabeli.', tags: 'exists relacja' },
                { cmd: "['password' => ['required', 'confirmed', Password::min(8)->mixedCase()->numbers()]]", desc: 'Złożone reguły hasła i potwierdzenie.', tags: 'hasło password' },
                { cmd: "['avatar' => ['required', 'image', 'max:2048']]", desc: 'Walidacja pliku: obraz do 2 MB.', tags: 'plik upload' },
                { cmd: 'public function authorize(): bool', desc: 'Autoryzacja przed walidacją w FormRequest.', tags: 'formrequest authorize' },
                { cmd: 'public function messages(): array', desc: 'Własne komunikaty błędów.', tags: 'komunikaty' },
                { cmd: "$errors->has('email') / @error('email')", desc: 'Sprawdzanie i wyświetlanie błędów pola.', tags: 'błędy blade' }
            ]
        },
        {
            id: 'security',
            title: 'Bezpieczeństwo i auth',
            icon: 'shield',
            description: 'Uwierzytelnianie, uprawnienia i ochrona danych.',
            items: [
                { cmd: 'Auth::attempt($credentials, $remember);', desc: 'Logowanie przez guard i weryfikację hasha.', tags: 'auth login' },
                { cmd: 'session()->regenerate();', desc: 'Nowe ID sesji po logowaniu.', tags: 'sesja fixation' },
                { cmd: 'Auth::logout(); session()->invalidate(); session()->regenerateToken();', desc: 'Pełne wylogowanie i unieważnienie sesji.', tags: 'logout sesja csrf' },
                { cmd: '$user->createToken(\'device\', [\'posts:read\']);', desc: 'Token Sanctum z ograniczonymi uprawnieniami.', tags: 'sanctum token api' },
                { cmd: "$this->authorize('update', $post);", desc: 'Sprawdza politykę dla konkretnego modelu.', tags: 'autoryzacja policy' },
                { cmd: "$user->can('update', $post);", desc: 'Programowe sprawdzenie polityki lub gate dla użytkownika.', tags: 'can autoryzacja' },
                { cmd: 'Gate::define(\'manage-users\', fn ($user) => $user->is_admin);', desc: 'Proste uprawnienie bez modelu.', tags: 'gate uprawnienia' },
                { cmd: 'Hash::make($password); Hash::check($plain, $hash);', desc: 'Hashowanie i weryfikacja hasła.', tags: 'hash hasło' },
                { cmd: "URL::temporarySignedRoute('invoices.download', now()->addMinutes(30), ['invoice' => $invoice]);", desc: 'Podpisany link z terminem ważności.', tags: 'signed url plik' },
                { cmd: "Route::middleware('throttle:api')->group(...);", desc: 'Limit żądań dla grupy tras.', tags: 'rate limit' }
            ]
        },
        {
            id: 'testing',
            title: 'Testy i jakość',
            icon: 'check',
            description: 'Feature, unit, fake\'i i statyczna analiza.',
            items: [
                { cmd: 'php artisan make:test PostTest', desc: 'Nowy test feature.', tags: 'test generator' },
                { cmd: 'php artisan make:test CreateOrderTest --unit', desc: 'Nowy test jednostkowy.', tags: 'test unit' },
                { cmd: 'php artisan test', desc: 'Uruchamia cały zestaw testów.', tags: 'test uruchomienie' },
                { cmd: 'php artisan test --parallel', desc: 'Testy równolegle — szybsze w większych projektach.', tags: 'test parallel' },
                { cmd: 'uses(RefreshDatabase::class);', desc: 'Czysta baza przed każdym testem (Pest).', tags: 'baza test izolacja' },
                { cmd: '$this->actingAs($user)->get(\'/dashboard\')->assertOk();', desc: 'Żądanie jako zalogowany użytkownik.', tags: 'actingas feature' },
                { cmd: "Queue::fake(); ... Queue::assertPushed(PublishPost::class);", desc: 'Sprawdza dispatch joba bez wykonania.', tags: 'queue fake' },
                { cmd: "Http::fake(['api.example.com/*' => Http::response([], 200)]);", desc: 'Mock zewnętrznego HTTP.', tags: 'http fake integracja' },
                { cmd: './vendor/bin/pint', desc: 'Formatuje kod według standardu Laravela.', tags: 'pint styl' },
                { cmd: './vendor/bin/phpstan analyse', desc: 'Statyczna analiza typów i błędów.', tags: 'phpstan larastan' }
            ]
        },
        {
            id: 'async',
            title: 'Kolejki, cache, scheduler',
            icon: 'zap',
            description: 'Praca w tle i dane tymczasowe.',
            items: [
                { cmd: 'php artisan queue:listen --tries=3', desc: 'Nasłuchuje kolejki na bieżąco — wygodne lokalnie.', tags: 'queue listen lokalnie' },
                { cmd: 'PublishPost::dispatch($post)->onQueue(\'high\');', desc: 'Wysyła job do wybranej kolejki.', tags: 'dispatch kolejka' },
                { cmd: 'php artisan queue:work --queue=high,default', desc: 'Worker obsługujący kolejki w podanej kolejności.', tags: 'worker kolejka' },
                { cmd: 'php artisan queue:failed', desc: 'Lista nieudanych jobów.', tags: 'failed jobs' },
                { cmd: 'php artisan queue:retry all', desc: 'Ponawia wszystkie nieudane joby.', tags: 'retry failed' },
                { cmd: 'php artisan queue:restart', desc: 'Restart workerów po deployu.', tags: 'deploy restart' },
                { cmd: 'Bus::batch([...])->allowFailures()->dispatch();', desc: 'Grupa jobów z obsługą błędów.', tags: 'batch orkiestracja' },
                { cmd: 'Bus::chain([new A, new B])->dispatch();', desc: 'Sekwencja jobów; błąd przerywa łańcuch.', tags: 'chain sekwencja' },
                { cmd: 'Schedule::job(new SendDailyDigest)->dailyAt(\'07:00\');', desc: 'Zadanie cykliczne w routes/console.php.', tags: 'scheduler cron' },
                { cmd: 'Cache::remember(\'stats\', 300, fn () => ...);', desc: 'Cache z TTL i automatycznym odświeżeniem.', tags: 'cache remember' },
                { cmd: 'Cache::lock(\'sync:prices\', 120)->get();', desc: 'Blokada atomowa dla procesu.', tags: 'lock blokada' }
            ]
        },
        {
            id: 'api',
            title: 'API i frontend',
            icon: 'cloud',
            description: 'Sanctum, Resources, Vite i integracje.',
            items: [
                { cmd: 'php artisan install:api', desc: 'Dodaje routing API i Sanctum.', tags: 'api sanctum instalacja' },
                { cmd: 'Route::middleware(\'auth:sanctum\')->group(...);', desc: 'Chroni trasy API tokenem lub cookie SPA.', tags: 'api auth sanctum' },
                { cmd: 'return new PostResource($post);', desc: 'Jawny kształt odpowiedzi API.', tags: 'resource api' },
                { cmd: 'PostResource::collection($posts);', desc: 'Kolekcja z metadanymi paginacji.', tags: 'resource kolekcja' },
                { cmd: '$this->whenLoaded(\'author\');', desc: 'Dołącza relację tylko gdy załadowana.', tags: 'whenloaded n+1' },
                { cmd: 'Http::timeout(5)->retry(3, 200)->get($url)->throw();', desc: 'Klient HTTP z limitem i retry.', tags: 'http client integracja' },
                { cmd: '@vite([\'resources/css/app.css\', \'resources/js/app.js\'])', desc: 'Podłącza assety Vite w layoucie.', tags: 'vite assety' },
                { cmd: 'npm run dev / npm run build', desc: 'Serwer HMR lub build produkcyjny.', tags: 'vite npm' },
                { cmd: 'return Inertia::render(\'Posts/Index\', [\'posts\' => $posts]);', desc: 'Strona Inertia z propsami.', tags: 'inertia spa' },
                { cmd: 'wire:model.live.debounce.300ms="search"', desc: 'Wiązanie Livewire z opóźnieniem.', tags: 'livewire model' }
            ]
        },
        {
            id: 'deploy',
            title: 'Deploy i diagnostyka',
            icon: 'rocket',
            description: 'Produkcja, cache i utrzymanie.',
            items: [
                { cmd: 'composer install --no-dev --optimize-autoloader', desc: 'Zależności produkcyjne i szybki autoload.', tags: 'deploy composer' },
                { cmd: 'npm ci && npm run build', desc: 'Deterministyczny build assetów.', tags: 'deploy frontend' },
                { cmd: 'php artisan migrate --force', desc: 'Migracje bez interakcji — po backupie.', tags: 'deploy migracje' },
                { cmd: 'php artisan optimize', desc: 'Cache konfiguracji, tras, widoków i zdarzeń.', tags: 'deploy cache' },
                { cmd: 'php artisan optimize:clear', desc: 'Czyści cały cache — do diagnostyki.', tags: 'cache clear' },
                { cmd: 'php artisan config:cache', desc: 'Kompiluje konfigurację; env tylko w config.', tags: 'config cache' },
                { cmd: 'php artisan route:cache', desc: 'Kompiluje trasy; nie działa z domknięciami.', tags: 'route cache' },
                { cmd: 'php artisan view:cache', desc: 'Kompiluje widoki Blade.', tags: 'view cache' },
                { cmd: 'php artisan event:cache', desc: 'Kompiluje mapę zdarzeń i listenerów.', tags: 'event cache deploy' },
                { cmd: 'php artisan down --secret="token"', desc: 'Tryb serwisowy z obejściem dla wybranych.', tags: 'maintenance down' },
                { cmd: 'php artisan storage:link', desc: 'Publiczny link do storage/app/public.', tags: 'storage upload' },
                { cmd: 'php artisan schedule:list', desc: 'Podgląd zadań i następnych uruchomień.', tags: 'scheduler diagnostyka' },
                { cmd: 'php artisan db:show', desc: 'Rozmiar bazy, tabele i aktywne połączenie.', tags: 'diagnostyka baza' }
            ]
        }
    ];
})(window.LARAVELQUEST);
