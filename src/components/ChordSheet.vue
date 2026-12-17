<script setup>
// Afișează versurile cu fiecare acord deasupra silabei lui.
// `lines` vine din parseChart(): [[{ chord, lyric }, ...], ...]
// Versurile sunt în Edwin (serif), acordurile în Atkinson îngroșat, în accent, ca să se deosebească dintr-o privire.
defineProps({
  lines: { type: Array, required: true },
  showChords: { type: Boolean, default: true },
  size: { type: String, default: 'md', validator: (value) => ['sm', 'md', 'lg'].includes(value) },
})

const SIZES = { sm: 'text-[1.0625rem]', md: 'text-[1.25rem]', lg: 'text-[1.625rem]' }
</script>

<template>
  <div
    class="space-y-2.5 font-serif leading-normal"
    :class="SIZES[size]"
  >
    <template
      v-for="(segments, row) in lines"
      :key="row"
    >
      <p
        v-if="segments.length === 0"
        class="h-3"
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
            class="chord min-h-[1.25em] pr-2 text-[0.78em] leading-tight"
          >{{ segment.chord ?? '' }}</span>
          <span class="whitespace-pre-wrap">{{ segment.lyric || ' ' }}</span>
        </span>
      </p>
    </template>
  </div>
</template>
