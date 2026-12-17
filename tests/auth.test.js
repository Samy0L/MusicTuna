import { describe, expect, it } from 'vitest'
import {
  initials,
  ADMIN_ACCOUNT,
  createAccount,
  findAccount,
  hashPassword,
  isStoredAccount,
  isValidEmail,
  normalizeEmail,
  safeRedirect,
  validateLogin,
  validateRegistration,
  verifyPassword,
} from '../src/lib/auth.js'

describe('email', () => {
  it('normalizează și validează adresa', () => {
    expect(normalizeEmail('  Ana@Exemplu.RO ')).toBe('ana@exemplu.ro')
    expect(isValidEmail('ana@exemplu.ro')).toBe(true)
    expect(isValidEmail('ana@exemplu')).toBe(false)
    expect(isValidEmail('ana exemplu.ro')).toBe(false)
  })

  it('găsește contul de admin chiar dacă lista salvată e goală', () => {
    expect(findAccount([], ' ADMIN@gmail.com')).toBe(ADMIN_ACCOUNT)
    expect(findAccount([], 'ana@exemplu.ro')).toBeNull()
  })
})

describe('validare', () => {
  it('cere email valid și parolă la login', () => {
    expect(validateLogin({ email: 'x', password: '' })).toEqual([
      'Scrie o adresă de email validă.',
      'Scrie parola.',
    ])
    expect(validateLogin({ email: 'admin@gmail.com', password: '1234' })).toEqual([])
  })

  it('cere nume, email liber și parolă de minimum 6 caractere la înregistrare', () => {
    const accounts = [{ email: 'ana@exemplu.ro' }]
    expect(validateRegistration({ name: ' ', email: 'ana@exemplu.ro', password: '123' }, accounts)).toEqual([
      'Numele este obligatoriu.',
      'Există deja un cont cu acest email.',
      'Parola trebuie să aibă cel puțin 6 caractere.',
    ])
    expect(validateRegistration({ name: 'Ana', email: 'ana2@exemplu.ro', password: '123456' }, accounts)).toEqual([])
  })

  it('nu permite înregistrarea cu emailul adminului', () => {
    expect(validateRegistration({ name: 'X', email: 'admin@gmail.com', password: '123456' })).toContain(
      'Există deja un cont cu acest email.',
    )
  })
})

describe('parole', () => {
  it('acceptă parola 1234 pentru admin și respinge alta', async () => {
    expect(await verifyPassword(ADMIN_ACCOUNT, '1234')).toBe(true)
    expect(await verifyPassword(ADMIN_ACCOUNT, '12345')).toBe(false)
  })

  it('hash-ul depinde de parolă și de sare', async () => {
    const a = await hashPassword('parola', 'sare-1')
    expect(a).toMatch(/^[0-9a-f]{64}$/)
    expect(await hashPassword('parola', 'sare-1')).toBe(a)
    expect(await hashPassword('parola', 'sare-2')).not.toBe(a)
    expect(await hashPassword('Parola', 'sare-1')).not.toBe(a)
  })

  it('creează un cont de utilizator fără parola în clar', async () => {
    const account = await createAccount({ name: ' Ana ', email: 'Ana@Exemplu.ro', password: 'secret1' })
    expect(account).toMatchObject({ name: 'Ana', email: 'ana@exemplu.ro', role: 'user' })
    expect(JSON.stringify(account)).not.toContain('secret1')
    expect(await verifyPassword(account, 'secret1')).toBe(true)
    expect(isStoredAccount(account)).toBe(true)
  })

  it('nu acceptă din localStorage un cont cu rol de admin', () => {
    const forged = { id: 'x', name: 'X', email: 'x@y.ro', salt: 's', passwordHash: 'h', role: 'admin' }
    expect(isStoredAccount(forged)).toBe(false)
    expect(isStoredAccount(null)).toBe(false)
  })
})

describe('redirecționare după login', () => {
  it('acceptă doar adrese din aplicație', () => {
    expect(safeRedirect('/cantari/nou')).toBe('/cantari/nou')
    expect(safeRedirect('https://exemplu.ro')).toBeNull()
    expect(safeRedirect('//exemplu.ro')).toBeNull()
    expect(safeRedirect('/\\exemplu.ro')).toBeNull()
    expect(safeRedirect('')).toBeNull()
    expect(safeRedirect(undefined)).toBeNull()
  })
})

describe('initials', () => {
  it('ia primele litere din cel mult două cuvinte', () => {
    expect(initials('Ana Popescu')).toBe('AP')
    expect(initials('  ștefan  ion maria ')).toBe('ȘI')
    expect(initials('admin')).toBe('A')
    expect(initials('')).toBe('')
  })
})
