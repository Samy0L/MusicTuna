# Jurnal de lucru cu AI

Fiecare intrare: ce am cerut, ce a făcut agentul, cum s-a verificat, ce am verificat eu și ce rămâne deschis.
Agent folosit: Claude Code (model Claude Opus 5.5), în VS Code.

---

## 2026-12-16: Analiza proiectului MusicMind față de cerințele Status 1

**Cerere:** „Analizează codul din aplicație și spune-mi care e statusul actual ținând cont de cerințe” (lista de criterii Status 1).

**Ce a făcut agentul:** a citit structura repo-ului MusicMind, istoricul git, workflow-ul CI și fișierul compose. A verificat
pe GitHub dacă Pages e activat (`has_pages: false`, adresa dădea 404).

**Concluzie:** aplicația era în Flutter/Dart, deci criteriile pentru Vue 3/Tailwind (5,5 puncte) nu erau îndeplinite.
Lipseau și machetele Excalidraw, skill-ul, `bin/check`, `docs/ai-log.md` și publicarea pe Pages. Istoricul avea doar
4 commit-uri foarte mari. Estimare: ~1 punct din 10 dacă se cere strict Vue.

**Decizia mea:** fac o copie, MusicTuna, și o transform ca să respecte cerințele.

---

## 2026-12-16: Copia MusicTuna și rescrierea în Vue 3 + Tailwind

**Cerere:** „Fă o copie a proiectului în D:\Proiecte personale, numește-o MusicTuna și transformă codul să corespundă cerințelor.”

**Ce a făcut agentul** (pe ramura `vue-migrare`, câte un commit pe pas):

1. A clonat MusicMind în `D:\Proiecte personale\MusicTuna` (cu istoric, fără `.env`, build-uri și cache-uri) și a scos
   remote-ul, ca să nu se poată face push din greșeală în repo-ul MusicMind. MusicMind a rămas neatins.
2. A eliminat codul Flutter și FastAPI din copie. A păstrat imaginile de referință în `docs/design/referinte/`.
3. A creat proiectul Vite cu Vue 3.5, Vue Router 5, Tailwind 4, Vitest, Vue Test Utils și ESLint.
4. A portat din Dart în JavaScript algoritmul YIN (`src/lib/pitch.js`) și urmărirea înălțimii. A rescris teoria
   acordurilor (`src/lib/theory.js`) cu transpunere care păstrează treapta, plus căutarea fără diacritice și validarea.
5. A scris 12 componente (7 cu emits), composables pentru microfon, metronom, cântări și preferințe, apoi 7 ecrane cu rute.
6. A adăugat Dockerfile + nginx + compose, workflow-uri pentru CI și GitHub Pages, `bin/check` cu verificarea structurii,
   skill-ul `ecran-nou`, `AGENTS.md` și documentația.
7. A generat machetele Excalidraw cu un script Node, rulat o singură dată în afara repo-ului (nu e inclus).
   Machetele au fost desenate după ecranele implementate, nu înainte.

**Verificare făcută de agent:**

- `bin/check`: structură ✓, ESLint ✓, **81 de teste Vitest trecute**, build Vite ✓. Rulat și pe o clonă curată,
  după `npm ci`, ca în GitHub Actions. `bin/check` eșuează (cod 1) dacă lipsește macheta unei rute.
- Capturi cu Chrome headless la 375 px (prin iframe, pentru că fereastra headless are minimum ~500 px) și la 1280 px,
  pentru toate cele 6 ecrane, inspectate vizual. Probleme găsite și corectate: acordorul depășea 375 px (șase butoane de
  56 px); butoanele metronomului se turteau pe mobil (`flex-1` într-o coloană).
- Docker: imaginea construită local (102 MB). Containerul răspunde 200 pe `/`, `/acordor`, `/cantari/nou`, `/instrumente/metronom`.
- Build cu `--base=/MusicTuna/`: căile din `index.html` și logo-ul folosesc baza corectă.
- Machetele au fost încărcate cu `restore` și `exportToSvg` din `@excalidraw/excalidraw` 0.18.1, în Chrome headless:
  toate cele 6 au cadrele de 375 și 1280 px.
- **Acordorul în Chrome real**, cu microfon simulat de Chrome (`--use-file-for-fake-audio-capture`) care redă un fișier
  WAV **sintetic**:
  - La2 la +12 cenți → „A2 · 110.8 Hz · +12 cenți față de A2”, „Prea sus”; coarda 6 aleasă manual → +512 cenți;
    după Stop, citirea dispare.
  - Mi4 exact → „0 cenți”, „Acordat”, coarda E4 evidențiată. Captură:
    [`capturi/acordor-1280-semnal-sintetic-e4.png`](capturi/acordor-1280-semnal-sintetic-e4.png).
  - Proba a găsit o eroare reală: coarda auzită nu era evidențiată în modul Auto (clase Tailwind în conflict).
    Corectată, cu test.
- Test de fum în Chrome pe toate cele 7 rute, la 375 și 1280 px: fără erori JavaScript, fără scroll orizontal,
  titlul tabului corect, metronomul pornește și se oprește, iar butonul Back funcționează.

**Ce NU s-a verificat:**

- Acordorul cu o **chitară reală** și un microfon fizic. Toate probele au folosit semnale sintetice (curate, fără zgomot),
  deci nu dovedesc acuratețea sau stabilitatea pe instrument.
