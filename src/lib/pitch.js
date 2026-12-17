// Detectarea înălțimii sunetului pentru acordor. Cod pur: fără Vue, fără microfon.
// Portat din implementarea Dart a proiectului MusicMind (YinEstimator + PitchTracker).

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

/** Abaterea maximă, în cenți, la care o coardă e considerată acordată. */
export const IN_TUNE_CENTS = 5

/** Acordaje de chitară; coardele sunt numere MIDI, de la cea mai groasă la cea mai subțire. */
export const TUNINGS = [
  { id: 'standard', name: 'Standard (E A D G B E)', strings: [40, 45, 50, 55, 59, 64] },
  { id: 'drop-d', name: 'Drop D (D A D G B E)', strings: [38, 45, 50, 55, 59, 64] },
  { id: 'half-down', name: 'Un semiton mai jos (Eb)', strings: [39, 44, 49, 54, 58, 63] },
  { id: 'dadgad', name: 'DADGAD', strings: [38, 45, 50, 55, 57, 62] },
  { id: 'open-g', name: 'Open G (D G D G B D)', strings: [38, 43, 50, 55, 59, 62] },
]

export function frequencyToMidi(frequency, a4 = 440) {
  return 69 + 12 * Math.log2(frequency / a4)
}

export function midiToFrequency(midi, a4 = 440) {
  return a4 * 2 ** ((midi - 69) / 12)
}

/** 40 -> { name: 'E', octave: 2 } */
export function midiName(midi) {
  const rounded = Math.round(midi)
  return { name: NOTE_NAMES[((rounded % 12) + 12) % 12], octave: Math.floor(rounded / 12) - 1 }
}

/** Distanța în cenți (1/100 dintr-un semiton) dintre o frecvență și ținta ei. */
export function centsOff(frequency, target) {
  return 1200 * Math.log2(frequency / target)
}

/** Indexul coardei cele mai apropiate (în cenți) de frecvența auzită. */
export function nearestString(frequency, strings, a4 = 440) {
  let best = 0
  for (let i = 1; i < strings.length; i++) {
    const distance = Math.abs(centsOff(frequency, midiToFrequency(strings[i], a4)))
    if (distance < Math.abs(centsOff(frequency, midiToFrequency(strings[best], a4)))) best = i
  }
  return best
}

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

/**
 * Nivelul de intrare pentru indicatorul microfonului: RMS-ul cadrului în dBFS, pus liniar pe [0, 1]
 * între -60 dBFS (liniște) și 0 dBFS (maximul plăcii audio). Arată că microfonul aude ceva,
 * chiar și atunci când sunetul nu e destul de clar pentru o citire de frecvență.
 */
export function inputLevel(samples) {
  if (!samples?.length) return 0
  let square = 0
  for (const value of samples) square += Number.isFinite(value) ? value * value : 0
  const rms = Math.sqrt(square / samples.length)
  if (rms <= 0) return 0
  return clamp((20 * Math.log10(rms) + 60) / 60, 0, 1)
}

/** 329.63 -> '329,6': o zecimală, cu virgulă, ca în română. */
export function formatHz(frequency) {
  return frequency.toFixed(1).replace('.', ',')
}

/** -12.4 -> '−12', 3.2 -> '+3', 0.3 -> '0'. Folosește semnul minus tipografic (U+2212). */
export function formatCents(cents) {
  const rounded = Math.round(cents)
  if (rounded > 0) return `+${rounded}`
  if (rounded < 0) return `−${-rounded}`
  return '0'
}

// Interpolare parabolică în jurul unui minim: întoarce deplasarea în [-1, 1].
function parabolic(left, middle, right) {
  const denominator = left - 2 * middle + right
  return Math.abs(denominator) < 1e-12 ? 0 : clamp((0.5 * (left - right)) / denominator, -1, 1)
}

/**
 * Estimează frecvența fundamentală a unui cadru audio mono cu algoritmul YIN
 * (de Cheveigné și Kawahara, 2002).
 *
 * Întoarce { frequency, periodicity, rms } sau null când semnalul e prea slab
 * sau nu e suficient de periodic. Nu inventăm niciodată o citire: null înseamnă
 * „nu știu”, iar interfața afișează asta ca atare.
 *
 * `periodicity` e o măsură a cât de periodic e semnalul, nu o probabilitate.
 */
