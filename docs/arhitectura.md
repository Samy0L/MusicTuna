# Arhitectura MusicTuna

## Straturi

```mermaid
flowchart TD
    App["App.vue<br/>AppNav + RouterView"] --> Router["src/router.js<br/>Vue Router"]
    Router --> Views["src/views/*View.vue<br/>câte unul pe rută"]
    Views --> Components["src/components/*.vue<br/>props ↓ · emits ↑"]
    Router -. "beforeEach: requiresAuth / requiresAdmin" .-> Composables
    Views --> Composables["src/composables/<br/>useAuth · useSongs · useTuner · useMetronome"]
    Composables --> Lib["src/lib/<br/>auth.js · pitch.js · theory.js · songs.js · storage.js"]
    Components --> Lib
    Composables --> Mic[("Microfon<br/>Web Audio API")]
    Composables --> Store[("localStorage")]
```

- **`src/lib/`**: funcții pure, fără Vue. Aici e logica importantă (YIN, transpunere, căutare, permisiuni, parole),
  testată direct în `tests/pitch.test.js`, `tests/theory.test.js`, `tests/songs.test.js` și `tests/auth.test.js`.
- **`src/composables/`**: stare reactivă și efecte (microfon, sunet, salvare, sesiune). `useSongs` și `useAuth` țin
  starea la nivel de modul, deci toate ecranele, meniul și routerul văd aceleași date fără Pinia.
- **Fără `computed` și `watch`** (nu s-au făcut la curs). Valorile calculate sunt funcții apelate în template
  (`currentUser()`, `visible()`, `cents()`): Vue le apelează la fiecare redesenare și ține minte ce `ref`-uri citesc,
  deci ecranul se actualizează la fel. Prețul: rezultatul nu e păstrat între redesenări, iar funcțiile se recalculează;
  la câteva cântări și 6 coarde nu se simte. Salvarea în localStorage se face explicit, în funcția care schimbă datele
  (`addSong`, `toggleFavorite`, `stepA4`...), iar reacțiile la o alegere stau în handlere (`changeTuning`, `changeMode`).
- **`src/components/`**: blocuri care se repetă. Primesc date prin **props** și anunță acțiunile prin **emits**.
- **`ConfirmDialog`**: confirmările (ștergere, respingere, plecare cu text nesalvat) trec prin dialogul aplicației, nu
  prin `window.confirm`. Ecranul ține un `ref` (de ex. `askDelete`), afișează dialogul cu `v-if` și face acțiunea
  la `@confirm`; la `@cancel` doar ascunde dialogul.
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
| Autentificare | `/autentificare` (`?inapoi=` citit cu `useRoute()`) | `LoginView.vue` | [autentificare](machete/autentificare.excalidraw) |
| Aprobări | `/admin` (doar admin) | `AdminView.vue` | [admin](machete/admin.excalidraw) |
| Pagină negăsită | orice altă adresă | `NotFoundView.vue` | — |

Ecranele sunt importate direct la începutul lui `router.js`, ca orice componentă. Vite le pune într-un singur fișier JS.
`router.afterEach` scrie `meta.title` în titlul tabului. `router.beforeEach` verifică `meta.requiresAuth` și
`meta.requiresAdmin`: fără contul potrivit, trimite la `/autentificare?inapoi=<ruta cerută>`.

## Conturi, roluri și aprobare

| Rol | Cum ajungi | Ce poate |
|---|---|---|
| Vizitator | fără login | acordor, metronom, cântările publicate, favorite, transpunere |
| Utilizator | cont nou din `/autentificare` | tot ce poate vizitatorul, plus cântări noi (status `pending`), vede și șterge cântările lui |
| Admin | contul fix `admin@gmail.com` | cântările lui se publică direct (`approved`); aprobă sau respinge cântările `pending` în `/admin`; șterge orice cântare care nu e demo |

