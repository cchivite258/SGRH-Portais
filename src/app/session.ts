import { reactive } from 'vue'
import { clearTokens, getAccessToken } from '@/app/localStorage'

export type PortalId = 'colaborador' | 'clinica'

const storageKey = 'sgrh-portais-auth'

type Flags = Partial<Record<PortalId, boolean>>

function read(storage: Storage): Flags {
  try {
    return JSON.parse(storage.getItem(storageKey) || '{}') as Flags
  } catch {
    return {}
  }
}

function write(storage: Storage, flags: Flags) {
  storage.setItem(storageKey, JSON.stringify(flags))
}

const remembered = read(localStorage)
const tab = read(sessionStorage)

export const session = reactive({
  colaborador: Boolean(remembered.colaborador || tab.colaborador),
  clinica: Boolean(remembered.clinica || tab.clinica),
})

export function isSignedIn(portal: PortalId) {
  if (portal === 'colaborador') return Boolean(session.colaborador && getAccessToken())
  return session[portal]
}

export function signIn(portal: PortalId, remember: boolean) {
  session[portal] = true
  const keep = remember ? localStorage : sessionStorage
  const drop = remember ? sessionStorage : localStorage
  const next = read(keep)
  next[portal] = true
  write(keep, next)
  const other = read(drop)
  delete other[portal]
  write(drop, other)
}

export function signOut(portal: PortalId) {
  session[portal] = false
  for (const storage of [localStorage, sessionStorage]) {
    const next = read(storage)
    delete next[portal]
    write(storage, next)
  }
  if (portal === 'colaborador') clearTokens()
}

export const demoAccounts: Record<PortalId, { email: string; password: string }> = {
  colaborador: { email: 'helena.macuacua@sigrh.mz', password: 'demo' },
  clinica: { email: 'saolucas@sigrh.mz', password: 'demo' },
}

export function matchesDemo(portal: PortalId, email: string, password: string) {
  const account = demoAccounts[portal]
  return email.trim().toLowerCase() === account.email && password === account.password
}
