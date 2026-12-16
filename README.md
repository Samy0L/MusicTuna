# MusicTuna

Acordor de chitară cu microfonul și carte de cântări cu transpunere, construite în **Vue 3**, **Vue Router** și
**Tailwind CSS 4**. Totul rulează în browser: sunetul nu pleacă de pe dispozitiv, iar cântările se salvează local.

- **Acordor**: detectarea frecvenței cu algoritmul YIN, mod Auto sau coardă aleasă manual, 5 acordaje, calibrare La4.
- **Cântări**: căutare fără diacritice, filtre, favorite, acordurile deasupra versurilor, transpunere ±1 semiton,
  cântări noi cu validarea acordurilor și previzualizare.
- **Instrumente**: metronom (40–220 BPM, măsuri, tap tempo). Alte unelte sunt marcate „În lucru”.

Publicat pe GitHub Pages după primul push pe `main`: `https://<utilizator>.github.io/MusicTuna/`.

| | Mobil, 375 px | Desktop, 1280 px |
|---|---|---|
| Acordor | <img src="docs/capturi/acordor-375.png" width="180"> | <img src="docs/capturi/acordor-1280.png" width="480"> |
| Cântări | <img src="docs/capturi/cantari-375.png" width="180"> | <img src="docs/capturi/cantari-1280.png" width="480"> |
| Cântare | <img src="docs/capturi/cantare-375.png" width="180"> | <img src="docs/capturi/cantare-1280.png" width="480"> |
| Cântare nouă | <img src="docs/capturi/cantare-noua-375.png" width="180"> | <img src="docs/capturi/cantare-noua-1280.png" width="480"> |
| Instrumente | <img src="docs/capturi/instrumente-375.png" width="180"> | <img src="docs/capturi/instrumente-1280.png" width="480"> |
| Metronom | <img src="docs/capturi/metronom-375.png" width="180"> | <img src="docs/capturi/metronom-1280.png" width="480"> |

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

```bash
docker compose up --build    # http://localhost:8080
docker compose exec app sh   # shell în containerul pornit
docker compose down          # oprește și șterge containerul
```

Imaginea construiește aplicația cu Node și o servește cu nginx. Orice rută (ex. `/cantari/nou`) primește `index.html`.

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
- [`docs/prezentare.md`](docs/prezentare.md): planul prezentării de 10 minute
- [`.claude/skills/ecran-nou/SKILL.md`](.claude/skills/ecran-nou/SKILL.md): skill-ul pentru adăugarea unui ecran

## Limitări

- Datele stau în browserul curent (localStorage), fără cont și fără sincronizare.
- Acuratețea acordorului a fost testată doar cu semnale sintetice, nu încă cu o chitară reală.
- Proiectul provine din MusicMind (Flutter). Aceasta este versiunea web, rescrisă pentru cerințele cursului.