- Workflow-urile GitHub Actions nu au rulat încă, pentru că repo-ul nu e urcat. Pages nu e activat.
- Sunetul metronomului nu a fost ascultat; s-au testat doar interfața și schimbarea tempoului.
- `npm install` avertizează că o dependență indirectă a lui `@vue/test-utils` cere Node ≥ 22.22. Local e 22.20 și totul merge.

**De verificat de mine:** _(completează)_

- [ ] Am citit și pot explica `src/router.js`, `SongsView.vue`, `SongCard.vue`, `KeyPicker.vue`, `useTuner.js`.
- [ ] Am deschis machetele în excalidraw.com și le-am ajustat unde nu corespund cu ce vreau.
- [ ] Am testat acordorul cu chitara: rezultat …
- [ ] Am urcat repo-ul și am activat Pages: adresa …
- [ ] Timp în Toggl pentru această etapă: …

---

## 2026-12-16: Serviciul Compose redenumit din `web` în `app`

**Cerere:** redenumesc serviciul în `app`, ca să meargă comenzile de la curs (`docker compose exec app sh`).
**Ce am făcut eu:** am schimbat `web:` în `app:` în `compose.yaml`. Am adăugat în `compose.yaml` și în `README.md` comenzile
`docker compose exec app sh` și `docker compose down`.
**Ce a făcut agentul:** a căutat alte referințe la serviciul `web` (CI, `bin/check`, documentație) și n-a găsit niciuna. CI-ul
folosește `docker build`/`docker run`, nu Compose. A verificat comenzile și a scris această intrare.
**Verificare (agent):**

- `docker compose config --services` → `app`.
- Cu containerul vechi `musictuna-web-1` încă pornit, `docker compose exec app sh` dă `service "app" is not running`.
  Containerul vechi ține și portul 8080, deci un `docker compose up` simplu nu poate porni `app` pe același port.
- Într-un proiect separat (`-p mtverify`, port 8081, șters apoi): `exec app sh` deschide shell-ul (Alpine 3.24, `node`
  absent, fișierele compilate în `/usr/share/nginx/html`); `/`, `/acordor` și `/cantari/nou` răspund 200.
- `npm run check`: toate verificările au trecut.

**Rămâne deschis:** containerul vechi se oprește o singură dată cu `docker compose up -d --build --remove-orphans`.
Apoi `docker compose exec app sh` merge pe proiectul principal.

**Continuare (cu acordul meu):** agentul a rulat `docker compose up -d --build --remove-orphans`. `musictuna-web-1` a
fost înlocuit de `musictuna-app-1` pe 8080, iar `docker compose exec app sh` merge.

## 2026-12-16: `cerinte.md` actualizat după publicarea pe Pages

**Cerere:** care e stadiul proiectului; apoi actualizează `cerinte.md`.
**Ce a făcut agentul:** a verificat starea repo-ului și a publicării. A scos din „Ce rămâne de făcut” pașii deja
făcuți (unirea ramurii, push-ul, activarea Pages) și a trecut adresa Pages în tabel.
**Verificare (agent):**

- `main` e identic cu `origin/main`; `vue-migrare` e unită în `main`.
- API-ul public GitHub: „Verificare” și „Publicare GitHub Pages” au trecut pe ultimul commit.
- <https://samy0l.github.io/MusicTuna/> încarcă fișierele compilate din `/MusicTuna/assets/`. În Chromium (Playwright),
  `/cantari/nou` afișează „Cântare nouă” și formularul. Codul HTTP e 404, pentru că Pages servește `404.html`.
- `npm run check`: toate verificările au trecut.

**Rămâne deschis:** proba acordorului cu chitara, Toggl, revizuirea codului și a machetelor.

## 2026-12-16: Autentificare opțională, roluri și aprobarea cântărilor

**Cerere:** o pagină de login, fără să fie obligatorie pentru a folosi aplicația. Ca utilizator pot adăuga cântări. Ca
admin (`admin@gmail.com` / `1234`) am un meniu în care aprob cântările utilizatorilor; ce adaug eu ca admin se publică
direct. Fără commit la final.
**Ce a făcut agentul:**

- `src/lib/auth.js` (nou): validare, hash de parolă PBKDF2 prin Web Crypto (fără dependențe noi), contul fix de admin
  (în cod stă doar hash-ul), `safeRedirect` pentru `?inapoi=`.
- `src/lib/songs.js`: statusul cântării (`pending` / `approved` / `rejected`), autorul, `canViewSong`, `canDeleteSong`,
  `visibleSongs`, `songBadge`, `songOrigin`. Cântările vechi, fără status, contează ca publicate.
- `src/composables/useAuth.js` (nou); `useSongs` filtrează după utilizator, iar `approveSong`/`rejectSong` refuză orice
  cont care nu e admin.
- Router: `/autentificare` (`LoginView`, cu login, cont nou și profil) și `/admin` (`AdminView`, „Aprobări”).
  `/cantari/nou` cere cont. Garda `beforeEach` trimite la `/autentificare?inapoi=…`.
- Componente: `ApprovalCard` (nouă, emits `open` / `approve` / `reject`), `SongCard` cu prop `badge`, `AppNav` cu număr
  de cântări în așteptare. Meniul are 4 intrări: „Cont” sau, pentru admin, „Aprobări”.
