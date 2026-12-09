import { useSyncExternalStore } from 'react'
import { type AuditActionType, type AuditEntry } from './adminMock'

/* ------------------------------------------------------------------
   Campus Care — real audit trail.

   Every important action writes one entry here: sign in, sign out,
   account creation, report submitted, report status change and
   assignment. Entries are kept in localStorage (newest first) so the
   Audit Logs page shows a live, persistent trail.
------------------------------------------------------------------ */

const STORAGE_KEY = 'campuscare.audit.v1'
const MAX_ENTRIES = 500

const loadLocal = (): AuditEntry[] => {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed as AuditEntry[]
    }
  } catch {
    // ignore corrupt storage
  }
  return []
}

const saveLocal = (next: AuditEntry[]) => {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore quota / privacy errors
  }
}

let entries: AuditEntry[] = loadLocal()
const listeners = new Set<() => void>()

const emit = () => listeners.forEach((listener) => listener())

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const getSnapshot = () => entries

/** Newest entry first. */
export function useAuditEntries(): AuditEntry[] {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
    .slice()
    .sort((a, b) => (b.at ?? 0) - (a.at ?? 0))
}

/** A browser cannot see its own public IP, so the entry records the device. */
function deviceLabel(): string {
  if (typeof navigator === 'undefined') return 'Unknown device'
  const ua = navigator.userAgent
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /Chrome\//.test(ua)
      ? 'Chrome'
      : /Firefox\//.test(ua)
        ? 'Firefox'
        : /Safari\//.test(ua)
          ? 'Safari'
          : 'Browser'
  const os = /Windows/.test(ua)
    ? 'Windows'
    : /Android/.test(ua)
      ? 'Android'
      : /iPhone|iPad/.test(ua)
        ? 'iOS'
        : /Mac OS X/.test(ua)
          ? 'macOS'
          : /Linux/.test(ua)
            ? 'Linux'
            : 'Unknown OS'
  return `${browser} · ${os}`
}

/** Write one audit entry. Never throws; logging must not break the action. */
export function logAudit(input: {
  user: string
  actionType: AuditActionType
  action: string
}): void {
  try {
    const now = new Date()
    const item: AuditEntry = {
      id: `LOG-${now.getTime()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: now.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      at: now.getTime(),
      user: input.user.trim() || 'Unknown user',
      actionType: input.actionType,
      action: input.action,
      ip: deviceLabel(),
    }
    entries = [item, ...entries].slice(0, MAX_ENTRIES)
    saveLocal(entries)
    emit()
  } catch {
    // ignore
  }
}
