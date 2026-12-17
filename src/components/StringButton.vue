<script setup>
// Butonul unei coarde de chitară. `selected` = aleasă manual, `detected` = coarda auzită acum (în modul Auto).
defineProps({
  note: { type: String, required: true }, // 'E'
  octave: { type: Number, required: true }, // 2
  number: { type: Number, required: true }, // 6 = coarda cea mai groasă
  selected: { type: Boolean, default: false },
  detected: { type: Boolean, default: false },
})
const emit = defineEmits(['select'])

// Linia de jos are grosimea coardei: 6 (Mi gros) cea mai groasă, 1 cea mai subțire.
const GAUGE = { 6: '3.5px', 5: '3px', 4: '2.5px', 3: '2px', 2: '1.5px', 1: '1px' }
</script>

<template>
  <button
    type="button"
    :aria-pressed="selected"
    :aria-label="`Coarda ${number}: ${note}${octave}`"
    class="flex h-16 w-full min-w-0 flex-col items-center justify-between rounded-[var(--radius-control)] border px-1 pt-1.5 pb-2 transition-colors"
    :class="
      selected
        ? 'border-accent bg-accent text-bg'
        : detected
          ? 'border-accent bg-accent/10 text-accent'
          : 'border-line-strong text-ink hover:bg-elevated'
    "
    @click="emit('select', number)"
  >
    <span
      class="text-[11px] leading-none tabular-nums"
      :class="selected ? 'text-bg/70' : 'text-muted'"
    >{{ number }}</span>
    <span class="text-lg leading-none font-semibold">{{ note }}<span
      class="text-[11px] font-normal"
      :class="selected ? 'text-bg/70' : 'text-muted'"
    >{{ octave }}</span></span>
    <span
      class="w-3/5 rounded-full"
      :class="selected ? 'bg-bg/60' : detected ? 'bg-accent' : 'bg-muted'"
      :style="{ height: GAUGE[number] }"
      aria-hidden="true"
    />
  </button>
</template>
