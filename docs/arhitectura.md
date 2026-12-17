# Arhitectura MusicTuna

## Straturi

```mermaid
flowchart TD
    App["App.vue<br/>AppNav + RouterView"] --> Router["src/router.js<br/>Vue Router"]
    Router --> Views["src/views/*View.vue<br/>câte unul pe rută"]
    Views --> Components["src/components/*.vue<br/>props ↓ · emits ↑"]
    Router -. "beforeEach: requiresAuth / requiresAdmin" .-> Composables
    Views --> Composables["src/composables/<br/>useAuth · useSongs · useTuner · useMetronome · usePersistentRef"]
    Composables --> Lib["src/lib/<br/>auth.js · pitch.js · theory.js · songs.js · storage.js"]
    Components --> Lib
    Composables --> Mic[("Microfon<br/>Web Audio API")]
    Composables --> Store[("localStorage")]
```

- **`src/lib/`**: funcții pure, fără Vue. Aici e logica importantă (YIN, transpunere, căutare, permisiuni, parole),
  testată direct în `tests/pitch.test.js`, `tests/theory.test.js`, `tests/songs.test.js` și `tests/auth.test.js`.
- **`src/composables/`**: stare reactivă și efecte (microfon, sunet, salvare, sesiune). `useSongs` și `useAuth` țin
  starea la nivel de modul, deci toate ecranele, meniul și routerul văd aceleași date fără Pinia.
- **`src/components/`**: blocuri care se repetă. Primesc date prin **props** și anunță acțiunile prin **emits**.
- **`src/views/`**: un fișier pentru fiecare ecran. Leagă composables de componente.

## Ecrane și rute

| Ecran | Rută | View | Machetă |
|---|---|---|---|
| Acordor | `/acordor` (și `/` → redirect) | `TunerView.vue` | [acordor](machete/acordor.excalidraw) |
| Cântări | `/cantari` | `SongsView.vue` | [cantari](machete/cantari.excalidraw) |
| Cântare nouă | `/cantari/nou` (cere cont) | `SongNewView.vue` | [cantare-noua](machete/cantare-noua.excalidraw) |
| Cântare | `/cantari/:id` (`props: true`) | `SongView.vue` | [cantare](machete/cantare.excalidraw) |
| Instrumente | `/instrumente` | `ToolsView.vue` | [instrumente](machete/instrumente.excalidraw) |
| Metronom | `/instrumente/metronom` | `MetronomeView.vue` | [metronom](machete/metronom.excalidraw) |
| Autentificare | `/autentificare` (`?inapoi=` → prop `redirect`) | `LoginView.vue` | [autentificare](machete/autentificare.excalidraw) |
| Aprobări | `/admin` (doar admin) | `AdminView.vue` | [admin](machete/admin.excalidraw) |
| Pagină negăsită | orice altă adresă | `NotFoundView.vue` | — |

Toate ecranele, în afară de acordor, se încarcă la cerere (`() => import(...)`), deci Vite le pune în fișiere JS separate.
`router.afterEach` scrie `meta.title` în titlul tabului. `router.beforeEach` verifică `meta.requiresAuth` și
`meta.requiresAdmin`: fără contul potrivit, trimite la `/autentificare?inapoi=<ruta cerută>`.

## Conturi, roluri și aprobare

| Rol | Cum ajungi | Ce poate |
|---|---|---|
| Vizitator | fără login | acordor, metronom, cântările publicate, favorite, transpunere |
| Utilizator | cont nou din `/autentificare` | tot ce poate vizitatorul, plus cântări noi (status `pending`), vede și șterge cântările lui |
| Admin | contul fix `admin@gmail.com` | cântările lui se publică direct (`approved`); aprobă sau respinge cântările `pending` în `/admin`; șterge orice cântare care nu e demo |

- Regulile stau în `src/lib/songs.js`: `canViewSong`, `canDeleteSong`, `visibleSongs`, `songBadge`, `songStatus`.
  `useSongs` le aplică: `songs` conține doar ce poate vedea utilizatorul curent, iar `approveSong`/`rejectSong`
  refuză orice cont care nu e admin.
- O cântare `pending` sau `rejected` o văd doar autorul și adminul. Cântările salvate înainte de conturi nu au
  status și contează ca publicate (fără autor, deci doar adminul le poate șterge).
- Parolele: PBKDF2-SHA-256, 100 000 de iterații, sare aleatoare pe cont (Web Crypto, fără dependențe). Contul de admin
  are în cod doar sarea și hash-ul. `isStoredAccount` respinge orice cont salvat cu rolul `admin`.
- Meniul are mereu 4 intrări: a patra e „Cont” sau, pentru admin, „Aprobări” cu numărul cântărilor care așteaptă.

## Componente

| Componentă | Props | Emits | Folosită în |
|---|---|---|---|
| `SongCard` | `song`, `favorite`, `badge` | `open(id)`, `toggle-favorite(id)` | Cântări |
| `ApprovalCard` | `song` | `open(id)`, `approve(id)`, `reject(id)` | Aprobări |
| `ChipGroup` | `options`, `modelValue`, `label` | `update:modelValue` | Cântări, Cântare, Cântare nouă, Metronom, Autentificare |
| `SearchInput` | `modelValue`, `placeholder`, `label` | `update:modelValue` | Cântări |
| `KeyPicker` | `modelValue`, `originalKey`, `label` | `update:modelValue` | Cântare, Cântare nouă |
| `StringButton` | `note`, `octave`, `number`, `selected`, `detected` | `select(număr)` | Acordor |
| `ToolCard` | `tool` | `open(tool)` | Instrumente |
| `EmptyState` | `title`, `message`, `actionLabel` | `action` | Cântări, Cântare, Aprobări, 404 |
| `PageHeader` | `title`, `subtitle`, `backTo` (+ slot `actions`) | — | toate ecranele |
| `ChordSheet` | `lines`, `showChords`, `size` | — | Cântare, Cântare nouă |
| `TunerGauge` | `cents`, `inTune` | — | Acordor |
| `AppNav` | `items` (cu `badge` opțional) | — | App |
| `AppIcon` | `name`, `size`, `filled` | — | peste tot |

