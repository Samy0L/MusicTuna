// Teste de integrare: aplicația completă cu routerul real (istoric în memorie, fără browser).
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory } from 'vue-router'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../src/App.vue'
import { useAuth } from '../src/composables/useAuth.js'
import { useSongs } from '../src/composables/useSongs.js'
import { createAppRouter, routes } from '../src/router.js'

async function renderAt(path) {
  const router = createAppRouter(createMemoryHistory())
  router.push(path)
  await router.isReady()
  const wrapper = mount(App, { global: { plugins: [router] }, attachTo: document.body })
  await flushPromises()
  return { wrapper, router }
}

const buttonWithText = (wrapper, text) => wrapper.findAll('button').find((b) => b.text() === text)
// Ce a salvat aplicația în localStorage (fără computed/watch, fiecare schimbare salvează explicit).
const saved = (key) => JSON.parse(localStorage.getItem(`musictuna.${key}`))

beforeEach(() => {
  document.body.innerHTML = ''
  // jsdom nu implementează derularea; routerul o cere la fiecare navigare (scrollBehavior).
  window.scrollTo = () => {}
  // Starea de autentificare e la nivel de modul: fiecare test începe ca vizitator.
  useAuth().logout()
})

describe('rute', () => {
  it('fiecare ecran are o rută cu nume și titlu', () => {
    const named = routes.filter((route) => route.name)
    expect(named.map((route) => route.name)).toEqual([
      'acordor',
      'cantari',
      'cantare-noua',
      'cantare',
      'instrumente',
      'metronom',
      'autentificare',
      'admin',
      'negasit',
    ])
    named.forEach((route) => expect(route.meta.title).toBeTruthy())
  })

  it('redirecționează / la acordor și pune titlul în tab', async () => {
    const { router } = await renderAt('/')
    expect(router.currentRoute.value.name).toBe('acordor')
    expect(document.title).toBe('Acordor · MusicTuna')
  })

  it('afișează pagina 404 pentru o adresă necunoscută', async () => {
    const { wrapper } = await renderAt('/nu-exista')
    expect(wrapper.text()).toContain('Pagina nu există')
  })
})

