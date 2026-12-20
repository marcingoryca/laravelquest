/* LaravelQuest — ściągawka (EN) */
window.LQ_EN = window.LQ_EN || {};
window.LQ_EN.cheatsheet = [
    {
        "id": "artisan",
        "title": "Artisan and design",
        "icon": "terminal",
        "description": "Generators, diagnostics and daily commands.",
        "items": [
            {
                "cmd": "php artisan about",
                "desc": "PHP, Laravel versions, database, cache and queue drivers.",
                "tags": "diagnostics versions environment"
            },
            {
                "cmd": "php artisan route:list",
                "desc": "All routes with method, action and middleware.",
                "tags": "routing debug routes"
            },
            {
                "cmd": "php artisan route:list --path=api --except-vendor",
                "desc": "Filters API routes and skips packet routes.",
                "tags": "routing api filter"
            },
            {
                "cmd": "php artisan make:model Post -mfc",
                "desc": "Model + migration + factory + controller.",
                "tags": "model migration generator"
            },
            {
                "cmd": "php artisan make:controller PostController --resource",
                "desc": "Controller with seven CRUD methods.",
                "tags": "generator controller crud"
            },
            {
                "cmd": "php artisan make:request StorePostRequest",
                "desc": "FormRequest with authorization and validation rules.",
                "tags": "formrequest validation"
            },
            {
                "cmd": "php artisan make:middleware EnsureSubscribed",
                "desc": "New middleware class with handle method.",
                "tags": "middleware generator"
            },
            {
                "cmd": "php artisan make:policy PostPolicy --model=Post",
                "desc": "Policy for the Post model.",
                "tags": "authorization policy"
            },
            {
                "cmd": "php artisan make:job PublishPost",
                "desc": "Job class to queue.",
                "tags": "queue job generator"
            },
            {
                "cmd": "php artisan make:event PostPublished",
                "desc": "Domain event.",
                "tags": "event event"
            },
            {
                "cmd": "php artisan make:listener SendWelcomeEmail --event=UserRegistered",
                "desc": "Listener associated with the event.",
                "tags": "listener event"
            },
            {
                "cmd": "php artisan tinker",
                "desc": "Interactive console for checking models and data.",
                "tags": "repl debug data"
            },
            {
                "cmd": "php artisan model:show Post",
                "desc": "Model attributes, relations and casts.",
                "tags": "model diagnostics"
            },
            {
                "cmd": "php artisan config:show services",
                "desc": "Configuration values after including .env.",
                "tags": "config diagnostics"
            },
            {
                "cmd": "php artisan help make:controller",
                "desc": "Syntax and options of the selected command.",
                "tags": "help documentation"
            }
        ]
    },
    {
        "id": "routing",
        "title": "Routing",
        "icon": "route",
        "description": "Defining addresses, parameters and groups.",
        "items": [
            {
                "cmd": "Route::get('/posts', [PostController::class, 'index']);",
                "desc": "A GET route pointing to the controller method.",
                "tags": "get route controller"
            },
            {
                "cmd": "Route::post('/posts', [PostController::class, 'store'])->name('posts.store');",
                "desc": "POST route with name to generate URL.",
                "tags": "post name"
            },
            {
                "cmd": "Route::get('/posts/{post}', [PostController::class, 'show'])->whereNumber('post');",
                "desc": "Numeric parameter; other format does not fit.",
                "tags": "limit parameter"
            },
            {
                "cmd": "Route::get('/archive/{year}/{month?}', $handler);",
                "desc": "Optional parameter with default value in the method.",
                "tags": "optional parameter"
            },
            {
                "cmd": "Route::get('/posts/{post:slug}', $handler);",
                "desc": "Implicit binding on the servant column.",
                "tags": "binding slug"
            },
            {
                "cmd": "->scopeBindings()",
                "desc": "The nested resource must belong to the parent.",
                "tags": "binding scope id"
            },
            {
                "cmd": "Route::middleware(['auth', 'verified'])->group(...);",
                "desc": "A group of routes with common middleware.",
                "tags": "middleware group auth"
            },
            {
                "cmd": "Route::prefix('admin')->name('admin.')->group(...);",
                "desc": "URL and route name prefix.",
                "tags": "group prefix name"
            },
            {
                "cmd": "Route::resource('posts', PostController::class);",
                "desc": "Seven CRUD routes with naming conventions.",
                "tags": "resource crud"
            },
            {
                "cmd": "Route::apiResource('posts', PostController::class);",
                "desc": "Resource without create/edit — for API.",
                "tags": "api resource"
            },
            {
                "cmd": "Route::fallback(fn () => response()->view('errors.404', [], 404));",
                "desc": "Checked 404 for mismatched addresses.",
                "tags": "fallback 404"
            },
            {
                "cmd": "redirect()->route('posts.show', $post);",
                "desc": "Redirection by route name, not URL.",
                "tags": "redirect url"
            }
        ]
    },
    {
        "id": "http",
        "title": "Controllers and requests",
        "icon": "code",
        "description": "HTTP input, responses and session.",
        "items": [
            {
                "cmd": "$request->input('name', $default);",
                "desc": "Value from body or query, with fallback.",
                "tags": "request input"
            },
            {
                "cmd": "$request->string('email')->trim()->lower();",
                "desc": "String normalization by Stringable.",
                "tags": "request string normalization"
            },
            {
                "cmd": "$request->boolean('active');",
                "desc": "Interprets common form values as bool.",
                "tags": "request boolean"
            },
            {
                "cmd": "$request->file('avatar')->store('avatars', 'public');",
                "desc": "Safe upload save with random name.",
                "tags": "upload file storage"
            },
            {
                "cmd": "return view('posts.index', compact('posts'));",
                "desc": "Renders a view with data.",
                "tags": "view reply"
            },
            {
                "cmd": "return response()->json($data, 201);",
                "desc": "JSON response with code 201.",
                "tags": "json api response"
            },
            {
                "cmd": "return redirect()->route('posts.show', $post)->with('status', 'Zapisano.');",
                "desc": "Redirection with flash message.",
                "tags": "redirect flash"
            },
            {
                "cmd": "return back()->withInput()->withErrors(['title' => 'Błąd']);",
                "desc": "Return with data and errors retained.",
                "tags": "back form errors"
            },
            {
                "cmd": "abort_unless($post->isPublic(), 404);",
                "desc": "Aborts the request with 404 if the condition is false.",
                "tags": "abortion 404"
            },
            {
                "cmd": "$request->session()->regenerate();",
                "desc": "New session ID after login — fixation protection.",
                "tags": "session security auth"
            }
        ]
    },
    {
        "id": "blade",
        "title": "Blade",
        "icon": "layout",
        "description": "Views, components and directives.",
        "items": [
            {
                "cmd": "{{ $post->title }}",
                "desc": "Print the value with HTML escaping.",
                "tags": "escaping xss"
            },
            {
                "cmd": "{!! $post->rendered_body !!}",
                "desc": "Raw HTML — only for trusted content.",
                "tags": "html xss"
            },
            {
                "cmd": "@if ($user->isAdmin()) ... @endif",
                "desc": "Condition in template.",
                "tags": "condition"
            },
            {
                "cmd": "@forelse ($posts as $post) ... @empty ... @endforelse",
                "desc": "Loop with empty collection support.",
                "tags": "loop empty"
            },
            {
                "cmd": "@extends('layouts.app') @section('content') ... @endsection",
                "desc": "Layout inheritance and section filling.",
                "tags": "layout section"
            },
            {
                "cmd": "@include('partials.navigation')",
                "desc": "Inserts a simple partial.",
                "tags": "include partial"
            },
            {
                "cmd": "@push('scripts') ... @endpush",
                "desc": "Adds the script to the stack in the layout.",
                "tags": "push stack assets"
            },
            {
                "cmd": "<x-alert type=\"success\">Zapisano</x-alert>",
                "desc": "Using the Blade component with props and slots.",
                "tags": "slot component"
            },
            {
                "cmd": "@csrf",
                "desc": "CSRF token in the form.",
                "tags": "csrf form"
            },
            {
                "cmd": "@method('PATCH')",
                "desc": "Hidden HTTP method for HTML form.",
                "tags": "method patch form"
            },
            {
                "cmd": "@error('email') {{ $message }} @enderror",
                "desc": "Displays a field validation error.",
                "tags": "validation error"
            },
            {
                "cmd": "@can('update', $post) ... @endcan",
                "desc": "Conditionally shows the action in the UI.",
                "tags": "authorization can"
            },
            {
                "cmd": "@json($data)",
                "desc": "Securely embed data as JSON.",
                "tags": "json javascript xss"
            }
        ]
    },
    {
        "id": "eloquent",
        "title": "Eloquent",
        "icon": "database",
        "description": "Models, relationships, queries, and performance.",
        "items": [
            {
                "cmd": "Post::findOrFail($id);",
                "desc": "Model or 404.",
                "tags": "find 404"
            },
            {
                "cmd": "Post::create(['title' => $title]);",
                "desc": "Creates a record; requires fillable/guarded.",
                "tags": "create mass assignment"
            },
            {
                "cmd": "Post::firstOrCreate(['slug' => $slug], ['title' => $title]);",
                "desc": "Find or create a record.",
                "tags": "firstorcreate idempotence"
            },
            {
                "cmd": "Post::updateOrCreate(['slug' => $slug], ['title' => $title]);",
                "desc": "Find and update or create.",
                "tags": "updateorcreate"
            },
            {
                "cmd": "$post->update($data);",
                "desc": "Updates passed fields.",
                "tags": "update"
            },
            {
                "cmd": "$post->delete();",
                "desc": "Deletes a record or sets deleted_at.",
                "tags": "delete softdeletes"
            },
            {
                "cmd": "Post::with('author')->latest()->paginate(15);",
                "desc": "Eager loading and pagination without N+1.",
                "tags": "with n+1 pagination"
            },
            {
                "cmd": "Post::withCount('comments')->get();",
                "desc": "Adds comments_count without loading the collection.",
                "tags": "withcount counter"
            },
            {
                "cmd": "Post::whereHas('tags', fn ($q) => $q->where('slug', 'php'))->get();",
                "desc": "Filters by relationship via EXISTS.",
                "tags": "wherehas relationship"
            },
            {
                "cmd": "$post->loadMissing(['author', 'comments.user']);",
                "desc": "Only loads missing relationships.",
                "tags": "loadmissing relationship"
            },
            {
                "cmd": "Post::published()->recent(7)->get();",
                "desc": "Connecting local scopes.",
                "tags": "scope"
            },
            {
                "cmd": "$post->tags()->sync($ids);",
                "desc": "Sets the exact set of many-to-many relationships.",
                "tags": "sync belongstomany"
            },
            {
                "cmd": "$post->tags()->attach($id);",
                "desc": "Adds a link in an intermediate table.",
                "tags": "attach relationship"
            },
            {
                "cmd": "Model::preventLazyLoading(! app()->isProduction());",
                "desc": "Detects N+1 locally by exception.",
                "tags": "n+1 lazy loading"
            },
            {
                "cmd": "Post::query()->select(['id', 'title'])->get();",
                "desc": "Limits columns; remember the relationship keys.",
                "tags": "select columns"
            },
            {
                "cmd": "Post::chunkById(500, fn ($posts) => ...);",
                "desc": "Processes a large file in batches.",
                "tags": "chunk large data"
            }
        ]
    },
    {
        "id": "database",
        "title": "Migrations and the database",
        "icon": "layers",
        "description": "Schema, seeders, indexes and transactions.",
        "items": [
            {
                "cmd": "php artisan make:migration create_posts_table",
                "desc": "New time-stamped migration.",
                "tags": "migration generator"
            },
            {
                "cmd": "$table->id();",
                "desc": "bigIncrements primary key.",
                "tags": "migration id"
            },
            {
                "cmd": "$table->foreignId('user_id')->constrained()->cascadeOnDelete();",
                "desc": "Foreign key and cascading deletion.",
                "tags": "foreign key migration"
            },
            {
                "cmd": "$table->string('slug')->unique();",
                "desc": "A column with a unique index.",
                "tags": "unique index"
            },
            {
                "cmd": "$table->index(['status', 'published_at']);",
                "desc": "Composite index for filtering and sorting.",
                "tags": "composite index"
            },
            {
                "cmd": "$table->softDeletes();",
                "desc": "Deleted_at column for soft delete.",
                "tags": "softdeletes migration"
            },
            {
                "cmd": "php artisan migrate",
                "desc": "Performs unapplied migrations.",
                "tags": "migration"
            },
            {
                "cmd": "php artisan migrate:status",
                "desc": "Shows the migration status.",
                "tags": "migration status"
            },
            {
                "cmd": "php artisan migrate:fresh --seed",
                "desc": "Restores the database and runs seeders — only locally.",
                "tags": "fresh seed destructive"
            },
            {
                "cmd": "php artisan make:factory PostFactory --model=Post",
                "desc": "Factory associated with the model.",
                "tags": "factory generator"
            },
            {
                "cmd": "Post::factory()->count(30)->published()->create();",
                "desc": "Creates test data with the published variant.",
                "tags": "factory seed"
            },
            {
                "cmd": "DB::transaction(fn () => ..., attempts: 3);",
                "desc": "Atomic operation with retry on deadlock.",
                "tags": "deadlock transaction"
            },
            {
                "cmd": "$product->lockForUpdate();",
                "desc": "Locks the row until the end of the transaction.",
                "tags": "race lock"
            }
        ]
    },
    {
        "id": "validation",
        "title": "Validation",
        "icon": "checkCircle",
        "description": "Rules, FormRequests and messages.",
        "items": [
            {
                "cmd": "$request->validate(['email' => ['required', 'email']]);",
                "desc": "Inline validation and automatic redirect with errors.",
                "tags": "validation request"
            },
            {
                "cmd": "$request->validated();",
                "desc": "Returns only fields covered by rules.",
                "tags": "validated mass assignment"
            },
            {
                "cmd": "Rule::unique('posts', 'slug')->ignore($post);",
                "desc": "Uniqueness excluding the current record.",
                "tags": "unique update"
            },
            {
                "cmd": "Rule::exists('tags', 'id');",
                "desc": "Checks for the existence of a value in a table.",
                "tags": "exists relationship"
            },
            {
                "cmd": "['password' => ['required', 'confirmed', Password::min(8)->mixedCase()->numbers()]]",
                "desc": "Complex password rules and confirmation.",
                "tags": "password password"
            },
            {
                "cmd": "['avatar' => ['required', 'image', 'max:2048']]",
                "desc": "File validation: image up to 2 MB.",
                "tags": "file upload"
            },
            {
                "cmd": "public function authorize(): bool",
                "desc": "Authorization before validation in FormRequest.",
                "tags": "formrequest authorize"
            },
            {
                "cmd": "public function messages(): array",
                "desc": "Custom error messages.",
                "tags": "messages"
            },
            {
                "cmd": "$errors->has('email') / @error('email')",
                "desc": "Check and display field errors.",
                "tags": "pale errors"
            }
        ]
    },
    {
        "id": "security",
        "title": "Security and authentication",
        "icon": "shield",
        "description": "Authentication, permissions and data protection.",
        "items": [
            {
                "cmd": "Auth::attempt($credentials, $remember);",
                "desc": "Login via guard and hash verification.",
                "tags": "authlogin"
            },
            {
                "cmd": "session()->regenerate();",
                "desc": "New session ID after login.",
                "tags": "fixation session"
            },
            {
                "cmd": "Auth::logout(); session()->invalidate(); session()->regenerateToken();",
                "desc": "Full logout and session invalidation.",
                "tags": "logout csrf session"
            },
            {
                "cmd": "$user->createToken('device', ['posts:read']);",
                "desc": "Sanctum token with limited permissions.",
                "tags": "sanctum token api"
            },
            {
                "cmd": "$this->authorize('update', $post);",
                "desc": "Checks the policy for a specific model.",
                "tags": "authorization policy"
            },
            {
                "cmd": "$user->can('update', $post);",
                "desc": "Programmatic policy or gate check for user.",
                "tags": "can authorization"
            },
            {
                "cmd": "Gate::define('manage-users', fn ($user) => $user->is_admin);",
                "desc": "Simple permission without a model.",
                "tags": "gate permissions"
            },
            {
                "cmd": "Hash::make($password); Hash::check($plain, $hash);",
                "desc": "Password hashing and verification.",
                "tags": "hash password"
            },
            {
                "cmd": "URL::temporarySignedRoute('invoices.download', now()->addMinutes(30), ['invoice' => $invoice]);",
                "desc": "Signed link with expiration date.",
                "tags": "signed url file"
            },
            {
                "cmd": "Route::middleware('throttle:api')->group(...);",
                "desc": "Request limit for route group.",
                "tags": "rate limit"
            }
        ]
    },
    {
        "id": "testing",
        "title": "Tests and quality",
        "icon": "check",
        "description": "Feature, unit, fakes and static analysis.",
        "items": [
            {
                "cmd": "php artisan make:test PostTest",
                "desc": "New test feature.",
                "tags": "test generator"
            },
            {
                "cmd": "php artisan make:test CreateOrderTest --unit",
                "desc": "New unit test.",
                "tags": "test unit"
            },
            {
                "cmd": "php artisan test",
                "desc": "Runs the entire test suite.",
                "tags": "run test"
            },
            {
                "cmd": "php artisan test --parallel",
                "desc": "Parallel testing — faster for larger projects.",
                "tags": "parallel test"
            },
            {
                "cmd": "uses(RefreshDatabase::class);",
                "desc": "Clean base before each test (Pest).",
                "tags": "isolation test database"
            },
            {
                "cmd": "$this->actingAs($user)->get('/dashboard')->assertOk();",
                "desc": "Request as logged in user.",
                "tags": "actingas feature"
            },
            {
                "cmd": "Queue::fake(); ... Queue::assertPushed(PublishPost::class);",
                "desc": "Checks for a dispatch job without execution.",
                "tags": "queue fake"
            },
            {
                "cmd": "Http::fake(['api.example.com/*' => Http::response([], 200)]);",
                "desc": "External HTTP mock.",
                "tags": "http fake integration"
            },
            {
                "cmd": "./vendor/bin/pint",
                "desc": "Format the code according to the Laravel standard.",
                "tags": "pint style"
            },
            {
                "cmd": "./vendor/bin/phpstan analyse",
                "desc": "Static type and error analysis.",
                "tags": "phpstan larastan"
            }
        ]
    },
    {
        "id": "async",
        "title": "Queues, cache, scheduler",
        "icon": "zap",
        "description": "Background work and temporary data.",
        "items": [
            {
                "cmd": "php artisan queue:listen --tries=3",
                "desc": "Listens to the queue on an ongoing basis — conveniently local.",
                "tags": "queue listen locally"
            },
            {
                "cmd": "PublishPost::dispatch($post)->onQueue('high');",
                "desc": "Sends the job to the selected queue.",
                "tags": "dispatch queue"
            },
            {
                "cmd": "php artisan queue:work --queue=high,default",
                "desc": "A worker that handles queues in the given order.",
                "tags": "worker queue"
            },
            {
                "cmd": "php artisan queue:failed",
                "desc": "List of failed jobs.",
                "tags": "failed jobs"
            },
            {
                "cmd": "php artisan queue:retry all",
                "desc": "Redoes all failed jobs.",
                "tags": "retry failed"
            },
            {
                "cmd": "php artisan queue:restart",
                "desc": "Restart of workers after deployment.",
                "tags": "deploy restart"
            },
            {
                "cmd": "Bus::batch([...])->allowFailures()->dispatch();",
                "desc": "Group of jobs with error handling.",
                "tags": "batch orchestration"
            },
            {
                "cmd": "Bus::chain([new A, new B])->dispatch();",
                "desc": "Job sequence; error breaks the chain.",
                "tags": "chain sequence"
            },
            {
                "cmd": "Schedule::job(new SendDailyDigest)->dailyAt('07:00');",
                "desc": "Recurring task in routes/console.php.",
                "tags": "scheduler cron"
            },
            {
                "cmd": "Cache::remember('stats', 300, fn () => ...);",
                "desc": "Cache with TTL and automatic refresh.",
                "tags": "cache remember"
            },
            {
                "cmd": "Cache::lock('sync:prices', 120)->get();",
                "desc": "Atomic lock for the process.",
                "tags": "lock lock"
            }
        ]
    },
    {
        "id": "api",
        "title": "API and frontend",
        "icon": "cloud",
        "description": "Sanctum, Resources, Vite and integrations.",
        "items": [
            {
                "cmd": "php artisan install:api",
                "desc": "Adds API and Sanctum routing.",
                "tags": "api sanctum installation"
            },
            {
                "cmd": "Route::middleware('auth:sanctum')->group(...);",
                "desc": "Protects API routes with a SPA token or cookie.",
                "tags": "api auth sanctum"
            },
            {
                "cmd": "return new PostResource($post);",
                "desc": "Explicit API response shape.",
                "tags": "resource api"
            },
            {
                "cmd": "PostResource::collection($posts);",
                "desc": "Collection with pagination metadata.",
                "tags": "resource collection"
            },
            {
                "cmd": "$this->whenLoaded('author');",
                "desc": "Includes a relation only when loaded.",
                "tags": "whenloaded n+1"
            },
            {
                "cmd": "Http::timeout(5)->retry(3, 200)->get($url)->throw();",
                "desc": "HTTP client with limit and retry.",
                "tags": "http client integration"
            },
            {
                "cmd": "@vite(['resources/css/app.css', 'resources/js/app.js'])",
                "desc": "Connects Vite assets in the layout.",
                "tags": "vite assets"
            },
            {
                "cmd": "npm run dev / npm run build",
                "desc": "HMR server or production build.",
                "tags": "vite npm"
            },
            {
                "cmd": "return Inertia::render('Posts/Index', ['posts' => $posts]);",
                "desc": "Inertia website with props.",
                "tags": "inertia spa"
            },
            {
                "cmd": "wire:model.live.debounce.300ms=\"search\"",
                "desc": "Livewire binding with delay.",
                "tags": "livewire model"
            }
        ]
    },
    {
        "id": "deploy",
        "title": "Deploy and diagnostics",
        "icon": "rocket",
        "description": "Production, cache and maintenance.",
        "items": [
            {
                "cmd": "composer install --no-dev --optimize-autoloader",
                "desc": "Production dependencies and fast autoload.",
                "tags": "deploy composer"
            },
            {
                "cmd": "npm ci && npm run build",
                "desc": "Deterministic asset build.",
                "tags": "deploy frontend"
            },
            {
                "cmd": "php artisan migrate --force",
                "desc": "Migrations without interaction — after backup.",
                "tags": "deploy migrations"
            },
            {
                "cmd": "php artisan optimize",
                "desc": "Cache of configurations, routes, views and events.",
                "tags": "deploy cache"
            },
            {
                "cmd": "php artisan optimize:clear",
                "desc": "Clears the entire cache — for diagnostics.",
                "tags": "cache clear"
            },
            {
                "cmd": "php artisan config:cache",
                "desc": "Compiles the configuration; env only in config.",
                "tags": "config cache"
            },
            {
                "cmd": "php artisan route:cache",
                "desc": "Compiles routes; doesn't work with closures.",
                "tags": "route cache"
            },
            {
                "cmd": "php artisan view:cache",
                "desc": "Compiles Blade views.",
                "tags": "view cache"
            },
            {
                "cmd": "php artisan event:cache",
                "desc": "Compiles a map of events and listeners.",
                "tags": "event cache deploy"
            },
            {
                "cmd": "php artisan down --secret=\"token\"",
                "desc": "Service mode with bypass for selected ones.",
                "tags": "maintenance down"
            },
            {
                "cmd": "php artisan storage:link",
                "desc": "Public link to storage/app/public.",
                "tags": "storage upload"
            },
            {
                "cmd": "php artisan schedule:list",
                "desc": "Preview of tasks and next runs.",
                "tags": "scheduler diagnostics"
            },
            {
                "cmd": "php artisan db:show",
                "desc": "Database size, tables and active connection.",
                "tags": "diagnostics database"
            }
        ]
    }
];
