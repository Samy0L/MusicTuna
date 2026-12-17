// Conturi locale: validare, căutarea contului și redirecționarea după login.
// Totul rulează în browser, fără server. Parolele stau necriptate în localStorage, deci conturile nu sunt
// securitate reală: servesc doar la demonstrarea rolurilor (vizitator, utilizator, admin) și a aprobării.

export const MIN_PASSWORD_LENGTH = 6

// Contul de admin e fix, ca în cerința de curs: admin@gmail.com, parola 1234.
export const ADMIN_ACCOUNT = { name: 'Admin', email: 'admin@gmail.com', password: '1234', role: 'admin' }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function normalizeEmail(email) {
  return email.trim().toLowerCase()
}

export function isValidEmail(email) {
  return EMAIL_RE.test(normalizeEmail(email))
}

/** Caută un cont după email. Contul de admin există mereu, chiar dacă nu e salvat în listă. */
export function findAccount(accounts, email) {
  const wanted = normalizeEmail(email)
  if (wanted === ADMIN_ACCOUNT.email) return ADMIN_ACCOUNT
  return accounts.find((account) => account.email === wanted) ?? null
}

/** Contul cu acest email și această parolă sau null. */
export function checkLogin(accounts, email, password) {
  const account = findAccount(accounts, email)
  if (account && account.password === password) return account
  return null
}

export function validateLogin({ email, password }) {
  const errors = []
  if (!isValidEmail(email)) errors.push('Scrie o adresă de email validă.')
  if (!password) errors.push('Scrie parola.')
  return errors
}

export function validateRegistration({ name, email, password }, accounts = []) {
  const errors = []
  if (!name.trim()) errors.push('Numele este obligatoriu.')
  else if (name.trim().length > 40) errors.push('Numele poate avea cel mult 40 de caractere.')
  if (!isValidEmail(email)) errors.push('Scrie o adresă de email validă.')
  else if (findAccount(accounts, email)) errors.push('Există deja un cont cu acest email.')
  if (password.length < MIN_PASSWORD_LENGTH) {
    errors.push(`Parola trebuie să aibă cel puțin ${MIN_PASSWORD_LENGTH} caractere.`)
  }
  return errors
}

/** Cont nou de utilizator. Prin înregistrare se obține doar rolul „user”. */
export function createAccount({ name, email, password }) {
  return { name: name.trim(), email: normalizeEmail(email), password, role: 'user' }
}

/** Acceptă doar adrese din aplicație („/cantari/nou”), ca linkul de login să nu trimită pe alt site. */
export function safeRedirect(path) {
  if (typeof path !== 'string' || !path.startsWith('/')) return null
  if (path.startsWith('//') || path.startsWith('/\\')) return null
  return path
}

/** Inițialele pentru avatarul din profil: „Ana Popescu” -> „AP”, „admin” -> „A”. */
export function initials(name) {
  const words = name.trim().split(/\s+/).filter((word) => word !== '')
  return words
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}
