<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import ChipGroup from '../components/ChipGroup.vue'
import ChordSheet from '../components/ChordSheet.vue'
import EmptyState from '../components/EmptyState.vue'
import KeyPicker from '../components/KeyPicker.vue'
import PageHeader from '../components/PageHeader.vue'
import { useConfirm } from '../composables/useConfirm.js'
import { usePersistentRef } from '../composables/usePersistentRef.js'
import { useSongs } from '../composables/useSongs.js'
import { isMinorKey, keyLabel, parseChart, transposeLines } from '../lib/theory.js'

const props = defineProps({
  id: { type: String, required: true }, // vine din ruta /cantari/:id
})

const router = useRouter()
const { confirm } = useConfirm()
const { getSong, isFavorite, toggleFavorite, readingKey, setReadingKey, removeSong } = useSongs()

const song = computed(() => getSong(props.id))

// Subtitlul: tonalitatea originală și de unde vine cântarea, în două propoziții.
const subtitle = computed(() => {
  const origin = song.value.demo ? 'Cântare demo' : 'Cântarea ta'
  return `Original: ${song.value.key} (${keyLabel(song.value.key)}). ${origin}.`
})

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

async function remove() {
  const title = song.value.title
  const ok = await confirm({
    title: `Ștergi „${title}”?`,
    message: 'Cântarea dispare din acest browser. Acțiunea nu poate fi anulată.',
    confirmLabel: 'Șterge',
  })
  if (!ok) return
  removeSong(props.id)
  router.push({ name: 'cantari' })
}
</script>

<template>
  <template v-if="song">
    <PageHeader
      :title="song.title"
      :subtitle="subtitle"
      back-to="/cantari"
      display
    >
      <template #actions>
        <button
          type="button"
          class="btn-icon"
          :class="isFavorite(song.id) ? 'text-danger hover:text-danger' : ''"
          :aria-pressed="isFavorite(song.id)"
          aria-label="Favorită"
          :data-tip="isFavorite(song.id) ? 'Scoate de la favorite' : 'Adaugă la favorite'"
          @click="toggleFavorite(song.id)"
        >
          <AppIcon
            name="heart"
            :size="20"
            :filled="isFavorite(song.id)"
          />
        </button>
        <button
          v-if="!song.demo"
          type="button"
          class="btn-icon hover:text-danger"
          aria-label="Șterge cântarea"
          data-tip="Șterge"
          @click="remove"
        >
          <AppIcon
            name="trash"
            :size="20"
          />
        </button>
      </template>
    </PageHeader>

    <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-10">
      <!-- Setările de citire: deasupra versurilor pe telefon, într-o coloană fixă în dreapta pe desktop. -->
      <aside
        class="mb-6 flex min-w-0 flex-col gap-3 border-y border-line py-3 lg:sticky lg:top-8 lg:order-2 lg:mb-0 lg:gap-5 lg:self-start lg:border-y-0 lg:border-l lg:py-1 lg:pl-6"
        aria-label="Setări de citire"
      >
        <div>
          <span class="label max-lg:sr-only">Tonalitate de citire</span>
          <KeyPicker
            v-model="currentKey"
            :original-key="song.key"
            label="Tonalitatea de citire"
          />
          <button
            v-if="currentKey !== song.key"
            type="button"
            class="mt-2 inline-flex h-8 items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-strong"
            @click="currentKey = song.key"
          >
            <AppIcon
              name="reset"
              :size="14"
            />
            Revino la {{ song.key }}
          </button>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-3 lg:flex-col lg:items-stretch lg:gap-5">
          <div>
            <span class="label max-lg:sr-only">Mărimea textului</span>
            <ChipGroup
              v-model="size"
              :options="sizes"
              label="Mărimea textului"
            />
          </div>
          <label class="flex h-11 items-center gap-3">
            <input
              v-model="showChords"
              type="checkbox"
              class="switch"
            >
            <span class="text-sm">Acorduri</span>
          </label>
        </div>
      </aside>

      <article class="min-w-0 overflow-x-auto pb-8 lg:order-1">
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
