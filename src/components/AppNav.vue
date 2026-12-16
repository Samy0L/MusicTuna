<script setup>
import { useRoute } from 'vue-router'
import AppIcon from './AppIcon.vue'

// items: [{ to: '/acordor', label: 'Acordor', icon: 'gauge' }]
defineProps({
  items: { type: Array, required: true },
})

const route = useRoute()
// BASE_URL e '/' local și '/MusicTuna/' pe GitHub Pages.
const logo = `${import.meta.env.BASE_URL}favicon.svg`
// Un link e activ și pe subpagini: /cantari e activ pe /cantari/demo-lumina.
const isActive = (to) => route.path === to || route.path.startsWith(`${to}/`)
</script>

<template>
  <nav
    aria-label="Navigare principală"
    class="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:shrink-0 lg:border-t-0 lg:border-r lg:bg-surface"
  >
    <RouterLink
      to="/acordor"
      class="hidden items-center gap-3 px-6 pt-8 pb-10 lg:flex"
    >
      <img
        :src="logo"
        alt=""
        class="size-9"
      >
      <span class="text-xl font-bold tracking-tight">Music<span class="text-accent">Tuna</span></span>
    </RouterLink>
    <ul class="mx-auto flex max-w-md justify-around px-2 pb-[env(safe-area-inset-bottom)] lg:mx-0 lg:max-w-none lg:flex-col lg:gap-1 lg:px-3">
      <li
        v-for="item in items"
        :key="item.to"
        class="flex-1 lg:flex-none"
      >
        <RouterLink
          :to="item.to"
          :aria-current="isActive(item.to) ? 'page' : undefined"
          class="flex flex-col items-center gap-1 rounded-2xl px-3 py-2.5 text-xs font-medium transition-colors lg:flex-row lg:gap-3 lg:px-4 lg:py-3 lg:text-base"
          :class="isActive(item.to) ? 'text-accent lg:bg-accent/15' : 'text-muted hover:text-ink lg:hover:bg-elevated'"
        >
          <AppIcon :name="item.icon" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </li>
    </ul>
  </nav>
</template>
