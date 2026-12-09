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

export const maintenanceStaff: MaintenanceStaff[] = [
  {
    id: 'STF-001',
    name: 'Rey Manalo',
    initials: 'RM',
    specialty: 'IT / Computers',
    status: 'Available',
    assigned: [],
    phone: '+63 917 220 1188',
    shift: '8:00 AM – 5:00 PM',
  },
  {
    id: 'STF-002',
    name: 'Ana Reyes',
    initials: 'AR',
    specialty: 'Electrical',
    status: 'Available',
    assigned: [],
    phone: '+63 917 330 2244',
    shift: '8:00 AM – 5:00 PM',
  },
  {
    id: 'STF-003',
    name: 'Marco Dela Cruz',
    initials: 'MD',
    specialty: 'Air Conditioning',
    status: 'Available',
    assigned: [],
    phone: '+63 917 440 3355',
    shift: '8:00 AM – 5:00 PM',
  },
  {
    id: 'STF-004',
    name: 'Liza Santos',
    initials: 'LS',
    specialty: 'Plumbing',
    status: 'Available',
    assigned: [],
    phone: '+63 917 550 4466',
    shift: '8:00 AM – 5:00 PM',
  },
  {
    id: 'STF-005',
    name: 'Jun Villanueva',
    initials: 'JV',
    specialty: 'General Repair',
    status: 'Available',
    assigned: [],
    phone: '+63 917 660 5577',
    shift: '8:00 AM – 5:00 PM',
  },
]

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
  /** ID number the person types on the damage report form. */
  employeeId: string
}

export const directoryUsers: DirectoryUser[] = [
  {
    id: 'USR-001',
    name: 'Campus Admin',
    initials: 'CA',
    email: 'admin@mabini.edu.ph',
    role: 'Admin',
    department: 'Administration',
    status: 'Active',
    lastActive: 'Just now',
    employeeId: 'ADM-2021-001',
  },
  {
    id: 'USR-002',
    name: 'Rey Manalo',
    initials: 'RM',
    email: 'rey.manalo@mabini.edu.ph',
    role: 'Maintenance Staff',
    department: 'Maintenance',
    status: 'Active',
    lastActive: 'Just now',
    employeeId: 'STF-2022-001',
  },
]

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
  /** Sort key (epoch ms). Newer entries show first. */
  at?: number
  user: string
  actionType: AuditActionType
  action: string
  /** Device that made the change (a browser cannot see its own public IP). */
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
  /** ID number typed by the reporter, checked against the demo roster. */
  reporterId?: string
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
  /** Photo the technician uploads as proof that the repair is finished. */
  proofPhoto?: string
  /** Optional short note from the technician about the finished repair. */
  proofNote?: string
  /** Who completed the job, and when. */
  completedBy?: string
  completedAt?: string
  /** AI triage result, persisted so the maintenance board survives refresh. */
  triage?: {
    engine: 'model' | 'builtin'
    skill: string
    issue: string
    confidence: number
    summary: string
  }
}

/* The live queue (assignments, status changes, submitted reports) lives in
   reportStore.ts; `allReports` is only the seed it starts from. */

export const allReports: AdminReportRow[] = []