<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'
import ChipGroup from '../components/ChipGroup.vue'
import EmptyState from '../components/EmptyState.vue'
import PageHeader from '../components/PageHeader.vue'
import SearchInput from '../components/SearchInput.vue'
import SongCard from '../components/SongCard.vue'
import { useSongs } from '../composables/useSongs.js'
import { filterSongs, SONG_FILTERS } from '../lib/songs.js'

const router = useRouter()
const { songs, favorites, isFavorite, toggleFavorite } = useSongs()

const query = ref('')
const filter = ref('toate')
const filters = ref(SONG_FILTERS)

// Lista afișată se recalculează automat când se schimbă căutarea, filtrul sau favoritele.
const visible = computed(() =>
  filterSongs(songs.value, { query: query.value, filter: filter.value, favorites: favorites.value }),
)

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
    :subtitle="`${songs.length} cântări · ${favorites.length} favorite`"
  >
    <template #actions>
      <RouterLink
        to="/cantari/nou"
        class="btn-primary px-4 sm:px-6"
        aria-label="Cântare nouă"
      >
        <AppIcon name="plus" />
        <span class="hidden sm:inline">Cântare nouă</span>
      </RouterLink>
    </template>
  </PageHeader>

  <div class="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center">
    <SearchInput
      v-model="query"
      class="lg:max-w-md lg:flex-1"
      placeholder="Caută după titlu sau versuri"
      label="Caută cântări"
    />
    <ChipGroup
      v-model="filter"
      :options="filters"
      label="Filtrează cântările"
    />
  </div>

  <p
    class="sr-only"
    aria-live="polite"
  >
    {{ visible.length }} rezultate
  </p>

  <ul
    v-if="visible.length"
    class="grid gap-3 md:grid-cols-2 xl:grid-cols-3"
  >
    <li
      v-for="song in visible"
      :key="song.id"
    >
      <SongCard
        :song="song"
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
