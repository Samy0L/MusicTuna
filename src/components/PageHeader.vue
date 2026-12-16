<script setup>
import AppIcon from './AppIcon.vue'

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  // Dacă e setat, apare o săgeată „înapoi” către această rută.
  backTo: { type: String, default: '' },
})
</script>

<template>
  <header class="mb-6 flex flex-wrap items-center gap-4 lg:mb-8">
    <RouterLink
      v-if="backTo"
      :to="backTo"
      class="grid size-11 place-items-center rounded-full border border-line text-muted hover:text-ink"
      aria-label="Înapoi"
    >
      <AppIcon name="back" />
    </RouterLink>
    <div class="min-w-0 flex-1">
      <h1 class="truncate text-2xl font-bold tracking-tight lg:text-3xl">
        {{ title }}
      </h1>
      <p
        v-if="subtitle"
        class="mt-1 text-sm text-muted lg:text-base"
      >
        {{ subtitle }}
      </p>
    </div>
    <div
      v-if="$slots.actions"
      class="flex items-center gap-2"
    >
      <slot name="actions" />
    </div>
  </header>
</template>