- `SongView`: banner „În așteptare” / „Respinsă”, cu Aprobă / Respinge pentru admin; coșul doar pentru autor și admin.
  `SongNewView`: mesaj despre aprobare sau publicare directă.
- Machete: `autentificare` (3 cadre, inclusiv profilul) și `admin`. În cele 6 machete vechi a adăugat „Cont” în meniu
  și note despre etichete și bannere. SVG-urile au fost generate cu același tip de redare ca cele existente: pe cele
  6 vechi, nemodificate, rezultatul era identic byte cu byte cu SVG-urile din repo.
- `scripts/check-structure.mjs`: numele de rute fără duplicate (redirecționarea `{ name: 'autentificare' }` era
  numărată ca ecran).
- Documentație: README, AGENTS.md, `arhitectura.md`, `cerinte.md`, `prezentare.md`, skill-ul `ecran-nou`; capturi noi
  la 375 și 1280 px pentru Autentificare și Aprobări.

**Verificare (agent):**

- `npm run check`: structură (8 ecrane, toate cu machetă), ESLint, Vitest, build: toate trec.
- Teste noi: `tests/auth.test.js` (validare, hash, contul de admin, redirecționare sigură), permisiunile din
  `tests/songs.test.js`, `ApprovalCard` și eticheta `SongCard` în `tests/components.test.js`, iar în `tests/views.test.js`:
  vizitator redirecționat, parolă greșită, fluxul complet utilizator → admin → vizitator, cântarea adminului publicată
  direct, utilizator fără drept pe `/admin`.
- În Chromium (Playwright, `npm run dev`): cont nou, cântare trimisă, login `admin@gmail.com` / `1234`, Aprobă. Contul
  salvat are doar sare și hash, nu parola. Fără scroll orizontal la 375 px pe `/autentificare`, `/admin`, `/cantari`,
  `/cantari/nou`. A corectat un spațiu lipsă după „În așteptare.” în banner.
- Machetele: câmpurile elementelor, id-urile unice și ordinea cadrelor verificate față de machetele originale.
  Nu au fost deschise în excalidraw.com.

**Am respins / corectat:** _(completează)_
**Rămâne deschis:**

- Conturile sunt locale, fără server. Adminul vede doar cântările trimise din același browser, iar cine are acces la
  browser poate modifica localStorage. Pentru conturi reale ar fi nevoie de un backend.
- Favoritele rămân ale browserului, nu ale contului.
- De verificat de mine: fluxul de mai sus pe telefon și pe Pages (HTTPS); machetele noi în excalidraw.com.

---

## 2026-12-17: Serviciu de dezvoltare cu Node în Docker (`yarn dev` în container)

**Cerere:** după `docker compose exec app sh`, comenzile `yarn` și `yarn dev` dădeau `yarn: not found`. Am cerut un
serviciu de dezvoltare cu Node. La întrebarea agentului am ales ca `app` să fie containerul cu Node (ca în notițele de
la curs), iar cel cu nginx să se numească din nou `web`.
**Cauza:** serviciul `app` era imaginea finală din `Dockerfile`: doar nginx și fișierele compilate, fără Node, deci
fără yarn și npm.
**Ce a făcut agentul:**

- `compose.yaml`: `app` = `node:22-alpine` (are yarn 1.22), folderul proiectului montat în `/app`, `node_modules` într-un
  volum separat, portul 5173. Containerul așteaptă comenzi (`tail -f /dev/null`, cu `init: true` ca să se oprească
  imediat). `web` = imaginea nginx de până acum, pe 8080.
- `vite.config.js`: doar când `MUSICTUNA_DOCKER=1`, serverul ascultă pe toate interfețele, rămâne strict pe 5173 și
  verifică fișierele periodic (la 300 ms, fără `docs/`, `dist/`, `coverage/`, `.playwright-mcp/`). Pe Windows,
  `npm run dev` merge ca înainte.
- `package.json`: `vue-eslint-parser` trecut explicit la `devDependencies` (aceeași versiune 10.5.1, deja instalată de
  npm ca dependență „peer” a lui `eslint-plugin-vue`). Motiv: yarn 1 nu instalează dependențele „peer”, iar fără el
  `yarn lint` cădea. În `package-lock.json` s-au schimbat doar cele două rânduri necesare.
- `.gitignore`: `yarn.lock` (lista oficială de pachete rămâne `package-lock.json`, folosită de CI, Docker și Pages).
- README (tabelul serviciilor și comenzile), AGENTS.md, `arhitectura.md`, `cerinte.md`, `prezentare.md`.

**Verificare (agent):**

- În containerul nginx de dinainte (pe atunci `app`): `node`, `npm`, `yarn` lipsesc; există doar nginx.
- Cu `fs.watch` în container, un fișier creat pe Windows nu a produs niciun eveniment în 6 s. De aici verificarea
  periodică. Cu ea, Vite a văzut o modificare temporară din `index.html` („page reload”, de două ori: modificare și
  restaurare) și schimbarea din `vite.config.js` (a repornit singur).
- În container: Node 22.24, yarn 1.22.22; `yarn` (aproximativ 1,5 minute), `yarn dev`, apoi din Windows
  `http://localhost:5173/` și `/cantari/nou` → 200. Pagina `/cantari` s-a încărcat în Chromium, fără erori în consolă.
  `yarn lint` trece (după `vue-eslint-parser`), `yarn test` 107/107, `sh bin/check` trece complet. `web` pe 8080 → 200.
