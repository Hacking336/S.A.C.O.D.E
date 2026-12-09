import { useSyncExternalStore } from 'react'
import { logAudit } from './auditStore'

export interface AuthUser {
  id: number
  fullName: string
  email: string
  role: string
}

interface StoredUser extends AuthUser {
  password: string
}

const USERS_KEY = 'campuscare.users.v2'
const AUTH_KEY = 'campuscare.auth.v1'

// Optional Spring Boot backend. When set (e.g. http://localhost:8080), auth
// is performed against the real database; otherwise the demo (localStorage)
// mode is used so the static site keeps working without a backend.
const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL as string | undefined)?.replace(/\/$/, '') || ''

const seedUsers: StoredUser[] = [
  { id: 1, fullName: 'Campus Care Admin', email: 'admin@mabini.edu.ph', role: 'ADMIN', password: 'admin' },
  { id: 2, fullName: 'Rey Manalo', email: 'rey.manalo@mabini.edu.ph', role: 'MAINTENANCE', password: 'staff' },
  { id: 3, fullName: 'Ana Reyes', email: 'ana.reyes@mabini.edu.ph', role: 'MAINTENANCE', password: 'staff' },
  { id: 4, fullName: 'Marco Dela Cruz', email: 'marco.delacruz@mabini.edu.ph', role: 'MAINTENANCE', password: 'staff' },
  { id: 5, fullName: 'Liza Santos', email: 'liza.santos@mabini.edu.ph', role: 'MAINTENANCE', password: 'staff' },
  { id: 6, fullName: 'Jun Villanueva', email: 'jun.villanueva@mabini.edu.ph', role: 'MAINTENANCE', password: 'staff' },
]

const loadUsers = (): StoredUser[] => {
  if (typeof window === 'undefined') return [...seedUsers]
  let stored: StoredUser[] = []
  try {
    const raw = window.localStorage.getItem(USERS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) stored = parsed as StoredUser[]
    }
  } catch {
    // ignore
  }
  const merged = [...stored]
  for (const seed of seedUsers) {
    const index = merged.findIndex((u) => u.email.toLowerCase() === seed.email.toLowerCase())
    if (index === -1) {
      merged.push(seed)
    } else {
      // Keep the demo passwords working on a browser that saved an older value.
      merged[index] = { ...merged[index], password: seed.password }
    }
  }
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(merged))
  } catch {
    // ignore
  }
  return merged.length > 0 ? merged : [...seedUsers]
}

const saveUsers = (users: StoredUser[]) => {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users))
  } catch {
    // ignore
  }
}

let users: StoredUser[] = loadUsers()

const loadAuth = (): { token: string | null; user: AuthUser | null } => {
  if (typeof window === 'undefined') return { token: null, user: null }
  try {
    const raw = window.localStorage.getItem(AUTH_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') {
        return { token: parsed.token ?? null, user: parsed.user ?? null }
      }
    }
  } catch {
    // ignore
  }
  return { token: null, user: null }
}

let state = loadAuth()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l) }
const getSnapshot = () => state

export function useAuth() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function getToken(): string | null {
  return state.token
}

export function getUser(): AuthUser | null {
  return state.user
}

const persistAuth = (token: string | null, user: AuthUser | null) => {
  state = { token, user }
  if (typeof window !== 'undefined') {
    if (token && user) {
      window.localStorage.setItem(AUTH_KEY, JSON.stringify(state))
    } else {
      window.localStorage.removeItem(AUTH_KEY)
    }
  }
  emit()
}

const portalFor = (role: string) =>
  role === 'ADMIN' ? 'admin console' : role === 'MAINTENANCE' ? 'maintenance console' : 'portal'

const logSignIn = (user: AuthUser) =>
  logAudit({
    user: user.fullName,
    actionType: 'Authentication',
    action: `Signed in to the ${portalFor(user.role)} as ${user.email}`,
  })

const logSignInFailed = (email: string) =>
  logAudit({
    user: email.trim() || 'Unknown user',
    actionType: 'Authentication',
    action: 'Failed sign-in attempt (unknown email or wrong password)',
  })

