---
name: ecran-nou
description: Adaugă sau modifică un ecran în MusicTuna, de la macheta Excalidraw la rută, view, componente, teste și jurnalul AI. Folosește-l când utilizatorul cere o pagină, un ecran sau o rută nouă, sau schimbă structura unui ecran existent.
---

# Ecran nou în MusicTuna

Un ecran este complet doar când are, în această ordine, toate elementele de mai jos.
`bin/check` verifică automat pașii 1, 2, 4 și 7.

## 1. Macheta

- Creează `docs/machete/<nume-ruta>.excalidraw`. Numele fișierului = `name` din router.
- Fișierul are două cadre (frames) cu „375” și „1280” în nume: mobil și desktop.
- Adaugă note care spun ce componentă desenează fiecare zonă și unde sunt `v-model`, `v-for`, `v-if` și evenimentele.
- Exportă un `.svg` cu același nume și adaugă rândul în `docs/machete/README.md`.

## 2. Ruta

- În `src/router.js`: `path` în română, fără diacritice (`/cantari/nou`), `name` identic cu macheta, `meta.title` pentru tab.
- Importă view-ul sus, cu celelalte (`import NumeView from './views/NumeView.vue'`), și pune-l în `component`.
- Parametrii din cale (`:id`) ajung în componentă ca props (`props: true`); parametrii din `?query` se citesc cu
  `useRoute()`.
- Dacă e un ecran principal, adaugă-l în `navItems` din `src/App.vue` (maximum 4–5 intrări).

## 3. View-ul

- `src/views/<Nume>View.vue`, cu `<script setup>`, începe cu `PageHeader`.
- Refolosește componentele existente înainte să creezi altele:
  `SearchInput`, `ChipGroup`, `KeyPicker` (cu `v-model`), `SongCard`, `ApprovalCard`, `ToolCard`, `StringButton`,
  `EmptyState` (cu emits), `ChordSheet`, `TunerGauge`, `AppIcon`.
- Un ecran care cere cont primește `meta.requiresAuth: true` (sau `meta.requiresAdmin: true`) în router; garda din
  `createAppRouter` face redirecționarea la `/autentificare?inapoi=…`. Utilizatorul curent vine din `useAuth()`.
- Un bloc care se repetă devine componentă nouă în `src/components/`, cu `defineProps` și `defineEmits`.
  Componenta nu modifică props: trimite un eveniment, iar părintele schimbă datele.
- Logica fără UI stă în `src/lib/` (funcții pure, testate). Starea comună stă în `src/composables/`.
- Stil (detaliile: „Identitate vizuală” în `docs/arhitectura.md`; la final, lista din skill-ul `design-fara-sabloane`):
  - Cel mult un `.panel` pe ecran, pentru suprafața principală (instrumentul, previzualizarea). Listele sunt rânduri cu
    `border-b border-line`, nu carduri; nu pune un panou în alt panou.
  - Controale din `src/style.css`: `.btn-primary` (o singură acțiune principală pe ecran), `.btn-secondary`,
    `.btn-danger`, `.btn-icon` (cu `aria-label` și `data-tip`), `.field`, `.select`, `.switch`, `.range`, `.badge`,
    `.notice`, `.label`. Pentru alegeri dintr-un set mic folosește `ChipGroup` (control segmentat).
  - `font-serif` (Edwin) doar pentru conținutul muzical: titlul și versurile cântării. Interfața, numerele și titlurile
    de ecran rămân în `font-sans`, cu `tabular-nums` pe valorile care se schimbă.
  - Culorile vin din tokenuri (`text-accent`, `bg-surface`, `text-muted`), nu din valori hex. `text-subtle` nu se
    folosește pentru text citit. Fără umbre, gradiente sau `backdrop-blur`.
  - Confirmările folosesc `ConfirmDialog` afișat cu `v-if` dintr-un `ref` al ecranului, nu `window.confirm`.
- Informațiile de pe un rând se scriu ca propoziție („Original: Am (La minor). Cântare demo.”), nu legate cu „·”.

## 4. Reactivitate

- `v-model` pe fiecare câmp de formular. Pe componente proprii: prop `modelValue` + emit `update:modelValue`.
- `v-for` mereu cu `:key` stabil (id, nu index, când lista se poate reordona).
- `v-if` / `v-else` pentru stări goale, erori și încărcare. Niciodată `v-if` și `v-for` pe același element.
- Fără `computed` și `watch`: valorile calculate sunt funcții apelate în template (`v-for="song in visible()"`),
  setările se salvează cu `saveJson` în funcția care le schimbă, iar efectele unei alegeri stau în handlerul ei.
- Fără date simulate: dacă o funcție (audio, analiză) nu există, ecranul spune „Indisponibil”.

## 5. Responsive (375 și 1280 px)

- Scrie întâi pentru mobil. Prefixul `lg:` (1024 px+) schimbă layoutul pentru desktop; reorganizează conținutul,
  nu doar îl micșora. Între 768 și 1023 px meniul e o șină de iconițe, deci conținutul are aproape toată lățimea.
- Pe grile pune `grid-cols-1` și `min-w-0` pe copii, altfel conținutul lat iese din ecranul de 375 px.
- Butoanele și țintele de atingere au minimum 44 px (`h-11`, `size-11`).
- Verifică în DevTools (Ctrl+Shift+M) la 375 × 812 și 1280 × 800: fără scroll orizontal, navigarea jos nu acoperă butoane.

## 6. Teste

- Logică nouă în `src/lib/`: test în `tests/<modul>.test.js`.
- Componentă nouă: test pentru props și emits în `tests/components.test.js`.
- Ecran nou: test în `tests/views.test.js`, cu ruta deschisă prin `renderAt('/ruta')` și interacțiunea principală.

## 7. Final

- Rulează `bin/check` (pe Windows `npm run check`). Toate cele 4 etape trebuie să treacă.
- Adaugă în `docs/ai-log.md` o intrare cu ce s-a cerut, ce s-a schimbat, cum s-a verificat și ce rămâne de verificat manual.
- Actualizează tabelul de ecrane din `docs/arhitectura.md` și, dacă e cazul, `docs/cerinte.md`.
- Un commit pe pas logic, cu mesaj la imperativ în română (ex.: „Adaugă ecranul Setări cu rută și machetă”).
