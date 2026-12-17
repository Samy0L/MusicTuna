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
- Încarcă view-ul la cerere: `component: () => import('./views/NumeView.vue')`.
- Parametrii de rută ajung în componentă ca props (`props: true`), nu prin `useRoute()`.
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

## 4. Reactivitate

- `v-model` pe fiecare câmp de formular. Pe componente proprii: prop `modelValue` + emit `update:modelValue`.
- `v-for` mereu cu `:key` stabil (id, nu index, când lista se poate reordona).
- `v-if` / `v-else` pentru stări goale, erori și încărcare. Niciodată `v-if` și `v-for` pe același element.
- Fără date simulate: dacă o funcție (audio, analiză) nu există, ecranul spune „Indisponibil”.

## 5. Responsive (375 și 1280 px)

- Scrie întâi pentru mobil. Prefixul `lg:` (1024 px+) schimbă layoutul pentru desktop.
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
