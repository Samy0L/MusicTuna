---
name: design-fara-sabloane
description: Verifică și corectează designul oricărei schimbări vizuale din MusicTuna, ca interfața să nu arate generată de AI. Pornește de la ce face ecranul pentru chitarist, folosește doar tokenurile din src/style.css și înlocuiește tiparele tipice AI. Folosește-l când creezi sau schimbi un ecran, o componentă, clase Tailwind, culori, fonturi sau texte din interfață, ori când utilizatorul spune că ceva arată generic sau „făcut de AI”. Fără el, agentul revine la șabloanele lui (carduri rotunjite cu umbră, gradiente, etichete cu majuscule) și aplicația pare făcută la bandă.
---

# Design fără șabloane

**Fiecare element vizual are un motiv legat de muzică sau de folosire. Dacă nu poți spune motivul, scoate-l.**

Copiază lista în răspuns și bifeaz-o pe parcurs:

- [ ] 1. Citește „Identitate vizuală” și „Responsive” din `docs/arhitectura.md` și tokenurile din `src/style.css`.
         Nu inventa culori, raze, umbre sau fonturi. Un token nou e o întrebare pentru om, nu un pas.
- [ ] 2. Scrie în chat, într-o propoziție, ce face ecranul pentru chitarist și care e elementul principal
         (nota din acordor, versurile cu acorduri, cifra BPM). Tot restul e mai discret decât el.
- [ ] 3. Fă schimbarea.
- [ ] 4. Treci prin tabelul „Tipare AI” de mai jos. Ai găsit unul → pune ce scrie în dreapta (înapoi la 3).
- [ ] 5. Verifică textele după secțiunea „Texte”.
- [ ] 6. Deschide ecranul în browser la 375 și 1280 px și privește captura. Pentru fiecare element: dacă îl scot,
         ecranul pierde ceva? Nu → scoate-l (înapoi la 3). Pe desktop, layoutul se reorganizează, nu doar se lățește.
- [ ] 7. Accesibilitate: focus vizibil la tastatură, text cu contrast de cel puțin 4,5:1 (`text-subtle` nu e pentru
         text), ținte de 44 px pe telefon, fără derulare orizontală la 375 px.
- [ ] 8. `npm run check` trece. Raportează: ce ai schimbat, ce tipare ai scos, la ce lățimi ai verificat.

## Tipare AI și ce pui în loc

| Tipar | În MusicTuna |
|---|---|
| Totul în carduri rotunjite, identice, cu umbră | rânduri despărțite de `border-b border-line`; cel mult un `.panel` pe ecran, pentru suprafața principală |
| Card în card, panou în panou | o singură suprafață; grupezi cu spațiu și linii |
| Gradiente decorative, text în gradient, glow, sticlă (`backdrop-blur`), umbre mari | culori plate din tokenuri, fără umbre |
| Aceeași rază pe tot | `--radius-control` (6 px) pe controale, `--radius-panel` (10 px) pe panouri; rotund doar unde forma înseamnă ceva: comutatorul, ledul, avatarul |
| Etichetă cu MAJUSCULE spațiate deasupra fiecărui titlu | nicio etichetă; titlul spune singur ce e |
| Titluri uriașe; „hero” cu cifră mare, etichetă mică și statistici | mărime mare doar pentru ce se citește de la distanță: nota din acordor și BPM-ul |
| Iconiță decorativă lângă fiecare titlu sau buton; emoji | iconiță doar pe butoanele fără text (cu `aria-label` și `data-tip`) și în meniu |
| Pastile (pills) pentru orice | `ChipGroup` (control segmentat) pentru alegeri; `.badge` doar pentru stare (Demo, În așteptare) |
| Numerotare 01 / 02 / 03 când conținutul nu e o succesiune | fără numere |
| Informații legate cu „·” sau „—”; „→” la capătul butoanelor | o propoziție („Original: Am (La minor). Cântare demo.”); butonul spune acțiunea |
| Font monospace pentru etichete și cifre | Atkinson cu `tabular-nums`; monospace doar în câmpul unde se scriu acordurile |
| Animație de intrare (fade + slide) pe fiecare secțiune, hover pe fiecare card | mișcare doar ca informație sau ca răspuns la o acțiune (acul acordorului, bătaia metronomului), cu `motion-reduce:transition-none` |
| Un cuvânt din titlu evidențiat (altă culoare, italic) | titlul într-o singură culoare |
| Fundal crem cu serif și teracotă, sau negru cu verde acid | paleta proiectului: cărbune cald și un singur accent chihlimbar |
| Edwin (serif) pe titluri de ecran, butoane sau meniu | Edwin doar pe conținutul muzical: titlul cântării, versurile, numele aplicației |
| Bibliotecă nouă de componente, iconițe sau animații | ce există deja: clasele din `src/style.css`, `AppIcon`, componentele din `src/components/` (regula 7 din `AGENTS.md`) |

## Texte

- Română cu diacritice și ghilimele „”. Propoziții întregi, fără umplutură („Descoperă”, „Experiență fluidă”,
  „Totul într-un singur loc”).
- Butonul spune ce se întâmplă: „Salvează cântarea”, nu „Trimite”. O acțiune păstrează același nume până la capăt:
  butonul „Șterge cântarea”, apoi dialogul care întreabă „Ștergi …?” și confirmă cu „Șterge”.
- O eroare spune ce s-a întâmplat și ce faci: „Accesul la microfon a fost refuzat. Permite-l din setările browserului
  și încearcă din nou.” Fără scuze și fără „Ups!”.
- Un ecran gol oferă o acțiune („Arată toate cântările”), nu doar constată că nu e nimic.
- Fără date inventate (regula 1 din `AGENTS.md`): nicio cifră, citire sau cântare de decor.

## Unde e voie la îndrăzneală

Un singur element memorabil pe ecran, legat de muzică: cadranul acordorului, foaia de cântec în Edwin, cifra BPM.
Restul ecranului rămâne liniștit. Înainte să termini, mai scoate un element.
