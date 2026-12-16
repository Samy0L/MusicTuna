<script setup>
import { computed } from 'vue'
import { firstLyricLine } from '../lib/songs.js'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  song: { type: Object, required: true }, // { id, title, key, text, demo }
  favorite: { type: Boolean, default: false },
})
const emit = defineEmits(['open', 'toggle-favorite'])

const preview = computed(() => firstLyricLine(props.song.text))
</script>

<template>
  <article class="flex items-stretch gap-2 rounded-2xl border border-line bg-surface transition-colors hover:border-accent/60">
    <button
      type="button"
      class="flex min-w-0 flex-1 items-center gap-4 p-4 text-left"
      @click="emit('open', song.id)"
    >
      <span class="grid size-12 shrink-0 place-items-center rounded-xl bg-elevated font-mono text-sm font-semibold text-accent">
        {{ song.key }}
      </span>
      <span class="min-w-0">
        <span class="block truncate font-semibold">{{ song.title }}</span>
        <span class="block truncate text-sm text-muted">{{ preview }}</span>
        <span
          class="mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium"
          :class="song.demo ? 'bg-violet/15 text-violet' : 'bg-accent/15 text-accent'"
        >
          {{ song.demo ? 'Demo' : 'A mea' }}
        </span>
      </span>
    </button>
    <button
      type="button"
      class="grid w-14 shrink-0 place-items-center rounded-r-2xl transition-colors"
      :class="favorite ? 'text-danger' : 'text-muted hover:text-ink'"
      :aria-pressed="favorite"
      :aria-label="favorite ? `Scoate „${song.title}” de la favorite` : `Adaugă „${song.title}” la favorite`"
      @click="emit('toggle-favorite', song.id)"
    >
      <AppIcon
        name="heart"
        :filled="favorite"
      />
    </button>
  </article>
</template>
