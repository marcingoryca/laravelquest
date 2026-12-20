/* LaravelQuest — moduł 11 (EN) */
window.LQ_EN = window.LQ_EN || {};
window.LQ_EN.lessons = window.LQ_EN.lessons || [];
window.LQ_EN.lessons.push.apply(window.LQ_EN.lessons, [
    {
        "id": "m11-l1",
        "module": "m11",
        "title": "Vite and asset management",
        "summary": "Dev server, production build and file versioning without manual work.",
        "lead": "Laravel doesn't enforce a single frontend, but it does enforce some way of delivering CSS and JS. Vite replaced Mix: it gives fast HMR in development and optimized build in production.",
        "level": "core",
        "minutes": 12,
        "objectives": [
            "Configure Vite and connect assets via <code>@vite</code>",
            "Start development mode and production build",
            "Safely use <code>VITE_</code> variables",
            "Understand manifest and cache busting"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Two modes, one entry point",
                "html": "<p>In developer mode, Vite starts the server with HMR. Changing CSS or JS refreshes the module without fully reloading the page. Laravel detects that the dev server is running and generates appropriate tags. In production, Vite builds files to <code>public/build</code> and creates a manifest with names containing the hash.</p><p>The <code>@vite([...])</code> directive accepts source paths, not output file paths. You place it once in the layout. Vite will add CSS and JS itself, and in production it will read the manifest and generate the correct URLs. A hash in the filename solves the browser cache problem: a new version means a new name.</p><p>Frontend environment variables must start with <code>VITE_</code> and are built into the bundle. This means they are public. Never put secrets, private keys or administrative tokens there. The secret stays on the server side.</p>"
            },
            {
                "kind": "code",
                "title": "Vite Configuration",
                "file": "vite.config.js",
                "lang": "js",
                "code": "import { defineConfig } from 'vite';\nimport laravel from 'laravel-vite-plugin';\nimport tailwindcss from '@tailwindcss/vite';\n\nexport default defineConfig({\n    plugins: [\n        laravel({\n            input: [\n                'resources/css/app.css',\n                'resources/js/app.js',\n            ],\n            refresh: [\n                'resources/views/**',\n                'routes/**',\n            ],\n        }),\n        tailwindcss(),\n    ],\n});",
                "notes": [
                    {
                        "label": "input",
                        "text": "List of sources to be included in the build. Each file is an entry point; imports inside are combined."
                    },
                    {
                        "label": "refresh",
                        "text": "Files that need to be changed to refresh the browser in dev mode. The views and trails are a good choice."
                    },
                    {
                        "label": "tailwindcss()",
                        "text": "Tailwind Plugin 4. If you are not using Tailwind, remove this line and dependency."
                    },
                    {
                        "label": "laravel()",
                        "text": "Plugin integrates Vite with Laravel: manifest, HMR and public paths."
                    }
                ],
                "note": "Do not add files to <code>input</code> that are not imported elsewhere. Each entry point increases the number of requests and complicates the build."
            },
            {
                "kind": "code",
                "title": "Connection in layout",
                "file": "resources/views/layouts/app.blade.php",
                "lang": "blade",
                "code": "<head>\n    <meta charset=\"utf-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n\n    @vite(['resources/css/app.css', 'resources/js/app.js'])\n</head>",
                "notes": [
                    {
                        "label": "@vite",
                        "text": "In dev it generates tags for the Vite server, in production for files from the manifest. Do not add <code>&lt;script src=\"/build/...\"></code> manually."
                    },
                    {
                        "label": "Order",
                        "text": "CSS before JS. Vite will still retain the dependencies, but readability is important."
                    },
                    {
                        "label": "No CDN",
                        "text": "Assets are served locally. For libraries, use npm, not random links from CDN."
                    }
                ],
                "note": "If you see the \"Vite manifest not found\" error in production, you did not run <code>npm run build</code> or the build was in the wrong directory."
            },
            {
                "kind": "terminal",
                "title": "Duty cycle",
                "entries": [
                    {
                        "cmd": "npm install",
                        "out": "added 142 packages, and audited 143 packages in 3s"
                    },
                    {
                        "cmd": "npm run dev",
                        "out": "VITE v6.0.0  ready in 312 ms\n➜  Local:   http://localhost:5173/\n➜  press h + enter to show help"
                    },
                    {
                        "cmd": "npm run build",
                        "out": "vite v6.0.0 building for production...\n✓ 42 modules transformed.\ndist/assets/app-C3f9a1.js   18.42 kB │ gzip: 6.21 kB\n✓ built in 1.24s"
                    }
                ],
                "note": "In production, you run <code>npm ci && npm run build</code> in the pipeline. The <code>node_modules</code> directory is not deployed."
            },
            {
                "kind": "table",
                "title": "Where everything goes",
                "head": [
                    "Path",
                    "Role",
                    "Public?"
                ],
                "rows": [
                    [
                        "<code>resources/css</code>",
                        "CSS sources",
                        "No"
                    ],
                    [
                        "<code>resources/js</code>",
                        "JS sources",
                        "No"
                    ],
                    [
                        "<code>public/build</code>",
                        "Vite build result",
                        "Yes"
                    ],
                    [
                        "<code>public/images</code>",
                        "Static images",
                        "Yes"
                    ],
                    [
                        "<code>storage/app/public</code>",
                        "Uploads via storage:link",
                        "Yes, via link"
                    ],
                    [
                        "<code>public/hot</code>",
                        "Server dev tag",
                        "Locally only"
                    ],
                    [
                        "<code>vite.config.js</code>",
                        "Build configuration",
                        "No"
                    ]
                ],
                "note": "Do not edit files in <code>public/build</code>. They are generated and will be overwritten in the next build."
            },
            {
                "kind": "callout",
                "tone": "warn",
                "title": "VITE_ is not a secret",
                "html": "<p>Everything that goes into the bundle is visible in the browser. <code>VITE_API_KEY</code> is not a secret, but a public identifier. Private keys, server tokens and passwords stay in <code>.env</code> on the server side and are never imported into JS. If the key must be used in a browser, it must be limited by domain and permissions.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Vite works differently in dev and production.",
                    "@vite points to sources, not output files.",
                    "Hash in filename resolves cache.",
                    "VITE_ variables are public."
                ]
            }
        ]
    },
    {
        "id": "m11-l2",
        "module": "m11",
        "title": "Livewire: interactivity without SPA",
        "summary": "Server-side components that behave like a dynamic frontend.",
        "lead": "Livewire allows you to build interactive fragments without writing a separate API and SPA client. The state lives on the server and the browser sends updates. It's not magic — it's HTTP requests and HTML diffs.",
        "level": "core",
        "minutes": 14,
        "objectives": [
            "Create a Livewire component with properties and actions",
            "Bind form fields with <code>wire:model</code>",
            "Validate data in the component",
            "Know when Livewire is enough and when SPA is needed"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Status on the server",
                "html": "<p>The Livewire component is a PHP class and a Blade view. Public properties are state that the browser synchronizes with the server. Actions (<code>save()</code>, <code>increment()</code>) invoke the server-side method and Livewire sends back the updated HTML. You don't need to write an API endpoint or a separate store.</p><p><code>wire:model</code> associates a field with a property. By default, synchronization occurs on change (debounce), and <code>wire:model.live</code> forces the request immediately. Each such request is a round-trip to the server. This can be expensive for large forms and frequent changes — use <code>.debounce</code> and <code>.blur</code> wisely.</p><p>Livewire is great for panels, forms, tables with filters, and simple interactions. It does not replace a SPA application where you need offline, complex client state or instant response without network. Choice is a compromise, not a religion.</p>"
            },
            {
                "kind": "code",
                "title": "Search engine component",
                "file": "app/Livewire/PostSearch.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Livewire;\n\nuse App\\Models\\Post;\nuse Livewire\\Component;\nuse Livewire\\WithPagination;\n\nclass PostSearch extends Component\n{\n    use WithPagination;\n\n    public string $search = '';\n\n    public string $status = 'published';\n\n    protected function rules(): array\n    {\n        return [\n            'search' => ['nullable', 'string', 'max:80'],\n            'status' => ['required', 'in:draft,published,archived'],\n        ];\n    }\n\n    public function updatingSearch(): void\n    {\n        $this->resetPage();\n    }\n\n    public function render()\n    {\n        $this->validate();\n\n        $posts = Post::query()\n            ->when($this->search, fn ($q, $search) => $q->where('title', 'like', \"%{$search}%\"))\n            ->where('status', $this->status)\n            ->latest()\n            ->paginate(10);\n\n        return view('livewire.post-search', compact('posts'));\n    }\n}",
                "notes": [
                    {
                        "label": "public $search",
                        "text": "Public status is synchronized with the browser. Don't keep secrets or entire models here."
                    },
                    {
                        "label": "rules()",
                        "text": "Server-side validation. Livewire may show errors in the view, but the rules are still enforced."
                    },
                    {
                        "label": "updatingSearch()",
                        "text": "Hook before updating properties. Resets pagination so that results do not start from a non-existent page."
                    },
                    {
                        "label": "when(...)",
                        "text": "Conditional filter. When search is empty, the query does not add <code>where</code>."
                    },
                    {
                        "label": "render()",
                        "text": "Returns a view with data. Livewire will re-render it after each action."
                    }
                ],
                "note": "Do not perform heavy queries on <code>render()</code> without cache or limit. Any change to a field can trigger a render."
            },
            {
                "kind": "code",
                "title": "Livewire component view",
                "file": "resources/views/livewire/post-search.blade.php",
                "lang": "blade",
                "code": "<div>\n    <input\n        type=\"search\"\n        wire:model.live.debounce.300ms=\"search\"\n        placeholder=\"Search posts...\"\n        class=\"input\"\n    >\n\n    <select wire:model.live=\"status\" class=\"input\">\n        <option value=\"published\">Opublikowane</option>\n        <option value=\"draft\">Szkice</option>\n        <option value=\"archived\">Archiwum</option>\n    </select>\n\n    @error('search')\n        <p class=\"error\">{{ $message }}</p>\n    @enderror\n\n    <ul>\n        @forelse ($posts as $post)\n            <li wire:key=\"post-{{ $post->id }}\">\n                <a href=\"{{ route('posts.show', $post) }}\">{{ $post->title }}</a>\n            </li>\n        @empty\n            <li>No results.</li>\n        @endforelse\n    </ul>\n\n    {{ $posts->links() }}\n</div>",
                "notes": [
                    {
                        "label": "wire:model.live.debounce.300ms",
                        "text": "Sends the request 300 ms after the last change. <code>.live</code> forces updates on an ongoing basis."
                    },
                    {
                        "label": "wire:model.live",
                        "text": "Select updates immediately after change. For filters this is usually desirable."
                    },
                    {
                        "label": "@error",
                        "text": "Shows a property validation error. Livewire integrates with Laravel's bug system."
                    },
                    {
                        "label": "wire:key",
                        "text": "The stable key of the list item. Helps Livewire distinguish items correctly when reordering."
                    },
                    {
                        "label": "$posts->links()",
                        "text": "Livewire pagination. Links work without reloading the page."
                    }
                ],
                "note": "Do not set <code>.live</code> on every field on a large form. Every request costs money; Validation on submit is often enough."
            },
            {
                "kind": "table",
                "title": "Livewire in practice",
                "head": [
                    "Item",
                    "Role",
                    "Note"
                ],
                "rows": [
                    [
                        "<code>public</code> property",
                        "Component status",
                        "Synchronized with the client."
                    ],
                    [
                        "<code>wire:model</code>",
                        "Binding the field",
                        "Default after change; <code>.live</code> immediately."
                    ],
                    [
                        "Public action",
                        "Method called from UI",
                        "Can take parameters."
                    ],
                    [
                        "<code>wire:click</code>",
                        "Call the action",
                        "Use on buttons, not non-ARIA divs."
                    ],
                    [
                        "<code>wire:key</code>",
                        "The identity of the element in the loop",
                        "Required for lists."
                    ],
                    [
                        "<code>wire:poll</code>",
                        "Polling the server",
                        "Don't overuse; is HTTP traffic."
                    ],
                    [
                        "<code>wire:loading</code>",
                        "Charging status",
                        "Good for UX with slow requests."
                    ]
                ],
                "note": "Livewire doesn't stop you from thinking about performance. Each action is an HTTP request, state serialization, and HTML render."
            },
            {
                "kind": "callout",
                "tone": "why",
                "title": "Livewire shortens the distance between the backend and the UI",
                "html": "<p>In a classic SPA you have to design the API, client, state and synchronization. In Livewire, the logic stays in PHP, close to models and validation. This is a huge advantage for the Laravel team. Price: each event is a round-trip and the status is public. It is not suitable for offline applications or very frequent interactions where every millisecond counts.</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Livewire keeps state on the server.",
                    "Each action is an HTTP request and a render.",
                    "<code>wire:model.live</code> is expensive — use debounce.",
                    "Livewire does not replace SPA in every situation."
                ]
            }
        ]
    },
    {
        "id": "m11-l3",
        "module": "m11",
        "title": "Inertia.js: SPA without API",
        "summary": "Routing on the Laravel side, components on the client side.",
        "lead": "Inertia combines server-based routing with a reactive frontend. You don't build a separate API — the controller returns a component and props. The client gets JSON, not HTML, but the addresses and controllers remain Laravel.",
        "level": "core",
        "minutes": 14,
        "objectives": [
            "Explain Inertia's operating model",
            "Return components via <code>Inertia::render()</code>",
            "Pass props and shared data",
            "Evaluate when Inertia is better than Livewire"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "One application, two environments",
                "html": "<p>In Inertia, the browser sends a request to Laravel. The controller returns <code>Inertia::render('Posts/Index', ['posts' => $posts])</code>. On first input, Laravel returns HTML with data embedded in the <code>data-page</code> attribute. Subsequent navigations are intercepted by the Inertia client and download only JSON with new props, without a full reload.</p><p>There is no <code>routes/api.php</code> for your own frontend. Routing, middleware, authorization and validation remain on Laravel's side. Vue/React components are responsible for the UI. This reduces the number of layers, but requires knowledge of the frontend framework and Vite build.</p><p>Inertia has an SSR mode that renders the first page on the server side. This improves SEO and first painting, but complicates deployment (an additional Node process). For applications behind a login, SSR is often not needed.</p>"
            },
            {
                "kind": "code",
                "title": "Controller returning the Inertia page",
                "file": "app/Http/Controllers/PostController.php",
                "lang": "php",
                "code": "<?php\n\nnamespace App\\Http\\Controllers;\n\nuse App\\Models\\Post;\nuse Inertia\\Inertia;\n\nclass PostController extends Controller\n{\n    public function index()\n    {\n        return Inertia::render('Posts/Index', [\n            'posts' => Post::query()\n                ->with('author:id,name')\n                ->latest()\n                ->paginate(12),\n            'filters' => request()->only('search'),\n        ]);\n    }\n\n    public function show(Post $post)\n    {\n        return Inertia::render('Posts/Show', [\n            'post' => $post->load('author', 'tags'),\n        ]);\n    }\n}",
                "notes": [
                    {
                        "label": "Inertia::render",
                        "text": "The first argument is the name of the frontend component, the second — the props passed to it."
                    },
                    {
                        "label": "Paginator",
                        "text": "Inertia understands the Laravel paginator and passes the data and links to the client."
                    },
                    {
                        "label": "filters",
                        "text": "Only selected parameters go to the frontend. Don't forward the entire request."
                    },
                    {
                        "label": "load(...)",
                        "text": "Eager loading before serialization. Inertia does not do this automatically."
                    }
                ],
                "note": "Do not return unmapped models if they contain sensitive data. Use API Resource or an explicit props array."
            },
            {
                "kind": "code",
                "title": "Vue component with form",
                "file": "resources/js/Pages/Posts/Create.vue",
                "lang": "vue",
                "code": "<script setup>\nimport { useForm } from '@inertiajs/vue3';\n\nconst form = useForm({\n    title: '',\n    body: '',\n});\n\nfunction submit() {\n    form.post('/posts', {\n        onSuccess: () => form.reset(),\n    });\n}\n</script>\n\n<template>\n    <form @submit.prevent=\"submit\">\n        <input v-model=\"form.title\" type=\"text\">\n        <p v-if=\"form.errors.title\">{{ form.errors.title }}</p>\n\n        <textarea v-model=\"form.body\"></textarea>\n        <p v-if=\"form.errors.body\">{{ form.errors.body }}</p>\n\n        <button type=\"submit\" :disabled=\"form.processing\">Zapisz</button>\n    </form>\n</template>",
                "notes": [
                    {
                        "label": "useForm",
                        "text": "Inertia provides a helper for form status, errors and processing status."
                    },
                    {
                        "label": "form.post",
                        "text": "Sends a request to Laravel. On success, Inertia will reload props, without full navigation."
                    },
                    {
                        "label": "form.errors",
                        "text": "Validation errors from the server. You don't have to build your own mechanism."
                    },
                    {
                        "label": "form.processing",
                        "text": "Disables the button during a request. Good for UX and preventing duplicates."
                    }
                ],
                "note": "CSRF is supported by Laravel and the Inertia client. You don't have to manually add a token to every request, but don't disable the middleware."
            },
            {
                "kind": "table",
                "title": "Selecting the frontend layer",
                "head": [
                    "Approach",
                    "Advantages",
                    "When to choose"
                ],
                "rows": [
                    [
                        "Blade + Alpine",
                        "The simplest, little JS, quick start",
                        "CRUD applications, small interactions."
                    ],
                    [
                        "Livewire",
                        "State of the art in PHP, little JS, quick iterations",
                        "Panels, forms, tables."
                    ],
                    [
                        "Inertia + Vue/React",
                        "SPA without a separate API, Laravel routing",
                        "Teams familiar with Vue/React, complex UI."
                    ],
                    [
                        "Separate API + SPA",
                        "Full separation, many customers",
                        "Mobile apps, public API, large frontend team."
                    ],
                    [
                        "Static frontend + API",
                        "CDN, independent deployment",
                        "Marketing, documentation, separate team."
                    ]
                ],
                "note": "Don't choose SPA if Blade will do. Each layer has a cost of maintenance, builds and integration errors."
            },
            {
                "kind": "callout",
                "tone": "why",
                "title": "Inertia does not remove complexity",
                "html": "<p>Inertia simplifies integration because you don't have a separate API and HTTP client. However, you still have two environments: PHP and JavaScript. You still need to think about props, serialization, errors, and performance. This is a good compromise for teams that want a SPA without a dual data model. It is not a shortcut to \"frontend without knowing anything about frontend\".</p>"
            },
            {
                "kind": "recap",
                "title": "Key takeaways",
                "items": [
                    "Inertia uses Laravel routing but renders client components.",
                    "Props are a contract — do not ship entire models unchecked.",
                    "Forms have out-of-the-box error and status support.",
                    "Inertia is a compromise, not a universal best choice."
                ]
            }
        ]
    },
    {
        "id": "m11-l4",
        "module": "m11",
        "title": "Alpine, Tailwind and stack selection",
        "summary": "Small tools for small problems and a conscious decision about the rest.",
        "lead": "Not every interaction requires a SPA. Alpine can handle dropdown, modal and toggle in several attributes. Tailwind organizes your styling. Together they provide a light frontend without a build complex like an application.",
        "level": "core",
        "minutes": 13,
        "objectives": [
            "Use Alpine base directives",
            "Style components with Tailwind without duplication",
            "Match the stack to the complexity of the interface",
            "Maintain accessibility and progressive improvement"
        ],
        "blocks": [
            {
                "kind": "prose",
                "title": "Alpine is the local state",
                "html": "<p>Alpine.js works at the tag level: <code>x-data</code> defines state, <code>x-show</code> toggles visibility, <code>x-on</code> binds events, and <code>x-bind</code> attributes. There is no global store or routing. This is perfect for dropdowns, modals, tabs and simple forms. The code is close to HTML, so it's easy to see what it does.</p><p>Tailwind is a set of utility classes. Instead of writing your own CSS for each component, you compose classes in markup. In Laravel, Tailwind is often combined with Blade components so that repetitive variants do not diverge. This doesn't mean that every element has to have ten classes — components and <code>@apply</code> still make sense.</p><p>Accessibility is not optional. The modal should have <code>role=\"dialog\"</code>, <code>aria-modal</code>, escape escape and focus management. Dropdown should be keyboard operated. Alpine makes it easy to implement, but it doesn't do it automatically.</p>"
            },
            {
                "kind": "code",
                "title": "Modal in Alpine",
                "file": "resources/views/components/modal.blade.php",
                "lang": "blade",
                "code": "<div\n    x-data=\"{ open: false }\"\n    x-on:keydown.escape.window=\"open = false\"\n>\n    <button type=\"button\" x-on:click=\"open = true\">\n        Open details\n    </button>\n\n    <div\n        x-show=\"open\"\n        x-cloak\n        role=\"dialog\"\n        aria-modal=\"true\"\n        class=\"fixed inset-0 z-50 flex items-center justify-center bg-black/50\"\n    >\n        <div class=\"w-full max-w-lg rounded-xl bg-white p-6\">\n            <h2 class=\"text-lg font-semibold\">Details</h2>\n            <p class=\"mt-2 text-sm text-gray-600\">{{ $slot }}</p>\n\n            <button type=\"button\" x-on:click=\"open = false\">\n                Zamknij\n            </button>\n        </div>\n    </div>\n</div>",
                "notes": [
                    {
                        "label": "x-data",
                        "text": "Defines the local state of the component. <code>open</code> is private to this fragment."
                    },
                    {
                        "label": "x-on:keydown.escape.window",
                        "text": "Closes the modal with the escape key, even when the focus is elsewhere. Good for accessibility."
                    },
                    {
                        "label": "x-show + x-cloak",
                        "text": "Hides an element without removing it from the DOM. <code>x-cloak</code> prevents flashing before Alpine initialization."
                    },
                    {
                        "label": "role=\"dialog\"",
                        "text": "Informs assistive technologies about the window type. <code>aria-modal</code> indicates that the background is inactive."
                    },
                    {
                        "label": "Tailwind",
                        "text": "Utility classes build the layout and appearance without a separate CSS file. Separate repeatable variants into a component."
                    }
                ],
                "note": "A real modal should still move focus to the center and bring it back when closed. Alpine helps, but it needs to be implemented explicitly."
            },
            {
                "kind": "code",
                "title": "Alpine initialization in Vite",
                "file": "resources/js/app.js",
                "lang": "js",
                "code": "import Alpine from 'alpinejs';\n\nwindow.Alpine = Alpine;\n\nAlpine.start();",
                "notes": [
                    {
                        "label": "import Alpine",
                        "text": "Alpine is an npm dependency, not a CDN script. This keeps the version controlled."
                    },
                    {
                        "label": "Alpine.start()",
                        "text": "Initializes directives on the existing DOM. Call after import, before user interaction."
                    },
                    {
                        "label": "window.Alpine",
                        "text": "Useful for console debugging. Not required for operation."
                    }
                ],
                "note": "If you are using Livewire, Alpine is already included. Do not initialize the second copy because the directives may conflict."
            },
            {
                "kind": "table",
                "title": "When what stack",
                "head": [
                    "Complexity",
                    "Recommendation",
                    "Justification"
                ],
                "rows": [
                    [
                        "A page with several toggles",
                        "Blade + Alpine",
                        "The least code and dependencies."
                    ],
                    [
                        "Panel with filters and table",
                        "Livewire",
                        "State and validation stay in PHP."
                    ],
                    [
                        "Extensive SPA interface",
                        "Inertia + Vue/React",
                        "Components and reactivity without a separate API."
                    ],
                    [
                        "Many clients, mobile",
                        "API + SPA",
                        "Frontend-independent contract."
                    ],
                    [
                        "Landing page",
                        "Blade + Tailwind",
                        "Fast, SEO, little JS."
                    ],
                    [
                        "Offline application",
                        "SPA/PWA",
                        "Livewire requires a network."
                    ]
                ],
                "note": "The choice of stack should be based on the team, requirements and cost of maintenance. Out of fashion on Twitter."
            },
            {
                "kind": "callout",
                "tone": "tip",
                "title": "Progressive improvement still makes sense",
                "html": "<p>The form should work without JavaScript if possible. Alpine can add convenience, but it shouldn't be the only way to save your data. The button that sends the form via <code>fetch</code> without fallback is fragile. Blade + POST + redirect works everywhere and is easier to test.</p>"
            },
            {
                "kind": "checklist",
                "title": "Before you continue",
                "items": [
                    "Alpine is used for the local state, not the entire application.",
                    "Modal and dropdown have keyboard support.",
                    "Blade components reduce duplication of Tailwind classes.",
                    "The choice of stack is based on requirements, not fashion."
                ]
            }
        ]
    }
]);
