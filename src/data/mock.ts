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

export const reports: Report[] = [
  {
    id: 'REP-2025-0012',
    equipment: 'Computer Monitor',
    category: 'Computer',
    brandModel: 'Acer / V196HQL',
    serialNumber: 'MMT0AA001234',
    room: 'ABa 102',
    building: 'ABa - 1st Floor',
    location: 'ABa 102 · ABa - 1st Floor',
    reportedBy: 'Juan Dela Cruz',
    role: 'Instructor',
    status: 'PENDING',
    priority: 'High',
    date: 'May 16, 2025',
    time: '09:15 AM',
    description:
      'The monitor powers on but the screen stays black. There is also a crack on the lower-left corner of the panel.',
    photos: [],
  },
  {
    id: 'REP-2025-0011',
    equipment: 'Projector',
    category: 'Projector',
    brandModel: 'Epson / EB-X500',
    serialNumber: 'X500CN2211',
    room: 'ABb 104',
    building: 'ABb - 1st Floor',
    location: 'ABb 104 · ABb - 1st Floor',
    reportedBy: 'Juan Dela Cruz',
    role: 'Instructor',
    status: 'IN PROGRESS',
    priority: 'Medium',
    date: 'May 15, 2025',
    time: '02:30 PM',
    description:
      'Projector powers on but the lamp flickers and the image loses colour after a few minutes of use.',
    photos: [],
  },
  {
    id: 'REP-2025-0010',
    equipment: 'Printer',
    category: 'Printer',
    brandModel: 'Canon / LBP226dw',
    serialNumber: 'CNLBP001098',
    room: 'ABa 101',
    building: 'ABa - 1st Floor',
    location: 'ABa 101 · ABa - 1st Floor',
    reportedBy: 'Juan Dela Cruz',
    role: 'Instructor',
    status: 'PENDING',
    priority: 'Low',
    date: 'May 15, 2025',
    time: '10:05 AM',
    description:
      'Printer keeps jamming on the second tray whenever multiple pages are queued for printing.',
    photos: [],
  },
  {
    id: 'REP-2025-0009',
    equipment: 'Electric Fan',
    category: 'Electric Fan',
    brandModel: 'Hanabishi / HFF12CR',
    serialNumber: 'HFF12CR0451',
    room: 'CB 304',
    building: 'CB - 3rd Floor',
    location: 'CB 304 · CB - 3rd Floor',
    reportedBy: 'Juan Dela Cruz',
    role: 'Instructor',
    status: 'RESOLVED',
    priority: 'Medium',
    date: 'May 14, 2025',
    time: '11:45 AM',
    description:
      'Fan motor makes a loud grinding noise and the oscillation stopped working.',
    photos: [],
  },
  {
    id: 'REP-2025-0008',
    equipment: 'Air Conditioner',
    category: 'Air Conditioner',
    brandModel: 'Carrier / CSR-L10',
    serialNumber: 'CSR-L10-8892',
    room: 'ABd 113',
    building: 'ABd - 1st Floor',
    location: 'ABd 113 · ABd - 1st Floor',
    reportedBy: 'Juan Dela Cruz',
    role: 'Instructor',
    status: 'IN PROGRESS',
    priority: 'Critical',
    date: 'May 14, 2025',
    time: '08:20 AM',
    description:
      'Unit is leaking water onto the ceiling panels and the compressor will not start.',
    photos: [],
  },
]

export const reportHistory = [
  { id: 1, date: 'May 16, 2025 · 09:15 AM', action: 'Report submitted by Juan Dela Cruz', actor: 'JD' },
  { id: 2, date: 'May 16, 2025 · 10:02 AM', action: 'Under review by Admin User', actor: 'AU' },
  { id: 3, date: 'May 16, 2025 · 10:30 AM', action: 'Status changed to Pending', actor: 'AU' },
]

export const instructorStats: StatCardEntry[] = []

export const announcements: Announcement[] = [
  {
    id: 1,
    title: 'Maintenance Schedule',
    description: 'The computer laboratory will undergo maintenance on May 20, 2025.',
    date: 'May 15, 2025',
    tone: 'blue',
  },
  {
    id: 2,
    title: 'New Reporting Guidelines',
    description: 'Please follow the new guidelines when submitting a defect report.',
    date: 'May 10, 2025',
    tone: 'red',
  },
  {
    id: 3,
    title: 'System Update',
    description: 'Campus Care will have a system update on May 18, 2025 (Sunday).',
    date: 'May 8, 2025',
    tone: 'blue',
  },
]

export const quickActions = [
  { title: 'Report a Defect', description: 'Submit a new damage report', to: '/report-damage', icon: 'plus' },
  { title: 'My Reports', description: 'View your submitted reports', to: '/my-reports', icon: 'list' },
  { title: 'Equipment List', description: 'Browse all campus equipment', to: '/equipment', icon: 'monitor' },
  { title: 'Knowledge Base', description: 'View common issues and solutions', to: '/knowledge-base', icon: 'book' },
]

