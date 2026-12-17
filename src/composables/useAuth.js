import { computed, ref, watch } from 'vue'
import {
  createAccount,
  findAccount,
  isStoredAccount,
  validateLogin,
  validateRegistration,
  verifyPassword,
} from '../lib/auth.js'
import { loadJson, saveJson } from '../lib/storage.js'

// Starea e la nivel de modul, ca la useSongs: navigarea, routerul și ecranele văd același utilizator.
const accounts = ref(loadJson('accounts.v1', [], (v) => Array.isArray(v) && v.every(isStoredAccount)))
// Sesiunea ține doar emailul. Rolul vine din cont, nu din sesiune.
const session = ref(loadJson('session.v1', null, (v) => v === null || typeof v?.email === 'string'))

watch(accounts, (value) => saveJson('accounts.v1', value), { deep: true })
watch(session, (value) => saveJson('session.v1', value))

// Utilizatorul conectat, fără sare și hash: { id, name, email, role } sau null pentru vizitator.
const currentUser = computed(() => {
  const account = session.value && findAccount(accounts.value, session.value.email)
  if (!account) return null
  const { id, name, email, role } = account
  return { id, name, email, role }
})
const isAdmin = computed(() => currentUser.value?.role === 'admin')

export function useAuth() {
  /** Întoarce lista de erori; o listă goală înseamnă că utilizatorul e conectat. */
  async function login({ email, password }) {
    const errors = validateLogin({ email, password })
    if (errors.length) return errors
    const account = findAccount(accounts.value, email)
    try {
      // Același mesaj pentru email necunoscut și parolă greșită: nu dezvăluim ce conturi există.
      if (!account || !(await verifyPassword(account, password))) return ['Email sau parolă greșită.']
    } catch (error) {
      return [error.message]
    }
    session.value = { email: account.email }
    return []
  }

  async function register({ name, email, password }) {
    const errors = validateRegistration({ name, email, password }, accounts.value)
    if (errors.length) return errors
    let account
    try {
      account = await createAccount({ name, email, password })
    } catch (error) {
      return [error.message]
    }
    // Hash-ul durează puțin; verificăm din nou ca două trimiteri rapide să nu creeze același cont de două ori.
    if (findAccount(accounts.value, account.email)) return ['Există deja un cont cu acest email.']
    accounts.value.push(account)
    session.value = { email: account.email }
    return []
  }

  function logout() {
    session.value = null
  }

  return { currentUser, isAdmin, login, register, logout }
}
