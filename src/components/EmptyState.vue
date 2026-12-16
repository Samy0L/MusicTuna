<script setup>
defineProps({
  title: { type: String, required: true },
  message: { type: String, default: '' },
  actionLabel: { type: String, default: '' }, // dacă lipsește, nu apare butonul
})
const emit = defineEmits(['action'])
</script>

<template>
  <div class="rounded-2xl border border-dashed border-line px-6 py-12 text-center">
    <p class="text-lg font-semibold">
      {{ title }}
    </p>
    <p
      v-if="message"
      class="mx-auto mt-2 max-w-sm text-sm text-muted"
    >
      {{ message }}
    </p>
    <button
      v-if="actionLabel"
      type="button"
      class="mt-6 h-11 rounded-full border border-accent px-5 text-sm font-semibold text-accent hover:bg-accent/15"
      @click="emit('action')"
    >
      {{ actionLabel }}
    </button>
  </div>
</template>
