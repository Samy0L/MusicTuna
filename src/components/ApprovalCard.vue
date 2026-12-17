<script setup>
import { firstLyricLine } from '../lib/songs.js'
import AppIcon from './AppIcon.vue'

// O cântare trimisă de un utilizator, în lista adminului. Componenta doar anunță decizia;
// ecranul Aprobări schimbă statusul.
const props = defineProps({
  song: { type: Object, required: true }, // { id, title, key, text, authorName, authorEmail, createdAt }
})
const emit = defineEmits(['open', 'approve', 'reject'])

function preview() {
  return firstLyricLine(props.song.text)
}

// Data trimiterii, ex. „17 decembrie 2026”. Cântările vechi nu au dată.
function sentOn() {
  if (!props.song.createdAt) return ''
  return new Date(props.song.createdAt).toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' })
}
</script>

<template>
  <article class="flex flex-col gap-3 border-b border-line py-4 lg:flex-row lg:items-center lg:gap-6">
    <button
      type="button"
      class="group flex min-w-0 flex-1 items-start gap-3 text-left sm:gap-4"
      @click="emit('open', song.id)"
    >
      <span class="mt-0.5 grid h-8 w-11 shrink-0 place-items-center rounded-[4px] border border-line-strong text-[13px] font-semibold text-accent">
        {{ song.key }}
      </span>
      <span class="min-w-0">
        <span class="block truncate font-serif text-lg leading-snug font-bold transition-colors group-hover:text-accent">{{ song.title }}</span>
        <span class="block truncate text-[13px] text-muted">{{ preview() }}</span>
        <span class="mt-1.5 block text-xs break-words text-muted">
          Trimisă de <span class="text-ink">{{ song.authorName || 'utilizator necunoscut' }}</span>
          <template v-if="song.authorEmail"> ({{ song.authorEmail }})</template>
          <template v-if="sentOn()"> pe {{ sentOn() }}</template>
        </span>
      </span>
    </button>
    <div class="flex gap-2 pl-14 lg:shrink-0 lg:pl-0">
      <button
        type="button"
        class="btn-secondary flex-1 hover:border-danger hover:text-danger lg:flex-none"
        :aria-label="`Respinge „${song.title}”`"
        @click="emit('reject', song.id)"
      >
        <AppIcon
          name="close"
          :size="16"
        />
        Respinge
      </button>
      <button
        type="button"
        class="btn-primary flex-1 lg:flex-none"
        :aria-label="`Aprobă „${song.title}”`"
        @click="emit('approve', song.id)"
      >
        <AppIcon
          name="check"
          :size="16"
        />
        Aprobă
      </button>
    </div>
  </article>
</template>
