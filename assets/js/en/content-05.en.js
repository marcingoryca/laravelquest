/* LaravelQuest — moduł 05 (EN) */
window.LQ_EN = window.LQ_EN || {};
window.LQ_EN.lessons = window.LQ_EN.lessons || [];
window.LQ_EN.lessons.push.apply(window.LQ_EN.lessons, [
    {
        "id": "m05-l1",
        "module": "m05",
        "title": "Models, tables and CRUD",
        "summary": "Record-to-object mapping and mass assignment traps.",
        "lead": "The Eloquent model is a representation of a record in a table. Instead of writing SQL, you operate on objects. This is convenient, but it does not free you from understanding what queries are generated and what can be saved.",
        "level": "core",
        "minutes": 14,
        "objectives": [
            "Create a model and associate it with a table",
            "Save data securely via <code>create()</code> and <code>update()</code>",
            "Use <code>findOrFail</code>, <code>firstOrCreate</code> and <code>updateOrCreate</code>",
            "Understand <code>$fillable</code>, <code>$guarded</code> and soft deletes"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "A model is not a table",
                "html": "<p>The <code>Post</code> class inherits from <code>Model</code> and corresponds to the <code>posts</code> table by default. One object represents one row. Attributes are columns and methods are relationships and operations. Eloquent translates operations to SQL, but it doesn't hide the database — you still have to think about indexes, transactions, and query count.</p><p>By default, the model expects a <code>id</code> key, <code>created_at</code> and <code>updated_at</code> columns, and a plural table. You can change this with <code>$table</code>, <code>$primaryKey</code>, <code>$keyType</code> and <code>$incrementing</code>. When dealing with UUID, remember about migration and the fact that the key is not an integer.</p><p><strong>Mass assignment </strong> is writing multiple fields from an array at the same time, e.g. <code>Post::create($request->all())</code>. It's convenient and dangerous: the user can add the <code>is_admin</code> field. The protection is <code>$fillable</code> (allowed list) or <code>$guarded</code> (denied list). A safer pattern is <code>$request->validated()</code> plus an explicit assignment of fields that can really come from the client.</p>"
            },
            {
                "kind": "code",
                "title": "Explicit contract model",
                "file": "app/Models/Post.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Models;\n\nuse Illuminate\\Database\\Eloquent\\Factories\\HasFactory;\nuse Illuminate\\Database\\Eloquent\\Model;\nuse Illuminate\\Database\\Eloquent\\SoftDeletes;\n\nclass Post extends Model\n{\n    use HasFactory, SoftDeletes;\n\n    protected $fillable = [\n        'title',\n        'slug',\n        'excerpt',\n        'body',\n        'status',\n        'published_at',\n    ];\n\n    protected function casts(): array\n    {\n        return [\n            'published_at' => 'datetime',\n            'is_featured' => 'boolean',\n        ];\n    }\n\n    public function author()\n    {\n        return $this->belongsTo(User::class, 'user_id');\n    }\n\n    public function comments()\n    {\n        return $this->hasMany(Comment::class);\n    }\n}",
                "notes": [
                    {
                        "label": "$fillable",
                        "text": "List of fields that can be set collectively. Fields outside the list are ignored for <code>create()</code> and <code>fill()</code>."
                    },
                    {
                        "label": "HasFactory",
                        "text": "Adds a factory for testing and seeding. The factory is associated with the model by a naming convention."
                    },
                    {
                        "label": "SoftDeletes",
                        "text": "Instead of physically deleting the line, it sets <code>deleted_at</code>. Queries skip deleted records by default."
                    },
                    {
                        "label": "casts()",
                        "text": "Specifies type conversion. <code>published_at</code> becomes a date object and <code>is_featured</code> becomes a boolean, regardless of what the database returns."
                    },
                    {
                        "label": "belongsTo / hasMany",
                        "text": "Relationships describe connections. The method name is important for eager loading and route model binding."
                    }
                ],
                "note": "Don't set <code>$guarded = []</code> \"because it's more convenient\". This disables mass assignment protection for the entire model. If you must, only do it in a model that never receives form data."
            },
            {
                "kind": "code",
                "title": "CRUD in the controller",
                "file": "app/Http/Controllers/PostController.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Http\\Controllers;\n\nuse App\\Models\\Post;\nuse Illuminate\\Http\\Request;\n\nclass PostController extends Controller\n{\n    public function store(Request $request)\n    {\n        $data = $request->validate([\n            'title' => ['required', 'string', 'max:120'],\n            'body' => ['required', 'string'],\n        ]);\n\n        $post = $request->user()->posts()->create([\n            'title' => $data['title'],\n            'body' => $data['body'],\n            'status' => 'draft',\n        ]);\n\n        return redirect()->route('posts.show', $post);\n    }\n\n    public function update(Request $request, Post $post)\n    {\n        $this->authorize('update', $post);\n\n        $post->update($request->validate([\n            'title' => ['required', 'string', 'max:120'],\n            'body' => ['required', 'string'],\n        ]));\n\n        return back()->with('status', 'Saved.');\n    }\n\n    public function destroy(Post $post)\n    {\n        $this->authorize('delete', $post);\n\n        $post->delete();\n\n        return redirect()->route('posts.index');\n    }\n}",
                "notes": [
                    {
                        "label": "user()->posts()->create()",
                        "text": "Creates a post via story, automatically setting <code>user_id</code>. Do not accept <code>user_id</code> from the form."
                    },
                    {
                        "label": "status => draft",
                        "text": "Value set on the server side. The client cannot post by sending the field <code>status</code>."
                    },
                    {
                        "label": "update()",
                        "text": "Saves only passed fields and updates <code>updated_at</code>. Eloquent compares changes, so identical values may not generate a query."
                    },
                    {
                        "label": "delete()",
                        "text": "With <code>SoftDeletes</code> it sets <code>deleted_at</code>. The record still exists in the database, but is invisible by default."
                    }
                ],
                "note": "Note for <code>update()</code>: Eloquent checks if the model is dirty. If the values are identical, it may skip the query. This is not a guarantee of optimization — do not base logic on it."
            },
            {
                "kind": "table",
                "title": "Saving and searching methods",
                "head": [
                    "Method",
                    "What he does",
                    "When to use"
                ],
                "rows": [
                    [
                        "<code>find($id)</code>",
                        "Returns the model or <code>null</code>",
                        "When a missing record is normal."
                    ],
                    [
                        "<code>findOrFail($id)</code>",
                        "Model or 404",
                        "In controllers and actions."
                    ],
                    [
                        "<code>firstOrCreate([...], [...])</code>",
                        "Find or create",
                        "Import, idempotent operations."
                    ],
                    [
                        "<code>updateOrCreate([...], [...])</code>",
                        "Find and update or create",
                        "Data synchronization."
                    ],
                    [
                        "<code>create([...])</code>",
                        "New record",
                        "After validation and with explicit fields."
                    ],
                    [
                        "<code>update([...])</code>",
                        "Update fields",
                        "On an existing model."
                    ],
                    [
                        "<code>save()</code>",
                        "Will save attribute changes",
                        "When you modify fields one at a time."
                    ],
                    [
                        "<code>delete()</code>",
                        "Deletes or soft-delete",
                        "After authorization."
                    ],
                    [
                        "<code>forceDelete()</code>",
                        "Permanently deletes",
                        "Administration, data cleaning."
                    ],
                    [
                        "<code>restore()</code>",
                        "Restores soft-deleted",
                        "Recycle bin and undo."
                    ]
                ],
                "note": "<code>firstOrCreate</code> and <code>updateOrCreate</code> may be susceptible to race conditions. With a unique index, the database will protect against duplicates anyway, but you have to handle the exception."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "Mass assignment in practice",
                "html": "<p>If the model has <code>$fillable = ['title', 'body']</code>, calling <code>Post::create($request->all())</code> will ignore <code>status</code> and <code>user_id</code>, but may still save fields you didn't want. Better practice: <code>$request->validated()</code> and explicit mapping of critical fields. Validation and fillable are two different layers — the first one tells you what shape of data is correct, the second one tells you what can be saved collectively.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "The model maps a row, not the entire table.",
                    "<code>$fillable</code> protects against mass assignment.",
                    "Set keys and relations on the server side.",
                    "Soft delete hides the record but does not delete it."
                ]
            }
        ]
    },
    {
        "id": "m05-l2",
        "module": "m05",
        "title": "Relationships between models",
        "summary": "hasMany, belongsTo, belongsToMany and dependency direction.",
        "lead": "Relationships are not just about convenience. They describe data integrity and determine queries. A poorly named relationship can cost dozens of unnecessary queries or lead to leakage of other people's data.",
        "level": "core",
        "minutes": 15,
        "objectives": [
            "Define one-to-many and many-to-many relationships",
            "Use the <code>attach</code>, <code>sync</code> and <code>create</code> methods",
            "Understand the role of foreign keys and intermediate tables",
            "Select a relation for the domain model"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Direction matters",
                "html": "<p><code>hasMany</code> says \"this model has many associated\". <code>belongsTo</code> says \"this model belongs to one\". The pair <code>User hasMany Post</code> and <code>Post belongsTo User</code> describe the same relationship from two sides. Without <code>belongsTo</code> you won't get the author of the post without a manual query, and eager loading won't know what to load.</p><p>A many-to-many relationship requires an intermediate table, e.g. <code>post_tag</code> with <code>post_id</code> and <code>tag_id</code> columns. The <code>belongsToMany</code> method combines both models. To write, you use <code>attach()</code>, <code>detach()</code> and <code>sync()</code>. <code>sync()</code> is particularly useful in forms: it sets the exact set of relationships by adding and removing missing ones.</p><p>Polymorphic relationships (<code>morphMany</code>, <code>morphTo</code>) allow one model to belong to multiple types, e.g. a post and video comment. They are flexible, but they make integrity at the database level difficult — you can't put a regular foreign key on two types. Use them consciously.</p>"
            },
            {
                "kind": "code",
                "title": "Four models, one story",
                "file": "app/Models/Post.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Models;\n\nuse Illuminate\\Database\\Eloquent\\Model;\n\nclass Post extends Model\n{\n    public function author()\n    {\n        return $this->belongsTo(User::class, 'user_id');\n    }\n\n    public function comments()\n    {\n        return $this->hasMany(Comment::class);\n    }\n\n    public function tags()\n    {\n        return $this->belongsToMany(Tag::class)\n            ->withPivot('added_by')\n            ->withTimestamps();\n    }\n}",
                "notes": [
                    {
                        "label": "belongsTo(User::class, 'user_id')",
                        "text": "The second model name is different from the method (<code>author</code>), so you must specify a foreign key. Without this, Eloquent would look for <code>author_id</code>."
                    },
                    {
                        "label": "hasMany(Comment::class)",
                        "text": "By default, it looks for <code>post_id</code> in the <code>comments</code> table. The plural method name is a convention."
                    },
                    {
                        "label": "belongsToMany(Tag::class)",
                        "text": "Requires table <code>post_tag</code> with keys <code>post_id</code> and <code>tag_id</code>. The alphabetical order of model names is a convention."
                    },
                    {
                        "label": "withPivot",
                        "text": "Appends additional intermediate table columns to the result. Without this you won't see <code>added_by</code>."
                    },
                    {
                        "label": "withTimestamps",
                        "text": "Keeps <code>created_at</code> and <code>updated_at</code> in the staging table if you add them in the migration."
                    }
                ],
                "note": "The name <code>author</code> is readable, but requires a public key. If the model has two users (author and editor), name the relationships <code>author</code> and <code>editor</code>, not <code>user</code> and <code>user2</code>."
            },
            {
                "kind": "code",
                "title": "Recording many-to-many relationships",
                "file": "app/Http/Controllers/PostTagController.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Http\\Controllers;\n\nuse App\\Models\\Post;\nuse Illuminate\\Http\\Request;\n\nclass PostTagController extends Controller\n{\n    public function update(Request $request, Post $post)\n    {\n        $this->authorize('update', $post);\n\n        $validated = $request->validate([\n            'tags' => ['array'],\n            'tags.*' => ['integer', 'exists:tags,id'],\n        ]);\n\n        $post->tags()->sync($validated['tags'] ?? []);\n\n        return back()->with('status', 'Tags updated.');\n    }\n}",
                "notes": [
                    {
                        "label": "sync($ids)",
                        "text": "Sets the exact set of connections: adds missing ones, removes redundant ones and leaves common ones. Does not create duplicates."
                    },
                    {
                        "label": "attach($id)",
                        "text": "Adds a single binding. When called twice, it may report a composite key error or create a duplicate if there is no limit."
                    },
                    {
                        "label": "detach($id)",
                        "text": "Removes the association from the intermediate table, it does not remove the tag itself."
                    },
                    {
                        "label": "exists:tags,id",
                        "text": "Validation checks whether each tag exists. Without this, <code>sync</code> could try to insert a non-existent ID."
                    }
                ],
                "note": "With large files, <code>sync</code> may generate many queries. Use <code>syncWithoutDetaching</code> or batch operations if necessary, but measure first."
            },
            {
                "kind": "table",
                "title": "Types of relationships",
                "head": [
                    "Report",
                    "Example",
                    "Foreign key"
                ],
                "rows": [
                    [
                        "<code>hasOne</code>",
                        "User has one profile",
                        "<code>profiles.user_id</code>"
                    ],
                    [
                        "<code>hasMany</code>",
                        "The post has many comments",
                        "<code>comments.post_id</code>"
                    ],
                    [
                        "<code>belongsTo</code>",
                        "The post belongs to the author",
                        "<code>posts.user_id</code>"
                    ],
                    [
                        "<code>belongsToMany</code>",
                        "The post has multiple tags",
                        "table <code>post_tag</code>"
                    ],
                    [
                        "<code>hasOneThrough</code>",
                        "The mechanic has one owner per car",
                        "keychain"
                    ],
                    [
                        "<code>hasManyThrough</code>",
                        "The country has posts by users",
                        "keychain"
                    ],
                    [
                        "<code>morphMany</code>",
                        "The post has polymorphic comments",
                        "<code>commentable_id/type</code>"
                    ],
                    [
                        "<code>morphToMany</code>",
                        "The tag applies to posts and videos",
                        "intermediate table + type"
                    ]
                ],
                "note": "The relationship is also the documentation of the domain model. If you can't name it with a noun, it may be a sign that the model is too general."
            },
            {
                "kind": "callout",
                "tone": "why",
                "title": "Relationships protect against manual SQL",
                "html": "<p>Without relationships, each author download is a separate query with <code>where user_id = ?</code> hand-glued. Relationships allow the framework to select keys and eager loading to retrieve everything in one query. It's not just less code: fewer places to forget a filter or get a column wrong.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "The hasMany/belongsTo pair describes the same relationship from two sides.",
                    "Many-to-many requires an intermediate table.",
                    "<code>sync()</code> sets the exact set of bindings.",
                    "Relationship names are part of the model contract."
                ]
            }
        ]
    },
    {
        "id": "m05-l3",
        "module": "m05",
        "title": "Eager loading and the N+1 problem",
        "summary": "Why does a list of 50 posts generate 51 queries and how to fix it.",
        "lead": "N+1 is Eloquent's most common performance trap. It looks innocent in code, but in production it turns the page into an avalanche of queries. You will learn to detect and eliminate it.",
        "level": "core",
        "minutes": 14,
        "objectives": [
            "Explain what the N+1 problem is",
            "Use <code>with</code>, <code>withCount</code> and <code>load</code>",
            "Filter by relationships with <code>whereHas</code> and <code>has</code>",
            "Enable protection against lazy loading in the local environment"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "One query per record",
                "html": "<p>If you retrieve 50 posts and then reference <code>$post->author->name</code> in the view, Eloquent will query each post separately. Total: 1 query per list + 50 queries per authors = 51. With 50 records it doesn't hurt, but with 5000 — it kills the website and the database.</p><p><strong>Eager loading </strong> says: download the report immediately with one additional query. <code>Post::with('author')->get()</code> will perform two queries: one for posts, the other for all authors. It's not the same as cojoin, but in practice it solves most problems. <code>withCount</code> adds the number of related records without loading them into memory.</p><p>N+1 is not always visible in the code. It appears in Blade, in API serialization, in a collection loop. Therefore, in the local environment it is worth enabling <code>Model::preventLazyLoading()</code> — it will throw an exception when the relation is loaded lazily. It may be too aggressive in production, but in testing and locally it is invaluable.</p>"
            },
            {
                "kind": "code",
                "title": "List without N+1",
                "file": "app/Http/Controllers/PostController.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Http\\Controllers;\n\nuse App\\Models\\Post;\nuse Illuminate\\Http\\Request;\n\nclass PostController extends Controller\n{\n    public function index(Request $request)\n    {\n        $posts = Post::query()\n            ->with(['author:id,name', 'tags:id,name'])\n            ->withCount('comments')\n            ->when($request->search, function ($query, $search) {\n                $query->where('title', 'like', \"%{$search}%\");\n            })\n            ->latest('published_at')\n            ->paginate(15)\n            ->withQueryString();\n\n        return view('posts.index', compact('posts'));\n    }\n\n    public function show(Post $post)\n    {\n        $post->loadMissing(['author', 'comments.user']);\n\n        return view('posts.show', compact('post'));\n    }\n}",
                "notes": [
                    {
                        "label": "with([...])",
                        "text": "Loads relationships with one query per relationship. Nested <code>comments.user</code> loads comments and their authors."
                    },
                    {
                        "label": "author:id,name",
                        "text": "Selects only the columns you need. Remember to always include the primary key and foreign key — without them, Eloquent will not match records."
                    },
                    {
                        "label": "withCount('comments')",
                        "text": "Adds the <code>comments_count</code> attribute without getting comments. Perfect for counters."
                    },
                    {
                        "label": "when($request->search, ...)",
                        "text": "Conditionally adds a filter. <code>when</code> reads better than the <code>if</code> series before querying."
                    },
                    {
                        "label": "loadMissing()",
                        "text": "Loads relationships only if they are not already loaded. Useful in the show method and components."
                    }
                ],
                "note": "Pagination with <code>withQueryString()</code> preserves filter parameters in links. Without this, going to page 2 loses the search."
            },
            {
                "kind": "code",
                "title": "Filtering by relationships",
                "file": "app/Http/Controllers/PostController.php",
                "lang": "php",
                "code": "$posts = Post::query()\n    ->whereHas('tags', function ($query) use ($tag) {\n        $query->where('slug', $tag);\n    })\n    ->has('comments', '>=', 3)\n    ->doesntHave('reports')\n    ->with('author')\n    ->get();",
                "notes": [
                    {
                        "label": "whereHas",
                        "text": "Adds an EXISTS condition to the relationship. It doesn't load tags, it just filters posts that have a matching tag."
                    },
                    {
                        "label": "has('comments', '>=', 3)",
                        "text": "Requires at least three comments. <code>doesntHave</code> does the opposite."
                    },
                    {
                        "label": "with('author')",
                        "text": "Filter and eager loading are separate decisions. <code>whereHas</code> will not load the relationship into the result — you need to add <code>with</code>."
                    }
                ],
                "note": "<code>whereHas</code> can be expensive for large tables. Check the query plan and indexes on the connecting columns."
            },
            {
                "kind": "table",
                "title": "Eloquent Performance Tools",
                "head": [
                    "Method",
                    "Effect",
                    "Note"
                ],
                "rows": [
                    [
                        "<code>with()</code>",
                        "Eager loading relationships",
                        "The most common cure for N+1."
                    ],
                    [
                        "<code>withCount()</code>",
                        "Number of related records",
                        "Does not load the collection into memory."
                    ],
                    [
                        "<code>load()</code>",
                        "Loads relationships on an existing collection",
                        "After a query, e.g. after a condition."
                    ],
                    [
                        "<code>loadMissing()</code>",
                        "Only tops up the missing ones",
                        "Safe in components."
                    ],
                    [
                        "<code>preventLazyLoading()</code>",
                        "Throws an exception when lazy loading",
                        "Enable in <code>AppServiceProvider</code> locally."
                    ],
                    [
                        "<code>chunkById()</code>",
                        "Processes large sets in batches",
                        "For migrations and reports."
                    ],
                    [
                        "<code>cursor()</code>",
                        "Record stream",
                        "Does not load the entire collection into memory."
                    ],
                    [
                        "<code>select([...])</code>",
                        "Limits columns",
                        "Always leave the keys needed for the relationship."
                    ]
                ],
                "note": "Don't optimize blindly. First count the queries (Debugbar, Telescope, <code>DB::listen</code>), then add eager loading where it's really missing."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "Eager loading will not fix a bad model",
                "html": "<p>If your list of posts needs authors, tags, counters, and the last comment, loading everything may be harder than a few well-thought-out queries. Sometimes a dedicated view with several columns is better than a full model with ten relationships. Optimization is about choosing what is really needed on the screen.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "N+1 is a separate query for each record in the loop.",
                    "<code>with()</code> loads relationships from above.",
                    "<code>withCount()</code> gives counters without loading data.",
                    "Enable <code>preventLazyLoading()</code> locally to catch issues."
                ]
            }
        ]
    },
    {
        "id": "m05-l4",
        "module": "m05",
        "title": "Casts, accessors and mutators",
        "summary": "One place where data changes type and form.",
        "lead": "The database returns strings and numbers. The application needs dates, enums, arrays and objects. Casts and accessors allow you to set the conversion once, rather than repeating it in every view.",
        "level": "core",
        "minutes": 13,
        "objectives": [
            "Cast dates, arrays, enums and encrypted data",
            "Build accessor and mutator by <code>Attribute</code>",
            "Control serialization with <code>$hidden</code> and <code>$appends</code>",
            "Do not hide business logic in the model"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "The boundary between the database and the application",
                "html": "<p><strong>Cast </strong> tells you how to convert a value from a database to a type in PHP. The date becomes a <code>Carbon</code> object, the array becomes an array, and the enum becomes an enum instance. It's a declaration in the model, so it works everywhere: in the controller, view, API and tests. This saves you from having to do <code>Carbon::parse($post->published_at)</code> everywhere.</p><p><strong>Accessor </strong> calculates or formats the value on read, and <strong>mutator </strong> normalizes it on write. The modern way is a method that returns <code>Attribute</code> with the <code>get</code> and <code>set</code> functions. The older <code>getFullNameAttribute()</code> still works, but the new style is more readable and allows you to combine both directions.</p><p>Be careful with serialization. By default, the model goes to JSON with all attributes except <code>$hidden</code>. If you add an accessor to <code>$appends</code> it will appear in the API. It's convenient, but it may reveal data you didn't want. <code>password</code>, <code>remember_token</code> and other secrets should be hidden.</p>"
            },
            {
                "kind": "code",
                "title": "Model with types and accessors",
                "file": "app/Models/User.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Models;\n\nuse Illuminate\\Database\\Eloquent\\Casts\\Attribute;\nuse Illuminate\\Database\\Eloquent\\Model;\n\nclass User extends Model\n{\n    protected $hidden = ['password', 'remember_token'];\n\n    protected $appends = ['full_name'];\n\n    protected function casts(): array\n    {\n        return [\n            'email_verified_at' => 'datetime',\n            'preferences' => 'array',\n            'is_admin' => 'boolean',\n            'password' => 'hashed',\n        ];\n    }\n\n    protected function fullName(): Attribute\n    {\n        return Attribute::make(\n            get: fn () => trim($this->first_name . ' ' . $this->last_name),\n        );\n    }\n\n    protected function email(): Attribute\n    {\n        return Attribute::make(\n            get: fn (string $value) => strtolower($value),\n            set: fn (string $value) => strtolower(trim($value)),\n        );\n    }\n}",
                "notes": [
                    {
                        "label": "$hidden",
                        "text": "Removes fields from the array and JSON. <code>password</code> should never be serialized."
                    },
                    {
                        "label": "$appends",
                        "text": "Adds an accessor for serialization. <code>full_name</code> will be available in JSON even though it is not a column."
                    },
                    {
                        "label": "preferences => array",
                        "text": "Automatically encodes and decodes JSON from a column. You get a PHP array, not a string."
                    },
                    {
                        "label": "password => hashed",
                        "text": "The password is hashed on write if it is not already a hash. Do not manually hash in the controller if you are using this cast."
                    },
                    {
                        "label": "fullName(): Attribute",
                        "text": "Accessor computed on read. It does not use the column in the database, but it cannot be filtered in SQL."
                    },
                    {
                        "label": "email(): Attribute",
                        "text": "The mutator normalizes e-mail on writing, and the accessor on reading. Consistent form throughout the application."
                    }
                ],
                "note": "An accessor that queries the database is a trap. <code>$user->posts_count</code> should come from <code>withCount</code>, not from a getter query."
            },
            {
                "kind": "code",
                "title": "Enum as domain status",
                "file": "app/Enums/PostStatus.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Enums;\n\nenum PostStatus: string\n{\n    case Draft = 'draft';\n    case Published = 'published';\n    case Archived = 'archived';\n\n    public function label(): string\n    {\n        return match ($this) {\n            self::Draft => 'Draft',\n            self::Published => 'Published',\n            self::Archived => 'Archived',\n        };\n    }\n}",
                "notes": [
                    {
                        "label": "enum: string",
                        "text": "The string-based enum maps to the <code>status</code> column. Values are limited to defined cases."
                    },
                    {
                        "label": "label()",
                        "text": "Presentation method. An enum can have logic, but it shouldn't know any HTML or database."
                    },
                    {
                        "label": "match ($this)",
                        "text": "Exhaustive matching. Adding a new case will force the method to be updated."
                    }
                ],
                "note": "In the model, add <code>'status' => PostStatus::class</code> in casts. You will get an enum, and when saving you can pass the instance or its value."
            },
            {
                "kind": "table",
                "title": "Casts worth knowing",
                "head": [
                    "Cast",
                    "Effect",
                    "Note"
                ],
                "rows": [
                    [
                        "<code>datetime</code>",
                        "Carbon object",
                        "Time zone from application configuration."
                    ],
                    [
                        "<code>immutable_datetime</code>",
                        "CarbonImmutable",
                        "More secure when sharing objects."
                    ],
                    [
                        "<code>array</code> / <code>json</code>",
                        "PHP array",
                        "The database must have a JSON or text column."
                    ],
                    [
                        "<code>collection</code>",
                        "Laravel Collection",
                        "Convenient for mapping."
                    ],
                    [
                        "<code>boolean</code>",
                        "bool",
                        "Note the <code>\"0\"</code> and <code>\"false\"</code> values."
                    ],
                    [
                        "<code>decimal:2</code>",
                        "String with two places",
                        "Use integers or decimal for money, not float."
                    ],
                    [
                        "<code>encrypted</code>",
                        "Decrypted value",
                        "Requires <code>APP_KEY</code>. You can't filter in SQL."
                    ],
                    [
                        "<code>hashed</code>",
                        "Hash on save",
                        "Don't compare manually — use <code>Hash::check</code>."
                    ],
                    [
                        "enum",
                        "Enuma instance",
                        "An unknown value will throw an error."
                    ],
                    [
                        "<code>AsCollection</code>",
                        "Collection",
                        "For arrays and JSON."
                    ]
                ],
                "note": "Do not use <code>float</code> for money. Rounding and binary representation can be a waste of money. Integer in the smallest unit or decimal are safer choices."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "Accessor is not the place for queries",
                "html": "<p>Accessor fires whenever an attribute is read. If it contains a database query, a list of 100 records may generate 100 additional queries — exactly the N+1 we wanted to avoid. The accessor should be a pure transformation of the data already present in the model. Count aggregations in the query and pass them via <code>withCount</code> or <code>withSum</code>.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Cast declares the data type throughout the model.",
                    "Accessor formats read, mutator normalizes write.",
                    "<code>$hidden</code> and <code>$appends</code> control JSON.",
                    "Don't query accessors."
                ]
            }
        ]
    },
    {
        "id": "m05-l5",
        "module": "m05",
        "title": "Scopes, collections and query builder",
        "summary": "When should a query be a method and when should it be raw SQL?",
        "lead": "Eloquent is not the only tool. Sometimes you need a query builder, sometimes a collection, and sometimes a local scope. The choice affects readability and performance.",
        "level": "core",
        "minutes": 14,
        "objectives": [
            "Build local scopes and use them in queries",
            "Recognize when global scope is a bad idea",
            "Process results with collections without N+1",
            "Choose consciously between Eloquent, query builder and SQL"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Scope is a named condition",
                "html": "<p>A local scope is a model method that adds a condition to the query. Instead of repeating <code>where('status', 'published')</code> in your controllers, you create <code>scopePublished()</code> and call <code>Post::published()</code>. Scope can take parameters, so it is suitable for filters, e.g. <code>scopeOfType($query, $type)</code>.</p><p><strong>Global scope </strong> works on any model query. It's powerful and risky: it's easy to forget that a query misses it, or to hide data where it should be visible. Use global scopes for truly global things, like the tenant filter, and always document how to disable them (<code>withoutGlobalScope</code>).</p><p><strong>Query builder </strong> (<code>DB::table()</code>) does not create models. It is faster and simpler for aggregation, reporting and batch operations. Choose Eloquent when you need relationships, casts, model events and readable domain code. There is no point in creating models just to calculate the total in the report.</p>"
            },
            {
                "kind": "code",
                "title": "Scopes in the model",
                "file": "app/Models/Post.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Models;\n\nuse Illuminate\\Database\\Eloquent\\Builder;\nuse Illuminate\\Database\\Eloquent\\Model;\n\nclass Post extends Model\n{\n    public function scopePublished(Builder $query): Builder\n    {\n        return $query->where('status', 'published')\n            ->whereNotNull('published_at')\n            ->where('published_at', '<=', now());\n    }\n\n    public function scopeOfType(Builder $query, string $type): Builder\n    {\n        return $query->where('type', $type);\n    }\n\n    public function scopeRecent(Builder $query, int $days = 30): Builder\n    {\n        return $query->where('created_at', '>=', now()->subDays($days));\n    }\n}",
                "notes": [
                    {
                        "label": "scopePublished",
                        "text": "A method name with the prefix <code>scope</code> allows you to call <code>Post::published()</code>. Scope returns a builder, so it can be combined with other conditions."
                    },
                    {
                        "label": "Builder $query",
                        "text": "Builder typing helps the IDE and protects against mistakes. You pass scope parameters after <code>$query</code>."
                    },
                    {
                        "label": "Condition chain",
                        "text": "Scope can contain several conditions. Thanks to this, the rule \"what does published mean\" lives in one place."
                    },
                    {
                        "label": "scopeRecent($days)",
                        "text": "The default value parameter allows you to use <code>Post::recent()</code> or <code>Post::recent(7)</code>."
                    }
                ],
                "note": "Scope should not hide complex business logic or execute queries. It's a SQL condition, not a service."
            },
            {
                "kind": "code",
                "title": "Eloquent, query builder and collections",
                "file": "app/Http/Controllers/StatsController.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Http\\Controllers;\n\nuse App\\Models\\Post;\nuse Illuminate\\Support\\Facades\\DB;\n\nclass StatsController extends Controller\n{\n    public function index()\n    {\n        $published = Post::published()\n            ->ofType('article')\n            ->withCount('comments')\n            ->latest('published_at')\n            ->get();\n\n        $byMonth = DB::table('posts')\n            ->selectRaw('DATE_FORMAT(published_at, \"%Y-%m\") as month, COUNT(*) as total')\n            ->where('status', 'published')\n            ->groupBy('month')\n            ->orderBy('month')\n            ->get();\n\n        $titles = $published->pluck('title')->map(fn ($title) => str($title)->limit(60));\n\n        return view('stats.index', compact('published', 'byMonth', 'titles'));\n    }\n}",
                "notes": [
                    {
                        "label": "Post::published()",
                        "text": "Scope adds conditions to the query. Linking with <code>withCount</code> and <code>latest</code> works because scope returns a builder."
                    },
                    {
                        "label": "DB::table('posts')",
                        "text": "Query builder does not create models. Suitable for aggregation where you don't need relationships or casts."
                    },
                    {
                        "label": "selectRaw",
                        "text": "Raw SQL snippet. Safe because it does not contain user data. If it includes, use bindings, not gluing strings."
                    },
                    {
                        "label": "groupBy('month')",
                        "text": "Groups by column alias. In some databases, the alias in GROUP BY may not work — then repeat the expression."
                    },
                    {
                        "label": "pluck()->map()",
                        "text": "Collection for in-memory transformation. It does not perform additional queries because the data is already downloaded."
                    }
                ],
                "note": "If an aggregation query is getting too complex, consider an SQL view, a dedicated reporting model, or an external analytical store. Not every report has to be an Eloquent."
            },
            {
                "kind": "table",
                "title": "When to choose what",
                "head": [
                    "Situation",
                    "Tool",
                    "Why"
                ],
                "rows": [
                    [
                        "CRUD with relationships",
                        "Eloquent",
                        "Casts, relationships, events, readability."
                    ],
                    [
                        "Aggregation and reporting",
                        "Query builder",
                        "Less overhead, simpler <code>selectRaw</code>."
                    ],
                    [
                        "Batch operation",
                        "Query builder",
                        "One query instead of thousands of models."
                    ],
                    [
                        "In-memory processing",
                        "Collections",
                        "Mapping, filtering, grouping of already downloaded data."
                    ],
                    [
                        "Very complex SQL",
                        "DB::select + bindings",
                        "When the builder makes things difficult and the query plan is crucial."
                    ],
                    [
                        "Multiple rule",
                        "Scope",
                        "One condition definition."
                    ],
                    [
                        "Whole model filter",
                        "Global scope",
                        "Careful; applies to every inquiry."
                    ]
                ],
                "note": "Measure performance, don't guess. <code>toSql()</code>, <code>DB::listen()</code> and the query plan will tell you more than intuition."
            },
            {
                "kind": "callout",
                "tone": "tip",
                "title": "Collections do not replace SQL",
                "html": "<p>Don't download 100,000 records and then filter them in the collection. Collections are great for data you already have in memory, but the filtering and aggregation should happen in the database. <code>Post::all()->where('status', 'published')</code> is a hidden fetch of the entire table. Use <code>Post::where('status', 'published')->get()</code>.</p>"
            },
            {
                "kind": "checklist",
                "title": "Before you continue",
                "items": [
                    "I can name a scope and connect it to other conditions.",
                    "I know global scope applies to every query and can be risky.",
                    "I distinguish between Eloquent, query builder and collections.",
                    "I don't filter in memory data that should be filtered in SQL."
                ]
            }
        ]
    }
]);
