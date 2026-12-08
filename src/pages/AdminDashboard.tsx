import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowUpNarrowWide, Eye, ChevronRight, PieChart as PieChartIcon } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { StatCard, type Tone } from '../components/StatCard'
import { StatusBadge, PriorityBadge } from '../components/Badges'
import type { Priority, ReportStatus } from '../data/mock'
import { ReportPriorityQueue } from '../lib/reportPriorityQueue'
import { useReports } from '../data/reportStore'

const AXIS_TICK = { fill: '#94A3B8', fontSize: 12 }

const STATUS_ORDER: ReportStatus[] = ['PENDING', 'IN PROGRESS', 'RESOLVED', 'CANCELLED']
const STATUS_LABELS: Record<ReportStatus, string> = {
  PENDING: 'Pending',
  'IN PROGRESS': 'In Progress',
  RESOLVED: 'Resolved',
  CANCELLED: 'Cancelled',
}
const STATUS_COLORS: Record<ReportStatus, string> = {
  PENDING: '#F59E0B',
  'IN PROGRESS': '#8B5CF6',
  RESOLVED: '#22C55E',
  CANCELLED: '#94A3B8',
}

const PRIORITY_ORDER: Priority[] = ['Critical', 'High', 'Medium', 'Low']
const PRIORITY_COLORS: Record<Priority, string> = {
  Critical: '#EF4444',
  High: '#F97316',
  Medium: '#3B82F6',
  Low: '#94A3B8',
}

function ChartCard({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="card p-6">
      <h2 className="mb-5 text-[15.5px] font-bold text-slate-900">{title}</h2>
      {children}
    </div>
  )
}