- Regulile stau în `src/lib/songs.js`: `canViewSong`, `canDeleteSong`, `visibleSongs`, `songBadge`, `songStatus`.
  `useSongs` le aplică: `songs()` întoarce doar ce poate vedea utilizatorul curent, iar `approveSong`/`rejectSong`
  refuză orice cont care nu e admin.
- O cântare `pending` sau `rejected` o văd doar autorul și adminul. Cântările salvate înainte de conturi nu au
  status și contează ca publicate (fără autor, deci doar adminul le poate șterge).
- Login: `checkLogin()` caută contul după email și compară parola direct, ca în exemplul de la curs. Contul de admin
  (`admin@gmail.com` / `1234`) e o constantă în `src/lib/auth.js`; înregistrarea dă doar rolul `user` și refuză
  emailul adminului.
- Parolele stau necriptate în localStorage, iar formularul „Cont nou” spune asta. Cine are acces la browser poate
  citi parolele sau se poate face admin modificând localStorage: conturile arată rolurile, nu protejează nimic.
- Meniul are mereu 4 intrări: a patra e „Cont” sau, pentru admin, „Aprobări” cu numărul cântărilor care așteaptă.

## Componente

| Componentă | Props | Emits | Folosită în |
|---|---|---|---|
| `SongCard` | `song`, `favorite`, `badge` | `open(id)`, `toggle-favorite(id)` | Cântări |
| `ApprovalCard` | `song` | `open(id)`, `approve(id)`, `reject(id)` | Aprobări |
| `ChipGroup` | `options`, `modelValue`, `label`, `stretch` | `update:modelValue` | Cântări, Cântare, Cântare nouă, Metronom, Autentificare |
| `SearchInput` | `modelValue`, `placeholder`, `label` | `update:modelValue` | Cântări |
| `KeyPicker` | `modelValue`, `originalKey`, `label` | `update:modelValue` | Cântare, Cântare nouă |
| `StringButton` | `note`, `octave`, `number`, `selected`, `detected` | `select(număr)` | Acordor |
| `ToolCard` | `tool` | `open(tool)` | Instrumente |
| `EmptyState` | `title`, `message`, `actionLabel` | `action` | Cântări, Cântare, Aprobări, 404 |
| `PageHeader` | `title`, `subtitle`, `backTo`, `display`, `wideActions` (+ slot `actions`) | — | toate ecranele |
| `ChordSheet` | `lines`, `showChords`, `size` | — | Cântare, Cântare nouă |
| `TunerGauge` | `cents`, `inTune` | — | Acordor |
| `AppNav` | `items` (cu `badge` opțional) | — | App |
| `AppIcon` | `name`, `size`, `filled` | — | peste tot |
| `ConfirmDialog` | `title`, `message`, `confirmLabel`, `cancelLabel`, `tone` | `confirm`, `cancel` | Cântare, Cântare nouă, Aprobări (cu `v-if`) |

## Fluxul acordorului

1. `useTuner.start()` cere microfonul cu `getUserMedia`, fără filtrele pentru apeluri (ecou, zgomot, gain automat).
2. Un `AnalyserNode` dă cadre de 4096 de eșantioane; la fiecare cadru de animație, `estimatePitch()` (YIN) întoarce
   frecvența sau `null`.
3. `PitchTracker` netezește valorile (mediană pe 5 cadre). Un salt mare trebuie confirmat de două cadre la rând,
   iar ultima citire e păstrată cel mult 0,9 s.
4. `TunerView` calculează coarda țintă (manuală sau cea mai apropiată), abaterea în cenți și mesajul. „Acordat” apare
   doar la |abatere| ≤ 5 cenți și doar pe o citire proaspătă.
5. Microfonul se eliberează la Stop, la ieșirea din ecran sau când pagina trece în fundal.
6. Indicatorul de nivel de lângă butonul de microfon arată semnalul real: `inputLevel()` (`src/lib/pitch.js`)
   transformă RMS-ul cadrului în dBFS și îl întinde pe intervalul −60…0 dB; `useTuner` îl lasă să scadă treptat
   (`max(nou, vechi × 0,85)`). Fără microfon, indicatorul rămâne stins.

