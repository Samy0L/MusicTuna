<script setup>
import { computed } from 'vue'

// Cadran semicircular de la -50 la +50 de cenți. Fără citire, acul nu apare.
const props = defineProps({
  cents: { type: Number, default: null },
  inTune: { type: Boolean, default: false },
})

const CENTER = { x: 120, y: 120 }
const RADIUS = 96

// -50 cenți = stânga (180°), 0 = sus, +50 = dreapta.
function point(cents, radius) {
  const angle = Math.PI * (1 - (cents + 50) / 100)
  return { x: CENTER.x + radius * Math.cos(angle), y: CENTER.y - radius * Math.sin(angle) }
}

function arc(from, to) {
  const a = point(from, RADIUS)
  const b = point(to, RADIUS)
  return `M ${a.x} ${a.y} A ${RADIUS} ${RADIUS} 0 0 1 ${b.x} ${b.y}`
}

const ZONES = [
  { from: -50, to: -20, color: 'var(--color-danger)' },
  { from: -20, to: -5, color: 'var(--color-warn)' },
  { from: -5, to: 5, color: 'var(--color-accent)' },
  { from: 5, to: 20, color: 'var(--color-warn)' },
  { from: 20, to: 50, color: 'var(--color-danger)' },
]

const ticks = Array.from({ length: 11 }, (_, i) => {
  const cents = -50 + i * 10
  return { cents, inner: point(cents, RADIUS - 18), outer: point(cents, RADIUS - 8), label: point(cents, RADIUS - 32) }
})

const rotation = computed(() => (Math.max(-50, Math.min(50, props.cents ?? 0)) / 50) * 90)
</script>

<template>
  <svg
    viewBox="0 0 240 140"
    class="w-full max-w-md"
    role="img"
    :aria-label="cents === null ? 'Nicio citire' : `Abatere ${Math.round(cents)} cenți`"
  >
    <path
      v-for="zone in ZONES"
      :key="zone.from"
      :d="arc(zone.from, zone.to)"
      :stroke="zone.color"
      stroke-width="10"
      fill="none"
      :opacity="cents === null ? 0.25 : 0.9"
    />
    <g
      v-for="tick in ticks"
      :key="tick.cents"
    >
      <line
        :x1="tick.inner.x"
        :y1="tick.inner.y"
        :x2="tick.outer.x"
        :y2="tick.outer.y"
        stroke="var(--color-muted)"
        :stroke-width="tick.cents === 0 ? 2.5 : 1.2"
      />
      <text
        v-if="tick.cents % 25 === 0"
        :x="tick.label.x"
        :y="tick.label.y"
        text-anchor="middle"
        dominant-baseline="middle"
        font-size="9"
        fill="var(--color-muted)"
      >
        {{ tick.cents > 0 ? '+' : '' }}{{ tick.cents }}
      </text>
    </g>
    <g
      v-if="cents !== null"
      class="transition-transform duration-150 ease-out"
      :style="{ transform: `rotate(${rotation}deg)`, transformOrigin: `${CENTER.x}px ${CENTER.y}px` }"
    >
      <line
        :x1="CENTER.x"
        :y1="CENTER.y"
        :x2="CENTER.x"
        :y2="CENTER.y - RADIUS + 14"
        :stroke="inTune ? 'var(--color-accent)' : 'var(--color-ink)'"
        stroke-width="3"
        stroke-linecap="round"
      />
    </g>
    <circle
      :cx="CENTER.x"
      :cy="CENTER.y"
      r="6"
      :fill="inTune ? 'var(--color-accent)' : 'var(--color-elevated)'"
      stroke="var(--color-line)"
    />
  </svg>
</template>
