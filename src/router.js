import { createRouter, createWebHistory } from 'vue-router'
import TunerView from './views/TunerView.vue'

// Fiecare ecran are ruta lui. `meta.title` devine titlul tabului din browser.
// Ecranele, în afară de acordor, se încarcă la cerere (fișiere JS separate).
export const routes = [
  { path: '/', redirect: '/acordor' },
  { path: '/acordor', name: 'acordor', component: TunerView, meta: { title: 'Acordor' } },
  { path: '/cantari', name: 'cantari', component: () => import('./views/SongsView.vue'), meta: { title: 'Cântări' } },
  {
    path: '/cantari/nou',
    name: 'cantare-noua',
    component: () => import('./views/SongNewView.vue'),
    meta: { title: 'Cântare nouă' },
  },
  {
    path: '/cantari/:id',
    name: 'cantare',
    component: () => import('./views/SongView.vue'),
    props: true, // parametrul :id ajunge în componentă ca prop
    meta: { title: 'Cântare' },
  },
  {
    path: '/instrumente',
    name: 'instrumente',
    component: () => import('./views/ToolsView.vue'),
    meta: { title: 'Instrumente' },
  },
  {
    path: '/instrumente/metronom',
    name: 'metronom',
    component: () => import('./views/MetronomeView.vue'),
    meta: { title: 'Metronom' },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'negasit',
    component: () => import('./views/NotFoundView.vue'),
    meta: { title: 'Pagină negăsită' },
  },
]

export function createAppRouter(history = createWebHistory(import.meta.env.BASE_URL)) {
  const router = createRouter({
    history,
    routes,
    scrollBehavior: () => ({ top: 0 }),
  })
  router.afterEach((to) => {
    document.title = `${to.meta.title} · MusicTuna`
  })
  return router
}
