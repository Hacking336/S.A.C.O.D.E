import { useSyncExternalStore } from 'react'
import {
  directoryUsers,
  type DirectoryUser,
  type UserRole,
  type UserStatus,
} from './adminMock'
import type { RegisteredReporter } from './mock'
import { logAudit } from './auditStore'

/* ------------------------------------------------------------------
   Campus Care — accounts created in Admin → Users & Roles.

   The list used to live in component state, so a refresh erased every
   account the admin added. It is now kept in localStorage, and each
   account carries an employee/student ID number that the damage report
   form accepts.
------------------------------------------------------------------ */

const STORAGE_KEY = 'campuscare.directory.v1'

const loadLocal = (): DirectoryUser[] => {
  if (typeof window === 'undefined') return [...directoryUsers]
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed as DirectoryUser[]
    }
  } catch {
    // ignore corrupt storage
  }
  return [...directoryUsers]
}

const saveLocal = (next: DirectoryUser[]) => {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore quota / privacy errors
  }
}

let users: DirectoryUser[] = loadLocal()
const listeners = new Set<() => void>()

const emit = () => listeners.forEach((listener) => listener())

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const getSnapshot = () => users

export function useDirectoryUsers(): DirectoryUser[] {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'NA'

const prefixFor = (role: UserRole) =>
  role === 'Admin' ? 'ADM' : role === 'Maintenance Staff' ? 'STF' : 'EMP'

/** EMP-2026-001 for instructors, ADM-… for admins, STF-… for staff. */
function nextEmployeeId(role: UserRole): string {
  const prefix = prefixFor(role)
  const year = new Date().getFullYear()
  const used = new Set(users.map((user) => user.employeeId?.toUpperCase()))
  let seq = 1
  let candidate = `${prefix}-${year}-${String(seq).padStart(3, '0')}`
  while (used.has(candidate)) {
    seq += 1
    candidate = `${prefix}-${year}-${String(seq).padStart(3, '0')}`
  }
  return candidate
}

/** Throws a readable error when the ID number is already in use. */
export function addDirectoryUser(input: {
  name: string
  email: string
  role: UserRole
  department: string
  status: UserStatus
  employeeId?: string
}): DirectoryUser {
  const name = input.name.trim()
  const employeeId = input.employeeId?.trim().toUpperCase() || nextEmployeeId(input.role)

  if (users.some((user) => user.employeeId?.toUpperCase() === employeeId)) {
    throw new Error(`ID number ${employeeId} is already in use.`)
  }

  const nextNumber =
    users.reduce((max, user) => {
      const number = Number(user.id.replace(/\D/g, '')) || 0
      return Math.max(max, number)
    }, 0) + 1

  const user: DirectoryUser = {
    id: `USR-${String(nextNumber).padStart(3, '0')}`,
    name,
    initials: initialsOf(name),
    email: input.email.trim(),
    role: input.role,
    department: input.department.trim(),
    status: input.status,
    lastActive: 'Invited',
    employeeId,
  }

  users = [user, ...users]
  saveLocal(users)
  emit()

  logAudit({
    user: 'Admin User',
    actionType: 'User Management',
    action: `Created ${user.role} account for ${user.name} (${user.email}, ID ${user.employeeId})`,
  })

  return user
}

export function updateDirectoryUser(
  id: string,
  patch: Partial<Omit<DirectoryUser, 'id' | 'employeeId'>>,
): void {
  const before = users.find((user) => user.id === id)
  users = users.map((user) => (user.id === id ? { ...user, ...patch } : user))
  saveLocal(users)
  emit()

  if (before && patch.role && patch.role !== before.role) {
    logAudit({
      user: 'Admin User',
      actionType: 'User Management',
      action: `Changed the role of ${before.name} from ${before.role} to ${patch.role}`,
    })
  }
}

/** Match a typed ID number against the accounts the admin created. */
export function findDirectoryReporter(id: string): RegisteredReporter | undefined {
  const key = id.trim().toUpperCase()
  if (!key) return undefined
  const user = users.find((entry) => entry.employeeId?.toUpperCase() === key)
  if (!user) return undefined
  return { id: user.employeeId, name: user.name, role: user.role }
}
