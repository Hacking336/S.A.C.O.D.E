import { useSyncExternalStore } from 'react'
import type { AnnouncementPost } from './mock'
import { logAudit } from './auditStore'
import { addNotification, removeNotification } from './notificationStore'

const STORAGE_KEY = 'campuscare.announcements.v1'
const API_URL = (import.meta.env.VITE_ANNOUNCEMENTS_URL as string | undefined) || '/api/announcements'

const loadLocal = (): AnnouncementPost[] => {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed as AnnouncementPost[]
    }
  } catch {
    // ignore corrupt storage
  }
  return []
}

const saveLocal = (next: AnnouncementPost[]) => {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore quota / privacy errors
  }
}

let announcements: AnnouncementPost[] = loadLocal()
const listeners = new Set<() => void>()

const emit = () => listeners.forEach((listener) => listener())
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const getSnapshot = () => announcements

export function useAnnouncements(): AnnouncementPost[] {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function getAnnouncement(id: number): AnnouncementPost | undefined {
  return announcements.find((post) => post.id === id)
}

/** Stable notification id per announcement (separate from report notifications). */
const announcementNotificationId = (post: AnnouncementPost) => 1_000_000_000 + Number(post.id)

/** Put one notification in the bell for a new announcement. */
const notifyAnnouncement = (post: AnnouncementPost) => {
  addNotification({
    id: announcementNotificationId(post),
    kind: 'announcement',
    title: `Announcement: ${post.title}`,
    message: `${post.category} · ${post.body}`.slice(0, 140),
    scope: 'global',
  })
}

/** Every post that has no notification yet gets one (deduped by id). */
const notifyNewAnnouncements = (posts: AnnouncementPost[]) => {
  for (const post of posts) notifyAnnouncement(post)
}

/** Fetch the shared feed and replace the local cache. */
export async function refreshAnnouncements(): Promise<void> {
  try {
    const res = await fetch(API_URL, { cache: 'no-store' })
    if (!res.ok) throw new Error('bad status')
    const data = await res.json()
    if (Array.isArray(data)) {
      announcements = data as AnnouncementPost[]
      saveLocal(announcements)
      emit()
      notifyNewAnnouncements(announcements)
    }
  } catch {
    // keep cached/local data
  }
}

/** Publish a new announcement to the shared feed. */
export async function addAnnouncement(
  input: Omit<AnnouncementPost, 'id'>,
): Promise<AnnouncementPost> {
  const highest = announcements.reduce((max, post) => Math.max(max, post.id || 0), 0)
  const post: AnnouncementPost = { ...input, id: highest + 1 }

  // optimistic local update
  announcements = [post, ...announcements]
  saveLocal(announcements)
  emit()
  notifyAnnouncement(post)

  logAudit({
    user: post.author || 'Admin User',
    actionType: 'Report Update',
    action: `Published announcement "${post.title}"`,
  })

  // persist to shared store
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(post),
    })
    if (res.ok) {
      const saved = (await res.json()) as AnnouncementPost
      if (saved && saved.id) {
        announcements = announcements.map((p) => (p.id === post.id ? saved : p))
        saveLocal(announcements)
        emit()
        return saved
      }
    }
  } catch {
    // keep optimistic post
  }
  return post
}

/** Update an existing announcement. */
export function updateAnnouncement(id: number, patch: Partial<AnnouncementPost>) {
  const before = announcements.find((p) => p.id === id)
  announcements = announcements.map((post) =>
    post.id === id ? { ...post, ...patch } : post,
  )
  saveLocal(announcements)
  emit()

  logAudit({
    user: 'Admin User',
    actionType: 'Report Update',
    action: `Edited announcement "${(patch.title ?? before?.title) ?? id}"`,
  })

  // persist
  fetch(`${API_URL}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  }).catch(() => {})
}

/** Remove an announcement from the shared feed. */
export function deleteAnnouncement(id: number) {
  const removed = announcements.find((p) => p.id === id)
  announcements = announcements.filter((post) => post.id !== id)
  saveLocal(announcements)
  emit()
  if (removed) removeNotification(announcementNotificationId(removed))

  logAudit({
    user: 'Admin User',
    actionType: 'Report Update',
    action: `Deleted announcement "${removed?.title ?? id}"`,
  })

  fetch(`${API_URL}/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {})
}

// Hydrate from the shared store on load and poll for new posts.
if (typeof window !== 'undefined') {
  void refreshAnnouncements()
  window.setInterval(() => {
    void refreshAnnouncements()
  }, 5000)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void refreshAnnouncements()
  })
}
