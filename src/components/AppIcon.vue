<script setup>
// Iconițe SVG simple, desenate pe o grilă de 24×24 (contur, fără bibliotecă externă).
defineProps({
  name: { type: String, required: true },
  size: { type: Number, default: 24 },
  filled: { type: Boolean, default: false },
})

const PATHS = {
  gauge: ['M4 16a8 8 0 1 1 16 0', 'M12 16l3.5-5', 'M3 20h18'],
  music: ['M9 18V5l12-2v13', 'M3 18a3 3 0 1 0 6 0a3 3 0 1 0-6 0', 'M15 16a3 3 0 1 0 6 0a3 3 0 1 0-6 0'],
  grid: ['M4 4h6v6H4z', 'M14 4h6v6h-6z', 'M4 14h6v6H4z', 'M14 14h6v6h-6z'],
  heart: ['M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z'],
  search: ['M4 11a7 7 0 1 0 14 0a7 7 0 1 0-14 0', 'M20 20l-4-4'],
  plus: ['M12 5v14', 'M5 12h14'],
  minus: ['M5 12h14'],
  play: ['M7 5l12 7-12 7z'],
  stop: ['M7 7h10v10H7z'],
  back: ['M15 18l-6-6 6-6'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  mic: ['M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0z', 'M5 11a7 7 0 0 0 14 0', 'M12 18v3'],
  trash: ['M4 7h16', 'M10 11v6', 'M14 11v6', 'M6 7l1 13h10l1-13', 'M9 7V4h6v3'],
  metronome: ['M7 21h10L14 3h-4z', 'M12 16l5-8'],
  transpose: ['M8 20V4', 'M4 8l4-4 4 4', 'M16 4v16', 'M12 16l4 4 4-4'],
  wave: ['M3 12h3l3-7 4 14 3-7h5'],
  wand: ['M4 20L15 9', 'M17 3v4', 'M15 5h4', 'M20 10v2', 'M19 11h2'],
  sheet: ['M6 3h9l4 4v14H6z', 'M9 12h7', 'M9 16h7'],
  check: ['M5 12l4 4 10-10'],
  reset: ['M4 12a8 8 0 1 0 2.3-5.7', 'M4 4v4h4'],
  user: ['M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0', 'M4 21a8 8 0 0 1 16 0'],
  shield: ['M12 3l8 3v6c0 5-3.5 8-8 9c-4.5-1-8-4-8-9V6z', 'M9 12l2 2 4-4'],
  logout: ['M9 4H5v16h4', 'M16 17l5-5-5-5', 'M21 12H9'],
}
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    :fill="filled ? 'currentColor' : 'none'"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path
      v-for="(d, index) in PATHS[name]"
      :key="index"
      :d="d"
    />
  </svg>
</template>
