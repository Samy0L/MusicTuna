// Teste de integrare: aplicația completă cu routerul real (istoric în memorie, fără browser).
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory } from 'vue-router'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../src/App.vue'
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

beforeEach(() => {
  document.body.innerHTML = ''
  // jsdom nu implementează derularea; routerul o cere la fiecare navigare (scrollBehavior).
  window.scrollTo = () => {}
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
    await wrapper.find('button.text-accent').trigger('click')
    expect(chords()[0]).toBe('C')
  })

  it('creează o cântare nouă, validează acordurile și o deschide după salvare', async () => {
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
    await wrapper.findAll('[aria-pressed]').find((b) => b.text() === '3/4').trigger('click')
    expect(wrapper.findAll('[aria-hidden="true"] > span')).toHaveLength(3)
  })
})

describe('Cântare: ștergere', () => {
  it('ștergerea cere confirmare în dialog: Renunță păstrează cântarea, Șterge o elimină', async () => {
    const { wrapper, router } = await renderAt('/cantari/nou')
    await wrapper.find('input[type="text"]').setValue('De șters')
    await wrapper.find('textarea').setValue('[C]Un [G]vers')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('cantare')

    const dialog = () => wrapper.find('dialog')
    await wrapper.find('[aria-label="Șterge cântarea"]').trigger('click')
    await flushPromises()
    expect(dialog().attributes('open')).toBeDefined()
    expect(dialog().text()).toContain('Ștergi „De șters”?')
    await buttonWithText(dialog(), 'Renunță').trigger('click')
    await flushPromises()
    expect(dialog().attributes('open')).toBeUndefined()
    expect(router.currentRoute.value.name).toBe('cantare')

    await wrapper.find('[aria-label="Șterge cântarea"]').trigger('click')
    await flushPromises()
    await buttonWithText(dialog(), 'Șterge').trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.name).toBe('cantari')
    expect(wrapper.text()).not.toContain('De șters')
  })
})
