import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from './composables/useAuth.js'
import AdminView from './views/AdminView.vue'
import LoginView from './views/LoginView.vue'
import MetronomeView from './views/MetronomeView.vue'
import NotFoundView from './views/NotFoundView.vue'
import SongNewView from './views/SongNewView.vue'
import SongsView from './views/SongsView.vue'
import SongView from './views/SongView.vue'
import ToolsView from './views/ToolsView.vue'
import TunerView from './views/TunerView.vue'

// Fiecare ecran are ruta lui. `meta.title` devine titlul tabului din browser.
// `meta.requiresAuth`: cere un cont conectat. `meta.requiresAdmin`: cere contul de admin.
export const routes = [
  { path: '/', redirect: '/acordor' },
  { path: '/acordor', name: 'acordor', component: TunerView, meta: { title: 'Acordor' } },
  { path: '/cantari', name: 'cantari', component: SongsView, meta: { title: 'Cântări' } },
  {
    path: '/cantari/nou',
    name: 'cantare-noua',
    component: SongNewView,
    meta: { title: 'Cântare nouă', requiresAuth: true },
  },
  {
    path: '/cantari/:id',
    name: 'cantare',
    component: SongView,
    props: true, // parametrul :id ajunge în componentă ca prop
    meta: { title: 'Cântare' },
  },
  { path: '/instrumente', name: 'instrumente', component: ToolsView, meta: { title: 'Instrumente' } },
  { path: '/instrumente/metronom', name: 'metronom', component: MetronomeView, meta: { title: 'Metronom' } },
  { path: '/autentificare', name: 'autentificare', component: LoginView, meta: { title: 'Autentificare' } },
  { path: '/admin', name: 'admin', component: AdminView, meta: { title: 'Aprobări', requiresAdmin: true } },
  { path: '/:pathMatch(.*)*', name: 'negasit', component: NotFoundView, meta: { title: 'Pagină negăsită' } },
]

export function createAppRouter(history = createWebHistory(import.meta.env.BASE_URL)) {
  const router = createRouter({
    history,
    routes,
    scrollBehavior: () => ({ top: 0 }),
  })

  // Fără contul potrivit, ecranul cerut trimite la autentificare (?inapoi=) și revine acolo după login.
  router.beforeEach((to) => {
    const { currentUser, isAdmin } = useAuth()
    const login = { name: 'autentificare', query: { inapoi: to.fullPath } }
    if (to.meta.requiresAdmin && !isAdmin.value) return login
    if (to.meta.requiresAuth && !currentUser.value) return login
  })

  router.afterEach((to) => {
    document.title = `${to.meta.title} · MusicTuna`
  })
  return router
}
