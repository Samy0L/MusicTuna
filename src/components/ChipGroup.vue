<script setup>
// Grup de opțiuni din care se alege una. Folosit cu v-model (filtre, măsură, mărime text).
defineProps({
  options: { type: Array, required: true }, // [{ value, label }]
  modelValue: { type: [String, Number], required: true },
  label: { type: String, required: true }, // descriere pentru cititoarele de ecran
})
const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div
    role="group"
    :aria-label="label"
    class="flex flex-wrap gap-2"
  >
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      :aria-pressed="option.value === modelValue"
      class="h-10 rounded-full border px-4 text-sm font-medium transition-colors"
      :class="option.value === modelValue ? 'border-accent bg-accent/15 text-accent' : 'border-line text-muted hover:text-ink'"
      @click="emit('update:modelValue', option.value)"
    >
      {{ option.label }}
    </button>
  </div>
</template>
