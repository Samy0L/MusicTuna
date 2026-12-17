// Teste pentru componente: verifică props (ce afișează) și emits (ce evenimente trimit părintelui).
import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import ApprovalCard from '../src/components/ApprovalCard.vue'
import ChipGroup from '../src/components/ChipGroup.vue'
import ChordSheet from '../src/components/ChordSheet.vue'
import ConfirmDialog from '../src/components/ConfirmDialog.vue'
import EmptyState from '../src/components/EmptyState.vue'
import KeyPicker from '../src/components/KeyPicker.vue'
import PageHeader from '../src/components/PageHeader.vue'
import SearchInput from '../src/components/SearchInput.vue'
import SongCard from '../src/components/SongCard.vue'
import StringButton from '../src/components/StringButton.vue'
import ToolCard from '../src/components/ToolCard.vue'
import TunerGauge from '../src/components/TunerGauge.vue'
import { useConfirm } from '../src/composables/useConfirm.js'
import { DEMO_SONGS } from '../src/lib/songs.js'
import { parseChart } from '../src/lib/theory.js'

describe('SongCard', () => {
  const song = DEMO_SONGS[0]

  it('afișează titlul, tonalitatea și primul vers', () => {
    const wrapper = mount(SongCard, { props: { song } })
    expect(wrapper.text()).toContain('Lumina dimineții')
    expect(wrapper.text()).toContain('Vine ziua peste deal')
    expect(wrapper.text()).toContain('Demo')
  })

  it('emite open și toggle-favorite cu id-ul cântării', async () => {
    const wrapper = mount(SongCard, { props: { song, favorite: true } })
    const [open, heart] = wrapper.findAll('button')
    await open.trigger('click')
    await heart.trigger('click')
    expect(wrapper.emitted('open')).toEqual([[song.id]])
    expect(wrapper.emitted('toggle-favorite')).toEqual([[song.id]])
    expect(heart.attributes('aria-pressed')).toBe('true')
  })

  it('afișează eticheta primită de la părinte, cu culoarea ei', () => {
    const wrapper = mount(SongCard, { props: { song, badge: { label: 'În așteptare', tone: 'warn' } } })
    const badge = wrapper.find('.badge')
    expect(badge.text()).toBe('În așteptare')
    expect(badge.classes()).toContain('text-warn')
  })
})

describe('ApprovalCard', () => {
  const song = {
    id: 'c-1',
    title: 'Cântec trimis',
    key: 'G',
    text: '[G]Primul [D]vers',
    authorName: 'Ana',
    authorEmail: 'ana@exemplu.ro',
    createdAt: '2026-12-16T10:00:00Z',
  }

  it('afișează titlul, autorul și primul vers', () => {
    const wrapper = mount(ApprovalCard, { props: { song } })
    expect(wrapper.text()).toContain('Cântec trimis')
    expect(wrapper.text()).toContain('Trimisă de Ana (ana@exemplu.ro)')
    expect(wrapper.text()).toContain('Primul vers')
  })

  it('emite open, approve și reject cu id-ul cântării, fără să modifice cântarea', async () => {
    const wrapper = mount(ApprovalCard, { props: { song } })
    await wrapper.find('button').trigger('click')
    await wrapper.find('[aria-label="Aprobă „Cântec trimis”"]').trigger('click')
    await wrapper.find('[aria-label="Respinge „Cântec trimis”"]').trigger('click')
    expect(wrapper.emitted('open')).toEqual([['c-1']])
    expect(wrapper.emitted('approve')).toEqual([['c-1']])
    expect(wrapper.emitted('reject')).toEqual([['c-1']])
    expect(song).not.toHaveProperty('status')
  })
})

describe('ChipGroup', () => {
  it('marchează opțiunea curentă și emite update:modelValue', async () => {
    const options = [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
    ]
    const wrapper = mount(ChipGroup, { props: { options, modelValue: 'a', label: 'Test' } })
    const buttons = wrapper.findAll('button')
    expect(buttons[0].attributes('aria-pressed')).toBe('true')
    await buttons[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['b']])
  })
})

describe('SearchInput', () => {
  it('emite textul scris și arată butonul de ștergere doar când există text', async () => {
    const wrapper = mount(SearchInput, { props: { modelValue: '' } })
    expect(wrapper.find('button').exists()).toBe(false)
    await wrapper.find('input').setValue('drum')
    expect(wrapper.emitted('update:modelValue')).toEqual([['drum']])
    await wrapper.setProps({ modelValue: 'drum' })
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('update:modelValue')[1]).toEqual([''])
  })
})

describe('KeyPicker', () => {
  it('urcă și coboară cu un semiton', async () => {
    const wrapper = mount(KeyPicker, { props: { modelValue: 'C' } })
    await wrapper.find('[aria-label="Urcă un semiton"]').trigger('click')
    await wrapper.find('[aria-label="Coboară un semiton"]').trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['Db'], ['B']])
  })

  it('oferă tonalitățile modului și arată distanța față de original', async () => {
    const wrapper = mount(KeyPicker, { props: { modelValue: 'Bm', originalKey: 'Am' } })
    expect(wrapper.findAll('option')).toHaveLength(12)
    expect(wrapper.text()).toContain('+2 semitonuri')
    await wrapper.find('select').setValue('Em')
    expect(wrapper.emitted('update:modelValue')).toEqual([['Em']])
  })
})

