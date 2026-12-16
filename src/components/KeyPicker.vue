<script setup>
import { computed } from 'vue'
import { isMinorKey, keyLabel, keysForMode, semitonesBetween, shiftKey } from '../lib/theory.js'
import AppIcon from './AppIcon.vue'

// Alegerea tonalității: meniu cu cele 12 tonalități ale modului + butoane ±1 semiton.
const props = defineProps({
  modelValue: { type: String, required: true }, // ex. 'D' sau 'Bm'
  originalKey: { type: String, default: '' }, // dacă e dat, afișăm distanța față de original
  label: { type: String, default: 'Tonalitate' },
})
const emit = defineEmits(['update:modelValue'])

const keys = computed(() => keysForMode(isMinorKey(props.modelValue)))
const offset = computed(() => (props.originalKey ? semitonesBetween(props.originalKey, props.modelValue) : 0))

function step(semitones) {
  emit('update:modelValue', shiftKey(props.modelValue, semitones))
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <button
      type="button"
      class="grid size-11 place-items-center rounded-full border border-line text-muted hover:text-ink"
      aria-label="Coboară un semiton"
      @click="step(-1)"
    >
      <AppIcon name="minus" />
    </button>
    <label class="flex items-center gap-2">
      <span class="sr-only">{{ label }}</span>
      <select
        :value="modelValue"
        class="h-11 rounded-full border border-line bg-surface px-4 font-mono font-semibold text-ink focus:border-accent focus:outline-none"
        @change="emit('update:modelValue', $event.target.value)"
      >
        <option
          v-for="key in keys"
          :key="key"
          :value="key"
        >
          {{ key }}
        </option>
      </select>
    </label>
    <button
      type="button"
      class="grid size-11 place-items-center rounded-full border border-line text-muted hover:text-ink"
      aria-label="Urcă un semiton"
      @click="step(1)"
    >
      <AppIcon name="plus" />
    </button>
    <span class="text-sm text-muted">
      {{ keyLabel(modelValue) }}<template v-if="originalKey && offset !== 0"> · {{ offset > 0 ? '+' : '' }}{{ offset }} semitonuri</template>
    </span>
  </div>
</template>