/* ----------------------------- Admin ----------------------------- */

export const adminStats: Array<{ label: string; value: string; tone: 'blue' | 'orange' | 'purple' | 'green' | 'slate'; icon: string }> = [
  { label: 'Total Reports', value: '128', tone: 'blue', icon: 'file' },
  { label: 'Pending', value: '34', tone: 'orange', icon: 'clock' },
  { label: 'In Progress', value: '21', tone: 'purple', icon: 'wrench' },
  { label: 'Resolved', value: '73', tone: 'green', icon: 'check' },
  { label: 'Cancelled', value: '0', tone: 'slate', icon: 'x' },
]

export const reportsByStatus: SliceEntry[] = [
  { name: 'Pending', color: '#F59E0B', value: 34, percent: '26.6%' },
  { name: 'In Progress', color: '#8B5CF6', value: 21, percent: '16.4%' },
  { name: 'Resolved', color: '#22C55E', value: 73, percent: '57.0%' },
  { name: 'Cancelled', color: '#94A3B8', value: 0, percent: '0%' },
]

export const reportsByPriority: SliceEntry[] = [
  { name: 'Critical', color: '#EF4444', value: 9, percent: '7.0%' },
  { name: 'High', color: '#F97316', value: 28, percent: '21.9%' },
  { name: 'Medium', color: '#3B82F6', value: 55, percent: '43.0%' },
  { name: 'Low', color: '#94A3B8', value: 36, percent: '28.1%' },
]

export const reportsOverTime: TrendPoint[] = []

export const reportsByCategory: SliceEntry[] = []

export const recentAdminReports: Array<{ id: string; equipment: string; location: string; reportedBy: string; status: ReportStatus; priority: Priority; date: string }> = [
  { id: 'REP-2025-0012', equipment: 'Computer Monitor', location: 'ABa 102 · ABa - 1st Floor', reportedBy: 'Juan Dela Cruz', status: 'PENDING', priority: 'High', date: 'May 16, 2025' },
  { id: 'REP-2025-0011', equipment: 'Projector', location: 'ABb 104 · ABb - 1st Floor', reportedBy: 'Maria Santos', status: 'IN PROGRESS', priority: 'Medium', date: 'May 16, 2025' },
  { id: 'REP-2025-0010', equipment: 'Printer', location: 'ABa 101 · ABa - 1st Floor', reportedBy: 'Juan Dela Cruz', status: 'PENDING', priority: 'High', date: 'May 15, 2025' },
  { id: 'REP-2025-0009', equipment: 'Electric Fan', location: 'CB 304 · CB - 3rd Floor', reportedBy: 'Pedro Reyes', status: 'RESOLVED', priority: 'Low', date: 'May 14, 2025' },
  { id: 'REP-2025-0008', equipment: 'Air Conditioner', location: 'ABd 113 · ABd - 1st Floor', reportedBy: 'Ana Villanueva', status: 'IN PROGRESS', priority: 'Critical', date: 'May 14, 2025' },
]

/* --------------------------- Analytics --------------------------- */

export const analyticsStats: MetricEntry[] = []

export const topEquipment: RankedEntry[] = []

export const topLocations: RankedEntry[] = []

/* -------------------------- Notifications ----------------------- */

export type NotificationKind = 'resolved' | 'updated' | 'assigned' | 'comment' | 'reminder'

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

