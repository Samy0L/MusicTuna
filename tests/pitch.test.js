// Semnale SINTETICE (sinusoide generate în test). Nu înlocuiesc testarea cu o chitară reală.
import { describe, expect, it } from 'vitest'
import {
  PitchTracker,
  TUNINGS,
  centsOff,
  estimatePitch,
  formatCents,
  formatHz,
  frequencyToMidi,
  inputLevel,
  midiName,
  midiToFrequency,
  nearestString,
} from '../src/lib/pitch.js'

function tone(frequency, { sampleRate = 48000, length = 4096, harmonics = [1], amplitude = 0.5 } = {}) {
  const total = harmonics.reduce((a, b) => a + b, 0)
  const samples = new Float32Array(length)
  for (let i = 0; i < length; i++) {
    let value = 0
    harmonics.forEach((weight, h) => {
      value += weight * Math.sin((2 * Math.PI * frequency * (h + 1) * i) / sampleRate)
    })
    samples[i] = (amplitude * value) / total
  }
  return samples
}

// Zgomot pseudo-aleator determinist, ca testul să dea mereu același rezultat.
function noise(length = 4096, seed = 7) {
  const samples = new Float32Array(length)
  let state = seed
  for (let i = 0; i < length; i++) {
    state = (state * 1103515245 + 12345) % 2147483648
    samples[i] = (state / 2147483648 - 0.5) * 0.6
  }
  return samples
}

describe('estimatePitch (YIN)', () => {
  const standard = TUNINGS.find((t) => t.id === 'standard').strings

  it.each(standard)('recunoaște coarda MIDI %i din sinusoidă pură sub 1 cent', (midi) => {
    const target = midiToFrequency(midi)
    const result = estimatePitch(tone(target), 48000)
    expect(result).not.toBeNull()
    expect(Math.abs(centsOff(result.frequency, target))).toBeLessThan(1)
  })

  it('rămâne pe fundamentală la un ton cu armonici puternice (E2)', () => {
    const result = estimatePitch(tone(82.41, { harmonics: [1, 0.8, 0.6, 0.4] }), 48000)
    expect(Math.abs(centsOff(result.frequency, 82.41))).toBeLessThan(2)
  })

  it('funcționează și la 44,1 kHz', () => {
    const result = estimatePitch(tone(196, { sampleRate: 44100 }), 44100)
    expect(Math.abs(centsOff(result.frequency, 196))).toBeLessThan(1)
  })

  it('întoarce null pentru liniște, semnal prea slab sau zgomot', () => {
    expect(estimatePitch(new Float32Array(4096), 48000)).toBeNull()
    expect(estimatePitch(tone(110, { amplitude: 0.002 }), 48000)).toBeNull()
    expect(estimatePitch(noise(), 48000)).toBeNull()
  })

  it('refuză cadre prea scurte sau valori invalide', () => {
    expect(estimatePitch(tone(110, { length: 256 }), 48000)).toBeNull()
    const broken = tone(110)
    broken[10] = Number.NaN
    expect(estimatePitch(broken, 48000)).toBeNull()
  })
})

describe('PitchTracker', () => {
  const reading = (frequency) => ({ frequency, periodicity: 0.98, rms: 0.1 })

  it('ignoră un salt izolat și îl acceptă când e confirmat', () => {
    const tracker = new PitchTracker()
    for (let i = 0; i < 6; i++) tracker.update(reading(110), 0.016)
    expect(tracker.update(reading(220), 0.016).frequency).toBeCloseTo(110, 0)
    expect(tracker.update(reading(220), 0.016).frequency).toBeCloseTo(220, 0)
  })

  it('păstrează ultima citire scurt timp, apoi renunță la ea', () => {
    const tracker = new PitchTracker()
    tracker.update(reading(110), 0.016)
    expect(tracker.update(null, 0.5).frequency).toBeCloseTo(110, 1)
    expect(tracker.holding).toBe(true)
    expect(tracker.update(null, 0.5)).toBeNull()
    expect(tracker.holding).toBe(false)
  })
})

describe('utilitare de note', () => {
  it('convertește între frecvență, MIDI și nume', () => {
    expect(frequencyToMidi(440)).toBe(69)
    expect(midiToFrequency(69, 442)).toBe(442)
    expect(midiName(40)).toEqual({ name: 'E', octave: 2 })
    expect(midiName(61)).toEqual({ name: 'C#', octave: 4 })
  })

  it('găsește coarda cea mai apropiată și abaterea în cenți', () => {
    const standard = TUNINGS[0].strings
    expect(nearestString(83, standard)).toBe(0)
    expect(nearestString(250, standard)).toBe(4)
    expect(centsOff(440 * 2 ** (10 / 1200), 440)).toBeCloseTo(10, 6)
  })
})

describe('nivel de intrare și afișare', () => {
  it('pune RMS-ul în dBFS pe [0, 1]: liniștea e 0, -60 dBFS e 0, 0 dBFS e 1', () => {
    expect(inputLevel(new Float32Array(1024))).toBe(0)
    expect(inputLevel(new Float32Array(1024).fill(0.001))).toBeCloseTo(0, 6)
    expect(inputLevel(new Float32Array(1024).fill(1))).toBe(1)
    // O sinusoidă de amplitudine 0,1 are RMS 0,0707, adică -23 dBFS.
    const sine = Float32Array.from({ length: 4800 }, (_, i) => 0.1 * Math.sin((2 * Math.PI * 440 * i) / 48000))
    expect(inputLevel(sine)).toBeCloseTo((20 * Math.log10(0.1 / Math.SQRT2) + 60) / 60, 3)
    expect(inputLevel([])).toBe(0)
  })

  it('scrie frecvența cu virgulă și cenții cu semn', () => {
    expect(formatHz(329.628)).toBe('329,6')
    expect(formatCents(-12.4)).toBe('\u221212')
    expect(formatCents(3.2)).toBe('+3')
    expect(formatCents(-0.3)).toBe('0')
  })
})
