# Prezentarea orală (10 minute): plan

Regula cursului: ce nu poți explica nu se punctează. Pentru fiecare bloc, deschide fișierul și explică cu cuvintele tale.

| Minut | Ce arăți | Ce explici | Fișiere |
|---|---|---|---|
| 0–1 | Aplicația pe GitHub Pages, pe telefon sau la 375 px în DevTools | Ce face MusicTuna: acordor, cântări cu transpunere, metronom | README |
| 1–2 | Macheta Excalidraw pentru Cântări, apoi ecranul real | Cadrele de 375 și 1280 px; notele care leagă zonele de componente | `docs/machete/cantari.excalidraw` |
| 2–3 | Navigarea între ecrane, adresa din bară, butonul Back | Fiecare ecran are ruta lui; `/cantari/:id` cu `props: true`; încărcarea la cerere; pagina 404 | `src/router.js` |
| 3–5 | Căutare, filtre, favorite | `v-model` pe `SearchInput` (`modelValue` + `update:modelValue`); `computed` pentru lista filtrată; `v-for` cu `:key`; `v-if`/`v-else` cu `EmptyState` | `SongsView.vue`, `SearchInput.vue`, `SongCard.vue` |
| 5–6 | `SongCard`: inima și deschiderea | Props în jos (`song`, `favorite`), emits în sus (`open`, `toggle-favorite`); de ce componenta nu modifică singură favoritele | `SongCard.vue`, `useSongs.js` |
| 6–7 | Transpunerea ±1 semiton | `KeyPicker` emite tonalitatea nouă; `transposeChord` păstrează treapta (Bb → C, nu A#); originalul rămâne neschimbat | `KeyPicker.vue`, `lib/theory.js` |
| 7–8 | Acordorul: Start, permisiunea, coardele | `getUserMedia` → `AnalyserNode` → YIN → `PitchTracker`; fără citiri inventate; eliberarea microfonului | `useTuner.js`, `lib/pitch.js` |
| 8–9 | Terminal: `npm run check`; Docker | Cele 4 etape din `bin/check`; cele două servicii din `compose.yaml` (`app` pentru dezvoltare cu `yarn dev`, `web` cu nginx); Dockerfile în două etape; workflow-ul Pages | `bin/check`, `compose.yaml`, `Dockerfile`, `.github/workflows/` |
| 9–10 | `AGENTS.md`, skill-ul, `ai-log.md`, Toggl | Cum ai lucrat cu agentul; ce ai verificat tu; unde a greșit agentul și cum ai corectat | `AGENTS.md`, `.claude/skills/ecran-nou/SKILL.md`, `docs/ai-log.md` |

## Întrebări probabile și ce să știi

- **Diferența dintre `ref` și `computed`?** `ref` ține o valoare pe care o schimbi tu. `computed` se recalculează
  singur din alte valori reactive (ex. `visible` din `query` + `filter` + `songs`).
- **Cum funcționează `v-model` pe o componentă proprie?** Componenta primește prop-ul `modelValue` și emite
  `update:modelValue`. `v-model="query"` e prescurtarea pentru `:model-value="query" @update:model-value="query = $event"`.
- **De ce nu modifici prop-ul direct?** Datele aparțin părintelui. Copilul doar anunță. Așa știi mereu cine schimbă starea.
- **De ce `:key` în `v-for`?** Ca Vue să recunoască fiecare element când lista se schimbă și să nu refolosească
  greșit elementele din DOM.
- **Cum merge ruta `/cantari/nou` pe Pages, dacă e un site static?** Workflow-ul copiază `index.html` în `404.html`,
  iar Vue Router citește adresa în browser. În Docker, același rol îl are `try_files` din `nginx.conf`.
- **Cum ai testat acordorul fără chitară?** Cu sinusoide generate în test (`tests/pitch.test.js`). Spune clar că
  testele nu înlocuiesc o probă cu instrumentul real.
- **Cât de sigure sunt conturile?** Deloc, ca securitate reală: totul stă în localStorage, fără server. Parolele sunt
  salvate ca hash PBKDF2 cu sare, nu în clar, dar cine are acces la browser poate modifica sesiunea. Conturile arată
  rolurile și fluxul de aprobare; pentru conturi reale e nevoie de un backend care verifică parola și rolul.
- **Cum oprești un vizitator să intre pe `/admin`?** Cu `meta.requiresAdmin` pe rută și `router.beforeEach`, care îl
  trimite la `/autentificare?inapoi=/admin`. `useSongs` refuză oricum aprobarea dacă utilizatorul nu e admin.
- **Ce face `min-w-0`?** Elementele dintr-o grilă nu se micșorează implicit sub lățimea conținutului; `min-w-0` le
  permite, deci pagina nu iese din ecranul de 375 px.
- **De unde vin culorile și fonturile?** Din `@theme` în `src/style.css`: Tailwind face din fiecare token o clasă
  (`--color-accent` → `text-accent`, `bg-accent`). Fonturile sunt fișiere din `src/assets/fonts/`, cu licența OFL,
  deci aplicația nu cere nimic de la Google Fonts.
