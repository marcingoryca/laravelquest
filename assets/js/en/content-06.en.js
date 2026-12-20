/* LaravelQuest — moduł 06 (EN) */
window.LQ_EN = window.LQ_EN || {};
window.LQ_EN.lessons = window.LQ_EN.lessons || [];
window.LQ_EN.lessons.push.apply(window.LQ_EN.lessons, [
    {
        "id": "m06-l1",
        "module": "m06",
        "title": "Migrations: schema as code",
        "summary": "Versioning of tables, keys and changes without manually clicking in the database.",
        "lead": "Migration is a PHP file that describes a schema change. Thanks to this, every team member and every environment can recreate the same database with one command. Manual changes in phpMyAdmin are not versioned.",
        "level": "core",
        "minutes": 14,
        "objectives": [
            "Read and write migration with <code>up</code> and <code>down</code>",
            "Select column types and foreign keys",
            "Understand migration order and behavior in production",
            "Safely use <code>migrate:fresh</code> and <code>rollback</code>"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "One change, one file",
                "html": "<p>Migration has two methods: <code>up()</code> performs the change and <code>down()</code> undoes it. Laravel saves the migrations performed in the <code>migrations</code> table, so it knows which ones have already been applied. The file name starts with a timestamp, which determines the execution order.</p><p>You build the schema with <code>Schema::create()</code> and <code>Schema::table()</code>. The column types are: <code>string</code>, <code>text</code>, <code>integer</code>, <code>boolean</code>, <code>decimal</code>, <code>json</code>, <code>timestamp</code>. You add foreign keys using <code>foreignId()->constrained()</code>. It's not just convenience — the database will enforce integrity if you use constraints.</p><p>Migrations should be immutable after deployment. If you are correcting a table, add a new migration instead of editing the old one. The exception is a local project where no one is working on a common basis yet. In production, changing an existing migration will not be performed again.</p>"
            },
            {
                "kind": "code",
                "title": "Post table migration",
                "file": "database/migrations/2026_01_10_120000_create_posts_table.php",
                "lang": "php",
                "code": "<?php\n\nuse Illuminate\\Database\\Migrations\\Migration;\nuse Illuminate\\Database\\Schema\\Blueprint;\nuse Illuminate\\Support\\Facades\\Schema;\n\nreturn new class extends Migration\n{\n    public function up(): void\n    {\n        Schema::create('posts', function (Blueprint $table) {\n            $table->id();\n            $table->foreignId('user_id')->constrained()->cascadeOnDelete();\n            $table->string('title', 120);\n            $table->string('slug', 140)->unique();\n            $table->text('excerpt')->nullable();\n            $table->longText('body');\n            $table->string('status', 20)->default('draft')->index();\n            $table->timestamp('published_at')->nullable();\n            $table->timestamps();\n            $table->softDeletes();\n        });\n    }\n\n    public function down(): void\n    {\n        Schema::dropIfExists('posts');\n    }\n};",
                "notes": [
                    {
                        "label": "$table->id()",
                        "text": "Creates the primary key <code>bigIncrements</code>. For UUID, use <code>uuid('id')->primary()</code> and the appropriate cast in the model."
                    },
                    {
                        "label": "foreignId(...)->constrained()",
                        "text": "Creates a <code>user_id</code> column and a foreign key to <code>users.id</code>. <code>cascadeOnDelete</code> deletes posts when user is deleted."
                    },
                    {
                        "label": "slug()->unique()",
                        "text": "Adds a unique index. Without it, two posts may have the same slug and route model binding will return unpredictable results."
                    },
                    {
                        "label": "status()->default()->index()",
                        "text": "Default value and index for filtering. An index on status makes sense if you often filter by it."
                    },
                    {
                        "label": "timestamps() / softDeletes()",
                        "text": "Adds <code>created_at</code>, <code>updated_at</code> and <code>deleted_at</code>. Soft deletes also requires a trait in the model."
                    }
                ],
                "note": "Don't add an index to every column \"just in case\". The index speeds up reading, but slows down writing and takes up space. Index columns that you really filter, sort and combine on."
            },
            {
                "kind": "table",
                "title": "Migration commands",
                "head": [
                    "Command",
                    "Action",
                    "When to use"
                ],
                "rows": [
                    [
                        "<code>migrate</code>",
                        "Performs unapplied migrations",
                        "After each schema change."
                    ],
                    [
                        "<code>migrate:status</code>",
                        "Shows which migrations are pending",
                        "Environmental diagnostics."
                    ],
                    [
                        "<code>migrate:rollback</code>",
                        "Undoes the last game",
                        "Locally, on error."
                    ],
                    [
                        "<code>migrate:reset</code>",
                        "Undoes all migrations",
                        "Only locally and consciously."
                    ],
                    [
                        "<code>migrate:refresh</code>",
                        "Reset + migrate",
                        "Local database recovery."
                    ],
                    [
                        "<code>migrate:fresh</code>",
                        "Drops all tables and migrates from scratch",
                        "Local/testing only."
                    ],
                    [
                        "<code>migrate:fresh --seed</code>",
                        "Fresh + seeders",
                        "Fresh demo data."
                    ],
                    [
                        "<code>migrate --force</code>",
                        "Forces production",
                        "In the pipeline, consciously."
                    ]
                ],
                "note": "<code>migrate:fresh</code> does not run <code>down()</code> — it just drops the tables. It's quick, but irreversible. In production, never run it without a backup."
            },
            {
                "kind": "code",
                "title": "Adding a column in the new migration",
                "file": "database/migrations/2026_02_01_090000_add_featured_to_posts_table.php",
                "lang": "php",
                "code": "<?php\n\nuse Illuminate\\Database\\Migrations\\Migration;\nuse Illuminate\\Database\\Schema\\Blueprint;\nuse Illuminate\\Support\\Facades\\Schema;\n\nreturn new class extends Migration\n{\n    public function up(): void\n    {\n        Schema::table('posts', function (Blueprint $table) {\n            $table->boolean('is_featured')->default(false)->after('status');\n            $table->index(['status', 'published_at']);\n        });\n    }\n\n    public function down(): void\n    {\n        Schema::table('posts', function (Blueprint $table) {\n            $table->dropIndex(['status', 'published_at']);\n            $table->dropColumn('is_featured');\n        });\n    }\n};",
                "notes": [
                    {
                        "label": "Schema::table",
                        "text": "Modifies an existing table. <code>create</code> is for new tables, <code>table</code> is for changes."
                    },
                    {
                        "label": "default(false)",
                        "text": "Existing rows will be given the default value. Without it, a NOT NULL column on a non-empty table may block the migration."
                    },
                    {
                        "label": "after('status')",
                        "text": "Column order. Powered by MySQL; other databases may ignore. Don't base logic on column order."
                    },
                    {
                        "label": "index([...])",
                        "text": "Index composed for queries filtering by status and date. The order of columns in the index matters."
                    },
                    {
                        "label": "down()",
                        "text": "Undoes changes in reverse order. It must be possible to perform if you want to use rollback."
                    }
                ],
                "note": "On large tables, adding a column with a default value or an index may block writes. In production, plan migrations during the maintenance window or use DDL online tools."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "Do not edit deployed migrations",
                "html": "<p>When you run a migration in production, its checksum is not tracked easily, but Laravel will not re-run it. If you change the file, the development environment may look different from production. Always add a new migration. Exception: a single-development project where the database is recreated from scratch and no one has data that cannot be lost.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Migration is a versioned change of the schema.",
                    "After implementation, add new migrations, do not edit old ones.",
                    "Foreign keys and indexes are part of the database design, not an addition.",
                    "<code>migrate:fresh</code> is destructive."
                ]
            }
        ]
    },
    {
        "id": "m06-l2",
        "module": "m06",
        "title": "Seeders and factories",
        "summary": "Repeatable demo and test data without manual clicking.",
        "lead": "Seeders fill the database with starting data. Factories create realistic records for testing and demo purposes. Together they allow you to recreate the environment from scratch in a few seconds.",
        "level": "core",
        "minutes": 13,
        "objectives": [
            "Create a factory with fields and states",
            "Connect factories with relationships",
            "Use seeder for boot data",
            "Protect production against accidental seeding"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "The factory describes the record, not the script",
                "html": "<p>A factory is a class with a <code>definition()</code> method that returns default field values. The call to <code>Post::factory()->create()</code> creates and saves a record. <code>make()</code> creates a recordless model, and <code>count(10)</code> creates multiple records. Factories use Faker, so the data looks realistic but is deterministic within the confines of the configuration.</p><p><strong>States </strong> (<code>published()</code>, <code>draft()</code>) describe variants. Instead of copying the definition, you overwrite the selected fields. You create relationships with <code>for()</code> or <code>has()</code>. This is cleaner than manually setting <code>user_id</code> and creating related records in the wrong order.</p><p>Seeder runs factories or explicit startup data. <code>DatabaseSeeder</code> is the entry point. In production, seeders should be idempotent and careful: they cannot delete user data. Keep the demo data in a separate seeder and run it only locally.</p>"
            },
            {
                "kind": "code",
                "title": "Status post factory",
                "file": "database/factories/PostFactory.php",
                "lang": "php",
                "code": "<?php\n\nnamespace Database\\Factories;\n\nuse App\\Models\\User;\nuse Illuminate\\Database\\Eloquent\\Factories\\Factory;\nuse Illuminate\\Support\\Str;\n\nclass PostFactory extends Factory\n{\n    public function definition(): array\n    {\n        $title = fake()->sentence(6);\n\n        return [\n            'user_id' => User::factory(),\n            'title' => $title,\n            'slug' => Str::slug($title) . '-' . fake()->unique()->numberBetween(1000, 9999),\n            'excerpt' => fake()->paragraph(),\n            'body' => fake()->paragraphs(4, true),\n            'status' => 'draft',\n            'published_at' => null,\n        ];\n    }\n\n    public function published(): static\n    {\n        return $this->state(fn (array $attributes) => [\n            'status' => 'published',\n            'published_at' => now()->subDays(fake()->numberBetween(1, 30)),\n        ]);\n    }\n}",
                "notes": [
                    {
                        "label": "User::factory()",
                        "text": "The factory creates the associated user if one is not provided. This is convenient, but in tests it is often better to pass on an existing user."
                    },
                    {
                        "label": "Str::slug($title) . ...",
                        "text": "Slug must be unique. Random suffix reduces the risk of collisions with multiple records."
                    },
                    {
                        "label": "status => draft",
                        "text": "The default variant is safe. Publication is a conscious state, not a random value."
                    },
                    {
                        "label": "published(): static",
                        "text": "Status overwrites selected fields. The <code>Post::factory()->published()->create()</code> call is readable in tests."
                    }
                ],
                "note": "Do not use <code>now()</code> without a time freeze in your tests if you are checking specific dates. <code>$this->travelTo()</code> or <code>Carbon::setTestNow()</code> gives repeatability."
            },
            {
                "kind": "code",
                "title": "Seeder with relationships",
                "file": "database/seeders/DatabaseSeeder.php",
                "lang": "php",
                "code": "<?php\n\nnamespace Database\\Seeders;\n\nuse App\\Models\\Post;\nuse App\\Models\\User;\nuse Illuminate\\Database\\Seeder;\n\nclass DatabaseSeeder extends Seeder\n{\n    public function run(): void\n    {\n        if (app()->environment('production')) {\n            return;\n        }\n\n        $admin = User::factory()->create([\n            'name' => 'Admin',\n            'email' => 'admin@example.com',\n        ]);\n\n        Post::factory()\n            ->count(30)\n            ->for($admin)\n            ->published()\n            ->create();\n\n        Post::factory()\n            ->count(10)\n            ->for($admin)\n            ->create();\n    }\n}",
                "notes": [
                    {
                        "label": "environment('production')",
                        "text": "Seeder does nothing in production. This is a simple protection against accidentally running demo data."
                    },
                    {
                        "label": "User::factory()->create([...])",
                        "text": "Overwrites selected fields. The rest come from the factory definition."
                    },
                    {
                        "label": "for($admin)",
                        "text": "Sets the <code>belongsTo</code> relationship to the specified model. All posts belong to the admin."
                    },
                    {
                        "label": "count(30)",
                        "text": "Creates 30 records. Everyone goes through the factory, so they have unique data."
                    }
                ],
                "note": "In production, use a separate seeder only for dictionary data (roles, statuses, settings), which is idempotent by <code>firstOrCreate</code>."
            },
            {
                "kind": "table",
                "title": "Factories: the most important methods",
                "head": [
                    "Method",
                    "Effect",
                    "Note"
                ],
                "rows": [
                    [
                        "<code>make()</code>",
                        "Model without recording",
                        "Faster unit tests."
                    ],
                    [
                        "<code>create()</code>",
                        "Model saved in the database",
                        "Requires migration and connection."
                    ],
                    [
                        "<code>count(n)</code>",
                        "Collection of n models",
                        "Works with <code>make</code> and <code>create</code>."
                    ],
                    [
                        "<code>state([...])</code>",
                        "Overwrites attributes",
                        "Variant definition."
                    ],
                    [
                        "<code>for($model)</code>",
                        "Sets belongsTo",
                        "More readable than a manual key."
                    ],
                    [
                        "<code>has(Comment::factory()->count(3))</code>",
                        "Creates a hasMany relationship",
                        "The saving order is automatic."
                    ],
                    [
                        "<code>sequence()</code>",
                        "Different values in the series",
                        "E.g. increasing numbers."
                    ],
                    [
                        "<code>afterMaking()</code>",
                        "Hook after creating the object",
                        "Advanced scenarios."
                    ]
                ],
                "note": "In tests, <code>create()</code> and one explicit model are usually enough. Excessive fabrication hides what is actually needed for the test."
            },
            {
                "kind": "callout",
                "tone": "why",
                "title": "Data is also code",
                "html": "<p>If the startup data only exists in someone's local database, a new team member will not recreate the environment. Seeder and factory describe them in the repository. This is especially important for testing: a test that assumes \"user ID 1\" is fragile. The test that creates the factory is independent of the order and state of the database.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Factory describes the default record, state the variant.",
                    "Set relations in factories with <code>for()</code> and <code>has()</code>.",
                    "The demo data seeder should not work in production.",
                    "Tests should create their own data, not assume the state of the database."
                ]
            }
        ]
    },
    {
        "id": "m06-l3",
        "module": "m06",
        "title": "Indexes, integrity and transactions",
        "summary": "How the database protects data when the application fails.",
        "lead": "The application may have a bug, but the database should not leave the data half-saved. Foreign keys, unique keys, transactions and locks are mechanisms that work even when the code is not perfect.",
        "level": "core",
        "minutes": 15,
        "objectives": [
            "Select indexes for real queries",
            "Enforce integrity via foreign and unique keys",
            "Use transactions and understand isolation",
            "Recognize the risk of deadlock and long blockages"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "The index is a structure, not magic",
                "html": "<p>The index speeds up searches at the expense of storage space and time. A composite index works like a phone book: it sorts first by the first column, then by the second. Therefore, the order of the columns matters. An index on <code>(status, published_at)</code> will help a query filtering by status and date, but not a query filtering by date only if status is not in the condition.</p><p><strong>The foreign key </strong> enforces that <code>posts.user_id</code> points to an existing user. Without it, you can save an orphaned record that looks fine until you try to view it. <strong>Unique </strong> protects against duplicates at the database level — application validation can be bypassed by a race condition.</p><p><strong>Transaction </strong> groups operations together: either all of them succeed or none of them succeed. <code>DB::transaction()</code> will automatically roll back changes after an exception. This does not replace validation or locks — if two transactions modify the same row, they may lock or overwrite each other. This is determined by insulation and <code>lockForUpdate()</code>.</p>"
            },
            {
                "kind": "code",
                "title": "Indexes and keys in migration",
                "file": "database/migrations/2026_03_01_100000_create_orders_table.php",
                "lang": "php",
                "code": "<?php\n\nuse Illuminate\\Database\\Migrations\\Migration;\nuse Illuminate\\Database\\Schema\\Blueprint;\nuse Illuminate\\Support\\Facades\\Schema;\n\nreturn new class extends Migration\n{\n    public function up(): void\n    {\n        Schema::create('orders', function (Blueprint $table) {\n            $table->id();\n            $table->foreignId('user_id')->constrained()->restrictOnDelete();\n            $table->string('number', 32)->unique();\n            $table->string('status', 20)->index();\n            $table->decimal('total', 12, 2);\n            $table->timestamp('paid_at')->nullable();\n            $table->timestamps();\n\n            $table->index(['user_id', 'created_at']);\n            $table->index(['status', 'paid_at']);\n        });\n    }\n\n    public function down(): void\n    {\n        Schema::dropIfExists('orders');\n    }\n};",
                "notes": [
                    {
                        "label": "unique()",
                        "text": "Guarantees a unique order number. Even if the application has a bug, the database will not allow you to create a duplicate."
                    },
                    {
                        "label": "restrictOnDelete()",
                        "text": "Does not allow you to remove a user who has orders. It's safer than cascading deleting your financial history."
                    },
                    {
                        "label": "decimal(12, 2)",
                        "text": "Precise amount. Do not use <code>float</code> for money."
                    },
                    {
                        "label": "index(['user_id', 'created_at'])",
                        "text": "Index composed of the user's order history sorted by date. The order of the columns corresponds to a typical query."
                    },
                    {
                        "label": "index(['status', 'paid_at'])",
                        "text": "Index for reports and task queues filtering by status and payment date."
                    }
                ],
                "note": "Each additional index increases the cost of INSERT/UPDATE. Before adding, check whether the query really needs it and whether a composite index will suffice."
            },
            {
                "kind": "code",
                "title": "Transaction with a row lock",
                "file": "app/Actions/ReserveStock.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Actions;\n\nuse App\\Models\\Product;\nuse Illuminate\\Support\\Facades\\DB;\nuse RuntimeException;\n\nclass ReserveStock\n{\n    public function handle(int $productId, int $quantity): void\n    {\n        DB::transaction(function () use ($productId, $quantity) {\n            $product = Product::query()\n                ->lockForUpdate()\n                ->findOrFail($productId);\n\n            if ($product->stock < $quantity) {\n                throw new RuntimeException('Insufficient stock.');\n            }\n\n            $product->decrement('stock', $quantity);\n        }, attempts: 3);\n    }\n}",
                "notes": [
                    {
                        "label": "DB::transaction",
                        "text": "All operations inside are atomic. If an exception occurs, the changes will be rolled back."
                    },
                    {
                        "label": "lockForUpdate()",
                        "text": "Locks the row until the end of the transaction. Another transaction will not read it for modification, so the state will not be overwritten."
                    },
                    {
                        "label": "findOrFail",
                        "text": "No product ends the transaction with an exception. That's correct — we don't want to reserve a resource that doesn't exist."
                    },
                    {
                        "label": "throw new RuntimeException",
                        "text": "Aborts the transaction and rolls back any previous changes. The exception should be handled above."
                    },
                    {
                        "label": "attempts: 3",
                        "text": "Laravel will retry the transaction if a deadlock occurs. This does not replace proper interlock design, but it does increase resilience."
                    }
                ],
                "note": "Do not keep a transaction open during HTTP calls, email sending or long calculations. Blockades then last longer and increase the risk of deadlock."
            },
            {
                "kind": "table",
                "title": "Integrity mechanisms",
                "head": [
                    "Mechanism",
                    "Protects against",
                    "Cost"
                ],
                "rows": [
                    [
                        "<code>foreign key</code>",
                        "Orphaned records",
                        "Slows down writing, requires migration planning."
                    ],
                    [
                        "<code>unique</code>",
                        "Duplicates",
                        "Discards the save, requires exception handling."
                    ],
                    [
                        "<code>not null</code>",
                        "Missing values",
                        "Requires a default value or backfill."
                    ],
                    [
                        "<code>check</code>",
                        "Invalid ranges",
                        "Support depends on the database."
                    ],
                    [
                        "<code>transaction</code>",
                        "Partial record",
                        "Holds locks, may cause deadlocks."
                    ],
                    [
                        "<code>lockForUpdate</code>",
                        "Read and write race",
                        "Locks lines, reduces concurrency."
                    ],
                    [
                        "<code>unique index</code>",
                        "A race at the application level",
                        "Rejects duplicate, needs to be handled."
                    ]
                ],
                "note": "Enforce integrity in the database, and validate and message in the application. It's two layers: the base is the last line of defense, the application is the first."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "Long transactions kill throughput",
                "html": "<p>A transaction that takes a few seconds locks lines and may force other requests to wait. Don't send emails, call an external API, or generate a PDF in the middle of a transaction. Perform a short database operation, commit, and move the side effects to a queue or post-commit event.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Choose the index according to the query, not the number of columns.",
                    "Foreign and unique keys protect data at the database level.",
                    "The transaction provides atomicity but does not resolve races.",
                    "Short transactions and post-commit queues are the basis for scaling."
                ]
            }
        ]
    },
    {
        "id": "m06-l4",
        "module": "m06",
        "title": "Query builder and query performance",
        "summary": "Aggregations, joins, streaming and measuring instead of guessing.",
        "lead": "Eloquent is convenient, but not always the best. Reports, data migrations and batch operations often require a query builder. The key is to know when to go lower and how to check what the base is really doing.",
        "level": "core",
        "minutes": 14,
        "objectives": [
            "Build queries via <code>DB::table()</code>",
            "Join tables and aggregate data",
            "Process large sets with <code>chunkById</code> and <code>cursor</code>",
            "Diagnose queries by <code>toSql</code>, <code>DB::listen</code> and query plan"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "When query builder is better",
                "html": "<p>Query builder returns <code>stdClass</code> objects or arrays, not models. There are no relationships, casts or model events. This makes it lighter and easier to aggregate. If you only need a sum, a number of records, or the join of three tables to a report, creating models is a redundancy.</p><p>Joins in Eloquent are possible, but in complex reports they quickly become unreadable. Query builder allows you to write <code>selectRaw</code>, <code>groupBy</code>, <code>having</code> and <code>orderByRaw</code> without fighting model conventions. Still remember about bindings — never insert user data directly into SQL.</p><p>For large files, <code>get()</code> loads everything into memory. <code>chunkById()</code> processes batches by key, and <code>cursor()</code> streams records. Both apply to data migrations, exports and background tasks, not regular view.</p>"
            },
            {
                "kind": "code",
                "title": "Sales report without models",
                "file": "app/Http/Controllers/SalesReportController.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Http\\Controllers;\n\nuse Illuminate\\Http\\Request;\nuse Illuminate\\Support\\Facades\\DB;\n\nclass SalesReportController extends Controller\n{\n    public function index(Request $request)\n    {\n        $from = $request->date('from') ?? now()->startOfMonth();\n        $to = $request->date('to') ?? now();\n\n        $rows = DB::table('orders')\n            ->join('users', 'users.id', '=', 'orders.user_id')\n            ->selectRaw('users.name as customer, COUNT(*) as orders, SUM(orders.total) as revenue')\n            ->whereBetween('orders.paid_at', [$from, $to])\n            ->where('orders.status', 'paid')\n            ->groupBy('users.id', 'users.name')\n            ->havingRaw('SUM(orders.total) > ?', [0])\n            ->orderByDesc('revenue')\n            ->paginate(25);\n\n        return view('reports.sales', compact('rows', 'from', 'to'));\n    }\n}",
                "notes": [
                    {
                        "label": "join",
                        "text": "Connects orders to users. In the query builder, you provide the connection condition yourself — there is no relationship convention."
                    },
                    {
                        "label": "selectRaw",
                        "text": "Aggregates columns. Aliases (<code>customer</code>, <code>orders</code>, <code>revenue</code>) are used in the result and sorting."
                    },
                    {
                        "label": "whereBetween",
                        "text": "Filters a date range. Make sure the column is of date type and has an index if the report is frequent."
                    },
                    {
                        "label": "groupBy",
                        "text": "Groups by user. In some databases you need to group by all non-aggregated columns."
                    },
                    {
                        "label": "havingRaw",
                        "text": "Condition on the unit. Bindings <code>[0]</code> protect against injection, even if the value comes from the user."
                    },
                    {
                        "label": "paginate",
                        "text": "It also works with query builder. For large offsets, consider <code>cursorPaginate</code>."
                    }
                ],
                "note": "Reports may require an index on <code>paid_at</code> and <code>status</code>. Check your query plan before adding — sometimes a composite index or materialized view is better."
            },
            {
                "kind": "code",
                "title": "Processing a large file",
                "file": "app/Console/Commands/RecalculateTotals.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Console\\Commands;\n\nuse Illuminate\\Console\\Command;\nuse Illuminate\\Support\\Facades\\DB;\n\nclass RecalculateTotals extends Command\n{\n    protected $signature = 'orders:recalculate';\n\n    protected $description = 'Recalculates order totals in chunks';\n\n    public function handle(): int\n    {\n        DB::table('orders')\n            ->select('id', 'total')\n            ->orderBy('id')\n            ->chunkById(500, function ($orders) {\n                foreach ($orders as $order) {\n                    DB::table('order_summaries')->updateOrInsert(\n                        ['order_id' => $order->id],\n                        ['total' => $order->total, 'updated_at' => now()],\n                    );\n                }\n            });\n\n        return self::SUCCESS;\n    }\n}",
                "notes": [
                    {
                        "label": "chunkById(500, ...)",
                        "text": "Retrieves 500 records, processes, then another 500. Does not load the entire table into memory."
                    },
                    {
                        "label": "orderBy('id')",
                        "text": "Required by <code>chunkById</code>. Without a stable order, records may be skipped or processed twice."
                    },
                    {
                        "label": "updateOrInsert",
                        "text": "Updates an existing row or inserts a new one. Requires a unique index on <code>order_id</code> to avoid duplicates."
                    },
                    {
                        "label": "self::SUCCESS",
                        "text": "Command exit code. <code>0</code> indicates success and allows the scheduler and pipeline to detect the error."
                    }
                ],
                "note": "When migrating data, make a backup copy and test on a sample. Processing millions of records in one transaction can clog the table."
            },
            {
                "kind": "table",
                "title": "Query diagnostics",
                "head": [
                    "Tool",
                    "What it shows",
                    "When to use"
                ],
                "rows": [
                    [
                        "<code>toSql()</code>",
                        "SQL with placeholders",
                        "Quick preview of the query shape."
                    ],
                    [
                        "<code>getBindings()</code>",
                        "Placeholder values",
                        "When the SQL looks correct but the result does not."
                    ],
                    [
                        "<code>DB::listen()</code>",
                        "Every query and time",
                        "Local N+1 detection."
                    ],
                    [
                        "<code>explain</code>",
                        "Base execution plan",
                        "Free queries and indexes."
                    ],
                    [
                        "Debugbar",
                        "Queries in the context of the request",
                        "Application development."
                    ],
                    [
                        "Telescope",
                        "History of queries and requests",
                        "Locally and staging."
                    ],
                    [
                        "Pulse",
                        "Production metrics",
                        "Performance after implementation."
                    ]
                ],
                "note": "Don't guess which query is slow. Measure. Often the problem is not a single SQL, but the number of SQLs in the loop."
            },
            {
                "kind": "callout",
                "tone": "tip",
                "title": "Bindings instead of gluing",
                "html": "<p><code>DB::select(\"SELECT * FROM users WHERE email = '$email'\")</code> is an invitation to SQL injection. Use <code>DB::select('... WHERE email = ?', [$email])</code>. Query builder does this by default. The exception are table and column names that cannot be bound — such values must come from a closed list, never from the user.</p>"
            },
            {
                "kind": "checklist",
                "title": "Before you continue",
                "items": [
                    "I can write an aggregation in query builder with bindings.",
                    "I know when <code>chunkById</code> is better than <code>get</code>.",
                    "I can check SQL with <code>toSql</code> and plan with <code>explain</code>.",
                    "I don't combine user data with SQL."
                ]
            }
        ]
    }
]);
