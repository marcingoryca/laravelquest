/* LaravelQuest — moduł 10 (EN) */
window.LQ_EN = window.LQ_EN || {};
window.LQ_EN.lessons = window.LQ_EN.lessons || [];
window.LQ_EN.lessons.push.apply(window.LQ_EN.lessons, [
    {
        "id": "m10-l1",
        "module": "m10",
        "title": "API routes and Sanctum",
        "summary": "Stateless contract, tokens and the boundary between SPA and API.",
        "lead": "API has different clients and different requirements than HTML application. There are no form sessions, CSRF or views. There is a contract, a token and a stable error format.",
        "level": "advanced",
        "minutes": 14,
        "objectives": [
            "Enable API routing in Laravel 11/12",
            "Issue and revoke Sanctum tokens",
            "Protect routes with <code>auth:sanctum</code>",
            "Distinguish API token from SPA cookie"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "API is not a web without views",
                "html": "<p>In Laravel 11/12, the <code>routes/api.php</code> file does not exist by default. It is added by <code>php artisan install:api</code> which installs Sanctum and registers the API routing. Routes in this file get the prefix <code>/api</code> and the middleware group <code>api</code> — no session and no CSRF.</p><p>Sanctum supports two scenarios. For mobile applications and integrations, you issue a <strong>token </strong> which the client sends in the <code>Authorization: Bearer ...</code> header. For your own SPA, you can use cookie authentication if the domain is the same or configured in Sanctum. Don't mix both mechanisms in one endpoint without a clear decision.</p><p>Tokens have permissions (<code>abilities</code>). You can issue a read-only token and validate it with <code>tokenCan()</code>. This does not replace policies, but limits the impact of a leak. The token should have a name by which it can be recognized and invalidated.</p>"
            },
            {
                "kind": "code",
                "title": "Token issue and protected route",
                "file": "routes/api.php",
                "lang": "php",
                "code": "<?php\n\nuse App\\Http\\Controllers\\Api\\PostController;\nuse App\\Http\\Controllers\\Api\\TokenController;\nuse Illuminate\\Support\\Facades\\Route;\n\nRoute::post('/tokens', [TokenController::class, 'store']);\n\nRoute::middleware('auth:sanctum')->group(function () {\n    Route::get('/user', fn (Request $request) => $request->user());\n\n    Route::apiResource('posts', PostController::class)\n        ->only(['index', 'show']);\n\n    Route::apiResource('posts', PostController::class)\n        ->except(['index', 'show'])\n        ->middleware('ability:posts:write');\n});",
                "notes": [
                    {
                        "label": "install:api",
                        "text": "The command adds Sanctum, the <code>routes/api.php</code> file and the configuration. You don't have to create routing manually."
                    },
                    {
                        "label": "auth:sanctum",
                        "text": "Guard checks the SPA token or cookie. Without a valid token, the request ends with 401."
                    },
                    {
                        "label": "ability:posts:write",
                        "text": "Requires a token with appropriate permissions. Not every token should be able to create and delete data."
                    },
                    {
                        "label": "apiResource",
                        "text": "Generates API routes without create/edit forms. Public reads and writes are separated."
                    }
                ],
                "note": "Do not use <code>web</code> or CSRF middleware for APIs. The Bearer token is passed explicitly in the header and the browser does not automatically include it."
            },
            {
                "kind": "code",
                "title": "Token controller",
                "file": "app/Http/Controllers/Api/TokenController.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Http\\Controllers\\Api;\n\nuse App\\Http\\Controllers\\Controller;\nuse App\\Models\\User;\nuse Illuminate\\Http\\Request;\nuse Illuminate\\Support\\Facades\\Hash;\nuse Illuminate\\Validation\\ValidationException;\n\nclass TokenController extends Controller\n{\n    public function store(Request $request)\n    {\n        $data = $request->validate([\n            'email' => ['required', 'email'],\n            'password' => ['required', 'string'],\n            'device_name' => ['required', 'string', 'max:100'],\n        ]);\n\n        $user = User::where('email', $data['email'])->first();\n\n        if (! $user || ! Hash::check($data['password'], $user->password)) {\n            throw ValidationException::withMessages([\n                'email' => ['Invalid credentials.'],\n            ]);\n        }\n\n        $token = $user->createToken(\n            $data['device_name'],\n            ['posts:read', 'posts:write'],\n        );\n\n        return response()->json([\n            'token' => $token->plainTextToken,\n            'type' => 'Bearer',\n        ], 201);\n    }\n}",
                "notes": [
                    {
                        "label": "Hash::check",
                        "text": "Compares the password with the hash. Don't compare strings directly and don't log passwords."
                    },
                    {
                        "label": "createToken",
                        "text": "Creates a token associated with the device and permissions. Returns an object with <code>plainTextToken</code>."
                    },
                    {
                        "label": "plainTextToken",
                        "text": "Value visible only now. The hash is stored in the database, so it cannot be retrieved later."
                    },
                    {
                        "label": "201 Created",
                        "text": "Correct status after resource creation. You can also return information about the token type in the header."
                    },
                    {
                        "label": "No account disclosure",
                        "text": "The message is general. Don't reveal whether the email exists."
                    }
                ],
                "note": "Add rate limiting to token issuance. Without this, the login endpoint becomes a place of brute force. Also consider the HTTPS requirement and shorter token lifetime."
            },
            {
                "kind": "table",
                "title": "Sanctum or Passport?",
                "head": [
                    "Criterion",
                    "Sanctum",
                    "Passport"
                ],
                "rows": [
                    [
                        "API Tokens",
                        "Yes, simple",
                        "Yes, OAuth2"
                    ],
                    [
                        "SPA first-party",
                        "Yes",
                        "Possible, but heavier"
                    ],
                    [
                        "OAuth2 /Grants",
                        "No",
                        "Yes"
                    ],
                    [
                        "Complexity",
                        "Low",
                        "Higher"
                    ],
                    [
                        "Application",
                        "Most applications",
                        "Integrations requiring OAuth2"
                    ]
                ],
                "note": "Don't choose Passport \"because it sounds more serious\". If you don't need OAuth2, Sanctum is simpler and sufficient."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "The token is the password",
                "html": "<p>Token Bearer gives you access to your account. Don't include it in URLs, logs, or frontend code. Store it in a safe place (keychain, application storage, httpOnly cookie for SPA) and always use HTTPS. If the token has been leaked, invalidate it: <code>$user->tokens()->where('id', $id)->delete()</code>.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "API in Laravel 11/12 adds <code>install:api</code>.",
                    "Sanctum supports tokens and SPAs.",
                    "Token permissions limit scope.",
                    "The token is a secret — never in the URL or logs."
                ]
            }
        ]
    },
    {
        "id": "m10-l2",
        "module": "m10",
        "title": "API Resources and response shape",
        "summary": "A stable contract is more important than the convenience of model serialization.",
        "lead": "Returning the model directly from the controller is fast, but it ties the API to the internal schema of the database. API Resource allows you to explicitly decide what goes to the customer and when.",
        "level": "advanced",
        "minutes": 13,
        "objectives": [
            "Build Resource and Collection",
            "Conditionally attach relationships with <code>whenLoaded</code>",
            "Design pagination and format errors",
            "Avoid leaking fields and N+1 in API"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Contract, not serialization",
                "html": "<p>An Eloquent model can have dozens of columns, including internal tags and sensitive data. If you return it directly, each addition of a column changes the API. Resource is the mapping layer: you explicitly select fields, rename and format values. This saves the database refactor from having to break clients.</p><p><code>JsonResource</code> wraps a single model, and <code>ResourceCollection</code> wraps a collection. The <code>toArray()</code> method returns an array. Conditionally attach relationships with <code>whenLoaded()</code> to avoid N+1 and unnecessary data. <code>when()</code> allows you to hide a field depending on permissions or context.</p><p>Pagination should have a consistent format: data, metadata, links. Laravel does this by default, but you can customize it. For large files, consider <code>cursorPaginate()</code> — it doesn't have the offset problem, but it doesn't let you jump to any page. The choice depends on the client interface.</p>"
            },
            {
                "kind": "code",
                "title": "Resource with conditional relationship",
                "file": "app/Http/Resources/PostResource.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Http\\Resources;\n\nuse Illuminate\\Http\\Request;\nuse Illuminate\\Http\\Resources\\Json\\JsonResource;\n\nclass PostResource extends JsonResource\n{\n    public function toArray(Request $request): array\n    {\n        return [\n            'id' => $this->id,\n            'title' => $this->title,\n            'slug' => $this->slug,\n            'excerpt' => $this->excerpt,\n            'status' => $this->status->value,\n            'published_at' => $this->published_at?->toIso8601String(),\n            'author' => new UserResource($this->whenLoaded('author')),\n            'tags' => TagResource::collection($this->whenLoaded('tags')),\n            'comments_count' => $this->whenCounted('comments'),\n            'links' => [\n                'self' => route('api.posts.show', $this),\n            ],\n        ];\n    }\n}",
                "notes": [
                    {
                        "label": "toArray()",
                        "text": "Explicit field mapping. A column added to the database will not appear in the API until you add it here."
                    },
                    {
                        "label": "status->value",
                        "text": "The enum is serialized to a string value. Do not send the entire enuma object."
                    },
                    {
                        "label": "whenLoaded('author')",
                        "text": "Includes the author only if the story has been loaded. If the controller did not use <code>with</code>, the field will disappear instead of calling N+1."
                    },
                    {
                        "label": "whenCounted('comments')",
                        "text": "Adds a counter only if <code>withCount</code> is used. Avoids unnecessary inquiry."
                    },
                    {
                        "label": "links.self",
                        "text": "Stable link to the resource. The client does not need to concatenate URLs."
                    }
                ],
                "note": "Do not use <code>$this->all()</code> in Resource. This is a denial of the idea of an explicit contract. List the fields that are really public."
            },
            {
                "kind": "code",
                "title": "API controller with pagination",
                "file": "app/Http/Controllers/Api/PostController.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Http\\Controllers\\Api;\n\nuse App\\Http\\Controllers\\Controller;\nuse App\\Http\\Resources\\PostResource;\nuse App\\Models\\Post;\nuse Illuminate\\Http\\Request;\n\nclass PostController extends Controller\n{\n    public function index(Request $request)\n    {\n        $posts = Post::query()\n            ->published()\n            ->with(['author:id,name', 'tags:id,name,slug'])\n            ->withCount('comments')\n            ->latest('published_at')\n            ->cursorPaginate(20);\n\n        return PostResource::collection($posts);\n    }\n\n    public function show(Post $post)\n    {\n        abort_unless($post->status === 'published', 404);\n\n        $post->loadMissing(['author', 'tags', 'comments.user']);\n\n        return new PostResource($post);\n    }\n}",
                "notes": [
                    {
                        "label": "PostResource::collection",
                        "text": "Wraps a collection and automatically adds pagination metadata. Each element passes through Resource."
                    },
                    {
                        "label": "cursorPaginate(20)",
                        "text": "Cursor pagination. Efficient for large harvests, but customer cannot skip to page 5."
                    },
                    {
                        "label": "with([...])",
                        "text": "Eager loading for relations used in Resource. Without this, <code>whenLoaded</code> will skip the data."
                    },
                    {
                        "label": "abort_unless(..., 404)",
                        "text": "The sketch should not be publicly visible. 404 does not reveal whether the post exists."
                    },
                    {
                        "label": "loadMissing",
                        "text": "Loads relationships before serialization. It also works when the part has already been loaded."
                    }
                ],
                "note": "Do not return views or redirects in the API. The response should be JSON with the appropriate status code, also in case of errors."
            },
            {
                "kind": "table",
                "title": "Pagination and replies",
                "head": [
                    "Item",
                    "Normal pagination",
                    "Cursor"
                ],
                "rows": [
                    [
                        "Method",
                        "<code>paginate()</code>",
                        "<code>cursorPaginate()</code>"
                    ],
                    [
                        "Jumping to a page",
                        "Yes",
                        "No"
                    ],
                    [
                        "Performance with large offset",
                        "Worse",
                        "Better"
                    ],
                    [
                        "Metadata",
                        "total, current_page, last_page",
                        "next_cursor, prev_cursor"
                    ],
                    [
                        "Application",
                        "Panel, small collections",
                        "Feed, endless lists"
                    ],
                    [
                        "Data changes",
                        "Can move records",
                        "More stable order"
                    ]
                ],
                "note": "The form of the response should be documented. Renaming a field is a breaking change, even if the internal application \"adapts\"."
            },
            {
                "kind": "callout",
                "tone": "why",
                "title": "API lives longer than frontend",
                "html": "<p>The mobile client may be installed on devices that you do not update. Partner integration can last for years. Therefore, the API needs versioning, an explicit contract and careful changes. Adding fields is usually safe; deleting and changing types — no. Resource helps you maintain this boundary.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Resource is an explicit contract, not automatic serialization.",
                    "<code>whenLoaded</code> prevents N+1 and redundant data.",
                    "Cursor pagination is better for large, variable files.",
                    "Plan API changes like changes to the public interface."
                ]
            }
        ]
    },
    {
        "id": "m10-l3",
        "module": "m10",
        "title": "HTTP Client and external integrations",
        "summary": "Timeouts, retry and tests — before the external API fails.",
        "lead": "Every external API will fail eventually: timeout, 500, format change. Integration should be predictable, time-bound, and testable without a real network.",
        "level": "advanced",
        "minutes": 14,
        "objectives": [
            "Build an HTTP client with timeout and retry",
            "Handle errors and map them to domain exceptions",
            "Test integration via <code>Http::fake()</code>",
            "Verify webhooks and ensure idempotence"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "The network is unreliable",
                "html": "<p>Laravel's <code>Http</code> is a wrapper for Guzzle. It allows you to set the base URL, headers, timeout, retry and exception throwing. The default timeout may be too long for a web request. Set it consciously: 2-5 seconds for APIs in the user path, more for background tasks.</p><p><strong>Retry </strong> makes sense for transient errors (timeout, 5xx, 429), but not for 400 or 401. Retrying a request that changes state can create a duplicate. Use idempotency keys or check if the operation has already been performed. <code>retry()</code> with delay and limit is a minimum.</p><p>Don't hit the real API in your tests. <code>Http::fake()</code> substitutes responses, and <code>Http::assertSent()</code> allows you to check headers and bodies. It's fast and deterministic. Leave integration tests with a real vendor as separate, rare and marked.</p>"
            },
            {
                "kind": "code",
                "title": "API client with timeout and retry",
                "file": "app/Services/CurrencyApi.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Services;\n\nuse Illuminate\\Support\\Facades\\Http;\nuse Illuminate\\Http\\Client\\RequestException;\n\nclass CurrencyApi\n{\n    public function rates(string $base = 'PLN'): array\n    {\n        return Http::baseUrl(config('services.currency.url'))\n            ->withToken(config('services.currency.key'))\n            ->acceptJson()\n            ->timeout(5)\n            ->retry(3, 200, function ($exception) {\n                return $exception instanceof RequestException\n                    && $exception->response->serverError();\n            })\n            ->get('/latest', ['base' => $base])\n            ->throw()\n            ->json('rates');\n    }\n}",
                "notes": [
                    {
                        "label": "baseUrl",
                        "text": "Sets the prefix for all requests. Don't concatenate URLs manually in each method."
                    },
                    {
                        "label": "withToken",
                        "text": "Adds an Authorization header. The key comes from the configuration, not the code."
                    },
                    {
                        "label": "timeout(5)",
                        "text": "Maximum request time. Without this, the user may wait a very long time for a suspended API."
                    },
                    {
                        "label": "retry(3, 200, ...)",
                        "text": "Three attempts every 200 ms, but only for server errors. Don't repeat customer mistakes."
                    },
                    {
                        "label": "throw()",
                        "text": "Converts a 4xx/5xx response to an exception. This saves you from manually checking <code>successful()</code> everywhere."
                    },
                    {
                        "label": "json('rates')",
                        "text": "Selects a specific field. If the provider changes the format, the error will be visible immediately."
                    }
                ],
                "note": "Do not log the entire response body if it may contain personal information or tokens. Log status, time and correlation ID."
            },
            {
                "kind": "code",
                "title": "Integration test without network",
                "file": "tests/Feature/CurrencyApiTest.php",
                "lang": "php",
                "code": "<?php\n\nuse App\\Services\\CurrencyApi;\nuse Illuminate\\Support\\Facades\\Http;\n\nit('fetches exchange rates', function () {\n    Http::fake([\n        'api.example.com/*' => Http::response([\n            'rates' => ['EUR' => 4.32, 'USD' => 3.98],\n        ], 200),\n    ]);\n\n    $rates = app(CurrencyApi::class)->rates();\n\n    expect($rates)->toHaveKey('EUR', 4.32);\n\n    Http::assertSent(function ($request) {\n        return $request->hasHeader('Authorization')\n            && $request['base'] === 'PLN';\n    });\n});",
                "notes": [
                    {
                        "label": "Http::fake",
                        "text": "Intercepts requests and returns a prepared response. The test does not depend on network or provider limits."
                    },
                    {
                        "label": "URL pattern",
                        "text": "You can match a specific host and path. Be careful not to clip too wide and miss a mistake in the URL."
                    },
                    {
                        "label": "assertSent",
                        "text": "Verifies that the request was sent with the correct header and parameter. This is a test of the contract, not just the outcome."
                    },
                    {
                        "label": "expect",
                        "text": "Pest assertion. In PHPUnit use <code>$this->assertArrayHasKey</code>."
                    }
                ],
                "note": "Also add error path test: 500, timeout, invalid JSON. Integration without a bug test is like no test at all."
            },
            {
                "kind": "table",
                "title": "HTTP client settings",
                "head": [
                    "Method",
                    "Meaning",
                    "Recommendation"
                ],
                "rows": [
                    [
                        "<code>timeout()</code>",
                        "Request timeout",
                        "Set always."
                    ],
                    [
                        "<code>connectTimeout()</code>",
                        "Connection limit",
                        "Shorter than total timeout."
                    ],
                    [
                        "<code>retry()</code>",
                        "Retrying the request",
                        "Transient errors only."
                    ],
                    [
                        "<code>throw()</code>",
                        "Exception for 4xx/5xx",
                        "In services, not in every controller."
                    ],
                    [
                        "<code>acceptJson()</code>",
                        "Accept header",
                        "Required by many APIs."
                    ],
                    [
                        "<code>asJson()</code>",
                        "Sends the body as JSON",
                        "When the API does not accept the form."
                    ],
                    [
                        "<code>pool()</code>",
                        "Parallel requests",
                        "For multiple independent queries."
                    ],
                    [
                        "<code>fake()</code>",
                        "Mock in tests",
                        "Integration testing basis."
                    ]
                ],
                "note": "Pool speeds up many independent requests, but increases the peak load of the external API. Watch out for limits."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "A webhook is an untrusted request",
                "html": "<p>Webhook comes from the Internet. Anyone can send a POST to your endpoint. Verify vendor signature (HMAC), check timestamp to reject replay, and ensure event is idempotent. Don't trust the <code>status</code> field or the amount without source verification if it involves money.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Always set a timeout.",
                    "Retry for transient errors only.",
                    "Test success and failure with <code>Http::fake()</code>.",
                    "Webhook requires signature verification and idempotence."
                ]
            }
        ]
    },
    {
        "id": "m10-l4",
        "module": "m10",
        "title": "Rate limiting, CORS and Reverb",
        "summary": "API protection and real-time communication without chaos.",
        "lead": "Public API must have limits. The SPA must have CORS configured. A real-time application needs authenticated channels. These three elements are often overlooked until the first incident.",
        "level": "advanced",
        "minutes": 13,
        "objectives": [
            "Define limiters for users and IP",
            "Configure CORS for SPA",
            "Launch Reverb and secure private channels",
            "Understand when WebSocket is the right choice"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "The limit protects more than just the server",
                "html": "<p><strong>Rate limiting </strong> limits the number of requests over time. Protects against brute force, scraping and accidental overload. You can limit by IP, user, token or your own key. The 429 response should contain <code>Retry-After</code> so the client knows when to try again.</p><p><strong>CORS </strong> decides which domains can make API calls from the browser. It's not a server security mechanism — it's browser policy. Do not set <code>*</code> for cookie APIs; the browser won't allow it anyway and the setup will be confusing. For SPA, provide exact domains and methods.</p><p><strong>Reverb </strong> is a WebSocket server for Laravel. Public channels are open, private ones require authorization via <code>/broadcasting/auth</code>. Broadcasting is not an API replacement — it is a push of events to the client. If you just need to refresh your list, polling may be easier.</p>"
            },
            {
                "kind": "code",
                "title": "Limiters in the provider",
                "file": "app/Providers/AppServiceProvider.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Providers;\n\nuse Illuminate\\Cache\\RateLimiting\\Limit;\nuse Illuminate\\Http\\Request;\nuse Illuminate\\Support\\Facades\\RateLimiter;\nuse Illuminate\\Support\\ServiceProvider;\n\nclass AppServiceProvider extends ServiceProvider\n{\n    public function boot(): void\n    {\n        RateLimiter::for('api', function (Request $request) {\n            return $request->user()\n                ? Limit::perMinute(120)->by($request->user()->id)\n                : Limit::perMinute(20)->by($request->ip());\n        });\n\n        RateLimiter::for('login', function (Request $request) {\n            return Limit::perMinute(5)->by(\n                $request->input('email') . '|' . $request->ip()\n            );\n        });\n    }\n}",
                "notes": [
                    {
                        "label": "RateLimiter::for('api')",
                        "text": "Defines a named limiter. You will use it with <code>throttle:api</code> on routes."
                    },
                    {
                        "label": "user() ? ... : ...",
                        "text": "Logged in users have a higher limit than guests. It's fairer and protects the API from anonymous abuse."
                    },
                    {
                        "label": "by($request->user()->id)",
                        "text": "Limit key. For a user, count by ID, for a guest by IP."
                    },
                    {
                        "label": "login",
                        "text": "Separate low login limit. It combines email and IP so that an attacker can't guess passwords without limits."
                    }
                ],
                "note": "IP limiting fails behind NAT, where many users have one address. For logged-in APIs, there is always a limit by user or token."
            },
            {
                "kind": "code",
                "title": "Limited route and private channel",
                "file": "routes/channels.php",
                "lang": "php",
                "code": "<?php\n\nuse App\\Models\\Order;\nuse Illuminate\\Support\\Facades\\Broadcast;\n\nBroadcast::channel('orders.{orderId}', function ($user, int $orderId) {\n    return $user->id === Order::find($orderId)?->user_id;\n});\n\nBroadcast::channel('admin.notifications', function ($user) {\n    return $user->is_admin;\n});",
                "notes": [
                    {
                        "label": "orders.{orderId}",
                        "text": "Private channel for a specific order. The name may contain a parameter."
                    },
                    {
                        "label": "return $user->id === ...",
                        "text": "Channel authorization. Returning <code>false</code> blocks the subscription."
                    },
                    {
                        "label": "admin.notifications",
                        "text": "Channel only for administrators. It's not enough to hide it in JS — the authorization is server-side."
                    }
                ],
                "note": "Add middleware <code>auth</code> to the broadcast routes. The public channel does not require authorization and should not contain private data."
            },
            {
                "kind": "table",
                "title": "When to use WebSocket and when to poll",
                "head": [
                    "Needed",
                    "WebSocket / Reverb",
                    "Polling"
                ],
                "rows": [
                    [
                        "Chat, presence",
                        "Yes",
                        "Possible, but worse UX"
                    ],
                    [
                        "Progress of a long quest",
                        "Yes",
                        "Simple polling every few seconds"
                    ],
                    [
                        "Number of new notifications",
                        "Yes",
                        "Polling is enough"
                    ],
                    [
                        "Rare updates",
                        "No",
                        "Yes, simpler"
                    ],
                    [
                        "Infrastructure",
                        "Requires server and scaling",
                        "No extra"
                    ],
                    [
                        "Cost",
                        "Higher",
                        "Lower"
                    ]
                ],
                "note": "Don't add WebSockets if refreshing every 30 seconds is enough. Every new infrastructure is a new point of failure."
            },
            {
                "kind": "callout",
                "tone": "tip",
                "title": "Start with throttle:api",
                "html": "<p>The default group <code>api</code> in Laravel has a limit, but it is worth setting it consciously. For a public API, 60 requests per minute per user is often too much, and for an internal API, too little. Adjust the limit to the cost of the operation: the search time may be 30/min, and the report generation time may be 2/min. One global limit is rarely optimal.</p>"
            },
            {
                "kind": "checklist",
                "title": "Before you continue",
                "items": [
                    "The API has a limit per user or token.",
                    "Login has a separate, low limit.",
                    "CORS does not use <code>*</code> with cookies.",
                    "Private channels have server-side authorization."
                ]
            }
        ]
    }
]);
