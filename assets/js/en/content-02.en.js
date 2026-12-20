/* LaravelQuest — moduł 02 (EN) */
window.LQ_EN = window.LQ_EN || {};
window.LQ_EN.lessons = window.LQ_EN.lessons || [];
window.LQ_EN.lessons.push.apply(window.LQ_EN.lessons, [
    {
        "id": "m02-l1",
        "module": "m02",
        "title": "Routing from scratch",
        "summary": "HTTP methods, parameters, route names, and matching order.",
        "lead": "Routing is the public contract of an application. Addresses, methods and route names are seen by the client, logs, tests and cache. By designing them carelessly, you create a problem that will remain for years.",
        "level": "start",
        "minutes": 13,
        "objectives": [
            "Register a route for the appropriate HTTP method",
            "Distinguish the closure route from the controller route",
            "Name routes and generate addresses with <code>route()</code>",
            "Predict which route will be matched first"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "A route is a declaration, not a function",
                "html": "<p>In Laravel, a route combines the <strong>HTTP + URI </strong> method with the code to handle the request. The definitions go to <code>routes/web.php</code> (application with session and CSRF) or <code>routes/api.php</code> (stateless API, after <code>install:api</code>). The files are loaded when the application starts, so each new route requires reloading the process or clearing the route cache.</p><p>The simplest route can return a string or a view. In a real application it should point to the controller, because closure in the route file is difficult to test and cannot be properly cached in <code>route:cache</code>. Closures are good for prototype and small tools, not for business logic.</p><p><strong>Order matters. </strong> Laravel matches routes in the order of registration. If <code>/posts/{post}</code> comes before <code>/posts/create</code>, <code>/posts/create</code> will be treated as a post with the ID \"create\". Place static routes before dynamic routes.</p>"
            },
            {
                "kind": "code",
                "title": "Basic routes in practice",
                "file": "routes/web.php",
                "lang": "php",
                "code": "<?php\n\nuse App\\Http\\Controllers\\PostController;\nuse Illuminate\\Support\\Facades\\Route;\n\nRoute::get('/posts', [PostController::class, 'index'])->name('posts.index');\n\nRoute::get('/posts/create', [PostController::class, 'create'])->name('posts.create');\n\nRoute::get('/posts/{post}', [PostController::class, 'show'])\n    ->whereNumber('post')\n    ->name('posts.show');\n\nRoute::post('/posts', [PostController::class, 'store'])->name('posts.store');\n\nRoute::match(['put', 'patch'], '/posts/{post}', [PostController::class, 'update'])\n    ->name('posts.update');\n\nRoute::delete('/posts/{post}', [PostController::class, 'destroy'])\n    ->name('posts.destroy');",
                "notes": [
                    {
                        "label": "Route::get",
                        "text": "Only responds to GET/HEAD. HEAD is handled automatically and returns only the headers."
                    },
                    {
                        "label": "Tablica [klasa, metoda]",
                        "text": "Indicates a specific controller method. Laravel will resolve the controller from the container, so you can inject dependencies via the constructor."
                    },
                    {
                        "label": "->name()",
                        "text": "Gives the route a unique name. You generate addresses by <code>route('posts.show', $post)</code>, not by manually concatenating strings."
                    },
                    {
                        "label": "whereNumber",
                        "text": "Limits the parameter to digits. If the segment is not a number, the route does not match and usually ends in 404."
                    },
                    {
                        "label": "match([...])",
                        "text": "Records one route for multiple methods. <code>PUT</code> and <code>PATCH</code> are often handled with the same controller method."
                    }
                ],
                "note": "The <code>/posts/create</code> route must be registered before <code>/posts/{post}</code>. Otherwise, the dynamic parameter will capture the \"create\" literal."
            },
            {
                "kind": "table",
                "title": "HTTP methods and their meaning",
                "head": [
                    "Method",
                    "Meaning",
                    "Safe?",
                    "Idempotent?"
                ],
                "rows": [
                    [
                        "<code>GET</code>",
                        "Gets a resource or view. Does not change state.",
                        "Yes",
                        "Yes"
                    ],
                    [
                        "<code>POST</code>",
                        "Creates a resource or starts an operation. Often from a form.",
                        "No",
                        "No"
                    ],
                    [
                        "<code>PUT</code>",
                        "Replaces the entire resource with a new representation.",
                        "No",
                        "Yes"
                    ],
                    [
                        "<code>PATCH</code>",
                        "Partially updates the resource.",
                        "No",
                        "Usually yes"
                    ],
                    [
                        "<code>DELETE</code>",
                        "Deletes a resource.",
                        "No",
                        "Yes"
                    ],
                    [
                        "<code>HEAD</code>",
                        "Like GET, but without the body. Checks for headlines and existence.",
                        "Yes",
                        "Yes"
                    ],
                    [
                        "<code>OPTIONS</code>",
                        "Asks about available CORS methods and policies.",
                        "Yes",
                        "Yes"
                    ]
                ],
                "note": "The HTML form only supports GET and POST. For PUT/PATCH/DELETE use <code>@method</code> in Blade and route <code>Route::match</code> or <code>Route::resource</code>."
            },
            {
                "kind": "prose",
                "title": "Route names as internal APIs",
                "html": "<p>The route name is a stable identifier within the application. Thanks to it, you can change the URL without changing dozens of calls to views and controllers. <code>route('posts.show', ['post' => $post])</code> will also generate the correct address if you add a language prefix or API version.</p><p>The names should be consistent: <code>posts.index</code>, <code>posts.show</code>, <code>posts.store</code>. The resource controller generates them automatically. If you create routes manually, stick to the same pattern — your future self will find that half of the project uses <code>post.show</code> and half uses <code>posts.show</code>.</p><p>Use <code>route()</code> to generate addresses in your code; in Blade — <code>{{ route('posts.show', $post) }}</code>. For redirections — <code>redirect()->route()</code>. Manual <code>url('/posts/'.$post->id)</code> works until the URL changes.</p>"
            },
            {
                "kind": "callout",
                "tone": "why",
                "title": "Why route names matter",
                "html": "<p>The URL is part of the public interface, but the route name is part of the internal interface. The first one may change when changing the structure of the website, the second one should remain stable. Route names are also used by <code>route:cache</code>, tests and link generators. Without names, every change to the URL means searching for strings throughout the project.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "The route combines the HTTP method and URI with the handling code.",
                    "Register static routes before dynamic ones.",
                    "Route names are a stable internal application API.",
                    "Closures are convenient, but they are not suitable for business logic or <code>route:cache</code>."
                ]
            }
        ]
    },
    {
        "id": "m02-l2",
        "module": "m02",
        "title": "Parameters and route model binding",
        "summary": "From {id} to the finished model — with limits and scope.",
        "lead": "Route model binding removes manual <code>findOrFail</code> but does not remove liability. You need to know what it searches for, when it will return a 404, and how to prevent the user from reaching someone else's resource.",
        "level": "start",
        "minutes": 14,
        "objectives": [
            "Define required and optional parameters and their limitations",
            "Use implicit and explicit binding",
            "Use your own key and scoped binding",
            "Recognize IDOR risk in nested resources"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Parameters are route inputs",
                "html": "<p>The segment in braces, e.g. <code>{post}</code>, is a parameter. Laravel passes it to the controller in the order it occurs. You mark the optional parameter with a question mark (<code>{page?}</code>) and give it a default value in the method signature. Constraints (<code>where</code>, <code>whereNumber</code>, <code>whereUuid</code>) ensure that the route does not match an invalid format — this is better than validating only in the controller, because it immediately gives a 404 or 405.</p><p>Without binding, the controller would have to execute <code>Post::findOrFail($id)</code>. This is repetitive code and an easy place for mistakes. Binding does this automatically: if <code>Post $post</code> is in the signature and <code>{post}</code> is in the route, Laravel will download the model by the primary key. Missing record means 404 before the controller starts.</p><p>By default, binding looks for <code>id</code>. You can point to another column via <code>getRouteKeyName()</code> (e.g. <code>slug</code>) or define explicit binding in the provider. Remember: binding retrieves the record by key, it does not check the owner. You still need to add authorization — via policy, scope or <code>scopeBindings()</code>.</p>"
            },
            {
                "kind": "code",
                "title": "Parameters, constraints and binding",
                "file": "routes/web.php",
                "lang": "php",
                "code": "<?php\n\nuse App\\Http\\Controllers\\PostController;\nuse App\\Models\\Post;\nuse Illuminate\\Support\\Facades\\Route;\n\nRoute::get('/archive/{year}/{month?}', function (int $year, ?int $month = null) {\n    return \"Archive: {$year}-\" . ($month ?? 'all');\n})->whereNumber('year')->whereNumber('month')->name('archive');\n\nRoute::get('/posts/{post:slug}', [PostController::class, 'show'])\n    ->name('posts.show');\n\nRoute::get('/users/{user}/posts/{post}', [PostController::class, 'showForUser'])\n    ->scopeBindings()\n    ->name('users.posts.show');",
                "notes": [
                    {
                        "label": "{year}/{month?}",
                        "text": "The first parameter is required, the second is optional. The default value must be in the function signature, otherwise a call without a month will result in an error."
                    },
                    {
                        "label": "whereNumber",
                        "text": "Discards non-numeric segments. <code>whereAlpha</code>, <code>whereAlphaNumeric</code>, <code>whereIn</code> and <code>whereUuid</code> work analogously."
                    },
                    {
                        "label": "{post:slug}",
                        "text": "Shortcut to explicit binding after the <code>slug</code> column. Laravel will query this column, not <code>id</code>."
                    },
                    {
                        "label": "scopeBindings()",
                        "text": "Enables scoped binding: <code>{post}</code> will only be downloaded in the user context from the route. This protects against IDOR on nested resources."
                    },
                    {
                        "label": "Post $post",
                        "text": "In the controller you get a ready-made model, not a string. If the record does not exist — the framework returns a 404 before entering the method."
                    }
                ],
                "note": "<code>{post:slug}</code> requires a unique index on the <code>slug</code> column. Without it, the query will scan the table and duplicates will produce unpredictable results."
            },
            {
                "kind": "table",
                "title": "Binding variants",
                "head": [
                    "Variant",
                    "What it looks like",
                    "When to use"
                ],
                "rows": [
                    [
                        "Implicit after ID",
                        "<code>Route::get('/posts/{post}', ...)</code> + <code>Post $post</code>",
                        "Default when ID is a public ID."
                    ],
                    [
                        "Implicit by column",
                        "<code>{post:slug}</code> + <code>Post $post</code>",
                        "Friendly addresses. Requires a unique index."
                    ],
                    [
                        "Custom key",
                        "<code>getRouteKeyName(): string { return 'slug'; }</code>",
                        "When the entire model is to be identified by its servant."
                    ],
                    [
                        "Explicit",
                        "<code>Route::bind('post', fn ($value) => ...)</code>",
                        "When you need your own search logic, e.g. with cache or tenant."
                    ],
                    [
                        "Scoped",
                        "<code>->scopeBindings()</code> or <code>{user}/posts/{post}</code>",
                        "Whenever the resource belongs to a parent resource."
                    ],
                    [
                        "Soft deletes",
                        "<code>->withTrashed()</code> on the route",
                        "When you want to show a deleted record, e.g. in the admin panel."
                    ]
                ],
                "note": "Scoped binding requires that the relationship between models exists and has a valid name. Laravel will match <code>{post}</code> to the <code>posts()</code> relationship on the <code>User</code> model."
            },
            {
                "kind": "code",
                "title": "Scope in the model and its own key",
                "file": "app/Models/Post.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Models;\n\nuse Illuminate\\Database\\Eloquent\\Model;\n\nclass Post extends Model\n{\n    public function getRouteKeyName(): string\n    {\n        return 'slug';\n    }\n\n    public function comments()\n    {\n        return $this->hasMany(Comment::class);\n    }\n}",
                "notes": [
                    {
                        "label": "getRouteKeyName",
                        "text": "Tells the framework that the <code>{post}</code> route should be searched for <code>slug</code>. Works globally for this model."
                    },
                    {
                        "label": "comments()",
                        "text": "Relationship needed if the route uses <code>/posts/{post}/comments/{comment}</code> and <code>scopeBindings()</code>. Binding will check if the comment belongs to the post."
                    },
                    {
                        "label": "Not authorized",
                        "text": "Even scoped binding does not replace policy. Scope limits the scope of the search, the policy decides whether the user can perform the operation."
                    }
                ],
                "note": "If you use a servant, remember to change the servant when editing the title. Old links will no longer work — schedule redirects or slug history."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "Binding is not authorization",
                "html": "<p>The <code>/users/{user}/posts/{post}</code> route with <code>scopeBindings()</code> protects against downloading another user's post, but does not protect against editing if the controller does not check permissions. IDOR (Insecure Direct Object Reference) is created when you just need to change the ID in the URL. Always link binding to policy: <code>$this->authorize('update', $post)</code>.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Optional parameters require a default value in the signature.",
                    "Parameter constraints operate before the controller.",
                    "Servant binding requires a unique index.",
                    "Always scope and authorize nested resources."
                ]
            }
        ]
    },
    {
        "id": "m02-l3",
        "module": "m02",
        "title": "Groups, prefixes and middleware",
        "summary": "How not to repeat the same rules on every route.",
        "lead": "Route groups are like folders in a file system: they organize addresses and common rules. But middleware in a group is not a declaration of intent — it is a real gateway that can stop a request.",
        "level": "core",
        "minutes": 12,
        "objectives": [
            "Group routes by prefix, name and middleware",
            "Nest groups and understand attribute combining",
            "Register middleware aliases in <code>bootstrap/app.php</code>",
            "Avoid common sequencing errors and dual middleware"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Group attributes are cumulative",
                "html": "<p>The group allows you to set a common URL prefix, route name prefix, middleware, controller namespace or domain. Attributes of nested groups merge: prefixes stick together, names get added to subsequent segments, and middleware adds up. This is convenient, but requires discipline — nesting too deeply makes it difficult to predict the final address.</p><p>The middleware in the group runs for each route in the group. The order matters: <code>auth</code> before <code>verified</code>, <code>throttle</code> before an expensive operation, own middleware after determining the user. If the same middleware appears in a group and on a route, Laravel will usually run it once, but don't rely on this as an optimization mechanism.</p><p>In Laravel 11/12, you register middleware aliases in <code>bootstrap/app.php</code> via <code>$middleware->alias([...])</code>. In older versions this was done in <code>app/Http/Kernel.php</code>. An alias is a short name, but it still indicates a specific class — the readability of the route does not prevent you from knowing what that class does.</p>"
            },
            {
                "kind": "code",
                "title": "Administration panel in one group",
                "file": "routes/web.php",
                "lang": "php",
                "code": "<?php\n\nuse App\\Http\\Controllers\\Admin\\DashboardController;\nuse App\\Http\\Controllers\\Admin\\UserController;\nuse Illuminate\\Support\\Facades\\Route;\n\nRoute::middleware(['auth', 'verified'])\n    ->prefix('admin')\n    ->name('admin.')\n    ->group(function () {\n        Route::get('/', DashboardController::class)->name('dashboard');\n\n        Route::middleware('can:manage-users')\n            ->prefix('users')\n            ->name('users.')\n            ->group(function () {\n                Route::get('/', [UserController::class, 'index'])->name('index');\n                Route::patch('/{user}/role', [UserController::class, 'updateRole'])->name('role');\n            });\n    });",
                "notes": [
                    {
                        "label": "middleware([...])",
                        "text": "Both rules must pass before the request reaches the controller. <code>auth</code> checks login, <code>verified</code> — e-mail confirmation."
                    },
                    {
                        "label": "prefix('admin')",
                        "text": "Adds <code>/admin</code> to each address in the group. It doesn't rename routes — that's what <code>name()</code> is for."
                    },
                    {
                        "label": "name('admin.')",
                        "text": "Adds a prefix to names. The internal route <code>users.index</code> becomes <code>admin.users.index</code>."
                    },
                    {
                        "label": "can:manage-users",
                        "text": "The authorization middleware triggers the gate or policy. No permissions means a 403, not a 404 — the user knows the resource exists but has no access."
                    },
                    {
                        "label": "Nested group",
                        "text": "Inherits <code>auth</code> and <code>verified</code>, and adds its own prefix and name. The final address is <code>/admin/users/{user}/role</code>."
                    }
                ],
                "note": "Do not include public routes in the <code>admin</code> group \"just in case\". Middleware <code>auth</code> will redirect the visitor to the login instead of showing the page."
            },
            {
                "kind": "code",
                "title": "Alias middleware in the new framework",
                "file": "bootstrap/app.php",
                "lang": "php",
                "code": "->withMiddleware(function (Middleware $middleware) {\n    $middleware->alias([\n        'subscribed' => \\App\\Http\\Middleware\\EnsureSubscribed::class,\n        'admin' => \\App\\Http\\Middleware\\EnsureUserIsAdmin::class,\n    ]);\n\n    $middleware->web(append: [\n        \\App\\Http\\Middleware\\SetLocale::class,\n    ]);\n})",
                "notes": [
                    {
                        "label": "alias",
                        "text": "Records the name used in routes. Without this, you would have to provide the full class name in each <code>middleware()</code>."
                    },
                    {
                        "label": "web(append: ...)",
                        "text": "Adds middleware to the entire <code>web</code> group, i.e. to sessions, cookies and CSRF. Good place to set the language."
                    },
                    {
                        "label": "Order",
                        "text": "The added middleware works after the default ones. If it needs to determine the user before <code>auth</code>, use <code>prepend</code> or <code>priority</code>."
                    }
                ],
                "note": "Alias does not create new logic. It's just a name. The real behavior is still in the <code>handle()</code> method of the middleware class."
            },
            {
                "kind": "table",
                "title": "Grouping methods",
                "head": [
                    "Method",
                    "Effect",
                    "Example"
                ],
                "rows": [
                    [
                        "<code>prefix()</code>",
                        "URL prefix",
                        "<code>/api/v1/posts</code>"
                    ],
                    [
                        "<code>name()</code>",
                        "Route name prefix",
                        "<code>admin.users.index</code>"
                    ],
                    [
                        "<code>middleware()</code>",
                        "Adds middleware to all routes",
                        "<code>auth</code>, <code>throttle:60,1</code>"
                    ],
                    [
                        "<code>controller()</code>",
                        "Common controller class for the group",
                        "<code>Route::controller(PostController::class)</code>"
                    ],
                    [
                        "<code>domain()</code>",
                        "Restricts to domain",
                        "<code>{account}.example.com</code>"
                    ],
                    [
                        "<code>where()</code>",
                        "Common parameter constraints",
                        "<code>whereNumber('id')</code>"
                    ]
                ],
                "note": "Grouping does not change the order of route registration. The rule still applies: static over dynamic."
            },
            {
                "kind": "callout",
                "tone": "tip",
                "title": "Names group themselves",
                "html": "<p>Use consistent name prefixes: <code>admin.</code>, <code>api.v1.</code>, <code>account.</code>. Thanks to this, you can immediately see the context in <code>route('admin.users.index')</code>, and you can filter routes by name in tests. It's a little thing that saves time on a large project.</p>"
            },
            {
                "kind": "checklist",
                "title": "Before you continue",
                "items": [
                    "I know that URL prefix and name prefix are two different things.",
                    "I can register a middleware alias in <code>bootstrap/app.php</code>.",
                    "I understand that a nested group inherits its parent's middleware.",
                    "I check the final routes with <code>route:list</code> instead of guessing."
                ]
            }
        ]
    },
    {
        "id": "m02-l4",
        "module": "m02",
        "title": "Resource, API and fallback route",
        "summary": "Standard seven actions, versioning and controlled 404s.",
        "lead": "Resource controller is a CRUD convention in one line. But \"resource\" doesn't mean \"no decision\": you still design parameter names, nestings, and error behavior.",
        "level": "core",
        "minutes": 13,
        "objectives": [
            "Generate and limit resource routes",
            "Distinguish <code>resource</code> from <code>apiResource</code>",
            "Design nested resources without traps",
            "Add controlled fallback and understand route cache limitations"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Seven actions, one pattern",
                "html": "<p><code>Route::resource('posts', PostController::class)</code> records seven routes: list, create form, save, preview, edit form, update and delete. Action names are standard, so a new programmer immediately knows where to look for the code. <code>apiResource</code> omits <code>create</code> and <code>edit</code> because the API does not serve HTML forms.</p><p>Limit resources to the needs: <code>only(['index', 'show'])</code> for a public directory, <code>except(['destroy'])</code> for resources that cannot be deleted. Don't leave generated routes you don't use — that's extra attack surface and noise in <code>route:list</code>.</p><p>Nested resources (<code>/posts/{post}/comments</code>) require scoped binding. Otherwise, you can edit another post's comment by changing the URL segment. Use <code>->scoped()</code> or <code>->scopeBindings()</code> and name parameters uniquely, e.g. <code>{post}/comments/{comment}</code>.</p>"
            },
            {
                "kind": "code",
                "title": "Public, administrative and nested resources",
                "file": "routes/web.php",
                "lang": "php",
                "code": "<?php\n\nuse App\\Http\\Controllers\\CommentController;\nuse App\\Http\\Controllers\\PostController;\nuse Illuminate\\Support\\Facades\\Route;\n\nRoute::resource('posts', PostController::class)\n    ->only(['index', 'show']);\n\nRoute::middleware('auth')->group(function () {\n    Route::resource('posts', PostController::class)\n        ->except(['index', 'show'])\n        ->scoped();\n\n    Route::resource('posts.comments', CommentController::class)\n        ->shallow()\n        ->scoped();\n});\n\nRoute::fallback(function () {\n    return response()->view('errors.404', [], 404);\n});",
                "notes": [
                    {
                        "label": "only([...])",
                        "text": "Logs only public reads. The rest of the shares are protected and registered in the second group."
                    },
                    {
                        "label": "except([...])",
                        "text": "Skips publicly handled actions to avoid creating duplicates. Laravel will match the first matching route, but duplicates make it difficult to maintain."
                    },
                    {
                        "label": "scoped()",
                        "text": "Enables scoped binding for nested resources. <code>{comment}</code> must belong to <code>{post}</code>."
                    },
                    {
                        "label": "shallow()",
                        "text": "Edit and delete comment routes do not require a post segment, but create and list routes are still nested."
                    },
                    {
                        "label": "fallback",
                        "text": "Catches requests that do not match any route. Returns a controlled 404 instead of the default page."
                    }
                ],
                "note": "The order matters: public resource before the <code>auth</code> group allows the guest to read posts but not edit them. Dual registration of the same URI with different methods is valid."
            },
            {
                "kind": "table",
                "title": "Routes generated by resource",
                "head": [
                    "Method",
                    "URI",
                    "Action",
                    "Name"
                ],
                "rows": [
                    [
                        "GET",
                        "<code>/posts</code>",
                        "<code>index</code>",
                        "<code>posts.index</code>"
                    ],
                    [
                        "GET",
                        "<code>/posts/create</code>",
                        "<code>create</code>",
                        "<code>posts.create</code>"
                    ],
                    [
                        "POST",
                        "<code>/posts</code>",
                        "<code>store</code>",
                        "<code>posts.store</code>"
                    ],
                    [
                        "GET",
                        "<code>/posts/{post}</code>",
                        "<code>show</code>",
                        "<code>posts.show</code>"
                    ],
                    [
                        "GET",
                        "<code>/posts/{post}/edit</code>",
                        "<code>edit</code>",
                        "<code>posts.edit</code>"
                    ],
                    [
                        "PUT/PATCH",
                        "<code>/posts/{post}</code>",
                        "<code>update</code>",
                        "<code>posts.update</code>"
                    ],
                    [
                        "DELETE",
                        "<code>/posts/{post}</code>",
                        "<code>destroy</code>",
                        "<code>posts.destroy</code>"
                    ]
                ],
                "note": "<code>apiResource</code> does not contain <code>create</code> and <code>edit</code>. Parameter names can be renamed with <code>parameters(['posts' => 'article'])</code>, but only do this if it really improves readability."
            },
            {
                "kind": "terminal",
                "title": "Check the contract before writing a client",
                "entries": [
                    {
                        "cmd": "php artisan route:list --name=posts --columns=method,uri,name,action,middleware",
                        "out": "GET|HEAD  posts ................ posts.index › PostController@index\nGET|HEAD  posts/{post} ......... posts.show › PostController@show\nPOST      posts ................ posts.store › PostController@store\nPUT|PATCH posts/{post} ......... posts.update › PostController@update\nDELETE    posts/{post} ......... posts.destroy › PostController@destroy"
                    },
                    {
                        "cmd": "php artisan route:list --path=api",
                        "out": "GET|HEAD  api/v1/posts ......... api.v1.posts.index › Api\\PostController@index\nGET|HEAD  api/v1/posts/{post} .. api.v1.posts.show › Api\\PostController@show"
                    }
                ],
                "note": "The <code>--name</code>, <code>--path</code>, <code>--method</code> and <code>--middleware</code> filters work together. This is the fastest way to check whether a route exists and what its order is."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "The route cache does not like closures",
                "html": "<p><code>php artisan route:cache</code> serializes routes for faster matching. Closures are not serializable in the way this mechanism relies on — in practice <code>route:cache</code> will throw an error or skip such routes. Use controllers in production. It's also a better entry point for testing and authorization.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Resource is CRUD standard, but only log the actions you need.",
                    "API resource does not generate forms.",
                    "Nested resources require scoped binding.",
                    "Fallback gives a controlled 404, not the framework default page."
                ]
            }
        ]
    }
]);
