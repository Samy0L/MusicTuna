<script setup>
import { firstLyricLine } from '../lib/songs.js'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  song: { type: Object, required: true }, // { id, title, key, text, demo }
  favorite: { type: Boolean, default: false },
  // { label, tone }, calculat de părinte cu songBadge(). Fără el: „Demo” sau „A mea”.
  badge: { type: Object, default: null },
})
const emit = defineEmits(['open', 'toggle-favorite'])

function preview() {
  return firstLyricLine(props.song.text)
}

// Eticheta primită de la părinte; fără ea, „Demo” sau „A mea”.
function shownBadge() {
  if (props.badge) return props.badge
  if (props.song.demo) return { label: 'Demo', tone: 'violet' }
  return { label: 'A mea', tone: 'accent' }
}
const TONES = {
  violet: 'bg-violet/12 text-violet',
  accent: 'bg-accent/12 text-accent',
  warn: 'bg-warn/12 text-warn',
  danger: 'bg-danger/12 text-danger',
  muted: 'bg-elevated text-muted',
}
</script>

<template>
  <!-- Un rând din listă: tonalitatea, titlul cu primul vers, eticheta și inima. -->
  <article class="flex items-center gap-1 border-b border-line">
    <button
      type="button"
      class="group flex min-w-0 flex-1 items-center gap-3 py-3 pr-1 text-left sm:gap-4"
      @click="emit('open', song.id)"
    >
      <span class="grid h-8 w-11 shrink-0 place-items-center rounded-[4px] border border-line-strong text-[13px] font-semibold text-accent">
        {{ song.key }}
      </span>
      <span class="min-w-0 flex-1">
        <span class="block truncate font-serif text-lg leading-snug font-bold transition-colors group-hover:text-accent">{{ song.title }}</span>
        <span class="block truncate text-[13px] text-muted">{{ preview() }}</span>
      </span>
      <span
        class="badge"
        :class="TONES[shownBadge().tone] ?? TONES.muted"
      >
        {{ shownBadge().label }}
      </span>
    </button>
    <button
      type="button"
      class="btn-icon"
      :class="favorite ? 'text-danger hover:text-danger' : ''"
      :aria-pressed="favorite"
      :aria-label="favorite ? `Scoate „${song.title}” de la favorite` : `Adaugă „${song.title}” la favorite`"
      @click="emit('toggle-favorite', song.id)"
    >
      <AppIcon
        name="heart"
        :size="20"
        :filled="favorite"
      />
    </button>
  </article>
</template>
