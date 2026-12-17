<script setup>
import AppNav from './components/AppNav.vue'
import { useAuth } from './composables/useAuth.js'
import { useSongs } from './composables/useSongs.js'

const { isAdmin } = useAuth()
const { pendingSongs } = useSongs()

// A patra intrare depinde de rol: „Cont” pentru vizitator și utilizator, „Aprobări” pentru admin
// (cu numărul de cântări care așteaptă). Pe mobil rămân 4 butoane.
function navItems() {
  const items = [
    { to: '/acordor', label: 'Acordor', icon: 'gauge' },
    { to: '/cantari', label: 'Cântări', icon: 'music' },
    { to: '/instrumente', label: 'Instrumente', icon: 'grid' },
  ]
  if (isAdmin()) items.push({ to: '/admin', label: 'Aprobări', icon: 'shield', badge: pendingSongs().length })
  else items.push({ to: '/autentificare', label: 'Cont', icon: 'user' })
  return items
}
</script>

<template>
  <div class="min-h-dvh md:flex">
    <a
      href="#continut"
      class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-40 focus:rounded-[var(--radius-control)] focus:bg-accent focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-bg"
    >Sari la conținut</a>
    <AppNav :items="navItems()" />
    <main
      id="continut"
      class="min-w-0 flex-1 px-4 pt-5 pb-24 sm:px-6 md:pt-6 md:pb-10 lg:px-10 lg:pt-8"
    >
      <div class="mx-auto max-w-[1080px]">
        <RouterView />
      </div>
    </main>
  </div>
</template>
