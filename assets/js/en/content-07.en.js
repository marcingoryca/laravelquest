/* LaravelQuest — moduł 07 (EN) */
window.LQ_EN = window.LQ_EN || {};
window.LQ_EN.lessons = window.LQ_EN.lessons || [];
window.LQ_EN.lessons.push.apply(window.LQ_EN.lessons, [
    {
        "id": "m07-l1",
        "module": "m07",
        "title": "Middleware: gateways in the request pipeline",
        "summary": "One place for cross-cutting rules, but not for business logic.",
        "lead": "Middleware checks or modifies the request before the controller. Good middleware is short, predictable and applies to the entire group of routes. Bad middleware hides logic that is hard to find when debugging.",
        "level": "advanced",
        "minutes": 13,
        "objectives": [
            "Write your own middleware with the <code>handle</code> method",
            "Register an alias and add middleware to the group",
            "Understand order and before/after <code>$next</code>",
            "Distinguish middleware from politics and service"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "A pipeline, not a single function",
                "html": "<p>Middleware receives the request and <code>Closure $next</code>. Calling <code>$next($request)</code> forwards the request. The code before the call works \"on input\", and the code after — \"on output\", already with the response. This allows you to, for example, measure time, add headers or log the result.</p><p>Middleware is suitable for cross-cutting things: authentication, authorization, limits, language, security headers, logging. It is not suitable for business logic such as \"if the order is paid, send an email\". Such a rule belongs to the action or listener because it applies to a specific operation, not to the entire group of routes.</p><p>The order is part of the behavior. If the middleware checks permissions before determining the user, it will not work. If it adds headers after the exception, it may not add them to the error response. In Laravel 11/12, you register aliases in <code>bootstrap/app.php</code>, and you can adjust the order with <code>priority</code>.</p>"
            },
            {
                "kind": "code",
                "title": "Subscription checking middleware",
                "file": "app/Http/Middleware/EnsureSubscribed.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Http\\Middleware;\n\nuse Closure;\nuse Illuminate\\Http\\Request;\nuse Symfony\\Component\\HttpFoundation\\Response;\n\nclass EnsureSubscribed\n{\n    public function handle(Request $request, Closure $next): Response\n    {\n        $user = $request->user();\n\n        if (! $user || ! $user->subscribed()) {\n            return redirect()\n                ->route('billing.index')\n                ->with('status', 'This section requires an active subscription.');\n        }\n\n        return $next($request);\n    }\n}",
                "notes": [
                    {
                        "label": "handle()",
                        "text": "Receives request and next link. Returns the response — your own or forwarded response."
                    },
                    {
                        "label": "$request->user()",
                        "text": "User from the current guard. Middleware must run after <code>auth</code>, otherwise the value will be empty."
                    },
                    {
                        "label": "redirect()->route()",
                        "text": "Breaks the pipe and returns a redirect. The controller will not start at all."
                    },
                    {
                        "label": "$next($request)",
                        "text": "Forwards the request. If you forget this call, the request will \"hang\" on the middleware and the controller will not respond."
                    }
                ],
                "note": "Instead of a redirect, return JSON with a 402 or 403 code to the API. One middleware can handle both contexts, but must recognize whether the request expects HTML or JSON."
            },
            {
                "kind": "code",
                "title": "Registration and use",
                "file": "bootstrap/app.php",
                "lang": "php",
                "code": "->withMiddleware(function (Middleware $middleware) {\n    $middleware->alias([\n        'subscribed' => \\App\\Http\\Middleware\\EnsureSubscribed::class,\n        'admin' => \\App\\Http\\Middleware\\EnsureUserIsAdmin::class,\n    ]);\n\n    $middleware->web(append: [\n        \\App\\Http\\Middleware\\SetLocale::class,\n    ]);\n})",
                "notes": [
                    {
                        "label": "alias",
                        "text": "Name used in routes. After registration you can write <code>->middleware('subscribed')</code>."
                    },
                    {
                        "label": "web(append: ...)",
                        "text": "Adds middleware to the entire web. It works by default, so it already has a session and CSRF."
                    },
                    {
                        "label": "Group",
                        "text": "You can also create your own middleware group and assign it to a route set, e.g. <code>admin</code>."
                    }
                ],
                "note": "After changing <code>bootstrap/app.php</code>, clear the configuration and route cache if you are working on a cached application: <code>php artisan optimize:clear</code>."
            },
            {
                "kind": "code",
                "title": "Timing middleware — code after $next",
                "file": "app/Http/Middleware/MeasureRequest.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Http\\Middleware;\n\nuse Closure;\nuse Illuminate\\Http\\Request;\nuse Illuminate\\Support\\Facades\\Log;\nuse Symfony\\Component\\HttpFoundation\\Response;\n\nclass MeasureRequest\n{\n    public function handle(Request $request, Closure $next): Response\n    {\n        $start = microtime(true);\n\n        $response = $next($request);\n\n        $duration = (microtime(true) - $start) * 1000;\n\n        if ($duration > 500) {\n            Log::warning('Slow request', [\n                'uri' => $request->path(),\n                'ms' => round($duration),\n            ]);\n        }\n\n        return $response;\n    }\n}",
                "notes": [
                    {
                        "label": "Przed $next",
                        "text": "Measures the start. Here you can also set request headers or check preconditions."
                    },
                    {
                        "label": "Po $next",
                        "text": "You now receive a ready answer. You can add a headline, log the time or modify the content."
                    },
                    {
                        "label": "Log::warning",
                        "text": "Logs only slow requests. Context as an array is more readable in logs than a concatenated string."
                    },
                    {
                        "label": "return $response",
                        "text": "You must return a response. Middleware cannot \"lose\" the result."
                    }
                ],
                "note": "Do not log entire headers or bodies — they may contain tokens and personal information. Log request ID, path and time."
            },
            {
                "kind": "table",
                "title": "Middleware, policy or service?",
                "head": [
                    "Problem",
                    "The right place",
                    "Why"
                ],
                "rows": [
                    [
                        "Is the user logged in?",
                        "Middleware <code>auth</code>",
                        "Applies to the entire route group."
                    ],
                    [
                        "Can the user edit this post?",
                        "Politics",
                        "Depends on the specific model."
                    ],
                    [
                        "Is the subscription active?",
                        "Middleware",
                        "Cross-cutting access rule."
                    ],
                    [
                        "Can I pay for the order?",
                        "Action / service",
                        "Business rule for a specific operation."
                    ],
                    [
                        "Add a security header?",
                        "Middleware",
                        "Applies to every answer."
                    ],
                    [
                        "Should I send an email after registration?",
                        "Event/listener",
                        "Side effect of surgery, not access."
                    ]
                ],
                "note": "If middleware starts having several business terms and references to multiple models, it should probably be an action or policy."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "Don't forget the order",
                "html": "<p>Middleware <code>subscribed</code> set before <code>auth</code> will not see the user. Middleware that adds CORS after exception handling may not add headers to the error response. Laravel has a default order, but you have to insert your own middleware consciously. An integration test with a guest and logged in user will catch most of these errors.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Middleware runs before and after <code>$next</code>.",
                    "Suitable for cross-cutting rules, not business logic.",
                    "Middleware ordering is part of the behavior.",
                    "No <code>$next</code> means no controller response."
                ]
            }
        ]
    },
    {
        "id": "m07-l2",
        "module": "m07",
        "title": "Authentication without inventions",
        "summary": "Guards, sessions, starter kits and rules that should not be broken.",
        "lead": "Logging in looks simple until you add password reset, email verification, session saving and rate limiting. Laravel has a solution for this — use ready-made mechanisms instead of writing your own.",
        "level": "advanced",
        "minutes": 14,
        "objectives": [
            "Explain the role of guard and provider",
            "Use starter kit or Fortify instead of manually logging in",
            "Secure login with a limit on attempts",
            "Properly end session and invalidate tokens"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Guard, provider, session",
                "html": "<p><strong>Guard </strong> answers the question \"how do you check your identity?\" The default guard <code>web</code> uses sessions and cookies. Guard <code>sanctum</code> supports API and SPA tokens. <strong>Provider </strong> answers the question \"where do you get your users?\" — default from <code>User</code> model by Eloquent.</p><p>Session login saves a user ID on the server side and a signed cookie on the client. After logging in, the session should be refreshed (<code>session()->regenerate()</code>) to prevent session fixation. Logging out should invalidate the session and generate a new CSRF token.</p><p>Don't write your own password system. Laravel has <code>Hash::make()</code>, <code>Hash::check()</code> and cast <code>hashed</code>. Password reset, email verification and rate limiting are already implemented in starter kits (Breeze, Jetstream) and Fortify. Your job is to configure and understand the flow, not to invent the cryptography.</p>"
            },
            {
                "kind": "cards",
                "title": "What does the starter kit give you?",
                "items": [
                    {
                        "title": "Registration",
                        "icon": "users",
                        "html": "Form, validation, user creation and login."
                    },
                    {
                        "title": "Login",
                        "icon": "key",
                        "html": "Session, remember me, error messages, rate limiting."
                    },
                    {
                        "title": "Password reset",
                        "icon": "refresh",
                        "html": "One-time token, e-mail, new password form."
                    },
                    {
                        "title": "Email verification",
                        "icon": "mail",
                        "html": "Signed link, middleware <code>verified</code>, resend."
                    },
                    {
                        "title": "Profile",
                        "icon": "users",
                        "html": "Editing data, changing password, deleting account."
                    },
                    {
                        "title": "UI",
                        "icon": "layout",
                        "html": "Blade + Tailwind, React, Vue or Livewire — depending on the kit."
                    }
                ]
            },
            {
                "kind": "code",
                "title": "Minimal, correct login flow",
                "file": "app/Http/Controllers/Auth/LoginController.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Http\\Controllers\\Auth;\n\nuse App\\Http\\Controllers\\Controller;\nuse Illuminate\\Http\\Request;\nuse Illuminate\\Support\\Facades\\Auth;\nuse Illuminate\\Validation\\ValidationException;\n\nclass LoginController extends Controller\n{\n    public function store(Request $request)\n    {\n        $credentials = $request->validate([\n            'email' => ['required', 'email'],\n            'password' => ['required', 'string'],\n        ]);\n\n        if (! Auth::attempt($credentials, $request->boolean('remember'))) {\n            throw ValidationException::withMessages([\n                'email' => 'Invalid email or password.',\n            ]);\n        }\n\n        $request->session()->regenerate();\n\n        return redirect()->intended(route('dashboard'));\n    }\n\n    public function destroy(Request $request)\n    {\n        Auth::logout();\n\n        $request->session()->invalidate();\n        $request->session()->regenerateToken();\n\n        return redirect()->route('home');\n    }\n}",
                "notes": [
                    {
                        "label": "validate",
                        "text": "Checks the format, not the correctness of the password. The login error message should not reveal which field is bad."
                    },
                    {
                        "label": "Auth::attempt",
                        "text": "Retrieves the user through the provider and verifies the password hash. The second argument enables \"remember me\"."
                    },
                    {
                        "label": "ValidationException",
                        "text": "Returns a validation error for the form. For security, use one message for bad email and password."
                    },
                    {
                        "label": "session()->regenerate()",
                        "text": "Changes the session ID after login. Protects against session fixation."
                    },
                    {
                        "label": "intended()",
                        "text": "Returns to the address the user tried to open before logging in. If it is not there — go to the dashboard."
                    },
                    {
                        "label": "invalidate + regenerateToken",
                        "text": "Deletes session data and changes the CSRF token. <code>logout()</code> alone does not clear everything."
                    }
                ],
                "note": "Add rate limiting to logging, e.g. <code>RateLimiter::for('login', ...)</code> or throttle on the route. Without this, passwords can be guessed without limits."
            },
            {
                "kind": "table",
                "title": "Guards and their applications",
                "head": [
                    "Guard",
                    "Mechanism",
                    "When to use"
                ],
                "rows": [
                    [
                        "<code>web</code>",
                        "Session + cookie",
                        "Classic HTML application."
                    ],
                    [
                        "<code>sanctum</code>",
                        "API token or SPA cookie",
                        "Mobile API, integrations, SPA."
                    ],
                    [
                        "<code>api</code>",
                        "Token or no state",
                        "Legacy configurations; often Sanctum."
                    ],
                    [
                        "own",
                        "Custom provider",
                        "Rarely; e.g. logging in via an external system."
                    ]
                ],
                "note": "Guard <code>web</code> is not intended for APIs. Mixing sessions and tokens in a single endpoint makes security testing and analysis more difficult."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "Don't reveal what went wrong",
                "html": "<p>The \"account at this address does not exist\" message helps the attacker determine which addresses are registered. Use the generic \"invalid email or password\". The same goes for password reset: always reply that if the account exists, the message has been sent. Do not confirm the existence of the account.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Guard defines the mechanism, provider — the source of users.",
                    "Regenerate the session after logging in, invalidate it after logging out.",
                    "Leave password hashing to Laravel.",
                    "Login rate limiting is mandatory, not optional."
                ]
            }
        ]
    },
    {
        "id": "m07-l3",
        "module": "m07",
        "title": "Authorization: gates and policies",
        "summary": "Who you are is not enough — you also need to know what you are allowed to do.",
        "lead": "Authentication answers the \"who?\" question. Authorization for \"what?\" You can be logged in and not have rights to a resource — which is why you need policies, not conditions scattered across views.",
        "level": "advanced",
        "minutes": 14,
        "objectives": [
            "Distinguish gate from politics",
            "Define a policy for the model and invoke it in the controller",
            "Use <code>can</code> in Blade and middleware",
            "Avoid information leakage via 403 and 404 codes"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Gate or politics?",
                "html": "<p><strong>Gate </strong> is a simple permission function, unrelated to the \"can user manage users?\" model. <strong>Policy </strong> is a class associated with the model, with <code>view</code>, <code>create</code>, <code>update</code>, <code>delete</code> and its own methods. For operations on a specific record, a policy is almost always better.</p><p>Laravel discovers policies by convention: <code>App\\Models\\Post</code> → <code>App\\Policies\\PostPolicy</code>. Methods receive a user and a model. If <code>before()</code> returns <code>true</code>, the rest of the methods are skipped — good for the administrator. Returning <code>null</code> in <code>before()</code> means \"I don't decide.\"</p><p>Authorization must be server-side. <code>@can</code> in Blade only hides the interface element. Middleware <code>can:update,post</code> checks permission before the controller, and <code>$this->authorize()</code> inside the method gives you more control over the context. Choose one strategy and be consistent.</p>"
            },
            {
                "kind": "code",
                "title": "Post Policy",
                "file": "app/Policies/PostPolicy.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Policies;\n\nuse App\\Models\\Post;\nuse App\\Models\\User;\n\nclass PostPolicy\n{\n    public function before(User $user, string $ability): ?bool\n    {\n        return $user->is_admin ? true : null;\n    }\n\n    public function view(User $user, Post $post): bool\n    {\n        return $post->status === 'published' || $post->user_id === $user->id;\n    }\n\n    public function create(User $user): bool\n    {\n        return $user->hasVerifiedEmail();\n    }\n\n    public function update(User $user, Post $post): bool\n    {\n        return $user->id === $post->user_id;\n    }\n\n    public function delete(User $user, Post $post): bool\n    {\n        return $user->id === $post->user_id && $post->status !== 'published';\n    }\n}",
                "notes": [
                    {
                        "label": "before()",
                        "text": "The administrator passes all checks. <code>null</code> means no decision, so Laravel will check the specific method."
                    },
                    {
                        "label": "view()",
                        "text": "Everyone can see the published post; sketch only author. The rule applies to a specific record, so it belongs to the policy."
                    },
                    {
                        "label": "create()",
                        "text": "Permission without model. In the call you provide the class: <code>Gate::allows('create', Post::class)</code>."
                    },
                    {
                        "label": "update()",
                        "text": "Compares the owner. Don't trust <code>user_id</code> from the form — the model comes from the binding."
                    },
                    {
                        "label": "delete()",
                        "text": "The author can only delete the draft. The published post requires archiving. A policy expresses a business rule in one place."
                    }
                ],
                "note": "The policy should not make inquiries or send emails. It is intended to be a quick, clean decision based on data already available in the model and user."
            },
            {
                "kind": "code",
                "title": "Authorization in controller and view",
                "file": "app/Http/Controllers/PostController.php",
                "lang": "php",
                "code": "public function update(UpdatePostRequest $request, Post $post)\n{\n    $this->authorize('update', $post);\n\n    $post->update($request->validated());\n\n    return back()->with('status', 'Saved.');\n}\n\npublic function destroy(Post $post)\n{\n    $this->authorize('delete', $post);\n\n    $post->delete();\n\n    return redirect()->route('posts.index');\n}",
                "notes": [
                    {
                        "label": "authorize('update', $post)",
                        "text": "Runs <code>PostPolicy::update()</code>. Lack of permission means 403 and method abort."
                    },
                    {
                        "label": "authorize('delete', $post)",
                        "text": "Check before deletion. Even if the button is hidden in the UI, the endpoint must be protected."
                    },
                    {
                        "label": "No manual if",
                        "text": "Do not write <code>if ($post->user_id !== auth()->id()) abort(403)</code> in every controller. The policy is testable and consistent."
                    }
                ],
                "note": "In Laravel you can also use middleware <code>can:update,post</code> in the route. Then authorization happens before the controller, but you lose the ability to conditional behavior inside the method."
            },
            {
                "kind": "table",
                "title": "Ways to check permissions",
                "head": [
                    "Place",
                    "Syntax",
                    "Application"
                ],
                "rows": [
                    [
                        "Controller",
                        "<code>$this->authorize('update', $post)</code>",
                        "Most common, full control."
                    ],
                    [
                        "Route middleware",
                        "<code>->middleware('can:update,post')</code>",
                        "Check before entering the method."
                    ],
                    [
                        "Blade",
                        "<code>@can('update', $post)</code>",
                        "Hiding actions in the UI."
                    ],
                    [
                        "Gate",
                        "<code>Gate::allows('manage-users')</code>",
                        "Permission without model."
                    ],
                    [
                        "FormRequest",
                        "<code>$this->user()->can(...)</code>",
                        "Input authorization before validation."
                    ],
                    [
                        "Test",
                        "<code>$this->actingAs($user)->get(...)</code>",
                        "403 Scenario Review."
                    ]
                ],
                "note": "Select one layer for a given rule. If you check the same in middleware, controller and FormRequest, it's easy to get confused."
            },
            {
                "kind": "callout",
                "tone": "why",
                "title": "403 or 404?",
                "html": "<p>If the user is not allowed to know that the resource exists, return a 404. If the user is allowed to know but cannot act, return a 403. In practice, private resources are often better masked as a 404 to avoid revealing identifiers. The policy might return <code>false</code> and the controller might return <code>abort(404)</code>. Consistency is more important than one specific choice.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Gate is for general permissions, policy is for models.",
                    "The policy must be invoked on the server side.",
                    "<code>@can</code> hides the UI, does not protect the endpoint.",
                    "Admin by <code>before()</code>, not by copying terms."
                ]
            }
        ]
    },
    {
        "id": "m07-l4",
        "module": "m07",
        "title": "Application security in practice",
        "summary": "OWASP in Laravel: what the framework does for you and what you need to remember.",
        "lead": "Laravel protects against many classes of attacks by default, but not against design flaws. Security is a set of layers: framework, configuration, application code and operations.",
        "level": "advanced",
        "minutes": 15,
        "objectives": [
            "Map common OWASP risks to Laravel mechanisms",
            "Recognize where the framework fails to protect against error",
            "Configure secure cookies, sessions and headers",
            "Avoid leaking secrets and data in production"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "The framework protects against classes of errors, not against decisions",
                "html": "<p>Laravel escapes Blade, adds CSRF, uses prepared statements, hashes passwords and offers policies. That's a lot. But you can still give away someone else's resource due to lack of scope, disable CSRF for convenience, insert data into SQL via <code>DB::raw</code>, or expose <code>.env</code> via bad docroot. Security is not a list of functions, but discipline at every point of contact with data.</p><p>The most important rules: do not trust the input, enforce permissions on the server side, do not disclose error details, keep secrets outside the code, update dependencies. In production, <code>APP_DEBUG=false</code>, HTTPS, secure cookies, rate limiting and backups are not \"nice to have\", but a condition of basic hygiene.</p><p>Security is a process. The new feature means a new attack surface. Code review should cover permissions, validation, queries and file handling — not just code style.</p>"
            },
            {
                "kind": "table",
                "title": "Risk → protection mechanism",
                "head": [
                    "Risk",
                    "How Laravel protects",
                    "Where you need to be careful"
                ],
                "rows": [
                    [
                        "SQL injection",
                        "Prepared statements in Eloquent and query builder",
                        "<code>DB::raw</code>, <code>orderByRaw</code>, column names from the user."
                    ],
                    [
                        "XSS",
                        "Escaping <code>{{ }}</code> in Blade",
                        "<code>{!! !!}</code>, data in JS attributes, HTML sanitization."
                    ],
                    [
                        "CSRF",
                        "Token <code>@csrf</code> and middleware VerifyCsrfToken",
                        "Disabling for APIs or webhooks without alternate verification."
                    ],
                    [
                        "Mass assignment",
                        "<code>$fillable</code> / <code>$guarded</code>",
                        "Using <code>$request->all()</code>, a permissions field on a form."
                    ],
                    [
                        "IDOR",
                        "Policies and scoped binding",
                        "No authorization after downloading the model."
                    ],
                    [
                        "Open redirect",
                        "No automatic trust in <code>redirect()->to()</code>",
                        "Redirects to URL from request parameter."
                    ],
                    [
                        "File upload",
                        "Validation <code>image</code>, <code>mimes</code>, <code>max</code>",
                        "Executable files, original names, public storage."
                    ],
                    [
                        "Session hijacking",
                        "Encrypted cookies, session regeneration",
                        "No HTTPS, too long to live, shared domains."
                    ],
                    [
                        "Brute force",
                        "Rate limiting",
                        "No limit on logins and password resets."
                    ],
                    [
                        "Secrets leak",
                        "<code>.env</code> outside repo",
                        "Debug in production, logs with tokens, public storage."
                    ]
                ],
                "note": "Each line is where the framework gives you a tool, but the use is up to you. Security is not automatic."
            },
            {
                "kind": "code",
                "title": "Secure production configuration",
                "file": ".env (production)",
                "lang": "bash",
                "code": "APP_ENV=production\nAPP_DEBUG=false\nAPP_URL=https://example.com\n\nSESSION_DRIVER=redis\nSESSION_SECURE_COOKIE=true\nSESSION_SAME_SITE=lax\nSESSION_HTTP_ONLY=true\n\nLOG_CHANNEL=stack\nLOG_LEVEL=warning",
                "notes": [
                    {
                        "label": "APP_DEBUG=false",
                        "text": "Without this, the user will see stack trace, paths and configuration fragments. This is one of the most common causes of leakage."
                    },
                    {
                        "label": "SESSION_SECURE_COOKIE=true",
                        "text": "Cookie sent only over HTTPS. Requires a certificate — without it, login will not work."
                    },
                    {
                        "label": "SESSION_SAME_SITE=lax",
                        "text": "Limits cookie sending in cross-site requests. For a typical application, this is a good default choice."
                    },
                    {
                        "label": "SESSION_HTTP_ONLY=true",
                        "text": "Blocks access to the cookie from JavaScript, making session stealing via XSS more difficult."
                    },
                    {
                        "label": "LOG_LEVEL=warning",
                        "text": "Don't log everything in production. Excessive logs increase costs and the risk of data leakage."
                    }
                ],
                "note": "Don't paste secrets into your code or repository. Use environment variables or a secret manager in your pipeline."
            },
            {
                "kind": "code",
                "title": "Signed URL instead of public ID",
                "file": "app/Http/Controllers/InvoiceController.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Http\\Controllers;\n\nuse App\\Models\\Invoice;\nuse Illuminate\\Support\\Facades\\URL;\n\nclass InvoiceController extends Controller\n{\n    public function link(Invoice $invoice): string\n    {\n        return URL::temporarySignedRoute(\n            'invoices.download',\n            now()->addMinutes(30),\n            ['invoice' => $invoice],\n        );\n    }\n\n    public function download(Invoice $invoice)\n    {\n        abort_unless(request()->hasValidSignature(), 403);\n\n        return $invoice->download();\n    }\n}",
                "notes": [
                    {
                        "label": "temporarySignedRoute",
                        "text": "Creates a URL with a signature and expiration date. It cannot be guessed or modified without invalidating the signature."
                    },
                    {
                        "label": "hasValidSignature",
                        "text": "Checks the signature and validity period. This is an alternative to a public file link."
                    },
                    {
                        "label": "30 minutes",
                        "text": "Short lifetime limits the effects of link leakage. Use even shorter deadlines for sensitive files."
                    }
                ],
                "note": "A signed URL does not replace authorization if the document is intended to be accessible only to the owner. You can link your signature to your policy."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "Don't disable CSRF \"because API\"",
                "html": "<p>The Bearer token API does not need CSRF because the browser does not automatically attach the token. But a web endpoint based on a session cookie still needs one. Disabling CSRF for an entire group of routes, including forms, opens the door to requests from other sites. If you have a webhook, verify the vendor's signature, not just disable the middleware.</p>"
            },
            {
                "kind": "checklist",
                "title": "Minimal audit before implementation",
                "items": [
                    "Each state-changing endpoint has authorization and a CSRF (or token).",
                    "All queries with user data use bindings.",
                    "HTML content from the user is sanitized before <code>{!! !!}</code>.",
                    "The production has <code>APP_DEBUG=false</code>, HTTPS and secure cookies.",
                    "Login and password reset have rate limiting.",
                    "Secrets are not in the repository or in the logs."
                ]
            }
        ]
    }
]);
