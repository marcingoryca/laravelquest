/* Moduł 05 — Eloquent ORM */
(function (LQ) {
    'use strict';

    LQ.addLessons([
        {
            id: 'm05-l1',
            module: 'm05',
            title: 'Modele, tabele i CRUD',
            summary: 'Mapowanie rekordu na obiekt i pułapki mass assignment.',
            lead: 'Model Eloquent to reprezentacja rekordu w tabeli. Zamiast pisać SQL, operujesz na obiektach. To wygodne, ale nie zwalnia z rozumienia, jakie zapytania powstają i co wolno zapisać.',
            level: 'core',
            minutes: 14,
            objectives: [
                'Utworzyć model i powiązać go z tabelą',
                'Bezpiecznie zapisywać dane przez <code>create()</code> i <code>update()</code>',
                'Używać <code>findOrFail</code>, <code>firstOrCreate</code> i <code>updateOrCreate</code>',
                'Rozumieć <code>$fillable</code>, <code>$guarded</code> i soft deletes'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Model to nie tabela',
                    html: '<p>Klasa <code>Post</code> dziedziczy po <code>Model</code> i domyślnie odpowiada tabeli <code>posts</code>. Jeden obiekt reprezentuje jeden wiersz. Atrybuty to kolumny, a metody to relacje i operacje. Eloquent tłumaczy operacje na SQL, ale nie ukrywa bazy — nadal musisz myśleć o indeksach, transakcjach i liczbie zapytań.</p>' +
                        '<p>Domyślnie model oczekuje klucza <code>id</code>, kolumn <code>created_at</code> i <code>updated_at</code> oraz tabeli w liczbie mnogiej. Możesz to zmienić przez <code>$table</code>, <code>$primaryKey</code>, <code>$keyType</code> i <code>$incrementing</code>. Przy UUID pamiętaj też o migracji i o tym, że klucz nie jest liczbą całkowitą.</p>' +
                        '<p><strong>Mass assignment</strong> to zapis wielu pól jednocześnie z tablicy, np. <code>Post::create($request->all())</code>. To wygodne i niebezpieczne: użytkownik może dopisać pole <code>is_admin</code>. Ochrona to <code>$fillable</code> (lista dozwolonych) lub <code>$guarded</code> (lista zabronionych). Bezpieczniejszy wzorzec to <code>$request->validated()</code> plus jawne przypisanie pól, które naprawdę mogą pochodzić od klienta.</p>'
                },
                {
                    kind: 'code',
                    title: 'Model z jawnym kontraktem',
                    file: 'app/Models/Post.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Post extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'title',
        'slug',
        'excerpt',
        'body',
        'status',
        'published_at',
    ];

    protected function casts(): array
    {
        return [
            'published_at' => 'datetime',
            'is_featured' => 'boolean',
        ];
    }

    public function author()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function comments()
    {
        return $this->hasMany(Comment::class);
    }
}`,
                    notes: [
                        { label: '$fillable', text: 'Lista pól, które wolno ustawić zbiorczo. Pola spoza listy są ignorowane przy <code>create()</code> i <code>fill()</code>.' },
                        { label: 'HasFactory', text: 'Dodaje fabrykę do testów i seedowania. Fabryka jest powiązana z modelem przez konwencję nazw.' },
                        { label: 'SoftDeletes', text: 'Zamiast fizycznie usuwać wiersz, ustawia <code>deleted_at</code>. Zapytania domyślnie pomijają usunięte rekordy.' },
                        { label: 'casts()', text: 'Określa konwersję typów. <code>published_at</code> staje się obiektem daty, a <code>is_featured</code> — booleanem, niezależnie od tego, co zwróci baza.' },
                        { label: 'belongsTo / hasMany', text: 'Relacje opisują powiązania. Nazwa metody jest ważna dla eager loadingu i route model bindingu.' }
                    ],
                    note: 'Nie ustawiaj <code>$guarded = []</code> „bo wygodniej”. To wyłącza ochronę mass assignment w całym modelu. Jeśli musisz, rób to tylko w modelu, do którego nigdy nie trafiają dane z formularza.'
                },
                {
                    kind: 'code',
                    title: 'CRUD w kontrolerze',
                    file: 'app/Http/Controllers/PostController.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\Request;

class PostController extends Controller
{
    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:120'],
            'body' => ['required', 'string'],
        ]);

        $post = $request->user()->posts()->create([
            'title' => $data['title'],
            'body' => $data['body'],
            'status' => 'draft',
        ]);

        return redirect()->route('posts.show', $post);
    }

    public function update(Request $request, Post $post)
    {
        $this->authorize('update', $post);

        $post->update($request->validate([
            'title' => ['required', 'string', 'max:120'],
            'body' => ['required', 'string'],
        ]));

        return back()->with('status', 'Zapisano.');
    }

    public function destroy(Post $post)
    {
        $this->authorize('delete', $post);

        $post->delete();

        return redirect()->route('posts.index');
    }
}`,
                    notes: [
                        { label: 'user()->posts()->create()', text: 'Tworzy post przez relację, automatycznie ustawiając <code>user_id</code>. Nie przyjmuj <code>user_id</code> z formularza.' },
                        { label: 'status => draft', text: 'Wartość ustalona po stronie serwera. Klient nie może opublikować posta, wysyłając pole <code>status</code>.' },
                        { label: 'update()', text: 'Zapisuje tylko przekazane pola i aktualizuje <code>updated_at</code>. Eloquent porównuje zmiany, więc identyczne wartości mogą nie wygenerować zapytania.' },
                        { label: 'delete()', text: 'Przy <code>SoftDeletes</code> ustawia <code>deleted_at</code>. Rekord nadal istnieje w bazie, ale jest domyślnie niewidoczny.' }
                    ],
                    note: 'Uwaga do <code>update()</code>: Eloquent sprawdza, czy model jest „dirty”. Jeśli wartości są identyczne, może pominąć zapytanie. To nie jest gwarancja optymalizacji — nie opieraj na tym logiki.'
                },
                {
                    kind: 'table',
                    title: 'Metody zapisu i wyszukiwania',
                    head: ['Metoda', 'Co robi', 'Kiedy używać'],
                    rows: [
                        ['<code>find($id)</code>', 'Zwraca model lub <code>null</code>', 'Gdy brak rekordu jest normalny.'],
                        ['<code>findOrFail($id)</code>', 'Model lub 404', 'W kontrolerach i akcjach.'],
                        ['<code>firstOrCreate([...], [...])</code>', 'Znajdź albo utwórz', 'Import, idempotentne operacje.'],
                        ['<code>updateOrCreate([...], [...])</code>', 'Znajdź i zaktualizuj albo utwórz', 'Synchronizacja danych.'],
                        ['<code>create([...])</code>', 'Nowy rekord', 'Po walidacji i z jawnymi polami.'],
                        ['<code>update([...])</code>', 'Aktualizacja pól', 'Na istniejącym modelu.'],
                        ['<code>save()</code>', 'Zapisze zmiany atrybutów', 'Gdy modyfikujesz pola pojedynczo.'],
                        ['<code>delete()</code>', 'Usuwa lub soft-delete', 'Po autoryzacji.'],
                        ['<code>forceDelete()</code>', 'Trwale usuwa', 'Administracja, czyszczenie danych.'],
                        ['<code>restore()</code>', 'Przywraca soft-deleted', 'Kosz i cofanie operacji.']
                    ],
                    note: '<code>firstOrCreate</code> i <code>updateOrCreate</code> mogą być podatne na wyścigi. Przy unikalnym indeksie baza i tak ochroni przed duplikatem, ale musisz obsłużyć wyjątek.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Mass assignment w praktyce',
                    html: '<p>Jeśli model ma <code>$fillable = [\'title\', \'body\']</code>, wywołanie <code>Post::create($request->all())</code> zignoruje <code>status</code> i <code>user_id</code>, ale nadal może zapisać pola, których nie chciałeś. Lepsza praktyka: <code>$request->validated()</code> i jawne mapowanie pól krytycznych. Walidacja i fillable to dwie różne warstwy — pierwsza mówi, jaki kształt danych jest poprawny, druga, co wolno zapisać zbiorczo.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Model mapuje wiersz, nie całą tabelę.',
                        '<code>$fillable</code> chroni przed mass assignment.',
                        'Klucze i relacje ustawiaj po stronie serwera.',
                        'Soft delete ukrywa rekord, ale go nie usuwa.'
                    ]
                }
            ]
        },
        {
            id: 'm05-l2',
            module: 'm05',
            title: 'Relacje między modelami',
            summary: 'hasMany, belongsTo, belongsToMany i kierunek zależności.',
            lead: 'Relacje to nie tylko wygoda. Opisują integralność danych i determinują zapytania. Źle nazwana relacja potrafi kosztować dziesiątki niepotrzebnych zapytań albo doprowadzić do wycieku cudzych danych.',
            level: 'core',
            minutes: 15,
            objectives: [
                'Zdefiniować relacje jeden-do-wielu i wiele-do-wielu',
                'Używać metod <code>attach</code>, <code>sync</code> i <code>create</code>',
                'Rozumieć rolę kluczy obcych i tabeli pośredniej',
                'Dobierać relację do modelu domenowego'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Kierunek ma znaczenie',
                    html: '<p><code>hasMany</code> mówi: „ten model ma wiele powiązanych”. <code>belongsTo</code> mówi: „ten model należy do jednego”. Para <code>User hasMany Post</code> i <code>Post belongsTo User</code> opisuje tę samą relację z dwóch stron. Bez <code>belongsTo</code> nie uzyskasz autora posta bez ręcznego zapytania, a eager loading nie będzie wiedział, co doładować.</p>' +
                        '<p>Relacja wiele-do-wielu wymaga tabeli pośredniej, np. <code>post_tag</code> z kolumnami <code>post_id</code> i <code>tag_id</code>. Metoda <code>belongsToMany</code> łączy oba modele. Do zapisu używasz <code>attach()</code>, <code>detach()</code> i <code>sync()</code>. <code>sync()</code> jest szczególnie przydatny w formularzach: ustawia dokładny zbiór powiązań, dodając i usuwając brakujące.</p>' +
                        '<p>Relacje polimorficzne (<code>morphMany</code>, <code>morphTo</code>) pozwalają jednemu modelowi należeć do wielu typów, np. komentarz do posta i filmu. Są elastyczne, ale utrudniają integralność na poziomie bazy — nie da się założyć zwykłego klucza obcego na dwa typy. Używaj ich świadomie.</p>'
                },
                {
                    kind: 'code',
                    title: 'Cztery modele, jedna historia',
                    file: 'app/Models/Post.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Post extends Model
{
    public function author()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function comments()
    {
        return $this->hasMany(Comment::class);
    }

    public function tags()
    {
        return $this->belongsToMany(Tag::class)
            ->withPivot('added_by')
            ->withTimestamps();
    }
}`,
                    notes: [
                        { label: 'belongsTo(User::class, \'user_id\')', text: 'Druga nazwa modelu różni się od metody (<code>author</code>), więc trzeba wskazać klucz obcy. Bez tego Eloquent szukałby <code>author_id</code>.' },
                        { label: 'hasMany(Comment::class)', text: 'Domyślnie szuka <code>post_id</code> w tabeli <code>comments</code>. Nazwa metody w liczbie mnogiej jest konwencją.' },
                        { label: 'belongsToMany(Tag::class)', text: 'Wymaga tabeli <code>post_tag</code> z kluczami <code>post_id</code> i <code>tag_id</code>. Kolejność alfabetyczna nazw modeli jest konwencją.' },
                        { label: 'withPivot', text: 'Dołącza dodatkowe kolumny tabeli pośredniej do wyniku. Bez tego nie zobaczysz <code>added_by</code>.' },
                        { label: 'withTimestamps', text: 'Utrzymuje <code>created_at</code> i <code>updated_at</code> w tabeli pośredniej, jeśli je dodasz w migracji.' }
                    ],
                    note: 'Nazwa <code>author</code> jest czytelna, ale wymaga jawnego klucza. Jeśli model ma dwóch użytkowników (autor i redaktor), nazywaj relacje <code>author</code> i <code>editor</code>, a nie <code>user</code> i <code>user2</code>.'
                },
                {
                    kind: 'code',
                    title: 'Zapis relacji wiele-do-wielu',
                    file: 'app/Http/Controllers/PostTagController.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\Request;

class PostTagController extends Controller
{
    public function update(Request $request, Post $post)
    {
        $this->authorize('update', $post);

        $validated = $request->validate([
            'tags' => ['array'],
            'tags.*' => ['integer', 'exists:tags,id'],
        ]);

        $post->tags()->sync($validated['tags'] ?? []);

        return back()->with('status', 'Tagi zaktualizowane.');
    }
}`,
                    notes: [
                        { label: 'sync($ids)', text: 'Ustawia dokładny zbiór powiązań: dodaje brakujące, usuwa nadmiarowe i zostawia wspólne. Nie tworzy duplikatów.' },
                        { label: 'attach($id)', text: 'Dodaje pojedyncze powiązanie. Wywołane dwa razy może zgłosić błąd klucza złożonego lub stworzyć duplikat, jeśli nie ma ograniczenia.' },
                        { label: 'detach($id)', text: 'Usuwa powiązanie z tabeli pośredniej, nie usuwa samego tagu.' },
                        { label: 'exists:tags,id', text: 'Walidacja sprawdza, czy każdy tag istnieje. Bez tego <code>sync</code> mógłby próbować wstawić nieistniejące ID.' }
                    ],
                    note: 'Przy dużych zbiorach <code>sync</code> może wygenerować wiele zapytań. W razie potrzeby użyj <code>syncWithoutDetaching</code> lub operacji wsadowych, ale najpierw zmierz.'
                },
                {
                    kind: 'table',
                    title: 'Typy relacji',
                    head: ['Relacja', 'Przykład', 'Klucz obcy'],
                    rows: [
                        ['<code>hasOne</code>', 'User ma jeden profil', '<code>profiles.user_id</code>'],
                        ['<code>hasMany</code>', 'Post ma wiele komentarzy', '<code>comments.post_id</code>'],
                        ['<code>belongsTo</code>', 'Post należy do autora', '<code>posts.user_id</code>'],
                        ['<code>belongsToMany</code>', 'Post ma wiele tagów', 'tabela <code>post_tag</code>'],
                        ['<code>hasOneThrough</code>', 'Mechanik ma jednego właściciela przez auto', 'łańcuch kluczy'],
                        ['<code>hasManyThrough</code>', 'Kraj ma posty przez użytkowników', 'łańcuch kluczy'],
                        ['<code>morphMany</code>', 'Post ma komentarze polimorficzne', '<code>commentable_id/type</code>'],
                        ['<code>morphToMany</code>', 'Tag dotyczy postów i filmów', 'tabela pośrednia + typ']
                    ],
                    note: 'Relacja to także dokumentacja modelu domenowego. Jeśli nie potrafisz nazwać jej rzeczownikiem, może to być sygnał, że model jest zbyt ogólny.'
                },
                {
                    kind: 'callout',
                    tone: 'why',
                    title: 'Relacje chronią przed ręcznym SQL-em',
                    html: '<p>Bez relacji każde pobranie autora to osobne zapytanie z ręcznie sklejonym <code>where user_id = ?</code>. Relacje pozwalają frameworkowi dobrać klucze, a eager loadingowi — pobrać wszystko jednym zapytaniem. To nie tylko mniej kodu: mniej miejsc, w których można zapomnieć o filtrze lub pomylić kolumnę.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Para hasMany/belongsTo opisuje tę samą relację z dwóch stron.',
                        'Wiele-do-wielu wymaga tabeli pośredniej.',
                        '<code>sync()</code> ustawia dokładny zbiór powiązań.',
                        'Nazwy relacji są częścią kontraktu modelu.'
                    ]
                }
            ]
        },
        {
            id: 'm05-l3',
            module: 'm05',
            title: 'Eager loading i problem N+1',
            summary: 'Dlaczego lista 50 postów generuje 51 zapytań i jak to naprawić.',
            lead: 'N+1 to najczęstsza wydajnościowa pułapka Eloquenta. Wygląda niewinnie w kodzie, a w produkcji zamienia stronę w lawinę zapytań. Nauczysz się go wykrywać i eliminować.',
            level: 'core',
            minutes: 14,
            objectives: [
                'Wyjaśnić, czym jest problem N+1',
                'Stosować <code>with</code>, <code>withCount</code> i <code>load</code>',
                'Filtrować po relacjach przez <code>whereHas</code> i <code>has</code>',
                'Włączyć ochronę przed lazy loadingiem w środowisku lokalnym'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Jedno zapytanie na rekord',
                    html: '<p>Jeśli pobierzesz 50 postów, a potem w widoku odwołasz się do <code>$post->author->name</code>, Eloquent wykona osobne zapytanie dla każdego posta. Razem: 1 zapytanie na listę + 50 zapytań na autorów = 51. Przy 50 rekordach to jeszcze nie boli, ale przy 5000 — zabija stronę i bazę.</p>' +
                        '<p><strong>Eager loading</strong> mówi: pobierz relację od razu, jednym dodatkowym zapytaniem. <code>Post::with(\'author\')->get()</code> wykona dwa zapytania: jedno na posty, drugie na wszystkich autorów. To nie to samo cojoin, ale w praktyce rozwiązuje większość problemów. <code>withCount</code> dodaje liczbę powiązanych rekordów bez ładowania ich do pamięci.</p>' +
                        '<p>N+1 nie zawsze widać w kodzie. Pojawia się w Blade, w serializacji API, w pętli po kolekcji. Dlatego w środowisku lokalnym warto włączyć <code>Model::preventLazyLoading()</code> — rzuci wyjątek, gdy relacja zostanie załadowana leniwie. W produkcji może być zbyt agresywne, ale w testach i lokalnie jest bezcenne.</p>'
                },
                {
                    kind: 'code',
                    title: 'Lista bez N+1',
                    file: 'app/Http/Controllers/PostController.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\Request;

class PostController extends Controller
{
    public function index(Request $request)
    {
        $posts = Post::query()
            ->with(['author:id,name', 'tags:id,name'])
            ->withCount('comments')
            ->when($request->search, function ($query, $search) {
                $query->where('title', 'like', "%{$search}%");
            })
            ->latest('published_at')
            ->paginate(15)
            ->withQueryString();

        return view('posts.index', compact('posts'));
    }

    public function show(Post $post)
    {
        $post->loadMissing(['author', 'comments.user']);

        return view('posts.show', compact('post'));
    }
}`,
                    notes: [
                        { label: 'with([...])', text: 'Ładuje relacje jednym zapytaniem na każdą relację. Zagnieżdżone <code>comments.user</code> ładuje komentarze i ich autorów.' },
                        { label: 'author:id,name', text: 'Wybiera tylko potrzebne kolumny. Pamiętaj, aby zawsze dołączyć klucz główny i klucz obcy — bez nich Eloquent nie dopasuje rekordów.' },
                        { label: 'withCount(\'comments\')', text: 'Dodaje atrybut <code>comments_count</code> bez pobierania komentarzy. Idealny do liczników.' },
                        { label: 'when($request->search, ...)', text: 'Warunkowo dodaje filtr. <code>when</code> czyta się lepiej niż seria <code>if</code> przed zapytaniem.' },
                        { label: 'loadMissing()', text: 'Ładuje relacje tylko wtedy, gdy nie są jeszcze załadowane. Przydatne w metodzie show i w komponentach.' }
                    ],
                    note: 'Paginacja z <code>withQueryString()</code> zachowuje parametry filtra w linkach. Bez tego przejście na stronę 2 gubi wyszukiwanie.'
                },
                {
                    kind: 'code',
                    title: 'Filtrowanie po relacjach',
                    file: 'app/Http/Controllers/PostController.php',
                    lang: 'php',
                    code: String.raw`$posts = Post::query()
    ->whereHas('tags', function ($query) use ($tag) {
        $query->where('slug', $tag);
    })
    ->has('comments', '>=', 3)
    ->doesntHave('reports')
    ->with('author')
    ->get();`,
                    notes: [
                        { label: 'whereHas', text: 'Dodaje warunek EXISTS na relacji. Nie ładuje tagów, tylko filtruje posty, które mają pasujący tag.' },
                        { label: "has('comments', '>=', 3)", text: 'Wymaga co najmniej trzech komentarzy. <code>doesntHave</code> robi odwrotność.' },
                        { label: 'with(\'author\')', text: 'Filtr i eager loading to osobne decyzje. <code>whereHas</code> nie załaduje relacji do wyniku — trzeba dodać <code>with</code>.' }
                    ],
                    note: '<code>whereHas</code> może być kosztowne przy dużych tabelach. Sprawdź plan zapytania i indeksy na kolumnach łączących.'
                },
                {
                    kind: 'table',
                    title: 'Narzędzia wydajności Eloquenta',
                    head: ['Metoda', 'Efekt', 'Uwaga'],
                    rows: [
                        ['<code>with()</code>', 'Eager loading relacji', 'Najczęstsze lekarstwo na N+1.'],
                        ['<code>withCount()</code>', 'Liczba powiązanych rekordów', 'Nie ładuje kolekcji do pamięci.'],
                        ['<code>load()</code>', 'Doładowuje relacje na istniejącej kolekcji', 'Po zapytaniu, np. po warunku.'],
                        ['<code>loadMissing()</code>', 'Doładowuje tylko brakujące', 'Bezpieczne w komponentach.'],
                        ['<code>preventLazyLoading()</code>', 'Rzuca wyjątek przy lazy loadingu', 'Włącz w <code>AppServiceProvider</code> lokalnie.'],
                        ['<code>chunkById()</code>', 'Przetwarza duże zbiory partiami', 'Dla migracji i raportów.'],
                        ['<code>cursor()</code>', 'Strumień rekordów', 'Nie ładuje całej kolekcji do pamięci.'],
                        ['<code>select([...])</code>', 'Ogranicza kolumny', 'Zawsze zostaw klucze potrzebne do relacji.']
                    ],
                    note: 'Nie optymalizuj na ślepo. Najpierw policz zapytania (Debugbar, Telescope, <code>DB::listen</code>), potem dodaj eager loading tam, gdzie naprawdę brakuje.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Eager loading nie naprawi złego modelu',
                    html: '<p>Jeśli lista postów potrzebuje autorów, tagów, liczników i ostatniego komentarza, doładowanie wszystkiego może być cięższe niż kilka przemyślanych zapytań. Czasem lepszy jest dedykowany widok z kilkoma kolumnami niż pełny model z dziesięcioma relacjami. Optymalizacja to wybór, co naprawdę jest potrzebne na ekranie.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'N+1 to osobne zapytanie dla każdego rekordu w pętli.',
                        '<code>with()</code> ładuje relacje z góry.',
                        '<code>withCount()</code> daje liczniki bez ładowania danych.',
                        'Włącz <code>preventLazyLoading()</code> lokalnie, aby wyłapywać problemy.'
                    ]
                }
            ]
        },
        {
            id: 'm05-l4',
            module: 'm05',
            title: 'Casts, accessors i mutators',
            summary: 'Jedno miejsce, w którym dane zmieniają typ i formę.',
            lead: 'Baza zwraca stringi i liczby. Aplikacja potrzebuje dat, enumów, tablic i obiektów. Casts i accessors pozwalają ustalić konwersję raz, zamiast powtarzać ją w każdym widoku.',
            level: 'core',
            minutes: 13,
            objectives: [
                'Rzutować daty, tablice, enumy i dane szyfrowane',
                'Budować accessor i mutator przez <code>Attribute</code>',
                'Kontrolować serializację przez <code>$hidden</code> i <code>$appends</code>',
                'Nie ukrywać w modelu logiki biznesowej'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Granica między bazą a aplikacją',
                    html: '<p><strong>Cast</strong> mówi, jak zamienić wartość z bazy na typ w PHP. Data staje się obiektem <code>Carbon</code>, tablica — arrayem, enum — instancją enuma. To deklaracja w modelu, więc działa wszędzie: w kontrolerze, widoku, API i testach. Dzięki temu nie musisz robić <code>Carbon::parse($post->published_at)</code> w każdym miejscu.</p>' +
                        '<p><strong>Accessor</strong> oblicza lub formatuje wartość przy odczycie, a <strong>mutator</strong> normalizuje ją przy zapisie. Nowoczesny sposób to metoda zwracająca <code>Attribute</code> z funkcjami <code>get</code> i <code>set</code>. Starsze <code>getFullNameAttribute()</code> nadal działa, ale nowy styl jest bardziej czytelny i pozwala łączyć oba kierunki.</p>' +
                        '<p>Uważaj na serializację. Domyślnie model trafia do JSON z wszystkimi atrybutami poza <code>$hidden</code>. Jeśli dodasz accessor do <code>$appends</code>, pojawi się w API. To wygodne, ale może ujawnić dane, których nie chciałeś. <code>password</code>, <code>remember_token</code> i inne sekrety powinny być ukryte.</p>'
                },
                {
                    kind: 'code',
                    title: 'Model z typami i accessorami',
                    file: 'app/Models/User.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

class User extends Model
{
    protected $hidden = ['password', 'remember_token'];

    protected $appends = ['full_name'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'preferences' => 'array',
            'is_admin' => 'boolean',
            'password' => 'hashed',
        ];
    }

    protected function fullName(): Attribute
    {
        return Attribute::make(
            get: fn () => trim($this->first_name . ' ' . $this->last_name),
        );
    }

    protected function email(): Attribute
    {
        return Attribute::make(
            get: fn (string $value) => strtolower($value),
            set: fn (string $value) => strtolower(trim($value)),
        );
    }
}`,
                    notes: [
                        { label: '$hidden', text: 'Usuwa pola z tablicy i JSON. <code>password</code> nigdy nie powinno być serializowane.' },
                        { label: '$appends', text: 'Dodaje accessor do serializacji. <code>full_name</code> będzie dostępne w JSON, mimo że nie jest kolumną.' },
                        { label: 'preferences => array', text: 'Automatycznie koduje i dekoduje JSON z kolumny. Otrzymujesz tablicę PHP, nie string.' },
                        { label: 'password => hashed', text: 'Hasło jest hashowane przy zapisie, jeśli nie jest już hashem. Nie hashuj ręcznie w kontrolerze, jeśli używasz tego casta.' },
                        { label: 'fullName(): Attribute', text: 'Accessor obliczany przy odczycie. Nie zużywa kolumny w bazie, ale też nie da się go filtrować w SQL.' },
                        { label: 'email(): Attribute', text: 'Mutator normalizuje e-mail przy zapisie, a accessor przy odczycie. Spójna forma w całej aplikacji.' }
                    ],
                    note: 'Accessor, który wykonuje zapytanie do bazy, jest pułapką. <code>$user->posts_count</code> powinno pochodzić z <code>withCount</code>, a nie z zapytania w getterze.'
                },
                {
                    kind: 'code',
                    title: 'Enum jako status domenowy',
                    file: 'app/Enums/PostStatus.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Enums;

enum PostStatus: string
{
    case Draft = 'draft';
    case Published = 'published';
    case Archived = 'archived';

    public function label(): string
    {
        return match ($this) {
            self::Draft => 'Szkic',
            self::Published => 'Opublikowany',
            self::Archived => 'Zarchiwizowany',
        };
    }
}`,
                    notes: [
                        { label: 'enum: string', text: 'Enum oparty na stringach mapuje się na kolumnę <code>status</code>. Wartości są ograniczone do zdefiniowanych przypadków.' },
                        { label: 'label()', text: 'Metoda prezentacyjna. Enum może mieć logikę, ale nie powinien znać HTML-a ani bazy.' },
                        { label: 'match ($this)', text: 'Wyczerpujące dopasowanie. Dodanie nowego przypadku wymusi aktualizację metody.' }
                    ],
                    note: 'W modelu dodaj <code>\'status\' => PostStatus::class</code> w casts. Otrzymasz enum, a przy zapisie możesz przekazać instancję lub jej wartość.'
                },
                {
                    kind: 'table',
                    title: 'Casty, które warto znać',
                    head: ['Cast', 'Efekt', 'Uwaga'],
                    rows: [
                        ['<code>datetime</code>', 'Obiekt Carbon', 'Strefa czasowa z konfiguracji aplikacji.'],
                        ['<code>immutable_datetime</code>', 'CarbonImmutable', 'Bezpieczniejsze przy współdzieleniu obiektów.'],
                        ['<code>array</code> / <code>json</code>', 'Tablica PHP', 'Baza musi mieć kolumnę JSON lub tekst.'],
                        ['<code>collection</code>', 'Kolekcja Laravela', 'Wygodne do mapowania.'],
                        ['<code>boolean</code>', 'bool', 'Uwaga na wartości <code>"0"</code> i <code>"false"</code>.'],
                        ['<code>decimal:2</code>', 'String z dwoma miejscami', 'Do pieniędzy używaj integerów lub decimal, nie float.'],
                        ['<code>encrypted</code>', 'Odszyfrowana wartość', 'Wymaga <code>APP_KEY</code>. Nie da się filtrować w SQL.'],
                        ['<code>hashed</code>', 'Hash przy zapisie', 'Nie porównuj ręcznie — użyj <code>Hash::check</code>.'],
                        ['enum', 'Instancja enuma', 'Nieznana wartość rzuci błąd.'],
                        ['<code>AsCollection</code>', 'Kolekcja', 'Dla tablic i JSON-ów.']
                    ],
                    note: 'Nie używaj <code>float</code> do pieniędzy. Zaokrąglenia i reprezentacja binarne potrafią zgubić grosz. Integer w najmniejszej jednostce lub decimal to bezpieczniejsze wybory.'
                },
                {
                    kind: 'callout',
                    tone: 'warn',
                    title: 'Accessor to nie miejsce na zapytania',
                    html: '<p>Accessor uruchamia się przy każdym odczycie atrybutu. Jeśli zawiera zapytanie do bazy, lista 100 rekordów może wygenerować 100 dodatkowych zapytań — dokładnie ten N+1, którego chcieliśmy uniknąć. Accessor powinien być czystą transformacją danych już obecnych w modelu. Agregacje licz w zapytaniu i przekazuj przez <code>withCount</code> lub <code>withSum</code>.</p>'
                },
                {
                    kind: 'recap',
                    title: 'Zapamiętaj',
                    items: [
                        'Cast deklaruje typ danych w całym modelu.',
                        'Accessor formatuje odczyt, mutator normalizuje zapis.',
                        '<code>$hidden</code> i <code>$appends</code> kontrolują JSON.',
                        'Nie wykonuj zapytań w accessorach.'
                    ]
                }
            ]
        },
        {
            id: 'm05-l5',
            module: 'm05',
            title: 'Scopes, kolekcje i query builder',
            summary: 'Kiedy zapytanie powinno być metodą, a kiedy surowym SQL-em.',
            lead: 'Eloquent nie jest jedynym narzędziem. Czasem potrzebujesz query buildera, czasem kolekcji, a czasem lokalnego scope\'a. Wybór wpływa na czytelność i wydajność.',
            level: 'core',
            minutes: 14,
            objectives: [
                'Budować lokalne scope\'y i używać ich w zapytaniach',
                'Rozpoznać, kiedy global scope jest złym pomysłem',
                'Przetwarzać wyniki kolekcjami bez N+1',
                'Świadomie wybierać między Eloquentem, query builderem i SQL-em'
            ],
            blocks: [
                {
                    kind: 'prose',
                    title: 'Scope to nazwany warunek',
                    html: '<p>Lokalny scope to metoda modelu, która dodaje warunek do zapytania. Zamiast powtarzać <code>where(\'status\', \'published\')</code> w kontrolerach, tworzysz <code>scopePublished()</code> i wywołujesz <code>Post::published()</code>. Scope może przyjmować parametry, więc nadaje się do filtrów, np. <code>scopeOfType($query, $type)</code>.</p>' +
                        '<p><strong>Global scope</strong> działa na każdym zapytaniu modelu. To potężne i ryzykowne: łatwo zapomnieć, że jakieś zapytanie go omija, albo ukryć dane w miejscu, które powinno je widzieć. Używaj global scope\'ów do rzeczy naprawdę globalnych, np. filtra tenanta, i zawsze dokumentuj, jak je wyłączyć (<code>withoutGlobalScope</code>).</p>' +
                        '<p><strong>Query builder</strong> (<code>DB::table()</code>) nie tworzy modeli. Jest szybszy i prostszy do agregacji, raportów i operacji wsadowych. Eloquent wybieraj, gdy potrzebujesz relacji, castów, zdarzeń modelu i czytelnego kodu domenowego. Nie ma sensu tworzyć modeli tylko po to, by policzyć sumę w raporcie.</p>'
                },
                {
                    kind: 'code',
                    title: 'Scope\'y w modelu',
                    file: 'app/Models/Post.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Post extends Model
{
    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published')
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now());
    }

    public function scopeOfType(Builder $query, string $type): Builder
    {
        return $query->where('type', $type);
    }

    public function scopeRecent(Builder $query, int $days = 30): Builder
    {
        return $query->where('created_at', '>=', now()->subDays($days));
    }
}`,
                    notes: [
                        { label: 'scopePublished', text: 'Nazwa metody z prefiksem <code>scope</code> pozwala wywołać <code>Post::published()</code>. Scope zwraca builder, więc można go łączyć z innymi warunkami.' },
                        { label: 'Builder $query', text: 'Typowanie buildera pomaga IDE i chroni przed pomyłką. Parametry scope\'a przekazujesz po <code>$query</code>.' },
                        { label: 'Łańcuch warunków', text: 'Scope może zawierać kilka warunków. Dzięki temu reguła „co to znaczy opublikowany” żyje w jednym miejscu.' },
                        { label: 'scopeRecent($days)', text: 'Parametr z wartością domyślną pozwala użyć <code>Post::recent()</code> lub <code>Post::recent(7)</code>.' }
                    ],
                    note: 'Scope nie powinien ukrywać złożonej logiki biznesowej ani wykonywać zapytań. To warunek SQL, nie serwis.'
                },
                {
                    kind: 'code',
                    title: 'Eloquent, query builder i kolekcje',
                    file: 'app/Http/Controllers/StatsController.php',
                    lang: 'php',
                    code: String.raw`<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Support\Facades\DB;

class StatsController extends Controller
{
    public function index()
    {
        $published = Post::published()
            ->ofType('article')
            ->withCount('comments')
            ->latest('published_at')
            ->get();

        $byMonth = DB::table('posts')
            ->selectRaw('DATE_FORMAT(published_at, "%Y-%m") as month, COUNT(*) as total')
            ->where('status', 'published')
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        $titles = $published->pluck('title')->map(fn ($title) => str($title)->limit(60));

        return view('stats.index', compact('published', 'byMonth', 'titles'));
    }
}`,
                    notes: [
                        { label: 'Post::published()', text: 'Scope dokłada warunki do zapytania. Łączenie ze <code>withCount</code> i <code>latest</code> działa, bo scope zwraca builder.' },
                        { label: 'DB::table(\'posts\')', text: 'Query builder nie tworzy modeli. Nadaje się do agregacji, gdzie nie potrzebujesz relacji ani castów.' },
                        { label: 'selectRaw', text: 'Surowy fragment SQL. Bezpieczny, bo nie zawiera danych użytkownika. Jeśli zawiera, używaj bindings, nie sklejania stringów.' },
                        { label: 'groupBy(\'month\')', text: 'Grupuje po aliasie kolumny. W niektórych bazach alias w GROUP BY może nie działać — wtedy powtórz wyrażenie.' },
                        { label: 'pluck()->map()', text: 'Kolekcja do transformacji w pamięci. Nie wykonuje dodatkowych zapytań, bo dane są już pobrane.' }
                    ],
                    note: 'Jeśli zapytanie agregacyjne robi się zbyt skomplikowane, rozważ widok SQL, dedykowany model raportowy albo zewnętrzny magazyn analityczny. Nie każdy raport musi być Eloquentem.'
                },
                {
                    kind: 'table',
                    title: 'Kiedy co wybrać',
                    head: ['Sytuacja', 'Narzędzie', 'Dlaczego'],
                    rows: [
                        ['CRUD z relacjami', 'Eloquent', 'Casty, relacje, zdarzenia, czytelność.'],
                        ['Agregacja i raport', 'Query builder', 'Mniej narzutu, prostsze <code>selectRaw</code>.'],
                        ['Operacja wsadowa', 'Query builder', 'Jedno zapytanie zamiast tysięcy modeli.'],
                        ['Przetwarzanie w pamięci', 'Kolekcje', 'Mapowanie, filtrowanie, grupowanie już pobranych danych.'],
                        ['Bardzo złożony SQL', 'DB::select + bindings', 'Gdy builder utrudnia, a plan zapytania jest kluczowy.'],
                        ['Reguła wielokrotna', 'Scope', 'Jedna definicja warunku.'],
                        ['Filtr całego modelu', 'Global scope', 'Ostrożnie; dotyczy każdego zapytania.']
                    ],
                    note: 'Wydajność mierz, nie zgaduj. <code>toSql()</code>, <code>DB::listen()</code> i plan zapytania powiedzą więcej niż intuicja.'
                },
                {
                    kind: 'callout',
                    tone: 'tip',
                    title: 'Kolekcje nie zastępują SQL-a',
                    html: '<p>Nie pobieraj 100 000 rekordów, żeby potem filtrować je w kolekcji. Kolekcje są świetne dla danych, które już masz w pamięci, ale filtrowanie i agregacja powinny dziać się w bazie. <code>Post::all()->where(\'status\', \'published\')</code> to ukryte pobranie całej tabeli. Użyj <code>Post::where(\'status\', \'published\')->get()</code>.</p>'
                },
                {
                    kind: 'checklist',
                    title: 'Zanim przejdziesz dalej',
                    items: [
                        'Umiem nazwać scope i połączyć go z innymi warunkami.',
                        'Wiem, że global scope dotyczy każdego zapytania i bywa ryzykowny.',
                        'Rozróżniam Eloquent, query builder i kolekcje.',
                        'Nie filtruję w pamięci danych, które powinny być filtrowane w SQL.'
                    ]
                }
            ]
        }
    ]);
})(window.LARAVELQUEST);
