# MusicTuna

Acordor de chitară cu microfonul și carte de cântări cu transpunere, construite în **Vue 3**, **Vue Router** și
**Tailwind CSS 4**. Totul rulează în browser: sunetul nu pleacă de pe dispozitiv, iar cântările se salvează local.

- **Acordor**: detectarea frecvenței cu algoritmul YIN, mod Auto sau coardă aleasă manual, 5 acordaje, calibrare La4.
- **Cântări**: căutare fără diacritice, filtre, favorite, acordurile deasupra versurilor, transpunere ±1 semiton,
  cântări noi cu validarea acordurilor și previzualizare.
- **Instrumente**: metronom (40–220 BPM, măsuri, tap tempo). Alte unelte sunt marcate „În lucru”.
- **Conturi (opționale)**: fără cont folosești tot, mai puțin adăugarea de cântări. Un utilizator adaugă cântări care
  așteaptă aprobarea; adminul le aprobă sau le respinge în ecranul Aprobări, iar cântările lui se publică direct.

Cont de admin pentru demonstrație: **`admin@gmail.com`**, parola **`1234`**. Conturile sunt locale (vezi Limitări).

Publicat pe GitHub Pages după primul push pe `main`: `https://<utilizator>.github.io/MusicTuna/`.

| | Mobil, 375 px | Desktop, 1280 px |
|---|---|---|
| Acordor | <img src="docs/capturi/acordor-375.png" width="180"> | <img src="docs/capturi/acordor-1280.png" width="480"> |
| Cântări | <img src="docs/capturi/cantari-375.png" width="180"> | <img src="docs/capturi/cantari-1280.png" width="480"> |
| Cântare | <img src="docs/capturi/cantare-375.png" width="180"> | <img src="docs/capturi/cantare-1280.png" width="480"> |
| Cântare nouă | <img src="docs/capturi/cantare-noua-375.png" width="180"> | <img src="docs/capturi/cantare-noua-1280.png" width="480"> |
| Instrumente | <img src="docs/capturi/instrumente-375.png" width="180"> | <img src="docs/capturi/instrumente-1280.png" width="480"> |
| Metronom | <img src="docs/capturi/metronom-375.png" width="180"> | <img src="docs/capturi/metronom-1280.png" width="480"> |
| Autentificare | <img src="docs/capturi/autentificare-375.png" width="180"> | <img src="docs/capturi/autentificare-1280.png" width="480"> |
| Aprobări (admin) | <img src="docs/capturi/admin-375.png" width="180"> | <img src="docs/capturi/admin-1280.png" width="480"> |

## Pornire

Necesită Node.js 22.

```bash
npm install
npm run dev            # http://localhost:5173
```

Microfonul funcționează doar pe `localhost` sau pe HTTPS (cerință a browserelor).

## Verificare

```bash
bin/check              # Windows (PowerShell): npm run check
```

Rulează, în ordine: verificarea structurii (fiecare rută are machetă, componente cu props și emits, documentație și skill),
ESLint, testele Vitest și build-ul de producție. Același script rulează în GitHub Actions.

## Docker

`compose.yaml` are două servicii, pornite împreună:

| Serviciu | Ce conține | Adresă |
|---|---|---|
| `app` | mediul de dezvoltare: Node 22 și yarn, cu folderul proiectului montat în `/app` | <http://localhost:5173> (după `yarn dev`) |
| `web` | aplicația compilată de `Dockerfile` și servită de nginx | <http://localhost:8080> |

```bash
docker compose up -d --build   # pornește ambele servicii
docker compose exec app sh     # shell în containerul de dezvoltare
/app # yarn                    # o singură dată: instalează pachetele pentru Linux
/app # yarn dev                # serverul de dezvoltare: http://localhost:5173 (Ctrl+C îl oprește)
/app # yarn test               # testele (la fel: yarn lint)
/app # sh bin/check            # verificarea completă (`yarn check` e altă comandă, a lui yarn)
/app # exit
docker compose down            # oprește și șterge containerele
```

- Ce salvezi în editor pe Windows ajunge în container, iar pagina din browser se actualizează singură.
- Pachetele din container stau într-un volum separat (`node_modules`), pentru că cele de pe Windows nu merg pe Linux.
  `docker compose down` păstrează volumul, iar `docker compose down -v` îl șterge (atunci rulezi din nou `yarn`).
- Dacă pornești și `npm run dev` pe Windows cât merge containerul, Vite folosește portul 5174, pentru că 5173 e ocupat.
- `yarn` creează `yarn.lock`, care e ignorat de git. Lista oficială de pachete rămâne `package-lock.json` (npm).

În `web`, nginx trimite `index.html` pentru orice rută (ex. `/cantari/nou`). Imaginea nu conține Node, deci nici yarn.

## GitHub Pages

Workflow-ul [`deploy-pages.yml`](.github/workflows/deploy-pages.yml) publică automat la fiecare push pe `main`.
Activare, o singură dată: **Settings → Pages → Source: GitHub Actions**. Nu adăuga un alt workflow de Pages
(de exemplu șablonul „Static HTML”), pentru că ar publica sursele necompilate peste build.

## Documentație

- [`AGENTS.md`](AGENTS.md): instrucțiuni pentru agenți (comenzi, structură, reguli)
- [`docs/arhitectura.md`](docs/arhitectura.md): straturi, rute, componente, date salvate, decizii
- [`docs/machete/`](docs/machete/): machete Excalidraw pentru toate ecranele (375 și 1280 px)
- [`docs/cerinte.md`](docs/cerinte.md): criteriile Status 1 și unde se vede fiecare
- [`docs/ai-log.md`](docs/ai-log.md): jurnalul lucrului cu AI
- [`docs/prezentare.md`](docs/prezentare.md): ghidul pentru prezentare (ce e în proiect, unde găsești machetele, ce spui)
- [`.claude/skills/ecran-nou/SKILL.md`](.claude/skills/ecran-nou/SKILL.md): skill-ul pentru adăugarea unui ecran
- [`.claude/skills/design-fara-sabloane/SKILL.md`](.claude/skills/design-fara-sabloane/SKILL.md): skill-ul care ține
  designul departe de șabloanele AI

## Limitări

- Datele stau în browserul curent (localStorage), fără sincronizare.
- Conturile și aprobările sunt locale, fără server: adminul vede doar cântările trimise din același browser. Parolele
  sunt salvate ca hash PBKDF2, dar oricine are acces la browser poate modifica localStorage, deci nu e securitate reală.
- Acuratețea acordorului a fost testată doar cu semnale sintetice, nu încă cu o chitară reală.
- Proiectul provine din MusicMind (Flutter). Aceasta este versiunea web, rescrisă pentru cerințele cursului.
