<script setup>
// Starea goală: ce s-a întâmplat și, dacă există, singura acțiune care rezolvă situația.
defineProps({
  title: { type: String, required: true },
  message: { type: String, default: '' },
  actionLabel: { type: String, default: '' }, // dacă lipsește, nu apare butonul
})
const emit = defineEmits(['action'])
</script>

<template>
  <div class="flex flex-col items-center px-6 py-14 text-center">
    <p class="text-base font-semibold">
      {{ title }}
    </p>
    <p
      v-if="message"
      class="mt-1 max-w-sm text-sm text-muted"
    >
      {{ message }}
    </p>
    <button
      v-if="actionLabel"
      type="button"
      class="btn-secondary mt-5"
      @click="emit('action')"
    >
      {{ actionLabel }}
    </button>
  </div>
</template>