export function estimatePitch(samples, sampleRate, { minHz = 35, maxHz = 1400, noiseFloor = 0.003 } = {}) {
  if (sampleRate < 8000 || samples.length < 512) return null

  // 1. Nivelul semnalului (RMS). Sub prag considerăm că e liniște.
  let sum = 0
  let square = 0
  for (const value of samples) {
    if (!Number.isFinite(value)) return null
    sum += value
    square += value * value
  }
  const mean = sum / samples.length
  const rms = Math.sqrt(Math.max(0, square / samples.length - mean * mean))
  if (rms < noiseFloor) return null

  // 2. Filtru trece-jos și decimare la ~12 kHz, ca să facem de câteva ori mai puține calcule.
  const factor = Math.max(1, Math.floor(sampleRate / 12000))
  const rate = sampleRate / factor
  const taps = 31
  const kernel = new Float64Array(taps)
  const cutoff = 0.42 / factor
  let kernelSum = 0
  for (let i = 0; i < taps; i++) {
    const x = i - (taps - 1) / 2
    const sinc = x === 0 ? 2 * cutoff : Math.sin(2 * Math.PI * cutoff * x) / (Math.PI * x)
    kernel[i] = sinc * (0.54 - 0.46 * Math.cos((2 * Math.PI * i) / (taps - 1)))
    kernelSum += kernel[i]
  }
  const length = Math.floor((samples.length - taps) / factor)
  const data = new Float64Array(length)
  for (let i = 0; i < length; i++) {
    let value = 0
    for (let j = 0; j < taps; j++) value += (samples[i * factor + j] - mean) * kernel[j]
    data[i] = value / kernelSum
  }

  // 3. Funcția de diferență normalizată cumulativ (pasul central din YIN).
  const window = Math.floor(length / 2)
  const minLag = Math.max(2, Math.floor(rate / maxHz))
  const maxLag = Math.min(window - 1, Math.ceil(rate / minHz))
  if (maxLag <= minLag) return null
  const difference = new Float64Array(maxLag + 1)
  let cumulative = 0
  difference[0] = 1
  for (let lag = 1; lag <= maxLag; lag++) {
    let value = 0
    for (let i = 0; i < window; i++) {
      const delta = data[i] - data[i + lag]
      value += delta * delta
    }
    cumulative += value
    difference[lag] = cumulative === 0 ? 1 : (value * lag) / cumulative
  }

  // 4. Prima perioadă care coboară sub prag, urmată până la minimul local.
  let candidate = -1
  for (let lag = minLag; lag < maxLag; lag++) {
    if (difference[lag] < 0.15) {
      while (lag + 1 <= maxLag && difference[lag + 1] < difference[lag]) lag++
      candidate = lag
      break
    }
  }
  if (candidate < 0) return null

  // 5. Protecție la octavă: o armonică puternică poate da un minim prea devreme.
  // Alegem perioada dublă/triplă doar dacă explică semnalul mult mai bine.
  if (difference[candidate] > 0.015) {
    for (let multiple = 2; multiple <= 3; multiple++) {
      const center = candidate * multiple
      if (center + 1 > maxLag) break
      let best = center
      for (let lag = center - 1; lag <= center + 1; lag++) {
        if (difference[lag] < difference[best]) best = lag
      }
      if (difference[best] < difference[candidate] * 0.3) {
        candidate = best
        break
      }
    }
  }

  const periodicity = clamp(1 - difference[candidate], 0, 1)
  if (periodicity < 0.9 || candidate >= maxLag) return null

  // 6. Rafinăm perioada în semnalul original (nedecimat), doar în jurul candidatului.
  const offset = parabolic(difference[candidate - 1], difference[candidate], difference[candidate + 1])
  const approximate = Math.round((candidate + offset) * factor)
  const rawWindow = Math.floor(samples.length / 2)
  const firstLag = Math.max(2, approximate - 3)
  const lastLag = Math.min(rawWindow - 1, approximate + 3)
  const raw = [] // raw[k] = diferența pentru perioada firstLag + k
  for (let lag = firstLag; lag <= lastLag; lag++) {
    let value = 0
    for (let i = 0; i < rawWindow; i++) {
      const delta = samples[i] - samples[i + lag]
      value += delta * delta
    }
    raw.push(value)
  }
  let best = 0
  for (let k = 1; k < raw.length; k++) {
    if (raw[k] < raw[best]) best = k
  }
  let rawOffset = 0
  if (best > 0 && best < raw.length - 1) {
    rawOffset = parabolic(raw[best - 1], raw[best], raw[best + 1])
  }

  const frequency = sampleRate / (firstLag + best + rawOffset)
  if (frequency < minHz || frequency > maxHz) return null
  return { frequency, periodicity, rms }
}

/**
 * Netezește citirile pentru afișare:
 * - mediană pe ultimele 5 cadre + netezire exponențială (în semitonuri);
 * - un salt mare trebuie confirmat de două cadre la rând (un atac sau o armonică
 *   izolată nu mișcă acul);
 * - când lipsesc citiri, ultima e păstrată maximum 0,9 s și marcată `holding`.
 * Citirile lipsă nu devin niciodată valori noi.
 */
export class PitchTracker {
  constructor() {
    this.reset()
  }

  reset() {
    this.notes = []
    this.smoothed = null
    this.pending = null
    this.missingSeconds = 0
    this.last = null
  }

  get holding() {
    return this.last !== null && this.missingSeconds > 0
  }

  update(input, seconds) {
    if (!input) {
      this.missingSeconds += seconds
      if (this.missingSeconds >= 0.9) this.reset()
      return this.last
    }
    const note = frequencyToMidi(input.frequency)
    if (this.smoothed !== null && Math.abs(note - this.smoothed) > 0.8) {
      if (this.pending === null || Math.abs(note - this.pending) > 0.4) {
        this.pending = note
        return this.update(null, seconds)
      }
      this.notes = []
      this.smoothed = null
    }
    this.pending = null
    this.missingSeconds = 0
    this.notes.push(note)
    if (this.notes.length > 5) this.notes.shift()
    const sorted = [...this.notes].sort((a, b) => a - b)
    const median = sorted[Math.floor(sorted.length / 2)]
    this.smoothed = this.smoothed === null ? median : this.smoothed + 0.4 * (median - this.smoothed)
    this.last = { frequency: midiToFrequency(this.smoothed), periodicity: input.periodicity, rms: input.rms }
    return this.last
  }
}
