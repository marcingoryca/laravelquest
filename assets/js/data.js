/* LaravelQuest — model ścieżki nauki i wspólne helpery */
(function (global) {
    'use strict';

    var LQ = global.LARAVELQUEST = global.LARAVELQUEST || {};
    LQ.lessons = LQ.lessons || [];
    LQ.version = '1.0';

    LQ.levels = {
        start: { label: 'Start', tone: 'start', description: 'Pojęcia i pierwsze decyzje' },
        core: { label: 'Rdzeń', tone: 'core', description: 'Codzienna praca z frameworkiem' },
        advanced: { label: 'Zaawansowane', tone: 'advanced', description: 'Architektura i skala' },
        prod: { label: 'Produkcja', tone: 'prod', description: 'Jakość, wdrożenie, utrzymanie' }
    };

    LQ.modules = [
        {
            id: 'm01',
            num: '01',
            title: 'Fundamenty',
            tagline: 'Filozofia, struktura, cykl życia',
            description: 'Czym Laravel jest, a czym nie jest. Jak wygląda projekt, którędy przechodzi żądanie i dlaczego konwencje oszczędzają decyzje. Bez tego reszta bywa zbiorem magicznych komend.',
            outcome: 'Rozumiesz architekturę aplikacji i wiesz, gdzie szukać odpowiedzi.',
            level: 'start',
            color: '#f59e0b',
            icon: 'sun',
            tags: ['MVC', 'artisan', 'bootstrap', 'cykl życia']
        },
        {
            id: 'm02',
            num: '02',
            title: 'Routing',
            tagline: 'Adresy, binding, grupy',
            description: 'Trasy to publiczny kontrakt aplikacji. Nauczysz się projektować adresy, wiązać modele, grupować reguły i rozumieć, które middleware naprawdę działa na danym żądaniu.',
            outcome: 'Zaprojektujesz czytelny i bezpieczny zestaw tras.',
            level: 'start',
            color: '#f97316',
            icon: 'route',
            tags: ['HTTP', 'route model binding', 'middleware', 'resource']
        },
        {
            id: 'm03',
            num: '03',
            title: 'Kontrolery i żądania',
            tagline: 'Wejście, wyjście, walidacja',
            description: 'Kontroler ma koordynować, nie wszystko robić. Zobaczysz, jak odbierać dane, zwracać odpowiedzi, przekierowywać użytkownika i walidować wejście w jednym, przewidywalnym miejscu.',
            outcome: 'Napiszesz cienkie kontrolery z twardą walidacją na granicy aplikacji.',
            level: 'core',
            color: '#ea580c',
            icon: 'terminal',
            tags: ['Request', 'Response', 'FormRequest', 'walidacja']
        },
        {
            id: 'm04',
            num: '04',
            title: 'Blade',
            tagline: 'Widoki, komponenty, bezpieczeństwo',
            description: 'Warstwa prezentacji bez logiki biznesowej. Składnia, layouty, komponenty i reguły, które chronią przed XSS. Blade jest prosty, ale łatwo użyć go niedbale.',
            outcome: 'Zbudujesz spójny interfejs z bezpiecznym escapingiem i komponentami.',
            level: 'core',
            color: '#d97706',
            icon: 'layout',
            tags: ['szablony', 'komponenty', 'CSRF', 'XSS']
        },
        {
            id: 'm05',
            num: '05',
            title: 'Eloquent',
            tagline: 'Modele, relacje, wydajność',
            description: 'Eloquent to nie tylko wygodne zapytania. To mapowanie danych, relacje, cykl życia modelu i pułapki wydajności. Nauczysz się korzystać z niego świadomie, a nie magicznie.',
            outcome: 'Modelujesz dane bez N+1 i rozumiesz, kiedy sięgnąć po query builder.',
            level: 'core',
            color: '#b45309',
            icon: 'database',
            tags: ['ORM', 'relacje', 'N+1', 'casts', 'scopes']
        },
        {
            id: 'm06',
            num: '06',
            title: 'Baza danych',
            tagline: 'Migracje, seedery, indeksy',
            description: 'Schemat bazy jest częścią kodu. Migracje, fabryki, integralność, transakcje i indeksy — wszystko po to, żeby środowiska były odtwarzalne, a dane spójne.',
            outcome: 'Zarządzasz schematem i danymi wersjonowanym, powtarzalnym procesem.',
            level: 'core',
            color: '#ca8a04',
            icon: 'layers',
            tags: ['migracje', 'seedery', 'transakcje', 'indeksy']
        },
        {
            id: 'm07',
            num: '07',
            title: 'Auth i bezpieczeństwo',
            tagline: 'Middleware, gates, OWASP',
            description: 'Uwierzytelnienie mówi, kim jesteś. Autoryzacja — co wolno ci zrobić. Do tego middleware, CSRF, mass assignment i pozostałe mechanizmy, które muszą działać razem.',
            outcome: 'Odróżnisz logowanie od uprawnień i domkniesz typowe luki.',
            level: 'advanced',
            color: '#c2410c',
            icon: 'shield',
            tags: ['auth', 'policies', 'CSRF', 'uprawnienia']
        },
        {
            id: 'm08',
            num: '08',
            title: 'Architektura',
            tagline: 'Kontener, providery, zdarzenia',
            description: 'Laravel daje kontener DI, providery, zdarzenia i observerów. To narzędzia, nie obowiązek. Zobaczysz, kiedy rozdzielać odpowiedzialności, a kiedy nie dodawać warstw na siłę.',
            outcome: 'Projektujesz aplikację, którą da się testować i rozwijać.',
            level: 'advanced',
            color: '#92400e',
            icon: 'boxes',
            tags: ['DI', 'providers', 'events', 'actions']
        },
        {
            id: 'm09',
            num: '09',
            title: 'Kolejki i cache',
            tagline: 'Jobs, scheduler, blokady',
            description: 'Ciężka praca nie powinna blokować odpowiedzi. Kolejki, zadania cykliczne, cache i blokady atomowe — z zasadami, które decydują o niezawodności pod obciążeniem.',
            outcome: 'Przeniesiesz kosztowną pracę w tło i świadomie cache\'ujesz dane.',
            level: 'advanced',
            color: '#eab308',
            icon: 'zap',
            tags: ['queues', 'Horizon', 'scheduler', 'cache']
        },
        {
            id: 'm10',
            num: '10',
            title: 'API i integracje',
            tagline: 'Sanctum, resources, HTTP',
            description: 'API to kontrakt, który żyje dłużej niż frontend. Tokeny, kształt odpowiedzi, paginacja, timeouty, retry i webhooki. Projektowanie interfejsu, nie tylko endpointów.',
            outcome: 'Zbudujesz stabilne API i odporne integracje zewnętrzne.',
            level: 'advanced',
            color: '#f59e0b',
            icon: 'cloud',
            tags: ['Sanctum', 'API Resources', 'HTTP Client', 'webhooks']
        },
        {
            id: 'm11',
            num: '11',
            title: 'Frontend',
            tagline: 'Vite, Livewire, Inertia',
            description: 'Laravel nie narzuca jednego frontendu. Vite, Blade z Alpine, Livewire albo Inertia — każdy wybór ma koszt. Nauczysz się dobierać narzędzie do problemu.',
            outcome: 'Świadomie wybierzesz stos frontendowy i podłączysz assetty.',
            level: 'core',
            color: '#fb923c',
            icon: 'layout',
            tags: ['Vite', 'Livewire', 'Inertia', 'Alpine']
        },
        {
            id: 'm12',
            num: '12',
            title: 'Jakość i produkcja',
            tagline: 'Testy, debug, wdrożenie',
            description: 'Aplikacja działa lokalnie to dopiero początek. Testy, narzędzia diagnostyczne, build, cache produkcyjny, kolejki, scheduler i monitoring — pełny cykl dostarczania.',
            outcome: 'Wdrożysz i utrzymasz aplikację w sposób powtarzalny.',
            level: 'prod',
            color: '#a16207',
            icon: 'rocket',
            tags: ['testy', 'Telescope', 'deploy', 'Octane']
        }
    ];

    LQ.stages = [
        {
            id: 's1',
            num: '01',
            title: 'Zrozum fundament',
            subtitle: 'Jak myśli Laravel',
            description: 'Najpierw model mentalny: żądanie, routing, struktura projektu i konwencje. Dopiero potem komendy i kod.',
            modules: ['m01', 'm02'],
            icon: 'sun'
        },
        {
            id: 's2',
            num: '02',
            title: 'Codzienna praca',
            subtitle: 'Kontrolery, widoki, dane',
            description: 'Rdzeń aplikacji: żądania, walidacja, Blade, Eloquent i baza. To tutaj spędzisz większość czasu przy realnym projekcie.',
            modules: ['m03', 'm04', 'm05', 'm06'],
            icon: 'code'
        },
        {
            id: 's3',
            num: '03',
            title: 'Skala i bezpieczeństwo',
            subtitle: 'Uprawnienia, architektura, tło',
            description: 'Aplikacja rośnie. Trzeba rozdzielić odpowiedzialności, chronić zasoby i przenieść ciężką pracę poza cykl żądania.',
            modules: ['m07', 'm08', 'm09'],
            icon: 'shield'
        },
        {
            id: 's4',
            num: '04',
            title: 'Dostarczanie',
            subtitle: 'API, frontend, produkcja',
            description: 'Zewnętrzny kontrakt, warstwa klienta i operacje. Aplikacja wychodzi z lokalnego środowiska i musi być przewidywalna.',
            modules: ['m10', 'm11', 'm12'],
            icon: 'rocket'
        }
    ];

    LQ.guidelines = [
        {
            icon: 'bookOpen',
            title: 'Czysta teoria',
            text: 'Każda lekcja wyjaśnia mechanizm, konsekwencje i kontekst decyzji. Bez symulatora i bez sztucznych zadań.'
        },
        {
            icon: 'code',
            title: 'Przykłady z komentarzem',
            text: 'Kod pokazuje intencję. Pod każdym przykładem znajdziesz opis, co robi każdy element i dlaczego tak, a nie inaczej.'
        },
        {
            icon: 'terminal',
            title: 'Praktyka poza platformą',
            text: 'Przepisz przykład do własnego projektu, uruchom lokalnie i sprawdź skutki. Platforma celowo tego nie emuluje.'
        }
    ];

    function byId(id) {
        for (var i = 0; i < LQ.lessons.length; i += 1) {
            if (LQ.lessons[i].id === id) return LQ.lessons[i];
        }
        return null;
    }

    LQ.addLessons = function (list) {
        list.forEach(function (lesson) {
            if (!lesson || !lesson.id || byId(lesson.id)) return;
            LQ.lessons.push(lesson);
        });
    };

    LQ.findLesson = byId;

    LQ.lessonsIn = function (moduleId) {
        return LQ.lessons.filter(function (lesson) { return lesson.module === moduleId; });
    };

    LQ.findModule = function (moduleId) {
        for (var i = 0; i < LQ.modules.length; i += 1) {
            if (LQ.modules[i].id === moduleId) return LQ.modules[i];
        }
        return null;
    };

    LQ.moduleOf = function (lesson) {
        return lesson ? LQ.findModule(lesson.module) : null;
    };

    LQ.lessonIndex = function (id) {
        for (var i = 0; i < LQ.lessons.length; i += 1) {
            if (LQ.lessons[i].id === id) return i;
        }
        return -1;
    };

    LQ.previousLesson = function (id) {
        var i = LQ.lessonIndex(id);
        return i > 0 ? LQ.lessons[i - 1] : null;
    };

    LQ.nextLesson = function (id) {
        var i = LQ.lessonIndex(id);
        return i >= 0 && i < LQ.lessons.length - 1 ? LQ.lessons[i + 1] : null;
    };

    LQ.totalMinutes = function () {
        return LQ.lessons.reduce(function (sum, lesson) { return sum + (lesson.minutes || 0); }, 0);
    };

    LQ.moduleProgress = function (moduleId) {
        var lessons = LQ.lessonsIn(moduleId);
        var done = lessons.filter(function (lesson) {
            return LQ.Store ? LQ.Store.isComplete(lesson.id) : false;
        }).length;
        return { done: done, total: lessons.length, percent: lessons.length ? Math.round((done / lessons.length) * 100) : 0 };
    };

    LQ.escape = function (value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    };

    LQ.stripHtml = function (html) {
        return String(html || '')
            .replace(/<script[\s\S]*?<\/script>/gi, ' ')
            .replace(/<style[\s\S]*?<\/style>/gi, ' ')
            .replace(/<[^>]+>/g, ' ')
            .replace(/&nbsp;/g, ' ')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/\s+/g, ' ')
            .trim();
    };
})(window);
