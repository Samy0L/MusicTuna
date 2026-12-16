<script setup>
import AppIcon from './AppIcon.vue'

// Componentă compatibilă cu v-model: primește `modelValue`, emite `update:modelValue`.
defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: 'Caută…' },
  label: { type: String, default: 'Caută' },
})
const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <label class="relative block">
    <span class="sr-only">{{ label }}</span>
    <AppIcon
      name="search"
      :size="20"
      class="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
    />
    <input
      type="search"
      :value="modelValue"
      :placeholder="placeholder"
      class="h-12 w-full rounded-full border border-line bg-surface pr-12 pl-12 text-ink placeholder:text-muted focus:border-accent focus:outline-none"
      @input="emit('update:modelValue', $event.target.value)"
    >
    <button
      v-if="modelValue"
      type="button"
      class="absolute top-1/2 right-2 grid size-9 -translate-y-1/2 place-items-center rounded-full text-muted hover:text-ink"
      aria-label="Șterge căutarea"
      @click="emit('update:modelValue', '')"
    >
      <AppIcon
        name="close"
        :size="18"
      />
    </button>
  </label>
</template>
