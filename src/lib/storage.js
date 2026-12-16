// Persistență locală în localStorage. Datele rămân pe acest dispozitiv/browser.

const PREFIX = 'musictuna.'

/** Citește o valoare JSON; dacă lipsește, e coruptă sau nu trece validarea, întoarce `fallback`. */
export function loadJson(key, fallback, isValid = () => true) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw === null) return fallback
    const value = JSON.parse(raw)
    return isValid(value) ? value : fallback
  } catch {
    return fallback
  }
}

/** Salvează o valoare JSON. Întoarce false dacă browserul refuză (spațiu plin, mod privat). */
export function saveJson(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
