import { onBeforeUnmount, ref, watch } from 'vue'

/**
 * Metronom cu Web Audio: la fiecare bătaie, setInterval cântă un clic scurt.
 * `bpm` și `beatsPerBar` sunt ref-uri; dacă tempoul se schimbă în timp ce cântă, intervalul repornește.
 */
export function useMetronome(bpm, beatsPerBar) {
  const running = ref(false)
  const currentBeat = ref(-1) // timpul aprins în măsură; -1 când metronomul e oprit
  const error = ref('')

  let context = null
  let timer = 0
  let beat = 0

  // Un clic: un ton scurt care se stinge în 60 ms. Primul timp din măsură e mai înalt (1600 Hz).
  function click(accent) {
    const time = context.currentTime
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.frequency.value = accent ? 1600 : 1000
    gain.gain.setValueAtTime(0.0001, time)
    gain.gain.exponentialRampToValueAtTime(0.5, time + 0.002)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.06)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start(time)
    oscillator.stop(time + 0.07)
  }

  function tick() {
    currentBeat.value = beat % beatsPerBar.value
    click(currentBeat.value === 0)
    beat++
  }

  function start() {
    if (running.value) return
    error.value = ''
    if (!window.AudioContext) {
      error.value = 'Browserul nu suportă Web Audio.'
      return
    }
    if (!context) context = new AudioContext()
    context.resume()
    beat = 0
    running.value = true
    tick()
    timer = setInterval(tick, 60000 / bpm.value)
  }

  function stop() {
    clearInterval(timer)
    running.value = false
    currentBeat.value = -1
  }

  watch(bpm, () => {
    if (!running.value) return
    clearInterval(timer)
    timer = setInterval(tick, 60000 / bpm.value)
  })

  onBeforeUnmount(() => {
    stop()
    if (context) context.close()
  })

  return { running, currentBeat, error, start, stop }
}
