import { computed, ref, watch } from 'vue'
import { createSong, DEMO_SONGS, isStoredSong } from '../lib/songs.js'
import { loadJson, saveJson } from '../lib/storage.js'

// Starea e definită o singură dată, la nivel de modul: toate ecranele văd aceleași date.
const userSongs = ref(loadJson('songs.v1', [], (v) => Array.isArray(v) && v.every(isStoredSong)))
const favorites = ref(loadJson('favorites.v1', [], (v) => Array.isArray(v)))
// Tonalitatea în care citești fiecare cântare (originalul nu se modifică niciodată).
const readingKeys = ref(loadJson('readingKeys.v1', {}, (v) => v !== null && typeof v === 'object'))

watch(userSongs, (value) => saveJson('songs.v1', value), { deep: true })
watch(favorites, (value) => saveJson('favorites.v1', value), { deep: true })
watch(readingKeys, (value) => saveJson('readingKeys.v1', value), { deep: true })

export function useSongs() {
  const songs = computed(() => [...userSongs.value, ...DEMO_SONGS])

  function getSong(id) {
    return songs.value.find((song) => song.id === id) ?? null
  }

  function addSong(fields) {
    const song = createSong(fields)
    userSongs.value.unshift(song)
    return song
  }

  function removeSong(id) {
    userSongs.value = userSongs.value.filter((song) => song.id !== id)
    favorites.value = favorites.value.filter((favorite) => favorite !== id)
    delete readingKeys.value[id]
  }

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
    favorites,
    getSong,
    addSong,
    removeSong,
    isFavorite,
    toggleFavorite,
    readingKey,
    setReadingKey,
  }
}