## Transpunerea

`transposeNote()` păstrează **treapta** notei în gamă, nu doar distanța în semitonuri: `Bb` din Do major devine `C` în
Re major, nu `A#`. Acordurile cu alterații duble revin la scrierea după armura tonalității țintă. Textul salvat nu se
schimbă niciodată; tonalitatea de citire se salvează separat, pentru fiecare cântare.

## Date salvate (localStorage)

| Cheie | Conținut |
|---|---|
| `musictuna.songs.v1` | cântările adăugate `{ id, title, key, text, demo: false, status, authorEmail, authorName, createdAt, reviewedAt? }` |
| `musictuna.accounts.v2` | conturile de utilizator `{ name, email, password, role: 'user' }` |
| `musictuna.session.v2` | emailul contului conectat sau `null` |
| `musictuna.favorites.v1` | lista de id-uri favorite |
| `musictuna.readingKeys.v1` | `{ [id]: tonalitate }` pentru citire |
| `musictuna.a4`, `musictuna.tuning` | calibrarea și acordajul acordorului |
| `musictuna.showChords`, `musictuna.textSize` | preferințele de citire |
| `musictuna.bpm`, `musictuna.beatsPerBar` | setările metronomului |

Dacă textul salvat nu e JSON valid, se folosesc valorile implicite. Forma datelor nu se mai verifică la citire: localStorage
e scris doar de aplicație. Cheile `v2` ale conturilor au înlocuit `v1`, unde parolele erau salvate ca hash; conturile
vechi nu mai sunt citite.

## Identitate vizuală

Aplicația arată ca un instrument, nu ca un panou de administrare: fundal cărbune cald, o singură culoare de accent
(chihlimbar), fără umbre, gradiente sau sticlă. Cardurile au fost înlocuite cu rânduri despărțite de o linie; panoul
(`.panel`) apare doar pentru suprafața principală a unui ecran (acordorul, metronomul, previzualizarea).

Tokenurile stau în [`src/style.css`](../src/style.css), în `@theme`; Tailwind le transformă în clase (`bg-surface`,
`text-accent`, `border-line-strong`).

| Token | Valoare | Rol |
|---|---|---|
| `bg`, `surface`, `elevated` | #181614, #201d1a, #2a2622 | fundalul paginii, panourile, elementul ales (meniu, control segmentat) |
| `line`, `line-strong` | #35302a, #4b453d | liniile dintre rânduri; contururile controalelor |
| `ink`, `muted`, `subtle` | #f2ece2, #a39d94, #746e66 | text principal, text secundar, doar pentru elemente fără text (gradații, liniuța „fără citire”) |
| `accent`, `accent-strong` | #d4a35b, #e2b571 | acțiunea principală, acordurile, elementul activ, acul acordorului; `accent-strong` la hover |
| `tuned` | #84c59b | doar starea „Acordat” din acordor |
| `warn` | #93b4d1 | „În așteptare” și atenționări; albastru, ca să nu se confunde cu chihlimbarul |
| `danger`, `violet` | #e9736b, #b9a8d9 | erori, ștergere și respingere; eticheta „Demo” |

Contrastul pe `bg` (WCAG): `ink` 15,4, `muted` 6,7, `accent` 7,9, `tuned` 9,0, `warn` 8,3, `danger` 6,1, `violet`
8,3. `subtle` are 3,6, de aceea nu se folosește pentru text.

Fonturi, ambele în [`src/assets/fonts/`](../src/assets/fonts) (licența SIL OFL, fișierul ei e lângă font); nu se
încarcă nimic de pe alte servere:

- **Atkinson Hyperlegible Next** (`font-sans`): toată interfața, inclusiv nota din acordor, BPM-ul și valorile
  numerice (cu `tabular-nums`, ca cifrele să nu sară când se schimbă). Are formele B/8 și l/I/1 ușor de deosebit,
  ceea ce contează când citești `Bm` de pe pupitru. Zero-ul e tăiat și nu are variantă fără bară.
