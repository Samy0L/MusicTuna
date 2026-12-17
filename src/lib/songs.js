// Biblioteca de cântări: demo-uri, căutare fără diacritice, filtre, validare.
import { isMinorKey, parseKey, stripChords, validateChart } from './theory.js'

// Versuri originale, scrise pentru această aplicație (nu provin dintr-un catalog).
export const DEMO_SONGS = [
  {
    id: 'demo-lumina',
    title: 'Lumina dimineții',
    key: 'C',
    demo: true,
    text: '[C]Vine ziua [G]peste deal,\n[Am]Pașii mei duc [F]dorul clar.\n[C]Cânt un drum [G]spre început,\n[F]Fiecare [G]pas e [C]cânt.',
  },
  {
    id: 'demo-drum',
    title: 'Un drum nou',
    key: 'C',
    demo: true,
    text: '[C]Las o notă [Am]pe cărare,\n[F]Vântul o va [G]duce-n zare.\n[C]Strâng lumina [Am]într-un cânt,\n[F]Și pornesc cu [G]pasul [C]blând.',
  },
  {
    id: 'demo-seara',
    title: 'Seară liniștită',
    key: 'Am',
    demo: true,
    text: '[Am]Cade seara [Em]lin pe sat,\n[F]Luna urcă [C]pe-nserat.\n[Am]Strâng în palme [Em]un ecou,\n[F]Mâine-ncepe [E]totul [Am]nou.',
  },
]

export const SONG_FILTERS = [
  { value: 'toate', label: 'Toate' },
  { value: 'favorite', label: 'Favorite' },
  { value: 'ale-mele', label: 'Ale mele' },
  { value: 'demo', label: 'Demo' },
]

/** Litere mici, fără diacritice: „Cântări” și „cantari” se potrivesc. */
export function foldText(value) {
  return value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
}

/** Fiecare cuvânt din căutare trebuie să apară în titlu sau în versuri (acordurile sunt ignorate). */
export function matchesQuery(song, query) {
  const terms = foldText(query).split(/\s+/).filter(Boolean)
  if (terms.length === 0) return true
  const haystack = foldText(`${song.title}\n${stripChords(song.text)}`)
  return terms.every((term) => haystack.includes(term))
}

export function filterSongs(songs, { query = '', filter = 'toate', favorites = [] } = {}) {
  return songs.filter((song) => {
    if (filter === 'favorite' && !favorites.includes(song.id)) return false
    if (filter === 'ale-mele' && song.demo) return false
    if (filter === 'demo' && !song.demo) return false
    return matchesQuery(song, query)
  })
}

/** Primul rând de versuri, fără acorduri, pentru cardul din listă. */
export function firstLyricLine(text) {
  return stripChords(text).split(/\r?\n/).find((line) => line.trim())?.trim() ?? ''
}

export function validateSong({ title, key, text }) {
  const errors = []
  if (!title.trim()) errors.push('Titlul este obligatoriu.')
  if (title.trim().length > 80) errors.push('Titlul poate avea cel mult 80 de caractere.')
  try {
    parseKey(key)
  } catch {
    errors.push('Alege o tonalitate validă.')
  }
  if (!text.trim()) errors.push('Scrie versurile, cu acordurile între paranteze pătrate.')
  return [...errors, ...validateChart(text)]
}

export function createSong({ title, key, text }, now = new Date()) {
  return {
    id: `c-${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    title: title.trim(),
    key,
    text: text.replace(/\s+$/, ''),
    demo: false,
    createdAt: now.toISOString(),
  }
}

/** Verifică forma unei cântări citite din localStorage (datele pot fi vechi sau corupte). */
export function isStoredSong(value) {
  if (!value || typeof value.id !== 'string' || typeof value.title !== 'string') return false
  if (typeof value.text !== 'string' || typeof value.key !== 'string') return false
  try {
    isMinorKey(value.key)
    return true
  } catch {
    return false
  }
}

/**
 * Numărul de cântări, cu forma corectă în română: „o cântare”, „3 cântări”, „20 de cântări”.
 * După 20 (și la 101–119 etc.) româna cere „de” între număr și substantiv.
 */
export function songCountLabel(count) {
  if (count === 1) return 'o cântare'
  const lastTwo = count % 100
  const needsDe = count !== 0 && (lastTwo === 0 || lastTwo >= 20)
  return `${count} ${needsDe ? 'de ' : ''}cântări`
}
