FULL AI GENERATED PLATFORM at the moment!

Use with extreme caution and at own risk

Now in Polish only

# LaravelQuest

LaravelQuest to statyczna platforma do nauki **teorii Laravela 11/12**. Nie uruchamia kodu, nie ma sandboxa, edytora ani quizów. Zamiast tego tłumaczy mechanizmy frameworka, pokazuje przykłady z komentarzem i wyjaśnia, dlaczego dana decyzja ma znaczenie.

Platforma działa lokalnie z pliku `index.html` — bez PHP, Composera, bazy danych i bez serwera aplikacyjnego.

---

## Szybki start

### 1. Otwórz bezpośrednio

Kliknij dwukrotnie `index.html` albo uruchom:

```powershell
.\start.ps1
```

lub:

```bat
start.bat
```

### 2. Uruchom lokalny serwer (opcjonalnie)

Jeśli chcesz mieć czyste `http://` zamiast `file://`:

```powershell
.\start.ps1 -Server
```

Skrypt użyje Pythona lub PHP, jeśli są dostępne. Domyślny port to `8123`:

```powershell
.\start.ps1 -Server -Port 9000
```

Nie ma backendu ani API. Serwer jedynie serwuje pliki statyczne.

---

## Co jest w środku

- **49 lekcji** w **12 modułach** i **4 etapach** nauki.
- **303 bloki treści**: wyjaśnienia, tabele, kod PHP/Blade/JS, terminal, checklisty, porównania i podsumowania.
- **92 przykłady kodu** z adnotacjami „co robi ta linia i dlaczego”.
- **Ściągawka** z 142 wpisami w 12 kategoriach, z filtrowaniem i kopiowaniem.
- **Słownik** 54 pojęć z odnośnikami do lekcji.
- Wyszukiwarka obejmująca lekcje, pojęcia i komendy (`Ctrl K` lub `/`).
- Postęp, checklisty, motyw i ostatnia lekcja zapisywane w `localStorage`.
- Motyw jasny „amber day” (domyślny) i ciemny.
- Widok do druku (`Ctrl P`) bez nawigacji i elementów interaktywnych.

### Program

| Etap | Moduły | Tematy |
| --- | --- | --- |
| 01. Zrozum fundament | M01–M02 | filozofia Laravela, struktura projektu, cykl żądania, routing |
| 02. Codzienna praca | M03–M06 | kontrolery, request, walidacja, Blade, Eloquent, baza |
| 03. Skala i bezpieczeństwo | M07–M09 | auth, polityki, middleware, architektura, kolejki, cache |
| 04. Dostarczanie | M10–M12 | API, Sanctum, integracje, frontend, testy, deploy |

Pełna lista lekcji jest widoczna w widoku **Ścieżka nauki**.

---

## Struktura projektu

```text
laravelquest/
├── index.html
├── start.ps1
├── start.bat
├── README.md
├── assets/
│   ├── favicon.svg
│   ├── fonts/
│   │   ├── manrope-latin.woff2
│   │   ├── manrope-latin-ext.woff2
│   │   ├── jetbrains-mono-latin.woff2
│   │   └── jetbrains-mono-latin-ext.woff2
│   ├── css/
│   │   └── app.css
│   └── js/
│       ├── icons.js
│       ├── data.js
│       ├── content-01.js … content-12.js
│       ├── cheatsheet.js
│       ├── glossary.js
│       ├── store.js
│       └── app.js
└── scripts/
    └── validate.js
```

- `data.js` — moduły, etapy, poziomy, helpery i wyszukiwanie lekcji.
- `content-*.js` — treść lekcji; każdy plik odpowiada jednemu modułowi.
- `store.js` — postęp, checklisty, motyw w `localStorage` pod kluczem `laravelquest:v1`.
- `app.js` — routing hash, widoki, wyszukiwarka, podświetlanie kodu, interakcje.
- `app.css` — system wizualny, responsywność, druk.

Wszystko działa jako klasyczne skrypty (bez ES modules i `fetch`), dlatego platformę można otworzyć z `file://`.

---

## Skróty klawiszowe

| Skrót | Działanie |
| --- | --- |
| `Ctrl K` lub `/` | otwórz wyszukiwarkę |
| `↑` / `↓` | wybierz wynik |
| `Enter` | otwórz wynik |
| `Esc` | zamknij wyszukiwarkę lub menu |
| `Ctrl Shift L` | przełącz motyw |

---

## Wersja Laravela

Materiał opisuje **Laravel 11/12**. Tam, gdzie to istotne, lekcje wskazują różnice względem starszych wersji:

- brak `app/Http/Kernel.php` — middleware i wyjątki konfiguruje się w `bootstrap/app.php`;
- brak `app/Console/Kernel.php` — harmonogram i komendy są w `routes/console.php` / `bootstrap/app.php`;
- uproszczona struktura `config/`, `casts()` jako metoda zamiast właściwości `$casts`;
- nowe API kolejek, `Context`, `defer()` i innych mechanizmów opisane w odpowiednich modułach.

Przed wdrożeniem zawsze sprawdź dokumentację dla dokładnej wersji w `composer.json`.

---

## Walidacja treści

Node.js nie jest potrzebny do korzystania z platformy, ale służy do sprawdzenia spójności kursu:

```powershell
node scripts/validate.js
```

Skrypt sprawdza m.in.:

- 12 modułów, 4 etapy i 49 lekcji,
- unikalność ID i kolejność lekcji,
- wymagane pola lekcji i bloków,
- zgodność liczby kolumn w tabelach,
- poprawność adnotacji kodu,
- duplikaty komend w ściągawce,
- odnośniki do nieistniejących lekcji i modułów,
- miejsca pozostawione jako `TODO` / `FIXME`.

Kod wyjścia `0` oznacza sukces, `1` — błędy do poprawy. Ostrzeżenia nie blokują walidacji.

---

## Zapis postępu i prywatność

Platforma nie wysyła żadnych danych. Postęp jest zapisywany wyłącznie w Twojej przeglądarce:

```text
localStorage["laravelquest:v1"] = {
  completed: { "m01-l1": "2026-…" },
  checks: { "m01-l4": [true, false, true, true] },
  theme: "light",
  lastLesson: "m01-l2"
}
```

„Resetuj postęp” w panelu bocznym czyści ten wpis. Dane nie są synchronizowane między urządzeniami.

---

## Drukowanie i dostępność

- Widok lekcji można wydrukować lub zapisać jako PDF (`Ctrl P`). Nawigacja, przyciski i spis treści są ukrywane, a bloki kodu przechodzą na wersję do druku.
- Interfejs ma skip link, widoczne stany fokusu, etykiety ARIA i respektuje `prefers-reduced-motion`.
- Wyszukiwarka ignoruje polskie znaki diakrytyczne: wpisanie `slownik` znajdzie „Słownik”, a `sciezka` — „Ścieżkę”.

---

## Zakres i zasady

Ta platforma jest **materiałem do czytania**, nie środowiskiem ćwiczeniowym. Nie ocenia kodu i nie udaje produkcji. Po każdej lekcji przepisz przykład do własnego projektu, uruchom go lokalnie i sprawdź, jakie skutki ma każda decyzja. To jedyny sposób, w którym teoria zamienia się w umiejętność.
