<script setup>
import { useRoute } from 'vue-router'
import AppIcon from './AppIcon.vue'

// items: [{ to: '/acordor', label: 'Acordor', icon: 'gauge', badge: 0 }]
// `badge` (opțional): un număr afișat lângă iconiță, de ex. câte cântări așteaptă aprobarea.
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
  <!-- O singură navigare, în trei forme: bară jos pe telefon, șină de iconițe pe tabletă (md), bară laterală pe desktop (lg). -->
  <nav
    aria-label="Navigare principală"
    class="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:sticky md:top-0 md:flex md:h-dvh md:w-[76px] md:shrink-0 md:flex-col md:border-t-0 md:border-r md:bg-bg md:pb-0 lg:w-56"
  >
    <RouterLink
      to="/acordor"
      class="hidden h-16 items-center gap-2.5 md:flex md:justify-center lg:justify-start lg:px-5"
      aria-label="MusicTuna"
    >
      <img
        :src="logo"
        alt=""
        class="size-7"
      >
      <span class="hidden font-serif text-xl font-bold lg:inline">MusicTuna</span>
    </RouterLink>
    <ul class="grid grid-cols-4 md:flex md:flex-col md:gap-1 md:px-2 md:pt-3 lg:px-3">
      <li
        v-for="item in items"
        :key="item.to"
      >
        <RouterLink
          :to="item.to"
          :aria-current="isActive(item.to) ? 'page' : undefined"
          class="relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors md:rounded-[var(--radius-control)] lg:h-10 lg:flex-row lg:justify-start lg:gap-3 lg:px-3 lg:text-sm"
          :class="isActive(item.to) ? 'text-ink md:bg-elevated' : 'text-muted hover:text-ink md:hover:bg-elevated/60'"
        >
          <!-- Pe telefon, fila activă are o linie aurie deasupra; pe ecrane mari, fundalul o marchează. -->
          <span
            v-if="isActive(item.to)"
            class="absolute inset-x-6 top-0 h-0.5 bg-accent md:hidden"
            aria-hidden="true"
          />
          <span
            class="relative"
            :class="isActive(item.to) ? 'text-accent' : ''"
          >
            <AppIcon
              :name="item.icon"
              :size="20"
            />
            <span
              v-if="item.badge"
              class="absolute -top-1.5 -right-2.5 grid h-4 min-w-4 place-items-center rounded-full bg-warn px-1 text-[10px] leading-none font-bold text-bg tabular-nums lg:hidden"
            >{{ item.badge }}<span class="sr-only"> în așteptare</span></span>
          </span>
          <span>{{ item.label }}</span>
          <!-- Pe desktop, numărul stă la capătul rândului, ca să nu acopere iconița. -->
          <span
            v-if="item.badge"
            class="ml-auto hidden h-5 min-w-5 place-items-center rounded-[4px] bg-warn/15 px-1.5 text-xs font-semibold text-warn tabular-nums lg:grid"
          >{{ item.badge }}<span class="sr-only"> în așteptare</span></span>
        </RouterLink>
      </li>
    </ul>
  </nav>
</template>
