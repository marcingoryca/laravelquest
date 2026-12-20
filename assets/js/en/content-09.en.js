/* LaravelQuest — moduł 09 (EN) */
window.LQ_EN = window.LQ_EN || {};
window.LQ_EN.lessons = window.LQ_EN.lessons || [];
window.LQ_EN.lessons.push.apply(window.LQ_EN.lessons, [
    {
        "id": "m09-l1",
        "module": "m09",
        "title": "Queues and jobs",
        "summary": "Work in the background without blocking responses and without losing tasks.",
        "lead": "Sending an email, generating a PDF and calling an external API should not take place in the request cycle. The queue moves them to the worker, but introduces new problems: serialization, retry, idempotence and monitoring.",
        "level": "advanced",
        "minutes": 15,
        "objectives": [
            "Create a job and send it to the queue",
            "Configure rehearsals, backoff and timeout",
            "Start the worker and handle failed jobs",
            "Design idempotent jobs"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Synchronously or asynchronously?",
                "html": "<p>The default driver <code>sync</code> performs the job immediately, in the same process. It's convenient locally, but it doesn't work in the background. Production uses <code>database</code>, <code>redis</code>, SQS or Beanstalkd. The job enters the queue as a record, and the worker retrieves it and executes it.</p><p>The job must be serializable. Models are saved as identifiers and restored from the database. This means that the job should not rely on request state, session, or objects that cannot be recreated. If the job needs data, upload the IDs and re-fetch them in <code>handle()</code>.</p><p><strong>Idempotence </strong> is a key feature. A queue can deliver a job more than once — after a timeout, retry or worker failure. The sending of the e-mail may be repeated, but the payment should not. Design operations so that repetition does not create duplicates: use unique keys, statuses and checks before execution.</p>"
            },
            {
                "kind": "code",
                "title": "Job generating report",
                "file": "app/Jobs/GenerateMonthlyReport.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Jobs;\n\nuse App\\Models\\Report;\nuse Illuminate\\Bus\\Queueable;\nuse Illuminate\\Contracts\\Queue\\ShouldQueue;\nuse Illuminate\\Foundation\\Bus\\Dispatchable;\nuse Illuminate\\Queue\\InteractsWithQueue;\nuse Illuminate\\Queue\\SerializesModels;\nuse Illuminate\\Support\\Facades\\Storage;\n\nclass GenerateMonthlyReport implements ShouldQueue\n{\n    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;\n\n    public int $tries = 3;\n\n    public int $timeout = 120;\n\n    public array $backoff = [10, 60, 300];\n\n    public function __construct(\n        public readonly int $reportId,\n        public readonly string $month,\n    ) {\n    }\n\n    public function handle(): void\n    {\n        $report = Report::find($this->reportId);\n\n        if (! $report || $report->status === 'ready') {\n            return;\n        }\n\n        $report->update(['status' => 'processing']);\n\n        $pdf = app(\\App\\Services\\ReportBuilder::class)->build($this->month);\n\n        Storage::disk('local')->put($report->path, $pdf);\n\n        $report->update(['status' => 'ready']);\n    }\n}",
                "notes": [
                    {
                        "label": "ShouldQueue",
                        "text": "Marks the job as queued. Without this, it will execute synchronously even if you call <code>dispatch()</code>."
                    },
                    {
                        "label": "$tries",
                        "text": "Number of attempts. When exhausted, the job goes to the <code>failed_jobs</code> table."
                    },
                    {
                        "label": "$timeout",
                        "text": "Maximum execution time. The worker will stop the job if it exceeds the limit. Set it greater than the worst real operation time."
                    },
                    {
                        "label": "$backoff",
                        "text": "Delays between attempts in seconds. They reduce the load on external services."
                    },
                    {
                        "label": "reportId, month",
                        "text": "Simple serializable data. Don't upload the entire request model or object."
                    },
                    {
                        "label": "if (...status === ready)",
                        "text": "Idempotence: if the report is already ready, job does nothing. Redelivery does not corrupt the data."
                    }
                ],
                "note": "Do not set <code>$timeout</code> greater than <code>retry_after</code> in the queue configuration. The worker may consider the job abandoned and run it a second time while the first one is still running."
            },
            {
                "kind": "code",
                "title": "Sending a job from the controller",
                "file": "app/Http/Controllers/ReportController.php",
                "lang": "php",
                "code": "public function store(Request $request)\n{\n    $validated = $request->validate([\n        'month' => ['required', 'date_format:Y-m'],\n    ]);\n\n    $report = $request->user()->reports()->create([\n        'month' => $validated['month'],\n        'status' => 'queued',\n        'path' => 'reports/' . $validated['month'] . '-' . Str::uuid() . '.pdf',\n    ]);\n\n    GenerateMonthlyReport::dispatch($report->id, $validated['month'])\n        ->onQueue('reports');\n\n    return redirect()\n        ->route('reports.show', $report)\n        ->with('status', 'The report is being generated in the background.');\n}",
                "notes": [
                    {
                        "label": "dispatch($id, $month)",
                        "text": "Creates a job and puts it in the queue. The response comes back immediately, without waiting for the PDF."
                    },
                    {
                        "label": "onQueue('reports')",
                        "text": "Routes the job to a separate queue. The worker must support it: <code>queue:work --queue=reports,default</code>."
                    },
                    {
                        "label": "status queued",
                        "text": "The user sees an intermediate state. The interface can query for status or use websockets."
                    },
                    {
                        "label": "Str::uuid()",
                        "text": "A unique file name prevents another user's report from being overwritten."
                    }
                ],
                "note": "Don't generate PDF in the controller \"just in case\". If an operation takes longer than a few hundred milliseconds, it should go to the queue."
            },
            {
                "kind": "terminal",
                "title": "Starting the worker",
                "entries": [
                    {
                        "cmd": "php artisan queue:work --queue=reports,default --tries=3",
                        "out": "[2026-01-10 12:00:01] Processing: App\\Jobs\\GenerateMonthlyReport\n[2026-01-10 12:00:04] Processed:  App\\Jobs\\GenerateMonthlyReport"
                    },
                    {
                        "cmd": "php artisan queue:failed",
                        "out": "+------+----------------+----------------------+---------------------+\n| ID   | Connection     | Queue                | Failed At           |\n+------+----------------+----------------------+---------------------+\n| 12   | database       | reports              | 2026-01-10 12:05:00 |\n+------+----------------+----------------------+---------------------+"
                    },
                    {
                        "cmd": "php artisan queue:retry 12",
                        "out": "Pushed job 12 back onto the queue."
                    }
                ],
                "note": "In production, a worker is managed by a supervisor, systemd or platform. Just <code>queue:work</code> in the terminal will not survive a server restart."
            },
            {
                "kind": "table",
                "title": "Queue drivers",
                "head": [
                    "Driver",
                    "Advantages",
                    "Disadvantages"
                ],
                "rows": [
                    [
                        "<code>sync</code>",
                        "Zero configuration, instant execution",
                        "No background work, blocking the request."
                    ],
                    [
                        "<code>database</code>",
                        "Simple, without additional infrastructure",
                        "Poorer performance with heavy traffic, table locks."
                    ],
                    [
                        "<code>redis</code>",
                        "Fast, good Horizon support",
                        "Requires Redis and maintenance."
                    ],
                    [
                        "SQS",
                        "Scalable, managed",
                        "Delays, restrictions, cost."
                    ],
                    [
                        "Beanstalkd",
                        "Light and fast",
                        "Additional service to maintain."
                    ]
                ],
                "note": "For a small application, <code>database</code> is enough. For multiple jobs and monitoring needs, choose Redis + Horizon."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "Job is not a transaction",
                "html": "<p>The job is executed outside the transaction that sent it. If the dispatcher runs before the commit, the worker can start working before the record is visible. Use <code>afterCommit()</code> or the <code>after_commit</code> configuration for jobs that depend on saved data. This is especially important for payments and emails.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Job moves work out of the request cycle.",
                    "Pass identifiers, not large objects.",
                    "Design jobs idempotently.",
                    "Worker requires supervision, and failed jobs require maintenance."
                ]
            }
        ]
    },
    {
        "id": "m09-l2",
        "module": "m09",
        "title": "Horizon, batch and chains",
        "summary": "Orchestration of multiple jobs and visibility of what is happening in the background.",
        "lead": "Single job is simple. The problem begins when you need to process thousands of records, guarantee order, or see which tasks fail. Then orchestration and monitoring are needed.",
        "level": "advanced",
        "minutes": 13,
        "objectives": [
            "Use batches and job chains",
            "Understand when Horizon is needed",
            "Add uniqueness and limits to jobs",
            "Monitor queues and respond to failures"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "More than dispatch",
                "html": "<p><strong>Batch </strong> groups multiple jobs and allows you to set an action after all of them are completed (or after a allowed number of errors). <strong>Chain </strong> executes jobs in sequence, and an error breaks the chain. Both mechanisms save the state in the database, so they require <code>job_batches</code> (<code>php artisan queue:batches-table</code>) migration.</p><p><strong>Horizon </strong> is a panel and supervisor for Redis queues. Shows throughput, waiting time, failed jobs and metrics. For applications with many queues and workers, this is practically standard. For a small application on <code>database</code>, <code>queue:work</code> and logs are enough.</p><p>Jobs can be limited: <code>ShouldBeUnique</code> prevents duplicates, and <code>RateLimited</code> limits the number of runs over time. This is important for integrations with APIs that have limits. Also prioritize queues — payments shouldn't wait after thumbnail generation.</p>"
            },
            {
                "kind": "code",
                "title": "Batch import with error handling",
                "file": "app/Http/Controllers/ImportController.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Http\\Controllers;\n\nuse App\\Jobs\\ImportRow;\nuse Illuminate\\Bus\\Batch;\nuse Illuminate\\Http\\Request;\nuse Illuminate\\Support\\Facades\\Bus;\nuse Throwable;\n\nclass ImportController extends Controller\n{\n    public function store(Request $request)\n    {\n        $rows = $request->validate([\n            'rows' => ['required', 'array', 'max:5000'],\n        ])['rows'];\n\n        $batch = Bus::batch(\n            collect($rows)->map(fn ($row) => new ImportRow($row))->all()\n        )\n            ->allowFailures()\n            ->onQueue('imports')\n            ->then(function (Batch $batch) {\n                // all jobs finished\n            })\n            ->catch(function (Batch $batch, Throwable $e) {\n                // first failure\n            })\n            ->finally(function (Batch $batch) {\n                // always at the end\n            })\n            ->dispatch();\n\n        return response()->json([\n            'batch_id' => $batch->id,\n            'total' => $batch->totalJobs,\n        ], 202);\n    }\n}",
                "notes": [
                    {
                        "label": "Bus::batch([...])",
                        "text": "Creates a job group. They are all shipped together and tracked as a whole."
                    },
                    {
                        "label": "allowFailures()",
                        "text": "Allows the batch to continue despite errors. Without this, the first error cancels the rest."
                    },
                    {
                        "label": "onQueue('imports')",
                        "text": "All batch jobs go to the import queue. The worker must operate it."
                    },
                    {
                        "label": "then / catch / finally",
                        "text": "Callbacks after success, error and always. Don't do long work in them — it's still a worker context."
                    },
                    {
                        "label": "202 Accepted",
                        "text": "Correct status for the operation accepted for processing. The client does not receive a ready result."
                    }
                ],
                "note": "A batch of 5000 jobs equals 5000 records in the queue. Consider smaller batches or one job processing a chunk of data if the overhead is too high."
            },
            {
                "kind": "code",
                "title": "Chain and unique job",
                "file": "app/Jobs/PublishPost.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Jobs;\n\nuse Illuminate\\Bus\\Queueable;\nuse Illuminate\\Contracts\\Queue\\ShouldBeUnique;\nuse Illuminate\\Contracts\\Queue\\ShouldQueue;\nuse Illuminate\\Foundation\\Bus\\Dispatchable;\nuse Illuminate\\Queue\\InteractsWithQueue;\nuse Illuminate\\Queue\\SerializesModels;\n\nclass PublishPost implements ShouldQueue, ShouldBeUnique\n{\n    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;\n\n    public int $uniqueFor = 3600;\n\n    public function __construct(\n        public readonly int $postId,\n    ) {\n    }\n\n    public function uniqueId(): string\n    {\n        return (string) $this->postId;\n    }\n\n    public function handle(): void\n    {\n        // post publication\n    }\n}",
                "notes": [
                    {
                        "label": "ShouldBeUnique",
                        "text": "Prevents parallel execution of a job with the same <code>uniqueId</code>. The next dispatch will be skipped."
                    },
                    {
                        "label": "$uniqueFor",
                        "text": "Unique lock time. After an hour, the same job can be sent again."
                    },
                    {
                        "label": "uniqueId()",
                        "text": "Uniqueness key. To publish a post, the post ID is enough."
                    },
                    {
                        "label": "Chain",
                        "text": "For sequences, use <code>Bus::chain([new A, new B])->dispatch()</code>. An error in one job will stop the next ones."
                    }
                ],
                "note": "Uniqueness requires a common backend (Redis, database, memcached). In a cluster with many workers, local memory is not enough."
            },
            {
                "kind": "table",
                "title": "Orchestration tools",
                "head": [
                    "Tool",
                    "Application",
                    "Note"
                ],
                "rows": [
                    [
                        "<code>Bus::batch</code>",
                        "Many freelance jobs",
                        "Requires table <code>job_batches</code>."
                    ],
                    [
                        "<code>Bus::chain</code>",
                        "Sequence of dependent jobs",
                        "An error breaks the chain."
                    ],
                    [
                        "<code>ShouldBeUnique</code>",
                        "Prevents duplicates",
                        "Requires a common backend."
                    ],
                    [
                        "<code>RateLimited</code>",
                        "Startup limit",
                        "Good for API with quota."
                    ],
                    [
                        "Horizon",
                        "Redis monitoring and supervisor",
                        "Requires Redis."
                    ],
                    [
                        "<code>queue:monitor</code>",
                        "Queue too long alert",
                        "Good without Horizon."
                    ],
                    [
                        "Pulse",
                        "Application metrics",
                        "It does not replace queue monitoring."
                    ]
                ],
                "note": "Start with simple jobs and <code>queue:work</code>. Add Batch and Horizon when there is a real need, not in advance."
            },
            {
                "kind": "callout",
                "tone": "tip",
                "title": "Queues have priorities",
                "html": "<p>One worker handles the <code>default</code> queue by default. If you send payments and thumbnail generation to the same queue, the payment may be waiting behind a thousand images. Separate the queues and start the workers in the appropriate order: <code>queue:work --queue=payments,default,images</code>. It's a simple change that saves UX.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Batch groups, chain sequences.",
                    "Horizon provides monitoring and management of Redis workers.",
                    "Uniqueness and rate limit protect against duplicates and overload.",
                    "Queue priorities are part of the design, not a detail."
                ]
            }
        ]
    },
    {
        "id": "m09-l3",
        "module": "m09",
        "title": "Scheduler: recurring tasks",
        "summary": "One cron entry instead of dozens of system lines.",
        "lead": "Laravel has a built-in scheduler. Instead of adding more crontab entries, you define tasks in code. It's versioned, testable and visible in the repository.",
        "level": "advanced",
        "minutes": 12,
        "objectives": [
            "Define tasks in <code>routes/console.php</code>",
            "Use frequencies, time zones and conditions",
            "Protect against overlaps and multiple servers",
            "Run scheduler in production"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Cron runs one command",
                "html": "<p>In Laravel 11/12, you define recurring tasks in <code>routes/console.php</code> by <code>Schedule::command()</code> or <code>Schedule::call()</code>. In the system, one cron entry running <code>php artisan schedule:run</code> every minute is enough. Laravel itself checks which tasks should be executed now.</p><p>Tasks can be run every minute, hour, day, on a specific day of the week or with their own cron expression. You can set the time zone, condition <code>when()</code>, <code>withoutOverlapping()</code>, <code>onOneServer()</code> and <code>runInBackground()</code>. This is not cosmetic — without these safeguards, a task may overlap or execute on every server in the cluster.</p><p>The scheduler does not replace a queue. A long task running directly in the scheduler blocks others. It's better for the scheduler to just dispatch the job to the queue. Then the execution time does not affect the schedule.</p>"
            },
            {
                "kind": "code",
                "title": "Recurring tasks in code",
                "file": "routes/console.php",
                "lang": "php",
                "code": "<?php\n\nuse App\\Jobs\\SendDailyDigest;\nuse App\\Jobs\\SyncExternalOrders;\nuse Illuminate\\Support\\Facades\\Schedule;\n\nSchedule::job(new SendDailyDigest)->dailyAt('07:00');\n\nSchedule::job(new SyncExternalOrders)\n    ->everyFiveMinutes()\n    ->withoutOverlapping()\n    ->onOneServer()\n    ->runInBackground();\n\nSchedule::command('model:prune', ['--model' => [\\App\\Models\\Report::class]])\n    ->daily()\n    ->at('03:30');\n\nSchedule::call(function () {\n    cache()->forget('homepage:stats');\n})->hourly();\n",
                "notes": [
                    {
                        "label": "Schedule::job",
                        "text": "Dispatches the job to the queue at the specified time. The scheduler does not wait for its execution."
                    },
                    {
                        "label": "dailyAt('07:00')",
                        "text": "Every day at 7:00 in the application's time zone. You can set <code>timezone()</code> on the task."
                    },
                    {
                        "label": "withoutOverlapping()",
                        "text": "Will not start another instance if the previous one is still running. By default, the lockout lasts 24 hours — you can customize it."
                    },
                    {
                        "label": "onOneServer()",
                        "text": "Only one server in the cluster will perform the task. Requires shared cache (Redis, database)."
                    },
                    {
                        "label": "runInBackground()",
                        "text": "Runs the command in the background so it doesn't block the rest of the schedule."
                    },
                    {
                        "label": "Schedule::call",
                        "text": "For a very short operation. If it grows, move it to a job or command."
                    }
                ],
                "note": "Do not place operations in the scheduler that may take longer than the interval. A job every 5 minutes that takes 20 minutes without <code>withoutOverlapping()</code> will create a queue of overlapping processes."
            },
            {
                "kind": "code",
                "title": "One cron entry",
                "file": "crontab",
                "lang": "bash",
                "code": "* * * * * cd /var/www/app && php artisan schedule:run >> /dev/null 2>&1",
                "notes": [
                    {
                        "label": "* * * * *",
                        "text": "Cron runs the command every minute. Laravel decides which tasks are now large."
                    },
                    {
                        "label": "cd /var/www/app",
                        "text": "The scheduler must be running in the project directory to find <code>artisan</code> and <code>.env</code>."
                    },
                    {
                        "label": "schedule:run",
                        "text": "Checks the schedule and starts due tasks. Does not run jobs that are already in progress if locks are used."
                    },
                    {
                        "label": ">> /dev/null",
                        "text": "Discards standard output. Application logs go to <code>storage/logs</code> anyway."
                    }
                ],
                "note": "On Windows, use Task Scheduler or <code>schedule:work</code> in a development environment. In production, <code>schedule:work</code> is not recommended — use cron or supervisor."
            },
            {
                "kind": "table",
                "title": "Frequencies and security",
                "head": [
                    "Method",
                    "Meaning",
                    "Note"
                ],
                "rows": [
                    [
                        "<code>everyMinute()</code>",
                        "Every minute",
                        "Make sure the task is short."
                    ],
                    [
                        "<code>everyFiveMinutes()</code>",
                        "Every 5 minutes",
                        "Good for synchronization."
                    ],
                    [
                        "<code>hourly()</code>",
                        "On the hour",
                        "Application time zone."
                    ],
                    [
                        "<code>dailyAt('07:00')</code>",
                        "Every day at 7:00",
                        "<code>timezone()</code> can be set."
                    ],
                    [
                        "<code>weeklyOn(1, '08:00')</code>",
                        "Monday at 8:00",
                        "Day number of the week."
                    ],
                    [
                        "<code>withoutOverlapping()</code>",
                        "Overlay lock",
                        "You can set the lock time."
                    ],
                    [
                        "<code>onOneServer()</code>",
                        "Only one server",
                        "Requires shared cache."
                    ],
                    [
                        "<code>when()</code>",
                        "Start condition",
                        "Does not execute when false."
                    ],
                    [
                        "<code>environments()</code>",
                        "Selected environments only",
                        "Don't hide secrets like that."
                    ]
                ],
                "note": "<code>schedule:list</code> shows tasks and next runs, and <code>schedule:test</code> allows you to run the selected task without waiting."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "Scheduler is not a worker",
                "html": "<p>If a job takes 30 minutes and runs every 5 minutes without blocking, six parallel processes will be created. If a task sends emails without a queue, it may overload the mailbox. The scheduler should dispatch jobs, not do the heavy lifting in the scheduling process. <code>withoutOverlapping()</code> is a minimum, not a complete solution.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "One cron runs <code>schedule:run</code> every minute.",
                    "Define tasks in code, not in crontab.",
                    "Use <code>withoutOverlapping</code> and <code>onOneServer</code>.",
                    "The scheduler should dispatch jobs, not block itself with long work."
                ]
            }
        ]
    },
    {
        "id": "m09-l4",
        "module": "m09",
        "title": "Caches and atomic locks",
        "summary": "Faster readings, fresh data and race protection.",
        "lead": "Cache can reduce the load on the database by an order of magnitude, but it can also serve outdated data and create races when refreshing. You need to know what to cache and when to invalidate.",
        "level": "advanced",
        "minutes": 14,
        "objectives": [
            "Use <code>remember</code> and <code>rememberForever</code>",
            "Understand the cache stampede problem",
            "Invalidate cache on write",
            "Apply atomic locks to critical operations"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Cache is a copy, not a source of truth",
                "html": "<p>Cache stores the result of a costly operation under lock and key. <code>Cache::remember('key', 3600, fn () => ...)</code> checks if the value exists; if not, it executes the function and saves the result for an hour. This is convenient, but it introduces three problems: staleness, size, and concurrency.</p><p><strong>You solve staleness</strong> by invalidating on write or short TTL. There is no universal TTL — product data can live for 5 minutes and a visit counter for 10 seconds. <strong>Cache stampede</strong> is a situation where multiple requests fail to find the key at the same time and all perform a heavy query. An atomic lock allows one request to refresh the cache and the rest to wait.</p><p><strong>Locks</strong> (<code>Cache::lock</code>) are also useful for operations that cannot overlap: report sending, synchronization, reservation. They require a common backend that supports atomic operations — Redis, Memcached, database. The <code>file</code> driver is not good for cluster locks.</p>"
            },
            {
                "kind": "code",
                "title": "Cache with invalidation",
                "file": "app/Services/HomepageStats.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Services;\n\nuse App\\Models\\Order;\nuse App\\Models\\User;\nuse Illuminate\\Support\\Facades\\Cache;\n\nclass HomepageStats\n{\n    public function get(): array\n    {\n        return Cache::remember('homepage:stats', now()->addMinutes(5), function () {\n            return [\n                'users' => User::count(),\n                'orders' => Order::where('status', 'paid')->count(),\n                'revenue' => Order::where('status', 'paid')->sum('total'),\n            ];\n        });\n    }\n\n    public function forget(): void\n    {\n        Cache::forget('homepage:stats');\n    }\n}",
                "notes": [
                    {
                        "label": "Cache::remember",
                        "text": "Returns a value from the cache or executes a function and stores the result. The key should be unique and descriptive."
                    },
                    {
                        "label": "addMinutes(5)",
                        "text": "TTL. Shorter for data that may change frequently; longer for stable ones."
                    },
                    {
                        "label": "Aggregations",
                        "text": "Three database queries will only be executed when the cache is cold. This is the main gain."
                    },
                    {
                        "label": "forget()",
                        "text": "Manual invalidation. Call after an operation that changes data, e.g. after a new order."
                    }
                ],
                "note": "Do not cache user-specific data under a global key. <code>homepage:stats</code> is common to all; the user's basket must have a key with ID."
            },
            {
                "kind": "code",
                "title": "Atomic lock",
                "file": "app/Actions/SyncPrices.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Actions;\n\nuse Illuminate\\Support\\Facades\\Cache;\n\nclass SyncPrices\n{\n    public function handle(): bool\n    {\n        $lock = Cache::lock('sync:prices', 120);\n\n        if (! $lock->get()) {\n            return false;\n        }\n\n        try {\n            // price synchronization\n            return true;\n        } finally {\n            $lock->release();\n        }\n    }\n}",
                "notes": [
                    {
                        "label": "Cache::lock('sync:prices', 120)",
                        "text": "Creates a lock for 120 seconds. If another process is holding it, <code>get()</code> will return false."
                    },
                    {
                        "label": "if (! $lock->get())",
                        "text": "Completes the operation instead of waiting. In another scenario, you can use <code>block(10)</code> to wait."
                    },
                    {
                        "label": "try / finally",
                        "text": "Releases the lock even on an exception. Without this, the lock will expire only after TTL."
                    },
                    {
                        "label": "release()",
                        "text": "Releases the lock immediately. The lock will expire after 120 seconds anyway if the process crashes."
                    }
                ],
                "note": "A lock is not a transaction. It does not protect data in the database against parallel writing — this is what transactions and <code>lockForUpdate</code> are used for. Protects against parallel execution of the same process."
            },
            {
                "kind": "table",
                "title": "Cache drivers",
                "head": [
                    "Driver",
                    "Advantages",
                    "Disadvantages"
                ],
                "rows": [
                    [
                        "<code>file</code>",
                        "Zero configuration, locally convenient",
                        "Poor in cluster, lack of tags and good locks."
                    ],
                    [
                        "<code>database</code>",
                        "Simple, common to servers",
                        "Slower, burdens the base."
                    ],
                    [
                        "<code>redis</code>",
                        "Fast, tags, locks, Horizon",
                        "Requires Redis maintenance."
                    ],
                    [
                        "<code>memcached</code>",
                        "Fast, simple",
                        "No durability, size limitations."
                    ],
                    [
                        "<code>array</code>",
                        "Isolated, for testing",
                        "Disappears upon request."
                    ]
                ],
                "note": "<code>Cache::tags()</code> only work on drivers that support tagging (Redis, Memcached). <code>file</code> and <code>database</code> will throw an error."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "Cache will not fix a bad query",
                "html": "<p>If the query takes 5 seconds, the cache will keep the first request still slow, and then again when the key expires. Cache is an optimization, not a replacement for indexes. First fix the query and data model, then add a cache for repeatable reads. Otherwise you hide the problem and increase complexity.</p>"
            },
            {
                "kind": "checklist",
                "title": "Before you continue",
                "items": [
                    "The cache key is unique and descriptive.",
                    "I know when to invalidate the cache after a write.",
                    "I understand the risk of cache stampede.",
                    "I only use atomic locks on a shared backend."
                ]
            }
        ]
    }
]);
