<script setup>
import { ref } from 'vue'
import { onBeforeRouteLeave, useRouter } from 'vue-router'
import ChipGroup from '../components/ChipGroup.vue'
import ChordSheet from '../components/ChordSheet.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import KeyPicker from '../components/KeyPicker.vue'
import PageHeader from '../components/PageHeader.vue'
import { useAuth } from '../composables/useAuth.js'
import { useSongs } from '../composables/useSongs.js'
import { validateSong } from '../lib/songs.js'
import { diatonicChords, isChord, parseChart, validateChart } from '../lib/theory.js'

// Ruta cere cont (meta.requiresAuth): aici există mereu un utilizator conectat.
const router = useRouter()
const { isAdmin } = useAuth()
const { addSong } = useSongs()

const title = ref('')
const mode = ref('major')
const key = ref('C')
const text = ref('')
const customChord = ref('')
const submitted = ref(false)
const lyricsField = ref(null) // textarea-ul cu versuri (ref="lyricsField" în template)
const leaveTo = ref(null) // adresa spre care voiai să pleci; cât nu e null, dialogul „Renunți?” e deschis
let canLeave = false // devine true după salvare sau după „Renunță la cântare”

const modes = ref([
  { value: 'major', label: 'Major' },
  { value: 'minor', label: 'Minor' },
])

// La schimbarea modului, tonalitatea revine la Do major sau La minor.
function changeMode(value) {
  mode.value = value
  key.value = value === 'minor' ? 'Am' : 'C'
}

// Erorile de acorduri apar imediat; restul (ex. titlu lipsă) după prima încercare de salvare.
function errors() {
  if (submitted.value) return validateSong({ title: title.value, key: key.value, text: text.value })
  return validateChart(text.value)
}

// Acordurile tonalității, pentru butoanele de inserare rapidă.
function quickChords() {
  return diatonicChords(key.value)
}

function preview() {
  return parseChart(text.value)
}

function customIsValid() {
  return isChord(customChord.value.trim())
}

// Inserează „[Acord]” unde e cursorul în textarea și mută cursorul după acord.
function insertChord(chord) {
  const field = lyricsField.value
  field.setRangeText(`[${chord}]`, field.selectionStart, field.selectionEnd, 'end')
  text.value = field.value
  field.focus()
}

function insertCustom() {
  if (!customIsValid()) return
  insertChord(customChord.value.trim())
  customChord.value = ''
}

function save() {
  submitted.value = true
  if (errors().length) return
  const song = addSong({ title: title.value, key: key.value, text: text.value })
  if (!song) return
  canLeave = true
  router.push({ name: 'cantare', params: { id: song.id } })
}

// Avertizează înainte să pierzi un text nesalvat: oprește plecarea și deschide dialogul „Renunți?”.
onBeforeRouteLeave((to) => {
  if (canLeave || (!title.value.trim() && !text.value.trim())) return true
  leaveTo.value = to.fullPath
  return false
})

function leave() {
  canLeave = true
  router.push(leaveTo.value)
}
</script>

<template>
  <PageHeader
    title="Cântare nouă"
    subtitle="Scrie acordurile între paranteze pătrate, chiar înaintea silabei: [C]Vine ziua [G]peste deal"
    back-to="/cantari"
  />

  <div class="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:items-start lg:gap-10">
    <form
      class="min-w-0 space-y-5"
      novalidate
      @submit.prevent="save"
    >
      <p
        class="notice"
        :class="isAdmin() ? 'border-line-strong text-muted' : 'border-warn/40 bg-warn/8 text-warn'"
      >
        {{
          isAdmin()
            ? 'Ești admin: cântarea se publică direct, fără aprobare.'
            : 'Cântarea ajunge la admin spre aprobare. Până atunci o vezi doar tu, marcată „În așteptare”.'
        }}
      </p>

      <label class="block">
        <span class="label">Titlu</span>
        <input
          v-model="title"
          type="text"
          maxlength="80"
          required
          class="field"
          placeholder="Ex.: Cântec de seară"
        >
      </label>

      <div>
        <span class="label">Tonalitate</span>
        <div class="flex flex-wrap items-center gap-3">
          <ChipGroup
            :model-value="mode"
            :options="modes"
            label="Modul tonalității"
            @update:model-value="changeMode"
          />
          <KeyPicker
            v-model="key"
            label="Tonalitatea cântării"
          />
        </div>
      </div>

      <label class="block">
        <span class="label">Versuri cu acorduri</span>
        <textarea
          ref="lyricsField"
          v-model="text"
          rows="9"
          spellcheck="false"
          class="field h-auto py-3 font-mono text-sm leading-relaxed"
          placeholder="[C]Primul vers [G]aici&#10;[Am]Al doilea [F]vers"
        />
      </label>

      <div>
        <span class="label">Inserează la cursor</span>
        <div class="flex flex-wrap gap-1.5">
          <button
            v-for="chord in quickChords()"
            :key="chord"
            type="button"
            class="chord h-9 min-w-11 rounded-[var(--radius-control)] border border-line-strong px-2.5 text-sm hover:bg-elevated"
            @click="insertChord(chord)"
          >
            {{ chord }}
          </button>
        </div>
        <div class="mt-2 flex gap-2">
          <input
            v-model="customChord"
            type="text"
            class="field max-w-44 font-mono text-sm"
            placeholder="Alt acord: F#m7"
            aria-label="Alt acord"
            @keydown.enter.prevent="insertCustom"
          >
          <button
            type="button"
            class="btn-secondary"
            :disabled="!customIsValid()"
            @click="insertCustom"
          >
            Inserează
          </button>
        </div>
      </div>

      <ul
        v-if="errors().length"
        role="alert"
        class="notice space-y-1 border-danger/40 bg-danger/8 text-danger"
      >
        <li
          v-for="message in errors()"
          :key="message"
        >
          {{ message }}
        </li>
      </ul>

      <div class="flex flex-wrap gap-2 border-t border-line pt-5">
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

    <section
      class="panel min-w-0 px-5 py-5 lg:sticky lg:top-8 lg:px-7 lg:py-6"
      aria-labelledby="preview-title"
    >
      <h2
        id="preview-title"
        class="text-[13px] text-muted"
      >
        Previzualizare
      </h2>
      <p
        v-if="title"
        class="mt-3 font-serif text-2xl leading-tight font-bold"
      >
        {{ title }}
      </p>
      <ChordSheet
        v-if="text.trim()"
        class="mt-4"
        :lines="preview()"
        size="sm"
      />
      <p
        v-else
        class="mt-3 text-sm text-muted"
      >
        Versurile apar aici, cu acordurile deasupra, pe măsură ce scrii.
      </p>
    </section>
  </div>

  <ConfirmDialog
    v-if="leaveTo"
    title="Renunți la cântare?"
    message="Titlul și versurile scrise aici nu sunt salvate și se pierd."
    confirm-label="Renunță la cântare"
    cancel-label="Continuă să scrii"
    @confirm="leave"
    @cancel="leaveTo = null"
  />
</template>
