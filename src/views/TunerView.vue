<script setup>
import { computed, ref, watch } from 'vue'
import AppIcon from '../components/AppIcon.vue'
import PageHeader from '../components/PageHeader.vue'
import StringButton from '../components/StringButton.vue'
import TunerGauge from '../components/TunerGauge.vue'
import { usePersistentRef } from '../composables/usePersistentRef.js'
import { useTuner } from '../composables/useTuner.js'
import {
  IN_TUNE_CENTS,
  TUNINGS,
  centsOff,
  frequencyToMidi,
  midiName,
  midiToFrequency,
  nearestString,
} from '../lib/pitch.js'

const a4 = usePersistentRef('a4', 440, (v) => Number.isInteger(v) && v >= 430 && v <= 450)
const tuningId = usePersistentRef('tuning', 'standard', (id) => TUNINGS.some((t) => t.id === id))
const selected = ref(null) // numărul coardei alese manual; null = Auto

const { status, error, reading, holding, start, stop } = useTuner()

const tuning = computed(() => TUNINGS.find((t) => t.id === tuningId.value))

// Coardele, de la 6 (cea mai groasă) la 1, cu frecvența țintă calculată din La4.
const strings = computed(() =>
  tuning.value.strings.map((midi, index) => ({
    number: 6 - index,
    ...midiName(midi),
    frequency: midiToFrequency(midi, a4.value),
  })),
)

// Ținta: coarda aleasă manual sau, în modul Auto, coarda cea mai apropiată de sunetul auzit.
const target = computed(() => {
  if (selected.value !== null) return strings.value.find((s) => s.number === selected.value)
  if (!reading.value) return null
  return strings.value[nearestString(reading.value.frequency, tuning.value.strings, a4.value)]
})

const cents = computed(() => (reading.value && target.value ? centsOff(reading.value.frequency, target.value.frequency) : null))
const heard = computed(() => (reading.value ? midiName(frequencyToMidi(reading.value.frequency, a4.value)) : null))
const inTune = computed(() => cents.value !== null && !holding.value && Math.abs(cents.value) <= IN_TUNE_CENTS)

const hint = computed(() => {
  if (cents.value === null) return ''
  if (inTune.value) return 'Acordat'
  return cents.value < 0 ? 'Prea jos: strânge coarda' : 'Prea sus: slăbește coarda'
})

watch(tuningId, () => {
  selected.value = null
})

function selectString(number) {
  selected.value = selected.value === number ? null : number
}

function toggleListening() {
  if (status.value === 'listening') stop()
  else start()
}
</script>

<template>
  <PageHeader
    title="Acordor"
    :subtitle="`Chitară · ${tuning.name} · La4 = ${a4} Hz`"
  />

  <div class="grid grid-cols-1 gap-6 lg:grid-cols-[1.25fr_1fr] lg:gap-8">
    <section
      class="card flex min-w-0 flex-col items-center px-5 pt-6 pb-6 text-center lg:px-10"
      aria-live="polite"
    >
      <TunerGauge
        :cents="cents"
        :in-tune="inTune"
      />
      <p class="-mt-4 text-7xl font-bold tracking-tight">
        <span
          v-if="!heard"
          class="text-line"
        >--</span>{{ heard?.name }}<sub
          v-if="heard"
          class="ml-1 align-baseline text-2xl font-medium text-muted"
        >{{ heard.octave }}</sub>
      </p>

      <p
        v-if="reading && target"
        class="mt-2 font-mono text-sm text-muted"
      >
        {{ reading.frequency.toFixed(1) }} Hz · {{ cents > 0 ? '+' : '' }}{{ Math.round(cents) }} cenți față de
        {{ target.name }}{{ target.octave }}
      </p>
      <p
        v-else
        class="mt-2 text-sm text-muted"
      >
        {{ status === 'listening' ? 'Ascult… ciupește o coardă.' : 'Pornește microfonul ca să acordezi.' }}
      </p>

      <p
        v-if="hint"
        class="mt-4 rounded-full px-4 py-1.5 text-sm font-semibold"
        :class="inTune ? 'bg-accent/15 text-accent' : 'bg-warn/15 text-warn'"
      >
        {{ hint }}
      </p>
      <p
        v-if="holding"
        class="mt-2 text-xs text-muted"
      >
        Ultima citire, menținută câteva clipe
      </p>

      <p
        v-if="error"
        role="alert"
        class="mt-5 w-full rounded-2xl border border-danger/50 bg-danger/10 p-4 text-sm text-danger"
      >
        {{ error }}
      </p>

      <button
        type="button"
        class="btn-primary mt-6 h-14 w-full max-w-xs text-lg"
        :disabled="status === 'starting'"
        @click="toggleListening"
      >
        <AppIcon :name="status === 'listening' ? 'stop' : 'mic'" />
        {{ status === 'listening' ? 'Oprește' : status === 'starting' ? 'Se pornește…' : 'Pornește acordorul' }}
      </button>
    </section>

    <div class="flex min-w-0 flex-col gap-6">
      <section class="card p-5">
        <div class="mb-4 flex items-center justify-between">
          <h2 class="font-semibold">
            Coarde
          </h2>
          <button
            type="button"
            class="h-9 rounded-full border px-4 text-sm font-medium"
            :class="selected === null ? 'border-accent bg-accent/15 text-accent' : 'border-line text-muted hover:text-ink'"
            :aria-pressed="selected === null"
            @click="selected = null"
          >
            Auto
          </button>
        </div>
        <div class="grid grid-cols-6 gap-1.5">
          <StringButton
            v-for="string in strings"
            :key="string.number"
            :note="string.name"
            :octave="string.octave"
            :number="string.number"
            :selected="selected === string.number"
            :detected="selected === null && target?.number === string.number"
            @select="selectString"
          />
        </div>
        <p class="mt-4 text-sm text-muted">
          {{ selected === null ? 'Auto: coarda e aleasă după sunetul auzit.' : `Manual: acordezi coarda ${selected}.` }}
        </p>
      </section>

      <section class="card space-y-5 p-5">
        <label class="block">
          <span class="mb-2 block text-sm text-muted">Acordaj</span>
          <select
            v-model="tuningId"
            class="field h-12"
          >
            <option
              v-for="option in TUNINGS"
              :key="option.id"
              :value="option.id"
            >
              {{ option.name }}
            </option>
          </select>
        </label>
        <label class="block">
          <span class="mb-2 flex justify-between text-sm text-muted">
            <span>Calibrare La4</span>
            <span class="font-mono text-ink">{{ a4 }} Hz</span>
          </span>
          <input
            v-model.number="a4"
            type="range"
            min="430"
            max="450"
            step="1"
            class="w-full accent-accent"
          >
        </label>
      </section>
    </div>
  </div>
</template>
