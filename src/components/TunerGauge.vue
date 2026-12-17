<script setup>
// Cadran în stilul unui VU-metru: scală de la -50 la +50 de cenți, acul fixat pe un ax sub scală.
// Pe capacul axului stau trei leduri: prea jos, acordat, prea sus. Fără citire, acul nu apare și ledurile sunt stinse.
const props = defineProps({
  cents: { type: Number, default: null },
  inTune: { type: Boolean, default: false },
})

const PIVOT = { x: 200, y: 200 }
const BASE = 150 // raza pe care stau gradațiile
const SWEEP = 60 // grade de o parte și de alta a verticalei, pentru ±50 de cenți
const CAP = 64 // raza capacului axului

function point(cents, radius) {
  const angle = ((cents / 50) * SWEEP * Math.PI) / 180
  return { x: PIVOT.x + radius * Math.sin(angle), y: PIVOT.y - radius * Math.cos(angle) }
}

function arc(from, to, radius) {
  const a = point(from, radius)
  const b = point(to, radius)
  return `M ${a.x} ${a.y} A ${radius} ${radius} 0 0 1 ${b.x} ${b.y}`
}

// O gradație la fiecare 2 cenți; cele de 10 sunt mai lungi, iar zero e cea mai lungă.
const ticks = []
for (let cents = -50; cents <= 50; cents += 2) {
  const major = cents % 10 === 0
  let inner = BASE
  let outer = major ? BASE + 11 : BASE + 6
  if (cents === 0) {
    inner = BASE - 4
    outer = BASE + 16
  }
  ticks.push({ cents, major, from: point(cents, inner), to: point(cents, outer) })
}

// Etichetele folosesc semnul minus tipografic.
const labels = [-50, -25, 0, 25, 50].map((cents) => ({
  cents,
  text: cents > 0 ? `+${cents}` : cents < 0 ? `−${-cents}` : '0',
  at: point(cents, BASE + 29),
}))

// Unghiul acului, în grade; abaterile peste ±50 de cenți rămân la capătul scalei.
function rotation() {
  const cents = Math.max(-50, Math.min(50, props.cents ?? 0))
  return (cents / 50) * SWEEP
}

// Ce led e aprins: null (nicio citire), 'tuned', 'flat' (prea jos) sau 'sharp' (prea sus).
function state() {
  if (props.cents === null) return null
  if (props.inTune) return 'tuned'
  return props.cents < 0 ? 'flat' : 'sharp'
}
const LED_OFF = 'var(--color-line-strong)'
</script>

<template>
  <svg
    viewBox="0 0 400 176"
    class="w-full"
    role="img"
    :aria-label="cents === null ? 'Nicio citire' : `Abatere ${Math.round(cents)} cenți`"
  >
    <!-- Zona în care coarda e acordată (±5 cenți). -->
    <path
      :d="arc(-5, 5, BASE - 8)"
      stroke="var(--color-tuned)"
      stroke-width="4"
      fill="none"
      :opacity="state() === 'tuned' ? 1 : 0.4"
    />
    <path
      :d="arc(-50, 50, BASE)"
      stroke="var(--color-line-strong)"
      stroke-width="1"
      fill="none"
    />
    <line
      v-for="tick in ticks"
      :key="tick.cents"
      :x1="tick.from.x"
      :y1="tick.from.y"
      :x2="tick.to.x"
      :y2="tick.to.y"
      :stroke="tick.cents === 0 ? 'var(--color-ink)' : tick.major ? 'var(--color-muted)' : 'var(--color-subtle)'"
      :stroke-width="tick.cents === 0 ? 2 : tick.major ? 1.5 : 1"
    />
    <text
      v-for="label in labels"
      :key="label.cents"
      :x="label.at.x"
      :y="label.at.y"
      text-anchor="middle"
      dominant-baseline="middle"
      font-size="14"
      class="font-sans tabular-nums"
      fill="var(--color-muted)"
    >
      {{ label.text }}
    </text>
    <g
      v-if="cents !== null"
      class="transition-transform duration-100 ease-out motion-reduce:transition-none"
      :style="{ transform: `rotate(${rotation()}deg)`, transformOrigin: `${PIVOT.x}px ${PIVOT.y}px` }"
    >
      <line
        :x1="PIVOT.x"
        :y1="PIVOT.y - CAP"
        :x2="PIVOT.x"
        :y2="PIVOT.y - BASE - 14"
        :stroke="state() === 'tuned' ? 'var(--color-tuned)' : 'var(--color-accent)'"
        stroke-width="2.5"
        stroke-linecap="round"
      />
    </g>
    <!-- Capacul axului, cu ledurile. -->
    <circle
      :cx="PIVOT.x"
      :cy="PIVOT.y"
      :r="CAP"
      fill="var(--color-elevated)"
      stroke="var(--color-line-strong)"
      stroke-width="1"
    />
    <path
      d="M 177 152 L 167 158 L 177 164 Z"
      :fill="state() === 'flat' ? 'var(--color-accent)' : 'none'"
      :stroke="state() === 'flat' ? 'var(--color-accent)' : LED_OFF"
      stroke-width="1.5"
      stroke-linejoin="round"
    />
    <circle
      cx="200"
      cy="158"
      r="5.5"
      :fill="state() === 'tuned' ? 'var(--color-tuned)' : 'none'"
      :stroke="state() === 'tuned' ? 'var(--color-tuned)' : LED_OFF"
      stroke-width="1.5"
    />
    <path
      d="M 223 152 L 233 158 L 223 164 Z"
      :fill="state() === 'sharp' ? 'var(--color-accent)' : 'none'"
      :stroke="state() === 'sharp' ? 'var(--color-accent)' : LED_OFF"
      stroke-width="1.5"
      stroke-linejoin="round"
    />
  </svg>
</template>
