import { computed, ref, watch } from 'vue'
import {
  canDeleteSong,
  createSong,
  DEMO_SONGS,
  isStoredSong,
  pendingSongs as pendingOf,
  visibleSongs,
} from '../lib/songs.js'
import { loadJson, saveJson } from '../lib/storage.js'
import { useAuth } from './useAuth.js'

// Starea e definită o singură dată, la nivel de modul: toate ecranele văd aceleași date.
const userSongs = ref(loadJson('songs.v1', [], (v) => Array.isArray(v) && v.every(isStoredSong)))
const favorites = ref(loadJson('favorites.v1', [], (v) => Array.isArray(v)))
// Tonalitatea în care citești fiecare cântare (originalul nu se modifică niciodată).
const readingKeys = ref(loadJson('readingKeys.v1', {}, (v) => v !== null && typeof v === 'object'))

watch(userSongs, (value) => saveJson('songs.v1', value), { deep: true })
watch(favorites, (value) => saveJson('favorites.v1', value), { deep: true })
watch(readingKeys, (value) => saveJson('readingKeys.v1', value), { deep: true })

export function useSongs() {
  const { currentUser, isAdmin } = useAuth()

  // Fiecare vede doar ce are voie: cântările publicate, plus ale lui în așteptare. Adminul vede tot.
  const songs = computed(() => visibleSongs([...userSongs.value, ...DEMO_SONGS], currentUser.value))
  const pendingSongs = computed(() => (isAdmin.value ? pendingOf(userSongs.value) : []))

  function getSong(id) {
    return songs.value.find((song) => song.id === id) ?? null
  }

  /** Doar cu un cont conectat. Întoarce cântarea salvată sau null. */
  function addSong(fields) {
    if (!currentUser.value) return null
    const song = createSong(fields, currentUser.value)
    userSongs.value.unshift(song)
    return song
  }

  function removeSong(id) {
    const song = userSongs.value.find((s) => s.id === id)
    if (!song || !canDeleteSong(song, currentUser.value)) return false
    userSongs.value = userSongs.value.filter((s) => s.id !== id)
    favorites.value = favorites.value.filter((favorite) => favorite !== id)
    delete readingKeys.value[id]
    return true
  }

  // Doar adminul schimbă statusul. Butoanele apar oricum doar pentru el; verificarea de aici e a doua barieră.
  function review(id, status) {
    const song = userSongs.value.find((s) => s.id === id)
    if (!song || !isAdmin.value) return false
    song.status = status
    song.reviewedAt = new Date().toISOString()
    return true
  }

  const approveSong = (id) => review(id, 'approved')
  const rejectSong = (id) => review(id, 'rejected')

  function isFavorite(id) {
    return favorites.value.includes(id)
  }

  function toggleFavorite(id) {
    favorites.value = isFavorite(id) ? favorites.value.filter((f) => f !== id) : [...favorites.value, id]
  }

  function readingKey(id) {
    return readingKeys.value[id] ?? null
  }

  function setReadingKey(id, key) {
    if (key === null) delete readingKeys.value[id]
    else readingKeys.value[id] = key
  }

  return {
    songs,
    pendingSongs,
    favorites,
    getSong,
    addSong,
    removeSong,
    approveSong,
    rejectSong,
    isFavorite,
    toggleFavorite,
    readingKey,
    setReadingKey,
  }
}
