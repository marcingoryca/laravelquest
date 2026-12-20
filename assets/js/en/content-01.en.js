/* LaravelQuest — moduł 01 (EN) */
window.LQ_EN = window.LQ_EN || {};
window.LQ_EN.lessons = window.LQ_EN.lessons || [];
window.LQ_EN.lessons.push.apply(window.LQ_EN.lessons, [
    {
        "id": "m01-l1",
        "module": "m01",
        "title": "What is Laravel and why choose it",
        "summary": "Framework as a set of decisions: MVC, ecosystem and convention philosophy.",
        "lead": "Laravel is not a collection of clickable functions. It is an opinionated framework: it proposes a specific division of responsibilities and specific tools. Understanding this proposition is more important than memorizing a list of commands.",
        "level": "start",
        "minutes": 12,
        "objectives": [
            "Explain what Laravel does for an application and what it still requires from the developer",
            "Bind MVC to directories and classes in the project",
            "List the main components of an ecosystem and their role",
            "Recognize the situation in which the framework is more of a hindrance than a help"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "The framework as a contract",
                "html": "<p><strong>Laravel is a web application framework in PHP. </strong> It provides a framework: a way to receive HTTP requests, a view layer, database access, validation, authentication, a task queue, tests and implementation tools. It does not replace architecture — it imposes a starting point from which one must consciously depart or develop it.</p><p>The most important word is <em>convention </em>. If the model is named <code>Post</code>, Laravel looks for the <code>posts</code> table by default. If the controller is called <code>PostController</code>, it goes to <code>app/Http/Controllers</code>. Thanks to this, a new person in the project finds the code faster, and the programmer makes fewer decisions that do not bring business value.</p><p>Laravel is also <strong>full-stack </strong>: it has a server layer and a set of tools for the client layer (Vite, Livewire, Inertia, starter kits). This doesn't mean you have to use everything. It means that the elements are designed to work together.</p>"
            },
            {
                "kind": "cards",
                "title": "The ecosystem at a glance",
                "items": [
                    {
                        "title": "Routing",
                        "icon": "route",
                        "html": "Maps HTTP addresses to controllers. Public application contract."
                    },
                    {
                        "title": "Eloquent",
                        "icon": "database",
                        "html": "ORM: models, relations, casts and database queries."
                    },
                    {
                        "title": "Blade",
                        "icon": "layout",
                        "html": "Template engine with escaping and components."
                    },
                    {
                        "title": "Artisan",
                        "icon": "terminal",
                        "html": "CLI for code generation, migration, testing and diagnostics."
                    },
                    {
                        "title": "Queues",
                        "icon": "zap",
                        "html": "Background work: emails, webhooks, reports, file processing."
                    },
                    {
                        "title": "Sanctum",
                        "icon": "shield",
                        "html": "API tokens and SPA authentication without adding OAuth."
                    },
                    {
                        "title": "PHPUnit / Pest",
                        "icon": "checkCircle",
                        "html": "Unit and functional tests on a real application."
                    },
                    {
                        "title": "Vite",
                        "icon": "code",
                        "html": "Build assets, HMR and frontend file versioning."
                    }
                ]
            },
            {
                "kind": "prose",
                "title": "MVC without the mystique",
                "html": "<p><strong>Model </strong> describes data and rules related to them — most often the Eloquent class, but also a domain service. <strong>View </strong> is responsible for the presentation: Blade template, Livewire component or Inertia page. The <strong>Controller </strong> receives the request, runs the appropriate operation and returns the response.</p><p>MVC does not say that all the logic must be in the model. In practice, the controller should be thin: validation goes into the FormRequest, complex operation goes into the action or service, and the model holds the data mapping and relationships. The framework provides layers, but the boundaries of responsibility are set by the team.</p><p>In Laravel 11 and 12, the framework has been simplified: there is no longer <code>app/Http/Kernel.php</code> or <code>app/Console/Kernel.php</code>. The middleware and routing configuration is located in <code>bootstrap/app.php</code>. This is important because many older guides show files that are simply not present in the new project.</p>"
            },
            {
                "kind": "code",
                "title": "The smallest possible application",
                "file": "routes/web.php",
                "lang": "php",
                "code": "<?php\n\nuse Illuminate\\Support\\Facades\\Route;\n\nRoute::get('/', function () {\n    return view('welcome');\n});\n\nRoute::get('/o-nas', function () {\n    return 'About us';\n});",
                "notes": [
                    {
                        "label": "use ...Route",
                        "text": "Imports a routing facade. Thanks to it, you call static methods that go to the router object from the container."
                    },
                    {
                        "label": "Route::get",
                        "text": "Records a route for the HTTP GET method only. Other methods (POST, PUT, PATCH, DELETE) require separate declarations or <code>Route::match</code>."
                    },
                    {
                        "label": "Path and closure",
                        "text": "The first argument is the relative address. The second is the function that is supposed to return the answer. Laravel turns the returned view or string into a Response object."
                    },
                    {
                        "label": "view('welcome')",
                        "text": "Renders the <code>resources/views/welcome.blade.php</code> template. The view name uses dots instead of directories."
                    }
                ],
                "note": "This is enough to run the website, but in a real application the routes should point to the controllers. Closures are convenient in prototypes and small applications."
            },
            {
                "kind": "compare",
                "title": "When a framework helps and when it hinders",
                "left": {
                    "title": "Laravel makes sense",
                    "tone": "good",
                    "html": "<ul><li>Web application or API with typical needs: auth, forms, database, mail, queues.</li><li>The team wants common conventions and a quick start.</li><li>Development should be predictable, not experimental.</li><li>You need ready-made, proven security mechanisms.</li></ul>"
                },
                "right": {
                    "title": "Consider something else",
                    "tone": "bad",
                    "html": "<ul><li>A microservice with one endpoint and minimal dependencies.</li><li>A very specific domain model in which the framework would dictate the struggle.</li><li>An environment without PHP 8.2+ and without the ability to maintain Composer dependencies.</li><li>The team does not know PHP and does not want to learn it — the framework will not replace the language.</li></ul>"
                },
                "note": "Laravel is optimal for teams that value consistency. It is not a universal solution to every problem."
            },
            {
                "kind": "callout",
                "tone": "why",
                "title": "Why \"full-stack\" matters",
                "html": "<p>Most problems in a web application are not individual functions, but their combinations: user session affects permissions, permissions per view, view per form, form validation, validation per write, subscription to queue and email. Laravel delivers these elements in one, consistent model. This makes integration cheaper than putting together five independent libraries.</p><p>The price is just as real: you need to know the framework's way of thinking. Copying code without understanding it leads to an application that \"works\" but you don't know why.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Laravel is an opinionated framework: it offers structure and conventions, not just libraries.",
                    "MVC separates data, presentation, and coordination, but does not absolve you from boundary design.",
                    "In new versions, the startup configuration is in <code>bootstrap/app.php</code>, not in the Kernel.",
                    "Choosing a framework is a decision about the cost of maintenance, not only about the speed of the first commit."
                ]
            }
        ]
    },
    {
        "id": "m01-l2",
        "module": "m01",
        "title": "Installation and anatomy of the project",
        "summary": "What exactly is in the directories and which files really need to be edited.",
        "lead": "Laravel's directory tree only looks big at the beginning. In practice, 90% of work happens in several places. This lesson maps your project so that you don't find files by trial and error.",
        "level": "start",
        "minutes": 14,
        "objectives": [
            "Select the correct way to create the project",
            "Describe the role of each top-level directory",
            "Indicate the files responsible for routing, configuration and HTTP input",
            "Securely configure your local environment"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Requirements worth checking before installation",
                "html": "<p>Laravel 11 and 12 require <strong>PHP 8.2+</strong> and Composer. Node.js and npm are useful for the frontend. The database is not mandatory at the start, but you need it sooner or later: SQLite is enough for learning and testing, MySQL/PostgreSQL/MariaDB in production.</p><p>For local work you can use <strong>Herd </strong> (Windows/macOS), <strong>Laravel Sail </strong> (Docker), Valet (macOS) or plain <code>php artisan serve</code>. Herd and Sail solve problems with PHP extensions and the server, but are not required. Before choosing a tool, check the PHP version and available extensions: <code>pdo</code>, <code>mbstring</code>, <code>openssl</code>, <code>fileinfo</code>, <code>tokenizer</code>.</p>"
            },
            {
                "kind": "terminal",
                "title": "Three ways to create a project",
                "entries": [
                    {
                        "cmd": "composer create-project laravel/laravel blog",
                        "out": "Creating a \"laravel/laravel\" project at \"./blog\"\nInstalling laravel/laravel (v12.x)\n...\nApplication ready! Build something amazing."
                    },
                    {
                        "cmd": "laravel new blog",
                        "out": "┌ Which starter kit would you like to install? ─────────────┐\n│ None                                                      │\n│ React                                                     │\n│ Vue                                                       │\n│ Livewire                                                  │\n└───────────────────────────────────────────────────────────┘"
                    },
                    {
                        "cmd": "cd blog && php artisan serve",
                        "out": "INFO  Server running on [http://127.0.0.1:8000].\nPress Ctrl+C to stop the server"
                    }
                ],
                "note": "<code>composer create-project</code> works everywhere and does not require a global installer. <code>laravel new</code> gives an interactive starter kit selection. You will run Sail later with <code>php artisan sail:install</code>."
            },
            {
                "kind": "table",
                "title": "Directory map — what goes where",
                "head": [
                    "Path",
                    "Role",
                    "When you look there"
                ],
                "rows": [
                    [
                        "<code>app/</code>",
                        "Application code: models, controllers, requests, policies, jobs, providers.",
                        "Every day. This is the heart of the project."
                    ],
                    [
                        "<code>bootstrap/</code>",
                        "Start the application. <code>app.php</code> configures routing, middleware and exception handling.",
                        "When you add a middleware alias, global middleware or your own exception handler."
                    ],
                    [
                        "<code>config/</code>",
                        "Configuration files: database, cache, sessions, mail, queues, logs.",
                        "When you change the behavior of the framework. Values come from <code>.env</code>."
                    ],
                    [
                        "<code>database/</code>",
                        "Migrations, seeders, factories, SQLite directory.",
                        "Whenever the schema and test data are changed."
                    ],
                    [
                        "<code>public/</code>",
                        "Server docroot: <code>index.php</code>, public assets, <code>build/</code> from Vite.",
                        "When setting up a server or adding static files."
                    ],
                    [
                        "<code>resources/</code>",
                        "Blade views, CSS/JS source, language files.",
                        "When working on the interface and translations."
                    ],
                    [
                        "<code>routes/</code>",
                        "<code>web.php</code>, <code>console.php</code>, optional <code>api.php</code>.",
                        "When adding addresses and recurring tasks."
                    ],
                    [
                        "<code>storage/</code>",
                        "Logs, framework cache, sessions, private uploads, compiled views.",
                        "When you debug, clear the cache or repair permissions."
                    ],
                    [
                        "<code>tests/</code>",
                        "Feature and Unit tests, Pest/PHPUnit configuration.",
                        "With any significant change in behavior."
                    ],
                    [
                        "<code>vendor/</code>",
                        "Composer dependencies.",
                        "Almost never by hand. Don't commit to the repository."
                    ],
                    [
                        "<code>.env</code>",
                        "Environment configuration and secrets.",
                        "Locally and on the server. Never in the repository."
                    ],
                    [
                        "<code>artisan</code>",
                        "CLI entry point.",
                        "You run the commands: <code>php artisan ...</code>."
                    ]
                ],
                "note": "Remember <code>public/</code>: the web server must point there. Exposing the project root directory would reveal <code>.env</code>, code and logs."
            },
            {
                "kind": "code",
                "title": "The most important startup file for the new Laravel",
                "file": "bootstrap/app.php",
                "lang": "php",
                "code": "<?php\n\nuse Illuminate\\Foundation\\Application;\nuse Illuminate\\Foundation\\Configuration\\Exceptions;\nuse Illuminate\\Foundation\\Configuration\\Middleware;\n\nreturn Application::configure(basePath: dirname(__DIR__))\n    ->withRouting(\n        web: __DIR__.'/../routes/web.php',\n        commands: __DIR__.'/../routes/console.php',\n        health: '/up',\n    )\n    ->withMiddleware(function (Middleware $middleware) {\n        //\n    })\n    ->withExceptions(function (Exceptions $exceptions) {\n        //\n    })->create();",
                "notes": [
                    {
                        "label": "Application::configure",
                        "text": "Creates and configures an application instance. This is a new, fluid interface instead of the old Kernel classes."
                    },
                    {
                        "label": "withRouting",
                        "text": "Registers route files. <code>web.php</code> gets the <code>web</code> middleware group, and <code>commands.php</code> handles CLI and scheduler tasks."
                    },
                    {
                        "label": "health: '/up'",
                        "text": "Adds a health endpoint. It is useful in monitoring and load balancers."
                    },
                    {
                        "label": "withMiddleware",
                        "text": "Space for aliases, groups and global middleware. Here you will add, for example, <code>$middleware->alias([...])</code>."
                    },
                    {
                        "label": "withExceptions",
                        "text": "A place for your own reporting and exception rendering, e.g. JSON for the API."
                    }
                ],
                "note": "If the guide tells you to edit <code>app/Http/Kernel.php</code>, it applies to Laravel 10 or earlier. On 11/12 this file does not exist."
            },
            {
                "kind": "code",
                "title": "Environment configuration — only what matters",
                "file": ".env",
                "lang": "bash",
                "code": "APP_NAME=Laravel\nAPP_ENV=local\nAPP_KEY=base64:...\nAPP_DEBUG=true\nAPP_URL=http://localhost\n\nDB_CONNECTION=sqlite\n# DB_DATABASE=/absolute/path/to/database.sqlite\n\nSESSION_DRIVER=database\nQUEUE_CONNECTION=database\nCACHE_STORE=database",
                "notes": [
                    {
                        "label": "APP_KEY",
                        "text": "Encryption key. It is generated by <code>php artisan key:generate</code>. Without it, sessions, cookies and encrypted data will not work."
                    },
                    {
                        "label": "APP_DEBUG",
                        "text": "<code>false</code> must be in production. Enabled debug shows stack trace, paths and configuration fragments."
                    },
                    {
                        "label": "DB_CONNECTION",
                        "text": "Selects a driver. SQLite is convenient for local and testing use, but is not the target choice for heavy traffic."
                    },
                    {
                        "label": "SESSION_DRIVER",
                        "text": "Sessions in the database survive process restarts and run in multiple instances. <code>file</code> is simpler, but worse at scaling."
                    },
                    {
                        "label": "QUEUE_CONNECTION",
                        "text": "Determines where jobs go. <code>sync</code> executes them immediately; <code>database</code> or <code>redis</code> — in the background."
                    }
                ],
                "note": "In <code>config/</code> files, read values via <code>env()</code>, but outside them use <code>config()</code>. After <code>config:cache</code>, direct calls to <code>env()</code> outside the config may return <code>null</code>."
            },
            {
                "kind": "steps",
                "title": "The first five minutes of the new project",
                "items": [
                    "Run <code>php artisan about</code> to see the PHP version, Laravel, database driver and cache.",
                    "Configure <code>.env</code>, then execute <code>php artisan key:generate</code> (if the key does not exist).",
                    "Create a database and run <code>php artisan migrate</code>. SQLite is enough to start with.",
                    "Check <code>php artisan route:list</code>. You will see which addresses already exist and what middleware surrounds them.",
                    "Open <code>resources/views/welcome.blade.php</code> and edit the text to confirm that you are editing the correct file."
                ],
                "note": "Only then add the first model and route. The most common mistake of beginners is generating dozens of files without checking whether the application starts at all."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "What not to commit",
                "html": "<p><code>.env</code> contains secrets and environment configuration — should be in <code>.gitignore</code>. Likewise <code>vendor/</code>, <code>node_modules/</code>, <code>storage/logs/</code> and compiled assets. The repository is supposed to describe the code and dependencies, not contain the developer's machine.</p><p>If a secret accidentally ended up in the repository, it is not enough to remove it in the next commit. You need to invalidate the key and clear the history.</p>"
            },
            {
                "kind": "checklist",
                "title": "Before you continue",
                "items": [
                    "I know that the docroot is <code>public/</code> and not the project directory.",
                    "I can point to the file responsible for routing and middleware configuration.",
                    "I understand what <code>APP_KEY</code> is for and why <code>APP_DEBUG</code> needs to be disabled in production.",
                    "I know that <code>vendor/</code> and <code>.env</code> do not go to the repository."
                ]
            }
        ]
    },
    {
        "id": "m01-l3",
        "module": "m01",
        "title": "HTTP request lifecycle",
        "summary": "From public/index.php through middleware and router to response and termination.",
        "lead": "When something doesn't work, the most important question is: at what stage? The request lifecycle is Laravel's diagnostic map. Without it, debugging is guesswork.",
        "level": "start",
        "minutes": 15,
        "objectives": [
            "Trace the request from the HTTP input to the response",
            "Explain the role of bootstrap/app.php, middleware and router",
            "Distinguish between global, group and route middleware",
            "Indicate the best place to debug a given issue"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "One request, multiple layers",
                "html": "<p>Every HTTP request enters via <code>public/index.php</code>. This is the only PHP file that the web server sees. It loads the Composer autoloader, creates an application with <code>bootstrap/app.php</code> and forwards the request to the HTTP layer.</p><p>Then the <strong>middleware pipeline </strong> runs. Any middleware can do something before the controller, call the next link, and do something after returning. Finally, the router matches the method and path, runs the controller, and turns the result into a response. After sending the response, <code>terminate</code> tasks may still run — e.g. writing logs.</p><p>There are no <code>HttpKernel</code> and <code>ConsoleKernel</code> classes in Laravel 11/12. The application is configured declaratively in <code>bootstrap/app.php</code>, and the framework creates the necessary objects itself. Fewer files, but you need to know where to go with the configuration.</p>"
            },
            {
                "kind": "steps",
                "title": "Step-by-step request path",
                "items": [
                    "<strong>Server → public/index.php. </strong> PHP runs the only public entry point. The headers and body go to the Request object.",
                    "<strong>Autoload and bootstrap. </strong> Composer loads the classes, and <code>bootstrap/app.php</code> creates the application and registers providers.",
                    "<strong>Global middleware. </strong> E.g. error handling, string trimming, CORS, trusted proxy. They work for every request.",
                    "<strong>Router. </strong> Matches the HTTP method and URI. Takes into account prefixes, domains and parameter restrictions.",
                    "<strong>Middleware routes and groups. </strong> E.g. <code>auth</code>, <code>verified</code>, <code>throttle</code>, own permissions. The order matters.",
                    "<strong>Controller/closure. </strong> Receives parameters, invokes logic, and returns a view, JSON, redirect, or file.",
                    "<strong>Response. </strong> The framework normalizes the result, sets headers, cookies and status.",
                    "<strong>Terminate. </strong> After sending the response, any terminating tasks are launched (e.g. session recording, logging in)."
                ],
                "note": "The 404 error usually occurs at the router stage. Error 500 — in a controller, view or service. Redirection to login — in middleware <code>auth</code>. The \"not working\" information itself does not indicate a stage."
            },
            {
                "kind": "code",
                "title": "Pipe configuration at startup",
                "file": "bootstrap/app.php",
                "lang": "php",
                "code": "return Application::configure(basePath: dirname(__DIR__))\n    ->withRouting(\n        web: __DIR__.'/../routes/web.php',\n        api: __DIR__.'/../routes/api.php',\n        commands: __DIR__.'/../routes/console.php',\n        health: '/up',\n        then: function () {\n            Route::middleware('api')\n                ->prefix('api/v1')\n                ->group(base_path('routes/api_v1.php'));\n        },\n    )\n    ->withMiddleware(function (Middleware $middleware) {\n        $middleware->append(\\App\\Http\\Middleware\\TrackRequest::class);\n        $middleware->alias([\n            'subscribed' => \\App\\Http\\Middleware\\EnsureSubscribed::class,\n        ]);\n    })\n    ->withExceptions(function (Exceptions $exceptions) {\n        $exceptions->shouldRenderJsonWhen(\n            fn ($request) => $request->is('api/*'),\n        );\n    })->create();",
                "notes": [
                    {
                        "label": "withRouting(api: ...)",
                        "text": "Registers an API file with the prefix <code>/api</code> and the middleware group <code>api</code>. The file does not exist by default in Laravel 11/12 — <code>php artisan install:api</code> adds it."
                    },
                    {
                        "label": "then: function ()",
                        "text": "Allows you to register additional routes after the main routing, e.g. versioned API with the <code>api/v1</code> prefix."
                    },
                    {
                        "label": "append",
                        "text": "Adds middleware to the end of the global stack. <code>prepend</code> inserts them at the beginning — this is important when the middleware depends on the order."
                    },
                    {
                        "label": "alias",
                        "text": "Creates a short name for use in routes: <code>->middleware('subscribed')</code>. Without an alias, you would have to provide the full class name."
                    },
                    {
                        "label": "shouldRenderJsonWhen",
                        "text": "Forces JSON responses for exceptions in the API, instead of an HTML error page."
                    }
                ],
                "note": "Global middleware works even for routes that do not exist. Routing middleware starts only after the route has been matched."
            },
            {
                "kind": "table",
                "title": "Where to look for the problem",
                "head": [
                    "Symptom",
                    "Most likely stage",
                    "What to check"
                ],
                "rows": [
                    [
                        "404 for an existing address",
                        "Router",
                        "<code>route:list</code>, HTTP method, prefix, route order conflict."
                    ],
                    [
                        "Redirect to <code>/login</code>",
                        "Route middleware",
                        "Presence of <code>auth</code>, session state, guard and user model."
                    ],
                    [
                        "419 Page Expired",
                        "CSRF middleware",
                        "Token in the form, session, cookie domain, page refresh."
                    ],
                    [
                        "Error 500 without context",
                        "Controller or view",
                        "<code>storage/logs/laravel.log</code>, <code>APP_DEBUG</code>, stack trace."
                    ],
                    [
                        "No data in view",
                        "Controller/View",
                        "Variable names, <code>compact()</code>, eager loading, cache."
                    ],
                    [
                        "Slow response",
                        "Base / external API",
                        "Number of queries, N+1, timeouts, cache, profiling."
                    ]
                ],
                "note": "Diagnostics starts with establishing a stage, not with a random code change. Logs and <code>route:list</code> are cheaper than restarting the server."
            },
            {
                "kind": "callout",
                "tone": "why",
                "title": "Why middleware order is a contract",
                "html": "<p>Middleware works like an onion: the first one added may abort the request before the next ones. If <code>auth</code> is in front of middleware loading the user from the token, authorization will not work. If CORS follows an error handler, the error response may have no CORS headers. The framework has a default order, but you have to insert your own middleware consciously — via <code>append</code>, <code>prepend</code> or <code>priority</code>.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Each request enters through <code>public/index.php</code> and is configured in <code>bootstrap/app.php</code>.",
                    "Middleware forms a pipeline: before, around and after the controller.",
                    "The router adjusts the route only after the global middleware.",
                    "The symptom indicates the stage — learn to map 404, 419, 403 and 500 to the correct layers."
                ]
            }
        ]
    },
    {
        "id": "m01-l4",
        "module": "m01",
        "title": "Conventions, Artisan and everyday tools",
        "summary": "Naming that the framework reads and commands that save time.",
        "lead": "Artisan is not a magical generator. This is a set of commands that create files according to convention and show the application status. Once you understand the conventions, generators are no longer a black box.",
        "level": "start",
        "minutes": 13,
        "objectives": [
            "Use naming conventions for models, tables, and classes",
            "Use Artisan generators with the appropriate flags",
            "Diagnose the project with <code>about</code>, <code>route:list</code> and <code>tinker</code>",
            "Know when generated code requires manual correction"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Convention instead of configuration",
                "html": "<p>Laravel draws names from convention. The <code>Post</code> model in the <code>AppModels</code> namespace corresponds to the <code>posts</code> table. The primary key is <code>id</code> and the timestamps are <code>created_at</code> and <code>updated_at</code>. If you follow these rules, you don't need to configure anything.</p><p>The conventions also cover relationships: the <code>comments()</code> method in the <code>Post</code> model points to the <code>Comment</code> model and defaults to the foreign key <code>post_id</code>. The <code>author()</code> method requires an explicit class indication, because \"author\" is not a model name. The framework doesn't guess the intent — it uses the names you provide.</p><p>It's worth knowing the limits: the convention is default, not forced. An older database with the <code>articles</code> table may require <code>protected $table = 'articles'</code>. It's normal. It's worse when each model breaks the convention for no reason — then the team loses predictability.</p>"
            },
            {
                "kind": "table",
                "title": "Most important conventions",
                "head": [
                    "Item",
                    "Convention",
                    "Example"
                ],
                "rows": [
                    [
                        "Model",
                        "Single name, StudlyCase",
                        "<code>App\\Models\\Post</code>"
                    ],
                    [
                        "Table",
                        "Plural, snake_case",
                        "<code>posts</code>, <code>blog_posts</code>"
                    ],
                    [
                        "Master key",
                        "Column <code>id</code>, auto-increment or UUID",
                        "<code>id</code>"
                    ],
                    [
                        "Foreign key",
                        "Singular model + <code>_id</code>",
                        "<code>post_id</code>"
                    ],
                    [
                        "Controller",
                        "Noun + <code>Controller</code>",
                        "<code>PostController</code>"
                    ],
                    [
                        "FormRequest",
                        "Verb + model + <code>Request</code>",
                        "<code>StorePostRequest</code>"
                    ],
                    [
                        "Policy",
                        "Model + <code>Policy</code>",
                        "<code>PostPolicy</code>"
                    ],
                    [
                        "Job",
                        "Verb + noun",
                        "<code>PublishPost</code>"
                    ],
                    [
                        "Event",
                        "Noun in the past tense",
                        "<code>PostPublished</code>"
                    ],
                    [
                        "View",
                        "Dots instead of directories",
                        "<code>posts.show</code> → <code>posts/show.blade.php</code>"
                    ]
                ],
                "note": "Plural names and past tenses are not an aesthetic whim. They are read by generators, reports, factories and politicians. Consistency reduces the number of explicit configurations."
            },
            {
                "kind": "code",
                "title": "One generator, several files",
                "file": "terminal",
                "lang": "bash",
                "code": "php artisan make:model Post -mfc\n\n# -m  migration\n# -f  factory\n# -c  controller\n# -s  seeder\n# -r  resource controller\n# -R  requests (store/update)\n# -p  policy",
                "notes": [
                    {
                        "label": "make:model Post",
                        "text": "Creates <code>app/Models/Post.php</code>. The model inherits from <code>Illuminate\\Database\\Eloquent\\Model</code>."
                    },
                    {
                        "label": "-m",
                        "text": "Adds time-stamped migration. It creates the table — the model itself does not change the schema."
                    },
                    {
                        "label": "-f",
                        "text": "Adds a factory for generating test data and seeding."
                    },
                    {
                        "label": "-c",
                        "text": "Adds a controller. Combined with <code>-r</code> you will get resource methods."
                    },
                    {
                        "label": "-R",
                        "text": "Generates FormRequests for writing and updating. Requires prior existence of a controller or model."
                    }
                ],
                "note": "Flags can be combined, but do not generate everything \"in stock\". Every empty file is technical debt and a place where someone will later add logic without a plan."
            },
            {
                "kind": "terminal",
                "title": "Four commands to start the day",
                "entries": [
                    {
                        "cmd": "php artisan about",
                        "out": "Environment ...................................................... local\nDebug Mode ........................................................ ENABLED\nCache ............................................................. file\nSession ........................................................... database\nQueue ............................................................. database\nPHP ............................................................... 8.4.14\nLaravel ........................................................... 12.x"
                    },
                    {
                        "cmd": "php artisan route:list --except-vendor",
                        "out": "GET|HEAD  / ............................................................ \nGET|HEAD  up ........................................................... \nGET|HEAD  posts ....................... posts.index › PostController@index\nPOST      posts ....................... posts.store › PostController@store"
                    },
                    {
                        "cmd": "php artisan tinker",
                        "out": "Psy Shell v0.12.7 (PHP 8.4.14 — cli)\n> App\\Models\\User::count()\n= 3\n> User::first()->email\n= \"demo@example.com\""
                    },
                    {
                        "cmd": "php artisan help make:controller",
                        "out": "Description:\n  Create a new controller class\n\nUsage:\n  make:controller [options] [--] <name>"
                    }
                ],
                "note": "<code>about</code> shows the environment, <code>route:list</code> — the real HTTP contract, <code>tinker</code> — a quick data check, and <code>help</code> — the syntax without looking in the documentation."
            },
            {
                "kind": "cards",
                "title": "Commands worth knowing early",
                "items": [
                    {
                        "title": "route:list",
                        "icon": "route",
                        "html": "Filters routes by name, method and middleware. Diagnostics Basics 404."
                    },
                    {
                        "title": "migrate",
                        "icon": "database",
                        "html": "Performs unapplied migrations. <code>migrate:status</code> shows the status."
                    },
                    {
                        "title": "db:show",
                        "icon": "gauge",
                        "html": "Database preview: tables, sizes, connections. Requires a configured connection."
                    },
                    {
                        "title": "model:show",
                        "icon": "layers",
                        "html": "Model attributes, relations and casts without reading the code."
                    },
                    {
                        "title": "config:show",
                        "icon": "file",
                        "html": "Configuration value after including <code>.env</code>."
                    },
                    {
                        "title": "optimize",
                        "icon": "zap",
                        "html": "Cache of configurations, routes, views and events. In production."
                    }
                ]
            },
            {
                "kind": "callout",
                "tone": "tip",
                "title": "Read generated code",
                "html": "<p>After <code>make:model Post -mfc</code>, open all four files. You'll see what the framework considers a skeleton: an empty model, a migration from <code>id</code> and <code>timestamps</code>, a controller with resource methods, and a factory with random data. This is the fastest way to learn conventions — the generator shows you the expected shape before you add the logic.</p>"
            },
            {
                "kind": "checklist",
                "title": "Before you continue",
                "items": [
                    "I know why the <code>Post</code> model defaults to the <code>posts</code> table.",
                    "I can generate a model with migration, factory and controller with one command.",
                    "I can check real routes with <code>route:list</code>.",
                    "I know that <code>tinker</code> is for experimentation, not production logic."
                ]
            }
        ]
    }
]);
