import { useSyncExternalStore } from 'react'
import { type NotificationKind } from './mock'

/* ------------------------------------------------------------------
   Campus Care — real notification feed.

   Replaces the static mock feed. Events are emitted by reportStore when
   reports are submitted, assigned or resolved. Persisted to localStorage
   so the bell keeps its read/unread state across refreshes.
------------------------------------------------------------------ */

export interface Notification {
  id: number
  kind: NotificationKind
  title: string
  message: string
  time: string
  read: boolean
  scope: 'global' | 'admin' | 'instructor'
}

const STORAGE_KEY = 'campuscare.notifications.v1'

const loadLocal = (): Notification[] => {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed as Notification[]
    }
  } catch {
    // ignore corrupt storage
  }
  return []
}

const saveLocal = (next: Notification[]) => {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore quota / privacy errors
  }
}

let notifications: Notification[] = loadLocal()
const listeners = new Set<() => void>()

const emit = () => listeners.forEach((listener) => listener())

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const getSnapshot = () => notifications

export function useNotifications(variant: 'instructor' | 'admin' | 'staff'): Notification[] {
  const all = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const allowed =
    variant === 'instructor'
      ? new Set(['global', 'instructor'])
      : variant === 'admin'
        ? new Set(['global', 'admin'])
        : new Set(['global', 'staff'])
  return all
    .filter((n) => allowed.has(n.scope))
    .slice()
    .sort((a, b) => b.id - a.id)
}

export function addNotification(input: {
  kind: NotificationKind
  title: string
  message: string
  scope?: Notification['scope']
  /** Stable id so the same event is not added twice across polls. */
  id?: number
}): void {
  const id = input.id ?? Date.now() + Math.floor(Math.random() * 1000)
  if (notifications.some((n) => n.id === id)) return
  const now = new Date()
  const item: Notification = {
    id,
    kind: input.kind,
    title: input.title,
    message: input.message,
    time: now.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    read: false,
    scope: input.scope ?? 'global',
  }
  notifications = [item, ...notifications].slice(0, 100)
  saveLocal(notifications)
  emit()
}

export function hasNotification(id: number): boolean {
  return notifications.some((n) => n.id === id)
}

export function removeNotification(id: number): void {
  if (!notifications.some((n) => n.id === id)) return
  notifications = notifications.filter((n) => n.id !== id)
  saveLocal(notifications)
  emit()
}

export function markNotificationRead(id: number): void {
  notifications = notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
  saveLocal(notifications)
  emit()
}

export function markAllNotificationsRead(variant: 'instructor' | 'admin' | 'staff'): void {
  const allowed =
    variant === 'instructor'
      ? new Set(['global', 'instructor'])
      : variant === 'admin'
        ? new Set(['global', 'admin'])
        : new Set(['global', 'staff'])
  notifications = notifications.map((n) =>
    allowed.has(n.scope) ? { ...n, read: true } : n,
  )
  saveLocal(notifications)
  emit()
}
