<script setup>
import { computed, ref } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import ChipGroup from '../components/ChipGroup.vue'
import PageHeader from '../components/PageHeader.vue'
import { useMetronome } from '../composables/useMetronome.js'
import { usePersistentRef } from '../composables/usePersistentRef.js'

const MIN_BPM = 40
const MAX_BPM = 220
const clampBpm = (value) => Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(value)))

const bpm = usePersistentRef('bpm', 90, (v) => Number.isInteger(v) && v >= MIN_BPM && v <= MAX_BPM)
const beatsPerBar = usePersistentRef('beatsPerBar', 4, (v) => [2, 3, 4, 6].includes(v))
const meters = ref([
  { value: 2, label: '2/4' },
  { value: 3, label: '3/4' },
  { value: 4, label: '4/4' },
  { value: 6, label: '6/8' },
])

const { running, currentBeat, error, start, stop } = useMetronome(bpm, beatsPerBar)

const tempoName = computed(() => {
  if (bpm.value < 60) return 'Largo'
  if (bpm.value < 76) return 'Adagio'
  if (bpm.value < 108) return 'Andante'
  if (bpm.value < 120) return 'Moderato'
  if (bpm.value < 168) return 'Allegro'
  return 'Presto'
})

function change(delta) {
  bpm.value = clampBpm(bpm.value + delta)
}

// Tap tempo: media intervalelor dintre ultimele apăsări (maximum 5, în ultimele 2,5 s).
const taps = ref([])
function tap() {
  const now = performance.now()
  taps.value = [...taps.value.filter((time) => now - time < 2500), now].slice(-5)
  if (taps.value.length < 2) return
  const span = taps.value[taps.value.length - 1] - taps.value[0]
  bpm.value = clampBpm(60000 / (span / (taps.value.length - 1)))
}
</script>

<template>
  <PageHeader
    title="Metronom"
    subtitle="Clicurile sunt generate în browser cu Web Audio"
    back-to="/instrumente"
  />

  <div class="grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_1fr]">
    <section class="card flex flex-col items-center p-6 text-center lg:p-10">
      <p class="font-mono text-7xl font-bold tracking-tight lg:text-8xl">
        {{ bpm }}
      </p>
      <p class="mt-1 text-muted">
        BPM · {{ tempoName }}
      </p>

      <div
        class="mt-8 flex gap-3"
        aria-hidden="true"
      >
        <span
          v-for="beat in beatsPerBar"
          :key="beat"
          class="size-5 rounded-full border-2 transition-colors duration-75"
          :class="[
            currentBeat === beat - 1 ? (beat === 1 ? 'border-accent bg-accent' : 'border-ink bg-ink') : 'border-line',
          ]"
        />
      </div>

      <p
        v-if="error"
        role="alert"
        class="mt-6 w-full rounded-2xl border border-danger/50 bg-danger/10 p-4 text-sm text-danger"
      >
        {{ error }}
      </p>

      <div class="mt-8 flex w-full max-w-sm flex-col gap-3 sm:flex-row">
        <button
          type="button"
          class="btn-primary h-14 w-full text-lg sm:flex-1"
          @click="running ? stop() : start()"
        >
          <AppIcon :name="running ? 'stop' : 'play'" />
          {{ running ? 'Oprește' : 'Pornește' }}
        </button>
        <button
          type="button"
          class="btn-secondary h-14 w-full sm:flex-1"
          @click="tap"
        >
          Tap tempo
        </button>
      </div>
    </section>

    <section class="card space-y-6 p-5">
      <div>
        <span class="mb-3 block text-sm text-muted">Tempo</span>
        <div class="flex items-center gap-3">
          <button
            type="button"
            class="grid size-11 shrink-0 place-items-center rounded-full border border-line text-muted hover:text-ink"
            aria-label="Mai încet"
            @click="change(-1)"
          >
            <AppIcon name="minus" />
          </button>
          <input
            v-model.number="bpm"
            type="range"
            :min="MIN_BPM"
            :max="MAX_BPM"
            step="1"
            class="w-full accent-accent"
            aria-label="Tempo în BPM"
          >
          <button
            type="button"
            class="grid size-11 shrink-0 place-items-center rounded-full border border-line text-muted hover:text-ink"
            aria-label="Mai repede"
            @click="change(1)"
          >
            <AppIcon name="plus" />
          </button>
        </div>
      </div>
      <div>
        <span class="mb-3 block text-sm text-muted">Măsură</span>
        <ChipGroup
          v-model="beatsPerBar"
          :options="meters"
          label="Măsura"
        />
      </div>
    </section>
  </div>
</template>
