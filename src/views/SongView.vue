<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import ChipGroup from '../components/ChipGroup.vue'
import ChordSheet from '../components/ChordSheet.vue'
import EmptyState from '../components/EmptyState.vue'
import KeyPicker from '../components/KeyPicker.vue'
import PageHeader from '../components/PageHeader.vue'
import { usePersistentRef } from '../composables/usePersistentRef.js'
import { useSongs } from '../composables/useSongs.js'
import { isMinorKey, keyLabel, parseChart, transposeLines } from '../lib/theory.js'

const props = defineProps({
  id: { type: String, required: true }, // vine din ruta /cantari/:id
})

const router = useRouter()
const { getSong, isFavorite, toggleFavorite, readingKey, setReadingKey, removeSong } = useSongs()

const song = computed(() => getSong(props.id))

// Tonalitatea de citire se salvează separat; textul original al cântării nu se schimbă.
const currentKey = computed({
  get() {
    const saved = readingKey(props.id)
    return saved && isMinorKey(saved) === isMinorKey(song.value.key) ? saved : song.value.key
  },
  set(key) {
    setReadingKey(props.id, key === song.value.key ? null : key)
  },
})

const lines = computed(() => transposeLines(parseChart(song.value.text), song.value.key, currentKey.value))

const showChords = usePersistentRef('showChords', true, (v) => typeof v === 'boolean')
const size = usePersistentRef('textSize', 'md', (v) => ['sm', 'md', 'lg'].includes(v))
const sizes = ref([
  { value: 'sm', label: 'Mic' },
  { value: 'md', label: 'Mediu' },
  { value: 'lg', label: 'Mare' },
])

function remove() {
  if (window.confirm(`Ștergi cântarea „${song.value.title}”? Acțiunea nu poate fi anulată.`)) {
    removeSong(props.id)
    router.push({ name: 'cantari' })
  }
}
</script>

<template>
  <template v-if="song">
    <PageHeader
      :title="song.title"
      :subtitle="`Original: ${song.key} (${keyLabel(song.key)}) · ${song.demo ? 'Demo' : 'Cântarea ta'}`"
      back-to="/cantari"
    >
      <template #actions>
        <button
          type="button"
          class="grid size-11 place-items-center rounded-full border border-line"
          :class="isFavorite(song.id) ? 'text-danger' : 'text-muted hover:text-ink'"
          :aria-pressed="isFavorite(song.id)"
          aria-label="Favorită"
          @click="toggleFavorite(song.id)"
        >
          <AppIcon
            name="heart"
            :filled="isFavorite(song.id)"
          />
        </button>
        <button
          v-if="!song.demo"
          type="button"
          class="grid size-11 place-items-center rounded-full border border-line text-muted hover:border-danger hover:text-danger"
          aria-label="Șterge cântarea"
          @click="remove"
        >
          <AppIcon name="trash" />
        </button>
      </template>
    </PageHeader>

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
      <aside class="card min-w-0 space-y-5 p-5 lg:sticky lg:top-10 lg:order-2">
        <div>
          <h2 class="mb-3 text-sm font-semibold text-muted">
            Transpunere
          </h2>
          <KeyPicker
            v-model="currentKey"
            :original-key="song.key"
            label="Tonalitatea de citire"
          />
          <button
            v-if="currentKey !== song.key"
            type="button"
            class="mt-3 inline-flex items-center gap-2 text-sm font-medium text-accent"
            @click="currentKey = song.key"
          >
            <AppIcon
              name="reset"
              :size="16"
            />
            Revino la {{ song.key }}
          </button>
        </div>
        <label class="flex items-center gap-3">
          <input
            v-model="showChords"
            type="checkbox"
            class="size-5 accent-accent"
          >
          <span>Arată acordurile</span>
        </label>
        <div>
          <h2 class="mb-3 text-sm font-semibold text-muted">
            Mărimea textului
          </h2>
          <ChipGroup
            v-model="size"
            :options="sizes"
            label="Mărimea textului"
          />
        </div>
      </aside>

      <article class="card min-w-0 overflow-x-auto p-5 lg:order-1 lg:p-8">
        <ChordSheet
          :lines="lines"
          :show-chords="showChords"
          :size="size"
        />
      </article>
    </div>
  </template>

  <EmptyState
    v-else
    title="Cântarea nu există"
    message="Poate a fost ștearsă sau linkul este greșit."
    action-label="Înapoi la cântări"
    @action="router.push({ name: 'cantari' })"
  />
</template>
