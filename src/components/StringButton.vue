<script setup>
// Butonul unei coarde de chitară. `selected` = aleasă manual, `detected` = coarda auzită acum.
defineProps({
  note: { type: String, required: true }, // 'E'
  octave: { type: Number, required: true }, // 2
  number: { type: Number, required: true }, // 6 = coarda cea mai groasă
  selected: { type: Boolean, default: false },
  detected: { type: Boolean, default: false },
})
const emit = defineEmits(['select'])
</script>

<template>
  <button
    type="button"
    :aria-pressed="selected"
    :aria-label="`Coarda ${number}: ${note}${octave}`"
    class="mx-auto flex aspect-square w-full max-w-16 flex-col items-center justify-center rounded-full border-2 font-semibold transition-colors"
    :class="
      selected
        ? 'border-accent bg-accent text-bg'
        : detected
          ? 'border-accent bg-accent/15 text-accent'
          : 'border-line bg-surface text-ink hover:border-accent/60'
    "
    @click="emit('select', number)"
  >
    <span class="text-lg leading-none">{{ note }}</span>
    <span
      class="text-[11px] leading-none"
      :class="selected ? 'text-bg/70' : 'text-muted'"
    >{{ octave }}</span>
  </button>
</template>
