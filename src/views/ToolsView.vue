<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import PageHeader from '../components/PageHeader.vue'
import ToolCard from '../components/ToolCard.vue'

const router = useRouter()

// Instrumentele marcate „În lucru” nu sunt implementate: nu simulăm rezultate.
const tools = ref([
  {
    id: 'metronom',
    title: 'Metronom',
    description: 'Tempo între 40 și 220 BPM, accent pe primul timp și tap tempo.',
    icon: 'metronome',
    available: true,
    to: '/instrumente/metronom',
  },
  {
    id: 'transpozitor',
    title: 'Transpozitor',
    description: 'Schimbă tonalitatea oricărei cântări, cu acordurile scrise corect.',
    icon: 'transpose',
    available: true,
    to: '/cantari',
  },
  {
    id: 'acordor',
    title: 'Acordor',
    description: 'Acordează chitara cu microfonul, în cinci acordaje.',
    icon: 'gauge',
    available: true,
    to: '/acordor',
  },
  {
    id: 'detectare',
    title: 'Detectare acorduri',
    description: 'Recunoașterea acordurilor dintr-o înregistrare. Nu este implementată încă.',
    icon: 'wave',
    available: false,
  },
  {
    id: 'armonizare',
    title: 'Armonizare',
    description: 'Sugestii de acorduri pentru o melodie. Nu este implementată încă.',
    icon: 'wand',
    available: false,
  },
  {
    id: 'partitura',
    title: 'Audio în partitură',
    description: 'Transcrierea unei melodii în notație muzicală. Nu este implementată încă.',
    icon: 'sheet',
    available: false,
  },
])

const onlyAvailable = ref(false)

function openTool(tool) {
  router.push(tool.to)
}
</script>

<template>
  <PageHeader
    title="Instrumente"
    subtitle="Unelte pentru repetiții și pentru cântările tale"
  >
    <template #actions>
      <label class="flex h-11 items-center gap-3">
        <span class="text-sm text-muted">Doar disponibile</span>
        <input
          v-model="onlyAvailable"
          type="checkbox"
          class="switch"
        >
      </label>
    </template>
  </PageHeader>

  <ul class="border-t border-line">
    <template
      v-for="tool in tools"
      :key="tool.id"
    >
      <li v-if="!onlyAvailable || tool.available">
        <ToolCard
          :tool="tool"
          @open="openTool"
        />
      </li>
    </template>
  </ul>
</template>