describe('StringButton', () => {
  it('emite numărul coardei', async () => {
    const wrapper = mount(StringButton, { props: { note: 'E', octave: 2, number: 6 } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('select')).toEqual([[6]])
    expect(wrapper.attributes('aria-label')).toBe('Coarda 6: E2')
  })

  it('evidențiază coarda auzită în modul Auto, fără clase de culoare în conflict', () => {
    const detected = mount(StringButton, { props: { note: 'A', octave: 2, number: 5, detected: true } })
    expect(detected.classes()).toContain('border-accent')
    expect(detected.classes()).not.toContain('border-line')
  })
})

describe('ToolCard', () => {
  it('emite open doar pentru instrumentele disponibile', async () => {
    const tool = { id: 'm', title: 'Metronom', description: 'd', icon: 'metronome', available: true }
    const available = mount(ToolCard, { props: { tool } })
    await available.find('button').trigger('click')
    expect(available.emitted('open')).toEqual([[tool]])

    const locked = mount(ToolCard, { props: { tool: { ...tool, available: false } } })
    expect(locked.find('button').attributes('disabled')).toBeDefined()
    expect(locked.text()).toContain('În lucru')
  })
})

describe('EmptyState', () => {
  it('arată butonul doar dacă primește actionLabel și emite action', async () => {
    expect(mount(EmptyState, { props: { title: 'Gol' } }).find('button').exists()).toBe(false)
    const wrapper = mount(EmptyState, { props: { title: 'Gol', actionLabel: 'Resetează' } })
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('action')).toHaveLength(1)
  })
})

describe('ChordSheet', () => {
  const lines = parseChart('[C]Vine ziua [G]peste deal\n\n[Am]alt rând')

  it('pune acordurile deasupra versurilor', () => {
    const wrapper = mount(ChordSheet, { props: { lines } })
    const chords = wrapper.findAll('.chord').map((node) => node.text())
    expect(chords).toEqual(['C', 'G', 'Am'])
    expect(wrapper.text()).toContain('Vine ziua')
  })

  it('ascunde acordurile când showChords e false', () => {
    const wrapper = mount(ChordSheet, { props: { lines, showChords: false } })
    expect(wrapper.findAll('.chord')).toHaveLength(0)
  })
})

describe('TunerGauge', () => {
  it('nu desenează acul fără citire reală', () => {
    const idle = mount(TunerGauge, { props: { cents: null } })
    expect(idle.attributes('aria-label')).toBe('Nicio citire')
    expect(idle.find('g[style]').exists()).toBe(false)
    const live = mount(TunerGauge, { props: { cents: -12.4 } })
    expect(live.attributes('aria-label')).toBe('Abatere -12 cenți')
    expect(live.find('g[style]').exists()).toBe(true)
  })
})

describe('PageHeader', () => {
  it('afișează titlul și, opțional, linkul înapoi', () => {
    const stubs = { RouterLink: RouterLinkStub }
    expect(mount(PageHeader, { props: { title: 'Cântări' }, global: { stubs } }).findComponent(RouterLinkStub).exists()).toBe(false)
    const wrapper = mount(PageHeader, { props: { title: 'Cântare', backTo: '/cantari' }, global: { stubs } })
    expect(wrapper.findComponent(RouterLinkStub).props('to')).toBe('/cantari')
  })
})

describe('ConfirmDialog', () => {
  const props = { open: true, title: 'Ștergi „Seară liniștită”?', message: 'Nu se poate anula.', confirmLabel: 'Șterge' }

  it('se deschide din prop-ul open și afișează textele', async () => {
    const wrapper = mount(ConfirmDialog, { props, attachTo: document.body })
    await flushPromises()
    expect(wrapper.find('dialog').attributes('open')).toBeDefined()
    expect(wrapper.text()).toContain('Ștergi „Seară liniștită”?')
    expect(wrapper.text()).toContain('Nu se poate anula.')
    await wrapper.setProps({ open: false })
    await flushPromises()
    expect(wrapper.find('dialog').attributes('open')).toBeUndefined()
    wrapper.unmount()
  })

  it('emite cancel din primul buton și confirm din al doilea', async () => {
    const wrapper = mount(ConfirmDialog, { props })
    const [cancel, confirm] = wrapper.findAll('button')
    expect(cancel.text()).toBe('Renunță')
    expect(confirm.classes()).toContain('btn-danger')
    await cancel.trigger('click')
    await confirm.trigger('click')
    expect(wrapper.emitted('cancel')).toHaveLength(1)
    expect(wrapper.emitted('confirm')).toHaveLength(1)
  })

  it('Escape (evenimentul cancel al dialogului) înseamnă Renunță', async () => {
    const wrapper = mount(ConfirmDialog, { props: { ...props, tone: 'primary' } })
    expect(wrapper.findAll('button')[1].classes()).toContain('btn-primary')
    await wrapper.find('dialog').trigger('cancel')
    expect(wrapper.emitted('cancel')).toHaveLength(1)
  })
})

describe('useConfirm', () => {
  it('întoarce o promisiune rezolvată cu răspunsul utilizatorului', async () => {
    const { request, confirm, answer } = useConfirm()
    const pending = confirm({ title: 'Ștergi?' })
    expect(request.value.title).toBe('Ștergi?')
    expect(request.value.confirmLabel).toBe('Confirmă')
    answer(true)
    expect(await pending).toBe(true)
    expect(request.value).toBeNull()
  })

  it('o cerere nouă o închide pe cea veche ca refuz', async () => {
    const { request, confirm, answer } = useConfirm()
    const first = confirm({ title: 'Prima' })
    const second = confirm({ title: 'A doua' })
    expect(await first).toBe(false)
    expect(request.value.title).toBe('A doua')
    answer(false)
    expect(await second).toBe(false)
  })
})
