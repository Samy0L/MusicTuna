import { describe, expect, it } from 'vitest'
import {
  DEMO_SONGS,
  createSong,
  filterSongs,
  firstLyricLine,
  foldText,
  isStoredSong,
  matchesQuery,
  songCountLabel,
  validateSong,
} from '../src/lib/songs.js'

describe('căutare', () => {
  it('ignoră diacriticele, inclusiv ș/ț cu sedilă', () => {
    expect(foldText('Cântări ȘȚ şţ Î')).toBe('cantari st st i')
  })

  it('caută în titlu și în versuri, dar nu în acorduri', () => {
    const [lumina] = DEMO_SONGS
    expect(matchesQuery(lumina, 'lumina')).toBe(true)
    expect(matchesQuery(lumina, 'pasii dorul')).toBe(true)
    expect(matchesQuery(lumina, 'pasii ploaie')).toBe(false)
    expect(matchesQuery({ title: 'X', text: '[Gsus4]la la' }, 'gsus4')).toBe(false)
  })

  it('aplică filtrele', () => {
    const mine = { id: 'c-1', title: 'A mea', key: 'G', text: '[G]da', demo: false }
    const songs = [mine, ...DEMO_SONGS]
    expect(filterSongs(songs, { filter: 'ale-mele' })).toEqual([mine])
    expect(filterSongs(songs, { filter: 'demo' })).toHaveLength(3)
    expect(filterSongs(songs, { filter: 'favorite', favorites: ['demo-seara'] }).map((s) => s.id)).toEqual([
      'demo-seara',
    ])
  })
})

describe('cântare nouă', () => {
  it('cere titlu și versuri valide', () => {
    expect(validateSong({ title: ' ', key: 'C', text: '' })).toEqual([
      'Titlul este obligatoriu.',
      'Scrie versurile, cu acordurile între paranteze pătrate.',
    ])
    expect(validateSong({ title: 'Ok', key: 'C', text: '[C]da [Hm]nu' })).toEqual([
      'Rândul 1: acordul „Hm” nu e recunoscut.',
    ])
    expect(validateSong({ title: 'Ok', key: 'Am', text: '[Am]da' })).toEqual([])
  })

  it('creează o cântare cu id unic și text curățat', () => {
    const song = createSong({ title: '  Titlu ', key: 'D', text: '[D]da\n\n' }, new Date('2026-12-16T10:00:00Z'))
    expect(song).toMatchObject({ title: 'Titlu', key: 'D', text: '[D]da', demo: false })
    expect(song.id).toMatch(/^c-/)
  })

  it('verifică datele citite din localStorage', () => {
    expect(isStoredSong(DEMO_SONGS[0])).toBe(true)
    expect(isStoredSong({ id: 'x', title: 'y', text: 'z', key: 'H' })).toBe(false)
    expect(isStoredSong(null)).toBe(false)
  })

  it('arată primul rând de versuri fără acorduri', () => {
    expect(firstLyricLine('\n[C]Vine ziua [G]peste deal,\nalt rând')).toBe('Vine ziua peste deal,')
  })
})

describe('songCountLabel', () => {
  it('folosește forma corectă de plural', () => {
    expect(songCountLabel(0)).toBe('0 cântări')
    expect(songCountLabel(1)).toBe('o cântare')
    expect(songCountLabel(3)).toBe('3 cântări')
    expect(songCountLabel(19)).toBe('19 cântări')
    expect(songCountLabel(20)).toBe('20 de cântări')
    expect(songCountLabel(101)).toBe('101 cântări')
    expect(songCountLabel(120)).toBe('120 de cântări')
  })
})
