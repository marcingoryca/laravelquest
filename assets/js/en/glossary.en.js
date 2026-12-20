/* LaravelQuest — słownik pojęć (EN) */
window.LQ_EN = window.LQ_EN || {};
window.LQ_EN.glossaryCategories = [
    {
        "id": "all",
        "label": "All"
    },
    {
        "id": "fundamenty",
        "label": "Foundations"
    },
    {
        "id": "http",
        "label": "HTTP and routing"
    },
    {
        "id": "dane",
        "label": "Data and Eloquent"
    },
    {
        "id": "bezpieczenstwo",
        "label": "Security"
    },
    {
        "id": "architektura",
        "label": "Architecture"
    },
    {
        "id": "async",
        "label": "Background and performance"
    },
    {
        "id": "frontend",
        "label": "Frontend"
    },
    {
        "id": "jakosc",
        "label": "Quality and production"
    }
];
window.LQ_EN.glossary = [
    {
        "term": "Artisan",
        "key": "Artisan",
        "category": "fundamenty",
        "short": "Laravel command line: generators, migrations, diagnostics.",
        "body": "<p><code>php artisan</code> is the entrance to the framework tools. Generates classes (<code>make:model</code>, <code>make:controller</code>), runs migrations, queue, scheduler and tests. You add your own commands via <code>make:command</code> when the operation is to be repeated from the terminal or in the pipeline.</p><p>Artisan is not magic: each command is a PHP class with a signature, arguments and options. Before you write a bash script, check whether the Artisan command is enough.</p>",
        "see": [
            "m01-l4"
        ]
    },
    {
        "term": "Service container",
        "key": "Kontener usług",
        "category": "architektura",
        "short": "A registry of objects and their dependencies, managed by the framework.",
        "body": "<p>Service container knows how to build an object and what to inject into it. Instead of creating <code>new ReportService(new PdfBuilder(), new Storage())</code> in the controller, you declare the dependency in the constructor and the container resolves the graph.</p><p>A container is not a container for arbitrary data. It's a mechanism of composition. Overusing <code>app()</code> and hidden dependencies makes testing more difficult than manual <code>new</code>.</p>",
        "see": [
            "m08-l1"
        ]
    },
    {
        "term": "Service provider",
        "key": "Service provider",
        "category": "architektura",
        "short": "Place for registering services, bindings and package configuration.",
        "body": "<p>Providers start at application startup. In <code>register()</code> you bind the interface to the implementation, in <code>boot()</code> you register events, views or rules that require a ready-made container.</p><p>A good provider has one task and does not perform heavy operations with each request. Keep your Business Logic in the services, not in the provider.</p>",
        "see": [
            "m08-l2"
        ]
    },
    {
        "term": "Facade",
        "key": "Facade",
        "category": "architektura",
        "short": "Static interface to an object being resolved from a container.",
        "body": "<p><code>Cache::get()</code> looks like a static method, but underneath it goes to the instance from the container. This allows tests to replace the implementation via <code>Cache::fake()</code> or binding.</p><p>Facada is convenient in application code, but in domain classes it is better to have an explicit dependency in the constructor. A static call hides the dependency from the reader and static analysis.</p>",
        "see": [
            "m08-l2"
        ]
    },
    {
        "term": "Middleware",
        "key": "Middleware",
        "category": "http",
        "short": "The request processing layer before or after the controller.",
        "body": "<p>Middleware creates a pipeline: checks session, authentication, permissions, headers or request limit. It can break the chain with a response or forward the request via <code>$next($request)</code>.</p><p>The order matters. <code>auth</code> before <code>verified</code> makes sense, the other way around doesn't. Middleware does not replace resource authorization: the policy knows whether a user can edit a specific record.</p>",
        "see": [
            "m07-l1",
            "m02-l3"
        ]
    },
    {
        "term": "Route model binding",
        "key": "Route model binding",
        "category": "http",
        "short": "Automatic conversion of route parameter to model.",
        "body": "<p>The pair of <code>{post}</code> and the <code>Post $post</code> argument causes Laravel to retrieve the record itself and return a 404 when it is not present. Instead of manual <code>findOrFail()</code>, you get a pure controller.</p><p>You bind <code>{post:slug}</code> on a different column. In nested resources, add <code>scopeBindings()</code> so that the comment must belong to the specified post — otherwise it is easy to IDOR.</p>",
        "see": [
            "m02-l2"
        ]
    },
    {
        "term": "Resource controller",
        "key": "Resource controller",
        "category": "http",
        "short": "Seven conventional CRUD actions in one class.",
        "body": "<p><code>Route::resource('posts', PostController::class)</code> generates index, create, store, show, edit, update and destroy routes. The convention of names and methods reduces the number of decisions and facilitates navigation in the project.</p><p><code>apiResource</code> removes create and edit because the API does not render forms. When an operation does not fit CRUD, add a separate route instead of bending the resource.</p>",
        "see": [
            "m02-l4"
        ]
    },
    {
        "term": "FormRequest",
        "key": "FormRequest",
        "category": "http",
        "short": "A class that groups authorization and request validation rules.",
        "body": "<p>FormRequest moves validation outside of the controller. The <code>rules()</code> method describes the shape of the data, <code>authorize()</code> checks the right to operate, and <code>messages()</code> allows you to specify messages.</p><p>Validation is never authorization. Valid data from a non-privileged user must still be rejected by the policy or gate.</p>",
        "see": [
            "m03-l4"
        ]
    },
    {
        "term": "CSRF",
        "key": "CSRF",
        "category": "bezpieczenstwo",
        "short": "Protection against requests made on behalf of the logged in user.",
        "body": "<p>The CSRF token confirms that the form comes from your application. In Blade you add <code>@csrf</code>; Laravel verifies the token for state changing methods.</p><p>Don't disable CSRF \"because the API doesn't work\". For the API, use Sanctum tokens or a properly configured SPA cookie. Add exceptions pointwise and consciously.</p>",
        "see": [
            "m04-l4",
            "m07-l4"
        ]
    },
    {
        "term": "XSS",
        "key": "XSS",
        "category": "bezpieczenstwo",
        "short": "Script injection via data displayed without escaping.",
        "body": "<p>Blade escapes <code>{{ $value }}</code> by default. Raw <code>{!! $value !!}</code> is only safe for content that is trusted or has previously been stripped of HTML.</p><p>Escaping is context dependent: HTML, attribute, URL and JavaScript have different rules. Pass data to JS via <code>@json</code> or <code>Js::from()</code>, not by manually concatenating strings.</p>",
        "see": [
            "m04-l1"
        ]
    },
    {
        "term": "Mass assignment",
        "key": "Mass assignment",
        "category": "bezpieczenstwo",
        "short": "Bulk recording of fields from an array, controlled by fillable or guarded.",
        "body": "<p><code>Post::create($request->all())</code> will write everything in the request if the model allows it. The attacker can add <code>is_admin</code> or <code>user_id</code>.</p><p>Protect the model with <code>$fillable</code> or <code>$guarded</code>, but especially pass <code>$request->validated()</code> and set critical fields explicitly on the server side.</p>",
        "see": [
            "m05-l1"
        ]
    },
    {
        "term": "SQL injection",
        "key": "SQL injection",
        "category": "bezpieczenstwo",
        "short": "SQL injection via unsafe query concatenation.",
        "body": "<p>Query builder and Eloquent use bindings, so <code>where('email', $email)</code> is safe. The problem occurs with <code>DB::raw()</code>, dynamic column names and stringing conditions.</p><p>Always pass values as parameters. Validate column names and sorting directions with a white list, because the binding does not include SQL identifiers.</p>",
        "see": [
            "m06-l4"
        ]
    },
    {
        "term": "Sanctum",
        "key": "Sanctum",
        "category": "bezpieczenstwo",
        "short": "Lightweight API tokens and SPA authentication in Laravel.",
        "body": "<p>Sanctum supports personal tokens for API clients and cookie-based auth for SPA applications in the same domain. It does not require full OAuth unless you need to delegate permissions between services.</p><p>Give the token minimal abilities, set an expiration date and invalidate it on logout. The token in localStorage is vulnerable to XSS — for SPAs, the HttpOnly cookie is safer.</p>",
        "see": [
            "m10-l1"
        ]
    },
    {
        "term": "Gate",
        "key": "Gate",
        "category": "bezpieczenstwo",
        "short": "Authority rule without a model or for a simple decision.",
        "body": "<p><code>Gate::define('manage-users', fn ($user) => $user->is_admin)</code> checks global permission. You use <code>Gate::allows()</code>, <code>@can</code> or <code>authorize()</code>.</p><p>Gate is suitable for record-independent decisions. When a rule applies to a specific model, the policy is clearer and scales better.</p>",
        "see": [
            "m07-l3"
        ]
    },
    {
        "term": "Policy",
        "key": "Policy",
        "category": "bezpieczenstwo",
        "short": "A class with permission rules for a specific model.",
        "body": "<p>Policy groups methods <code>view</code>, <code>update</code>, <code>delete</code> and other model decisions. Laravel maps it by name or registers it explicitly in <code>AppServiceProvider</code>.</p><p>Call <code>$this->authorize('update', $post)</code> in the controller or FormRequest. Hiding the button in Blade is for UX, not endpoint security.</p>",
        "see": [
            "m07-l3",
            "m04-l4"
        ]
    },
    {
        "term": "Guard",
        "key": "Guard",
        "category": "bezpieczenstwo",
        "short": "Authentication method: session, token, other provider.",
        "body": "<p>Guard defines where a user's identity comes from. The default <code>web</code> uses a session, <code>sanctum</code> uses a token or cookie, and your own guard can handle a different account type.</p><p>Guard answers the question \"who are you\", not \"what are you allowed to do\". Always perform authorization via gates and policies.</p>",
        "see": [
            "m07-l2"
        ]
    },
    {
        "term": "Rate limiting",
        "key": "Rate limiting",
        "category": "bezpieczenstwo",
        "short": "Limiting the number of requests per time unit.",
        "body": "<p>Limiter protects logins, APIs and expensive endpoints from abuse and accidental client loops. You define it by <code>RateLimiter::for()</code> and middleware <code>throttle</code>.</p><p>Set the limit per user or IP and return the headers <code>Retry-After</code>. Too aggressive a limit breaks integration; too mild does not stop the attack.</p>",
        "see": [
            "m10-l4"
        ]
    },
    {
        "term": "Eloquent",
        "key": "Eloquent",
        "category": "dane",
        "short": "Laravel ORM: model as table row representation.",
        "body": "<p>The model maps the record, defines relationships, casts and behaviors. <code>Post::find(1)</code> returns an object with attributes and methods, not a raw array.</p><p>Eloquent is convenient, but it does not free you from thinking about SQL. Each call can generate a query, and the relationships in the loop can generate an N+1 problem.</p>",
        "see": [
            "m05-l1"
        ]
    },
    {
        "term": "N+1",
        "key": "N+1",
        "category": "dane",
        "short": "One base query and an additional query for each record.",
        "body": "<p>You download 50 posts and in the view you refer to <code>$post->author</code>. Without eager loading, 1 + 50 queries are created. On a larger scale, this is the main cause of slow lists.</p><p>The cure is <code>with('author')</code>, <code>withCount()</code> or conscious data restriction. Enable <code>preventLazyLoading()</code> locally to make the issue manifest as an exception rather than a silent performance drop.</p>",
        "see": [
            "m05-l3"
        ]
    },
    {
        "term": "Eager loading",
        "key": "Eager loading",
        "category": "dane",
        "short": "Retrieve the relationship earlier with one additional query.",
        "body": "<p><code>Post::with('author', 'tags')->get()</code> fetches posts and their stories in advance, instead of asking about each story separately. This is the simplest optimization for lists and detail views.</p><p>Don't load everything just in case. Eager loading that is too broad increases memory and response time. Choose relationships that the view actually uses.</p>",
        "see": [
            "m05-l3"
        ]
    },
    {
        "term": "Lazy loading",
        "key": "Lazy loading",
        "category": "dane",
        "short": "Downloading the report only on the first reference.",
        "body": "<p>Eloquent by default tightens the relationship when you need it. In a single record this is convenient, in a loop it leads to N+1.</p><p>Lazy loading is not bad in itself. The bad thing is unaware lazy loading where the number of records increases.</p>",
        "see": [
            "m05-l3"
        ]
    },
    {
        "term": "Accessor and mutator",
        "key": "Accessor i mutator",
        "category": "dane",
        "short": "Value transformation when reading and writing an attribute.",
        "body": "<p>Accessor formats data coming out of the model, e.g. shortens text or appends a URL. The mutator normalizes the data before saving, e.g. removes spaces from an email.</p><p>Accessor should not execute queries. It is called on every read, so the list of records will turn into an avalanche of SQL. Count aggregations in the query.</p>",
        "see": [
            "m05-l4"
        ]
    },
    {
        "term": "Cast",
        "key": "Cast",
        "category": "dane",
        "short": "Declaration of the type of a model attribute, e.g. datetime or enum.",
        "body": "<p><code>protected $casts = ['published_at' => 'datetime']</code> causes the model to return a Carbon object rather than a string. Casts include JSON, collections, enums, decimal, encrypted and hashed.</p><p>Cast is a type contract throughout the model. Set it consciously because it changes the reading and writing behavior, not just the appearance in the view.</p>",
        "see": [
            "m05-l4"
        ]
    },
    {
        "term": "Scope",
        "key": "Scope",
        "category": "dane",
        "short": "A reusable named condition fragment.",
        "body": "<p><code>Post::published()->recent(7)</code> reads better than the repeated string <code>where()</code>. You define the local scope in the model and can combine it with other conditions.</p><p>Global scope works on every query of the model and can be dangerous because it also hides data in the administration. Use it rarely and document it.</p>",
        "see": [
            "m05-l5"
        ]
    },
    {
        "term": "Soft delete",
        "key": "Soft delete",
        "category": "dane",
        "short": "Hide the record with deleted_at instead of permanently deleting it.",
        "body": "<p>After adding <code>SoftDeletes</code> and the <code>deleted_at</code> column, the model disappears from the default queries, but the row remains in the database. You can restore it with <code>restore()</code> or delete it permanently with <code>forceDelete()</code>.</p><p>Soft delete does not exempt you from GDPR and retention policy. The data still exists and still needs to be protected and deleted at some point.</p>",
        "see": [
            "m05-l1"
        ]
    },
    {
        "term": "Migration",
        "key": "Migracja",
        "category": "dane",
        "short": "Versioned database schema change.",
        "body": "<p>Migration is a file with the <code>up()</code> and <code>down()</code> methods, run by Artisan. Thanks to this, every team member and every pipeline recreates the same pattern.</p><p>After implementation, do not edit the old migration — add a new one. <code>migrate:fresh</code> is destructive and not part of the production ritual.</p>",
        "see": [
            "m06-l1"
        ]
    },
    {
        "term": "Seeder",
        "key": "Seeder",
        "category": "dane",
        "short": "A class that populates the database with startup or demo data.",
        "body": "<p>Seeder run by <code>db:seed</code> creates roles, categories, admin account or demo data. It should be idempotent if you run it multiple times.</p><p>Do not include test data or passwords in the production seeder. Demo data should be clearly separated from data required to run the application.</p>",
        "see": [
            "m06-l2"
        ]
    },
    {
        "term": "Factory",
        "key": "Fabryka",
        "category": "dane",
        "short": "Recipe for a sample model for tests and seeds.",
        "body": "<p>The factory generates records with random, meaningful data. <code>Post::factory()->count(10)->create()</code> gives you a ready-made test set without manually filling in each field.</p><p>The states (<code>published()</code>, <code>draft()</code>) describe the variants. Set relationships with <code>for()</code> and <code>has()</code> so that foreign keys are consistent.</p>",
        "see": [
            "m06-l2"
        ]
    },
    {
        "term": "Query builder",
        "key": "Query builder",
        "category": "dane",
        "short": "Building SQL queries programmatically without Eloquent models.",
        "body": "<p><code>DB::table('posts')->where(...)</code> gives less overhead than Eloquent and full control over the shape of the query. Works well for reports, aggregations and batch operations.</p><p>Query builder doesn't know relationships or casts, so you don't get models. Choose it when the query is important, not object-oriented convenience.</p>",
        "see": [
            "m06-l4",
            "m05-l5"
        ]
    },
    {
        "term": "Transaction",
        "key": "Transakcja",
        "category": "dane",
        "short": "Atomic Operation Group: All or Nothing.",
        "body": "<p><code>DB::transaction()</code> commits changes only after all operations are completed. The error rolls back the entire transaction, which protects against partial saving, e.g. debiting the account without creating an order.</p><p>The transaction should be short. Don't send emails or call an external API inside, because you'll hold locks and increase response times.</p>",
        "see": [
            "m06-l3"
        ]
    },
    {
        "term": "Index",
        "key": "Indeks",
        "category": "dane",
        "short": "A structure to speed up column searches.",
        "body": "<p>An index on a filtered or sorted column reduces table scanning. A composite index is important when the query filters on several columns in a specific order.</p><p>Indexes are not free: they increase the size of the database and slow down storage. Add them based on real queries and execution plan, not just in case.</p>",
        "see": [
            "m06-l3"
        ]
    },
    {
        "term": "Foreign key",
        "key": "Klucz obcy",
        "category": "dane",
        "short": "A database constraint that maintains the consistency of related records.",
        "body": "<p><code>foreignId('user_id')->constrained()</code> creates a column and a constraint. The database will reject a post indicating a non-existent user, even if the application has a bug.</p><p>Choose the parent deletion behavior consciously: <code>cascadeOnDelete</code>, <code>restrictOnDelete</code> or <code>nullOnDelete</code>. The cascade is convenient, but it can remove more than you expect.</p>",
        "see": [
            "m06-l3"
        ]
    },
    {
        "term": "Job",
        "key": "Job",
        "category": "async",
        "short": "Task performed in the background by a queue worker.",
        "body": "<p>Job moves expensive work beyond the request cycle: email sending, PDF generation, image processing. <code>dispatch()</code> saves the job and the worker executes it later.</p><p>The job should be idempotent, have a trial limit and error handling. A side effect triggered twice cannot destroy data.</p>",
        "see": [
            "m09-l1"
        ]
    },
    {
        "term": "Queue worker",
        "key": "Queue worker",
        "category": "async",
        "short": "A process that retrieves and executes jobs from a queue.",
        "body": "<p><code>php artisan queue:work</code> runs as a long-living process. In production, you run it under supervision (Supervisor, systemd, container) and restart it after deployment via <code>queue:restart</code>.</p><p>Worker keeps the code in memory. Without a restart after deployment, it can execute the old version of the class for many hours.</p>",
        "see": [
            "m09-l1"
        ]
    },
    {
        "term": "Scheduler",
        "key": "Scheduler",
        "category": "async",
        "short": "Schedule of recurring tasks run by cron.",
        "body": "<p>In <code>routes/console.php</code> you declare <code>Schedule::job(...)->dailyAt('07:00')</code>. One cron entry calls <code>schedule:run</code> every minute and Laravel decides what happens.</p><p>Jobs must be idempotent and resistant to overlapping. Use <code>withoutOverlapping()</code> and monitor whether the scheduler actually starts.</p>",
        "see": [
            "m09-l3"
        ]
    },
    {
        "term": "Cache",
        "key": "Cache",
        "category": "async",
        "short": "Storing the result in fast storage for a specified period of time.",
        "body": "<p><code>Cache::remember('stats', 300, fn () => ...)</code> returns the value from the cache or calculates it and stores it. Cache reduces the load on the database and external APIs.</p><p>The cache must be invalidated. Key it with version or tag, set TTL and remember that old data may be worse than slow but correct data.</p>",
        "see": [
            "m09-l4"
        ]
    },
    {
        "term": "Atomic lock",
        "key": "Blokada atomowa",
        "category": "async",
        "short": "A mechanism to ensure that only one process performs an operation.",
        "body": "<p><code>Cache::lock('sync:prices', 120)->get()</code> protects a critical section from parallel execution. This is simpler than your own flag table, but still requires handling when the previous process fails.</p><p>A lock does not replace a transaction. A transaction protects data integrity, a lock protects operation exclusivity.</p>",
        "see": [
            "m09-l4"
        ]
    },
    {
        "term": "Event and listener",
        "key": "Event i listener",
        "category": "architektura",
        "short": "An event describes the fact that the listener responds with a side effect.",
        "body": "<p>Event says \"what happened\" (<code>OrderPlaced</code>), listener says \"what to do\" (<code>SendOrderConfirmation</code>). It allows you to separate the main operation from side effects.</p><p>Listener should not be a mandatory step in the transaction. If the effect must be guaranteed, use a job with retry and monitoring.</p>",
        "see": [
            "m08-l3"
        ]
    },
    {
        "term": "Observer",
        "key": "Observer",
        "category": "architektura",
        "short": "Response to the model lifecycle: creating, updated, deleted.",
        "body": "<p>Observer groups responses to Eloquent events. Suitable for auditing, cleaning related data or setting derived fields.</p><p>Observers run on every model save, including seeds and tests. Move heavy operations to a job, and keep business logic that requires context in a website or action.</p>",
        "see": [
            "m08-l3"
        ]
    },
    {
        "term": "DTO",
        "key": "DTO",
        "category": "architektura",
        "short": "An object that moves structured data between layers.",
        "body": "<p>Data Transfer Object replaces a loose array with a concrete shape: fields, types, and constructor validation. Thanks to this, the website does not guess whether the key exists.</p><p>DTO is not an entity or model. It is not saved to the database and should not contain business logic.</p>",
        "see": [
            "m08-l4"
        ]
    },
    {
        "term": "API Resource",
        "key": "API Resource",
        "category": "http",
        "short": "Class defining the shape of the API response.",
        "body": "<p>Resource separates the model from the API contract. You can hide fields, rename, and include relationships only if they are loaded (<code>whenLoaded</code>).</p><p>The shape of the response is the contract with the customer. Change it with versioning or a transition period, not by random modification.</p>",
        "see": [
            "m10-l2"
        ]
    },
    {
        "term": "Webhook",
        "key": "Webhook",
        "category": "http",
        "short": "Request sent by an external service after an event.",
        "body": "<p>Webhook informs your application about payment, delivery or status change. You receive it as a regular POST endpoint, but you need to verify the signature and handle repetitions.</p><p>Do not assume order or single delivery. Record event ID and make handling idempotent.</p>",
        "see": [
            "m10-l3"
        ]
    },
    {
        "term": "Idempotency",
        "key": "Idempotencja",
        "category": "http",
        "short": "Performing the operation multiple times produces the same effect.",
        "body": "<p>A retry request, retry job, or duplicate webhook cannot create two orders or collect payments twice. You achieve idempotence via a unique key, operation state, or <code>firstOrCreate()</code>.</p><p>This is a requirement for distributed systems, not an elegant addition. The network fails and the client does not know whether the request has arrived.</p>",
        "see": [
            "m10-l3",
            "m09-l1"
        ]
    },
    {
        "term": "Vite",
        "key": "Vite",
        "category": "frontend",
        "short": "Build tool for assets, HMR and file versioning.",
        "body": "<p>Laravel uses Vite for CSS and JavaScript. In development, the HMR server runs, in production, <code>npm run build</code> creates minified hash files.</p><p>Do not commit <code>node_modules</code>, but commit the lockfile. The Vite manifest must exist before deploy, otherwise <code>@vite</code> will not find assets.</p>",
        "see": [
            "m11-l1"
        ]
    },
    {
        "term": "Livewire",
        "key": "Livewire",
        "category": "frontend",
        "short": "Interactive PHP components without writing a separate SPA.",
        "body": "<p>Livewire maintains server-side component state and updates the DOM through requests. It gives SPA-like responsiveness while retaining Laravel's Blade and routing.</p><p>Every interaction is an HTTP request. Design components so that they do not refresh entire lists and do heavy queries on each character.</p>",
        "see": [
            "m11-l2"
        ]
    },
    {
        "term": "Inertia.js",
        "key": "Inertia.js",
        "category": "frontend",
        "short": "SPA with server-side routing without a separate API.",
        "body": "<p>Inertia renders React/Vue/Svelte pages, but controllers return props instead of JSON API. Navigation takes place without a full reload and addresses are still handled by Laravel.</p><p>This is a good solution when you want a SPA without maintaining two contracts. You still need to design props, authorization, and error handling.</p>",
        "see": [
            "m11-l3"
        ]
    },
    {
        "term": "Blade component",
        "key": "Komponent Blade",
        "category": "frontend",
        "short": "Reusable view fragment with props and slot.",
        "body": "<p><code><x-alert type=\"success\">...</x-alert></code> uses a class or anonymous template. The component gets props, a slot and an attribute bag, so it can be visually consistent and accessible.</p><p>Keep the presentation in the component, not database queries. Pass heavy data from the controller or composer's view.</p>",
        "see": [
            "m04-l3"
        ]
    },
    {
        "term": "Slot",
        "key": "Slot",
        "category": "frontend",
        "short": "The place in the component where the transferred content goes.",
        "body": "<p><code>{{ $slot }}</code> inserts content between component tags. Named slots allow you to fill several areas, such as the header and footer.</p><p>The slot is the content of the caller, so escaping still applies. Do not assume that the data in the slot is safe.</p>",
        "see": [
            "m04-l3"
        ]
    },
    {
        "term": "Pest and PHPUnit",
        "key": "Pest i PHPUnit",
        "category": "jakosc",
        "short": "Unit and functional testing tools.",
        "body": "<p>PHPUnit is the standard runner, Pest adds cleaner syntax. Feature tests go through routing, middleware and database; Unit tests test a single class in isolation.</p><p>The test is intended to be deterministic. Use factories and <code>RefreshDatabase</code> instead of relying on the state of the local database.</p>",
        "see": [
            "m12-l1"
        ]
    },
    {
        "term": "Telescope",
        "key": "Telescope",
        "category": "jakosc",
        "short": "Diagnostic panel: requests, queries, jobs, logs.",
        "body": "<p>Telescope shows what the application is doing in a given request: SQL, time, mail, cache, events and exceptions. This is the first tool for \"why is this site slow\".</p><p>Do not run full Telescope in production with no access and sampling restrictions. Collects sensitive data.</p>",
        "see": [
            "m12-l2"
        ]
    },
    {
        "term": "Horizon",
        "key": "Horizon",
        "category": "jakosc",
        "short": "Redis panel and queue configuration in Laravel.",
        "body": "<p>Horizon shows throughput, wait times, failed jobs and worker processes. Allows you to scale queues and diagnose congestion.</p><p>Requires Redis. For a small application, the database queue and <code>queue:failed</code> may be enough; Horizon makes sense when queues are critical.</p>",
        "see": [
            "m09-l2"
        ]
    },
    {
        "term": "Octane",
        "key": "Octane",
        "category": "jakosc",
        "short": "Keeping the application in memory between requests.",
        "body": "<p>Octane runs Laravel once and handles multiple requests without full bootstrap. Provides a large performance gain, but requires caution with global state and long-lived objects.</p><p>Do not assume that static state resets between requests. Test under Octane if you use it.</p>",
        "see": [
            "m12-l4"
        ]
    },
    {
        "term": "Zero-downtime deploy",
        "key": "Zero-downtime deploy",
        "category": "jakosc",
        "short": "Deployment without interruption in application operation.",
        "body": "<p>The strategy assumes a new version next to the old one, migrations compatible in both directions, health check and traffic switching after success. The old version must work with the new schema for the duration of the deployment.</p><p>It's a process, not a single command. It requires a rollback plan and conscious migration management.</p>",
        "see": [
            "m12-l3"
        ]
    },
    {
        "term": "Test feature",
        "key": "Test feature",
        "category": "jakosc",
        "short": "Test passing through the application's public input.",
        "body": "<p>Test feature sends an HTTP request, checks the status, redirection, response content and database status. This allows it to test routing, middleware and controller together.</p><p>Don't test every detail of the implementation. Test the contract: what the user sees and what happens to the data.</p>",
        "see": [
            "m12-l1"
        ]
    }
];
