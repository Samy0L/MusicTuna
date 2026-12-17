<script setup>
import { computed } from 'vue'
import AppNav from './components/AppNav.vue'
import ConfirmDialog from './components/ConfirmDialog.vue'
import { useAuth } from './composables/useAuth.js'
import { useConfirm } from './composables/useConfirm.js'
import { useSongs } from './composables/useSongs.js'

const { isAdmin } = useAuth()
const { pendingSongs } = useSongs()
const { request, answer } = useConfirm()

// A patra intrare depinde de rol: „Cont” pentru vizitator și utilizator, „Aprobări” pentru admin
// (cu numărul de cântări care așteaptă). Pe mobil rămân 4 butoane.
const navItems = computed(() => [
  { to: '/acordor', label: 'Acordor', icon: 'gauge' },
  { to: '/cantari', label: 'Cântări', icon: 'music' },
  { to: '/instrumente', label: 'Instrumente', icon: 'grid' },
  isAdmin.value
    ? { to: '/admin', label: 'Aprobări', icon: 'shield', badge: pendingSongs.value.length }
    : { to: '/autentificare', label: 'Cont', icon: 'user' },
])
</script>

<template>
  <div class="min-h-dvh md:flex">
    <a
      href="#continut"
      class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-40 focus:rounded-[var(--radius-control)] focus:bg-accent focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-bg"
    >Sari la conținut</a>
    <AppNav :items="navItems" />
    <main
      id="continut"
      class="min-w-0 flex-1 px-4 pt-5 pb-24 sm:px-6 md:pt-6 md:pb-10 lg:px-10 lg:pt-8"
    >
      <div class="mx-auto max-w-[1080px]">
        <RouterView />
      </div>
    </main>
    <ConfirmDialog
      :open="Boolean(request)"
      :title="request?.title ?? ''"
      :message="request?.message ?? ''"
      :confirm-label="request?.confirmLabel"
      :cancel-label="request?.cancelLabel"
      :tone="request?.tone"
      @confirm="answer(true)"
      @cancel="answer(false)"
    />
  </div>
</template>
