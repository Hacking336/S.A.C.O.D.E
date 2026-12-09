import { Link } from 'react-router-dom'
import {
  Megaphone,
  FileText,
  PlusCircle,
  ClipboardList,
  Monitor,
  BookOpen,
  ArrowRight,
  ChevronRight,
  Inbox,
  type LucideIcon,
} from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { StatCard, type Tone } from '../components/StatCard'
import { StatusBadge, PriorityBadge } from '../components/Badges'
import { quickActions } from '../data/mock'
import { useReports } from '../data/reportStore'
import { useAnnouncements } from '../data/announcementStore'

const ACTION_ICONS: Record<string, LucideIcon> = {
  plus: PlusCircle,
  list: ClipboardList,
  monitor: Monitor,
  book: BookOpen,
}

export default function InstructorDashboard() {
  const reports = useReports()
  const announcements = useAnnouncements()
  const recent = reports.slice(0, 5)
  const total = reports.length
  const pending = reports.filter((r) => r.status === 'PENDING').length
  const inProgress = reports.filter((r) => r.status === 'IN PROGRESS').length
  const resolved = reports.filter((r) => r.status === 'RESOLVED').length

  const stats = [
    { label: 'Total reports', value: total, sub: 'All submissions', tone: 'blue' as Tone, icon: 'files' },
    { label: 'Pending', value: pending, sub: 'Awaiting review', tone: 'orange' as Tone, icon: 'clock' },
    { label: 'In progress', value: inProgress, sub: 'Being repaired', tone: 'purple' as Tone, icon: 'wrench' },
    { label: 'Resolved', value: resolved, sub: 'Completed', tone: 'green' as Tone, icon: 'check' },
  ]

  return (
    <>
      <PageHeader
        title={
          <>
            Campus Care <span className="align-middle">👋</span>
          </>
        }
        subtitle="Report defective equipment and track your submissions."
        variant="instructor"
      />

      {/* --------------------------- KPI tiles --------------------------- */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.label}
            label={stat.label}
            value={stat.value}
            sub={stat.sub}
            tone={stat.tone}
            icon={stat.icon}
          />
        ))}
      </div>

      {/* ------------------------- Quick actions ------------------------- */}
      <section className="mt-8">
        <h2 className="mb-4 text-[17px] font-bold text-slate-900">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = ACTION_ICONS[action.icon]
            return (
              <Link
                key={action.title}
                to={action.to}
                className="card group flex items-start gap-3.5 p-5 transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-card-hover"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                  <Icon className="h-5 w-5" strokeWidth={1.9} />
                </span>
                <span className="min-w-0">
                  <span className="flex items-center gap-1 text-[14.5px] font-semibold text-slate-900">
                    {action.title}
                    <ArrowRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
                  </span>
                  <span className="mt-1 block text-[12.5px] leading-relaxed text-slate-500">
                    {action.description}
                  </span>
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      {/* ---------------------------- My reports -------------------------- */}
      <section className="mt-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-[17px] font-bold text-slate-900">Recent Reports</h2>
          <Link
            to="/my-reports"
            className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-semibold text-slate-600 shadow-card transition hover:bg-slate-50"
          >
            View All
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="card flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-slate-100 text-slate-400">
              <Inbox className="h-6 w-6" strokeWidth={1.9} />
            </span>
            <p className="text-[14.5px] font-semibold text-slate-700">No reports yet</p>
            <p className="max-w-sm text-[13px] text-slate-500">
              Submitted defect reports will appear here. Start by reporting a defective equipment.
            </p>
            <Link
              to="/report-damage"
              className="mt-2 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-[13px] font-semibold text-white shadow-card transition hover:bg-blue-700"
            >
              <PlusCircle className="h-4 w-4" />
              Report a Defect
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-3 md:hidden">
              {recent.map((report) => (
                <Link key={report.id} to={`/reports/${report.id}`} className="card block p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[12px] font-bold text-blue-600">{report.id}</p>
                      <p className="truncate text-[14px] font-semibold text-slate-900">
                        {report.equipment}
                      </p>
                      <p className="truncate text-[12.5px] text-slate-500">{report.location}</p>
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

            <div className="card hidden overflow-hidden md:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80">
                    <th className="px-5 py-3.5 text-[11.5px] font-semibold uppercase tracking-wider text-slate-500">
                      Report ID
                    </th>
                    <th className="px-5 py-3.5 text-[11.5px] font-semibold uppercase tracking-wider text-slate-500">
                      Equipment
                    </th>
                    <th className="px-5 py-3.5 text-[11.5px] font-semibold uppercase tracking-wider text-slate-500">
                      Location
                    </th>
                    <th className="px-5 py-3.5 text-[11.5px] font-semibold uppercase tracking-wider text-slate-500">
                      Status
                    </th>
                    <th className="px-5 py-3.5 text-[11.5px] font-semibold uppercase tracking-wider text-slate-500">
                      Date Reported
                    </th>
                    <th className="px-5 py-3.5 text-[11.5px] font-semibold uppercase tracking-wider text-slate-500">
                      Priority
                    </th>
                    <th className="px-5 py-3.5" />
                  </tr>
                </thead>
                <tbody>
                  {recent.map((report) => (
                    <tr
                      key={report.id}
                      className="border-b border-slate-100 transition last:border-0 hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4 text-[13.5px] font-semibold text-blue-600">
                        <Link to={`/reports/${report.id}`}>{report.id}</Link>
                      </td>
                      <td className="px-5 py-4 text-[13.5px] text-slate-700">{report.equipment}</td>
                      <td className="px-5 py-4 text-[13.5px] text-slate-600">{report.location}</td>
                      <td className="px-5 py-4">
                        <StatusBadge status={report.status} />
                      </td>
                      <td className="px-5 py-4 text-[13.5px] text-slate-600">{report.date}</td>
                      <td className="px-5 py-4">
                        <PriorityBadge priority={report.priority} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          to={`/reports/${report.id}`}
                          className="text-[13px] font-semibold text-blue-600 hover:text-blue-700"
                        >
                          View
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

      {/* ------------------------- Announcements -------------------------- */}
      {announcements.length > 0 && (
        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-blue-100 text-blue-600">
                <Megaphone className="h-[17px] w-[17px]" strokeWidth={2} />
              </span>
              <h2 className="text-[17px] font-bold text-slate-900">Recent Announcements</h2>
            </div>
            <Link
              to="/announcements"
              className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-[13px] font-semibold text-slate-600 shadow-card transition hover:bg-slate-50"
            >
              View All
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="space-y-3">
            {announcements.map((item) => (
              <article
                key={item.id}
                className="card flex items-start gap-4 p-4 transition-shadow hover:shadow-card-hover"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-blue-100 text-blue-600">
                  <FileText className="h-5 w-5" strokeWidth={1.9} />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[14.5px] font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-slate-500">
                    {item.body}
                  </p>
                </div>
                <span className="shrink-0 whitespace-nowrap text-[12.5px] text-slate-400">
                  {item.date}
                </span>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
