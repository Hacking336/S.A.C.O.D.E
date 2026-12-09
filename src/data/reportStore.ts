import { useSyncExternalStore } from 'react'
import { allReports, type AdminReportRow } from './adminMock'
import type { ReportStatus } from './mock'
import { addNotification } from './notificationStore'
import { getToken, getUser } from './authStore'
import { logAudit } from './auditStore'

/* ------------------------------------------------------------------
   Campus Care — the one report queue, now shared across browsers via
   the /api/reports endpoint (D1). Falls back to localStorage when the
   API is unreachable.
------------------------------------------------------------------ */

const STORAGE_KEY = 'campuscare.reports.v1'
const API_URL = (import.meta.env.VITE_API_URL as string | undefined) || '/api/reports'

const loadLocal = (): AdminReportRow[] => {
  if (typeof window === 'undefined') return [...allReports]
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed as AdminReportRow[]
    }
  } catch {
    // ignore corrupt storage
  }
  return [...allReports]
}

const saveLocal = (next: AdminReportRow[]) => {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore quota / privacy errors
  }
}

let reports: AdminReportRow[] = loadLocal()
const listeners = new Set<() => void>()

const emit = () => listeners.forEach((listener) => listener())

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const getSnapshot = () => reports

export function useReports(): AdminReportRow[] {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function getReport(id: string): AdminReportRow | undefined {
  return reports.find((report) => report.id === id)
}

/** Fetch the shared queue and replace the local cache. */
export async function refreshReports(): Promise<void> {
  try {
    const token = getToken()
    const res = await fetch(API_URL, {
      cache: 'no-store',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    })
    if (!res.ok) throw new Error('bad status')
    const data = await res.json()
    if (Array.isArray(data)) {
      reports = data as AdminReportRow[]
      saveLocal(reports)
      emit()
    }
  } catch {
    // keep cached/local data
  }
}

/** Push a freshly submitted report into the shared queue. */
export async function addReport(report: Omit<AdminReportRow, 'id' | 'date'>): Promise<AdminReportRow> {
  const highest = reports.reduce(
    (max, row) => Math.max(max, Number(row.id.split('-').pop()) || 0),
    0,
  )
  const now = new Date()
  const row: AdminReportRow = {
    ...report,
    id: `REP-2025-${String(highest + 1).padStart(4, '0')}`,
    date: now.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    time: report.time ?? now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
  }

  // optimistic local update
  reports = [row, ...reports]
  saveLocal(reports)
  emit()

  addNotification({
    kind: 'submitted',
    title: `New report: ${row.equipment}`,
    message: `${row.location} · reported by ${row.reportedBy}`,
    scope: 'global',
  })

  logAudit({
    user: row.reportedBy,
    actionType: 'Report Update',
    action: `Submitted report ${row.id} · ${row.equipment} at ${row.location}`,
  })

  // persist to shared store
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
      },
      body: JSON.stringify(row),
    })
    if (res.ok) {
      const saved = (await res.json()) as AdminReportRow
      if (saved && saved.id) {
        reports = reports.map((r) => (r.id === row.id ? saved : r))
        saveLocal(reports)
        emit()
        return saved
      }
    }
  } catch {
    // keep optimistic row
  }
  return row
}

export function updateReport(id: string, patch: Partial<AdminReportRow>) {
  const before = reports.find((r) => r.id === id)
  reports = reports.map((report) => (report.id === id ? { ...report, ...patch } : report))
  saveLocal(reports)
  emit()

  const actor = getUser()?.fullName ?? 'Instructor'
  const after = reports.find((r) => r.id === id)
  if (before && after) {
    if (patch.assignedTo !== undefined && patch.assignedTo !== before.assignedTo) {
      logAudit({
        user: actor,
        actionType: 'Report Update',
        action: patch.assignedTo
          ? `Assigned ${id} to ${patch.assignedTo}`
          : `Removed the assignee from ${id}`,
      })
    }
    if (patch.status !== undefined && patch.status !== before.status) {
      logAudit({
        user: actor,
        actionType: 'Status Change',
        action: `${id} status changed from ${before.status} to ${patch.status}`,
      })
    }
    if (patch.assignedTo !== undefined && patch.assignedTo !== before.assignedTo) {
      if (patch.assignedTo) {
        addNotification({
          kind: 'assigned',
          title: `Report ${id} assigned`,
          message: `${after.equipment} → ${patch.assignedTo}`,
          scope: 'global',
        })
      }
    }
    if (patch.status !== undefined && patch.status !== before.status) {
      if (patch.status === 'RESOLVED') {
        addNotification({
          kind: 'resolved',
          title: `Report ${id} resolved`,
          message: `${after.equipment} · ${after.location}`,
          scope: 'global',
        })
      } else if (patch.status === 'IN PROGRESS') {
        addNotification({
          kind: 'updated',
          title: `Report ${id} in progress`,
          message: `${after.equipment} · ${after.location}`,
          scope: 'global',
        })
      } else if (patch.status === 'CANCELLED') {
        addNotification({
          kind: 'updated',
          title: `Report ${id} cancelled`,
          message: `${after.equipment} · ${after.location}`,
          scope: 'global',
        })
      }
    }
  }

  // persist
  fetch(`${API_URL}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    },
    body: JSON.stringify(patch),
  }).catch(() => {})
}

/** Used by the maintenance board when a technician starts or finishes a job. */
export function setReportStatus(id: string, status: ReportStatus) {
  updateReport(id, { status })
}

// Hydrate from the shared store on load and poll for new reports.
if (typeof window !== 'undefined') {
  // initial
  void refreshReports()
  // poll every 5s so a tester's report appears in admin without manual refresh
  window.setInterval(() => { void refreshReports() }, 5000)
  // refresh when tab regains focus
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void refreshReports()
  })
}