- Procesor în repaus, cu `yarn dev` pornit: 7–10% verificând tot folderul, 4–5% după excluderea folderelor de mai sus.
- `npm ci --dry-run` pe Windows: `package.json` și `package-lock.json` sincronizate.
- Pe Windows, `npm run dev` cu containerul pornit trece singur pe 5174, pentru că 5173 e ocupat de Docker.
- Modificarea temporară a lui `KeyPicker.vue` (apoi restaurat din git) a fost văzută de Vite în container: Tailwind
  a recompilat CSS-ul la modificare și la restaurare.
- Serverul Vite de test de la pasul cu autentificarea (portul 5179) rămăsese pornit. Agentul l-a oprit.

**Verificare (eu):** _(completează)_
**Am respins / corectat:** _(completează)_
**Rămâne deschis:**

- `yarn check` este o comandă a lui yarn 1 (verifică `node_modules`), nu scriptul nostru. Verificarea completă în
  container se face cu `sh bin/check` (imaginea Alpine nu are `bash`).
- De verificat de mine: salvez un fișier `.vue` din VS Code, cu pagina deschisă pe 5173, și văd schimbarea fără
  reîncărcare manuală.

---

## 2026-12-17: Identitate vizuală nouă (paletă, fonturi, meniu, liste)

**Cerere:** `/frontend-design`. La întrebările agentului am ales „Toată aplicația” (toate cele 8 ecrane: paletă,
fonturi, meniu, carduri; apoi machetele și capturile refăcute) și „Propune una nouă” pentru paletă.
**Planul:** „grif de palisandru”. Aplicația se folosește cu chitara în brațe și telefonul la jumătate de metru, adesea
seara, așa că culorile vin din materialele chitarei (lemnul grifului, osul piuliței, bronzul corzilor), iar textul
trebuie să se citească de la distanță. După ce a verificat planul cu regulile skill-ului, agentul a schimbat două idei:
prima paletă (negru cu verde de led, ca un acordor de pedală) era un aspect generic, deci verdele a rămas doar pentru
„Acordat”; acordurile nu mai sunt în font monospace, ci îngroșate, în bronz, în fontul interfeței.
**Ce a făcut agentul:**

- `src/style.css`: paleta nouă în `@theme` (tabelul e în `arhitectura.md`, la „Identitate vizuală”), tokenul nou
  `tuned`, clasele `.panel` și `.chord`, `@font-face` pentru cele două fonturi. `--font-mono` a fost scos.
- Fonturi în `src/assets/fonts/`, fără niciun pachet npm nou:
  - Edwin 0.54 (Roman și Bold), din depozitul MuseScore (`fonts/edwin`), cu `LICENSE.txt`. Licența OFL rezervă numele
    „Edwin”, deci fișierele OTF sunt copiate neschimbate, fără conversie și fără tăierea literelor nefolosite
    (circa 120 KB fiecare).
  - Atkinson Hyperlegible Next, fișierul variabil de pe Google Fonts, cu `OFL.txt`. Nu are nume rezervat, deci a fost
    convertit în WOFF2 (48 KB) cu fontTools, instalat doar în folderul temporar al agentului.
  - Un script fontTools a verificat literele: ambele au ș și ț cu virgulă, ă, â, î și „ ”. Atkinson nu are ♯ și ♭,
    pe care aplicația nu le folosește.
- Meniul (`AppNav`): numele aplicației în Edwin, elementul activ marcat cu un punct de bronz (sus pe mobil, în stânga
  pe desktop), bara laterală de 240 px.
- Lista de cântări (`SongCard`, `SongsView`): rânduri de cuprins despărțite de o linie, cu tonalitatea într-un cerc;
  două coloane de la `md:`.
- Titlurile (`PageHeader`) în Edwin. Pe mobil, când antetul are butoane, titlul scade la 28 px, ca să nu se rupă în
  mijlocul cuvântului.
- Foaia cântării (`ChordSheet`): versuri în Edwin, acorduri cu `.chord`; mărimile sunt 18, 21 și 28 px.
- Acordorul: arcul e neutru și doar zona de ±5 cenți e verde; acul e de bronz și devine verde când coarda e acordată;
  nota e în Edwin, de 88 px pe mobil și 112 px pe desktop. Butoanele corzilor au contururi de grosimi diferite, de la
  3,5 px (coarda 6) la 1,25 px (coarda 1).
- Instrumente: cardurile au doar contur, iar „Deschide” e un buton cu contur în loc de unul plin.
- Subtitlurile cu „·” au devenit propoziții (ex. „Original: Am (La minor). Cântare demo.”).
- Celelalte componente: colțurile urmează ierarhia panou, card, pastilă, câmp.
- Teste: selectorul `.font-mono` a devenit `.chord` (3 locuri); acordorul fără citire afișează „–” în loc de „--”,
  iar testul a fost actualizat.
- Machetele: textele cu „·” rescrise, elementul activ din meniul de desktop desenat ca punct, lista de cântări ca
  rânduri, arcul acordorului fără zonele roșii și portocalii; SVG-urile regenerate. Zonele ecranelor nu s-au schimbat.
