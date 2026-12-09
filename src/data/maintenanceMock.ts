import type { AdminReportRow } from './adminMock'
import type { ReportStatus } from './mock'
import { setReportStatus, updateReport, useReports } from './reportStore'

/* ------------------------------------------------------------------
   Campus Care — mock data for the Maintenance Staff module.
   Work orders are now DERIVED from the shared report queue: a report
   assigned to the signed-in technician becomes a work order. This keeps
   the maintenance board in sync with admin triage across browsers and
   page refreshes (assignments persist in D1 via the report row).
------------------------------------------------------------------ */

export const maintenanceUser = {
  name: 'Rey Manalo',
  role: 'Maintenance Technician',
  initials: 'RM',
  email: 'rey.manalo@mabini.edu.ph',
  phone: '+63 917 220 1188',
  specialty: 'IT / Computers',
  shift: '8:00 AM – 5:00 PM',
}

/** How the AI triage step routed this job, shown on the technician cards. */
export interface TriageNote {
  engine: 'model' | 'builtin'
  skill: string
  issue: string
  /** 0–100 */
  confidence: number
  summary: string
}

export interface WorkOrder extends AdminReportRow {
  room: string
  building: string
  /** When the admin wants the repair finished. */
  due: string
  /** ISO date (YYYY-MM-DD) used for SLA/overdue checks. */
  dueDate: string
  /** Technician-facing note shown on the job card. */
  note: string
  triage?: TriageNote
}

export const initialWorkOrders: WorkOrder[] = []

/* --------------------------- Little store ------------------------- */

const buildingFor = (location: string) => (/mri/i.test(location) ? 'MRI Building' : 'Main Building')

const dueFor = (priority: AdminReportRow['priority']) => {
  if (priority === 'Critical') return 'Today · end of shift'
  if (priority === 'High') return 'Today · 5:00 PM'
  if (priority === 'Medium') return 'Tomorrow'
  return 'This week'
}

const dueDateFor = (priority: AdminReportRow['priority']) => {
  const d = new Date()
  if (priority === 'Critical' || priority === 'High') {
    // same day
  } else if (priority === 'Medium') {
    d.setDate(d.getDate() + 1)
  } else {
    d.setDate(d.getDate() + 7)
  }
  return d.toISOString().slice(0, 10)
}

function toWorkOrder(report: AdminReportRow): WorkOrder {
  return {
    ...report,
    room: report.room ?? report.location,
    building: report.building ?? buildingFor(report.location),
    due: dueFor(report.priority),
    dueDate: dueDateFor(report.priority),
    note: report.triage?.summary ?? report.description ?? '',
    triage: report.triage
      ? {
          engine: report.triage.engine,
          skill: report.triage.skill,
          issue: report.triage.issue,
          confidence: Math.round((report.triage.confidence ?? 0) * 100),
      summary: report.triage.summary,
        }
      : undefined,
  }
}

/** All work orders = reports that have been assigned to a technician. */
export function useWorkOrders(): WorkOrder[] {
  const reports = useReports()
  return reports
    .filter((report) => !!report.assignedTo)
    .map(toWorkOrder)
}

/** Jobs that belong to the signed-in technician. */
export function useMyWorkOrders(): WorkOrder[] {
  return useWorkOrders().filter((order) => order.assignedTo === maintenanceUser.name)
}

/** Sidebar badge — the signed-in technician's unfinished jobs. */
export function useOpenWorkOrderCount(): number {
  return useMyWorkOrders().filter(
    (order) => order.status === 'PENDING' || order.status === 'IN PROGRESS',
  ).length
}

/** No-op kept for backward compatibility; assignments now persist via the report row. */
export function addWorkOrder(_order: WorkOrder) {
  // intentionally empty
}

export function setWorkOrderStatus(id: string, status: ReportStatus) {
  // Persist to the shared report queue (D1).
  setReportStatus(id, status)
}

/** Finish a job. A proof photo is required before the job can be resolved. */
export function completeWorkOrder(
  id: string,
  proof: { photo: string; note?: string; by: string },
) {
  updateReport(id, {
    status: 'RESOLVED',
    proofPhoto: proof.photo,
    proofNote: proof.note?.trim() || undefined,
    completedBy: proof.by,
    completedAt: new Date().toISOString(),
  })
}
