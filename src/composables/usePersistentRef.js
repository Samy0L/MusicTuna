import { ref, watch } from 'vue'
import { loadJson, saveJson } from '../lib/storage.js'

/**
 * Un ref care se salvează singur în localStorage la fiecare schimbare.
 * Exemplu: const a4 = usePersistentRef('a4', 440)
 */
export function usePersistentRef(key, initial) {
  const state = ref(loadJson(key, initial))
  watch(state, (value) => saveJson(key, value))
  return state
}