- Cele 17 capturi din `docs/capturi/`, refăcute la 375 × 812 și 1280 × 800.
- `index.html` (`theme-color`), `public/favicon.svg` recolorat; `arhitectura.md`, AGENTS.md, skill-ul `ecran-nou`.

**Verificare (agent):**

- `npm run check` trece: structură, ESLint, Vitest 107/107, build.
- În Chromium, la 375 și 1280 px, niciun ecran nu are scroll orizontal; `document.fonts` arată Edwin și Atkinson
  încărcate.
- Acordorul cu semnal sintetic (un oscilator în locul microfonului, doar pentru test): la 329,63 Hz afișează E4 și
  „Acordat”, în verde; la 322 Hz, −41 cenți și „Prea jos: strânge coarda”.
- Conturile, din browser: cont nou (Ana) → cântare nouă „În așteptare” → admin → cântarea apare în Aprobări.
- Machetele: prima variantă a scriptului a mutat greșit inima și eticheta unui rând din lista de pe desktop (le-a
  atribuit rândului de dedesubt). Agentul a refăcut machetele de dinainte, a corectat scriptul și l-a rulat din nou;
  după aceea a verificat că nu există id-uri duplicate și s-a uitat la fiecare SVG modificat.

**Verificare (eu):** _(completează)_
**Am respins / corectat:** _(completează)_
**Rămâne deschis:**

- De verificat pe un telefon, seara: contrastul și dacă acordurile se citesc de la jumătate de metru.
- Machetele trebuie deschise în excalidraw.com, să văd că se încarcă fără erori.
- Edwin are `font-display: swap`: la prima încărcare, versurile apar o clipă în fontul de rezervă, până se încarcă
  Edwin.
- Pe formularul de cântare nouă, tonalitatea rămâne C oricare ar fi acordurile. Așa era și înainte; nu ține de design.

---

## 2026-12-17: Redesign după brief (instrument, nu panou de administrare)

**Cerere:** am lipit un brief în engleză („Senior Product Designer + Senior Frontend Engineer”): interfață de calitate
comercială, minimalistă, cu ierarhie clară; inspirată de aplicații muzicale profesionale, fără să le copieze. Interzise:
carduri rotunjite peste tot, sticlă și blur, gradiente, strălucire, umbre grele, titluri uriașe, carduri în carduri,
iconițe decorative. Paletă de cărbune cald cu accent chihlimbar, acordorul ca piesă centrală, un sistem de componente
consecvent, layout reorganizat pentru telefon, tabletă și desktop. Fără date inventate și fără dependențe noi; la final,
verificare în browser. Brieful pomenea o captură de ecran, dar nu era atașată; agentul a pornit de la cod.

**Ce a făcut agentul:**

- `src/style.css`: paleta nouă (tabelul e în `arhitectura.md`, la „Identitate vizuală”), două raze (6 px pentru
  controale, 10 px pentru panouri) și clasele `.btn-primary/-secondary/-danger`, `.btn-icon`, `.field`, `.select`,
  `.switch`, `.range`, `.badge`, `.notice`, `.label`, plus eticheta `data-tip` pentru butoanele doar cu iconiță.
  Focusul de la tastatură e un contur de 2 px în accent; câmpurile îl arată prin chenar, ca să nu apară două inele.
- `AppNav`: bară cu 4 file jos sub 768 px, șină de iconițe de 76 px de la `md:`, bară laterală de 224 px de la `lg:`.
  Numărul cântărilor în așteptare stă pe iconiță sau la capătul rândului și are text pentru cititoarele de ecran.
- Acordorul (`TunerView`, `TunerGauge`, `StringButton`), un singur panou:
  - sus, starea microfonului, un indicator de nivel cu 16 segmente și butonul Pornește/Oprește;
  - cadran în stilul unui VU-metru: gradații la 2 cenți, zona de ±5 cenți și trei leduri pe axul acului (prea jos,
    acordat, prea sus);
  - nota mare, apoi Frecvență, Abatere și Țintă, cu „–” când nu există citire;
  - coardele pe un rând, cu Auto primul; linia de sub fiecare coardă e mai groasă la corzile groase;
  - Acordaj și Calibrare La4 (−/+ în loc de glisor) în coloana din dreapta pe desktop, sub coarde pe telefon.
- `src/lib/pitch.js`: `inputLevel` (RMS → dBFS, întins pe −60…0 dB), `formatHz`, `formatCents` (cu semnul minus
  tipografic). `useTuner` întoarce și `level`.
- Listele (`SongCard`, `ApprovalCard`, `ToolCard`) sunt rânduri despărțite de o linie, cu tonalitatea într-o cutie
  mică; lista de cântări are o singură coloană. `ChipGroup` a devenit control segmentat, iar `KeyPicker` un grup legat
  − / tonalitate / +.
- Cântarea: setările de citire stau deasupra versurilor pe telefon și într-o coloană fixă în dreapta pe desktop;
  „Arată acordurile” a devenit comutatorul „Acorduri”.
- Metronomul: un panou cu BPM mare, segmente pentru timpi, glisor cu pista plină până la valoare și butoanele jos.
- Contul: avatar cu inițiale (`initials()` în `auth.js`); contoarele sunt colorate doar când trec de 0.
- `songCountLabel()` în `songs.js`: „o cântare”, „3 cântări”, „20 de cântări”.
- `ConfirmDialog` + `useConfirm`: dialogul aplicației (`<dialog>`) ia locul lui `window.confirm` la ștergere, la
  respingere și la plecarea din formular cu text nesalvat. „Renunță” e primul și primește focusul; Escape și clicul pe
  fundal înseamnă tot „Renunță”.
