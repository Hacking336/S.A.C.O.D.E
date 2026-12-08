import type { Priority, ReportStatus } from './mock'

/* ------------------------------------------------------------------
   Campus Care — mock data for the Admin modules.
   Shaped to mirror the eventual Spring Boot / Supabase endpoints:
     GET /api/locations        GET /api/staff
     GET /api/users            GET /api/audit-logs
     GET /api/reports (admin)
------------------------------------------------------------------ */

/* ----------------------------- Locations -------------------------- */

export interface CampusLocation {
  id: string
  building: string
  floor: string
  room: string
  department: string
  equipmentCount: number
}

export const campusLocations: CampusLocation[] = []

/* ------------------------------ Staff ----------------------------- */

export type StaffSpecialty =
  | 'IT / Computers'
  | 'Electrical'
  | 'Plumbing'
  | 'General Repair'
  | 'Air Conditioning'

export type StaffStatus = 'Available' | 'On Task'

export interface MaintenanceStaff {
  id: string
  name: string
  initials: string
  specialty: StaffSpecialty
  status: StaffStatus
  assigned: string[]
  phone: string
  shift: string
}

export const maintenanceStaff: MaintenanceStaff[] = []

/* ------------------------------ Users ----------------------------- */

export type UserRole = 'Admin' | 'Maintenance Staff' | 'Instructor'
export type UserStatus = 'Active' | 'Inactive'

export interface DirectoryUser {
  id: string
  name: string
  initials: string
  email: string
  role: UserRole
  department: string
  status: UserStatus
  lastActive: string
}

export const directoryUsers: DirectoryUser[] = []

/* ---------------------------- Audit logs -------------------------- */

export type AuditActionType =
  | 'Status Change'
  | 'Report Update'
  | 'User Management'
  | 'Equipment'
  | 'Authentication'

export interface AuditEntry {
  id: string
  timestamp: string
  user: string
  actionType: AuditActionType
  action: string
  ip: string
}

export const auditEntries: AuditEntry[] = []

/* --------------------------- All reports -------------------------- */

export interface AdminReportRow {
  id: string
  equipment: string
  category: string
  location: string
  reportedBy: string
  priority: Priority
  status: ReportStatus
  date: string
  time?: string
  room?: string
  building?: string
  brandModel?: string
  serialNumber?: string
  description?: string
  photos?: string[]
  role?: string
  assignedTo?: string
  /** Photo attached by the reporter, stored as a data URL so triage can read it. */
  photo?: string
}

/* The live queue (assignments, status changes, submitted reports) lives in
   reportStore.ts; `allReports` is only the seed it starts from. */

export const allReports: AdminReportRow[] = []