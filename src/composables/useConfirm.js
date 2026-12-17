import { shallowRef } from 'vue'

// O singură cerere de confirmare pentru toată aplicația; dialogul e montat o dată, în App.vue.
const request = shallowRef(null) // { title, message, confirmLabel, cancelLabel, tone, resolve }

/**
 * Înlocuiește window.confirm cu dialogul aplicației.
 * `confirm()` întoarce o promisiune: true dacă utilizatorul confirmă, false dacă renunță.
 */
export function useConfirm() {
  function confirm({ title, message = '', confirmLabel = 'Confirmă', cancelLabel = 'Renunță', tone = 'danger' }) {
    // O cerere nouă o închide pe cea veche, ca refuz.
    request.value?.resolve(false)
    return new Promise((resolve) => {
      request.value = { title, message, confirmLabel, cancelLabel, tone, resolve }
    })
  }

  function answer(value) {
    const current = request.value
    request.value = null
    current?.resolve(value)
  }

  return { request, confirm, answer }
}
