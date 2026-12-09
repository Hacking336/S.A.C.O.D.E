/* ------------------------------------------------------------------
   Campus Care mock data
   Mirrors the values printed on the UI mockups 1:1 so the screens
   render identically before the Spring Boot API is wired up.
------------------------------------------------------------------ */

export type ReportStatus = 'PENDING' | 'IN PROGRESS' | 'RESOLVED' | 'CANCELLED'
export type Priority = 'Critical' | 'High' | 'Medium' | 'Low'

export interface Report {
  id: string
  equipment: string
  category: string
  brandModel: string
  serialNumber: string
  room: string
  building: string
  /** Room · Building composite used by the list cards */
  location: string
  reportedBy: string
  role: string
  status: ReportStatus
  priority: Priority
  date: string
  time: string
  description: string
  photos: string[]
}

export interface Announcement {
  id: number
  title: string
  description: string
  date: string
  tone: 'blue' | 'red'
}

export const currentUser = {
  name: 'Juan Dela Cruz',
  role: 'Instructor',
  initials: 'JD',
  email: 'juan.delacruz@mabini.edu.ph',
}

export const adminUser = {
  name: 'Admin User',
  role: 'System Administrator',
  initials: 'AU',
  email: 'admin@mabini.edu.ph',
}

/* --------------------------- Shapes ------------------------------ */

export interface StatCardEntry {
  key: string
  label: string
  value: string | number
  sub: string
  tone: 'blue' | 'orange' | 'purple' | 'green' | 'slate'
  icon: string
}

export interface MetricEntry {
  label: string
  value: string
  unit?: string
  delta: string
}

export interface SliceEntry {
  name: string
  color: string
  value: number
  percent: string
}

export interface TrendPoint {
  date: string
  submitted: number
  resolved: number
}

export interface RankedEntry {
  name: string
  value: number
}

/* -------------------------- Instructor --------------------------- */

export const reports: Report[] = []

export interface ReportHistoryEntry {
  id: number
  date: string
  action: string
  actor: string
}

export const reportHistory: ReportHistoryEntry[] = []

export const instructorStats: StatCardEntry[] = []

export const announcements: Announcement[] = []

export const quickActions = [
  { title: 'Report a Defect', description: 'Submit a new damage report', to: '/report-damage', icon: 'plus' },
  { title: 'My Reports', description: 'View your submitted reports', to: '/my-reports', icon: 'list' },
  { title: 'Equipment List', description: 'Browse all campus equipment', to: '/equipment', icon: 'monitor' },
  { title: 'Knowledge Base', description: 'View common issues and solutions', to: '/knowledge-base', icon: 'book' },
]

/* ----------------------------- Admin ----------------------------- */

export const adminStats: Array<{ label: string; value: string; tone: 'blue' | 'orange' | 'purple' | 'green' | 'slate'; icon: string }> = []

export const reportsByStatus: SliceEntry[] = []

export const reportsByPriority: SliceEntry[] = []

export const reportsOverTime: TrendPoint[] = []

export const reportsByCategory: SliceEntry[] = []

export const recentAdminReports: Array<{ id: string; equipment: string; location: string; reportedBy: string; status: ReportStatus; priority: Priority; date: string }> = []

/* --------------------------- Analytics --------------------------- */

export const analyticsStats: MetricEntry[] = []

export const topEquipment: RankedEntry[] = []

export const topLocations: RankedEntry[] = []

/* -------------------------- Notifications ----------------------- */

export type NotificationKind = 'submitted' | 'resolved' | 'updated' | 'assigned' | 'comment' | 'reminder' | 'announcement'

export interface NotificationItem {
  id: number
  kind: NotificationKind
  title: string
  message: string
  time: string
  read: boolean
}

export const notificationFeed: NotificationItem[] = []

/* --------------------------- Announcements ----------------------- */

export type AnnouncementCategory = 'Maintenance' | 'Guidelines' | 'System' | 'General'

export interface AnnouncementPost {
  id: number
  title: string
  body: string
  date: string
  author: string
  category: AnnouncementCategory
  pinned?: boolean
}

export const announcementFeed: AnnouncementPost[] = []

/* -------------------------- Knowledge base ----------------------- */

export type KBCategory = 'Reporting Guidelines' | 'Common Equipment Issues' | 'IT Support'

export interface KBArticle {
  id: number
  category: KBCategory
  title: string
  summary: string
  body: string[]
  updated: string
}