## Fluxul acordorului

1. `useTuner.start()` cere microfonul cu `getUserMedia`, fără filtrele pentru apeluri (ecou, zgomot, gain automat).
2. Un `AnalyserNode` dă cadre de 4096 de eșantioane; la fiecare cadru de animație, `estimatePitch()` (YIN) întoarce
   frecvența sau `null`.
3. `PitchTracker` netezește valorile (mediană pe 5 cadre). Un salt mare trebuie confirmat de două cadre la rând,
   iar ultima citire e păstrată cel mult 0,9 s.
4. `TunerView` calculează coarda țintă (manuală sau cea mai apropiată), abaterea în cenți și mesajul. „Acordat” apare
   doar la |abatere| ≤ 5 cenți și doar pe o citire proaspătă.
5. Microfonul se eliberează la Stop, la ieșirea din ecran sau când pagina trece în fundal.

## Transpunerea

`transposeNote()` păstrează **treapta** notei în gamă, nu doar distanța în semitonuri: `Bb` din Do major devine `C` în
Re major, nu `A#`. Acordurile cu alterații duble revin la scrierea după armura tonalității țintă. Textul salvat nu se
schimbă niciodată; tonalitatea de citire se salvează separat, pentru fiecare cântare.

## Date salvate (localStorage)

| Cheie | Conținut |
|---|---|
| `musictuna.songs.v1` | cântările adăugate `{ id, title, key, text, demo: false, status, authorEmail, authorName, createdAt, reviewedAt? }` |
| `musictuna.accounts.v1` | conturile de utilizator `{ id, name, email, role: 'user', salt, passwordHash, createdAt }` |
| `musictuna.session.v1` | `{ email }` al contului conectat sau `null` |
| `musictuna.favorites.v1` | lista de id-uri favorite |
| `musictuna.readingKeys.v1` | `{ [id]: tonalitate }` pentru citire |
| `musictuna.a4`, `musictuna.tuning` | calibrarea și acordajul acordorului |
| `musictuna.showChords`, `musictuna.textSize` | preferințele de citire |
| `musictuna.bpm`, `musictuna.beatsPerBar` | setările metronomului |

Valorile corupte sau invalide sunt ignorate la citire și se folosesc valorile implicite.

## Responsive

- Mobil întâi; `lg:` (≥ 1024 px) trece la layout de desktop.
- Navigarea: bară fixă jos pe mobil, bară laterală de 256 px pe desktop (aceeași componentă `AppNav`).
- Grilele au `grid-cols-1` și `min-w-0`, ca un conținut lat să nu împingă pagina peste 375 px.
- Capturi la 375 și 1280 px: [`docs/capturi/`](capturi/).

## Publicare

- **Docker**: `compose.yaml` are două servicii.
  - `web`: `Dockerfile` în două etape (Node 22 construiește, nginx servește), pe portul 8080. `nginx.conf` trimite
    `index.html` pentru orice rută, ca Vue Router să funcționeze și la reîncărcare.
  - `app`: mediul de dezvoltare (`node:22-alpine`, cu yarn). Folderul proiectului e montat în `/app`, iar
    `node_modules` stă într-un volum separat, pentru că binarele de Windows nu merg pe Linux. În
    `docker compose exec app sh` rulezi `yarn` și `yarn dev` (5173). Vite verifică fișierele periodic, pentru că
    modificările făcute pe Windows nu ajung ca evenimente în container.
- **GitHub Pages**: `.github/workflows/deploy-pages.yml` rulează testele, construiește cu `--base=/<repo>/`, copiază
  `index.html` în `404.html` și publică la fiecare push pe `main`.
- **CI**: `.github/workflows/ci.yml` rulează `bin/check` și construiește imaginea Docker la fiecare push.

## Decizii

| Decizie | Motiv |
|---|---|
| Fără backend | Toate funcțiile merg local. Nu trimitem audio pe server, deci latența rămâne mică și nu avem date private de protejat. |
| Conturi locale, fără server | Arată rolurile și fluxul de aprobare fără backend. Limita e clară: conturile și aprobările există doar în browserul curent (adminul vede doar cântările trimise din același browser), iar cine are acces la browser poate modifica localStorage. Pentru conturi reale e nevoie de un server care verifică parola și rolul. |
| Composables în loc de Pinia | Starea e mică. Un `ref` la nivel de modul e suficient și ușor de explicat. |
| `createWebHistory` + `404.html` | Adrese curate (`/cantari/nou`) atât pe Pages, cât și în nginx. |
| `AnalyserNode` în loc de `AudioWorklet` | E mai simplu. 4096 de eșantioane la fiecare cadru de animație sunt suficiente pentru acordaj. |
| JavaScript, nu TypeScript | Mai puțină configurare pentru un proiect de curs. Contractele sunt documentate în props și JSDoc. |
