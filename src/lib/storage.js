// Persistență locală în localStorage. Datele rămân pe acest dispozitiv/browser.

const PREFIX = 'musictuna.'

/** Citește o valoare salvată ca JSON. Dacă lipsește sau textul e stricat, întoarce `fallback`. */
export function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

/** Salvează o valoare ca JSON. Dacă browserul refuză (spațiu plin, mod privat), nu se întâmplă nimic. */
export function saveJson(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // Datele rămân doar până închizi pagina.
  }
}
