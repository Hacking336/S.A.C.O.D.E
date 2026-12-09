import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Bell, MessageCircle, ChevronDown, LogOut, RefreshCw, UserRound, Wrench } from 'lucide-react'
import { adminUser, currentUser, type NotificationItem, type NotificationKind } from '../data/mock'
import { maintenanceUser } from '../data/maintenanceMock'
import { useMyWorkOrders } from '../data/maintenanceMock'
import { useNotifications, markNotificationRead, markAllNotificationsRead } from '../data/notificationStore'
import { logout as authLogout } from '../data/authStore'
import { UserAvatar } from './Avatar'

interface PageHeaderProps {
  title: ReactNode
  subtitle?: string
  backTo?: string
  variant: 'instructor' | 'admin' | 'staff'
  /** page-specific controls rendered to the left of the icon cluster */
  extra?: ReactNode
}

export function PageHeader({ title, subtitle, backTo, variant, extra }: PageHeaderProps) {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [bellOpen, setBellOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const bellRef = useRef<HTMLDivElement>(null)
  const user =
    variant === 'instructor' ? currentUser : variant === 'admin' ? adminUser : maintenanceUser

  const isPublic = variant === 'instructor'

  // Real unread counts only — never a decorative dot.
  const allMyWorkOrders = useMyWorkOrders()
  const storeNotifications = useNotifications(variant === 'staff' ? 'staff' : variant)

  const workOrderNotifications: NotificationItem[] = allMyWorkOrders.map((o, i) => ({
    id: 1000 + i,
    kind: 'assigned' as NotificationKind,
    title: `Task assigned: ${o.equipment}`,
    message: `${o.location} · ${o.priority} priority`,
    time: o.date,
    read: o.status !== 'PENDING',
  }))
  const storeItems: NotificationItem[] = storeNotifications.map((n) => ({
    id: n.id,
    kind: n.kind,
    title: n.title,
    message: n.message,
    time: n.time,
    read: n.read,
  }))
  // Staff see their task list and shared notices (announcements are global).
  const baseNotifications: NotificationItem[] =
    variant === 'staff' ? [...workOrderNotifications, ...storeItems] : storeItems

  const [readIds, setReadIds] = useState<Set<number>>(new Set())
  const notifItems = baseNotifications.map((n) =>
    readIds.has(n.id) ? { ...n, read: true } : n,
  )
  const unreadCount = notifItems.filter((n) => !n.read).length

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  useEffect(() => {
    if (!bellOpen) return
    const onClick = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) setBellOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [bellOpen])

  return (
    <header className="mb-5 flex flex-wrap items-start justify-between gap-3 sm:mb-6 sm:gap-4">
      <div className="flex items-start gap-3">
        {backTo && (
          <button
            type="button"
            onClick={() => navigate(backTo)}
            className="mt-0.5 grid h-9 w-9 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-card transition hover:bg-slate-50"
            aria-label="Go back"
          >
            <ArrowLeft className="h-[18px] w-[18px]" />
          </button>
        )}
        <div>
          <h1 className="text-[21px] font-bold leading-tight text-slate-900 sm:text-[26px]">
            {title}
          </h1>
          {subtitle && <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-2.5">
        {extra}

        {/* Notification bell — clickable wedge with real notifications. */}
        <div className="relative" ref={bellRef}>
          <button
            type="button"
            onClick={() => setBellOpen((v) => !v)}
            className="relative grid h-10 w-10 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-card transition hover:bg-slate-50"
            aria-label="Notifications"
            aria-expanded={bellOpen}
          >
            <Bell className="h-[18px] w-[18px]" strokeWidth={1.9} />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-[20px] place-items-center rounded-full bg-red-500 px-1.5 text-[10.5px] font-bold leading-none text-white ring-2 ring-white">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </button>

          {bellOpen && (
            <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-panel">
              <div className="flex items-center justify-between px-4 py-3">
                <p className="text-[13.5px] font-semibold text-slate-800">Notifications</p>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (variant === 'staff') {
                        setReadIds(new Set(notifItems.map((n) => n.id)))
                      } else {
                        markAllNotificationsRead(variant)
                        setReadIds(new Set(notifItems.map((n) => n.id)))
                      }
                    }}
                    className="text-[12px] font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 border-t border-slate-100">
                {notifItems.length === 0 ? (
                  <div className="px-4 py-8 text-center text-[13px] text-slate-500">
                    No notifications yet.
                  </div>
                ) : (
                  notifItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setReadIds((prev) => new Set(prev).add(item.id))
                        if (variant !== 'staff') markNotificationRead(item.id)
                      }}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-slate-50 ${
                        item.read ? 'bg-white' : 'bg-blue-50/40'
                      }`}
                    >
                      <span
                        className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                          item.read ? 'bg-slate-300' : 'bg-blue-600'
                        }`}
                      />
                      <span className="min-w-0 flex-1">
                        <span className={`block text-[13px] ${item.read ? 'font-medium text-slate-700' : 'font-bold text-slate-900'}`}>
                          {item.title}
                        </span>
                        <span className="mt-0.5 block text-[12.5px] text-slate-500">{item.message}</span>
                        <span className="mt-1 block text-[11.5px] text-slate-400">{item.time}</span>
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {!isPublic && (
          <>
            <button
              type="button"
              className="hidden h-10 w-10 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-card transition hover:bg-slate-50 sm:grid"
              aria-label="Messages"
            >
              <MessageCircle className="h-[18px] w-[18px]" strokeWidth={1.9} />
            </button>

            <div className="relative" ref={ref}>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 shadow-card transition hover:bg-slate-50"
              >
                <UserAvatar
                  variant={variant}
                  initials={user.initials}
                  tone={variant === 'admin' ? 'bg-indigo-600' : 'bg-teal-600'}
                />
                <span className="hidden text-left leading-tight sm:block">
                  <span className="block text-[13px] font-semibold text-slate-800">{user.name}</span>
                  <span className="block text-[11px] text-slate-500">{user.role}</span>
                </span>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>

              {open && (
                <div className="absolute right-0 top-[calc(100%+8px)] z-50 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white py-1.5 shadow-panel">
                  <div className="px-4 py-2.5">
                    <p className="text-[13px] font-semibold text-slate-800">{user.name}</p>
                    <p className="truncate text-[11.5px] text-slate-500">{user.email}</p>
                  </div>
                  <div className="my-1 h-px bg-slate-100" />
                  {variant !== 'staff' && (
                    <Link
                      to={variant === 'admin' ? '/admin/profile' : '/profile'}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-slate-700 hover:bg-slate-50"
                    >
                      <UserRound className="h-4 w-4 text-slate-400" />
                      My Profile
                    </Link>
                  )}
                  <Link
                    to="/dashboard"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-slate-700 hover:bg-slate-50"
                  >
                    <RefreshCw className="h-4 w-4 text-slate-400" />
                    Switch to Instructor view
                  </Link>
                  {variant === 'admin' && (
                    <Link
                      to="/maintenance"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-slate-700 hover:bg-slate-50"
                    >
                      <Wrench className="h-4 w-4 text-slate-400" />
                      Switch to Maintenance view
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => { authLogout(); navigate('/admin/login', { replace: true }) }}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-[13px] text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </header>
  )
}
