/* LaravelQuest — poziomy, moduły, etapy, zasady (EN) */
window.LQ_EN = window.LQ_EN || {};
window.LQ_EN.lessons = window.LQ_EN.lessons || [];
window.LQ_EN.levels = {
    "start": {
        "label": "Start",
        "tone": "start",
        "description": "Concepts and first decisions"
    },
    "core": {
        "label": "Core",
        "tone": "core",
        "description": "Everyday work with the framework"
    },
    "advanced": {
        "label": "Advanced",
        "tone": "advanced",
        "description": "Architecture and scale"
    },
    "prod": {
        "label": "Production",
        "tone": "prod",
        "description": "Quality, deployment and maintenance"
    }
};
window.LQ_EN.modules = [
    {
        "id": "m01",
        "num": "01",
        "title": "Foundations",
        "tagline": "Philosophy, structure, life cycle",
        "description": "What Laravel is and what it is not. What the design looks like, where the request goes and why conventions save decisions. Without it, the rest is just a collection of magical commands.",
        "outcome": "You understand the application architecture and where to look for answers.",
        "level": "start",
        "color": "#f59e0b",
        "icon": "sun",
        "tags": [
            "MVC",
            "artisan",
            "bootstrap",
            "life cycle"
        ]
    },
    {
        "id": "m02",
        "num": "02",
        "title": "Routing",
        "tagline": "Addresses, binding, groups",
        "description": "Routes are the public contract of the application. You'll learn to design addresses, bind models, group rules, and understand which middleware is really running on a given request.",
        "outcome": "You will design a clear and safe set of routes.",
        "level": "start",
        "color": "#f97316",
        "icon": "route",
        "tags": [
            "HTTP",
            "route model binding",
            "middleware",
            "resource"
        ]
    },
    {
        "id": "m03",
        "num": "03",
        "title": "Controllers and requests",
        "tagline": "Input, output, validation",
        "description": "The controller is supposed to coordinate, not do everything. You'll see how to receive data, return responses, redirect the user, and validate input in one, predictable place.",
        "outcome": "You will write thin controllers with hard validation at the application boundary.",
        "level": "core",
        "color": "#ea580c",
        "icon": "terminal",
        "tags": [
            "Request",
            "Response",
            "FormRequest",
            "validation"
        ]
    },
    {
        "id": "m04",
        "num": "04",
        "title": "Blade",
        "tagline": "Views, components, security",
        "description": "Presentation layer without business logic. Syntax, layouts, components and rules that protect against XSS. The Blade is simple, but easy to use carelessly.",
        "outcome": "You will build a consistent interface with safe escaping and components.",
        "level": "core",
        "color": "#d97706",
        "icon": "layout",
        "tags": [
            "templates",
            "components",
            "CSRF",
            "XSS"
        ]
    },
    {
        "id": "m05",
        "num": "05",
        "title": "Eloquent",
        "tagline": "Models, relationships, performance",
        "description": "Eloquent is not only about convenient queries. These are data mapping, relationships, model lifecycle and performance pitfalls. You will learn to use it consciously, not magically.",
        "outcome": "You model data without N+1 and understand when to use the query builder.",
        "level": "core",
        "color": "#b45309",
        "icon": "database",
        "tags": [
            "ORM",
            "relationships",
            "N+1",
            "casts",
            "scopes"
        ]
    },
    {
        "id": "m06",
        "num": "06",
        "title": "Database",
        "tagline": "Migrations, seeders, indexes",
        "description": "The database schema is part of the code. Migrations, factories, integrity, transactions and indexes — all to make environments reproducible and data consistent.",
        "outcome": "You manage schema and data in a versioned, repeatable process.",
        "level": "core",
        "color": "#ca8a04",
        "icon": "layers",
        "tags": [
            "migrations",
            "seeders",
            "transactions",
            "indexes"
        ]
    },
    {
        "id": "m07",
        "num": "07",
        "title": "Auth and security",
        "tagline": "Middleware, gates, OWASP",
        "description": "Authentication tells you who you are. Authorization — what you're allowed to do. In addition, middleware, CSRF, mass assignment and other mechanisms that must work together.",
        "outcome": "You will distinguish login from permissions and close typical gaps.",
        "level": "advanced",
        "color": "#c2410c",
        "icon": "shield",
        "tags": [
            "auth",
            "policies",
            "CSRF",
            "permissions"
        ]
    },
    {
        "id": "m08",
        "num": "08",
        "title": "Architecture",
        "tagline": "Container, providers, events",
        "description": "Laravel provides a DI container, providers, events and observers. They are tools, not obligations. You will see when to divide responsibilities and when not to add layers by force.",
        "outcome": "You design an application that can be tested and developed.",
        "level": "advanced",
        "color": "#92400e",
        "icon": "boxes",
        "tags": [
            "DI",
            "providers",
            "events",
            "actions"
        ]
    },
    {
        "id": "m09",
        "num": "09",
        "title": "Queues and cache",
        "tagline": "Jobs, scheduler, locks",
        "description": "Hard work shouldn't block the answer. Queues, recurring tasks, caches and atomic locks — with rules that determine reliability under load.",
        "outcome": "You will move expensive work into the background and consciously cache data.",
        "level": "advanced",
        "color": "#eab308",
        "icon": "zap",
        "tags": [
            "queues",
            "Horizon",
            "scheduler",
            "cache"
        ]
    },
    {
        "id": "m10",
        "num": "10",
        "title": "API and integrations",
        "tagline": "Sanctum, resources, HTTP",
        "description": "API is a contract that lives longer than the frontend. Tokens, response shape, pagination, timeouts, retry and webhooks. Interface design, not just endpoints.",
        "outcome": "You will build stable APIs and resilient external integrations.",
        "level": "advanced",
        "color": "#f59e0b",
        "icon": "cloud",
        "tags": [
            "Sanctum",
            "API Resources",
            "HTTP Client",
            "webhooks"
        ]
    },
    {
        "id": "m11",
        "num": "11",
        "title": "Frontend",
        "tagline": "Vite, Livewire, Inertia",
        "description": "Laravel does not impose a single frontend. Vite, Blade with Alpine, Livewire or Inertia — each choice has a cost. You will learn to choose a tool for the problem.",
        "outcome": "You will consciously choose the frontend stack and connect assets.",
        "level": "core",
        "color": "#fb923c",
        "icon": "layout",
        "tags": [
            "Vite",
            "Livewire",
            "Inertia",
            "Alpine"
        ]
    },
    {
        "id": "m12",
        "num": "12",
        "title": "Quality and production",
        "tagline": "Tests, debug, implementation",
        "description": "The application running locally is just the beginning. Tests, diagnostic tools, build, production cache, queues, scheduler and monitoring — full delivery cycle.",
        "outcome": "You will implement and maintain the application in a repeatable manner.",
        "level": "prod",
        "color": "#a16207",
        "icon": "rocket",
        "tags": [
            "tests",
            "Telescope",
            "deploy",
            "Octane"
        ]
    }
];
window.LQ_EN.stages = [
    {
        "id": "s1",
        "num": "01",
        "title": "Understand the foundation",
        "subtitle": "How Laravel thinks",
        "description": "First the mental model: request, routing, project structure and conventions. Only then commands and code.",
        "modules": [
            "m01",
            "m02"
        ],
        "icon": "sun"
    },
    {
        "id": "s2",
        "num": "02",
        "title": "Everyday work",
        "subtitle": "Controllers, views, data",
        "description": "Application core: requests, validation, Blade, Eloquent and database. This is where you will spend most of your time on the actual project.",
        "modules": [
            "m03",
            "m04",
            "m05",
            "m06"
        ],
        "icon": "code"
    },
    {
        "id": "s3",
        "num": "03",
        "title": "Scale and security",
        "subtitle": "Permissions, architecture, background",
        "description": "The application is growing. You need to distribute responsibilities, protect resources, and move hard work beyond the request cycle.",
        "modules": [
            "m07",
            "m08",
            "m09"
        ],
        "icon": "shield"
    },
    {
        "id": "s4",
        "num": "04",
        "title": "Delivery",
        "subtitle": "API, frontend, production",
        "description": "External contract, client layer and operations. The application comes out of the local environment and must be predictable.",
        "modules": [
            "m10",
            "m11",
            "m12"
        ],
        "icon": "rocket"
    }
];
window.LQ_EN.guidelines = [
    {
        "icon": "bookOpen",
        "title": "Pure theory",
        "text": "Each lesson explains the mechanism, consequences and context of the decision. No simulator and no artificial tasks."
    },
    {
        "icon": "code",
        "title": "Examples with comments",
        "text": "The code shows the intent. Below each example you will find a description of what each element does and why."
    },
    {
        "icon": "terminal",
        "title": "Practice outside the platform",
        "text": "Copy the example into your own project, run it locally and check the results. The platform intentionally does not emulate this."
    }
];
