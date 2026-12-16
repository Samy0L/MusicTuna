<script setup>
// Afișează versurile cu fiecare acord deasupra silabei lui.
// `lines` vine din parseChart(): [[{ chord, lyric }, ...], ...]
defineProps({
  lines: { type: Array, required: true },
  showChords: { type: Boolean, default: true },
  size: { type: String, default: 'md', validator: (value) => ['sm', 'md', 'lg'].includes(value) },
})

const SIZES = { sm: 'text-base', md: 'text-lg', lg: 'text-2xl' }
</script>

<template>
  <div
    class="space-y-3 leading-snug"
    :class="SIZES[size]"
  >
    <template
      v-for="(segments, row) in lines"
      :key="row"
    >
      <p
        v-if="segments.length === 0"
        class="h-4"
        aria-hidden="true"
      />
      <p
        v-else
        class="flex flex-wrap items-end"
      >
        <span
          v-for="(segment, index) in segments"
          :key="index"
          class="inline-flex flex-col"
        >
          <span
            v-if="showChords"
            class="min-h-[1.3em] pr-2 font-mono text-[0.85em] font-semibold text-accent"
          >{{ segment.chord ?? '' }}</span>
          <span class="whitespace-pre-wrap">{{ segment.lyric || ' ' }}</span>
        </span>
      </p>
    </template>
  </div>
</template>