export const announcementFeed: AnnouncementPost[] = [
  {
    id: 1,
    title: 'Scheduled maintenance of Computer Laboratories',
    body: 'Computer laboratories in ABa and ABc will be unavailable on May 20, 2025 from 8:00 AM to 12:00 PM while the cabling and air-conditioning units are serviced. Please save your work and plan your classes accordingly.',
    date: 'May 15, 2025',
    author: 'Admin User',
    category: 'Maintenance',
    pinned: true,
  },
  {
    id: 2,
    title: 'New defect reporting guidelines',
    body: 'Attach a clear photo of the damaged equipment and state the exact room number when filing a report. Reports with a photo are triaged faster and reach the right technician on the first pass.',
    date: 'May 10, 2025',
    author: 'Admin User',
    category: 'Guidelines',
  },
  {
    id: 3,
    title: 'Campus Care system update',
    body: 'The Campus Care portal will be updated on May 18, 2025 (Sunday) between 10:00 PM and 11:00 PM. Expect a short downtime while the database migrations run.',
    date: 'May 8, 2025',
    author: 'Admin User',
    category: 'System',
  },
  {
    id: 4,
    title: 'Welcome to Campus Care',
    body: 'Campus Care is now the official channel for reporting damaged equipment and facilities. Maintenance requests sent on paper or through group chats will no longer be accepted.',
    date: 'May 2, 2025',
    author: 'Admin User',
    category: 'General',
  },
]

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
    title: 'How to file a damage report',
    summary: 'The steps to report a damaged or malfunctioning facility.',
    body: [
      'Open Report Damage from the sidebar and fill in your name, department and contact number.',
      'Choose the exact room from the Building / Area list — for example "ABa 1st floor room 101" — so the technician knows where to go.',
      'Describe the damage, pick the damage type and attach a clear photo of the equipment.',
      'Submit the report. You will receive a report number (for example REP-2025-0012) that you can track under My Reports.',
    ],
    updated: 'May 10, 2025',
  },
  {
    id: 2,
    category: 'Reporting Guidelines',
    title: 'What to include in a report',
    summary: 'Details that help maintenance fix the issue on the first visit.',
    body: [
      'State what is wrong in plain words: no power, cracked screen, flickering display, unusual noise, or a broken part.',
      'Include the equipment type and, when visible, the property or serial number on the sticker.',
      'Mention whether the room is normally occupied during class hours so the schedule can be planned.',
      'Reports with a photo and an exact room number are triaged faster than reports without them.',
    ],
    updated: 'May 10, 2025',
  },
  {
    id: 3,
    category: 'Common Equipment Issues',
    title: 'Projector shows no signal',
    summary: 'Quick checks before reporting a projector as damaged.',
    body: [
      'Confirm the projector is switched on and the lamp indicator is not red.',
      'Press the Source or Input button and select the port the laptop is plugged into (HDMI or VGA).',
      'Try another cable or another laptop to rule out the cable and the laptop output.',
      'If the lamp is on but nothing is projected from any source, file a report so the unit can be checked by a technician.',
    ],
    updated: 'May 12, 2025',
  },
  {
    id: 4,
    category: 'Common Equipment Issues',
    title: 'Monitor is flickering or blank',
    summary: 'Isolate a cable problem from a failing monitor.',
    body: [
      'Reseat both ends of the video cable and tighten the screws of a VGA connector.',
      'Test the monitor on another desktop unit to see whether the flicker follows the monitor or stays with the computer.',
      'A monitor that flickers on every unit is usually a failing backlight or power board and should be reported.',
      'A monitor that works elsewhere points to the video card or cable, so report the desktop unit instead.',
    ],
    updated: 'May 12, 2025',
  },
  {
    id: 5,
    category: 'IT Support',
    title: 'Reset your Campus Care password',
    summary: 'Recover access to your account without visiting the office.',
    body: [
      'On the Sign In page choose the Forgot password link and enter your Mabini Colleges email address.',
      'A reset link is sent to that address and stays valid for 30 minutes.',
      'Choose a password with at least eight characters, including a number and a capital letter.',
      'If no email arrives, check the spam folder, then contact the IT Department at room 204 so the account can be reset manually.',
    ],
    updated: 'May 14, 2025',
  },
  {
    id: 6,
    category: 'IT Support',
    title: 'Request access for a new staff member',
    summary: 'How departments get accounts for new instructors.',
    body: [
      'Send the full name, employee ID, department and position of the new staff member to the IT Department.',
      'Accounts are created with the Instructor role by default; department heads can request Maintenance or Admin access in the same message.',
      'The new user receives a temporary password and is asked to change it at first sign in.',
      'Allow one working day for the account to be created and for the room assignments to appear in the system.',
    ],
    updated: 'May 14, 2025',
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
  { building: 'ABb', floor: '1st Floor', rooms: [104, 107] },
  { building: 'ABc', floor: '1st Floor', rooms: [108, 112] },
  { building: 'ABd', floor: '1st Floor', rooms: [113, 122] },
  { building: 'CB', floor: '1st Floor', rooms: [101, 105] },
  { building: 'CB', floor: '2nd Floor', rooms: [201, 205] },
  { building: 'CB', floor: '3rd Floor', rooms: [301, 305] },
  { building: 'CB', floor: '4th Floor', rooms: [401, 405] },
  { building: 'MRI Building', floor: '1st Floor', rooms: [101, 107] },
  { building: 'MRI Building', floor: '2nd Floor', rooms: [201, 212] },
  { building: 'MRI Building', floor: '3rd Floor', rooms: [301, 317] },
]

/** One option per room, e.g. "ABa 1st floor room 101", "ABa 1st floor room 102". */
export const buildingOptions = buildingFloors.flatMap(({ building, floor, rooms }) =>
  numberRange(rooms[0], rooms[1]).map(
    (room) => `${building} ${floor.toLowerCase()} room ${room}`,
  ),
)

/** Rooms offered once a building / floor is chosen in the report form. */
export const roomOptions: Record<string, string[]> = Object.fromEntries(
  buildingFloors.flatMap(({ building, floor, rooms }) =>
    numberRange(rooms[0], rooms[1]).map((room) => [
      `${building} ${floor.toLowerCase()} room ${room}`,
      [String(room)],
    ]),
  ),
)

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