describe('Acordor', () => {
  it('arată eroarea reală când browserul nu oferă microfon (fără citiri inventate)', async () => {
    const { wrapper } = await renderAt('/acordor')
    expect(wrapper.text()).toContain('–')
    await wrapper.find('button.btn-primary').trigger('click')
    expect(wrapper.find('[role="alert"]').text()).toContain('nu permite accesul la microfon')
    expect(wrapper.text()).not.toContain('Acordat')
  })

  it('selectează manual o coardă și revine la Auto', async () => {
    const { wrapper } = await renderAt('/acordor')
    await wrapper.find('[aria-label="Coarda 6: E2"]').trigger('click')
    expect(wrapper.text()).toContain('Manual: acordezi coarda 6.')
    await wrapper.find('select').setValue('drop-d')
    expect(wrapper.find('[aria-label="Coarda 6: D2"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('Auto: coarda e aleasă după sunetul auzit.')
    expect(saved('tuning')).toBe('drop-d')
    await wrapper.find('[aria-label="Crește La4 cu 1 Hz"]').trigger('click')
    expect(saved('a4')).toBe(441)
    await wrapper.find('select').setValue('standard')
    await wrapper.find('[aria-label="Scade La4 cu 1 Hz"]').trigger('click')
    expect(saved('a4')).toBe(440)
  })
})

describe('Cântări', () => {
  it('filtrează lista cu v-model pe căutare și arată starea goală', async () => {
    const { wrapper } = await renderAt('/cantari')
    expect(wrapper.findAll('article')).toHaveLength(3)
    await wrapper.find('input[type="search"]').setValue('seara')
    expect(wrapper.findAll('article')).toHaveLength(1)
    await wrapper.find('input[type="search"]').setValue('zzz')
    expect(wrapper.text()).toContain('Nicio cântare găsită')
    await wrapper.findAll('button').find((b) => b.text() === 'Arată toate cântările').trigger('click')
    expect(wrapper.findAll('article')).toHaveLength(3)
  })

  it('transpune o cântare cu ±1 semiton fără să modifice originalul', async () => {
    const { wrapper } = await renderAt('/cantari/demo-lumina')
    const chords = () => wrapper.findAll('article .chord').map((node) => node.text())
    expect(chords().slice(0, 4)).toEqual(['C', 'G', 'Am', 'F'])
    await wrapper.find('[aria-label="Urcă un semiton"]').trigger('click')
    await wrapper.find('[aria-label="Urcă un semiton"]').trigger('click')
    expect(chords().slice(0, 4)).toEqual(['D', 'A', 'Bm', 'G'])
    expect(wrapper.text()).toContain('Original: C')
    expect(saved('readingKeys.v1')['demo-lumina']).toBe('D')
    await wrapper.find('button.text-accent').trigger('click')
    expect(chords()[0]).toBe('C')
    expect(saved('readingKeys.v1')['demo-lumina']).toBeUndefined()
  })

  it('salvează favoritele și preferințele de citire', async () => {
    const { wrapper } = await renderAt('/cantari/demo-seara')
    await wrapper.find('[aria-label="Favorită"]').trigger('click')
    expect(saved('favorites.v1')).toContain('demo-seara')
    await wrapper.find('input[type="checkbox"]').setValue(false)
    expect(wrapper.findAll('article .chord')).toHaveLength(0)
    expect(saved('showChords')).toBe(false)
    await buttonWithText(wrapper, 'Mare').trigger('click')
    expect(saved('textSize')).toBe('lg')
    await wrapper.find('input[type="checkbox"]').setValue(true)
    await buttonWithText(wrapper, 'Mediu').trigger('click')
    await wrapper.find('[aria-label="Favorită"]').trigger('click')
    expect(saved('favorites.v1')).not.toContain('demo-seara')
  })

  it('creează o cântare nouă, validează acordurile și o deschide după salvare', async () => {
    expect(useAuth().register({ name: 'Test', email: 'test@exemplu.ro', password: 'parola1' })).toEqual([])
    const { wrapper, router } = await renderAt('/cantari/nou')
    await wrapper.find('textarea').setValue('[C]Primul [Hm]vers')
    expect(wrapper.text()).toContain('acordul „Hm” nu e recunoscut')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.text()).toContain('Titlul este obligatoriu.')
    await wrapper.find('input[type="text"]').setValue('Cântec de test')
    await wrapper.find('textarea').setValue('[C]Primul [G]vers')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('cantare')
    expect(wrapper.text()).toContain('Cântec de test')
    expect(JSON.parse(localStorage.getItem('musictuna.songs.v1'))[0].title).toBe('Cântec de test')
  })
})

describe('Instrumente', () => {
  it('ascunde instrumentele neimplementate cu un checkbox', async () => {
    const { wrapper } = await renderAt('/instrumente')
    expect(wrapper.findAll('article')).toHaveLength(6)
    await wrapper.find('input[type="checkbox"]').setValue(true)
    expect(wrapper.findAll('article')).toHaveLength(3)
  })

  it('deschide metronomul și schimbă tempoul și măsura', async () => {
    const { wrapper } = await renderAt('/instrumente/metronom')
    await wrapper.find('[aria-label="Mai repede"]').trigger('click')
    expect(wrapper.text()).toContain('91')
    expect(saved('bpm')).toBe(91)
    await wrapper.findAll('[aria-pressed]').find((b) => b.text() === '3/4').trigger('click')
    expect(wrapper.findAll('[aria-hidden="true"] > span')).toHaveLength(3)
    expect(saved('beatsPerBar')).toBe(3)
  })
})

describe('Conturi și aprobare', () => {
  it('trimite vizitatorul la autentificare când vrea să adauge o cântare', async () => {
    const { wrapper, router } = await renderAt('/cantari/nou')
    expect(router.currentRoute.value.name).toBe('autentificare')
    expect(router.currentRoute.value.query.inapoi).toBe('/cantari/nou')
    expect(wrapper.text()).toContain('Intră în cont ca să continui.')
  })

  it('nu deschide ecranul Aprobări fără contul de admin', async () => {
    const { router } = await renderAt('/admin')
    expect(router.currentRoute.value.name).toBe('autentificare')
  })

  it('respinge o parolă greșită pentru admin, fără să spună care câmp e greșit', async () => {
    const { wrapper, router } = await renderAt('/autentificare')
    await wrapper.find('input[type="email"]').setValue('admin@gmail.com')
    await wrapper.find('input[type="password"]').setValue('0000')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.find('[role="alert"]').text()).toBe('Email sau parolă greșită.')
    expect(router.currentRoute.value.name).toBe('autentificare')
  })

  it('utilizatorul trimite o cântare, adminul o aprobă, apoi o vede oricine', async () => {
    // 1. Cont nou din formular; după înregistrare revine la cântarea nouă.
    let { wrapper, router } = await renderAt('/cantari/nou')
    await buttonWithText(wrapper, 'Cont nou').trigger('click')
    await wrapper.find('input[autocomplete="name"]').setValue('Ana')
    await wrapper.find('input[type="email"]').setValue('ana@exemplu.ro')
    await wrapper.find('input[type="password"]').setValue('parola1')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('cantare-noua')
    expect(wrapper.text()).toContain('Cântarea ajunge la admin spre aprobare.')
    expect(saved('session.v2')).toBe('ana@exemplu.ro')
    expect(saved('accounts.v2').map((account) => account.email)).toContain('ana@exemplu.ro')

    await wrapper.find('input[type="text"]').setValue('Cântecul Anei')
    await wrapper.find('textarea').setValue('[G]Vers [D]nou')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('cantare')
    expect(wrapper.find('[role="status"]').text()).toContain('În așteptare.')
    const id = router.currentRoute.value.params.id

    // 2. Vizitatorul nu o vede nici în listă, nici prin link.
    useAuth().logout()
    ;({ wrapper } = await renderAt('/cantari'))
    expect(wrapper.text()).not.toContain('Cântecul Anei')
    ;({ wrapper } = await renderAt(`/cantari/${id}`))
    expect(wrapper.text()).toContain('Cântarea nu există')

    // 3. Adminul se conectează din formular și ajunge la Aprobări, cu numărul pe meniu.
    ;({ wrapper, router } = await renderAt('/autentificare'))
    await wrapper.find('input[type="email"]').setValue('admin@gmail.com')
    await wrapper.find('input[type="password"]').setValue('1234')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('admin')
    // Testele anterioare pot lăsa și alte cântări în așteptare: verificăm că numărul scade cu una.
    const waiting = () => Number(wrapper.find('nav').text().match(/(\d+) în așteptare/)?.[1] ?? 0)
    const before = waiting()
    expect(wrapper.find('nav').text()).toContain('Aprobări')
    expect(before).toBeGreaterThanOrEqual(1)
    expect(wrapper.text()).toContain('Trimisă de Ana (ana@exemplu.ro)')
    await wrapper.find('[aria-label="Aprobă „Cântecul Anei”"]').trigger('click')
    expect(wrapper.text()).not.toContain('Cântecul Anei')
    expect(waiting()).toBe(before - 1)
    expect(saved('songs.v1').find((song) => song.id === id).status).toBe('approved')

    // 4. După aprobare, vizitatorul o vede.
    useAuth().logout()
    ;({ wrapper } = await renderAt('/cantari'))
    expect(wrapper.text()).toContain('Cântecul Anei')
    expect(wrapper.text()).toContain('Publicată')
  })

  it('cântarea adăugată de admin e publicată direct', async () => {
    expect(useAuth().login({ email: 'admin@gmail.com', password: '1234' })).toEqual([])
    const { wrapper, router } = await renderAt('/cantari/nou')
    expect(wrapper.text()).toContain('Ești admin: cântarea se publică direct')
    await wrapper.find('input[type="text"]').setValue('Cântecul adminului')
    await wrapper.find('textarea').setValue('[C]Direct [G]publicat')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('cantare')
    expect(wrapper.find('[role="status"]').exists()).toBe(false)

    useAuth().logout()
    const visitor = await renderAt('/cantari')
    expect(visitor.wrapper.text()).toContain('Cântecul adminului')
  })

  it('ștergerea cere confirmare în dialog: Renunță păstrează cântarea, Șterge o elimină', async () => {
    expect(useAuth().login({ email: 'admin@gmail.com', password: '1234' })).toEqual([])
    const { wrapper, router } = await renderAt('/cantari/nou')
    await wrapper.find('input[type="text"]').setValue('De șters')
    await wrapper.find('textarea').setValue('[C]Un [G]vers')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('cantare')

    const dialog = () => wrapper.find('dialog')
    await wrapper.find('[aria-label="Șterge cântarea"]').trigger('click')
    expect(dialog().attributes('open')).toBeDefined()
    expect(dialog().text()).toContain('Ștergi „De șters”?')
    await buttonWithText(dialog(), 'Renunță').trigger('click')
    expect(dialog().exists()).toBe(false)
    expect(router.currentRoute.value.name).toBe('cantare')

    await wrapper.find('[aria-label="Șterge cântarea"]').trigger('click')
    await buttonWithText(dialog(), 'Șterge').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('cantari')
    expect(wrapper.text()).not.toContain('De șters')
  })

  it('la plecarea din Cântare nouă cu text nescris întreabă: Continuă rămâne, Renunță pleacă', async () => {
    expect(useAuth().register({ name: 'Mara', email: 'mara@exemplu.ro', password: 'parola1' })).toEqual([])
    const { wrapper, router } = await renderAt('/cantari/nou')
    const dialog = () => wrapper.find('dialog')
    await wrapper.find('input[type="text"]').setValue('Ciornă')
    await router.push('/acordor')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('cantare-noua')
    expect(dialog().text()).toContain('Renunți la cântare?')
    await buttonWithText(dialog(), 'Continuă să scrii').trigger('click')
    expect(dialog().exists()).toBe(false)
    expect(wrapper.find('input[type="text"]').element.value).toBe('Ciornă')

    await router.push('/acordor')
    await flushPromises()
    await buttonWithText(dialog(), 'Renunță la cântare').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('acordor')
  })

  it('adminul respinge o cântare din Aprobări doar după confirmare', async () => {
    expect(useAuth().register({ name: 'Dan', email: 'dan@exemplu.ro', password: 'parola1' })).toEqual([])
    useSongs().addSong({ title: 'Cântecul lui Dan', key: 'C', text: '[C]da' })
    useAuth().logout()
    expect(useAuth().login({ email: 'admin@gmail.com', password: '1234' })).toEqual([])
    const { wrapper } = await renderAt('/admin')
    const dialog = () => wrapper.find('dialog')
    await wrapper.find('[aria-label="Respinge „Cântecul lui Dan”"]').trigger('click')
    expect(dialog().text()).toContain('Respingi „Cântecul lui Dan”?')
    await buttonWithText(dialog(), 'Renunță').trigger('click')
    expect(wrapper.text()).toContain('Cântecul lui Dan')
    await wrapper.find('[aria-label="Respinge „Cântecul lui Dan”"]').trigger('click')
    await buttonWithText(dialog(), 'Respinge').trigger('click')
    expect(dialog().exists()).toBe(false)
    expect(wrapper.text()).not.toContain('Cântecul lui Dan')
  })

  it('un utilizator conectat care cere Aprobări vede că pagina e doar pentru admin', async () => {
    expect(useAuth().register({ name: 'Ion', email: 'ion@exemplu.ro', password: 'parola1' })).toEqual([])
    const { wrapper, router } = await renderAt('/admin')
    expect(router.currentRoute.value.name).toBe('autentificare')
    expect(wrapper.text()).toContain('Pagina cerută e doar pentru admin.')
    expect(wrapper.text()).toContain('Conectat ca')
    await buttonWithText(wrapper, 'Deconectare').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('cantari')
    expect(wrapper.find('nav').text()).toContain('Cont')
  })
})
