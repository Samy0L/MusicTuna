<script setup>
import AppNav from './components/AppNav.vue'

const navItems = [
  { to: '/acordor', label: 'Acordor', icon: 'gauge' },
  { to: '/cantari', label: 'Cântări', icon: 'music' },
  { to: '/instrumente', label: 'Instrumente', icon: 'grid' },
]
</script>

<template>
  <div class="min-h-dvh lg:flex">
    <a
      href="#continut"
      class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-30 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-bg"
    >Sari la conținut</a>
    <AppNav :items="navItems" />
    <main
      id="continut"
      class="min-w-0 flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:pt-10 lg:pb-12"
    >
      <div class="mx-auto max-w-6xl">
        <RouterView />
      </div>
    </main>
  </div>
</template>