export const kbArticles: KBArticle[] = [
  {
    id: 1,
    category: 'Reporting Guidelines',
    title: 'How to report a defective equipment',
    summary: 'Step-by-step guide to submitting a damage report.',
    body: [
      'Open the Report Damage page and fill in the equipment name, category, and location (building + room).',
      'Describe the damage clearly: what happened, when you noticed it, and whether it is still usable.',
      'Attach a photo if possible — it helps the maintenance team triage faster and more accurately.',
      'Enter your name or ID number (no account needed) and submit. You will receive a unique report reference number (e.g. REP-2025-0001) for follow-up.',
      'Track your submission under My Reports or Report Details using the reference number.',
    ],
    updated: 'Dec 2026',
  },
  {
    id: 2,
    category: 'Reporting Guidelines',
    title: 'What makes a good damage description',
    summary: 'Tips for writing descriptions that speed up repair.',
    body: [
      'State the symptom, not just the conclusion: "screen flickers every 30 seconds" beats "broken monitor".',
      'Include when it started and whether it is intermittent or constant.',
      'Mention any safety risk (sparks, smoke, water, exposed wiring) — these are prioritized as Critical.',
      'Do not guess the cause; describe what you observed.',
    ],
    updated: 'Dec 2026',
  },
  {
    id: 3,
    category: 'Reporting Guidelines',
    title: 'Report priority levels',
    summary: 'How reports are prioritized after submission.',
    body: [
      'Critical: fire, smoke, sparks, exposed wiring, gas smell, flooding, collapse, or unsafe room.',
      'High: active leak, no power, equipment completely unusable, or safety risk.',
      'Medium: still works but degraded — flickering, noisy, intermittent, slow, loose.',
      'Low: cosmetic only — dents, scratches, stains, chipped paint.',
      'AI triage may raise the priority if the photo shows a more serious condition than reported.',
    ],
    updated: 'Dec 2026',
  },
  {
    id: 4,
    category: 'Common Equipment Issues',
    title: 'Monitor flickering or no display',
    summary: 'Common causes and first checks for monitor problems.',
    body: [
      'Check the power cable and video cable (HDMI/VGA/DisplayPort) are firmly connected at both ends.',
      'Try a different outlet or cable to rule out a faulty cord.',
      'If the monitor powers on but shows "No Signal", the issue is likely the PC or cable, not the monitor.',
      'Report if flickering persists after reseating cables — may need replacement.',
    ],
    updated: 'Dec 2026',
  },
  {
    id: 5,
    category: 'Common Equipment Issues',
    title: 'Projector not turning on or dim image',
    summary: 'Troubleshooting steps for classroom projectors.',
    body: [
      'Ensure the projector is plugged in and the power indicator is lit.',
      'Check the lamp hours — a dim image often means the lamp is near end of life.',
      'Clean the air filter and vents; overheating can cause auto-shutdown.',
      'Report if the lamp is cracked or the unit emits a burning smell (Critical).',
    ],
    updated: 'Dec 2026',
  },
  {
    id: 6,
    category: 'Common Equipment Issues',
    title: 'Air conditioner not cooling',
    summary: 'What to check before filing an aircon report.',
    body: [
      'Confirm the unit is set to Cool mode and the temperature is below room temperature.',
      'Check that the filter is clean and vents are not blocked.',
      'If the unit runs but does not cool, it may need refrigerant or compressor service.',
      'Report water leaking from the unit immediately (High priority).',
    ],
    updated: 'Dec 2026',
  },
  {
    id: 7,
    category: 'Common Equipment Issues',
    title: 'Printer jam or not printing',
    summary: 'Basic printer troubleshooting.',
    body: [
      'Clear any visible paper jams following the printer\'s guide; do not force paper.',
      'Check ink/toner levels and that the correct tray is selected.',
      'Restart the printer and resend the job.',
      'Report recurring jams or error codes that persist after a restart.',
    ],
    updated: 'Dec 2026',
  },
  {
    id: 8,
    category: 'IT Support',
    title: 'Password reset and account access',
    summary: 'How to get help with login and account issues.',
    body: [
      'Contact the Management Information Systems (MIS) office for password resets.',
      'Have your employee/student ID ready for verification.',
      'Do not share your password with anyone, including IT staff.',
      'Report suspicious login activity or phishing emails to MIS immediately.',
    ],
    updated: 'Dec 2026',
  },
  {
    id: 9,
    category: 'IT Support',
    title: 'Network and Wi-Fi issues',
    summary: 'Steps when campus Wi-Fi or internet is down.',
    body: [
      'Toggle Wi-Fi off and on, then reconnect to the campus network.',
      'Try a different device to confirm whether the issue is device-specific.',
      'Check if the outage affects a single room or the whole building and report accordingly.',
      'Provide the room and approximate time of the issue in your report.',
    ],
    updated: 'Dec 2026',
  },
  {
    id: 10,
    category: 'IT Support',
    title: 'Software and application errors',
    summary: 'What to include when reporting a software fault.',
    body: [
      'Name the application and version, and the exact error message or code.',
      'Describe the steps that reproduce the issue.',
      'Include a screenshot if possible.',
      'Note whether the issue affects one user or many (helps prioritize).',
    ],
    updated: 'Dec 2026',
  },
]

/* ----------------------------- Profile --------------------------- */

export const instructorProfile = {
  fullName: 'Juan Dela Cruz',
  role: 'Instructor',
  initials: 'JD',
  email: 'juan.delacruz@mabini.edu.ph',
  employeeId: 'EMP-2019-042',
  department: 'College of Computer Studies',
  position: 'Instructor I',
  phone: '+63 917 555 0142',
  memberSince: 'June 2019',
}

