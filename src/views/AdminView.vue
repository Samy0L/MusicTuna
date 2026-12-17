<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import ApprovalCard from '../components/ApprovalCard.vue'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import EmptyState from '../components/EmptyState.vue'
import PageHeader from '../components/PageHeader.vue'
import { useAuth } from '../composables/useAuth.js'
import { useSongs } from '../composables/useSongs.js'
import { songCountLabel } from '../lib/songs.js'

// Ecran doar pentru admin (meta.requiresAdmin în router): cântările trimise de utilizatori, în ordinea sosirii.
const router = useRouter()
const { currentUser, logout } = useAuth()
const { pendingSongs, approveSong, rejectSong } = useSongs()

// Cântările în așteptare, cele mai vechi primele.
function queue() {
  return [...pendingSongs()].reverse()
}

function subtitle() {
  const count = pendingSongs().length
  if (count === 0) return 'Nicio cântare nu așteaptă aprobarea.'
  const label = songCountLabel(count)
  // „o cântare așteaptă”, „3 cântări așteaptă”: verbul are aceeași formă la singular și la plural.
  return `${label.charAt(0).toUpperCase()}${label.slice(1)} așteaptă aprobarea.`
}

function openSong(id) {
  router.push({ name: 'cantare', params: { id } })
}

// Cântarea pentru care e deschis dialogul „Respingi?” (null = dialog închis).
const rejecting = ref(null)

function askReject(id) {
  rejecting.value = pendingSongs().find((s) => s.id === id)
}

function confirmReject() {
  rejectSong(rejecting.value.id)
  rejecting.value = null
}

function signOut() {
  logout()
  router.push({ name: 'cantari' })
}
</script>

<template>
  <PageHeader
    title="Aprobări"
    :subtitle="subtitle()"
  >
    <template #actions>
      <button
        type="button"
        class="btn-secondary max-sm:w-11 max-sm:px-0"
        @click="signOut"
      >
        <AppIcon
          name="logout"
          :size="16"
        />
        <span class="hidden sm:inline">Deconectare</span>
        <span class="sr-only sm:hidden">Deconectare</span>
      </button>
    </template>
  </PageHeader>

  <p class="mb-5 text-sm text-muted">
    Conectat ca <span class="text-ink">{{ currentUser()?.email }}</span>. Cântările adăugate de tine se publică direct.
    <RouterLink
      to="/cantari/nou"
      class="font-medium text-accent hover:text-accent-strong"
    >
      Adaugă o cântare
    </RouterLink>
  </p>

  <ul
    v-if="queue().length"
    class="border-t border-line"
  >
    <li
      v-for="song in queue()"
      :key="song.id"
      class="min-w-0"
    >
      <ApprovalCard
        :song="song"
        @open="openSong"
        @approve="approveSong"
        @reject="askReject"
      />
    </li>
  </ul>
  <EmptyState
    v-else
    class="border-t border-line"
    title="Totul e aprobat"
    message="Cântările adăugate de utilizatori apar aici până le aprobi sau le respingi."
    action-label="Vezi cântările"
    @action="router.push({ name: 'cantari' })"
  />

  <ConfirmDialog
    v-if="rejecting"
    :title="`Respingi „${rejecting.title}”?`"
    message="Autorul o va vedea marcată „Respinsă”. O poți aproba mai târziu din pagina cântării."
    confirm-label="Respinge"
    @confirm="confirmReject"
    @cancel="rejecting = null"
  />
</template>