function ChartEmpty() {
  return (
    <div className="grid h-[220px] place-items-center rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-6 text-center">
      <div>
        <PieChartIcon className="mx-auto h-8 w-8 text-slate-300" strokeWidth={1.8} />
        <p className="mt-3 text-[13.5px] font-semibold text-slate-700">No reports yet</p>
        <p className="mt-1 text-[12.5px] text-slate-500">
          This chart fills in as damage reports are filed.
        </p>
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const reports = useReports()
  const total = reports.length

  const countByStatus = useMemo(
    () =>
      STATUS_ORDER.map((status) => {
        const value = reports.filter((report) => report.status === status).length
        return {
          status,
          name: STATUS_LABELS[status],
          color: STATUS_COLORS[status],
          value,
          percent: total > 0 ? `${((value / total) * 100).toFixed(1)}%` : '0%',
        }
      }),
    [reports, total],
  )

  const countByPriority = useMemo(
    () =>
      PRIORITY_ORDER.map((priority) => {
        const value = reports.filter((report) => report.priority === priority).length
        return {
          priority,
          name: priority,
          color: PRIORITY_COLORS[priority],
          value,
          percent: total > 0 ? `${((value / total) * 100).toFixed(1)}%` : '0%',
        }
      }),
    [reports, total],
  )

  // DSA #1 — max heap: Critical first, then High, Medium, Low.
  const recentReportsByUrgency = useMemo(
    () => ReportPriorityQueue.from(reports).drainSorted().slice(0, 5),
    [reports],
  )

  // Reporter accountability: group reports by reporter name/ID.
  const reporterStats = useMemo(() => {
    const map = new Map<string, { name: string; count: number; resolved: number; lastDate: string }>()
    reports.forEach((r) => {
      const key = r.reportedBy || 'Unknown'
      const prev = map.get(key)
      if (prev) {
        prev.count += 1
        if (r.status === 'RESOLVED') prev.resolved += 1
        if (r.date > prev.lastDate) prev.lastDate = r.date
      } else {
        map.set(key, {
          name: key,
          count: 1,
          resolved: r.status === 'RESOLVED' ? 1 : 0,
          lastDate: r.date,
        })
      }
    })
    return Array.from(map.values()).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
  }, [reports])

  const statCards = useMemo(() => {
    const count = (status: ReportStatus) =>
      reports.filter((report) => report.status === status).length
    return [
      { label: 'Total Reports', value: total, tone: 'blue' as Tone, icon: 'file' },
      { label: 'Pending', value: count('PENDING'), tone: 'orange' as Tone, icon: 'clock' },
      { label: 'In Progress', value: count('IN PROGRESS'), tone: 'purple' as Tone, icon: 'wrench' },
      { label: 'Resolved', value: count('RESOLVED'), tone: 'green' as Tone, icon: 'check' },
      { label: 'Cancelled', value: count('CANCELLED'), tone: 'slate' as Tone, icon: 'x' },
    ]
  }, [reports, total])

  return (
    <>
      <PageHeader
        title="Admin Dashboard"
        subtitle="Overview of all equipment reports across the campus."
        variant="admin"
      />

      {/* --------------------------- Stat cards --------------------------- */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {statCards.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            tone={stat.tone}
            icon={stat.icon}
          />
        ))}
      </div>

      {/* ------------------------------ Charts ---------------------------- */}
      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ChartCard title="Reports by Status">
          {total === 0 ? (
            <ChartEmpty />
          ) : (
            <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[minmax(0,220px)_1fr]">
              <div className="relative h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={countByStatus}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={88}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {countByStatus.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number, name: string) => [`${value} reports`, name]}
                      contentStyle={{
                        borderRadius: 10,
                        border: '1px solid #E2E8F0',
                        fontSize: 12.5,
                        boxShadow: '0 12px 30px rgba(15,23,42,0.12)',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 grid place-items-center">
                  <div className="text-center">
                    <p className="text-[24px] font-bold leading-none text-slate-900">{total}</p>
                    <p className="mt-1 text-[11.5px] font-medium text-slate-400">Total</p>
                  </div>
                </div>
              </div>

              <ul className="space-y-3">
                {countByStatus.map((item) => (
                  <li key={item.name} className="flex items-center gap-3">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="flex-1 truncate text-[13px] text-slate-600">{item.name}</span>
                    <span className="text-[13.5px] font-bold text-slate-900">{item.value}</span>
                    <span className="w-11 text-right text-[12px] text-slate-400">{item.percent}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Reports by Priority">
          {total === 0 ? (
            <ChartEmpty />
          ) : (
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={countByPriority}
                  layout="vertical"
                  margin={{ top: 4, right: 24, bottom: 4, left: 4 }}
                  barCategoryGap={22}
                >
                  <XAxis type="number" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    tick={AXIS_TICK}
                    axisLine={false}
                    tickLine={false}
                    width={68}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(37,99,235,0.06)' }}
                    formatter={(value: number) => [`${value} reports`, 'Reports']}
                    contentStyle={{
                      borderRadius: 10,
                      border: '1px solid #E2E8F0',
                      fontSize: 12.5,
                      boxShadow: '0 12px 30px rgba(15,23,42,0.12)',
                    }}
                  />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                    {countByPriority.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartCard>
      </div>

      {/* -------------------------- Reporter accountability ---------------- */}
      <section className="mt-8">
        <div className="mb-4 flex items-center gap-2.5">
          <h2 className="text-[17px] font-bold text-slate-900">Reporter Accountability</h2>
          <span className="hidden items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1 text-[10.5px] font-bold uppercase tracking-wide text-slate-600 ring-1 ring-inset ring-slate-200 sm:inline-flex">
            {reporterStats.length} reporter{reporterStats.length === 1 ? '' : 's'}
          </span>
        </div>

        {reporterStats.length === 0 ? (
          <div className="card grid place-items-center px-6 py-12 text-center">
            <p className="text-[14px] font-semibold text-slate-700">No reporters yet</p>
            <p className="mt-1 text-[12.5px] text-slate-500">
              Reporter stats appear as damage reports are filed.
            </p>
          </div>
        ) : (
          <div className="card hidden overflow-x-auto md:block">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80">
                  {['Reporter (name / ID)', 'Reports', 'Resolved', 'Last Report', 'Flag'].map((heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap px-5 py-3.5 text-[11.5px] font-semibold uppercase tracking-wider text-slate-500"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {reporterStats.map((r) => (
                  <tr key={r.name} className="border-b border-slate-100 transition last:border-0 hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-5 py-3.5 text-[13.5px] font-semibold text-slate-800">
                      {r.name}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-[13.5px] text-slate-700">{r.count}</td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-[13.5px] text-slate-700">
                      {r.resolved}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-[13.5px] text-slate-600">{r.lastDate}</td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      {r.count >= 3 ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 text-[10.5px] font-bold uppercase tracking-wide text-amber-700 ring-1 ring-inset ring-amber-200">
                          Repeat reporter
                        </span>
                      ) : (
                        <span className="text-[12px] text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* phone */}
        {reporterStats.length > 0 && (
          <div className="space-y-2 md:hidden">
            {reporterStats.map((r) => (
              <div key={r.name} className="card p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13.5px] font-semibold text-slate-800">{r.name}</p>
                  {r.count >= 3 && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 text-[10.5px] font-bold uppercase tracking-wide text-amber-700 ring-1 ring-inset ring-amber-200">
                      Repeat
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[12.5px] text-slate-500">
                  {r.count} report{r.count === 1 ? '' : 's'} · {r.resolved} resolved · last {r.lastDate}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* -------------------------- Recent reports ------------------------ */}
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-[17px] font-bold text-slate-900">Recent Reports</h2>
            <span className="hidden items-center gap-1.5 rounded-md bg-blue-50 px-2 py-1 text-[10.5px] font-bold uppercase tracking-wide text-blue-700 ring-1 ring-inset ring-blue-200 sm:inline-flex">
              <ArrowUpNarrowWide className="h-3 w-3" strokeWidth={2.2} />
              Urgent first
            </span>
          </div>
          <Link
            to="/admin/reports"
            className="flex items-center gap-1 text-[13px] font-semibold text-blue-600 hover:text-blue-700"
          >
            View All Reports
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        {recentReportsByUrgency.length === 0 ? (
          <div className="card grid place-items-center px-6 py-16 text-center">
            <PieChartIcon className="h-9 w-9 text-slate-300" strokeWidth={1.8} />
            <p className="mt-3 text-[14px] font-semibold text-slate-800">No reports yet</p>
            <p className="mt-1 max-w-sm text-[12.5px] text-slate-500">
              Nothing has been reported so far. New damage reports appear here, most urgent first.
            </p>
          </div>
        ) : (
          <>
            {/* phone: one card per report */}
            <div className="space-y-3 md:hidden">
              {recentReportsByUrgency.map((report) => (
                <Link key={report.id} to={`/reports/${report.id}`} className="card block p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[12px] font-bold text-blue-600">{report.id}</p>
                      <p className="truncate text-[14px] font-semibold text-slate-900">
                        {report.equipment}
                      </p>
                      <p className="truncate text-[12.5px] text-slate-500">
                        {report.location} · {report.reportedBy}
                      </p>
                    </div>
                    <PriorityBadge priority={report.priority} />
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <StatusBadge status={report.status} />
                    <span className="text-[12px] text-slate-400">{report.date}</span>
                  </div>
                </Link>
              ))}
            </div>

            <div className="card hidden overflow-x-auto md:block">
              <table className="w-full min-w-[900px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80">
                    {['Report ID', 'Equipment', 'Location', 'Reported By', 'Status', 'Priority', 'Date Reported', 'Actions'].map(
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
                  {recentReportsByUrgency.map((report) => (
                    <tr
                      key={report.id}
                      className="border-b border-slate-100 transition last:border-0 hover:bg-slate-50/70"
                    >
                      <td className="whitespace-nowrap px-5 py-4 text-[13.5px] font-semibold text-blue-600">
                        <Link to={`/reports/${report.id}`}>{report.id}</Link>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-[13.5px] text-slate-700">
                        {report.equipment}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-[13.5px] text-slate-600">
                        {report.location}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-[13.5px] text-slate-600">
                        {report.reportedBy}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <StatusBadge status={report.status} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <PriorityBadge priority={report.priority} />
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-[13.5px] text-slate-600">
                        {report.date}
                      </td>
                      <td className="px-5 py-4">
                        <Link
                          to={`/reports/${report.id}`}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
                          aria-label={`View ${report.id}`}
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </>
  )
}
