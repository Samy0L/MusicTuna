<script setup>
import AppIcon from './AppIcon.vue'

// Un rând din lista de instrumente: iconița, numele, descrierea, starea și butonul.
// tool: { id, title, description, icon, available, to }
defineProps({
  tool: { type: Object, required: true },
})
const emit = defineEmits(['open'])
</script>

<template>
  <article class="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-x-3 border-b border-line py-4 sm:gap-x-4">
    <span
      class="grid size-10 place-items-center rounded-[var(--radius-control)] border"
      :class="tool.available ? 'border-line-strong text-accent' : 'border-line text-subtle'"
    >
      <AppIcon
        :name="tool.icon"
        :size="20"
      />
    </span>
    <div class="min-w-0">
      <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
        <h2
          class="text-base font-semibold"
          :class="tool.available ? '' : 'text-muted'"
        >
          {{ tool.title }}
        </h2>
        <span
          v-if="!tool.available"
          class="badge bg-elevated text-muted"
        >
          În lucru
        </span>
      </div>
      <p class="mt-0.5 text-sm text-muted">
        {{ tool.description }}
      </p>
    </div>
    <button
      type="button"
      :class="tool.available ? 'btn-secondary max-sm:px-3' : 'h-9 cursor-not-allowed text-[13px] text-subtle sm:h-11 sm:px-4 sm:text-sm'"
      :disabled="!tool.available"
      @click="emit('open', tool)"
    >
      {{ tool.available ? 'Deschide' : 'Indisponibil' }}
    </button>
  </article>
</template>
