# Machete Excalidraw

Câte un fișier `.excalidraw` pentru fiecare ecran (rută) al aplicației. Fiecare fișier are două cadre (frames):
**mobil 375 px** și **desktop 1280 px**, plus note care leagă zonele din machetă de componentele Vue,
`v-model`, `v-for`, `v-if` și evenimente.

Deschidere: [excalidraw.com](https://excalidraw.com) → meniul ☰ → *Open* → alege fișierul. Fișierele `.svg` sunt
previzualizări pentru GitHub și se pot regenera din Excalidraw (*Export image → SVG*) după ce modifici macheta.

| Ecran | Rută | Machetă | Previzualizare |
|---|---|---|---|
| Acordor | `/acordor` | [acordor.excalidraw](acordor.excalidraw) | [acordor.svg](acordor.svg) |
| Cântări | `/cantari` | [cantari.excalidraw](cantari.excalidraw) | [cantari.svg](cantari.svg) |
| Cântare (citire, transpunere) | `/cantari/:id` | [cantare.excalidraw](cantare.excalidraw) | [cantare.svg](cantare.svg) |
| Cântare nouă | `/cantari/nou` | [cantare-noua.excalidraw](cantare-noua.excalidraw) | [cantare-noua.svg](cantare-noua.svg) |
| Instrumente | `/instrumente` | [instrumente.excalidraw](instrumente.excalidraw) | [instrumente.svg](instrumente.svg) |
| Metronom | `/instrumente/metronom` | [metronom.excalidraw](metronom.excalidraw) | [metronom.svg](metronom.svg) |

Pagina 404 (`/:pathMatch(.*)*`) folosește doar componenta `EmptyState` și nu are machetă separată.

Numele fișierului este numele rutei din `src/router.js`; `bin/check` verifică faptul că fiecare rută are macheta ei.

![Acordor](acordor.svg)
![Cântări](cantari.svg)
![Cântare](cantare.svg)
![Cântare nouă](cantare-noua.svg)
![Instrumente](instrumente.svg)
![Metronom](metronom.svg)
