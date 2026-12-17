<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import ChipGroup from '../components/ChipGroup.vue'
import EmptyState from '../components/EmptyState.vue'
import PageHeader from '../components/PageHeader.vue'
import SearchInput from '../components/SearchInput.vue'
import SongCard from '../components/SongCard.vue'
import { useAuth } from '../composables/useAuth.js'
import { useSongs } from '../composables/useSongs.js'
import { filterSongs, songBadge, songCountLabel, songFilters } from '../lib/songs.js'

const router = useRouter()
const { currentUser } = useAuth()
// `songs()` întoarce doar ce poate vedea utilizatorul curent (publicate + ale lui).
const { songs, favorites, isFavorite, toggleFavorite } = useSongs()

const query = ref('')
const filter = ref('toate')
// „Ale mele” apare doar cu un cont conectat.
function filters() {
  return songFilters(currentUser() !== null)
}

// Lista afișată. Vue apelează funcția la fiecare redesenare și ține minte ce ref-uri citește (query, filter,
// favorite, contul): când se schimbă unul dintre ele, ecranul se redesenează și lista se recalculează.
function visible() {
  return filterSongs(songs(), {
    query: query.value,
    filter: filter.value,
    favorites: favorites.value,
    user: currentUser(),
  })
}

function subtitle() {
  return `${songCountLabel(songs().length)}, ${favorites.value.length} la favorite`
}

function openSong(id) {
  router.push({ name: 'cantare', params: { id } })
}

function resetFilters() {
  query.value = ''
  filter.value = 'toate'
}
</script>

<template>
  <PageHeader
    title="Cântări"
    :subtitle="subtitle()"
  >
    <template #actions>
      <RouterLink
        to="/cantari/nou"
        class="btn-primary max-sm:w-11 max-sm:px-0"
        aria-label="Cântare nouă"
      >
        <AppIcon
          name="plus"
          :size="18"
        />
        <span class="hidden sm:inline">Cântare nouă</span>
      </RouterLink>
    </template>
  </PageHeader>

  <div class="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-center">
    <SearchInput
      v-model="query"
      class="sm:w-72"
      placeholder="Caută după titlu sau versuri"
      label="Caută cântări"
    />
    <ChipGroup
      v-model="filter"
      :options="filters()"
      label="Filtrează cântările"
    />
  </div>

  <p
    class="sr-only"
    aria-live="polite"
  >
    {{ visible().length }} rezultate
  </p>

  <ul v-if="visible().length">
    <li
      v-for="song in visible()"
      :key="song.id"
    >
      <SongCard
        :song="song"
        :badge="songBadge(song, currentUser())"
        :favorite="isFavorite(song.id)"
        @open="openSong"
        @toggle-favorite="toggleFavorite"
      />
    </li>
  </ul>
  <EmptyState
    v-else
    title="Nicio cântare găsită"
    :message="filter === 'favorite' && !query ? 'Apasă inima de pe o cântare ca s-o adaugi la favorite.' : 'Încearcă alt cuvânt sau alt filtru.'"
    action-label="Arată toate cântările"
    @action="resetFilters"
  />
</template>
