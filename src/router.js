import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from './composables/useAuth.js'
import TunerView from './views/TunerView.vue'

// Fiecare ecran are ruta lui. `meta.title` devine titlul tabului din browser.
// Ecranele, în afară de acordor, se încarcă la cerere (fișiere JS separate).
// `meta.requiresAuth`: cere un cont conectat. `meta.requiresAdmin`: cere contul de admin.
export const routes = [
  { path: '/', redirect: '/acordor' },
  { path: '/acordor', name: 'acordor', component: TunerView, meta: { title: 'Acordor' } },
  { path: '/cantari', name: 'cantari', component: () => import('./views/SongsView.vue'), meta: { title: 'Cântări' } },
  {
    path: '/cantari/nou',
    name: 'cantare-noua',
    component: () => import('./views/SongNewView.vue'),
    meta: { title: 'Cântare nouă', requiresAuth: true },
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
    path: '/autentificare',
    name: 'autentificare',
    component: () => import('./views/LoginView.vue'),
    // ?inapoi=/cantari/nou: unde revii după login. Ajunge în componentă ca prop, ca :id.
    props: (route) => ({ redirect: typeof route.query.inapoi === 'string' ? route.query.inapoi : '' }),
    meta: { title: 'Autentificare' },
  },
  {
    path: '/admin',
    name: 'admin',
    component: () => import('./views/AdminView.vue'),
    meta: { title: 'Aprobări', requiresAdmin: true },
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
  // Fără contul potrivit, ecranul cerut trimite la autentificare și revine acolo după login.
  router.beforeEach((to) => {
    const { currentUser, isAdmin } = useAuth()
    const allowed = to.meta.requiresAdmin ? isAdmin.value : !to.meta.requiresAuth || Boolean(currentUser.value)
    if (!allowed) return { name: 'autentificare', query: { inapoi: to.fullPath } }
  })
  router.afterEach((to) => {
    document.title = `${to.meta.title} · MusicTuna`
  })
  return router
}
