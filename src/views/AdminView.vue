<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import ApprovalCard from '../components/ApprovalCard.vue'
import EmptyState from '../components/EmptyState.vue'
import PageHeader from '../components/PageHeader.vue'
import { useAuth } from '../composables/useAuth.js'
import { useConfirm } from '../composables/useConfirm.js'
import { useSongs } from '../composables/useSongs.js'
import { songCountLabel } from '../lib/songs.js'

// Ecran doar pentru admin (meta.requiresAdmin în router): cântările trimise de utilizatori, în ordinea sosirii.
const router = useRouter()
const { currentUser, logout } = useAuth()
const { confirm } = useConfirm()
const { pendingSongs, approveSong, rejectSong } = useSongs()

const queue = computed(() => [...pendingSongs.value].reverse())
const subtitle = computed(() => {
  const count = pendingSongs.value.length
  if (count === 0) return 'Nicio cântare nu așteaptă aprobarea.'
  const label = songCountLabel(count)
  // „o cântare așteaptă”, „3 cântări așteaptă”: verbul are aceeași formă la singular și la plural.
  return `${label.charAt(0).toUpperCase()}${label.slice(1)} așteaptă aprobarea.`
})

function openSong(id) {
  router.push({ name: 'cantare', params: { id } })
}

async function reject(id) {
  const song = pendingSongs.value.find((s) => s.id === id)
  const ok = await confirm({
    title: `Respingi „${song.title}”?`,
    message: 'Autorul o va vedea marcată „Respinsă”. O poți aproba mai târziu din pagina cântării.',
    confirmLabel: 'Respinge',
  })
  if (ok) rejectSong(id)
}

// Întâi plecăm de pe ecran, apoi ștergem sesiunea: ecranul de admin nu se mai redesenează fără utilizator.
async function signOut() {
  await router.push({ name: 'cantari' })
  logout()
}
</script>

<template>
  <PageHeader
    title="Aprobări"
    :subtitle="subtitle"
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
    Conectat ca <span class="text-ink">{{ currentUser?.email }}</span>. Cântările adăugate de tine se publică direct.
    <RouterLink
      to="/cantari/nou"
      class="font-medium text-accent hover:text-accent-strong"
    >
      Adaugă o cântare
    </RouterLink>
  </p>

  <ul
    v-if="queue.length"
    class="border-t border-line"
  >
    <li
      v-for="song in queue"
      :key="song.id"
      class="min-w-0"
    >
      <ApprovalCard
        :song="song"
        @open="openSong"
        @approve="approveSong"
        @reject="reject"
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
</template>
