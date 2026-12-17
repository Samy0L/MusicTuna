# Status 1 (joi, 17 decembrie): cerințe și dovezi

Statusul de mai jos reflectă repo-ul la data de 17 decembrie 2026. „Verificat” înseamnă că s-a rulat efectiv, nu doar că fișierul există.

| Criteriu | Puncte | Unde se vede | Status |
|---|---|---|---|
| Machetele în Excalidraw: toate ecranele | 1 | [`docs/machete/`](machete/): 8 fișiere `.excalidraw`, fiecare cu cadre de 375 și 1280 px și note despre componente | Făcut. Refăcute după redesignul din 17 decembrie, cu același generator: cadrele, id-urile și punctele liniilor sunt verificate de un script, iar previzualizările SVG au fost inspectate. Versiunea anterioară a trecut prin `restore` + `exportToSvg` din Excalidraw 0.18.1; cea nouă trebuie deschisă și revizuită de tine în excalidraw.com. |
| Repo pentru agent: `AGENTS.md`, `docs/`, un skill propriu, `bin/check` | 1 | [`AGENTS.md`](../AGENTS.md), [`docs/`](.), [`.claude/skills/ecran-nou/SKILL.md`](../.claude/skills/ecran-nou/SKILL.md), [`.claude/skills/design-fara-sabloane/SKILL.md`](../.claude/skills/design-fara-sabloane/SKILL.md), [`bin/check`](../bin/check) | Făcut. `bin/check` rulează: structură, ESLint, Vitest, build. |
| Docker și GitHub Pages | 1 | [`Dockerfile`](../Dockerfile), [`compose.yaml`](../compose.yaml), [`nginx.conf`](../nginx.conf), [`deploy-pages.yml`](../.github/workflows/deploy-pages.yml) | Făcut. Docker verificat local, cu două servicii. `web` (nginx): imaginea pornește și toate rutele răspund 200 pe 8080. `app` (Node 22 + yarn): în `docker compose exec app sh` merg `yarn`, `yarn dev` (5173, cu reîncărcare la salvare), `yarn lint`, `yarn test` și `sh bin/check`. Pages publicat la <https://samy0l.github.io/MusicTuna/> (vezi mai jos). |
| Ecranele în Vue 3 și Tailwind: cel puțin 3, la 375 și 1280 px, fiecare cu ruta lui | 2 | 8 ecrane + 404 în [`src/views/`](../src/views), rutele în [`src/router.js`](../src/router.js), capturi în [`docs/capturi/`](capturi/) | Făcut. Capturi la 375 și 1280 px pentru toate cele 8 ecrane, verificate vizual. |
| Reactivitate: `v-model`, `v-for` din `ref`, `v-if`, evenimente | 1,5 | vezi tabelul de mai jos | Făcut și testat în `tests/views.test.js`. |
| Componente: cel puțin 5 proprii, din blocurile care se repetă, cu props și emits | 2 | 14 componente în [`src/components/`](../src/components), 9 cu emits; tabelul din [`arhitectura.md`](arhitectura.md#componente) | Făcut. Props și emits testate în `tests/components.test.js`. |
| Toggl, `docs/ai-log.md`, commit-uri | 1,5 | [`ai-log.md`](ai-log.md), istoricul git (commit-uri mici, în română) | `ai-log` și commit-urile sunt făcute. **Toggl îl ții tu** (aplicația nu poate fi verificată din cod). |

## Reactivitate: unde să arăți la prezentare

| Cerință | Exemplu în cod |
|---|---|
| `v-model` | `SongsView.vue`: `<SearchInput v-model="query">` și `<ChipGroup v-model="filter">`; `TunerView.vue`: `<select v-model="tuningId">`; `MetronomeView.vue`: `<input v-model.number="bpm" type="range">`; `SongNewView.vue`: titlu, textarea, tonalitate |
| `v-model` în formularul de login | `LoginView.vue`: email, parolă, nume (`input`) și modul „Intră în cont” / „Cont nou” (`ChipGroup`) |
| `v-model` pe componentă proprie | `SearchInput`, `ChipGroup`, `KeyPicker`: prop `modelValue` + `emit('update:modelValue', …)` |
| `v-for` dintr-un `ref` | `ToolsView.vue`: `v-for="tool in tools"`, unde `tools = ref([...])`; `SongsView.vue`: `v-for="song in visible()"` (funcție care filtrează după ref-urile `query`, `filter` și favorite) |
| `v-if` | `SongsView.vue`: lista sau `EmptyState`; `TunerView.vue`: eroarea de microfon, „Acordat”; `SongView.vue`: „Revino la C”, coșul doar la cântările tale, dialogul `<ConfirmDialog v-if="askDelete">` |
| Evenimente | `@click` pe Start/Stop; `@submit.prevent="save"`; evenimente proprii: `@open`, `@toggle-favorite`, `@select`, `@action`, `@confirm`/`@cancel` din `ConfirmDialog` |

## GitHub și Pages

Ramura `vue-migrare` e unită în `main`, iar `main` e urcat pe GitHub
([Samy0L/MusicTuna](https://github.com/Samy0L/MusicTuna)). Pages folosește sursa **GitHub Actions**: la fiecare push
pe `main` rulează „Verificare” (`ci.yml`) și „Publicare GitHub Pages” (`deploy-pages.yml`).

Verificat pe 16 decembrie, după ultimul push: ambele workflow-uri au trecut. Adresa
<https://samy0l.github.io/MusicTuna/> încarcă aplicația compilată (fișierele din `/MusicTuna/assets/`). Rutele
adânci, ca `/cantari/nou`, se afișează corect în browser. Codul HTTP pentru ele e 404, pentru că Pages le servește
`404.html` (o copie a lui `index.html`). E comportamentul obișnuit al unei aplicații Vue Router pe Pages.

**Nu apăsa „Configure” pe șabloanele propuse de GitHub** (ex. „Static HTML”): ele publică fișierele sursă
necompilate (`/src/main.js`), iar pagina rămâne albă. Repo-ul are deja workflow-ul corect, `deploy-pages.yml`.

## Ce rămâne de făcut de tine

1. **Revizuiește codul și machetele.** La prezentare se punctează doar ce poți explica. Pornește de la
   [`prezentare.md`](prezentare.md).
2. **Toggl:** înregistrează timpul lucrat (inclusiv revizuirea și pregătirea prezentării) și exportă raportul.
3. **Testează acordorul cu chitara ta** (în Chrome, pe `localhost` sau pe adresa Pages, care e HTTPS) și notează
   rezultatul în `ai-log.md`. Până atunci, acuratețea pe instrument real nu e dovedită.
4. Completează în `ai-log.md` propriile observații: ce ai verificat, ce ai schimbat, ce n-ai acceptat de la agent.
   Bifează lista de acolo (punctul despre Pages poate fi bifat, cu adresa de mai sus).
5. **Testează conturile de mână:** cont nou → cântare nouă („În așteptare”) → deconectare (nu se mai vede) →
   `admin@gmail.com` / `1234` → Aprobări → Aprobă → deconectare (se vede). Pregătește-te să explici de ce conturile
   locale nu sunt securitate reală (vezi „Decizii” în [`arhitectura.md`](arhitectura.md)).
