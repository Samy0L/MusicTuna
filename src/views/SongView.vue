<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import ChipGroup from '../components/ChipGroup.vue'
import ChordSheet from '../components/ChordSheet.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import EmptyState from '../components/EmptyState.vue'
import KeyPicker from '../components/KeyPicker.vue'
import PageHeader from '../components/PageHeader.vue'
import { useAuth } from '../composables/useAuth.js'
import { usePersistentRef } from '../composables/usePersistentRef.js'
import { useSongs } from '../composables/useSongs.js'
import { canDeleteSong, songOrigin, songStatus } from '../lib/songs.js'
import { isMinorKey, keyLabel, parseChart, transposeLines } from '../lib/theory.js'

const props = defineProps({
  id: { type: String, required: true }, // vine din ruta /cantari/:id
})

const router = useRouter()
const { currentUser, isAdmin } = useAuth()
const { getSong, isFavorite, toggleFavorite, readingKey, setReadingKey, removeSong, approveSong, rejectSong } =
  useSongs()

// getSong întoarce null și pentru o cântare pe care utilizatorul curent nu are voie s-o vadă.
const song = computed(() => getSong(props.id))
const status = computed(() => (song.value ? songStatus(song.value) : null))
const canDelete = computed(() => Boolean(song.value) && canDeleteSong(song.value, currentUser.value))

// Subtitlul: tonalitatea originală și de unde vine cântarea, în două propoziții.
const subtitle = computed(() => {
  const origin = song.value.demo ? 'Cântare demo' : songOrigin(song.value, currentUser.value)
  return `Original: ${song.value.key} (${keyLabel(song.value.key)}). ${origin}.`
})

// Mesajul de sub o cântare nepublicată: adminul primește ce are de făcut, autorul ce urmează.
const statusMessage = computed(() => {
  if (isAdmin.value) {
    const author = song.value.authorName ? `Trimisă de ${song.value.authorName}. ` : ''
    return author + (status.value === 'pending' ? 'Aprob-o ca să apară pentru toți.' : 'Poți s-o aprobi totuși sau s-o ștergi.')
  }
  return status.value === 'pending'
    ? 'Ceilalți o vor vedea după ce adminul o aprobă.'
    : 'Adminul n-a aprobat-o. Doar tu o mai vezi; o poți șterge.'
})

// Tonalitatea de citire se salvează separat; textul original al cântării nu se schimbă.
// O tonalitate salvată din celălalt mod (minor pentru o cântare în major) nu se folosește.
const currentKey = computed(() => {
  const saved = readingKey(props.id)
  if (saved && isMinorKey(saved) === isMinorKey(song.value.key)) return saved
  return song.value.key
})

function changeKey(key) {
  setReadingKey(props.id, key === song.value.key ? null : key)
}

const lines = computed(() => transposeLines(parseChart(song.value.text), song.value.key, currentKey.value))

const showChords = usePersistentRef('showChords', true)
const size = usePersistentRef('textSize', 'md')
const sizes = ref([
  { value: 'sm', label: 'Mic' },
  { value: 'md', label: 'Mediu' },
  { value: 'lg', label: 'Mare' },
])

// Dialogurile de confirmare, afișate cu v-if.
const askDelete = ref(false)
const askReject = ref(false)

function remove() {
  askDelete.value = false
  removeSong(props.id)
  router.push({ name: 'cantari' })
}

function reject() {
  askReject.value = false
  rejectSong(props.id)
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
          v-if="canDelete"
          type="button"
          class="btn-icon hover:text-danger"
          aria-label="Șterge cântarea"
          data-tip="Șterge"
          @click="askDelete = true"
        >
          <AppIcon
            name="trash"
            :size="20"
          />
        </button>
      </template>
    </PageHeader>

    <!-- Statusul apare doar pentru cântările nepublicate, pe care le văd autorul și adminul. -->
    <div
      v-if="status !== 'approved'"
      role="status"
      class="notice mb-6 flex flex-col gap-3 sm:flex-row sm:items-center"
      :class="status === 'pending' ? 'border-warn/40 bg-warn/8' : 'border-danger/40 bg-danger/8'"
    >
      <p
        class="min-w-0 flex-1"
        :class="status === 'pending' ? 'text-warn' : 'text-danger'"
      >
        <strong class="font-semibold">{{ status === 'pending' ? 'În așteptare.' : 'Respinsă.' }}</strong> {{ statusMessage }}
      </p>
      <div
        v-if="isAdmin"
        class="flex gap-2"
      >
        <button
          v-if="status === 'pending'"
          type="button"
          class="btn-secondary flex-1 hover:border-danger hover:text-danger sm:flex-none"
          @click="askReject = true"
        >
          Respinge
        </button>
        <button
          type="button"
          class="btn-primary flex-1 sm:flex-none"
          @click="approveSong(song.id)"
        >
          <AppIcon
            name="check"
            :size="16"
          />
          Aprobă
        </button>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-10">
      <!-- Setările de citire: deasupra versurilor pe telefon, într-o coloană fixă în dreapta pe desktop. -->
      <aside
        class="mb-6 flex min-w-0 flex-col gap-3 border-y border-line py-3 lg:sticky lg:top-8 lg:order-2 lg:mb-0 lg:gap-5 lg:self-start lg:border-y-0 lg:border-l lg:py-1 lg:pl-6"
        aria-label="Setări de citire"
      >
        <div>
          <span class="label max-lg:sr-only">Tonalitate de citire</span>
          <KeyPicker
            :model-value="currentKey"
            :original-key="song.key"
            label="Tonalitatea de citire"
            @update:model-value="changeKey"
          />
          <button
            v-if="currentKey !== song.key"
            type="button"
            class="mt-2 inline-flex h-8 items-center gap-1.5 text-sm font-medium text-accent hover:text-accent-strong"
            @click="changeKey(song.key)"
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

    <ConfirmDialog
      v-if="askDelete"
      :title="`Ștergi „${song.title}”?`"
      message="Cântarea dispare din acest browser. Acțiunea nu poate fi anulată."
      confirm-label="Șterge"
      @confirm="remove"
      @cancel="askDelete = false"
    />
    <ConfirmDialog
      v-if="askReject"
      :title="`Respingi „${song.title}”?`"
      message="Autorul o va vedea marcată „Respinsă”. O poți aproba mai târziu."
      confirm-label="Respinge"
      @confirm="reject"
      @cancel="askReject = false"
    />
  </template>

  <EmptyState
    v-else
    title="Cântarea nu există"
    message="Poate a fost ștearsă, nu e aprobată încă sau linkul este greșit."
    action-label="Înapoi la cântări"
    @action="router.push({ name: 'cantari' })"
  />
</template>
