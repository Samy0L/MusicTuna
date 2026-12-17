<script setup>
import { nextTick, useTemplateRef, watch } from 'vue'

// Dialog modal de confirmare. Folosește <dialog>: browserul ține focusul în dialog și închide la Escape.
// Butonul „Renunță” e primul, deci primește focusul: o apăsare grăbită pe Enter nu șterge nimic.
const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '' },
  message: { type: String, default: '' },
  confirmLabel: { type: String, default: 'Confirmă' },
  cancelLabel: { type: String, default: 'Renunță' },
  tone: { type: String, default: 'danger', validator: (value) => ['danger', 'primary'].includes(value) },
})
const emit = defineEmits(['confirm', 'cancel'])

const dialog = useTemplateRef('dialog')

watch(
  () => props.open,
  async (open) => {
    await nextTick()
    const element = dialog.value
    if (!element) return
    // jsdom (în teste) nu are showModal; atunci dialogul se deschide simplu.
    if (open && !element.open) {
      if (typeof element.showModal === 'function') element.showModal()
      else element.setAttribute('open', '')
    } else if (!open && element.open) {
      if (typeof element.close === 'function') element.close()
      else element.removeAttribute('open')
    }
  },
  { immediate: true },
)

// Un clic pe fundalul întunecat (în afara casetei) înseamnă „Renunță”.
function onClick(event) {
  if (event.target === dialog.value) emit('cancel')
}
</script>

<template>
  <dialog
    ref="dialog"
    class="m-auto w-[calc(100%-2rem)] max-w-md rounded-[var(--radius-panel)] border border-line-strong bg-surface p-0 text-ink backdrop:bg-black/60"
    aria-labelledby="confirm-title"
    aria-describedby="confirm-message"
    @cancel.prevent="emit('cancel')"
    @click="onClick"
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