- Cele 8 machete refăcute pe noul aspect, cu același generator ca înainte; cele 17 capturi refăcute.
- `arhitectura.md` (identitate vizuală, responsive, componente, fluxul acordorului), AGENTS.md, skill-ul `ecran-nou`
  (regulile de stil), `cerinte.md`. Niciun pachet nou.

**Verificare (agent):**

- `npm run check` trece: structură (14 componente, 9 cu emits), ESLint, Vitest 117/117, build.
- Teste noi: `inputLevel`, `formatHz`, `formatCents`, `songCountLabel`, `initials`; `ConfirmDialog` (deschidere,
  emits, Escape); `useConfirm` (promisiunea, cererea înlocuită); în `views.test.js`, ștergerea unei cântări prin dialog
  (Renunță o păstrează, Șterge o elimină). Un selector din `components.test.js` s-a schimbat în `.badge`.
- În Chromium, pe serverul Vite: fără derulare orizontală la 375, 768, 1024, 1280 și 1440 px; nicio eroare sau
  avertizare în consolă.
- Controalele, încercate din browser: La4 +1 → 441 Hz; coarda 5 aleasă manual și înapoi la Auto; Drop D schimbă coarda
  6 în D2; căutarea „seara” lasă un rând; favorite + filtru; transpunere +2 (primul acord devine Bm) și „Revino la Am”;
  inserarea unui acord la cursor; dialogul de plecare (Escape păstrează formularul); ștergere cu Renunță și cu Șterge;
  respingere din Aprobări; „Doar disponibile” lasă 3 instrumente; metronom: 3/4, +1 BPM, tap tempo, pornire și oprire.
- Semnal sintetic (un oscilator în locul microfonului, doar pentru test și capturi): la 110,5 Hz, Auto alege coarda 5
  și indicatorul de nivel se aprinde; la 329,63 Hz afișează E4, 0 cenți și „Acordat” (captura
  `acordor-1280-semnal-sintetic-e4.png`).
- Contrast pe fundal (WCAG): text 15,4, text secundar 6,7, accent 7,9, „Acordat” 9,0, „În așteptare” 8,3, erori 6,1.
- Machetele: un script a verificat cadrele, id-urile unice și punctele liniilor; SVG-urile au fost inspectate. Agentul
  nu a mai încărcat machetele cu biblioteca Excalidraw, cum făcuse la prima versiune.

**Verificare (eu):** _(completează)_
**Am respins / corectat:** _(completează)_
**Rămâne deschis:**

- Acordorul cu o chitară reală, pe telefon: dacă nota și ledurile se citesc de la jumătate de metru și cum se mișcă
  indicatorul de nivel cu un microfon adevărat.
- Atkinson are doar zero tăiat („440 Hz”, „120 BPM”); dacă deranjează, cifrele mari au nevoie de alt font.
- Machetele noi trebuie deschise în excalidraw.com.

---

## 2026-12-17: Modificările împărțite în commit-uri

**Cerere:** împarte în commit-uri mici modificările necomise: conturile și aprobarea, serviciul Docker `app` și cele două
etape ale redesignului.
**Ce a făcut agentul:**

- 13 commit-uri, în ordinea: serviciul Docker; fonturile; paleta și clasele de control; meniul și componentele de bază;
  dialogul de confirmare; acordorul; ecranele de cântări; Instrumente și Metronom; logica pentru conturi; ecranele de
  conturi și aprobarea; machetele; capturile; documentația redesignului.
- Cele două etape ale redesignului au devenit un singur șir de commit-uri. A doua rescrisese aceleași rânduri ca prima,
  deci starea dintre ele nu mai exista în niciun fișier.
- Conturile vin după redesign, deși au fost făcute înaintea lui: ecranele de autentificare și aprobări erau deja în
  stilul nou. Pentru commit-urile de redesign, agentul a scos conturile din `App.vue`, `AppNav.vue`, `SongCard.vue`,
  `SongsView.vue`, `SongView.vue` și `SongNewView.vue`. Versiunile acelea intermediare n-au existat ca atare în
  timpul lucrului; commit-ul cu conturile aduce fișierele la forma finală.
