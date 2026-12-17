# Ghid pentru prezentare

Ce e în proiect, unde găsești fiecare lucru și ce spui la prezentare. Detaliile tehnice stau în
[`arhitectura.md`](arhitectura.md), iar punctajul și dovezile în [`cerinte.md`](cerinte.md).

## Ce este MusicTuna

O aplicație web pentru chitariști, făcută cu **Vue 3**, **Vue Router** și **Tailwind CSS 4**. Are trei părți:

- **Acordorul** ascultă chitara prin microfon și arată nota, frecvența (Hz) și cât de departe ești de coarda corectă
  (în cenți).
- **Cântările**: o bibliotecă cu acordurile deasupra versurilor. Poți căuta, pune la favorite și transpune.
- **Instrumente**: metronomul funcționează; uneltele neterminate sunt marcate „În lucru”.

Contul e opțional. Fără cont folosești tot, mai puțin adăugarea de cântări. Cântarea unui utilizator așteaptă aprobarea
adminului (`admin@gmail.com`, parola `1234`), care o aprobă în ecranul Aprobări.

Nu există server: aplicația rulează în browser, iar datele stau în `localStorage` (memoria browserului).

## Unde găsești fiecare lucru

| Ce | Unde |
|---|---|
| Aplicația online | <https://samy0l.github.io/MusicTuna/> |
| Machetele Excalidraw | `docs/machete/`, câte un fișier `.excalidraw` pentru fiecare ecran |
| Capturile de ecran (375 și 1280 px) | `docs/capturi/` |
| Ecranele, câte unul pentru fiecare rută | `src/views/` |
| Componentele refolosibile | `src/components/` |
| Logica: acordor, acorduri, cântări, conturi | `src/lib/` |
| Starea comună a ecranelor | `src/composables/` |
| Rutele | `src/router.js` |
| Testele | `tests/` |
| Docker | `Dockerfile`, `compose.yaml`, `nginx.conf` |
| Publicarea pe GitHub Pages | `.github/workflows/deploy-pages.yml` |
| Regulile pentru agentul AI | `AGENTS.md`, skill-urile din `.claude/skills/` (`ecran-nou`, `design-fara-sabloane`), scriptul `bin/check` |
| Jurnalul lucrului cu AI | `docs/ai-log.md` |

### Machetele

În `docs/machete/` sunt 8 machete, câte una pentru fiecare ecran: `acordor`, `cantari`, `cantare`, `cantare-noua`,
`instrumente`, `metronom`, `autentificare` și `admin`. Fiecare are un cadru „mobil 375 px” și unul „desktop 1280 px”,
plus note care spun ce componentă stă în fiecare zonă. Autentificarea are și un al treilea cadru, pentru starea
„conectat”.

Cum le deschizi:

- În browser: pe <https://excalidraw.com>, meniul din stânga sus → **Open**, apoi alegi fișierul `.excalidraw`. Merge și
  dacă tragi fișierul peste pagină.
- În VS Code, cu extensia „Excalidraw”.
- Lângă fiecare `.excalidraw` e un `.svg` cu același nume: o imagine pe care o vezi direct pe GitHub sau în VS Code.

Machetele au fost generate de un script, iar versiunea actuală n-a fost încă încărcată în excalidraw.com. Deschide-le
o dată înainte de prezentare.

## Cum pornești aplicația

```bash
npm install        # o singură dată
npm run dev        # aplicația, la http://localhost:5173
npm run check      # verifică tot: structura, ESLint, testele și build-ul
```

Cu Docker, `docker compose up -d --build` pornește două containere:

