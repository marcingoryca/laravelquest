/* LaravelQuest — moduł 12 (EN) */
window.LQ_EN = window.LQ_EN || {};
window.LQ_EN.lessons = window.LQ_EN.lessons || [];
window.LQ_EN.lessons.push.apply(window.LQ_EN.lessons, [
    {
        "id": "m12-l1",
        "module": "m12",
        "title": "Feature and unit tests",
        "summary": "A safety net that allows you to refactor without fear.",
        "lead": "The test is not proof that the application is error-free. It is proof that a particular behavior still works. A good test suite allows you to change code faster because you detect regressions faster.",
        "level": "prod",
        "minutes": 15,
        "objectives": [
            "Distinguish between a feature test and a unit test",
            "Use <code>RefreshDatabase</code> and factories",
            "Test authentication and validation over HTTP",
            "Use fakes for queues, emails and HTTP"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Test behavior, not implementation",
                "html": "<p><strong>Test feature </strong> goes through HTTP: sends a request, checks the status, response and database status. This is the most realistic level for controllers, routing, middleware and validation. <strong>Test unit </strong> checks a single class without HTTP and database — action, service, policy. It is faster and more precise.</p><p><code>RefreshDatabase</code> recreates the database before each test (or transactionally), so the tests do not depend on the order. Factories create the data you need. <code>actingAs($user)</code> logs the user in without going through the form. This keeps the test focused on the behavior being checked.</p><p>Don't test every getter and don't mock everything. Test rules that may break: access, validation, computation, write effects. If a test is difficult to write, it often means that the code has too many dependencies — this is an architectural signal.</p>"
            },
            {
                "kind": "code",
                "title": "Test feature: creating a post",
                "file": "tests/Feature/PostTest.php",
                "lang": "php",
                "code": "<?php\n\nuse App\\Models\\Post;\nuse App\\Models\\User;\nuse Illuminate\\Foundation\\Testing\\RefreshDatabase;\n\nuses(RefreshDatabase::class);\n\nit('allows an authenticated user to create a post', function () {\n    $user = User::factory()->create();\n\n    $response = $this->actingAs($user)->post('/posts', [\n        'title' => 'First post',\n        'body' => 'This is the body of a test post.',\n    ]);\n\n    $response->assertRedirect();\n\n    $this->assertDatabaseHas('posts', [\n        'user_id' => $user->id,\n        'title' => 'First post',\n    ]);\n});\n\nit('rejects a post without a title', function () {\n    $user = User::factory()->create();\n\n    $response = $this->actingAs($user)->post('/posts', [\n        'body' => 'Body without a title',\n    ]);\n\n    $response->assertSessionHasErrors('title');\n    $this->assertDatabaseCount('posts', 0);\n});\n\nit('does not allow editing another user\\'s post', function () {\n    $owner = User::factory()->create();\n    $other = User::factory()->create();\n    $post = Post::factory()->for($owner)->create();\n\n    $this->actingAs($other)\n        ->patch(\"/posts/{$post->id}\", ['title' => 'Hack'])\n        ->assertForbidden();\n\n    expect($post->fresh()->title)->not->toBe('Hack');\n});",
                "notes": [
                    {
                        "label": "uses(RefreshDatabase::class)",
                        "text": "Provides a clean base for each test. In Pest it is the equivalent of the PHPUnit trait."
                    },
                    {
                        "label": "actingAs($user)",
                        "text": "Logs the user in for the duration of the request. You don't test the login form with every test."
                    },
                    {
                        "label": "assertRedirect()",
                        "text": "Checks that the operation completed with redirection. You can also check a specific address."
                    },
                    {
                        "label": "assertDatabaseHas",
                        "text": "Verifies the database status. Status 200 is not enough — it's the effect that counts."
                    },
                    {
                        "label": "assertSessionHasErrors",
                        "text": "Checks that the validation rejected the field and passed an error to the session."
                    },
                    {
                        "label": "assertForbidden()",
                        "text": "Expects 403. A good authorization test should also check that the data has not changed."
                    }
                ],
                "note": "The \"doesn't let me edit someone else's post\" test is more important than the ten happy path tests. Security regressions are expensive."
            },
            {
                "kind": "code",
                "title": "Action unit test",
                "file": "tests/Unit/CreateOrderTest.php",
                "lang": "php",
                "code": "<?php\n\nuse App\\Actions\\CreateOrder;\nuse App\\Data\\CreateOrderData;\nuse App\\Models\\Product;\nuse App\\Models\\User;\nuse Illuminate\\Foundation\\Testing\\RefreshDatabase;\n\nuses(RefreshDatabase::class);\n\nit('creates an order and reduces stock', function () {\n    $user = User::factory()->create();\n    $product = Product::factory()->create([\n        'price' => 1000,\n        'stock' => 5,\n    ]);\n\n    $order = app(CreateOrder::class)->handle(new CreateOrderData(\n        userId: $user->id,\n        items: [\n            ['product_id' => $product->id, 'quantity' => 2],\n        ],\n    ));\n\n    expect($order->total)->toBe(2000)\n        ->and($product->fresh()->stock)->toBe(3);\n});",
                "notes": [
                    {
                        "label": "app(CreateOrder::class)",
                        "text": "Resolve the action from the container, so it also tests its dependencies. You do not create the object manually from <code>new</code>."
                    },
                    {
                        "label": "CreateOrderData",
                        "text": "DTO isolates input from HTTP. The test does not need a request or a route."
                    },
                    {
                        "label": "expect(...)->and(...)",
                        "text": "Pest allows you to combine assertions. You check both the result and the effect in the database."
                    }
                ],
                "note": "The action test still uses the database if the operation affects it. This is not a \"pure unit\", but it is faster and more precise than the HTTP test."
            },
            {
                "kind": "table",
                "title": "Fakes in tests",
                "head": [
                    "Fake",
                    "What's blocking",
                    "When to use"
                ],
                "rows": [
                    [
                        "<code>Queue::fake()</code>",
                        "Sending jobs",
                        "Check that the job has been dispatched."
                    ],
                    [
                        "<code>Mail::fake()</code>",
                        "Sending e-mails",
                        "Assertion on class and recipient."
                    ],
                    [
                        "<code>Event::fake()</code>",
                        "Listeners",
                        "Test of the fact itself, not the reaction."
                    ],
                    [
                        "<code>Http::fake()</code>",
                        "External HTTP",
                        "Integration test without network."
                    ],
                    [
                        "<code>Storage::fake()</code>",
                        "Saving files",
                        "Test of uploads without garbage on the disk."
                    ],
                    [
                        "<code>Notification::fake()</code>",
                        "Notifications",
                        "Checking the channel and recipient."
                    ],
                    [
                        "<code>Bus::fake()</code>",
                        "Batch and chain",
                        "Orchestration assertion."
                    ],
                    [
                        "<code>Time</code> / <code>travelTo</code>",
                        "Time",
                        "Date and expiration tests."
                    ]
                ],
                "note": "Fake does not test real integration. This is a test of your code and contract. Separately, rarely, test the real connection in staging."
            },
            {
                "kind": "callout",
                "tone": "why",
                "title": "Tests are documentation",
                "html": "<p>A well-named test describes a business rule: \"does not allow editing of someone else's post\", \"rejects a post without a title\". The new team member reads tests faster than controllers. A test that needs to be tweaked every now and then with the refactor tests the implementation, not the behavior. This is a signal to change the level of abstraction.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Feature tests over HTTP, unit — a single class.",
                    "<code>RefreshDatabase</code> and factories provide insulation.",
                    "Test authorization and validation, not just happy path.",
                    "Fakes isolate tests from queues, emails and the network."
                ]
            }
        ]
    },
    {
        "id": "m12-l2",
        "module": "m12",
        "title": "Debugging and quality tools",
        "summary": "From the first bug to static analysis and clean code.",
        "lead": "Debugging is not about inserting <code>dd()</code> in random places. It is the ability to narrow down the problem: logs, requests, queries, exceptions. Additionally, there are tools that catch errors before implementation.",
        "level": "prod",
        "minutes": 14,
        "objectives": [
            "Use logs, Debugbar and Telescope locally",
            "Configure your own exception reporting",
            "Maintain style and types via Pint and PHPStan",
            "Do not debug in production without security"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Narrow down, don't guess",
                "html": "<p>You have error 500. The first step is the log: <code>storage/logs/laravel.log</code> or the channel configured in <code>config/logging.php</code>. Stack trace will point to file and line. If the error is query related, Debugbar or Telescope will show the SQL and time. If applicable to the request, <code>dumpServer</code> or Ray will allow you to see the variables without interrupting the response.</p><p>In production, do not enable Debugbar or Telescope without restrictions. They can reveal data and increase costs. Use logs, metrics and monitoring. Exceptions should be reported to Sentry, Flare or another system, with request and user context, but no secrets.</p><p><strong>Pint </strong> formats code according to a standard, <strong>PHPStan/Larastan </strong> detects type errors and non-existent methods, and <strong>Rector </strong> helps with migrations. These tools do not replace testing, but catch a whole class of errors before the application is launched.</p>"
            },
            {
                "kind": "code",
                "title": "Custom exception handling",
                "file": "bootstrap/app.php",
                "lang": "php",
                "code": "->withExceptions(function (Exceptions $exceptions) {\n    $exceptions->report(function (\\App\\Exceptions\\PaymentFailed $e) {\n        \\Illuminate\\Support\\Facades\\Log::error('Payment failed', [\n            'order_id' => $e->orderId,\n            'code' => $e->getCode(),\n        ]);\n    });\n\n    $exceptions->render(function (\\App\\Exceptions\\PaymentFailed $e, $request) {\n        if ($request->expectsJson()) {\n            return response()->json([\n                'message' => 'The payment could not be processed.',\n            ], 402);\n        }\n\n        return back()->withErrors([\n            'payment' => 'Try again or choose another payment method.',\n        ]);\n    });\n})",
                "notes": [
                    {
                        "label": "report",
                        "text": "Logs an exception in the logs or an external system. It doesn't return a response, so it doesn't reveal the details to the client."
                    },
                    {
                        "label": "render",
                        "text": "Decides what the exception looks like to the client. JSON for API, form message for web."
                    },
                    {
                        "label": "expectsJson",
                        "text": "Recognizes the request context. This allows the same exception to have two representations."
                    },
                    {
                        "label": "402",
                        "text": "Payment required code. Choose code that matches the semantics of the error."
                    }
                ],
                "note": "Do not log the entire exception object with card data. Log order ID and error code. Sensitive data should never be included in logs."
            },
            {
                "kind": "terminal",
                "title": "Quality tools",
                "entries": [
                    {
                        "cmd": "./vendor/bin/pint --test",
                        "out": "FAIL  app/Http/Controllers/PostController.php\n  +3 style issues"
                    },
                    {
                        "cmd": "./vendor/bin/phpstan analyse --memory-limit=1G",
                        "out": "Note: Using configuration file phpstan.neon.\n 0 errors"
                    },
                    {
                        "cmd": "php artisan telescope:install",
                        "out": "Telescope scaffolding installed successfully.\nTelescope assets published successfully."
                    },
                    {
                        "cmd": "php artisan test --parallel",
                        "out": "   PASS  Tests\\Feature\\PostTest\n  ✓ it creates a post\n\n  Tests:  42 passed\n  Time:   1.82s"
                    }
                ],
                "note": "Run Pint and PHPStan in CI. Locally you can use a pre-commit hook, but CI is the last line of defense."
            },
            {
                "kind": "table",
                "title": "Tools and their role",
                "head": [
                    "Tool",
                    "Detects",
                    "Production?"
                ],
                "rows": [
                    [
                        "Laravel Debugbar",
                        "Queries, time, views",
                        "No."
                    ],
                    [
                        "Telescope",
                        "Requests, jobs, exceptions",
                        "Only in staging or with restrictions."
                    ],
                    [
                        "Pulse",
                        "Application metrics",
                        "Yes, light monitoring."
                    ],
                    [
                        "Horizon",
                        "Redis queues",
                        "Yes, if you are using Redis."
                    ],
                    [
                        "Pint",
                        "Code style",
                        "CI / local."
                    ],
                    [
                        "PHPStan / Larastan",
                        "Static types and errors",
                        "CI."
                    ],
                    [
                        "Rector",
                        "Migrations and refactorings",
                        "Local/CI."
                    ],
                    [
                        "Sentry / Flare",
                        "Exceptions in production",
                        "Yes."
                    ],
                    [
                        "Ray",
                        "Debugging without interruption",
                        "Locally."
                    ]
                ],
                "note": "Telescope in production may store personal data and burden the database. If you must use it, limit access and retention time."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "dd() in production is an incident",
                "html": "<p>Left <code>dd()</code>, <code>dump()</code> or <code>var_dump()</code> may reveal data and corrupt the response. Similarly, <code>APP_DEBUG=true</code> shows stack trace with configuration. Check diff and run tests before deploying. Debugging in production should be based on logs and monitoring, not on code injection.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Start with logs and stack trace.",
                    "Debugbar and Telescope are for local development.",
                    "Pint and PHPStan catch bugs before testing.",
                    "Report exceptions in production, do not show them to the client."
                ]
            }
        ]
    },
    {
        "id": "m12-l3",
        "module": "m12",
        "title": "Deployment to production",
        "summary": "Reproducible deployment, cache, migrations and safe restarts.",
        "lead": "Deployment is not \"git pull and it works\". This is a sequence in which the order matters: dependencies, build, configuration, migrations, cache, worker restarts. Every step can be automated.",
        "level": "prod",
        "minutes": 15,
        "objectives": [
            "Build the correct implementation sequence",
            "Configure production cache and permissions",
            "Run migrations safely",
            "Restart the workers and verify the application"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "The order is part of the deploy",
                "html": "<p>You don't install dev packages in production, you don't build assets on the server unnecessarily, and you don't run migrations without a backup. Typical sequence: download code, install production dependencies, build frontend, set up environment, generate key (if missing), run migrations, optimize cache, restart workers, check health.</p><p><code>composer install --no-dev --optimize-autoloader</code> only installs production dependencies and generates an optimized autoloader. <code>npm ci && npm run build</code> builds assets from lockfile. <code>php artisan migrate --force</code> starts migrations without asking for confirmation — only in a controlled pipeline.</p><p>The production cache (<code>config:cache</code>, <code>route:cache</code>, <code>view:cache</code>, <code>event:cache</code>) speeds up the start, but must be refreshed after each changing configuration or routes. <code>php artisan optimize</code> does several of these things at once. Queue workers need to be restarted because they keep old code in memory.</p>"
            },
            {
                "kind": "code",
                "title": "Deployment sequence",
                "file": "deploy.sh (shortcut)",
                "lang": "bash",
                "code": "set -e\n\ncomposer install --no-dev --optimize-autoloader\nnpm ci\nnpm run build\n\nphp artisan down --retry=60 || true\n\nphp artisan migrate --force\n\nphp artisan config:cache\nphp artisan route:cache\nphp artisan view:cache\nphp artisan event:cache\n\nphp artisan queue:restart\nphp artisan up\n\nphp artisan about",
                "notes": [
                    {
                        "label": "set -e",
                        "text": "Stops the script on the first error. You don't want to continue deploying after a failed installation."
                    },
                    {
                        "label": "--no-dev",
                        "text": "Does not install PHPUnit, Debugbar and other development dependencies. Smaller image and smaller attack surface."
                    },
                    {
                        "label": "above sea level ci",
                        "text": "Installs the exact lockfile versions. Faster and deterministic compared to <code>npm install</code>."
                    },
                    {
                        "label": "artisan down",
                        "text": "Service mode. A short, controlled downtime is better than mid-motion migration."
                    },
                    {
                        "label": "migrate --force",
                        "text": "Performs migrations without interaction. Only after backup and staging tests."
                    },
                    {
                        "label": "queue:restart",
                        "text": "Signals workers to restart after the current job ends. Without it, they are working with old code."
                    }
                ],
                "note": "For zero downtime, use blue-green or rolling deploy tools. The sequence still applies, but you deploy to new instances."
            },
            {
                "kind": "table",
                "title": "Production commands",
                "head": [
                    "Command",
                    "Effect",
                    "When"
                ],
                "rows": [
                    [
                        "<code>composer install --no-dev</code>",
                        "Production dependencies",
                        "Every deploy."
                    ],
                    [
                        "<code>npm ci && npm run build</code>",
                        "Assets with manifest",
                        "Every frontend deploy."
                    ],
                    [
                        "<code>migrate --force</code>",
                        "Migrations without asking",
                        "After backup."
                    ],
                    [
                        "<code>config:cache</code>",
                        "Compiles the configuration",
                        "After changing env/config."
                    ],
                    [
                        "<code>route:cache</code>",
                        "Compiles routes",
                        "After changing routes; no closures."
                    ],
                    [
                        "<code>view:cache</code>",
                        "Compiles views",
                        "After changing Blade."
                    ],
                    [
                        "<code>event:cache</code>",
                        "Discover listeners",
                        "After events change."
                    ],
                    [
                        "<code>queue:restart</code>",
                        "Restart workers",
                        "After each deployment."
                    ],
                    [
                        "<code>storage:link</code>",
                        "Public link to storage",
                        "Once, at setup."
                    ],
                    [
                        "<code>optimize:clear</code>",
                        "Clears the cache",
                        "Diagnostics, not routine deployment."
                    ]
                ],
                "note": "Do not run <code>optimize:clear</code> in production \"just in case\". Clears cache and increases load. After deployment, build the cache, do not clear it."
            },
            {
                "kind": "code",
                "title": "Permissions and docroot",
                "file": "web server",
                "lang": "bash",
                "code": "# Docroot points to public/, not the project directory\n/var/www/app/public\n\n# Owner of the code and storage\nchown -R deploy:www-data /var/www/app\nchown -R www-data:www-data /var/www/app/storage /var/www/app/bootstrap/cache\nchmod -R 775 /var/www/app/storage /var/www/app/bootstrap/cache\n\n# HTTPS enforced at the server level\n# OPcache enabled, APP_DEBUG=false",
                "notes": [
                    {
                        "label": "Docroot public/",
                        "text": "The server cannot provide <code>.env</code>, <code>vendor</code> or source code. This is the most common configuration error."
                    },
                    {
                        "label": "storage",
                        "text": "The storage directory must be writable by the PHP process. Logs, caches and sessions require it."
                    },
                    {
                        "label": "bootstrap/cache",
                        "text": "The configuration and route cache also requires saving. After deployment, check permissions."
                    },
                    {
                        "label": "HTTPS",
                        "text": "Secure cookies, HSTS and secure sessions require HTTPS. Don't set this up \"later\"."
                    },
                    {
                        "label": "OPcache",
                        "text": "Enabled OPcache significantly speeds up PHP. Make sure it invalidates files after deploy."
                    }
                ],
                "note": "Do not set <code>chmod -R 777</code>. These are wide open powers. Grant a save only where it is really needed."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "Migrations while moving",
                "html": "<p>A migration that locks a table for a minute can cause a flood of timeouts. On large tables, avoid adding NOT NULL without a default value, long ALTERs, and rebuilding indexes at peak times. Use phased migrations: add a nullable column, backfill in batches, then add a constraint. Plan it like an API change, not like a local script.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Deploy is a repeating sequence, not a manual click.",
                    "Install production dependencies and build assets in the pipeline.",
                    "Build the cache after deployment, do not clear it just in case.",
                    "Restarting workers is part of the implementation."
                ]
            }
        ]
    },
    {
        "id": "m12-l4",
        "module": "m12",
        "title": "Monitoring, scaling and maintenance",
        "summary": "What to measure after implementation and when you really need to scale.",
        "lead": "Production does not end with deployment. You need to know whether the application is working, where it is losing time, and what happens when the database or queue stops responding. Monitoring is not a luxury, it is part of the product.",
        "level": "prod",
        "minutes": 14,
        "objectives": [
            "Select metrics to monitor",
            "Use Telescope, Pulse and Horizon safely",
            "Understand the basics of database and application scaling",
            "Plan backup, updates and maintenance"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Measure what matters",
                "html": "<p>Monitoring should answer the following questions: whether the application responds, whether errors increase, whether the queue is clogged, whether the database is not overloaded, whether the backup works. Just \"the server is alive\" is not enough. Business and technical metrics are needed: response time, 5xx percentage, number of jobs, queue waiting time, database connection usage.</p><p><strong>Pulse </strong> collects light Laravel metrics: slow requests, slow jobs, cache usage, errors. <strong>Horizon </strong> monitors Redis queues. <strong>Sentry </strong> or Flare — exceptions. External monitoring (UptimeRobot, Better Stack, CloudWatch) checks availability from the outside. Each tool has a different purpose; don't try to replace them all with one.</p><p><strong>Scaling </strong> start at the bottleneck. If the database is overloaded, adding application servers will not help. If the queue grows, add workers. If requests are slow due to external API, add cache and timeouts. Only then should you consider database replicas, Octane, CDN or sharding.</p>"
            },
            {
                "kind": "cards",
                "title": "What to monitor",
                "items": [
                    {
                        "title": "Availability",
                        "icon": "activity",
                        "html": "Health check <code>/up</code>, external uptime, response time."
                    },
                    {
                        "title": "Errors",
                        "icon": "alert",
                        "html": "5xx percentage, exceptions, increase alerts."
                    },
                    {
                        "title": "Base",
                        "icon": "database",
                        "html": "Slow queries, connections, replication, size."
                    },
                    {
                        "title": "Queues",
                        "icon": "zap",
                        "html": "Length, waiting time, failed jobs."
                    },
                    {
                        "title": "Cache",
                        "icon": "gauge",
                        "html": "Hit rate, size, eviction."
                    },
                    {
                        "title": "Security",
                        "icon": "shield",
                        "html": "Updates, certificates, failed logins."
                    }
                ]
            },
            {
                "kind": "code",
                "title": "Health check and queue monitor",
                "file": "routes/web.php / terminal",
                "lang": "php",
                "code": "// Laravel 11/12 registers /up by default in bootstrap/app.php.\n// You can extend the health check with the database and cache:\n\nRoute::get('/health', function () {\n    \\Illuminate\\Support\\Facades\\DB::select('select 1');\n    \\Illuminate\\Support\\Facades\\Cache::put('health', 'ok', 10);\n\n    return response()->json(['status' => 'ok']);\n});",
                "notes": [
                    {
                        "label": "/up",
                        "text": "Default health endpoint. Returns 200 if the application starts. It does not check the database or queues."
                    },
                    {
                        "label": "DB::select",
                        "text": "A simple query verifies the connection to the database. Don't use heavy queries in your health check."
                    },
                    {
                        "label": "Cache::put",
                        "text": "Checks for writing to the cache. If cache is critical, it's an important part of health."
                    },
                    {
                        "label": "JSON",
                        "text": "Load balancer and monitoring expect code 200 and a simple body. Don't render the view."
                    }
                ],
                "note": "Health check should not require login or reveal infrastructure details. The public endpoint is supposed to return a minimum of information."
            },
            {
                "kind": "terminal",
                "title": "Queue monitoring without Horizon",
                "entries": [
                    {
                        "cmd": "php artisan queue:monitor default,reports --max=100",
                        "out": "No failed jobs. Queue size: default=12, reports=3"
                    },
                    {
                        "cmd": "php artisan horizon:status",
                        "out": "Horizon is running."
                    },
                    {
                        "cmd": "php artisan schedule:list",
                        "out": "0 7 * * *  App\\Jobs\\SendDailyDigest ................ Next Due: 18 hours from now"
                    }
                ],
                "note": "<code>queue:monitor</code> can be run in the scheduler and send an alert when the queue exceeds the limit. It's simple monitoring without additional infrastructure."
            },
            {
                "kind": "table",
                "title": "When to scale what",
                "head": [
                    "Symptom",
                    "Bottleneck",
                    "The first step"
                ],
                "rows": [
                    [
                        "High Application CPU",
                        "PHP / requests",
                        "More instances, OPcache, Octane."
                    ],
                    [
                        "Free queries",
                        "Base",
                        "Indexes, eager loading, cache."
                    ],
                    [
                        "Long lines",
                        "Workers",
                        "More workers, priorities, Horizon."
                    ],
                    [
                        "Lots of readings",
                        "Base",
                        "Read replicas, cache, CDN."
                    ],
                    [
                        "Large files",
                        "Storage/transfer",
                        "S3, CDN, signed URLs."
                    ],
                    [
                        "Too many connections",
                        "Base",
                        "Pooling, PgBouncer, shorter transactions."
                    ],
                    [
                        "Slow external API",
                        "Integration",
                        "Timeout, cache, queue, circuit breaker."
                    ]
                ],
                "note": "Scaling without measurement is guesswork. First the profile, then the change. Often, one missing index link solves the problem cheaper than a new server."
            },
            {
                "kind": "callout",
                "tone": "why",
                "title": "A backup without a restore test does not exist",
                "html": "<p>A backup you never tried to restore is just a file. Establish a schedule, retention, and regularly test recovery in a separate environment. Make logical copies and snapshots for the database, versioning or replication for files. The backup should be outside the application server. This is one of the few things that can't be \"added later\".</p>"
            },
            {
                "kind": "checklist",
                "title": "Maintenance checklist",
                "items": [
                    "I have external uptime and alerts on 5xx.",
                    "The queue has a length monitor and failed jobs.",
                    "Backup is automatic and tested.",
                    "Security updates are planned.",
                    "I know which queries and endpoints are the slowest.",
                    "I have a scaling plan based on metrics, not gut feeling."
                ]
            }
        ]
    }
]);
