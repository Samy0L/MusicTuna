<script setup>
// Control segmentat: un grup de opțiuni din care se alege una. Folosit cu v-model
// (filtre, măsură, mărimea textului, intrare/cont nou).
defineProps({
  options: { type: Array, required: true }, // [{ value, label }]
  modelValue: { type: [String, Number], required: true },
  label: { type: String, required: true }, // descriere pentru cititoarele de ecran
  // Opțiunile ocupă toată lățimea, în părți egale (ex. „Intră în cont” / „Cont nou”).
  stretch: { type: Boolean, default: false },
})
const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div
    role="group"
    :aria-label="label"
    class="flex-wrap gap-0.5 rounded-[var(--radius-control)] border border-line-strong p-[3px]"
    :class="stretch ? 'flex w-full' : 'inline-flex max-w-full'"
  >
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      :aria-pressed="option.value === modelValue"
      class="h-9 rounded-[4px] px-3 text-sm whitespace-nowrap transition-colors"
      :class="[
        stretch ? 'flex-1' : '',
        option.value === modelValue ? 'bg-elevated font-semibold text-ink' : 'text-muted hover:text-ink',
      ]"
      @click="emit('update:modelValue', option.value)"
    >
      {{ option.label }}
    </button>
  </div>
</template>
