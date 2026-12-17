<script setup>
import { ref } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import ChipGroup from '../components/ChipGroup.vue'
import PageHeader from '../components/PageHeader.vue'
import { useMetronome } from '../composables/useMetronome.js'
import { loadJson, saveJson } from '../lib/storage.js'

const MIN_BPM = 40
const MAX_BPM = 220
const clampBpm = (value) => Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(value)))

// Setările rămân salvate în browser (localStorage) de la o vizită la alta.
const bpm = ref(loadJson('bpm', 90))
const beatsPerBar = ref(loadJson('beatsPerBar', 4))
const meters = ref([
  { value: 2, label: '2/4' },
  { value: 3, label: '3/4' },
  { value: 4, label: '4/4' },
  { value: 6, label: '6/8' },
])

const { running, currentBeat, error, start, stop } = useMetronome(bpm, beatsPerBar)

function tempoName() {
  if (bpm.value < 60) return 'Largo'
  if (bpm.value < 76) return 'Adagio'
  if (bpm.value < 108) return 'Andante'
  if (bpm.value < 120) return 'Moderato'
  if (bpm.value < 168) return 'Allegro'
  return 'Presto'
}

// Cât din pista glisorului e plină (pentru stilul .range).
function fill() {
  return `${((bpm.value - MIN_BPM) / (MAX_BPM - MIN_BPM)) * 100}%`
}

function setBpm(value) {
  bpm.value = clampBpm(value)
  saveJson('bpm', bpm.value)
}

function change(delta) {
  setBpm(bpm.value + delta)
}

function changeMeter(value) {
  beatsPerBar.value = value
  saveJson('beatsPerBar', value)
}

// Tap tempo: media intervalelor dintre ultimele apăsări (maximum 5, în ultimele 2,5 s).
const taps = ref([])
function tap() {
  const now = performance.now()
  taps.value = [...taps.value.filter((time) => now - time < 2500), now].slice(-5)
  if (taps.value.length < 2) return
  const span = taps.value[taps.value.length - 1] - taps.value[0]
  setBpm(60000 / (span / (taps.value.length - 1)))
}
</script>

<template>
  <PageHeader
    title="Metronom"
    subtitle="Clicurile sunt generate în browser cu Web Audio"
    back-to="/instrumente"
  />

  <section
    class="panel max-w-3xl"
    aria-label="Metronom"
  >
    <div class="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_18rem]">
      <!-- Afișajul: tempoul și timpii măsurii. Primul timp e accentuat (aprins în accent). -->
      <div class="flex flex-col items-center px-4 pt-8 pb-7">
        <p class="text-[5.5rem] leading-none font-light tracking-tight tabular-nums lg:text-[6.5rem]">
          {{ bpm }}
        </p>
        <p class="mt-2 text-sm text-muted">
          BPM, <span class="text-ink">{{ tempoName() }}</span>
        </p>
        <div
          class="mt-7 flex gap-1.5"
          aria-hidden="true"
        >
          <span
            v-for="beat in beatsPerBar"
            :key="beat"
            class="h-2 w-8 rounded-[2px] transition-colors duration-75 motion-reduce:transition-none sm:w-10"
            :class="currentBeat === beat - 1 ? (beat === 1 ? 'bg-accent' : 'bg-ink') : beat === 1 ? 'bg-accent/25' : 'bg-line-strong'"
          />
        </div>
      </div>

      <div class="space-y-5 border-t border-line px-4 py-5 sm:px-6 md:border-t-0 md:border-l">
        <div>
          <span
            id="tempo-label"
            class="label"
          >Tempo</span>
          <div class="flex items-center gap-2">
            <button
              type="button"
              class="btn-icon border border-line-strong"
              aria-label="Mai încet"
              @click="change(-1)"
            >
              <AppIcon
                name="minus"
                :size="16"
              />
            </button>
            <input
              v-model.number="bpm"
              type="range"
              :min="MIN_BPM"
              :max="MAX_BPM"
              step="1"
              class="range"
              :style="{ '--fill': fill() }"
              aria-labelledby="tempo-label"
              :aria-valuetext="`${bpm} BPM`"
              @change="setBpm(bpm)"
            >
            <button
              type="button"
              class="btn-icon border border-line-strong"
              aria-label="Mai repede"
              @click="change(1)"
            >
              <AppIcon
                name="plus"
                :size="16"
              />
            </button>
          </div>
        </div>
        <div>
          <span class="label">Măsură</span>
          <ChipGroup
            :model-value="beatsPerBar"
            :options="meters"
            label="Măsura"
            @update:model-value="changeMeter"
          />
        </div>
      </div>
    </div>

    <p
      v-if="error"
      role="alert"
      class="border-t border-line bg-danger/10 px-4 py-3 text-sm text-danger sm:px-6"
    >
      {{ error }}
    </p>

    <div class="flex gap-2 border-t border-line px-4 py-3 sm:px-6">
      <button
        type="button"
        class="flex-1 sm:flex-none sm:min-w-40"
        :class="running ? 'btn-secondary' : 'btn-primary'"
        @click="running ? stop() : start()"
      >
        <AppIcon
          :name="running ? 'stop' : 'play'"
          :size="16"
        />
        {{ running ? 'Oprește' : 'Pornește' }}
      </button>
      <button
        type="button"
        class="btn-secondary flex-1 sm:flex-none"
        @click="tap"
      >
        Tap tempo
      </button>
    </div>
  </section>
</template>
