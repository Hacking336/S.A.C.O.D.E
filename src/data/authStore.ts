import { useSyncExternalStore } from 'react'

export interface AuthUser {
  id: number
  fullName: string
  email: string
  role: string
}

const STORAGE_KEY = 'campuscare.auth.v1'
const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/reports\/?$/, '') || '/api'

const load = (): { token: string | null; user: AuthUser | null } => {
  if (typeof window === 'undefined') return { token: null, user: null }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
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

let state = load()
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
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error((err as { error?: string }).error || 'Login failed')
  }
  const data = (await res.json()) as { token: string; user: AuthUser }
  state = { token: data.token, user: data.user }
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }
  emit()
  return data.user
}

export function logout() {
  state = { token: null, user: null }
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY)
  }
  emit()
}

export async function createMaintenanceAccount(input: {
  fullName: string
  email: string
  password: string
  role?: string
}): Promise<AuthUser> {
  const token = state.token
  const res = await fetch(`${API_BASE}/auth/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      fullName: input.fullName,
      email: input.email,
      password: input.password,
      role: input.role || 'MAINTENANCE',
    }),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error((err as { error?: string }).error || 'Create account failed')
  }
  const data = (await res.json()) as { user: AuthUser }
  return data.user
}

export function isAdmin(): boolean {
  return state.user?.role === 'ADMIN'
}

export function isMaintenance(): boolean {
  return state.user?.role === 'MAINTENANCE' || state.user?.role === 'ADMIN'
}