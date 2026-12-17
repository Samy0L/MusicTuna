// Teorie muzicală deterministă pentru cântări: note, tonalități, acorduri, transpunere.
// Cod pur, testat în tests/theory.test.js. Nu „ghicește” nimic din audio.

const LETTERS = 'CDEFGAB'
const NATURALS = [0, 2, 4, 5, 7, 9, 11]
const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11]
const MINOR_SCALE = [0, 2, 3, 5, 7, 8, 10]
const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']

/** Tonicile oferite în meniuri, scrise cum le scriu de obicei muzicienii. */
export const MAJOR_TONICS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']
export const MINOR_TONICS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B']

/** Tonalitățile cu bemoli la armură. */
const FLAT_KEYS = ['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm']

const SOLFEGE = { C: 'Do', D: 'Re', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' }

const mod = (value, n) => ((value % n) + n) % n
// Interval cu semn, în [-6, 5] semitonuri.
const signed = (value) => mod(value + 6, 12) - 6

// ---------- Note ----------

/** 'F#' -> { letter: 'F', accidental: 1 } */
export function parseNote(text) {
  const match = /^([A-G])(#{1,2}|b{1,2})?$/.exec(text)
  if (!match) throw new Error(`Notă necunoscută: ${text}`)
  const marks = match[2] ?? ''
  return { letter: match[1], accidental: marks.length * (marks.startsWith('b') ? -1 : 1) }
}

export function noteToString({ letter, accidental }) {
  return letter + (accidental < 0 ? 'b'.repeat(-accidental) : '#'.repeat(accidental))
}

export function pitchClass({ letter, accidental }) {
  return mod(NATURALS[LETTERS.indexOf(letter)] + accidental, 12)
}

// ---------- Tonalități ----------

/** 'Am' -> { tonic: { letter: 'A', accidental: 0 }, minor: true } */
export function parseKey(text) {
  const match = /^([A-G][#b]?)(m?)$/.exec(text)
  if (!match) throw new Error(`Tonalitate necunoscută: ${text}`)
  return { tonic: parseNote(match[1]), minor: match[2] === 'm' }
}

export function isMinorKey(text) {
  return parseKey(text).minor
}

/** Cele 12 tonalități din același mod, pentru meniul de selecție. */
export function keysForMode(minor) {
  return minor ? MINOR_TONICS.map((tonic) => `${tonic}m`) : [...MAJOR_TONICS]
}

/** Tonalitatea aflată la `semitones` distanță, în același mod: shiftKey('C', 2) -> 'D'. */
export function shiftKey(keyText, semitones) {
  const key = parseKey(keyText)
  const tonics = key.minor ? MINOR_TONICS : MAJOR_TONICS
  return tonics[mod(pitchClass(key.tonic) + semitones, 12)] + (key.minor ? 'm' : '')
}

/** Distanța cea mai scurtă, cu semn, de la o tonalitate la alta: 'C' -> 'Bb' = -2. */
export function semitonesBetween(fromKey, toKey) {
  return signed(pitchClass(parseKey(toKey).tonic) - pitchClass(parseKey(fromKey).tonic))
}

/** 'Bb' -> 'Si bemol major', 'F#m' -> 'Fa diez minor' */
export function keyLabel(keyText) {
  const { tonic, minor } = parseKey(keyText)
  const accidental = tonic.accidental > 0 ? ' diez' : tonic.accidental < 0 ? ' bemol' : ''
  return `${SOLFEGE[tonic.letter]}${accidental} ${minor ? 'minor' : 'major'}`
}

function scaleNotes(key) {
  const scale = key.minor ? MINOR_SCALE : MAJOR_SCALE
  const start = LETTERS.indexOf(key.tonic.letter)
  return scale.map((interval, degree) => {
    const index = (start + degree) % 7
    return {
      letter: LETTERS[index],
      accidental: signed(pitchClass(key.tonic) + interval - NATURALS[index]),
    }
  })
}

/**
 * Acordurile tonalității, pentru butoanele de inserare rapidă.
 * În minor adăugăm și treapta a V-a majoră (ex. E în La minor), foarte des folosită.
 */
export function diatonicChords(keyText) {
  const key = parseKey(keyText)
  const qualities = key.minor ? ['m', 'dim', '', 'm', 'm', '', ''] : ['', 'm', 'm', '', '', 'm', 'dim']
  const notes = scaleNotes(key)
  const chords = notes.map((note, i) => noteToString(note) + qualities[i])
  if (key.minor) chords.push(noteToString(notes[4]))
  return chords
}

/**
 * Transpune o notă păstrându-i treapta în gamă: treapta a V-a din Do (G)
 * devine treapta a V-a din Re (A). Așa păstrăm scrierea corectă (Bb, nu A#).
 * Dacă rezultatul ar avea dublă alterație, revenim la scrierea după armură.
 */
export function transposeNote(note, fromKey, toKey) {
  const from = parseKey(fromKey)
  const to = parseKey(toKey)
  const fromScale = from.minor ? MINOR_SCALE : MAJOR_SCALE
  const toScale = to.minor ? MINOR_SCALE : MAJOR_SCALE
  const degree = mod(LETTERS.indexOf(note.letter) - LETTERS.indexOf(from.tonic.letter), 7)
  const index = mod(LETTERS.indexOf(to.tonic.letter) + degree, 7)
  const alteration = signed(pitchClass(note) - pitchClass(from.tonic) - fromScale[degree])
  const accidental = signed(pitchClass(to.tonic) + toScale[degree] + alteration - NATURALS[index])
  if (Math.abs(accidental) <= 1) return { letter: LETTERS[index], accidental }
  const target = mod(pitchClass(note) + semitonesBetween(fromKey, toKey), 12)
  return parseNote((FLAT_KEYS.includes(toKey) ? FLAT_NAMES : SHARP_NAMES)[target])
}

// ---------- Acorduri ----------

// Rădăcină + sufix + bas opțional: „F#m7/E” are rădăcina F#, sufixul m7 și basul E.
const CHORD_RE = /^([A-G][#b]?)(.*?)(?:\/([A-G][#b]?))?$/

// Sufixele acceptate după rădăcină. Un acord cu alt sufix e respins la salvare.
export const CHORD_SUFFIXES = [
  // major, minor și extensiile lor
  '', 'm', '5', '6', 'm6', '6/9', '7', 'm7', 'maj7', 'M7', 'mMaj7',
  '9', 'm9', 'maj9', '11', 'm11', '13', 'm13', 'maj13',
  // sus și add
  'sus2', 'sus4', 'sus', '7sus2', '7sus4', '9sus4', 'add2', 'add4', 'add9', 'madd9', 'add11',
  // micșorate și mărite
  'dim', 'dim7', 'm7b5', 'ø', 'ø7', 'aug', '+', 'aug7', '+7', '7#5', '7b5',
  // dominante cu alterații
  '7b9', '7#9', '7(b9)', '7(#9)', '7#11', '7(#11)', '7b13', '9#11', '13b9', 'maj7#11',
]

/** 'Am7/G' -> { root, suffix: 'm7', bass } sau null dacă simbolul nu e suportat. */
export function parseChord(text) {
  const match = CHORD_RE.exec(text)
  if (!match || !CHORD_SUFFIXES.includes(match[2])) return null
  return {
    root: parseNote(match[1]),
    suffix: match[2],
    bass: match[3] ? parseNote(match[3]) : null,
  }
}

export function isChord(text) {
  return text === 'N.C.' || parseChord(text) !== null
}

export function transposeChord(text, fromKey, toKey) {
  const chord = parseChord(text)
  if (!chord || fromKey === toKey) return text
  const root = noteToString(transposeNote(chord.root, fromKey, toKey))
  const bass = chord.bass ? `/${noteToString(transposeNote(chord.bass, fromKey, toKey))}` : ''
  return root + chord.suffix + bass
}

// ---------- Cântări cu acorduri între paranteze: "[C]Vine ziua [G]peste deal" ----------

const ANCHOR_RE = /\[([^[\]\r\n]*)\]/g
const MAX_CHART_LENGTH = 20000

/**
 * Împarte textul în rânduri de segmente { chord, lyric }.
 * Fiecare acord stă deasupra silabei la care e ancorat.
 */
export function parseChart(text) {
  return text.split(/\r?\n/).map((line) => {
    // „Ah [C]da [G]nu” -> ['Ah ', 'C', 'da ', 'G', 'nu']: pe pozițiile impare stau acordurile.
    const parts = line.split(ANCHOR_RE)
    const segments = []
    if (parts[0] !== '') segments.push({ chord: null, lyric: parts[0] })
    for (let i = 1; i < parts.length; i += 2) {
      segments.push({ chord: parts[i].trim(), lyric: parts[i + 1] })
    }
    return segments
  })
}

export function transposeLines(lines, fromKey, toKey) {
  return lines.map((segments) =>
    segments.map((segment) => ({
      chord: segment.chord === null ? null : transposeChord(segment.chord, fromKey, toKey),
      lyric: segment.lyric,
    })),
  )
}

/** Textul fără acorduri, pentru căutare și previzualizare. */
export function stripChords(text) {
  return text.replace(ANCHOR_RE, '')
}

/** Lista de erori, cu numărul rândului, pentru formularul de cântare nouă. */
export function validateChart(text) {
  const errors = []
  if (text.length > MAX_CHART_LENGTH) errors.push(`Textul depășește ${MAX_CHART_LENGTH} de caractere.`)
  text.split(/\r?\n/).forEach((line, index) => {
    const row = index + 1
    // Dacă după scoaterea acordurilor mai rămâne o paranteză, una nu a fost închisă.
    if (stripChords(line).includes('[') || stripChords(line).includes(']')) {
      errors.push(`Rândul ${row}: o paranteză pătrată nu e închisă.`)
    }
    const parts = line.split(ANCHOR_RE)
    for (let i = 1; i < parts.length; i += 2) {
      const chord = parts[i].trim()
      if (!chord) errors.push(`Rândul ${row}: paranteze fără acord „[]”.`)
      else if (!isChord(chord)) errors.push(`Rândul ${row}: acordul „${chord}” nu e recunoscut.`)
    }
  })
  return errors
}