export async function login(email: string, password: string): Promise<AuthUser> {
  // Backend mode: real DB auth.
  if (BACKEND_URL) {
    const res = await fetch(`${BACKEND_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), password: password.trim() }),
    })
    if (!res.ok) {
      let msg = 'Invalid email or password'
      try {
        const data = await res.json()
        if (data?.error) msg = data.error
      } catch { /* ignore */ }
      logSignInFailed(email)
      throw new Error(msg)
    }
    const data = await res.json()
    const user: AuthUser = {
      id: Number(data.user.id),
      fullName: data.user.fullName,
      email: data.user.email,
      role: data.user.role,
    }
    persistAuth(data.token, user)
    logSignIn(user)
    return user
  }

  // Demo mode: localStorage.
  const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
  if (!found) {
    logSignInFailed(email)
    throw new Error('No account uses this email. Check the address (for example rey.manalo@mabini.edu.ph).')
  }
  if (found.password !== password.trim()) {
    logSignInFailed(email)
    throw new Error('Wrong password for this email. The default staff password is "staff".')
  }
  const user: AuthUser = { id: found.id, fullName: found.fullName, email: found.email, role: found.role }
  const token = `demo-${found.id}-${Date.now()}`
  persistAuth(token, user)
  logSignIn(user)
  return user
}

export function logout() {
  const current = state.user
  if (current) {
    logAudit({
      user: current.fullName,
      actionType: 'Authentication',
      action: `Signed out of the ${portalFor(current.role)}`,
    })
  }
  persistAuth(null, null)
}

export async function createMaintenanceAccount(input: {
  fullName: string
  email: string
  password: string
  role?: string
}): Promise<AuthUser> {
  // Backend mode: real DB, admin-only endpoint.
  if (BACKEND_URL) {
    const token = getToken()
    const res = await fetch(`${BACKEND_URL}/api/auth/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        fullName: input.fullName.trim(),
        email: input.email.trim(),
        password: input.password,
        role: input.role || 'MAINTENANCE',
      }),
    })
    if (!res.ok) {
      let msg = 'Failed to create account'
      try {
        const data = await res.json()
        if (data?.error) msg = data.error
      } catch { /* ignore */ }
      throw new Error(msg)
    }
    const data = await res.json()
    const user: AuthUser = {
      id: Number(data.user.id),
      fullName: data.user.fullName,
      email: data.user.email,
      role: data.user.role,
    }
    logAudit({
      user: state.user?.fullName ?? 'System',
      actionType: 'User Management',
      action: `Created ${user.role} account for ${user.fullName} (${user.email})`,
    })
    return user
  }

  // Demo mode: localStorage.
  if (users.some((u) => u.email.toLowerCase() === input.email.trim().toLowerCase())) {
    throw new Error('Email already exists')
  }
  const newUser: StoredUser = {
    id: Date.now(),
    fullName: input.fullName.trim(),
    email: input.email.trim(),
    role: input.role || 'MAINTENANCE',
    password: input.password,
  }
  users = [...users, newUser]
  saveUsers(users)
  logAudit({
    user: state.user?.fullName ?? 'System',
    actionType: 'User Management',
    action: `Created ${newUser.role} account for ${newUser.fullName} (${newUser.email})`,
  })
  return { id: newUser.id, fullName: newUser.fullName, email: newUser.email, role: newUser.role }
}

export function isAdmin(): boolean {
  return state.user?.role === 'ADMIN'
}

export function isMaintenance(): boolean {
  return state.user?.role === 'MAINTENANCE' || state.user?.role === 'ADMIN'
}

// Optional: verify session against backend.
export async function refreshMe(): Promise<AuthUser | null> {
  if (!BACKEND_URL) return state.user
  const token = getToken()
  if (!token) return null
  try {
    const res = await fetch(`${BACKEND_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) {
      persistAuth(null, null)
      return null
    }
    const data = await res.json()
    const user: AuthUser = {
      id: Number(data.user.id),
      fullName: data.user.fullName,
      email: data.user.email,
      role: data.user.role,
    }
    persistAuth(token, user)
    return user
  } catch {
    return state.user
  }
}
