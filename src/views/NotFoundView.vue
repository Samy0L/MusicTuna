<script setup>
import { useRouter } from 'vue-router'
import EmptyState from '../components/EmptyState.vue'

const router = useRouter()
</script>

<template>
  <EmptyState
    class="mt-10"
    title="Pagina nu există"
    message="Linkul este greșit sau pagina a fost mutată."
    action-label="Mergi la acordor"
    @action="router.push('/acordor')"
  />
</template>
