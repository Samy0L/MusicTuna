<script setup>
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import { onBeforeRouteLeave, useRouter } from 'vue-router'
import ChipGroup from '../components/ChipGroup.vue'
import ChordSheet from '../components/ChordSheet.vue'
import KeyPicker from '../components/KeyPicker.vue'
import PageHeader from '../components/PageHeader.vue'
import { useSongs } from '../composables/useSongs.js'
import { validateSong } from '../lib/songs.js'
import { diatonicChords, isChord, parseChart, validateChart } from '../lib/theory.js'

const router = useRouter()
const { addSong } = useSongs()

const title = ref('')
const mode = ref('major')
const key = ref('C')
const text = ref('')
const customChord = ref('')
const submitted = ref(false)
let saved = false
const lyricsField = useTemplateRef('lyrics')

const modes = ref([
  { value: 'major', label: 'Major' },
  { value: 'minor', label: 'Minor' },
])

watch(mode, (value) => {
  key.value = value === 'minor' ? 'Am' : 'C'
})

// Erorile de acorduri apar imediat; restul (ex. titlu lipsă) după prima încercare de salvare.
const errors = computed(() =>
  submitted.value ? validateSong({ title: title.value, key: key.value, text: text.value }) : validateChart(text.value),
)
const quickChords = computed(() => diatonicChords(key.value))
const preview = computed(() => parseChart(text.value))
const customIsValid = computed(() => isChord(customChord.value.trim()))

// Inserează „[Acord]” exact unde e cursorul în textarea.
async function insertChord(chord) {
  const field = lyricsField.value
  const start = field.selectionStart ?? text.value.length
  const end = field.selectionEnd ?? start
  const anchor = `[${chord}]`
  text.value = text.value.slice(0, start) + anchor + text.value.slice(end)
  await nextTick()
  field.focus()
  field.setSelectionRange(start + anchor.length, start + anchor.length)
}

function insertCustom() {
  if (!customIsValid.value) return
  insertChord(customChord.value.trim())
  customChord.value = ''
}

function save() {
  submitted.value = true
  if (errors.value.length) return
  const song = addSong({ title: title.value, key: key.value, text: text.value })
  saved = true
  router.push({ name: 'cantare', params: { id: song.id } })
}

// Avertizează înainte să pierzi un text nesalvat.
onBeforeRouteLeave(() => {
  if (saved || (!title.value.trim() && !text.value.trim())) return true
  return window.confirm('Ai modificări nesalvate. Renunți la cântare?')
})
</script>

<template>
  <PageHeader
    title="Cântare nouă"
    subtitle="Scrie acordurile între paranteze pătrate, chiar înaintea silabei: [C]Vine ziua [G]peste deal"
    back-to="/cantari"
  />

  <div class="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
    <form
      class="card space-y-5 p-5"
      novalidate
      @submit.prevent="save"
    >
      <label class="block">
        <span class="mb-2 block text-sm text-muted">Titlu</span>
        <input
          v-model="title"
          type="text"
          maxlength="80"
          required
          class="field h-12"
          placeholder="Ex.: Cântec de seară"
        >
      </label>

      <div class="space-y-3">
        <span class="block text-sm text-muted">Tonalitate</span>
        <ChipGroup
          v-model="mode"
          :options="modes"
          label="Modul tonalității"
        />
        <KeyPicker
          v-model="key"
          label="Tonalitatea cântării"
        />
      </div>

      <label class="block">
        <span class="mb-2 block text-sm text-muted">Versuri cu acorduri</span>
        <textarea
          ref="lyrics"
          v-model="text"
          rows="8"
          spellcheck="false"
          class="field py-3 font-mono text-sm leading-relaxed"
          placeholder="[C]Primul vers [G]aici&#10;[Am]Al doilea [F]vers"
        />
      </label>

      <div>
        <span class="mb-2 block text-sm text-muted">Inserează la cursor</span>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="chord in quickChords"
            :key="chord"
            type="button"
            class="h-10 rounded-full border border-line px-3 font-mono text-sm font-semibold text-accent hover:border-accent"
            @click="insertChord(chord)"
          >
            {{ chord }}
          </button>
        </div>
        <div class="mt-3 flex gap-2">
          <input
            v-model="customChord"
            type="text"
            class="field h-10 max-w-40 font-mono text-sm"
            placeholder="Alt acord: F#m7"
            aria-label="Alt acord"
            @keydown.enter.prevent="insertCustom"
          >
          <button
            type="button"
            class="btn-secondary h-10 text-sm"
            :disabled="!customIsValid"
            @click="insertCustom"
          >
            Inserează
          </button>
        </div>
      </div>

      <ul
        v-if="errors.length"
        role="alert"
        class="space-y-1 rounded-2xl border border-danger/50 bg-danger/10 p-4 text-sm text-danger"
      >
        <li
          v-for="message in errors"
          :key="message"
        >
          {{ message }}
        </li>
      </ul>

      <div class="flex flex-wrap gap-3">
        <button
          type="submit"
          class="btn-primary"
        >
          Salvează cântarea
        </button>
        <RouterLink
          to="/cantari"
          class="btn-secondary"
        >
          Renunță
        </RouterLink>
      </div>
    </form>

    <section class="card p-5 lg:sticky lg:top-10">
      <h2 class="mb-4 text-sm font-semibold text-muted">
        Previzualizare
      </h2>
      <p
        v-if="title"
        class="mb-4 text-xl font-bold"
      >
        {{ title }}
      </p>
      <ChordSheet
        v-if="text.trim()"
        :lines="preview"
      />
      <p
        v-else
        class="text-sm text-muted"
      >
        Versurile apar aici, cu acordurile deasupra, pe măsură ce scrii.
      </p>
    </section>
  </div>
</template>
