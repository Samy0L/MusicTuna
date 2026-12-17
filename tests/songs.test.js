import { describe, expect, it } from 'vitest'
import {
  DEMO_SONGS,
  canDeleteSong,
  canViewSong,
  createSong,
  filterSongs,
  firstLyricLine,
  foldText,
  isStoredSong,
  matchesQuery,
  pendingSongs,
  songCountLabel,
  songBadge,
  songFilters,
  songOrigin,
  songStatus,
  validateSong,
  visibleSongs,
} from '../src/lib/songs.js'

const ana = { email: 'ana@exemplu.ro', name: 'Ana', role: 'user' }
const ion = { email: 'ion@exemplu.ro', name: 'Ion', role: 'user' }
const admin = { email: 'admin@gmail.com', name: 'Admin', role: 'admin' }
const fields = { title: 'Test', key: 'C', text: '[C]da' }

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
    const user = { email: 'ana@exemplu.ro', role: 'user' }
    const mine = { id: 'c-1', title: 'A mea', key: 'G', text: '[G]da', demo: false, authorEmail: user.email }
    const songs = [mine, ...DEMO_SONGS]
    expect(filterSongs(songs, { filter: 'ale-mele', user })).toEqual([mine])
    expect(filterSongs(songs, { filter: 'ale-mele' })).toEqual([])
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

  it('creează o cântare cu id unic, text curățat și autorul ei', () => {
    const song = createSong(
      { title: '  Titlu ', key: 'D', text: '[D]da\n\n' },
      ana,
      new Date('2026-12-16T10:00:00Z'),
    )
    expect(song).toMatchObject({ title: 'Titlu', key: 'D', text: '[D]da', demo: false })
    expect(song).toMatchObject({ authorEmail: 'ana@exemplu.ro', authorName: 'Ana' })
    expect(song.id).toMatch(/^c-/)
  })

  it('verifică datele citite din localStorage', () => {
    expect(isStoredSong(DEMO_SONGS[0])).toBe(true)
    expect(isStoredSong({ id: 'x', title: 'y', text: 'z', key: 'H' })).toBe(false)
    expect(isStoredSong({ id: 'x', title: 'y', text: 'z', key: 'C', status: 'publicată' })).toBe(false)
    expect(isStoredSong({ id: 'x', title: 'y', text: 'z', key: 'C', status: 'pending' })).toBe(true)
    expect(isStoredSong(null)).toBe(false)
  })

  it('arată primul rând de versuri fără acorduri', () => {
    expect(firstLyricLine('\n[C]Vine ziua [G]peste deal,\nalt rând')).toBe('Vine ziua peste deal,')
  })
})

describe('aprobare și permisiuni', () => {
  it('cântarea unui utilizator așteaptă aprobarea; a adminului e publicată direct', () => {
    expect(createSong(fields, ana).status).toBe('pending')
    expect(createSong(fields, admin).status).toBe('approved')
  })

  it('o cântare veche, fără status, contează ca publicată', () => {
    expect(songStatus({ ...fields, id: 'c-vechi', demo: false })).toBe('approved')
    expect(songStatus(DEMO_SONGS[0])).toBe('approved')
  })

  it('o cântare în așteptare o văd doar autorul și adminul', () => {
    const pending = createSong(fields, ana)
    expect(canViewSong(pending, null)).toBe(false)
    expect(canViewSong(pending, ion)).toBe(false)
    expect(canViewSong(pending, ana)).toBe(true)
    expect(canViewSong(pending, admin)).toBe(true)
    expect(canViewSong({ ...pending, status: 'approved' }, null)).toBe(true)
  })

  it('o cântare o pot șterge doar autorul și adminul; demo-urile, nimeni', () => {
    const song = createSong(fields, ana)
    expect(canDeleteSong(song, ana)).toBe(true)
    expect(canDeleteSong(song, ion)).toBe(false)
    expect(canDeleteSong(song, null)).toBe(false)
    expect(canDeleteSong(song, admin)).toBe(true)
    expect(canDeleteSong(DEMO_SONGS[0], admin)).toBe(false)
  })

  it('filtrează lista pentru fiecare rol și găsește cântările de aprobat', () => {
    const pending = createSong(fields, ana)
    const published = createSong(fields, admin)
    const all = [pending, published, ...DEMO_SONGS]
    expect(visibleSongs(all, null)).toHaveLength(4)
    expect(visibleSongs(all, ana)).toHaveLength(5)
    expect(visibleSongs(all, admin)).toHaveLength(5)
    expect(pendingSongs(all)).toEqual([pending])
  })

  it('alege eticheta și originea după status și autor', () => {
    const pending = createSong(fields, ana)
    expect(songBadge(DEMO_SONGS[0], ana)).toEqual({ label: 'Demo', tone: 'violet' })
    expect(songBadge(pending, ana)).toEqual({ label: 'În așteptare', tone: 'warn' })
    expect(songBadge({ ...pending, status: 'rejected' }, ana).label).toBe('Respinsă')
    expect(songBadge({ ...pending, status: 'approved' }, ana).label).toBe('A mea')
    expect(songBadge({ ...pending, status: 'approved' }, ion).label).toBe('Publicată')
    expect(songOrigin(pending, ana)).toBe('Cântarea ta')
    expect(songOrigin(pending, admin)).toBe('Adăugată de Ana')
  })

  it('arată filtrul „Ale mele” doar cu un cont conectat', () => {
    expect(songFilters(false).map((f) => f.value)).not.toContain('ale-mele')
    expect(songFilters(true).map((f) => f.value)).toContain('ale-mele')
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