export const adminProfile = {
  fullName: 'Admin User',
  role: 'System Administrator',
  initials: 'AU',
  email: 'admin@mabini.edu.ph',
  employeeId: 'ADM-2021-001',
  department: 'Management Information Systems',
  position: 'System Administrator',
  phone: '+63 917 555 0199',
  memberSince: 'August 2021',
}

export const staffProfile = {
  fullName: 'Rey Manalo',
  role: 'Maintenance Technician',
  initials: 'RM',
  email: 'rey.manalo@mabini.edu.ph',
  employeeId: 'STF-2022-007',
  department: 'Facilities & Maintenance',
  position: 'Maintenance Technician',
  phone: '+63 917 220 1188',
  memberSince: 'January 2022',
}

/* ---------------------- Registered reporters --------------------- */

export interface RegisteredReporter {
  id: string
  name: string
  role: string
}

/** Demo roster. The report form checks the typed ID against this list. */
export const reporterDirectory: RegisteredReporter[] = [
  { id: 'EMP-2019-042', name: 'Juan Dela Cruz', role: 'Instructor' },
  { id: 'EMP-2020-118', name: 'Maria Santos', role: 'Instructor' },
  { id: 'ADM-2021-001', name: 'Admin User', role: 'System Administrator' },
  { id: '2021-00123', name: 'Pedro Reyes', role: 'Student' },
  { id: '2022-00456', name: 'Ana Lopez', role: 'Student' },
  { id: '2023-00789', name: 'Mark Villanueva', role: 'Student' },
]

/** The demo ID shown as a hint in the report form. */
export const demoReporterId = 'EMP-2019-042'

/** Find a registered person by ID number. Case-insensitive, trims spaces. */
export function findReporter(id: string): RegisteredReporter | undefined {
  const key = id.trim().toUpperCase()
  if (!key) return undefined
  return reporterDirectory.find((person) => person.id.toUpperCase() === key)
}

/* -------------------------- Equipment catalog ---------------------- */

export type EquipmentStatus = 'Working' | 'Needs Repair' | 'Under Maintenance'

export interface EquipmentItem {
  id: string
  name: string
  category: string
  brand: string
  room: string
  building: string
  status: EquipmentStatus
  lastServiced: string
}

export const equipmentList: EquipmentItem[] = []

/* -------------------------- Rooms -------------------------- */

const numberRange = (start: number, end: number) =>
  Array.from({ length: end - start + 1 }, (_, i) => start + i)

/** Each building floor and the rooms it holds. */
const buildingFloors: { building: string; floor: string; rooms: [number, number] }[] = [
  { building: 'ABa', floor: '1st Floor', rooms: [101, 103] },
  { building: 'ABb', floor: 'Ground Floor', rooms: [104, 107] },
  { building: 'ABc', floor: 'Ground Floor', rooms: [108, 112] },
  { building: 'ABd', floor: 'Ground Floor', rooms: [113, 122] },
  { building: 'CB', floor: '1st Floor', rooms: [101, 105] },
  { building: 'CB', floor: '2nd Floor', rooms: [201, 205] },
  { building: 'CB', floor: '3rd Floor', rooms: [301, 305] },
  { building: 'CB', floor: '4th Floor', rooms: [401, 405] },
  { building: 'MRI Building', floor: '1st Floor', rooms: [101, 107] },
  { building: 'MRI Building', floor: '2nd Floor', rooms: [201, 212] },
]

/** One option per building + floor, e.g. "ABa 1st Floor". */
export const buildingOptions = buildingFloors.map(({ building, floor }) =>
  `${building} ${floor}`,
)

/** Rooms offered once a building / floor is chosen in the report form. */
export const roomOptions: Record<string, string[]> = Object.fromEntries(
  buildingFloors.map(({ building, floor, rooms }) => [
    `${building} ${floor}`,
    numberRange(rooms[0], rooms[1]).map((room) => String(room)),
  ]),
)

// Labs use names, not room numbers.
roomOptions['MRI Building 2nd Floor'] = [
  ...(roomOptions['MRI Building 2nd Floor'] ?? []),
  'Main Computer Lab',
  'Annex Lab',
]

export const damageTypeOptions = [
  'Not working / No power',
  'Broken or cracked part',
  'Intermittent / Flickering',
  'Cosmetic damage only',
  'Other',
]

/* -------------------------- Category options ---------------------- */

export const categoryOptions = [
  'Computer',
  'Projector',
  'Printer',
  'Electric Fan',
  'Air Conditioner',
  'Audio Equipment',
  'Furniture',
  'Others',
]

/* -------------------------- Equipment options ---------------------- */

export const equipmentOptions = [
  'Computer Monitor',
  'Desktop Computer',
  'Projector',
  'Printer',
  'Electric Fan',
  'Air Conditioner',
  'Microphone',
  'Chalkboard',
]

/* -------------------------- Building options ---------------------- */

export const buildingOptionsFull = buildingOptions