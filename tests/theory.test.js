import { describe, expect, it } from 'vitest'
import {
  diatonicChords,
  isChord,
  keyLabel,
  keysForMode,
  parseChart,
  parseChord,
  semitonesBetween,
  shiftKey,
  stripChords,
  transposeChord,
  transposeLines,
  validateChart,
} from '../src/lib/theory.js'

describe('acorduri', () => {
  it.each(['C', 'Am', 'F#m7', 'Bbmaj7', 'G7sus4', 'Cadd9', 'Dm7b5', 'E7(#9)', 'C/E', 'D/F#', 'Am/G', 'C6/9', 'A5', 'Cdim7', 'Caug', 'N.C.'])(
    'acceptă %s',
    (symbol) => expect(isChord(symbol)).toBe(true),
  )

  it.each(['H', 'Cx', 'Cmajor', '', 'c', 'C/X', 'Am7/'])('respinge %s', (symbol) => {
    expect(isChord(symbol)).toBe(false)
  })

  it('separă rădăcina, sufixul și basul', () => {
    expect(parseChord('F#m7/E')).toEqual({
      root: { letter: 'F', accidental: 1 },
      suffix: 'm7',
      bass: { letter: 'E', accidental: 0 },
    })
  })
})

describe('transpunere după tonalitate', () => {
  it('păstrează sufixul și basul', () => {
    expect(transposeChord('Am7/G', 'C', 'D')).toBe('Bm7/A')
    expect(transposeChord('G7sus4', 'C', 'D')).toBe('A7sus4')
  })

  it('scrie corect acordurile împrumutate (Bb în Do devine C în Re, nu B#)', () => {
    expect(transposeChord('Bb', 'C', 'D')).toBe('C')
    expect(transposeChord('Bb', 'C', 'Eb')).toBe('Db')
    expect(transposeChord('F#m7b5', 'C', 'D')).toBe('G#m7b5')
    expect(transposeChord('Fmaj7', 'C', 'Db')).toBe('Gbmaj7')
  })

  it('transpune în minor, inclusiv treapta a V-a majoră', () => {
    expect(transposeChord('E', 'Am', 'Bm')).toBe('F#')
    expect(transposeChord('Dm', 'Am', 'Em')).toBe('Am')
  })

  it('lasă N.C. și simbolurile necunoscute neschimbate', () => {
    expect(transposeChord('N.C.', 'C', 'D')).toBe('N.C.')
  })

  it('se întoarce exact la original după dus-întors, pe toate cele 12 trepte', () => {
    const lines = parseChart('[C]Vine [Am7/G]ziua [Bb]peste [F/A]deal [G7sus4]da')
    for (const minor of [false, true]) {
      const from = minor ? 'Am' : 'C'
      for (let step = 0; step < 12; step++) {
        const to = shiftKey(from, step)
        expect(shiftKey(to, -step)).toBe(from)
        if (!minor) expect(transposeLines(transposeLines(lines, from, to), to, from)).toEqual(lines)
      }
    }
  })
})

describe('tonalități', () => {
  it('urcă și coboară cu semitonuri, folosind scrierea uzuală', () => {
    expect(shiftKey('C', 1)).toBe('Db')
    expect(shiftKey('B', 1)).toBe('C')
    expect(shiftKey('Am', -1)).toBe('G#m')
    expect(shiftKey('Am', 1)).toBe('Bbm')
  })

  it('calculează distanța cea mai scurtă', () => {
    expect(semitonesBetween('C', 'D')).toBe(2)
    expect(semitonesBetween('C', 'Bb')).toBe(-2)
    expect(semitonesBetween('Am', 'Am')).toBe(0)
  })

  it('oferă 12 tonalități pe mod și denumiri în solfegiu', () => {
    expect(keysForMode(false)).toHaveLength(12)
    expect(keysForMode(true)[9]).toBe('Am')
    expect(keyLabel('Bb')).toBe('Si bemol major')
    expect(keyLabel('F#m')).toBe('Fa diez minor')
  })

  it('generează acordurile tonalității', () => {
    expect(diatonicChords('C')).toEqual(['C', 'Dm', 'Em', 'F', 'G', 'Am', 'Bdim'])
    expect(diatonicChords('Am')).toEqual(['Am', 'Bdim', 'C', 'Dm', 'Em', 'F', 'G', 'E'])
    expect(diatonicChords('Eb')).toEqual(['Eb', 'Fm', 'Gm', 'Ab', 'Bb', 'Cm', 'Ddim'])
  })
})

describe('text cu acorduri', () => {
  it('pune fiecare acord deasupra silabei lui', () => {
    expect(parseChart('[C]Vine ziua [G]peste deal')).toEqual([
      [
        { chord: 'C', lyric: 'Vine ziua ' },
        { chord: 'G', lyric: 'peste deal' },
      ],
    ])
    expect(parseChart('Ah [C]da')[0]).toEqual([
      { chord: null, lyric: 'Ah ' },
      { chord: 'C', lyric: 'da' },
    ])
    expect(parseChart('[C][G]x')[0]).toEqual([
      { chord: 'C', lyric: '' },
      { chord: 'G', lyric: 'x' },
    ])
    expect(parseChart('a\n\nb')[1]).toEqual([])
  })

  it('scoate acordurile din text', () => {
    expect(stripChords('[C]Vi[G]ne')).toBe('Vine')
  })

  it('raportează erorile cu numărul rândului', () => {
    expect(validateChart('[C]bun\n[G]tot bun')).toEqual([])
    expect(validateChart('ok\n[C bun')).toEqual(['Rândul 2: o paranteză pătrată nu e închisă.'])
    expect(validateChart('[X]a')).toEqual(['Rândul 1: acordul „X” nu e recunoscut.'])
    expect(validateChart('[]a')).toEqual(['Rândul 1: paranteze fără acord „[]”.'])
  })
})