- Corecturi făcute cu ocazia asta: `theme-color` din `index.html` și favicon-ul rămăseseră pe paleta din prima etapă
  (#221713 în loc de #181614); data din antetul `cerinte.md` era 16 decembrie; din intrarea redesignului a ieșit
  rândul „Nimic nu e salvat în git”.

**Verificare (agent):**

- Arborele celui de-al 13-lea commit are același hash ca arborele de lucru de dinainte de împărțire: nu s-a pierdut și nu
  s-a adăugat nimic.
- `bin/check` a trecut pe fiecare dintre cele 13 commit-uri, rulat într-un worktree separat: structură, ESLint,
  Vitest și build. Numărul de teste crește pe parcurs: 81 la primele patru, 86 după dialogul de confirmare, 88 după
  acordor, 90 după cântări, 101 după logica pentru conturi și 117 de la ecranele de conturi încolo.
- Niciun push: commit-urile sunt doar locale.

**Verificare (eu):** _(completează)_
**Rămâne deschis:** push-ul pe `main` îl decid eu. După push, workflow-ul de Pages publică versiunea nouă.

---

## 2026-12-17: Ghid simplu pentru prezentare

**Cerere:** o documentație cât mai simplă, ca să înțeleg ce e în proiect și ce spun la prezentare, inclusiv unde găsesc
machetele Excalidraw; fără lucruri care nu sunt necesare.
**Ce a făcut agentul:** a rescris `docs/prezentare.md` ca ghid: ce face aplicația, unde e fiecare lucru, cum se deschid
machetele, cum pornește aplicația, cele 8 ecrane, planul de 10 minute legat de barem, termenii de explicat, întrebări
probabile, ce să nu afirm și o listă de făcut înainte. Planul vechi era depășit (nu avea conturile). În `cerinte.md`,
exemplul de `v-model` pe glisorul La4 (înlocuit de butoanele −/+) a devenit cel de pe glisorul de BPM din metronom.
**Verificare (agent):** fiecare nume de fișier, rută, funcție și număr din ghid a fost căutat în cod (rutele din
`src/router.js`, cele 9 componente cu emits, `v-model`-urile, `estimatePitch`, `transposeChord`, etapele din
`bin/check`, cadrele machetelor). `npm run check` trece.
**Verificare (eu):** _(completează)_
**Rămâne deschis:** machetele trebuie deschise în excalidraw.com înainte de prezentare.

---

## 2026-12-17: Skill-ul `design-fara-sabloane`

**Cerere:** un skill în `.claude/skills` care ține designul făcut cu AI departe de șabloanele AI, ca să pară făcut de
un designer.
**Ce a făcut agentul:** a scris `.claude/skills/design-fara-sabloane/SKILL.md`, în forma skill-urilor de la curs:
descriere cu „când” și „ce se strică fără el”, o regulă la început și o listă de bifat (tokenurile din
`src/style.css`, elementul principal al ecranului, capturi la 375 și 1280 px, accesibilitate, `npm run check`).
Are un tabel cu tiparele tipice AI și ce se pune în loc în MusicTuna, plus reguli pentru textele din interfață.
Tiparele vin din brieful de redesign și din ghidul de design folosit de agent (skill-ul `frontend-design`); regulile
și exemplele sunt ale proiectului. Trimiteri spre skill în `AGENTS.md`, `ecran-nou`, README, `prezentare.md` și
`cerinte.md`.
**Verificare (agent):** exemplele din skill au fost căutate în cod (mesajele de eroare ale microfonului, „Arată toate
cântările”, `motion-reduce:transition-none` pe acul acordorului și pe metronom, monospace doar în câmpul de acorduri).
Claude Code a recunoscut skill-ul imediat după creare (apare în lista de skill-uri, cu descrierea). `npm run check`
trece.
**Verificare (eu):** _(completează)_
**Rămâne deschis:** de testat într-o sesiune nouă, fără să pomenesc skill-ul: cer o schimbare vizuală și văd dacă
agentul îl folosește singur; apoi cer ceva fără legătură cu designul și văd că nu pornește.

---

## 2026-12-17: Codul adus la nivelul cursului

**Cerere:** „Asta e nivelul la care suntem la curs [repo-ul Task-list2]. Modifică și nu trece de nivelul de la curs cu
dificultatea codului unde e posibil. Nu face commit după ce gătești.”
**Ce a făcut agentul:** a comparat codul cu Task-list2 (`ref`, `v-model`, `v-if`, `v-for`, `@click`,
`onMounted`, login prin comparație directă) și a simplificat fără să scoată funcții din aplicație:
- conturi: fără PBKDF2, Web Crypto și `async`. `checkLogin()` compară parola direct, ca în exemplul de la curs; parola
  stă necriptată, iar formularul „Cont nou” spune asta. Cheile au devenit `accounts.v2` și `session.v2` (sesiunea e
  doar emailul); conturile vechi, cu hash, nu mai sunt citite;
- confirmări: `useConfirm` (promisiune la nivel de modul) a fost șters. Fiecare ecran ține un `ref` și afișează
  `ConfirmDialog` cu `v-if`; dialogul se deschide în `onMounted` și emite `confirm`/`cancel`. Garda din
  „Cântare nouă” oprește plecarea și ține adresa într-un `ref` până răspunzi;
- router: ecranele sunt importate direct (fără `() => import()`), `?inapoi=` se citește cu `useRoute()`, garda e
  scrisă cu două `if`-uri;
- stocare: `loadJson` și `usePersistentRef` nu mai primesc funcții de validare; au dispărut `isStoredSong` și
  `isStoredAccount`;
- construcții Vue: `shallowRef` → `ref`; `useTemplateRef` și `nextTick` → `ref(null)` și `setRangeText` la
  inserarea acordului; `computed` cu `get`/`set` → `:model-value` + `@update:model-value`; `async` scos din
  Aprobări și Autentificare;
- metronom: `setInterval` cu durata unei bătăi, în locul programării cu 100 ms în avans pe ceasul plăcii audio;
- `theory.js`: lista `CHORD_SUFFIXES` în locul expresiei regulate `SUFFIX_RE`, `split` în locul lui `matchAll`,
  un tablou în locul lui `Set`; `pitch.js`: un tablou în locul lui `Map`; bucle `for` și `if`-uri în locul
  lui `Array.from` și al obiectului indexat din TunerGauge și TunerView.
Au rămas mai grele, pentru că altfel funcția nu merge: algoritmul YIN și `PitchTracker` (`pitch.js`), transpunerea
pe trepte (`theory.js`) și accesul la microfon din `useTuner`. Docs actualizate: `arhitectura.md`, `prezentare.md`,
README, `AGENTS.md`, skill-ul `ecran-nou`.
**Verificare (agent):** `npm run check` trece: structură, ESLint, 114 teste Vitest (au dispărut 5 teste pentru codul
șters și s-au adăugat 2: garda de plecare din „Cântare nouă” și respingerea din Aprobări), build. În Chromium, la 375 și
1280 px: cont nou, login admin greșit și corect, acordul inserat la cursor („Vine [G]ziua”, cursorul după acord),
dialogul modal real (`:modal`, focus pe „Continuă să scrii”), Escape și clicul pe fundal închid dialogul, respingerea
din Aprobări, metronomul la 90 BPM cu bătăi la 663–669 ms (ținta 666,7 ms). Fără erori în consolă.
**Verificare (eu):** _(completează)_
**Rămâne deschis:**
- conturile create înainte de această schimbare nu mai merg; trebuie create din nou;
- sufixele de acord care nu sunt în `CHORD_SUFFIXES` (ex. `Cmin`, `C-`, `CΔ7`) nu mai sunt acceptate la salvare,
  iar într-o cântare veche nu se mai transpun;
- metronomul: de ascultat la tempo mare (200 BPM sau mai mult) dacă bătăile se aud egale;
- după „Renunță” în dialog, focusul nu se mai întoarce pe butonul care l-a deschis.
- În timpul lucrului, `tests/views.test.js` a dispărut o dată de pe disc, fără o comandă care să-l șteargă (probabil
  antivirusul, după o eroare „UNKNOWN … open”). A fost refăcut din git, cu modificările aplicate din nou.

---

## 2026-12-17: Fără `computed` și `watch`

**Cerere:** „Scoate watch și computed din cod deoarece nu le-am făcut la oră. Înainte să le scoți, îmi merge codul
fără computed și watch? Dacă merge, scoate-l.”
**Răspunsul agentului:** da. O funcție apelată în template e reactivă: Vue o apelează la fiecare redesenare și ține minte
ce `ref`-uri citește. `watch` era folosit doar pentru salvare și pentru trei reacții la o alegere, care pot sta în
funcțiile și handlerele care fac schimbarea.
**Ce a făcut agentul:**
- cele 45 de `computed` au devenit funcții (`visible()`, `song()`, `cents()`, `currentUser()`, `isAdmin()`,
  `songs()`, `pendingSongs()`...), apelate cu `()` în template, în router și în celelalte funcții;
- cele 6 `watch` de salvare au devenit apeluri `saveJson` în funcțiile care schimbă datele: `login`, `register`,
  `logout`, `addSong`, `removeSong`, `review`, `toggleFavorite`, `setReadingKey`, `stepA4`, `setBpm`,
  `changeMeter`, `changeSize`, `saveShowChords`, `changeTuning`. `usePersistentRef` a fost șters;
- cele 3 `watch` de reacție au devenit handlere: `changeTuning` (`@change` pe acordaj, revine la Auto),
  `changeMode` (Major/Minor alege C sau Am), `clearErrors` (golește erorile la „Intră în cont” / „Cont nou”);
- metronomul folosește `setTimeout` care programează bătaia următoare cu tempoul curent, în loc de `setInterval` +
  `watch(bpm)`; momentul se socotește de la bătaia planificată, deci întârzierile nu se adună;
- regula 9 nouă în `AGENTS.md` și o regulă în skill-ul `ecran-nou`, ca un agent să nu le readucă; docs actualizate
  (`arhitectura.md`, `prezentare.md`, `cerinte.md`).
**Verificare (agent):** `npm run check` trece: structură, ESLint, 115 teste, build. Testele de ecran verifică acum și
ce ajunge în localStorage (acordaj, La4, tonalitatea de citire, favorite, acorduri vizibile, mărimea textului, BPM,
măsură, sesiune, conturi, statusul după aprobare) și un test nou pentru favorite și preferințe. Probă: fără `saveAll()`
în `toggleFavorite`, testul pică; codul a fost pus la loc. În Chromium: căutarea filtrează lista (3 → 1), meniul arată
„Aprobări” imediat după login, Minor alege Am și acordurile Am…E, metronomul bate la 666–669 ms la 90 BPM și la
497–502 ms după ce glisorul trece pe 120 în timp ce cântă (bpm salvat 120). Fără erori în consolă.
**Verificare (eu):** _(completează)_
**Rămâne deschis:**
- orice funcție nouă care schimbă date salvate trebuie să cheme `saveJson` (testele de ecran prind lipsa doar pentru
  datele de mai sus);
- la deschiderea unei cântări, `song()` e apelată de câteva ori la fiecare redesenare; de urmărit doar dacă biblioteca
  ajunge la sute de cântări.

---

## Șablon pentru intrările următoare

```markdown
## AAAA-LL-ZZ: Titlu scurt

**Cerere:** …
**Ce a făcut agentul:** …
**Verificare (agent):** comenzi rulate și rezultate
**Verificare (eu):** ce am testat manual
**Am respins / corectat:** …
**Rămâne deschis:** …
```