- **Edwin** (`font-serif`): fontul de text al MuseScore, doar pentru conținutul muzical: titlurile cântărilor,
  versurile și numele aplicației din meniu. Fișierele OTF sunt cele originale (licența rezervă numele „Edwin”).

Scara de text: 11–13 px pentru etichete și meta, 14 px textul de interfață, 16–18 px titlurile de rând, 24 px titlurile
de ecran (28–34 px în Edwin pentru titlul unei cântări), 72–88 px nota din acordor și 88–104 px BPM-ul.

Raze: `--radius-control` (6 px) pentru butoane, câmpuri, controale segmentate; `--radius-panel` (10 px) pentru
panouri și dialog. Formele rotunde au rămas doar unde forma înseamnă ceva: comutatorul, mânerul glisorului,
ledul de stare, avatarul cu inițiale și numărul de pe meniu.

Clase de componentă (`@layer components`):

| Clasă | Ce este |
|---|---|
| `.panel` | suprafața principală a ecranului: `surface`, contur `line`, colțuri de 10 px |
| `.btn-primary`, `.btn-secondary`, `.btn-danger` | butoane de 44 px înălțime (ținta minimă pe telefon) |
| `.btn-icon` | buton pătrat de 44 px, doar cu iconiță; are mereu `aria-label` și, pe desktop, `data-tip` |
| `.field`, `.select` | câmpuri de text și liste derulante, cu contur de accent la focus |
| `.switch`, `.range` | comutator (checkbox) și cursor (range) desenate cu tokenurile, cu pista plină până la valoare (`--fill`) |
| `.badge`, `.notice`, `.label` | etichete de stare, mesaje în pagină (cu nuanța stării), etichete de câmp |
| `.chord` | acordurile, oriunde apar (foaia de citire, butoanele de inserare) |
| `[data-tip]` | eticheta care apare la hover/focus pe dispozitivele cu mouse |

Focusul de la tastatură e un contur de 2 px în `accent`, pe toate elementele interactive.

## Responsive

- Mobil întâi; layoutul se reorganizează, nu doar se micșorează.
- Navigarea, aceeași componentă `AppNav` în trei forme: bară cu 4 file jos sub 768 px, șină de iconițe de 76 px de la
  `md:`, bară laterală de 224 px cu numele aplicației de la `lg:`.
- Acordorul: pe telefon, cadranul, valorile, coardele și setările stau una sub alta; pe desktop, valorile și setările
  stau într-o coloană de 17 rem în dreapta cadranului, iar coardele dedesubt, pe toată lățimea (`grid-template-areas`).
- Cântarea: setările de citire stau deasupra versurilor pe telefon și într-o coloană fixă (sticky) în dreapta pe
  desktop.
- Grilele au `grid-cols-1` și `min-w-0`, ca un conținut lat să nu împingă pagina peste 375 px. Verificat fără derulare
  orizontală la 375, 768, 1024, 1280 și 1440 px.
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
| Cod la nivelul cursului | Ecranele și componentele folosesc `ref`, funcții, `v-model`, `v-if`, `v-for`, evenimente, props și emits și Vue Router, fără `computed`, `watch`, promisiuni proprii, `nextTick` sau `useTemplateRef`. Rămân mai grele doar părțile fără de care funcția nu merge: algoritmul YIN din `src/lib/pitch.js`, transpunerea pe trepte din `src/lib/theory.js` și accesul la microfon și sunet din `useTuner` și `useMetronome`. |
| Metronom cu `setTimeout` | Codul e scurt și ușor de explicat: la fiecare bătaie se cântă un clic și se programează bătaia următoare, cu tempoul curent (fără `watch`). Momentul se socotește de la bătaia planificată, deci întârzierile nu se adună. Limita: o bătaie poate întârzia câteva milisecunde dacă pagina e ocupată, iar în fundal browserul încetinește timerele. |
