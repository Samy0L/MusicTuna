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
  formatCents,
  formatHz,
  frequencyToMidi,
  midiName,
  midiToFrequency,
  nearestString,
} from '../lib/pitch.js'

const A4_MIN = 430
const A4_MAX = 450
const a4 = usePersistentRef('a4', 440, (v) => Number.isInteger(v) && v >= A4_MIN && v <= A4_MAX)
const tuningId = usePersistentRef('tuning', 'standard', (id) => TUNINGS.some((t) => t.id === id))
const selected = ref(null) // numărul coardei alese manual; null = Auto

const { status, error, reading, holding, level, start, stop } = useTuner()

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

// Starea afișată de cele trei leduri și de textul de sub notă.
const pitchState = computed(() => {
  if (cents.value === null) return null
  if (inTune.value) return 'tuned'
  return cents.value < 0 ? 'flat' : 'sharp'
})

const hint = computed(() => {
  if (pitchState.value === 'tuned') return 'Acordat'
  if (pitchState.value === 'flat') return 'Prea jos: strânge coarda'
  if (pitchState.value === 'sharp') return 'Prea sus: slăbește coarda'
  if (status.value === 'listening') return 'Ciupește o coardă.'
  return 'Pornește microfonul ca să acordezi.'
})

const micStatus = computed(
  () =>
    ({
      idle: 'Microfon oprit',
      starting: 'Se cere accesul la microfon…',
      listening: 'Microfon pornit',
      error: 'Microfon indisponibil',
    })[status.value],
)

// Indicatorul de nivel: 16 segmente; ultimele două (peste -7,5 dBFS) arată că semnalul e prea tare.
const SEGMENTS = 16
const litSegments = computed(() => Math.round(level.value * SEGMENTS))

watch(tuningId, () => {
  selected.value = null
})

function selectString(number) {
  selected.value = selected.value === number ? null : number
}

function stepA4(delta) {
  a4.value = Math.min(A4_MAX, Math.max(A4_MIN, a4.value + delta))
}

function toggleListening() {
  if (status.value === 'listening') stop()
  else start()
}
</script>

