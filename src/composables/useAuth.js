import { ref } from 'vue'
import { checkLogin, createAccount, findAccount, validateLogin, validateRegistration } from '../lib/auth.js'
import { loadJson, saveJson } from '../lib/storage.js'

// Starea e la nivel de modul, ca la useSongs: navigarea, routerul și ecranele văd același utilizator.
// Cheile au „v2”: conturile din versiunea veche aveau parola sub formă de hash și nu se mai potrivesc.
const accounts = ref(loadJson('accounts.v2', []))
// Sesiunea ține doar emailul utilizatorului conectat (sau null pentru vizitator).
const sessionEmail = ref(loadJson('session.v2', null))

// Utilizatorul conectat, fără parolă: { name, email, role } sau null.
// E o funcție: Vue o apelează din nou la fiecare redesenare, deci ecranele se actualizează la login și logout.
function currentUser() {
  if (!sessionEmail.value) return null
  const account = findAccount(accounts.value, sessionEmail.value)
  if (!account) return null
  return { name: account.name, email: account.email, role: account.role }
}

function isAdmin() {
  const user = currentUser()
  return user !== null && user.role === 'admin'
}

function setSession(email) {
  sessionEmail.value = email
  saveJson('session.v2', email)
}

export function useAuth() {
  /** Întoarce lista de erori; o listă goală înseamnă că utilizatorul e conectat. */
  function login({ email, password }) {
    const errors = validateLogin({ email, password })
    if (errors.length) return errors
    const account = checkLogin(accounts.value, email, password)
    // Același mesaj pentru email necunoscut și parolă greșită: nu dezvăluim ce conturi există.
    if (!account) return ['Email sau parolă greșită.']
    setSession(account.email)
    return []
  }

  function register({ name, email, password }) {
    const errors = validateRegistration({ name, email, password }, accounts.value)
    if (errors.length) return errors
    const account = createAccount({ name, email, password })
    accounts.value.push(account)
    saveJson('accounts.v2', accounts.value)
    setSession(account.email)
    return []
  }

  function logout() {
    setSession(null)
  }

  return { currentUser, isAdmin, login, register, logout }
}
