/* LaravelQuest — moduł 03 (EN) */
window.LQ_EN = window.LQ_EN || {};
window.LQ_EN.lessons = window.LQ_EN.lessons || [];
window.LQ_EN.lessons.push.apply(window.LQ_EN.lessons, [
    {
        "id": "m03-l1",
        "module": "m03",
        "title": "Controllers and limits of responsibility",
        "summary": "Thin controller: coordination instead of business logic.",
        "lead": "The controller is the point of contact between HTTP and the application. It is supposed to read the intent of the request, launch the appropriate operation and return the response. Everything else should go somewhere else.",
        "level": "core",
        "minutes": 12,
        "objectives": [
            "Create a controller and inject dependencies",
            "Distinguish a resource controller from a single action controller",
            "Recognize logic that does not belong to the controller",
            "Return views, JSON, and redirects in a predictable manner"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Coordinator, not omnibus",
                "html": "<p>The controller receives the request, invokes the model, service, or action, and then selects a response. It should not include payment details, PDF generation, or a multi-step business process. The more logic in the controller, the more difficult it is to test without HTTP and the more often it duplicates itself between endpoints.</p><p>A good breakdown: <strong>FormRequest </strong> validates the input, <strong>policy </strong> decides on permissions, <strong>action or service </strong> performs the operation, <strong>model </strong> is responsible for data and relations, and the <strong>controller </strong> combines it into an HTTP response. This is not a hard and fast recipe, but a starting point that works in most CRUD applications.</p><p>The controller can be invokable — just have the <code>__invoke()</code> method. This is a good choice when the endpoint does one thing, e.g. publish a post or download a report. Resource controller makes sense for full CRUD. Don't mix both patterns in one class for no reason.</p>"
            },
            {
                "kind": "code",
                "title": "A controller that only coordinates",
                "file": "app/Http/Controllers/PostController.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Http\\Controllers;\n\nuse App\\Actions\\PublishPost;\nuse App\\Http\\Requests\\StorePostRequest;\nuse App\\Http\\Requests\\UpdatePostRequest;\nuse App\\Models\\Post;\nuse Illuminate\\Http\\RedirectResponse;\nuse Illuminate\\View\\View;\n\nclass PostController extends Controller\n{\n    public function index(): View\n    {\n        $posts = Post::query()\n            ->with('author')\n            ->latest()\n            ->paginate(15);\n\n        return view('posts.index', compact('posts'));\n    }\n\n    public function store(StorePostRequest $request, PublishPost $publishPost): RedirectResponse\n    {\n        $post = $request->user()->posts()->create($request->validated());\n\n        $publishPost->handle($post);\n\n        return redirect()\n            ->route('posts.show', $post)\n            ->with('status', 'Post published.');\n    }\n\n    public function show(Post $post): View\n    {\n        $post->load(['author', 'comments.user']);\n\n        return view('posts.show', compact('post'));\n    }\n}",
                "notes": [
                    {
                        "label": "index()",
                        "text": "Fetches data with eager loading and pagination, then returns a view. No business logic — just query and presentation."
                    },
                    {
                        "label": "StorePostRequest",
                        "text": "Input validation and authorization are already done before the method runs. The controller only gets <code>validated()</code>."
                    },
                    {
                        "label": "PublishPost",
                        "text": "Business action injected by a constructor or method parameter. The container will solve it automatically."
                    },
                    {
                        "label": "request->user()",
                        "text": "The author comes from the session, not the form field. Do not trust <code>user_id</code> sent by the client."
                    },
                    {
                        "label": "redirect()->route()",
                        "text": "After saving, you return to the view with the route name, not a manually pasted URL. The message goes to the session."
                    }
                ],
                "note": "The <code>show()</code> method does not need to check whether the post exists — route model binding will return a 404. It should still check permissions if the post can be private."
            },
            {
                "kind": "table",
                "title": "What stays in the controller",
                "head": [
                    "You should",
                    "You shouldn't"
                ],
                "rows": [
                    [
                        "Receiving validated input",
                        "Parse and validate raw request anywhere"
                    ],
                    [
                        "Select view, JSON or redirect",
                        "Building large HTML structures in PHP"
                    ],
                    [
                        "Calling an action, service, model",
                        "Multi-stage business processes and integrations"
                    ],
                    [
                        "Action-level authorization",
                        "Manually check the role in each condition"
                    ],
                    [
                        "Flash message setting",
                        "Generate PDF, invoices and emails synchronously"
                    ],
                    [
                        "Pagination and simple queries",
                        "Complex reports and raw SQL for no reason"
                    ]
                ],
                "note": "The limit is not mathematical. If the method is 15 lines long and reads like a script, it's probably fine. If it has 150 lines and many levels of <code>if</code> — it needs to be broken down."
            },
            {
                "kind": "callout",
                "tone": "why",
                "title": "Why a thin controller makes testing easier",
                "html": "<p>You test the logic in the controller via an HTTP request: you need to prepare a route, session, CSRF, database and headers. You test the logic in the action directly: you create an object, call a method, check the effect. The more logic outside the controller, the faster and more precise the tests. It's not theory — it's the difference between a 5 ms test and a 500 ms test.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "The controller coordinates, but does not implement, the entire process.",
                    "FormRequest takes care of validation, policy takes care of permissions.",
                    "Invokable controller is good for single action.",
                    "Take the author and owner of the resource from the session, not from the input data."
                ]
            }
        ]
    },
    {
        "id": "m03-l2",
        "module": "m03",
        "title": "Request: reading input",
        "summary": "Parameters, headers, files and the client trust trap.",
        "lead": "The Request object is not just an array of form fields. This is the entire HTTP context: query string, body, headers, files, session and user. You need to know what to reach for and what not to treat as truth.",
        "level": "core",
        "minutes": 13,
        "objectives": [
            "Read data from query string, body and headers",
            "Cast types and distinguish between no value and null value",
            "Handle files and arrays safely",
            "Know why raw data should not go into the model"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Input comes from many sources",
                "html": "<p>Laravel merges the input into a <code>Illuminate\\Http\\Request</code> object. The <code>input()</code> method accesses the body or query string, <code>query()</code> only the query string, and <code>post()</code> only the body. In most cases you'll use <code>input()</code>, but with APIs and forms it's worth knowing where the value is really coming from.</p><p>It's worth distinguishing <strong>none </strong> from <strong>empty value </strong>. <code>has()</code> checks for the presence of the key, <code>filled()</code> — whether the value is not empty. The <code>newsletter</code> field may not exist (checkbox unchecked) or have the value <code>\"0\"</code>. These are different situations and different decisions.</p><p>Request provides convenient projections: <code>string()</code>, <code>integer()</code>, <code>boolean()</code>, <code>date()</code>, <code>enum()</code>. They do not replace validation, but they organize types. For large data sets, use <code>collect()</code> and collection methods instead of manual loops.</p>"
            },
            {
                "kind": "code",
                "title": "Typical request reading",
                "file": "app/Http/Controllers/NewsletterController.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Http\\Controllers;\n\nuse Illuminate\\Http\\Request;\n\nclass NewsletterController extends Controller\n{\n    public function store(Request $request)\n    {\n        $email = $request->string('email')->trim()->lower()->toString();\n\n        $wantsDigest = $request->boolean('digest');\n        $topics = $request->input('topics', []);\n        $source = $request->query('utm_source', 'direct');\n\n        $request->validate([\n            'email' => ['required', 'email'],\n            'topics' => ['array'],\n            'topics.*' => ['string', 'in:news,offers,events'],\n            'digest' => ['boolean'],\n        ]);\n\n        $request->user()->update([\n            'email' => $email,\n            'digest' => $wantsDigest,\n            'topics' => $topics,\n        ]);\n\n        return back()->with('status', 'Preferences saved.');\n    }\n}",
                "notes": [
                    {
                        "label": "string('email')",
                        "text": "Returns a Stringable object with methods <code>trim()</code>, <code>lower()</code>, <code>toString()</code>. This makes standardization public."
                    },
                    {
                        "label": "boolean('digest')",
                        "text": "Interprets <code>\"1\"</code>, <code>\"true\"</code>, <code>\"on\"</code> as true, and the absence of a value as false. Don't use <code>!!</code> — the string <code>\"0\"</code> can be surprising."
                    },
                    {
                        "label": "input('topics', [])",
                        "text": "Gets an array with the default value. Without <code>topics.*</code> validation, the user could send arbitrary values."
                    },
                    {
                        "label": "query('utm_source')",
                        "text": "Reads only the query string, so you can't overwrite the parameter with a form field."
                    },
                    {
                        "label": "validate([...])",
                        "text": "Checks data before writing. On error, Laravel will redirect back with errors and old values."
                    }
                ],
                "note": "The order matters: first normalize and validate, then save. <code>validated()</code> only returns fields covered by rules, which protects against mass assignment."
            },
            {
                "kind": "table",
                "title": "Request methods that are really useful",
                "head": [
                    "Method",
                    "Returns",
                    "Note"
                ],
                "rows": [
                    [
                        "<code>input('name', $default)</code>",
                        "Value from body or query",
                        "Does not cast type."
                    ],
                    [
                        "<code>string('name')</code>",
                        "Stringable",
                        "Convenient chain cleaning."
                    ],
                    [
                        "<code>integer('qty')</code>",
                        "int",
                        "Casts but does not validate the range."
                    ],
                    [
                        "<code>boolean('active')</code>",
                        "bool",
                        "Supports common form values."
                    ],
                    [
                        "<code>has('key')</code>",
                        "bool",
                        "The key exists even if the value is empty."
                    ],
                    [
                        "<code>filled('key')</code>",
                        "bool",
                        "The value exists and is not empty."
                    ],
                    [
                        "<code>file('photo')</code>",
                        "UploadedFile|null",
                        "Check correctness and size before saving."
                    ],
                    [
                        "<code>header('Accept')</code>",
                        "string|null",
                        "The headers are also data from the client."
                    ],
                    [
                        "<code>user()</code>",
                        "Authenticatable|null",
                        "User from the guard, not from the form field."
                    ],
                    [
                        "<code>collect('items')</code>",
                        "Collection",
                        "Convenient for arrays and transformations."
                    ]
                ],
                "note": "Do not use <code>$request->all()</code> to save a model. This is an invitation to mass assignment. Use <code>validated()</code> or an explicit field list."
            },
            {
                "kind": "code",
                "title": "File and composite array",
                "file": "app/Http/Controllers/AvatarController.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Http\\Controllers;\n\nuse Illuminate\\Http\\Request;\nuse Illuminate\\Support\\Facades\\Storage;\n\nclass AvatarController extends Controller\n{\n    public function update(Request $request)\n    {\n        $validated = $request->validate([\n            'avatar' => ['required', 'image', 'max:2048'],\n            'socials' => ['array'],\n            'socials.*.url' => ['required', 'url'],\n        ]);\n\n        $path = $request->file('avatar')->store('avatars', 'public');\n\n        $request->user()->update([\n            'avatar_path' => $path,\n            'socials' => $validated['socials'] ?? [],\n        ]);\n\n        return back()->with('status', 'Avatar updated.');\n    }\n}",
                "notes": [
                    {
                        "label": "image / max:2048",
                        "text": "<code>image</code> checks the image type and <code>max:2048</code> checks the size in kilobytes. The filename can still be unsafe — don't use it directly."
                    },
                    {
                        "label": "file('avatar')",
                        "text": "Returns <code>UploadedFile</code>. The <code>store()</code> method generates a safe name and saves the file to disk."
                    },
                    {
                        "label": "store('avatars', 'public')",
                        "text": "Saves to <code>storage/app/public/avatars</code>. To make the file publicly available, <code>php artisan storage:link</code> is needed."
                    },
                    {
                        "label": "validated()['socials']",
                        "text": "You only take validated data. If the key does not exist, use the default value."
                    }
                ],
                "note": "Files are a special type of input: they can be huge, infected or have double extensions. Validate type, size and store outside docroot."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "The customer can send anything",
                "html": "<p>Never assume that a hidden form field is hidden from the user. <code>user_id</code>, <code>role</code>, <code>price</code> and <code>status</code> can be changed in DevTools. Anything that affects permissions or money must be fixed on the server side. Request is data, not command.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "input(), query() and post() have different data sources.",
                    "has() does not mean filled().",
                    "Type castings do not replace validation.",
                    "Use validated() for writing, not all()."
                ]
            }
        ]
    },
    {
        "id": "m03-l3",
        "module": "m03",
        "title": "Replies, redirects and session",
        "summary": "HTTP is not just a view: status, headers, flash and PRG.",
        "lead": "The answer is what the customer actually sees. You can return a view, JSON, file, redirect or stream. Each of these formats has different rules and a different place in the request cycle.",
        "level": "core",
        "minutes": 12,
        "objectives": [
            "Return views, JSON and files with the correct status",
            "Use redirections and the Post/Redirect/Get pattern",
            "Pass messages and errors through the session",
            "Match status codes to the situation"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Response is an object, not a string",
                "html": "<p>The controller can return a string, array, view or <code>Response</code> object. Laravel will normalize the result: string becomes an HTML response, array becomes JSON, view becomes an HTML response with headers. However, it is worth being transparent. <code>response()->json($data, 201)</code> communicates intent better than returning an array and relying on convention.</p><p>A typical HTML form should end with a redirect, not a direct render after POST. This is the <strong>Post/Redirect/Get </strong> pattern: saving, redirecting, page refresh leads to GET. Without this, a refresh may repeat the operation and create a duplicate.</p><p>A session is used to transfer short-lived information between requests: success messages, validation errors, and old form values. <code>with()</code> saves data on a single request, <code>flash()</code> does the same, and <code>put()</code> stays for longer. Don't keep entire models or secrets in your session.</p>"
            },
            {
                "kind": "code",
                "title": "Four typical answers",
                "file": "app/Http/Controllers/ReportController.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Http\\Controllers;\n\nuse App\\Models\\Report;\nuse Illuminate\\Http\\Request;\nuse Illuminate\\Support\\Facades\\Storage;\n\nclass ReportController extends Controller\n{\n    public function show(Report $report)\n    {\n        return view('reports.show', compact('report'));\n    }\n\n    public function data(Report $report)\n    {\n        return response()->json([\n            'id' => $report->id,\n            'title' => $report->title,\n            'rows' => $report->rows,\n        ])->header('Cache-Control', 'no-store');\n    }\n\n    public function store(Request $request)\n    {\n        $report = $request->user()->reports()->create(\n            $request->validate(['title' => ['required', 'string', 'max:120']])\n        );\n\n        return redirect()\n            ->route('reports.show', $report)\n            ->with('status', 'Report created.');\n    }\n\n    public function download(Report $report)\n    {\n        abort_unless(Storage::disk('local')->exists($report->path), 404);\n\n        return Storage::disk('local')->download($report->path, $report->title . '.pdf');\n    }\n}",
                "notes": [
                    {
                        "label": "view()",
                        "text": "Renders the template and returns status 200. You pass the data via <code>compact()</code> or an associative array."
                    },
                    {
                        "label": "response()->json()",
                        "text": "Sets <code>Content-Type: application/json</code> and encodes the data. <code>Cache-Control: no-store</code> protects private data from the browser cache."
                    },
                    {
                        "label": "redirect()->route()",
                        "text": "Returns 302 and Location. After saving, it's standard: the client will perform a GET to the target address."
                    },
                    {
                        "label": "abort_unless()",
                        "text": "Aborts request with 404 if file does not exist. Don't try to return a path that doesn't exist."
                    },
                    {
                        "label": "download()",
                        "text": "Sets download headers and streams the file. Does not load entire file into memory at large sizes."
                    }
                ],
                "note": "You can return a URL from <code>Storage::url()</code> for public files. For private use controller, policy and signed URLs, never direct path."
            },
            {
                "kind": "table",
                "title": "Status codes you need to distinguish",
                "head": [
                    "Code",
                    "Meaning",
                    "When in practice"
                ],
                "rows": [
                    [
                        "200",
                        "OK",
                        "View, JSON, file download."
                    ],
                    [
                        "201",
                        "Created",
                        "After creating the resource in the API (with the Location header)."
                    ],
                    [
                        "204",
                        "No Content",
                        "Success without body, e.g. DELETE."
                    ],
                    [
                        "302 / 303",
                        "Redirect",
                        "After form, to view or list."
                    ],
                    [
                        "400",
                        "Bad Request",
                        "Invalid request format, not domain validation."
                    ],
                    [
                        "401",
                        "Unauthorized",
                        "No authentication or invalid token."
                    ],
                    [
                        "403",
                        "Forbidden",
                        "Logged in, but without permissions."
                    ],
                    [
                        "404",
                        "NotFound",
                        "The resource does not exist or we do not want to reveal that it exists."
                    ],
                    [
                        "419",
                        "Page Expired",
                        "CSRF token missing or expired."
                    ],
                    [
                        "422",
                        "Unprocessable Content",
                        "Validation errors in API."
                    ],
                    [
                        "429",
                        "Too Many Requests",
                        "Rate limit. Include a Retry-After header."
                    ],
                    [
                        "500",
                        "Server Error",
                        "Unexpected exception. Don't show details to the client."
                    ]
                ],
                "note": "In HTML forms, validation errors return as a 302 redirect with the session. In API, the same error should be 422 with JSON — that's why it's worth separating web and API behavior."
            },
            {
                "kind": "code",
                "title": "Flash, errors and old values",
                "file": "resources/views/posts/create.blade.php",
                "lang": "blade",
                "code": "<form method=\"POST\" action=\"{{ route('posts.store') }}\">\n    @csrf\n\n    @if (session('status'))\n        <p class=\"alert\">{{ session('status') }}</p>\n    @endif\n\n    <label for=\"title\">Title</label>\n    <input id=\"title\" name=\"title\" value=\"{{ old('title') }}\">\n\n    @error('title')\n        <p class=\"error\">{{ $message }}</p>\n    @enderror\n\n    <button type=\"submit\">Zapisz</button>\n</form>",
                "notes": [
                    {
                        "label": "@csrf",
                        "text": "Inserts a hidden field with a CSRF token. Without it, Laravel will reject the POST with code 419."
                    },
                    {
                        "label": "session('status')",
                        "text": "Reads the message written by <code>with('status', ...)</code>. Disappears after one request."
                    },
                    {
                        "label": "old('title')",
                        "text": "Restores the value from the previous request after a validation error. Without this, the user loses the entered text."
                    },
                    {
                        "label": "@error('title')",
                        "text": "Displays the first error for the field. <code>$message</code> is available in this directive."
                    }
                ],
                "note": "Do not build flash messages from user data without escaping. Blade <code>{{ }}</code> escapes, but <code>{!! !!}</code> does not."
            },
            {
                "kind": "callout",
                "tone": "why",
                "title": "PRG protects against duplicates",
                "html": "<p>Imagine a payment form that renders a success page after POST. The user refreshes the page — the browser asks to resend the POST. Without PRG, a second payment may arise. Post-save redirection turns a refresh into a safe GET. This is one of those patterns that you don't see in your code until it's out of production.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Be explicit: response()->json(), redirect()->route(), view().",
                    "Post POST redirect — Post/Redirect/Get pattern.",
                    "Codes 401, 403, 404 and 422 have different meanings.",
                    "The session carries flash, errors and old input, not business data."
                ]
            }
        ]
    },
    {
        "id": "m03-l4",
        "module": "m03",
        "title": "Validation and FormRequest",
        "summary": "One trust boundary, many rules, zero duplication.",
        "lead": "Validation is not a courtesy to the user. This is the trust boundary: only data that meets the contract enters the application. FormRequest allows you to save this contract once and use it in the controller, tests and API.",
        "level": "core",
        "minutes": 15,
        "objectives": [
            "Build validation rules and messages",
            "Transfer validation to FormRequest",
            "Handle record uniqueness, dependencies and updates",
            "Safely use <code>validated()</code> and view errors"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Validation at the border, not in the middle",
                "html": "<p>HTTP data is untrusted. They may be blank, too long, in the wrong format, or contradictory. Validation should happen once, at the input, before the data goes to the model or service. If you validate in several places, sooner or later one of them will miss the rule.</p><p><code>$request->validate([...])</code> is convenient for small actions. <strong>FormRequest </strong> is better when the rules are numerous, have their own messages, require data preparation or authorization. FormRequest is a class with <code>authorize()</code> and <code>rules()</code> methods. Laravel will run it before the controller and inject the already validated data.</p><p>Rules can be strings (<code>'required|max:255'</code>) or arrays (<code>['required', 'max:255']</code>). Arrays are easier to read with object rules, e.g. <code>Rule::unique()</code>. For complex conditions, use <code>Rule::when()</code>, <code>sometimes</code> and <code>exclude</code> — but don't build validation that hides the intent.</p>"
            },
            {
                "kind": "code",
                "title": "FormRequest for writing a post",
                "file": "app/Http/Requests/StorePostRequest.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Http\\Requests;\n\nuse Illuminate\\Foundation\\Http\\FormRequest;\nuse Illuminate\\Validation\\Rule;\n\nclass StorePostRequest extends FormRequest\n{\n    public function authorize(): bool\n    {\n        return $this->user()->can('create', \\App\\Models\\Post::class);\n    }\n\n    public function rules(): array\n    {\n        return [\n            'title' => ['required', 'string', 'min:3', 'max:120'],\n            'slug' => ['nullable', 'string', 'max:140', Rule::unique('posts', 'slug')],\n            'excerpt' => ['nullable', 'string', 'max:300'],\n            'body' => ['required', 'string', 'min:20'],\n            'status' => ['required', Rule::in(['draft', 'published'])],\n            'published_at' => ['nullable', 'date', 'after_or_equal:now'],\n            'tags' => ['array', 'max:5'],\n            'tags.*' => ['integer', Rule::exists('tags', 'id')],\n        ];\n    }\n\n    public function messages(): array\n    {\n        return [\n            'body.min' => 'The content must be at least 20 characters.',\n            'tags.max' => 'You can assign at most 5 tags.',\n        ];\n    }\n\n    public function attributes(): array\n    {\n        return [\n            'published_at' => 'publication date',\n            'tags.*' => 'tag',\n        ];\n    }\n}",
                "notes": [
                    {
                        "label": "authorize()",
                        "text": "Checks permission before validation. If it returns <code>false</code>, Laravel will respond with a 403. This does not override the policy in the controller for operations on an existing resource."
                    },
                    {
                        "label": "rules()",
                        "text": "Data contract. Each key is a form field; rules describe acceptable shape, not business logic."
                    },
                    {
                        "label": "Rule::unique",
                        "text": "Checks for uniqueness in a table. When updating, add <code>->ignore($post)</code>, otherwise the record will conflict with itself."
                    },
                    {
                        "label": "after_or_equal:now",
                        "text": "The date cannot be in the past. Remember the time zone — your application should have one strategy."
                    },
                    {
                        "label": "tags.*",
                        "text": "Validates each element of an array. Without this, the user can send any ID, despite the correct table."
                    }
                ],
                "note": "FormRequest does not save data. It is returned by <code>validated()</code>; the controller decides what to do with them."
            },
            {
                "kind": "code",
                "title": "The controller uses a ready-made contract",
                "file": "app/Http/Controllers/PostController.php",
                "lang": "php",
                "code": "public function store(StorePostRequest $request)\n{\n    $post = $request->user()->posts()->create($request->validated());\n\n    return redirect()\n        ->route('posts.show', $post)\n        ->with('status', 'Post saved.');\n}\n\npublic function update(UpdatePostRequest $request, Post $post)\n{\n    $this->authorize('update', $post);\n\n    $post->update($request->validated());\n\n    return redirect()\n        ->route('posts.edit', $post)\n        ->with('status', 'Changes saved.');\n}",
                "notes": [
                    {
                        "label": "StorePostRequest $request",
                        "text": "The container will resolve the FormRequest, run authorization and validation, and then pass the object to the method."
                    },
                    {
                        "label": "validated()",
                        "text": "Returns only rule fields. Fields outside the contract are rejected even if the customer sends them."
                    },
                    {
                        "label": "authorize('update', $post)",
                        "text": "A policy is needed for an existing resource. FormRequest <code>authorize()</code> usually checks the possibility of creating, not editing, a specific post."
                    },
                    {
                        "label": "with('status')",
                        "text": "A message enters the session on a single request. In the view you can read it with <code>session('status')</code>."
                    }
                ],
                "note": "Do not call <code>$request->validate()</code> again in a method if you are using FormRequest. This is duplication and the risk of diverging rules."
            },
            {
                "kind": "table",
                "title": "Rules that are worth knowing by heart",
                "head": [
                    "Rule",
                    "Meaning",
                    "Note"
                ],
                "rows": [
                    [
                        "<code>required</code>",
                        "The field must exist and not be empty",
                        "Empty arrays and strings are also rejected."
                    ],
                    [
                        "<code>nullable</code>",
                        "The field may be empty",
                        "Without this, <code>null</code> may fail other rules."
                    ],
                    [
                        "<code>string / integer / boolean</code>",
                        "Value type",
                        "Numbers from the form come as strings."
                    ],
                    [
                        "<code>email / url / uuid</code>",
                        "Format",
                        "Does not check for the existence of a domain or resource."
                    ],
                    [
                        "<code>min / max</code>",
                        "Length, size or number",
                        "For files — kilobytes."
                    ],
                    [
                        "<code>unique / exists</code>",
                        "Uniqueness / existence in the database",
                        "Always provide a table and a column."
                    ],
                    [
                        "<code>in / not_in</code>",
                        "Closed set of values",
                        "Good for statuses and enums."
                    ],
                    [
                        "<code>confirmed</code>",
                        "Requires the <code>_confirmation</code> field",
                        "Password, e-mail, code."
                    ],
                    [
                        "<code>image / mimes</code>",
                        "File type",
                        "Don't trust the extension."
                    ],
                    [
                        "<code>date / after / before</code>",
                        "Dates",
                        "Set the time zone."
                    ],
                    [
                        "<code>array / *.rule</code>",
                        "Array and its elements",
                        "Validate each element individually."
                    ],
                    [
                        "<code>Rule::when()</code>",
                        "Conditional rule",
                        "More readable than manual <code>if</code> in rules()."
                    ]
                ],
                "note": "The full list is in the documentation, but the most important thing is to think: each field has an acceptable shape and the rules should be testable."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "Do not validate in the model \"just to be sure\"",
                "html": "<p>In-model validation appears secure, but mixes layers. The model can be used by import, seed, CLI or other API where HTTP rules don't make sense. Validation belongs to the input boundary (FormRequest, validator in the website), and data integrity belongs to the database (constraints, types, transactions). These are two different layers of protection.</p>"
            },
            {
                "kind": "checklist",
                "title": "Before you continue",
                "items": [
                    "I can transfer rules from the controller to FormRequest.",
                    "I know that <code>validated()</code> only returns rule fields.",
                    "I remember <code>Rule::unique()->ignore()</code> when updating.",
                    "I understand the difference between authorization in a FormRequest and a policy for an existing resource."
                ]
            }
        ]
    }
]);
