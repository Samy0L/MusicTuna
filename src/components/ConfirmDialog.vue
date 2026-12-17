<script setup>
import { onMounted, ref } from 'vue'

// Dialog modal de confirmare. Părintele îl afișează cu v-if și îl ascunde la confirm sau cancel.
// <dialog> deschis cu showModal(): browserul ține focusul în dialog și trimite „cancel” la Escape.
// Butonul „Renunță” e primul, deci primește focusul: o apăsare grăbită pe Enter nu șterge nimic.
defineProps({
  title: { type: String, required: true },
  message: { type: String, default: '' },
  confirmLabel: { type: String, default: 'Confirmă' },
  cancelLabel: { type: String, default: 'Renunță' },
  tone: { type: String, default: 'danger' }, // 'danger' (roșu) sau 'primary'
})
const emit = defineEmits(['confirm', 'cancel'])

const dialog = ref(null)

onMounted(() => {
  // jsdom (în teste) nu are showModal; acolo dialogul se deschide simplu.
  if (dialog.value.showModal) dialog.value.showModal()
  else dialog.value.setAttribute('open', '')
})
</script>

<template>
  <dialog
    ref="dialog"
    class="m-auto w-[calc(100%-2rem)] max-w-md rounded-[var(--radius-panel)] border border-line-strong bg-surface p-0 text-ink backdrop:bg-black/60"
    aria-labelledby="confirm-title"
    aria-describedby="confirm-message"
    @cancel.prevent="emit('cancel')"
    @click.self="emit('cancel')"
  >
    <div class="p-5">
      <h2
        id="confirm-title"
        class="text-base font-semibold"
      >
        {{ title }}
      </h2>
      <p
        id="confirm-message"
        class="mt-1.5 text-sm text-muted"
      >
        {{ message }}
      </p>
    </div>
    <div class="flex justify-end gap-2 border-t border-line px-5 py-3">
      <button
        type="button"
        class="btn-secondary"
        @click="emit('cancel')"
      >
        {{ cancelLabel }}
      </button>
      <button
        type="button"
        :class="tone === 'danger' ? 'btn-danger' : 'btn-primary'"
        @click="emit('confirm')"
      >
        {{ confirmLabel }}
      </button>
    </div>
  </dialog>
</template>
