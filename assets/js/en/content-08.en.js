/* LaravelQuest — moduł 08 (EN) */
window.LQ_EN = window.LQ_EN || {};
window.LQ_EN.lessons = window.LQ_EN.lessons || [];
window.LQ_EN.lessons.push.apply(window.LQ_EN.lessons, [
    {
        "id": "m08-l1",
        "module": "m08",
        "title": "Container and dependency injection",
        "summary": "How Laravel creates objects and why interfaces matter.",
        "lead": "Service container is a registry and object factory. Instead of creating dependencies via <code>new</code>, you declare them in the constructor and Laravel resolves them automatically. This is the foundation of testability and implementation replacement.",
        "level": "advanced",
        "minutes": 14,
        "objectives": [
            "Explain autowiring and the role of a container",
            "Register bindings, singletons and interface implementations",
            "Use constructor and method injection",
            "Avoid redundant abstractions"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Container is not magic",
                "html": "<p>When Laravel creates a controller, it checks its constructor. If the parameter has a class type, the container will try to create that class and pass it to the constructor. This is <strong>autowiring </strong>. If a class has its own dependencies, the container will resolve them recursively. You don't have to manually create object graphs.</p><p><strong>Binding </strong> tells the container what to return for a given key. <code>bind()</code> creates a new instance for each solution, <code>singleton()</code> creates one per application lifecycle, and <code>scoped()</code> creates one per request or job. This distinction is important for shared state and tests.</p><p>Interface + binding allow you to change the implementation without changing the consumer. The controller depends on <code>PaymentGateway</code>, and the provider decides whether it is Stripe, Przelewy24 or fake in the tests. Not every class needs an interface. Abstraction makes sense when there is a viable alternative or system boundary.</p>"
            },
            {
                "kind": "code",
                "title": "Interface, implementation and binding",
                "file": "app/Contracts/PaymentGateway.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Contracts;\n\nuse App\\Models\\Order;\n\ninterface PaymentGateway\n{\n    public function charge(Order $order): string;\n}",
                "notes": [
                    {
                        "label": "Interface",
                        "text": "Describes the contract: what a payment gateway can do. Does not contain provider details."
                    },
                    {
                        "label": "Order $order",
                        "text": "The method takes a domain model, not a raw array. This ensures that the implementation has full context."
                    },
                    {
                        "label": "string",
                        "text": "Returns the transaction ID. The rest of the details are up to implementation."
                    }
                ],
                "note": "Don't create an interface \"for the future\" if there will never be a second implementation. Tests can use a mock without an interface, although the interface makes it easy to replace."
            },
            {
                "kind": "code",
                "title": "Implementation and registration with the provider",
                "file": "app/Providers/AppServiceProvider.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Providers;\n\nuse App\\Contracts\\PaymentGateway;\nuse App\\Services\\StripePaymentGateway;\nuse Illuminate\\Support\\ServiceProvider;\n\nclass AppServiceProvider extends ServiceProvider\n{\n    public function register(): void\n    {\n        $this->app->singleton(PaymentGateway::class, function ($app) {\n            return new StripePaymentGateway(\n                config('services.stripe.secret'),\n            );\n        });\n    }\n\n    public function boot(): void\n    {\n        //\n    }\n}",
                "notes": [
                    {
                        "label": "singleton",
                        "text": "One instance per application lifecycle. The HTTP client can be shared, but do not store user state in it."
                    },
                    {
                        "label": "config('services.stripe.secret')",
                        "text": "The secret comes from the configuration, not from <code>env()</code> directly. After <code>config:cache</code> this is the only correct way."
                    },
                    {
                        "label": "register()",
                        "text": "Place for registering bindings. Do not query the database or send emails here — the application is not fully launched yet."
                    },
                    {
                        "label": "boot()",
                        "text": "Place for registering listeners, Blade directives, extensions. It runs on all providers."
                    }
                ],
                "note": "In tests you can replace the binding with <code>$this->app->instance(PaymentGateway::class, $fake)</code>. This is much faster than a real API."
            },
            {
                "kind": "code",
                "title": "Injecting in the controller",
                "file": "app/Http/Controllers/CheckoutController.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Http\\Controllers;\n\nuse App\\Contracts\\PaymentGateway;\nuse App\\Models\\Order;\nuse Illuminate\\Http\\Request;\n\nclass CheckoutController extends Controller\n{\n    public function __construct(\n        private readonly PaymentGateway $payments,\n    ) {\n    }\n\n    public function store(Request $request)\n    {\n        $order = Order::create([\n            'user_id' => $request->user()->id,\n            'total' => $request->integer('total'),\n            'status' => 'pending',\n        ]);\n\n        $transactionId = $this->payments->charge($order);\n\n        $order->update([\n            'status' => 'paid',\n            'transaction_id' => $transactionId,\n        ]);\n\n        return redirect()->route('orders.show', $order);\n    }\n}",
                "notes": [
                    {
                        "label": "Constructor",
                        "text": "The container sees the interface and substitutes the registered implementation. The controller doesn't know if it's Stripe or fake."
                    },
                    {
                        "label": "readonly",
                        "text": "Read-only property. Reduces the risk of accidentally changing dependencies in a method."
                    },
                    {
                        "label": "charge($order)",
                        "text": "The code invokes the contract. API details, timeouts and error mapping are hidden in the implementation."
                    },
                    {
                        "label": "No new",
                        "text": "Do not create <code>new StripePaymentGateway()</code>. Then you lose the replacement and configuration from the container."
                    }
                ],
                "note": "In real payment, do not save the order as paid before confirmation. This is an example of a structure, not a ready-made financial flow."
            },
            {
                "kind": "table",
                "title": "Container methods",
                "head": [
                    "Method",
                    "Behavior",
                    "When to use"
                ],
                "rows": [
                    [
                        "<code>bind()</code>",
                        "A new instance with each solution",
                        "Lightweight stateless services."
                    ],
                    [
                        "<code>singleton()</code>",
                        "One instance in the entire application",
                        "Clients, configuration, shared resources."
                    ],
                    [
                        "<code>scoped()</code>",
                        "One instance per request/job",
                        "Request status, tenancy."
                    ],
                    [
                        "<code>instance()</code>",
                        "A specific object",
                        "Tests, implementation replacement."
                    ],
                    [
                        "<code>when()->needs()->give()</code>",
                        "Context binding",
                        "Different implementations for different consumers."
                    ],
                    [
                        "<code>app()->make()</code>",
                        "Manual solution",
                        "Rarely; in factories and dynamic code."
                    ]
                ],
                "note": "Too many stateful singletons lead to leaks between requests. In Octane and long running processes, be especially careful with shared state."
            },
            {
                "kind": "callout",
                "tone": "why",
                "title": "DI makes testing easier, but it is not an end in itself",
                "html": "<p>Dependency injection allows you to substitute a fake payment gateway in the test and check that the controller called it with the correct order. It doesn't mean that every class has to have an interface and a factory. Start with a specific class. Add an interface when there is a second implementation, a system boundary, or a need for isolation in tests.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "The container resolves dependencies based on types.",
                    "<code>bind</code>, <code>singleton</code> and <code>scoped</code> have different lifecycles.",
                    "Interface + binding allow you to change the implementation.",
                    "Don't create abstractions without a real need."
                ]
            }
        ]
    },
    {
        "id": "m08-l2",
        "module": "m08",
        "title": "Providers, configuration and facades",
        "summary": "Application startup location and border between env and config.",
        "lead": "Service provider is a service registration point. Config is a layer that reads the environment once and shares the values with the rest of the application. Facades simplify access, but may hide dependencies.",
        "level": "advanced",
        "minutes": 13,
        "objectives": [
            "Distinguish <code>register()</code> from <code>boot()</code>",
            "Read configuration via <code>config()</code>, not <code>env()</code>",
            "Understand what <code>config:cache</code> does",
            "Use facades and real-time facades consciously"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Two stages of take-off",
                "html": "<p>At startup, Laravel starts providers. First all <code>register()</code> methods, then all <code>boot()</code> methods. In <code>register()</code> you register bindings and do not assume that other services are already running. In <code>boot()</code> you can use registered services, add listeners, directives and extensions.</p><p>The <code>config/*.php</code> files return configuration tables. Read environmental values with <code>env()</code> only in these files. The rest of the application should use <code>config('app.name')</code>. After <code>php artisan config:cache</code>, Laravel compiles the configuration and <code>env()</code> outside the config files may return <code>null</code> because it is no longer called.</p><p><strong>Facade </strong> is a static interface to the object from the container. <code>Cache::get()</code> looks like a static method, but underneath it goes to an instance. Facades are convenient, but make it difficult to see dependencies in the constructor. They can be mocked in tests, but injection is more explicit.</p>"
            },
            {
                "kind": "code",
                "title": "Provider with configuration and binding",
                "file": "app/Providers/AppServiceProvider.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Providers;\n\nuse App\\Contracts\\PaymentGateway;\nuse App\\Services\\StripePaymentGateway;\nuse Illuminate\\Support\\Facades\\Blade;\nuse Illuminate\\Support\\ServiceProvider;\n\nclass AppServiceProvider extends ServiceProvider\n{\n    public function register(): void\n    {\n        $this->app->singleton(PaymentGateway::class, fn () => new StripePaymentGateway(\n            config('services.stripe.secret'),\n        ));\n    }\n\n    public function boot(): void\n    {\n        Blade::directive('money', function (string $expression) {\n            return \"<?php echo number_format($expression, 2, ',', ' '); ?>\";\n        });\n    }\n}",
                "notes": [
                    {
                        "label": "register()",
                        "text": "Registers binding. Do not perform operations that depend on other services or the database here."
                    },
                    {
                        "label": "fn () => ...",
                        "text": "Short factory. The container will call it when someone requests the interface."
                    },
                    {
                        "label": "boot()",
                        "text": "A safe place for framework extensions. This is where you register the Blade directive <code>@money</code>."
                    },
                    {
                        "label": "Blade::directive",
                        "text": "The directive generates PHP code. Remember about escaping and that the expression comes from the template, not the user."
                    }
                ],
                "note": "Don't add dozens of Blade directives to the global provider. If the project has many of them, assign a dedicated provider."
            },
            {
                "kind": "code",
                "title": "Service configuration",
                "file": "config/services.php",
                "lang": "php",
                "code": "<?php\n\nreturn [\n    'stripe' => [\n        'key' => env('STRIPE_KEY'),\n        'secret' => env('STRIPE_SECRET'),\n        'webhook_secret' => env('STRIPE_WEBHOOK_SECRET'),\n        'timeout' => (int) env('STRIPE_TIMEOUT', 5),\n    ],\n];",
                "notes": [
                    {
                        "label": "env() w configu",
                        "text": "This is the only correct place to read the environment. Values are cached with the configuration."
                    },
                    {
                        "label": "STRIPE_SECRET",
                        "text": "A secret never makes it into the code or repository. In production, you set it in environment variables."
                    },
                    {
                        "label": "(int)",
                        "text": "Type casting. Environment variables are strings and timeout should be a number."
                    },
                    {
                        "label": "Default value",
                        "text": "The second argument of <code>env()</code> provides a sensible fallback in the local environment."
                    }
                ],
                "note": "After changing <code>.env</code> in an environment with <code>config:cache</code>, run <code>php artisan config:cache</code> again. Otherwise, the application still sees the old values."
            },
            {
                "kind": "table",
                "title": "Providers in practice",
                "head": [
                    "Place",
                    "What to do",
                    "What not to do"
                ],
                "rows": [
                    [
                        "<code>register()</code>",
                        "Bindings, singletons, service configuration",
                        "Inquiries to the database, e-mails, dependence on other providers."
                    ],
                    [
                        "<code>boot()</code>",
                        "Listeners, directives, extensions, route bindings",
                        "Heavy operations on every request."
                    ],
                    [
                        "<code>AppServiceProvider</code>",
                        "Basic application bindings",
                        "Everything at once; divide into dedicated providers."
                    ],
                    [
                        "Dedicated provider",
                        "One integration or module",
                        "Hiding business logic."
                    ],
                    [
                        "Deferred provider",
                        "Service loaded only when needed",
                        "Premature optimization."
                    ]
                ],
                "note": "In Laravel 11/12, providers are still registered in <code>bootstrap/providers.php</code>. Check this file when adding your own provider."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "env() outside config is a trap",
                "html": "<p>In the local environment, <code>env('APP_NAME')</code> in the controller works because the file <code>.env</code> is read on every request. After <code>config:cache</code>, Laravel does not load <code>.env</code> in the same way, so such a call may return <code>null</code>. The rule is simple: <code>env()</code> only in <code>config/</code>, <code>config()</code> everywhere else.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "First <code>register()</code>, then <code>boot()</code>.",
                    "<code>env()</code> in configuration files only.",
                    "<code>config:cache</code> changes the way the environment is read.",
                    "Facades are convenient, but less overt than injection."
                ]
            }
        ]
    },
    {
        "id": "m08-l3",
        "module": "m08",
        "title": "Events, listeners and observers",
        "summary": "Peeling off side effects without hiding flow.",
        "lead": "After registering the user, you want to send an e-mail, add it to the newsletter and save the log. Everything in the controller creates a long, brittle method. Events allow you to separate facts from reactions — as long as you don't overdo it.",
        "level": "advanced",
        "minutes": 14,
        "objectives": [
            "Create an event and listener",
            "Queue listeners and understand <code>afterCommit</code>",
            "Use observers for the model lifecycle",
            "Distinguish an event from a job and a service"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Fact and reaction",
                "html": "<p><strong>Event </strong> describes something that happened: <code>UserRegistered</code>, <code>OrderPaid</code>, <code>PostPublished</code>. <strong>Listener </strong> reacts to this event: sends an e-mail, creates an invoice, synchronizes CRM. The controller or action publishes the event without knowing who will respond and how.</p><p>The listener can implement <code>ShouldQueue</code> to run in the background. This is especially important for emails and external APIs. If the listener works after the transaction commit, use <code>afterCommit()</code> or the <code>after_commit</code> configuration — otherwise it may send an email about the order that will be withdrawn.</p><p><strong>Observer </strong> is a listener pinned to the model: <code>creating</code>, <code>created</code>, <code>updating</code>, <code>saved</code>, <code>deleted</code>. Suitable for automatic fields (slug, author) and data organization. It is not suitable for heavy operations or sending emails in <code>created</code> because the model may not be approved in the transaction yet.</p>"
            },
            {
                "kind": "code",
                "title": "Event and queued listener",
                "file": "app/Events/UserRegistered.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Events;\n\nuse App\\Models\\User;\nuse Illuminate\\Foundation\\Events\\Dispatchable;\nuse Illuminate\\Queue\\SerializesModels;\n\nclass UserRegistered\n{\n    use Dispatchable, SerializesModels;\n\n    public function __construct(\n        public readonly User $user,\n    ) {\n    }\n}",
                "notes": [
                    {
                        "label": "Dispatchable",
                        "text": "Adds a <code>dispatch()</code> method, so you can call <code>UserRegistered::dispatch($user)</code>."
                    },
                    {
                        "label": "SerializesModels",
                        "text": "When enqueuing, stores the model ID, not the entire object. The listener will recreate the model from the database."
                    },
                    {
                        "label": "readonly User $user",
                        "text": "An event is an immutable fact. Do not change data in the listener by this event."
                    }
                ],
                "note": "Do not put entire collections or sensitive data into the event. The event should carry an identifier and minimal context."
            },
            {
                "kind": "code",
                "title": "Listener sending email in the background",
                "file": "app/Listeners/SendWelcomeEmail.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Listeners;\n\nuse App\\Events\\UserRegistered;\nuse App\\Mail\\WelcomeMail;\nuse Illuminate\\Contracts\\Queue\\ShouldQueue;\nuse Illuminate\\Support\\Facades\\Mail;\n\nclass SendWelcomeEmail implements ShouldQueue\n{\n    public int $tries = 3;\n\n    public int $backoff = 30;\n\n    public function handle(UserRegistered $event): void\n    {\n        Mail::to($event->user->email)\n            ->send(new WelcomeMail($event->user));\n    }\n}",
                "notes": [
                    {
                        "label": "ShouldQueue",
                        "text": "Listener goes to the queue instead of blocking the request. Requires a running worker."
                    },
                    {
                        "label": "$tries",
                        "text": "Maximum number of attempts. When exhausted, the listener will go to failed jobs."
                    },
                    {
                        "label": "$backoff",
                        "text": "Waiting in seconds between attempts. Protects external services from immediate retry."
                    },
                    {
                        "label": "handle()",
                        "text": "Receives an event. Sends email to the address from the model, not from the request data."
                    }
                ],
                "note": "Mail should be idempotent whenever possible. If the listener is run twice, the user should not get two greetings if avoidable."
            },
            {
                "kind": "code",
                "title": "Post-commit event publication",
                "file": "app/Actions/RegisterUser.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Actions;\n\nuse App\\Events\\UserRegistered;\nuse App\\Models\\User;\nuse Illuminate\\Support\\Facades\\DB;\n\nclass RegisterUser\n{\n    public function handle(array $data): User\n    {\n        return DB::transaction(function () use ($data) {\n            $user = User::create($data);\n\n            UserRegistered::dispatch($user)->afterCommit();\n\n            return $user;\n        });\n    }\n}",
                "notes": [
                    {
                        "label": "DB::transaction",
                        "text": "Creates a user atomically. If something goes wrong, the record will be retired."
                    },
                    {
                        "label": "dispatch($user)",
                        "text": "Publishes an event. Listeners decide what to do — the action doesn't know about email or CRM."
                    },
                    {
                        "label": "afterCommit()",
                        "text": "The event will be sent only after the transaction has been confirmed. This protects against emails about records that do not exist."
                    }
                ],
                "note": "Don't publish events inside a loop after thousands of records without a plan. Each event can trigger listeners and subsequent queries."
            },
            {
                "kind": "table",
                "title": "Event, job, observer — what to choose",
                "head": [
                    "Tool",
                    "To what",
                    "Note"
                ],
                "rows": [
                    [
                        "Event + listener",
                        "Reactions to domain fact",
                        "Good for peeling off side effects."
                    ],
                    [
                        "Job",
                        "Specific background work",
                        "You can queue, retry, prioritize."
                    ],
                    [
                        "Observer",
                        "Model cycle automation",
                        "It's easy to hide the logic; do not abuse."
                    ],
                    [
                        "Service/Action",
                        "Business operation",
                        "Explicit call, transaction, tests."
                    ],
                    [
                        "Model event",
                        "Hook for save/delete",
                        "Risk of recursion and surprises."
                    ]
                ],
                "note": "If the effect needs to be guaranteed and repeated many times, job is usually better than listener. An event says \"what happened\", a job says \"what needs to be done\"."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "Don't turn your controller into an event factory",
                "html": "<p>Events are great when there are multiple or optional reactions. If the only listener is sending an email, calling the job directly may be simpler and more readable. Too many events make it difficult to track the flow: \"where is this email being sent?\" Events add indirectness — use them when that indirectness is worthwhile.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "The event describes a fact, the listener describes a reaction.",
                    "Queue listeners that perform I/O.",
                    "<code>afterCommit()</code> protects against reaction to a rolled back transaction.",
                    "Observer automates the model, but can hide the logic."
                ]
            }
        ]
    },
    {
        "id": "m08-l4",
        "module": "m08",
        "title": "Services, actions and DTO",
        "summary": "When to pull logic out of the controller and when to let it go.",
        "lead": "Not every application needs repositories and five layers. But when the controller begins to control a multi-step process, it is worth separating the action. The key is to do it for a reason, not a fashion.",
        "level": "advanced",
        "minutes": 14,
        "objectives": [
            "Recognize the moment to separate a share or service",
            "Build a DTO and an action with a transaction",
            "Distinguish input validation from domain rules",
            "Avoid redundant abstractions and unnecessary repositories"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "The controller reads like a script",
                "html": "<p>A good controller method fits on the screen and tells a simple story: receive input, perform operation, return response. When there is a transaction, several models, an external API and error handling, the method swells. Then separating an action makes sense.</p><p><strong>Action </strong> is a class with one method <code>handle()</code> or <code>execute()</code> that does one business thing: <code>CreateOrder</code>, <code>PublishPost</code>, <code>RegisterUser</code>. <strong>Service </strong> is usually a broader group of operations around one area. A DTO is an object that carries input without logic — more readable than an array with ten keys.</p><p>Don't drag everything into the action. Simple CRUD in the controller is fine. A repository above the Eloquent model makes sense when you really want to hide the data source or replace it in your tests. In most applications, Eloquent is already an abstraction of the base and the additional layer just adds code.</p>"
            },
            {
                "kind": "code",
                "title": "DTO for the order",
                "file": "app/Data/CreateOrderData.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Data;\n\nuse Illuminate\\Http\\Request;\n\nfinal readonly class CreateOrderData\n{\n    public function __construct(\n        public int $userId,\n        public array $items,\n        public string $currency = 'PLN',\n    ) {\n    }\n\n    public static function fromRequest(Request $request): self\n    {\n        return new self(\n            userId: $request->user()->id,\n            items: $request->validated('items'),\n            currency: $request->string('currency', 'PLN')->toString(),\n        );\n    }\n}",
                "notes": [
                    {
                        "label": "final readonly",
                        "text": "Immutable object. DTO transfers data, it does not change it during the flow."
                    },
                    {
                        "label": "userId",
                        "text": "Comes from the session, not the form. DTO is created after validation and authorization."
                    },
                    {
                        "label": "fromRequest",
                        "text": "The factory maps the request to the DTO. Thanks to this, the controller does not glue the board manually."
                    },
                    {
                        "label": "currency",
                        "text": "Default value. Validation should limit possible currencies to a closed list."
                    }
                ],
                "note": "DTO should not contain models if it will be serialized or queued. Wear badges and simple values."
            },
            {
                "kind": "code",
                "title": "Action with transaction",
                "file": "app/Actions/CreateOrder.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Actions;\n\nuse App\\Data\\CreateOrderData;\nuse App\\Events\\OrderPlaced;\nuse App\\Models\\Order;\nuse App\\Models\\Product;\nuse Illuminate\\Support\\Facades\\DB;\nuse RuntimeException;\n\nclass CreateOrder\n{\n    public function handle(CreateOrderData $data): Order\n    {\n        return DB::transaction(function () use ($data) {\n            $total = 0;\n\n            $order = Order::create([\n                'user_id' => $data->userId,\n                'currency' => $data->currency,\n                'status' => 'pending',\n                'total' => 0,\n            ]);\n\n            foreach ($data->items as $item) {\n                $product = Product::query()\n                    ->lockForUpdate()\n                    ->findOrFail($item['product_id']);\n\n                if ($product->stock < $item['quantity']) {\n                    throw new RuntimeException('Product out of stock.');\n                }\n\n                $product->decrement('stock', $item['quantity']);\n\n                $order->items()->create([\n                    'product_id' => $product->id,\n                    'quantity' => $item['quantity'],\n                    'unit_price' => $product->price,\n                ]);\n\n                $total += $product->price * $item['quantity'];\n            }\n\n            $order->update(['total' => $total]);\n\n            OrderPlaced::dispatch($order)->afterCommit();\n\n            return $order;\n        }, attempts: 3);\n    }\n}",
                "notes": [
                    {
                        "label": "DB::transaction",
                        "text": "The entire order is created atomically. An error halfway rolls back all changes."
                    },
                    {
                        "label": "lockForUpdate",
                        "text": "Locks the product for the duration of the transaction to prevent two orders from selling the same stock."
                    },
                    {
                        "label": "decrement",
                        "text": "Decreases the stock in the database. This is a SQL operation, not an in-memory calculation."
                    },
                    {
                        "label": "items()->create",
                        "text": "Creates entries by relationship, automatically setting <code>order_id</code>."
                    },
                    {
                        "label": "OrderPlaced::dispatch",
                        "text": "Publishes fact after commit. Listeners can send an email, but will not do so for a withdrawn order."
                    }
                ],
                "note": "Do not send email or request payment within a transaction. Keep it short and base externalities on post-commit events."
            },
            {
                "kind": "table",
                "title": "When to secrete and when not to secrete",
                "head": [
                    "Signal",
                    "Separation",
                    "Leave in controller"
                ],
                "rows": [
                    [
                        "The method has over ~30 lines",
                        "Yes, if the process is complex",
                        "Not if it's a simple mapping."
                    ],
                    [
                        "Multiple models and transaction",
                        "Action",
                        "—"
                    ],
                    [
                        "The same operation in several places",
                        "Service/action",
                        "—"
                    ],
                    [
                        "External APIs and retry",
                        "Service with adapter",
                        "—"
                    ],
                    [
                        "Simple CRUD of one model",
                        "—",
                        "Yes"
                    ],
                    [
                        "Validation and redirect only",
                        "—",
                        "Yes"
                    ],
                    [
                        "Repository \"because it's appropriate\"",
                        "—",
                        "Probably not"
                    ]
                ],
                "note": "An abstraction should solve a specific problem: repetition, complexity, testability, or a system boundary. Don't add layers to make the code \"look enterprise\"."
            },
            {
                "kind": "callout",
                "tone": "why",
                "title": "The action is testable without HTTP",
                "html": "<p>Action test <code>CreateOrder</code> creates a DTO, calls <code>handle()</code> and checks the database status. It doesn't need a route, session, CSRF or view. The test is faster and indicates the error more precisely. The controller still needs an integration test, but only to check the request and response mapping — not the entire business logic.</p>"
            },
            {
                "kind": "checklist",
                "title": "Before you continue",
                "items": [
                    "I can tell when a controller is too thick.",
                    "DTO moves data, not logic.",
                    "An action can have a transaction and publish an event after commit.",
                    "I don't add a repository if Eloquent is enough."
                ]
            }
        ]
    }
]);
