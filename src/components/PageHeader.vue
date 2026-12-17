<script setup>
import AppIcon from './AppIcon.vue'

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  // Dacă e setat, apare o săgeată „înapoi” către această rută.
  backTo: { type: String, default: '' },
  // Titlul e conținut muzical (numele unei cântări): se scrie în Edwin, puțin mai mare.
  display: { type: Boolean, default: false },
  // Acțiunile ocupă un rând întreg pe telefon (ex. setările acordorului), în loc să stea lângă titlu.
  wideActions: { type: Boolean, default: false },
})
</script>

<template>
  <header class="mb-5 flex flex-wrap items-center gap-x-3 gap-y-4 lg:mb-6">
    <RouterLink
      v-if="backTo"
      :to="backTo"
      class="btn-icon -ml-2.5"
      aria-label="Înapoi"
      data-tip="Înapoi"
    >
      <AppIcon name="back" />
    </RouterLink>
    <div class="min-w-0 flex-1 basis-44">
      <h1
        class="leading-tight text-balance break-words"
        :class="display ? 'font-serif text-[1.75rem] font-bold lg:text-[2.125rem]' : 'text-2xl font-semibold tracking-[-0.01em]'"
      >
        {{ title }}
      </h1>
      <p
        v-if="subtitle"
        class="mt-1 text-sm text-muted"
      >
        {{ subtitle }}
      </p>
    </div>
    <div
      v-if="$slots.actions"
      class="flex items-center gap-2"
      :class="wideActions ? 'w-full sm:w-auto' : ''"
    >
      <slot name="actions" />
    </div>
  </header>
</template>
