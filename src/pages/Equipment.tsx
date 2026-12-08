import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FileWarning, PackageSearch, Search } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { EquipmentThumb } from '../components/EquipmentThumb'
import { equipmentList, type EquipmentStatus } from '../data/mock'
import { useReports } from '../data/reportStore'

const STATUS_STYLES: Record<EquipmentStatus, string> = {
  Working: 'bg-green-100 text-green-700 ring-green-200',
  'Needs Repair': 'bg-amber-100 text-amber-700 ring-amber-200',
  'Under Maintenance': 'bg-violet-100 text-violet-700 ring-violet-200',
}

const STATUS_TABS = ['All', 'Working', 'Needs Repair', 'Under Maintenance'] as const
type StatusTab = (typeof STATUS_TABS)[number]

interface AssetRow {
  id: string
  name: string
  category: string
  brand: string
  room: string
  building: string
  status: EquipmentStatus
  lastServiced: string
  reportCount: number
  lastReport: string
  derived: boolean
}

function StatusPill({ status }: { status: EquipmentStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-1 text-[10.5px] font-bold tracking-wide ring-1 ring-inset ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  )
}

export default function Equipment({ variant = 'instructor' }: { variant?: 'instructor' | 'admin' }) {
  const navigate = useNavigate()
  const reports = useReports()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<StatusTab>('All')
  const [category, setCategory] = useState('All')

  // Registry derived from the static catalog PLUS any asset that has been
  // reported, so repeat failures are visible even before a catalog entry exists.
  const assets = useMemo<AssetRow[]>(() => {
    const map = new Map<string, AssetRow>()

    equipmentList.forEach((item) => {
      const key = `${item.name.toLowerCase()}|${item.room.toLowerCase()}|${item.building.toLowerCase()}`
      map.set(key, {
        id: item.id,
        name: item.name,
        category: item.category,
        brand: item.brand,
        room: item.room,
        building: item.building,
        status: item.status,
        lastServiced: item.lastServiced,
        reportCount: 0,
        lastReport: '',
        derived: false,
      })
    })

    reports.forEach((report) => {
      const key = `${report.equipment.toLowerCase()}|${(report.room || '').toLowerCase()}|${(report.building || '').toLowerCase()}`
      let entry: AssetRow | undefined = map.get(key)
      if (!entry) {
        for (const [k, v] of map) {
          if (k.split('|')[0] === report.equipment.toLowerCase()) {
            entry = v
            break
          }
        }
      }
      if (entry) {
        entry.reportCount += 1
        if (!entry.lastReport || report.date > entry.lastReport) entry.lastReport = report.date
        if (entry.reportCount >= 2 && entry.status === 'Working') entry.status = 'Needs Repair'
      } else {
        const derivedKey = `${report.equipment.toLowerCase()}|${(report.room || '').toLowerCase()}|${(report.building || '').toLowerCase()}`
        map.set(derivedKey, {
          id: `AST-${map.size + 1}`,
          name: report.equipment,
          category: report.category,
          brand: '—',
          room: report.room || report.location || '',
          building: report.building || '',
          status: 'Needs Repair',
          lastServiced: report.date,
          reportCount: 1,
          lastReport: report.date,
          derived: true,
        })
      }
    })

    return Array.from(map.values())
  }, [reports])

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(assets.map((item) => item.category)))],
    [assets],
  )

  const filtered = useMemo<AssetRow[]>(() => {
    const q = query.trim().toLowerCase()
    return assets.filter((item) => {
      const matchesStatus = status === 'All' || item.status === status
      const matchesCategory = category === 'All' || item.category === category
      const matchesQuery =
        !q ||
        [item.id, item.name, item.brand, item.room, item.building, item.category].some((field) =>
          field.toLowerCase().includes(q),
        )
      return matchesStatus && matchesCategory && matchesQuery
    })
  }, [assets, query, status, category])

  const counts = useMemo(
    () => ({
      Working: assets.filter((item) => item.status === 'Working').length,
      'Needs Repair': assets.filter((item) => item.status === 'Needs Repair').length,
      'Under Maintenance': assets.filter((item) => item.status === 'Under Maintenance').length,
    }),
    [assets],
  )

  const reportsHref = variant === 'admin' ? '/admin/reports' : '/my-reports'

  return (
    <>
      <PageHeader
        title="Equipment"
        subtitle={variant === 'admin' ? 'Manage the campus asset inventory.' : 'Browse all campus equipment.'}
        variant={variant}
      />

      {/* --------------------------- Filter bar --------------------------- */}
      <div className="card mb-5 flex flex-wrap items-center justify-between gap-3 p-3.5">
        <div className="flex flex-wrap items-center gap-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatus(tab)}
              className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-[13px] font-semibold transition ${
                status === tab
                  ? 'bg-blue-600 text-white shadow-[0_6px_14px_rgba(37,99,235,0.28)]'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-700'
              }`}
            >
              {tab}
              {tab !== 'All' && (
                <span
                  className={`rounded-full px-1.5 text-[11px] font-bold ${
                    status === tab ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {counts[tab]}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-[13.5px] text-slate-600 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100"
          >
            {categories.map((option) => (
              <option key={option} value={option}>
                {option === 'All' ? 'All categories' : option}
              </option>
            ))}
          </select>

          <div className="relative w-full sm:w-auto">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              strokeWidth={2}
            />
            <input
              type="search"
              placeholder="Search equipment, ID or room..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-[13.5px] text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 sm:w-[260px]"
            />
          </div>
        </div>
      </div>

      {/* ------------------------- Phone card list ------------------------ */}
      <div className="space-y-3 md:hidden">
        {filtered.map((item) => (
          <article key={item.id} className="card p-4">
            <div className="flex items-start gap-3">
              <EquipmentThumb category={item.category} className="h-11 w-11" />
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-bold text-blue-600">{item.id}</p>
                <p className="truncate text-[14px] font-semibold text-slate-900">{item.name}</p>
                <p className="truncate text-[12.5px] text-slate-500">{item.brand}</p>
              </div>
              <StatusPill status={item.status} />
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[12px]">
              <span className="min-w-0 truncate text-slate-600">
                {item.room} · {item.building}
              </span>
              <span className="shrink-0 text-slate-400">
                {item.reportCount > 0 ? `${item.reportCount} report${item.reportCount === 1 ? '' : 's'}` : `Serviced ${item.lastServiced}`}
              </span>
            </div>

            {item.reportCount >= 2 && (
              <p className="mt-2 text-[11.5px] font-semibold text-amber-700">
                Repeat failure — {item.reportCount} reports
              </p>
            )}

            <button
              type="button"
              onClick={() => navigate('/report-damage')}
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-[12.5px] font-semibold text-blue-700 transition hover:border-blue-600 hover:bg-blue-600 hover:text-white"
            >
              <FileWarning className="h-3.5 w-3.5" strokeWidth={2} />
              Report Issue
            </button>
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="card px-4 py-10 text-center">
            <p className="text-[14px] font-semibold text-slate-700">No equipment found</p>
            <p className="mt-1 text-[12.5px] text-slate-500">
              Adjust your search, category or status.
            </p>
          </div>
        )}
      </div>

      {/* ---------------------------- Data table --------------------------- */}
      <div className="card hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1080px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                {['Equipment ID', 'Name', 'Category', 'Brand / Model', 'Location', 'Status', 'Reports', 'Action'].map(
                  (heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap px-5 py-3.5 text-[11.5px] font-semibold uppercase tracking-wider text-slate-500"
                    >
                      {heading}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-slate-100 transition last:border-0 hover:bg-slate-50/70"
                >
                  <td className="whitespace-nowrap px-5 py-4 text-[13px] font-semibold text-blue-600">
                    {item.id}
                    {item.derived && (
                      <span className="ml-1.5 text-[10px] font-medium text-slate-400">(from reports)</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <EquipmentThumb category={item.category} className="h-9 w-9" />
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-semibold text-slate-900">{item.name}</p>
                        <p className="text-[12px] text-slate-400">
                          {item.reportCount > 0 ? `Last report ${item.lastReport}` : `Serviced ${item.lastServiced}`}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-[13.5px] text-slate-600">
                    {item.category}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-[13.5px] text-slate-600">
                    {item.brand}
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-[13.5px] text-slate-700">{item.room}</p>
                    <p className="text-[12px] text-slate-400">{item.building}</p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <StatusPill status={item.status} />
                    {item.reportCount >= 2 && (
                      <span className="ml-2 inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700 ring-1 ring-inset ring-amber-200">
                        Repeat
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-[13.5px] text-slate-700">
                    {item.reportCount}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => navigate(reportsHref)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-[12.5px] font-semibold text-blue-700 transition hover:border-blue-600 hover:bg-blue-600 hover:text-white"
                      title="View related reports"
                    >
                      <FileWarning className="h-3.5 w-3.5" strokeWidth={2} />
                      Reports
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="grid place-items-center px-6 py-20 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-slate-100 text-slate-400">
              <PackageSearch className="h-6 w-6" strokeWidth={1.8} />
            </span>
            <p className="mt-4 text-[15px] font-semibold text-slate-700">No equipment found</p>
            <p className="mt-1 text-[13px] text-slate-500">
              Try a different search term, category or status filter.
            </p>
          </div>
        )}
      </div>

      <p className="mt-4 text-[13px] text-slate-500">
        Showing {filtered.length} of {assets.length} equipment
      </p>
    </>
  )
}