- `web` arată aplicația gata construită, la <http://localhost:8080>;
- în `app` intri cu `docker compose exec app sh`, apoi rulezi `yarn` (o dată) și `yarn dev` (<http://localhost:5173>).

## Cele 8 ecrane

| Ecran | Adresa | Fișier | Ce face |
|---|---|---|---|
| Acordor | `/acordor` | `TunerView.vue` | pornește microfonul; nota, Hz, cenți; coarda aleasă automat sau de tine; acordaje (Standard, Drop D…); calibrarea La4 |
| Cântări | `/cantari` | `SongsView.vue` | lista, căutarea fără diacritice, filtrele Toate, Favorite, Ale mele, Demo |
| Cântare | `/cantari/:id` | `SongView.vue` | acordurile deasupra versurilor, transpunerea, mărimea textului |
| Cântare nouă | `/cantari/nou` | `SongNewView.vue` | formular cu verificarea acordurilor și previzualizare; cere cont |
| Instrumente | `/instrumente` | `ToolsView.vue` | lista uneltelor |
| Metronom | `/metronom` | `MetronomeView.vue` | 40–220 BPM, măsura, tap tempo |
| Autentificare | `/autentificare` | `LoginView.vue` | intrare în cont, cont nou, profil |
| Aprobări | `/admin` | `AdminView.vue` | doar pentru admin: aprobă sau respinge cântările trimise |

Orice altă adresă duce la pagina 404 (`NotFoundView.vue`).

## Ce arăți și ce spui (10 minute)

Cam un minut pentru fiecare pas. Punctele din paranteză sunt cele din baremul cursului. La fiecare pas deschide
fișierul și explică cu cuvintele tale: se punctează doar ce poți explica.

1. **Aplicația.** Deschide adresa de pe Pages, pe telefon sau în DevTools la 375 px. Spune în două propoziții ce face.
2. **Machetele (1 p).** Deschide `docs/machete/cantari.excalidraw`, apoi ecranul real. Arată cele două cadre și notele
   cu componentele.
3. **Ecranele și rutele (2 p).** Treci prin meniu și arată că adresa se schimbă. În `src/router.js`, fiecare ecran are
   ruta lui. `/cantari/:id` primește id-ul ca prop (`props: true`). Ecranele care cer cont au `meta.requiresAuth`,
   iar `router.beforeEach` te trimite la autentificare. Micșorează fereastra: pe telefon meniul stă jos, pe desktop
   în stânga.
4. **Reactivitate (1,5 p).** Pe ecranul Cântări, scrii în căutare și lista se schimbă singură.
   - `v-model="query"` pe `SearchInput` leagă câmpul de variabilă.
   - `visible()` e o funcție care filtrează cântările după căutare, filtru și favorite. Vue o apelează la fiecare
     redesenare, deci lista se schimbă singură când scrii.
   - `v-for="song in visible()"` desenează rândurile; `v-if`/`v-else` arată „Nicio cântare găsită” când lista e goală.
   - Evenimente: `@click` pe butoane, `@submit.prevent="save"` pe formularul de cântare nouă.
5. **Componente (2 p).** Deschide `SongCard.vue`: primește `song` și `favorite` (props) și anunță părintele cu `open` și
   `toggle-favorite` (emits). Nu schimbă singură favoritele, pentru că datele sunt ale părintelui. Proiectul are 14
   componente, 9 cu emits; `SearchInput`, `ChipGroup` și `KeyPicker` merg cu `v-model`.
6. **Transpunerea.** Pe o cântare, apasă + de două ori. Originalul nu se schimbă; tonalitatea de citire se salvează
   separat. Acordurile rămân scrise corect (Bb, nu A#), pentru că `transposeChord` din `src/lib/theory.js` păstrează
   treapta din gamă.
7. **Acordorul.** Pornește microfonul. Drumul sunetului: microfon (`getUserMedia`) → analizorul Web Audio → algoritmul
   YIN (`estimatePitch` din `src/lib/pitch.js`) → frecvența → nota cea mai apropiată și abaterea în cenți. Fără sunet,
   valorile rămân „–”: aplicația nu inventează citiri.
8. **Conturile.** Intră ca admin și arată Aprobări. Rutele au `meta.requiresAuth` sau `meta.requiresAdmin`, iar
   `router.beforeEach` trimite la autentificare pe cine nu are voie.
9. **Docker și Pages (1 p).** Rulează `npm run check` și arată cele 4 etape. Arată `compose.yaml` (cele două servicii)
   și workflow-ul care publică pe Pages la fiecare push pe `main`.
10. **Lucrul cu AI-ul (1 p + 1,5 p).** `AGENTS.md` (regulile pentru agent), skill-urile `ecran-nou` și
    `design-fara-sabloane`, `bin/check`; apoi `docs/ai-log.md`, istoricul de commit-uri și raportul Toggl. Spune ce ai
    verificat tu și ce ai corectat.

## Termenii pe care trebuie să-i poți explica

- **`ref`**: o valoare pe care o schimbi tu (ex. `query`); când se schimbă, ecranul se actualizează.
- **Funcție în template** (ex. `visible()`): Vue o apelează când desenează ecranul și ține minte ce `ref`-uri a citit.
  Când unul se schimbă, ecranul se redesenează și funcția dă rezultatul nou. De aceea proiectul nu are nevoie de
  `computed` și `watch`.
- **Props și emits**: datele coboară de la părinte la copil prin props; copilul anunță părintele prin emits. Copilul nu
  modifică un prop.
- **`v-model` pe o componentă proprie**: componenta primește `modelValue` și emite `update:modelValue`.
- **`:key` în `v-for`**: îl ajută pe Vue să recunoască fiecare rând când lista se schimbă.
- **Composable** (`useSongs`, `useAuth`, `useTuner`…): o funcție care ține starea comună, așa că toate ecranele văd
  aceleași cântări fără o bibliotecă în plus.

## Întrebări probabile

- **Cum merge `/cantari/nou` pe Pages, dacă site-ul e static?** Workflow-ul copiază `index.html` în `404.html`, iar Vue
  Router citește adresa în browser. În Docker face același lucru `nginx.conf`.
- **Cum ai testat acordorul fără chitară?** Cu semnale generate în `tests/pitch.test.js`. Spune clar că asta nu
  înlocuiește proba cu o chitară.
- **Cât de sigure sunt conturile?** Nu sunt securitate reală: totul stă în browser, fără server. Parola se compară
  direct, ca la curs, și stă necriptată în localStorage; formularul „Cont nou” spune asta. Conturile reale ar avea
  nevoie de un server.
- **Ce parte din cod trece de nivelul cursului?** Detecția notei (algoritmul YIN din `src/lib/pitch.js`), transpunerea
  care păstrează scrierea acordurilor (`src/lib/theory.js`) și accesul la microfon și sunet (Web Audio, în
  `useTuner` și `useMetronome`). Ecranele și componentele folosesc doar `ref`, funcții, `v-model`, `v-if`, `v-for`,
  evenimente, props și emits, plus Vue Router; nu folosesc `computed` și `watch`.
- **Ce verifică `npm run check`?** Că fiecare rută are machetă și că există componentele și documentația cerute, apoi
  ESLint, cele 114 teste Vitest și build-ul.
- **De unde vin culorile și fonturile?** Culorile sunt definite o singură dată, în `src/style.css`. Fonturile sunt
  fișiere din `src/assets/fonts/`; nu se descarcă de pe internet.

## Ce să nu spui

- Că acordorul e precis: încă n-a fost încercat cu o chitară reală.
- Că datele sunt sigure sau se sincronizează între dispozitive: stau doar în browserul curent.
- Nu ascunde că proiectul e făcut cu un agent AI; lucrul cu agentul e chiar una dintre cerințe. Spune ce ai cerut, ce
  ai verificat și ce ai corectat.

## Înainte de prezentare

- [ ] Deschide machetele în excalidraw.com.
- [ ] Încearcă acordorul cu chitara (în Chrome, pe adresa Pages) și notează rezultatul în `docs/ai-log.md`.
- [ ] Încearcă fluxul conturilor: cont nou → cântare nouă („În așteptare”) → deconectare → admin → Aprobări → Aprobă.
- [ ] Exportă raportul Toggl.
- [ ] Completează „Verificare (eu)” în `docs/ai-log.md`.
- [ ] Rulează `npm run check` o dată.
