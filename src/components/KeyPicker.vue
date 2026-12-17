<script setup>
import { isMinorKey, keyLabel, keysForMode, semitonesBetween, shiftKey } from '../lib/theory.js'
import AppIcon from './AppIcon.vue'

// Alegerea tonalității: −1 semiton, meniul cu cele 12 tonalități ale modului, +1 semiton.
const props = defineProps({
  modelValue: { type: String, required: true }, // ex. 'D' sau 'Bm'
  originalKey: { type: String, default: '' }, // dacă e dat, afișăm distanța față de original
  label: { type: String, default: 'Tonalitate' },
})
const emit = defineEmits(['update:modelValue'])

function keys() {
  return keysForMode(isMinorKey(props.modelValue))
}

// Câte semitonuri sunt de la tonalitatea originală la cea aleasă (0 fără original).
function offset() {
  if (!props.originalKey) return 0
  return semitonesBetween(props.originalKey, props.modelValue)
}

function step(semitones) {
  emit('update:modelValue', shiftKey(props.modelValue, semitones))
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
    <div class="flex h-11 items-center rounded-[var(--radius-control)] border border-line-strong">
      <button
        type="button"
        class="grid h-full w-10 place-items-center text-muted hover:text-ink"
        aria-label="Coboară un semiton"
        @click="step(-1)"
      >
        <AppIcon
          name="minus"
          :size="16"
        />
      </button>
      <label class="h-full border-x border-line">
        <span class="sr-only">{{ label }}</span>
        <select
          :value="modelValue"
          class="h-full w-16 appearance-none bg-transparent text-center text-[15px] font-bold text-accent focus:outline-none"
          @change="emit('update:modelValue', $event.target.value)"
        >
          <option
            v-for="key in keys()"
            :key="key"
            :value="key"
          >
            {{ key }}
          </option>
        </select>
      </label>
      <button
        type="button"
        class="grid h-full w-10 place-items-center text-muted hover:text-ink"
        aria-label="Urcă un semiton"
        @click="step(1)"
      >
        <AppIcon
          name="plus"
          :size="16"
        />
      </button>
    </div>
    <span class="text-sm text-muted">
      {{ keyLabel(modelValue) }}<template v-if="originalKey && offset() !== 0"> ({{ offset() > 0 ? '+' : '' }}{{ offset() }} semitonuri)</template>
    </span>
  </div>
</template>
