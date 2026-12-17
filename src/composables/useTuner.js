import { onBeforeUnmount, ref } from 'vue'
import { estimatePitch, inputLevel, PitchTracker } from '../lib/pitch.js'

// Mesaje pentru erorile reale pe care le dă getUserMedia.
function describeError(error) {
  switch (error.name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'Accesul la microfon a fost refuzat. Permite-l din setările browserului și încearcă din nou.'
    case 'NotFoundError':
      return 'Nu am găsit niciun microfon conectat.'
    case 'NotReadableError':
      return 'Microfonul este folosit de altă aplicație.'
    default:
      return 'Microfonul nu a putut fi pornit.'
  }
}

/**
 * Captură reală de la microfon (Web Audio API) + detecție YIN pe fiecare cadru.
 * Nu există valori simulate: dacă nu se aude nimic, `reading` rămâne null.
 */
export function useTuner() {
  const status = ref('idle') // idle | starting | listening | error
  const error = ref('')
  const reading = ref(null) // { frequency, periodicity, rms }
  const holding = ref(false)
  // Nivelul microfonului, 0–1. Scade treptat, ca indicatorul să nu pâlpâie între cadre.
  const level = ref(0)

  let context = null
  let stream = null
  let analyser = null
  let buffer = null
  let frame = 0
  let lastTime = 0
  let session = 0 // crește la fiecare oprire; o pornire începută înainte devine invalidă
  const tracker = new PitchTracker()

  function analyse(time) {
    analyser.getFloatTimeDomainData(buffer)
    const seconds = lastTime ? (time - lastTime) / 1000 : 0
    lastTime = time
    level.value = Math.max(inputLevel(buffer), level.value * 0.85)
    reading.value = tracker.update(estimatePitch(buffer, context.sampleRate), seconds)
    holding.value = tracker.holding
    frame = requestAnimationFrame(analyse)
  }

  async function start() {
    if (status.value === 'listening' || status.value === 'starting') return
    error.value = ''
    if (!navigator.mediaDevices || !window.AudioContext) {
      status.value = 'error'
      error.value = 'Browserul nu permite accesul la microfon. Deschide aplicația prin HTTPS sau localhost.'
      return
    }
    status.value = 'starting'
    const current = ++session
    try {
      // Fără filtrele pentru apeluri video: ele distorsionează tonul instrumentului.
      const media = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      })
      if (current !== session) {
        // Utilizatorul a apăsat Stop cât timp browserul cerea permisiunea.
        media.getTracks().forEach((track) => track.stop())
        return
      }
      stream = media
      context = new AudioContext()
      analyser = context.createAnalyser()
      analyser.fftSize = 4096
      context.createMediaStreamSource(stream).connect(analyser)
      buffer = new Float32Array(analyser.fftSize)
      tracker.reset()
      lastTime = 0
      status.value = 'listening'
      frame = requestAnimationFrame(analyse)
    } catch (cause) {
      if (current !== session) return
      release()
      status.value = 'error'
      error.value = describeError(cause)
    }
  }

  // Oprește tot: bucla de analiză, pistele microfonului și contextul audio.
  function release() {
    cancelAnimationFrame(frame)
    if (stream) stream.getTracks().forEach((track) => track.stop())
    if (context) context.close()
    stream = null
    context = null
    analyser = null
    buffer = null
    tracker.reset()
    reading.value = null
    holding.value = false
    level.value = 0
  }

  function stop() {
    session++
    release()
    status.value = 'idle'
  }

  // Când pagina trece în fundal sau componenta dispare, eliberăm microfonul.
  function onVisibility() {
    if (document.hidden && status.value === 'listening') stop()
  }
  document.addEventListener('visibilitychange', onVisibility)
  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', onVisibility)
    session++
    release()
  })

  return { status, error, reading, holding, level, start, stop }
}
