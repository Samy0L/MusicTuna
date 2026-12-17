# MusicTuna: instrucțiuni pentru agenți

Citește acest fișier înainte de orice modificare. Pentru un ecran nou, urmează skill-ul
[`.claude/skills/ecran-nou/SKILL.md`](.claude/skills/ecran-nou/SKILL.md). Pentru orice schimbare vizuală (ecran,
componentă, clase, culori, texte din interfață), urmează
[`.claude/skills/design-fara-sabloane/SKILL.md`](.claude/skills/design-fara-sabloane/SKILL.md).

## Ce este

Aplicație web pentru chitariști, în **Vue 3 + Vue Router + Tailwind CSS 4** (Vite):

- **Acordor**: captează microfonul cu Web Audio și estimează frecvența cu algoritmul YIN, local, în browser.
- **Cântări**: bibliotecă locală (localStorage), căutare fără diacritice, favorite, citire cu acordurile deasupra
  versurilor, transpunere ±1 semiton care păstrează scrierea corectă a acordurilor.
- **Instrumente**: metronom funcțional. Detectarea acordurilor, armonizarea și transcrierea sunt marcate „În lucru”.
- **Conturi (opționale)**: vizitator, utilizator, admin (`admin@gmail.com`, fix). Cântarea unui utilizator așteaptă
  aprobarea adminului în `/admin`; a adminului se publică direct. Regulile stau în `src/lib/songs.js` și `src/lib/auth.js`.

Este copia de curs a proiectului MusicMind (Flutter). Codul Flutter/FastAPI nu face parte din acest repo.

## Comenzi

```bash
npm install          # o singură dată
npm run dev          # http://localhost:5173
bin/check            # structură + lint + teste + build (Windows: npm run check)
npm test             # doar testele Vitest
docker compose up -d --build   # app (Node 22 + yarn, dezvoltare) și web (nginx, http://localhost:8080)
docker compose exec app sh     # apoi: yarn (o dată), yarn dev → http://localhost:5173; sh bin/check
```

Setările lui Vite pentru containerul `app` stau în `vite.config.js`, sub `MUSICTUNA_DOCKER`. `yarn.lock` e ignorat:
lista oficială de pachete este `package-lock.json`.

## Structură

| Director | Conținut |
|---|---|
| `src/views/` | câte un fișier pentru fiecare ecran (rută) |
| `src/components/` | componente refolosibile, cu props și emits |
| `src/composables/` | stare și efecte: `useAuth`, `useSongs`, `useTuner`, `useMetronome` |
| `src/lib/` | logică pură, fără Vue: `auth.js`, `pitch.js`, `theory.js`, `songs.js`, `storage.js` |
| `src/assets/fonts/` | Edwin și Atkinson Hyperlegible Next, cu licența OFL; fișierele Edwin rămân nemodificate |
| `src/router.js` | rutele, cu `name`, `meta.title` și `meta.requiresAuth` / `meta.requiresAdmin` |
| `tests/` | Vitest + Vue Test Utils |
| `docs/machete/` | machetele Excalidraw, câte una pentru fiecare rută |
| `docs/` | arhitectură, cerințe, jurnal AI, capturi |

## Reguli

1. **Fără date inventate.** Acordorul afișează doar citiri reale de la microfon; instrumentele neimplementate spun
   „Indisponibil”. Testele cu semnale sintetice sunt marcate ca atare și nu înlocuiesc testarea cu o chitară reală.
2. **Originalul cântării nu se modifică.** Transpunerea este doar o setare de citire (`readingKeys.v1`).
3. **Logica stă în `src/lib/`** și are teste. View-urile doar leagă datele de componente.
4. **Componentele nu modifică props.** Emit evenimente; pe câmpuri folosesc `modelValue` + `update:modelValue`.
5. **Textele din interfață sunt în română, cu diacritice.** Identificatorii din cod sunt în engleză; comentariile, în română.
6. **Responsive:** mobil întâi, `lg:` pentru desktop; se verifică la 375 și 1280 px.
7. **Nu adăuga dependențe** fără un motiv clar, notat în `docs/ai-log.md`.
8. **Nu face push și nu publica** fără cererea explicită a utilizatorului.
9. **Fără `computed` și `watch`** (nu s-au făcut la curs). O valoare calculată e o funcție apelată în template
   (`{{ subtitle() }}`); salvarea în localStorage se face în funcția care schimbă datele (`saveJson`); reacția la o
   alegere stă în handlerul evenimentului (`@change`, `@update:model-value`).

## Înainte să termini

- `bin/check` trece (structură, ESLint, Vitest, build).
- Ai adăugat o intrare în `docs/ai-log.md`: cerere, modificări, verificare, ce rămâne de verificat manual.
- Ai actualizat `docs/arhitectura.md` / `docs/cerinte.md` dacă s-a schimbat structura sau statusul.
- Commit-uri mici, câte unul pe pas logic, cu mesajul la imperativ, în română.

## Limitări cunoscute

- Datele stau doar în browserul curent (localStorage); nu există server, sincronizare sau backup.
- Conturile sunt locale: adminul vede doar cântările trimise din același browser, iar localStorage poate fi modificat
  de oricine are acces la browser. Nu prezenta conturile ca securitate reală.
- Acuratețea și latența acordorului nu au fost măsurate cu o chitară reală; testele folosesc semnale sintetice.
- Vocabularul de acorduri e lista `CHORD_SUFFIXES` din `src/lib/theory.js`. Simbolurile nesuportate sunt respinse la salvare.
- Parolele conturilor stau necriptate în localStorage (conturile sunt demonstrative).
