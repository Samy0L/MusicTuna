<script setup>
import AppIcon from './AppIcon.vue'

// tool: { id, title, description, icon, available, to }
defineProps({
  tool: { type: Object, required: true },
})
const emit = defineEmits(['open'])
</script>

<template>
  <article
    class="flex flex-col rounded-2xl border border-line bg-surface p-5"
    :class="tool.available ? '' : 'opacity-70'"
  >
    <div class="mb-4 flex items-center justify-between">
      <span
        class="grid size-12 place-items-center rounded-xl"
        :class="tool.available ? 'bg-accent/15 text-accent' : 'bg-elevated text-muted'"
      >
        <AppIcon :name="tool.icon" />
      </span>
      <span
        class="rounded-full px-2.5 py-1 text-xs font-medium"
        :class="tool.available ? 'bg-accent/15 text-accent' : 'bg-warn/15 text-warn'"
      >
        {{ tool.available ? 'Disponibil' : 'În lucru' }}
      </span>
    </div>
    <h2 class="text-lg font-semibold">
      {{ tool.title }}
    </h2>
    <p class="mt-1 flex-1 text-sm text-muted">
      {{ tool.description }}
    </p>
    <button
      type="button"
      class="mt-5 h-11 rounded-full text-sm font-semibold transition-colors"
      :class="tool.available ? 'bg-accent text-bg hover:bg-accent/85' : 'cursor-not-allowed border border-line text-muted'"
      :disabled="!tool.available"
      @click="emit('open', tool)"
    >
      {{ tool.available ? 'Deschide' : 'Indisponibil momentan' }}
    </button>
  </article>
</template>
