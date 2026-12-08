import { useSyncExternalStore } from 'react'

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
  // Always ensure the default seed accounts exist (handles stale/partial storage).
  const merged = [...stored]
  for (const seed of seedUsers) {
    if (!merged.some((u) => u.email.toLowerCase() === seed.email.toLowerCase())) {
      merged.push(seed)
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

export async function login(email: string, password: string): Promise<AuthUser> {
  const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
  if (!found || found.password !== password.trim()) {
    throw new Error('Invalid email or password')
  }
  const user: AuthUser = { id: found.id, fullName: found.fullName, email: found.email, role: found.role }
  const token = `demo-${found.id}-${Date.now()}`
  state = { token, user }
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(AUTH_KEY, JSON.stringify(state))
  }
  emit()
  return user
}

export function logout() {
  state = { token: null, user: null }
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(AUTH_KEY)
  }
  emit()
}

export async function createMaintenanceAccount(input: {
  fullName: string
  email: string
  password: string
  role?: string
}): Promise<AuthUser> {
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
  return { id: newUser.id, fullName: newUser.fullName, email: newUser.email, role: newUser.role }
}

export function isAdmin(): boolean {
  return state.user?.role === 'ADMIN'
}

export function isMaintenance(): boolean {
  return state.user?.role === 'MAINTENANCE' || state.user?.role === 'ADMIN'
}