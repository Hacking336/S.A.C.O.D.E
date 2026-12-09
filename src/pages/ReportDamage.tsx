import { useState } from 'react'
import { CheckCircle2, CloudUpload, RotateCcw, Send, AlertTriangle, UserCheck } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { addReport } from '../data/reportStore'
import {
  buildingOptions,
  categoryOptions,
  damageTypeOptions,
  demoReporterId,
  equipmentOptions,
  findReporter,
  roomOptions,
} from '../data/mock'
import { findDirectoryReporter } from '../data/directoryStore'

type PriorityChoice = 'Critical' | 'High' | 'Medium' | 'Low'

const PRIORITY_OPTIONS: { value: PriorityChoice; dot: string; label: string; sub: string }[] = [
  { value: 'Critical', dot: 'bg-red-500', label: 'Critical', sub: 'Needs immediate attention' },
  { value: 'High', dot: 'bg-orange-500', label: 'High', sub: 'Should be fixed soon' },
  { value: 'Medium', dot: 'bg-yellow-400', label: 'Medium', sub: 'Can be scheduled later' },
  { value: 'Low', dot: 'bg-green-500', label: 'Low', sub: 'Minor issue' },
]

const SELECTED_RING: Record<PriorityChoice, string> = {
  Critical: 'border-red-500 ring-2 ring-red-100 bg-red-50/40',
  High: 'border-orange-500 ring-2 ring-orange-100 bg-orange-50/40',
  Medium: 'border-yellow-400 ring-2 ring-yellow-100 bg-yellow-50/40',
  Low: 'border-green-500 ring-2 ring-green-100 bg-green-50/40',
}

const EMPTY_FORM = {
  reporterName: '',
  reporterId: '',
  equipmentName: '',
  category: '',
  serialNumber: '',
  building: '',
  room: '',
  damageType: '',
  description: '',
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-5 flex items-center gap-2.5">
      <span className="h-4 w-1 rounded-full bg-blue-600" />
      <h2 className="text-[15.5px] font-bold text-slate-900">{children}</h2>
    </div>
  )
}

