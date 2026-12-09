import { useMemo, useState } from 'react'
import { AlertTriangle, Camera, CheckCircle2, CloudUpload, MapPin, PlayCircle, Search, Sparkles, X } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { PriorityBadge, StatusBadge } from '../components/Badges'
import { maintenanceStaff } from '../data/adminMock'
import {
  completeWorkOrder,
  maintenanceUser,
  setWorkOrderStatus,
  useWorkOrders,
} from '../data/maintenanceMock'

const TABS = ['Open', 'In Progress', 'Resolved', 'Overdue', 'All'] as const
type Tab = (typeof TABS)[number]

const TODAY_ISO = new Date().toISOString().slice(0, 10)

export function isOverdue(order: { status: string; dueDate?: string }): boolean {
  if (order.status === 'RESOLVED' || order.status === 'CANCELLED') return false
  return !!order.dueDate && order.dueDate < TODAY_ISO
}

const matchesTab = (tab: Tab, status: string, overdue: boolean) => {
  if (tab === 'Open') return status === 'PENDING' || status === 'IN PROGRESS'
  if (tab === 'In Progress') return status === 'IN PROGRESS'
  if (tab === 'Resolved') return status === 'RESOLVED'
  if (tab === 'Overdue') return overdue
  return true
}

export default function MaintenanceTasks() {
  const allOrders = useWorkOrders()
  // AI triage routes each job to the best-fit technician, so the board can be
  // switched to any teammate instead of only showing the signed-in account.
  const [technician, setTechnician] = useState(maintenanceUser.name)
  const orders = useMemo(
    () => allOrders.filter((order) => (order.assignedTo ?? maintenanceUser.name) === technician),
    [allOrders, technician],
  )
  const [tab, setTab] = useState<Tab>('Open')
  const [query, setQuery] = useState('')

  // A job is only marked complete after the technician attaches a proof photo.
  const [proofOrder, setProofOrder] = useState<string | null>(null)
  const [proofPhoto, setProofPhoto] = useState<string | null>(null)
  const [proofName, setProofName] = useState<string | null>(null)
  const [proofNote, setProofNote] = useState('')
  const [proofError, setProofError] = useState<string | null>(null)

  const openProof = (orderId: string) => {
    setProofOrder(orderId)
    setProofPhoto(null)
    setProofName(null)
    setProofNote('')
    setProofError(null)
  }

  const closeProof = () => {
    setProofOrder(null)
    setProofPhoto(null)
    setProofName(null)
    setProofNote('')
    setProofError(null)
  }

  const confirmComplete = (orderId: string) => {
    if (!proofPhoto) {
      setProofError('Upload a photo of the finished repair before you mark this job complete.')
      return
    }
    completeWorkOrder(orderId, {
      photo: proofPhoto,
      note: proofNote,
      by: maintenanceUser.name,
    })
    closeProof()
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return orders.filter((order) => {
      const overdue = isOverdue(order)
      const inTab = matchesTab(tab, order.status, overdue)
      const inQuery =
        !q ||
        [order.id, order.equipment, order.room, order.building, order.reportedBy].some((field) =>
          field.toLowerCase().includes(q),
        )
      return inTab && inQuery
    })
  }, [orders, tab, query])

  return (
    <>
      <PageHeader
        title="My Tasks"
        subtitle="Every repair job assigned to you, with its current status."
        variant="staff"
      />

      <div className="card mb-5 flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1">
          {TABS.map((item) => {
            const count = orders.filter((order) => matchesTab(item, order.status, isOverdue(order))).length
            return (
              <button
                key={item}
                type="button"
                onClick={() => setTab(item)}
                className={`rounded-lg px-3.5 py-2 text-[13px] font-semibold transition ${
                  tab === item
                    ? 'bg-blue-600 text-white shadow-[0_6px_14px_rgba(37,99,235,0.28)]'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                }`}
              >
                {item}
                <span
                  className={`ml-1.5 text-[11.5px] font-bold ${
                    tab === item ? 'text-blue-100' : 'text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <label className="sr-only" htmlFor="technician-filter">
            Technician
          </label>
          <select
            id="technician-filter"
            value={technician}
            onChange={(e) => setTechnician(e.target.value)}
            className="field-input sm:w-52"
          >
            {maintenanceStaff.map((member) => (
              <option key={member.id} value={member.name}>
                {member.name}
                {member.name === maintenanceUser.name ? ' (you)' : ''}
              </option>
            ))}
          </select>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
              placeholder="Search jobs, rooms or people"
              aria-label="Search tasks"
              className="field-input !pl-9"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card grid place-items-center p-10 text-center">
          <CheckCircle2 className="h-9 w-9 text-slate-300" strokeWidth={1.8} />
          <p className="mt-3 text-[14px] font-semibold text-slate-800">Nothing here</p>
          <p className="mt-1 text-[12.5px] text-slate-500">
            {technician === maintenanceUser.name
              ? 'No jobs match this filter. Try another status or clear the search.'
              : `No jobs are assigned to ${technician} right now.`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <article
              key={order.id}
              className={`card p-4 sm:p-5 ${isOverdue(order) ? 'border-l-4 border-l-red-500 bg-red-50/30' : ''}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[12px] font-bold text-blue-600">{order.id}</p>
                  <h2 className="truncate text-[15px] font-bold text-slate-900">{order.equipment}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-slate-500">
                    <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
                    <span className="truncate">
                      {order.room} · {order.building}
                    </span>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {order.triage && (
                    <span
                      className="inline-flex items-center gap-1 rounded-md bg-violet-50 px-2 py-1 text-[10.5px] font-bold uppercase tracking-wide text-violet-700 ring-1 ring-inset ring-violet-200"
                      title={`AI triage: ${order.triage.issue} · ${order.triage.skill} (${order.triage.confidence}% confidence)`}
                    >
                      <Sparkles className="h-3 w-3" strokeWidth={2.2} />
                      AI · {order.triage.confidence}%
                    </span>
                  )}
                  <PriorityBadge priority={order.priority} />
                  <StatusBadge status={order.status} />
                  {isOverdue(order) && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-red-100 px-2 py-1 text-[10.5px] font-bold uppercase tracking-wide text-red-700 ring-1 ring-inset ring-red-200">
                      Overdue
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2 text-[12.5px] text-slate-500 sm:grid-cols-3">
                <span>
                  <span className="font-semibold text-slate-700">Reported by</span> {order.reportedBy}
                </span>
                <span>
                  <span className="font-semibold text-slate-700">Reported</span> {order.date}
                </span>
                <span>
                  <span className="font-semibold text-slate-700">Due</span> {order.due}
                </span>
              </div>

              <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2.5 text-[12.5px] leading-relaxed text-slate-600">
                {order.note}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                {order.status === 'PENDING' && (
                  <button
                    type="button"
                    onClick={() => setWorkOrderStatus(order.id, 'IN PROGRESS')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-[12.5px] font-semibold text-white transition hover:bg-blue-700"
                  >
                    <PlayCircle className="h-4 w-4" />
                    Start Job
                  </button>
                )}
                {order.status === 'IN PROGRESS' && (
                  <button
                    type="button"
                    onClick={() => (proofOrder === order.id ? closeProof() : openProof(order.id))}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3.5 py-2 text-[12.5px] font-semibold text-white transition hover:bg-green-700"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Mark Resolved
                  </button>
                )}
                {order.status === 'RESOLVED' && (
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-green-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Completed
                  </span>
                )}
              </div>

              {order.status === 'IN PROGRESS' && proofOrder === order.id && (
                <div className="mt-3 rounded-xl border border-green-200 bg-green-50/50 p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[13px] font-bold text-green-900">Proof of finished work</p>
                      <p className="mt-0.5 text-[12px] text-slate-600">
                        Take or choose a photo that shows the repair is done. You cannot complete
                        this job without it.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={closeProof}
                      aria-label="Close proof upload"
                      className="rounded-md p-1 text-slate-500 transition hover:bg-white hover:text-slate-700"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[190px_1fr]">
                    <label className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 overflow-hidden rounded-xl border-2 border-dashed px-3 py-4 text-center transition ${
                      proofPhoto
                        ? 'border-green-400 bg-white'
                        : 'border-slate-300 bg-white hover:border-green-400 hover:bg-green-50/40'
                    }`}>
                      {proofPhoto ? (
                        <img
                          src={proofPhoto}
                          alt="Proof of finished repair"
                          className="h-20 w-full object-cover"
                        />
                      ) : (
                        <CloudUpload className="h-7 w-7 text-green-600" strokeWidth={1.7} />
                      )}
                      <span className="text-[12px] font-semibold text-slate-700">
                        {proofName ?? 'Upload proof photo'}
                      </span>
                      <span className="text-[11px] text-slate-400">JPG or PNG up to 5 MB</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg"
                        capture="environment"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (!file) return
                          if (!file.type.startsWith('image/')) {
                            setProofError('Choose a JPG or PNG image.')
                            return
                          }
                          if (file.size > 5 * 1024 * 1024) {
                            setProofError('The photo is larger than 5 MB. Choose a smaller image.')
                            return
                          }
                          setProofName(file.name)
                          setProofError(null)
                          const reader = new FileReader()
                          reader.onload = () =>
                            setProofPhoto(typeof reader.result === 'string' ? reader.result : null)
                          reader.readAsDataURL(file)
                        }}
                      />
                    </label>

                    <div>
                      <label className="field-label" htmlFor={`proof-note-${order.id}`}>
                        What did you do? (optional)
                      </label>
                      <input
                        id={`proof-note-${order.id}`}
                        type="text"
                        value={proofNote}
                        onChange={(e) => setProofNote(e.target.value)}
                        placeholder="e.g. Replaced the HDMI cable and tested the display"
                        className="field-input"
                      />
                      {proofError && (
                        <p
                          role="alert"
                          className="mt-2 flex items-start gap-1.5 text-[11.5px] font-medium text-red-600"
                        >
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
                          {proofError}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={closeProof}
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-[12.5px] font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => confirmComplete(order.id)}
                      disabled={!proofPhoto}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3.5 py-2 text-[12.5px] font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Confirm completion
                    </button>
                  </div>
                </div>
              )}

              {order.status === 'RESOLVED' && order.proofPhoto && (
                <div className="mt-3 flex items-start gap-3 rounded-lg border border-green-200 bg-green-50/50 p-2.5">
                  <img
                    src={order.proofPhoto}
                    alt={`Proof of finished repair for ${order.id}`}
                    className="h-16 w-24 shrink-0 rounded-md object-cover"
                  />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-[12px] font-bold text-green-800">
                      <Camera className="h-3.5 w-3.5" strokeWidth={2.1} />
                      Proof uploaded
                    </p>
                    {order.proofNote && (
                      <p className="mt-0.5 text-[12px] text-slate-600">{order.proofNote}</p>
                    )}
                    <p className="mt-0.5 text-[11.5px] text-slate-400">
                      Completed by {order.completedBy ?? order.assignedTo}
                      {order.completedAt
                        ? ` · ${new Date(order.completedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}`
                        : ''}
                    </p>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </>
  )
}
