import { ref, watch } from 'vue'
import { loadJson, saveJson } from '../lib/storage.js'

/**
 * Un ref care se salvează singur în localStorage la fiecare schimbare.
 * Exemplu: const a4 = usePersistentRef('a4', 440, (v) => v >= 430 && v <= 450)
 */
export function usePersistentRef(key, initial, isValid = () => true) {
  const state = ref(loadJson(key, initial, isValid))
  watch(state, (value) => saveJson(key, value), { deep: true })
  return state
}