export default function ReportDamage() {
  const [form, setForm] = useState(EMPTY_FORM)
  const [priority, setPriority] = useState<PriorityChoice>('Critical')
  const [fileName, setFileName] = useState<string | null>(null)
  // The uploaded photo is kept as a data URL: it is the image the AI triage step reads.
  const [photo, setPhoto] = useState<string | null>(null)
  const [sentId, setSentId] = useState<string | null>(null)

  // The typed ID must match the school roster (seeded people or accounts the
  // admin created), and the name must be the name saved for that ID.
  const matchedReporter =
    findReporter(form.reporterId) ?? findDirectoryReporter(form.reporterId)
  const idUnknown = form.reporterId.trim().length > 0 && !matchedReporter

  const sameName = (a: string, b: string) =>
    a.trim().replace(/\s+/g, ' ').toLowerCase() === b.trim().replace(/\s+/g, ' ').toLowerCase()

  const nameMismatch =
    Boolean(matchedReporter) &&
    form.reporterName.trim().length > 0 &&
    !sameName(form.reporterName, matchedReporter!.name)

  const useDemoId = () => {
    const demo = findReporter(demoReporterId)
    setForm((prev) => ({ ...prev, reporterId: demoReporterId, reporterName: demo?.name ?? prev.reporterName }))
  }

  const update = (key: keyof typeof EMPTY_FORM) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }))

  const handleReset = () => {
    setForm(EMPTY_FORM)
    setPriority('Critical')
    setFileName(null)
    setPhoto(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    // Do not submit an ID number that is not in the school records, or a name
    // that does not belong to that ID number.
    if (!matchedReporter || nameMismatch) return
    const equipment = form.equipmentName.trim() || form.category || 'Unspecified equipment'
    // Submit to the shared queue both sides read, photo included.
    const report = await addReport({
      equipment,
      category: form.category || 'Others',
      serialNumber: form.serialNumber,
      room: form.room,
      building: form.building,
      location: [form.room, form.building].filter(Boolean).join(' · ') || 'Location not given',
      description: form.description,
      photos: photo ? [photo] : [],
      photo: photo ?? undefined,
      role: 'Instructor',
      reportedBy: matchedReporter.name,
      reporterId: matchedReporter.id,
      priority,
      status: 'PENDING',
    })
    setSentId(report.id)
    handleReset()
  }

  return (
    <>
      <PageHeader
        title="Report Damaged Equipment"
        subtitle="Fill in the details of the damaged equipment."
        backTo="/dashboard"
        variant="instructor"
      />

      {sentId && (
        <div className="mb-4 flex items-start gap-2.5 rounded-lg bg-green-50 px-3.5 py-3 text-[12.5px] font-medium text-green-800 ring-1 ring-inset ring-green-200">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
          <p>
            Report {sentId} submitted. It now appears in My Reports and the admin queue.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card p-7">
        {/* ----------------------------- Reporter ----------------------------- */}
        <SectionTitle>Reporter Information</SectionTitle>

        <div className="grid max-w-2xl grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="reporterId">
              ID Number <span className="text-red-500">*</span>
            </label>
            <input
              id="reporterId"
              type="text"
              placeholder={`e.g. ${demoReporterId}`}
              className={`field-input ${idUnknown ? 'border-red-400 ring-2 ring-red-100' : ''}`}
              value={form.reporterId}
              onChange={update('reporterId')}
              aria-invalid={idUnknown}
              aria-describedby="reporterIdHelp"
              required
            />
            <div id="reporterIdHelp" aria-live="polite">
              {idUnknown ? (
                <p className="mt-1.5 flex items-start gap-1.5 text-[11.5px] font-medium text-red-600">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
                  ID number not found in the school records. Check the number, or
                  enter the demo ID below.
                </p>
              ) : matchedReporter ? (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11.5px] font-medium text-green-700">
                  <UserCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
                  Found: {matchedReporter.name} · {matchedReporter.role}
                </p>
              ) : (
                <p className="mt-1.5 text-[11.5px] text-slate-400">
                  Enter the ID number printed on your school ID.
                </p>
              )}
              <button
                type="button"
                onClick={useDemoId}
                className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-dashed border-slate-300 px-2.5 py-1 text-[11.5px] font-semibold text-slate-600 transition hover:border-blue-400 hover:text-blue-700"
              >
                Use demo ID: {demoReporterId}
              </button>
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="reporterName">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              id="reporterName"
              type="text"
              placeholder="e.g. Juan Dela Cruz"
              className="field-input"
              value={form.reporterName}
              onChange={update('reporterName')}
              required
            />
            {nameMismatch ? (
              <p className="mt-1.5 flex items-start gap-1.5 text-[11.5px] font-medium text-red-600">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
                This name does not match ID {matchedReporter?.id}. Type the full name saved
                for that ID number, or check the ID.
              </p>
            ) : (
              <p className="mt-1.5 text-[11.5px] text-slate-400">
                No account needed. The name and ID must match the school records.
              </p>
            )}
          </div>
        </div>

        <div className="my-7 h-px bg-slate-200" />

        {/* ----------------------- Equipment information ---------------------- */}
        <SectionTitle>Equipment Information</SectionTitle>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="equipmentName">
              Equipment Name <span className="text-red-500">*</span>
            </label>
            <input
              id="equipmentName"
              className="field-input"
              placeholder="Choose from the list or type the name"
              list="equipment-name-options"
              value={form.equipmentName}
              onChange={update('equipmentName')}
              required
            />
            <datalist id="equipment-name-options">
              {equipmentOptions.map((option) => (
                <option key={option} value={option} />
              ))}
            </datalist>
            <p className="mt-1.5 text-[11.5px] text-slate-400">
              Not in the list? Type its name.
            </p>
          </div>

          <div>
            <label className="field-label" htmlFor="category">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              id="category"
              className="field-input appearance-none"
              value={form.category}
              onChange={update('category')}
            >
              <option value="">Select category</option>
              {categoryOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="field-label" htmlFor="serialNumber">
              Serial Number (optional)
            </label>
            <input
              id="serialNumber"
              type="text"
              placeholder="Enter serial number"
              className="field-input"
              value={form.serialNumber}
              onChange={update('serialNumber')}
            />
          </div>
        </div>

        <div className="my-7 h-px bg-slate-200" />

        {/* ------------------------------ Location ---------------------------- */}
        <SectionTitle>Location</SectionTitle>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="building">
              Building / Area <span className="text-red-500">*</span>
            </label>
            <select
              id="building"
              className="field-input appearance-none"
              value={form.building}
              onChange={(e) => {
                const building = e.target.value
                // Location is chosen by building + floor; room/office is entered separately.
                setForm((prev) => ({ ...prev, building, room: '' }))
              }}
            >
              <option value="">Select building / area</option>
              {buildingOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="field-label" htmlFor="room">
              Room / Office <span className="text-red-500">*</span>
            </label>
            <input
              id="room"
              type="text"
              placeholder="e.g. Room 204"
              className="field-input"
              list="room-options"
              value={form.room}
              onChange={update('room')}
            />
            <datalist id="room-options">
              {(roomOptions[form.building] ?? []).map((room) => (
                <option key={room} value={room} />
              ))}
            </datalist>
          </div>
        </div>

        <div className="my-7 h-px bg-slate-200" />

        {/* --------------------------- Damage details ------------------------- */}
        <SectionTitle>Damage Details</SectionTitle>

        <div className="max-w-xl">
          <label className="field-label" htmlFor="damageType">
            Type of Damage <span className="text-red-500">*</span>
          </label>
          <select
            id="damageType"
            className="field-input appearance-none"
            value={form.damageType}
            onChange={update('damageType')}
          >
            <option value="">Select type of damage</option>
            {damageTypeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        {/* Priority selector */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {PRIORITY_OPTIONS.map((option) => {
            const selected = priority === option.value
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setPriority(option.value)}
                aria-pressed={selected}
                className={`rounded-xl border-2 px-4 py-3.5 text-left transition ${
                  selected
                    ? SELECTED_RING[option.value]
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className={`h-3 w-3 rounded-full ${option.dot}`} />
                  <span className="text-[14px] font-bold text-slate-900">{option.label}</span>
                </span>
                <span className="mt-1 block text-[12px] text-slate-500">{option.sub}</span>
              </button>
            )
          })}
        </div>

        {/* Description */}
        <div className="mt-6 max-w-3xl">
          <label className="field-label" htmlFor="description">
            Description of Damage <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <textarea
              id="description"
              rows={5}
              maxLength={500}
              placeholder="Please describe the issue or defect in detail..."
              className="field-input resize-y pr-16 pb-7"
              value={form.description}
              onChange={update('description')}
            />
            <span className="pointer-events-none absolute bottom-2.5 right-3.5 text-[11.5px] tabular-nums text-slate-400">
              {form.description.length}/500
            </span>
          </div>
        </div>

        {/* Photo upload */}
        <div className="mt-6 max-w-3xl">
          <label className="field-label">
            Upload Photo (Required)
          </label>
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/60 px-6 py-9 text-center transition hover:border-blue-400 hover:bg-blue-50/40">
            <CloudUpload className="h-9 w-9 text-blue-500" strokeWidth={1.6} />
            <span className="text-[13.5px] font-medium text-slate-700">
              {fileName ?? 'Drag and drop an image here or click to browse'}
            </span>
            <span className="text-[12px] text-slate-400">JPG, PNG up to 5MB</span>
            <input
              type="file"
              accept="image/png,image/jpeg"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (!file) return
                setFileName(file.name)
                const reader = new FileReader()
                reader.onload = () =>
                  setPhoto(typeof reader.result === 'string' ? reader.result : null)
                reader.readAsDataURL(file)
              }}
            />
          </label>
        </div>

        {/* ------------------------------- Actions ---------------------------- */}
        <div className="mt-8 flex items-center justify-end gap-3 border-t border-slate-200 pt-6">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-[14px] font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </button>
          <button
            type="submit"
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-[14px] font-semibold text-white shadow-[0_8px_20px_rgba(37,99,235,0.3)] transition hover:bg-blue-700"
          >
            <Send className="h-4 w-4" />
            Submit Report
          </button>
        </div>
      </form>
    </>
  )
}
