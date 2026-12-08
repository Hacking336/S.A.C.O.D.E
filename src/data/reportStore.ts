import { useSyncExternalStore } from 'react'
import { allReports, type AdminReportRow } from './adminMock'
import type { ReportStatus } from './mock'

/* ------------------------------------------------------------------
   Campus Care — the one report queue.

   The admin console and the maintenance board used to keep separate
   copies: an admin could assign a job, a technician could resolve it,
   and neither page would notice the other. This store is the single
   source of truth, so status, assignee and photo stay in step on both
   sides. (Still in memory: reloading the browser reseeds the mocks.)
------------------------------------------------------------------ */

const STORAGE_KEY = 'campuscare.reports.v1'

const loadReports = (): AdminReportRow[] => {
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

const saveReports = (next: AdminReportRow[]) => {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore quota / privacy errors
  }
}

let reports: AdminReportRow[] = loadReports()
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

/** Push a freshly submitted report into the queue both sides read. */
export function addReport(report: Omit<AdminReportRow, 'id' | 'date'>): AdminReportRow {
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
  reports = [row, ...reports]
  saveReports(reports)
  emit()
  return row
}

export function updateReport(id: string, patch: Partial<AdminReportRow>) {
  reports = reports.map((report) => (report.id === id ? { ...report, ...patch } : report))
  saveReports(reports)
  emit()
}

/** Used by the maintenance board when a technician starts or finishes a job. */
export function setReportStatus(id: string, status: ReportStatus) {
  updateReport(id, { status })
}