<template>
  <PageHeader title="Acordor" />

  <section
    class="panel"
    aria-label="Acordor"
  >
    <!-- Microfonul: starea, nivelul de intrare și butonul. -->
    <div class="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-6">
      <span
        class="size-2 shrink-0 rounded-full"
        :class="{
          'bg-subtle': status === 'idle',
          'bg-warn': status === 'starting',
          'bg-accent': status === 'listening',
          'bg-danger': status === 'error',
        }"
        aria-hidden="true"
      />
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm">
          {{ micStatus }}
        </p>
        <div
          class="mt-1.5 flex h-2 gap-0.5"
          aria-hidden="true"
        >
          <span
            v-for="segment in SEGMENTS"
            :key="segment"
            class="w-1 rounded-[1px]"
            :class="
              segment > litSegments || status !== 'listening'
                ? 'bg-line-strong'
                : segment > SEGMENTS - 2
                  ? 'bg-danger'
                  : 'bg-ink'
            "
          />
        </div>
      </div>
      <button
        type="button"
        :class="status === 'listening' ? 'btn-secondary' : 'btn-primary'"
        :disabled="status === 'starting'"
        @click="toggleListening"
      >
        <AppIcon
          :name="status === 'listening' ? 'stop' : 'mic'"
          :size="18"
        />
        <template v-if="status === 'listening'">
          Oprește
        </template>
        <template v-else-if="status === 'starting'">
          Se pornește…
        </template>
        <template v-else-if="status === 'error'">
          Încearcă din nou
        </template>
        <template v-else>
          <span>Pornește<span class="hidden sm:inline">&#32;microfonul</span></span>
        </template>
      </button>
    </div>

    <p
      v-if="error"
      role="alert"
      class="border-b border-line bg-danger/10 px-4 py-3 text-sm text-danger sm:px-6"
    >
      {{ error }}
    </p>

    <!-- Corpul instrumentului. Pe telefon: afișaj, valori, coarde, acordaj (în ordinea folosirii).
         Pe desktop: afișajul în stânga; valorile și acordajul în dreapta; coardele pe tot rândul de jos. -->
    <div
      class="grid grid-cols-1 [grid-template-areas:'display'_'readouts'_'strings'_'settings'] lg:grid-cols-[minmax(0,1fr)_17rem] lg:[grid-template-areas:'display_readouts'_'display_settings'_'strings_strings']"
    >
      <div class="flex min-w-0 flex-col items-center px-4 pt-5 pb-5 [grid-area:display] sm:px-8 lg:pt-7 lg:pb-6">
        <TunerGauge
          class="max-w-[32rem]"
          :cents="cents"
          :in-tune="inTune"
        />
        <p
          class="mt-2 text-[4.5rem] leading-none font-semibold tracking-tight lg:text-[5.5rem]"
          :class="inTune ? 'text-tuned' : ''"
        >
          <span
            v-if="!heard"
            class="font-extralight text-subtle"
            aria-hidden="true"
          >–</span>{{ heard?.name }}<sub
            v-if="heard"
            class="ml-0.5 align-baseline text-2xl font-normal text-muted"
          >{{ heard.octave }}</sub>
        </p>
        <p
          class="mt-3 min-h-5 text-sm font-medium"
          :class="{
            'text-tuned': pitchState === 'tuned',
            'text-accent': pitchState === 'flat' || pitchState === 'sharp',
            'text-muted': !pitchState,
          }"
          aria-live="polite"
        >
          {{ hint }}
        </p>
        <p
          v-if="holding"
          class="mt-1 text-xs text-muted"
        >
          Ultima citire, menținută câteva clipe
        </p>
      </div>

      <dl class="grid grid-cols-3 border-t border-line [grid-area:readouts] lg:grid-cols-1 lg:content-start lg:border-t-0 lg:border-l">
        <div class="min-w-0 border-r border-line px-4 py-3 lg:border-r-0 lg:border-b lg:px-5 lg:py-4">
          <dt class="text-xs text-muted">
            Frecvență
          </dt>
          <dd class="mt-1 truncate text-lg font-semibold tabular-nums">
            <template v-if="reading">
              {{ formatHz(reading.frequency) }}<span class="ml-1 text-sm font-normal text-muted">Hz</span>
            </template>
            <span
              v-else
              class="text-subtle"
            >–</span>
          </dd>
        </div>
        <div class="min-w-0 border-r border-line px-4 py-3 lg:border-r-0 lg:border-b lg:px-5 lg:py-4">
          <dt class="text-xs text-muted">
            Abatere
          </dt>
          <dd class="mt-1 truncate text-lg font-semibold tabular-nums">
            <template v-if="cents !== null">
              {{ formatCents(cents) }}<span class="ml-1 text-sm font-normal text-muted">cenți</span>
            </template>
            <span
              v-else
              class="text-subtle"
            >–</span>
          </dd>
        </div>
        <div class="min-w-0 px-4 py-3 lg:border-b lg:border-line lg:px-5 lg:py-4">
          <dt class="text-xs text-muted">
            Țintă
          </dt>
          <dd class="mt-1 truncate text-lg font-semibold tabular-nums">
            <template v-if="target">
              {{ target.name }}{{ target.octave }}<span class="ml-1.5 hidden text-sm font-normal text-muted sm:inline">{{ formatHz(target.frequency) }} Hz</span>
            </template>
            <span
              v-else
              class="text-subtle"
            >–</span>
          </dd>
        </div>
      </dl>

      <div class="min-w-0 border-t border-line px-4 pt-4 pb-5 [grid-area:strings] sm:px-6">
        <div class="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 class="text-sm font-semibold">
            Coarda
          </h2>
          <p class="text-xs text-muted">
            {{ selected === null ? 'Auto: coarda e aleasă după sunetul auzit.' : `Manual: acordezi coarda ${selected}.` }}
          </p>
        </div>
        <div class="grid grid-cols-7 gap-1.5 lg:gap-2">
          <button
            type="button"
            class="flex h-16 min-w-0 flex-col items-center justify-center rounded-[var(--radius-control)] border text-sm font-semibold transition-colors"
            :class="selected === null ? 'border-muted bg-elevated text-ink' : 'border-line-strong text-muted hover:bg-elevated hover:text-ink'"
            :aria-pressed="selected === null"
            @click="selected = null"
          >
            Auto
          </button>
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
      </div>

      <div class="grid grid-cols-1 gap-3 border-t border-line px-4 pt-4 pb-5 [grid-area:settings] sm:flex sm:items-end sm:px-6 lg:flex-col lg:items-stretch lg:border-t-0 lg:border-l lg:px-5 lg:pt-4">
        <label class="min-w-0 sm:flex-1 lg:flex-none">
          <span class="label">Acordaj</span>
          <select
            v-model="tuningId"
            class="select w-full"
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
        <div>
          <span
            id="a4-label"
            class="label"
          >Calibrare La4</span>
          <div
            role="group"
            aria-labelledby="a4-label"
            class="flex h-11 items-center justify-between rounded-[var(--radius-control)] border border-line-strong"
          >
            <button
              type="button"
              class="grid h-full w-11 place-items-center text-muted hover:text-ink disabled:opacity-40"
              aria-label="Scade La4 cu 1 Hz"
              :disabled="a4 <= A4_MIN"
              @click="stepA4(-1)"
            >
              <AppIcon
                name="minus"
                :size="16"
              />
            </button>
            <output class="w-16 text-center text-sm font-semibold tabular-nums">{{ a4 }} Hz</output>
            <button
              type="button"
              class="grid h-full w-11 place-items-center text-muted hover:text-ink disabled:opacity-40"
              aria-label="Crește La4 cu 1 Hz"
              :disabled="a4 >= A4_MAX"
              @click="stepA4(1)"
            >
              <AppIcon
                name="plus"
                :size="16"
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
