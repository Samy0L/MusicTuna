import { onBeforeUnmount, ref } from 'vue'

/**
 * Metronom cu Web Audio: clicurile sunt programate cu ~100 ms în avans pe ceasul
 * plăcii audio, deci ritmul rămâne stabil chiar dacă interfața întârzie.
 * `bpm` și `beatsPerBar` sunt ref-uri, citite la fiecare bătaie.
 */
export function useMetronome(bpm, beatsPerBar) {
  const running = ref(false)
  const currentBeat = ref(-1)
  const error = ref('')

  let context = null
  let timer = 0
  let nextTime = 0
  let beat = 0
  const pending = new Set()

  function click(time, accent) {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.frequency.value = accent ? 1600 : 1000
    gain.gain.setValueAtTime(0.0001, time)
    gain.gain.exponentialRampToValueAtTime(0.5, time + 0.002)
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.06)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(time)
    oscillator.stop(time + 0.07)
  }

  function schedule() {
    while (nextTime < context.currentTime + 0.1) {
      const index = beat % beatsPerBar.value
      click(nextTime, index === 0)
      // Indicatorul vizual se aprinde exact când se aude clicul.
      const id = setTimeout(() => {
        pending.delete(id)
        currentBeat.value = index
      }, Math.max(0, (nextTime - context.currentTime) * 1000))
      pending.add(id)
      nextTime += 60 / bpm.value
      beat++
    }
  }

  async function start() {
    if (running.value) return
    error.value = ''
    if (!window.AudioContext) {
      error.value = 'Browserul nu suportă Web Audio.'
      return
    }
    context ??= new AudioContext()
    await context.resume()
    beat = 0
    nextTime = context.currentTime + 0.05
    running.value = true
    schedule()
    timer = setInterval(schedule, 25)
  }

  function stop() {
    clearInterval(timer)
    pending.forEach(clearTimeout)
    pending.clear()
    running.value = false
    currentBeat.value = -1
  }

  onBeforeUnmount(() => {
    stop()
    context?.close()
  })

  return { running, currentBeat, error, start, stop }
}
