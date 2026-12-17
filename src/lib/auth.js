// Conturi locale: validare, hash de parolă (PBKDF2 din Web Crypto) și redirecționare sigură după login.
// Totul rulează în browser, fără server. Nu e securitate reală: cine are acces la browser poate modifica
// localStorage (inclusiv sesiunea). Conturile servesc la demonstrarea rolurilor și a fluxului de aprobare.

export const MIN_PASSWORD_LENGTH = 6
const ITERATIONS = 100_000

// Contul de admin e fix: admin@gmail.com, parola 1234 (cerință de demonstrație).
// În cod stă doar hash-ul, dar o parolă de 4 cifre se ghicește ușor: contul e demonstrativ, nu protejat.
export const ADMIN_ACCOUNT = Object.freeze({
  id: 'admin',
  name: 'Admin',
  email: 'admin@gmail.com',
  role: 'admin',
  salt: 'musictuna-admin',
  passwordHash: '5555192a24d585fac4004f5bcae51a98c65043935f6791159f6a5b00c95ee3e7',
})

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

function toHex(buffer) {
  return [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

export function randomSalt() {
  return toHex(globalThis.crypto.getRandomValues(new Uint8Array(16)))
}

/**
 * PBKDF2-SHA-256 cu 100 000 de iterații. Parola nu se salvează niciodată în clar.
 * Web Crypto există doar în context securizat (HTTPS sau localhost), ca și microfonul.
 */
export async function hashPassword(password, salt) {
  const subtle = globalThis.crypto?.subtle
  if (!subtle) throw new Error('Browserul nu permite autentificarea aici. Deschide aplicația prin HTTPS sau pe localhost.')
  const encoder = new TextEncoder()
  const key = await subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await subtle.deriveBits(
    { name: 'PBKDF2', salt: encoder.encode(salt), iterations: ITERATIONS, hash: 'SHA-256' },
    key,
    256,
  )
  return toHex(bits)
}

export async function verifyPassword(account, password) {
  return (await hashPassword(password, account.salt)) === account.passwordHash
}

/** Cont nou de utilizator. Rolul de admin nu se poate obține prin înregistrare. */
export async function createAccount({ name, email, password }, now = new Date()) {
  const salt = randomSalt()
  return {
    id: `u-${now.getTime().toString(36)}-${salt.slice(0, 4)}`,
    name: name.trim(),
    email: normalizeEmail(email),
    role: 'user',
    salt,
    passwordHash: await hashPassword(password, salt),
    createdAt: now.toISOString(),
  }
}

/** Verifică un cont citit din localStorage. Un cont salvat nu poate avea rolul de admin. */
export function isStoredAccount(value) {
  if (!value || value.role !== 'user') return false
  return ['id', 'name', 'email', 'salt', 'passwordHash'].every((field) => typeof value[field] === 'string')
}

/** Acceptă doar adrese din aplicație („/cantari/nou”), ca linkul de login să nu trimită pe alt site. */
export function safeRedirect(path) {
  if (typeof path !== 'string' || !path.startsWith('/')) return null
  if (path.startsWith('//') || path.startsWith('/\\')) return null
  return path
}

/** Inițialele pentru avatarul din profil: „Ana Popescu” -> „AP”, „admin” -> „A”. */
export function initials(name) {
  return String(name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toLocaleUpperCase('ro-RO'))
    .join('')
}
