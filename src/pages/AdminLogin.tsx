import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { Seal } from '../components/Seal'
import { login } from '../data/authStore'

const asset = (path: string) => `${import.meta.env.BASE_URL}${path.startsWith('/') ? path.slice(1) : path}`

export default function AdminLogin() {
  const navigate = useNavigate()
  const [logoSrc, setLogoSrc] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  // Guard so a fast second click cannot run the login again.
  const busy = useRef(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy.current) return
    busy.current = true
    setError('')
    setLoading(true)
    try {
      const u = await login(email, password)
      if (u.role === 'MAINTENANCE') navigate('/maintenance', { replace: true })
      else if (u.role === 'ADMIN') navigate('/admin', { replace: true })
      else throw new Error('This portal is for admin and maintenance staff only.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      busy.current = false
      setLoading(false)
    }
  }

  return (
    <div
      className="relative min-h-[100dvh] w-full overflow-hidden bg-[#16264a]"
      style={{
        backgroundImage: `url('${asset('images/school-building-night.jpg')}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div className="absolute inset-0 bg-black/60" aria-hidden="true" />

      <div className="relative z-10 flex min-h-[100dvh] flex-col px-4 py-6 sm:py-8">
        <div className="flex justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white">
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2.4} />
            Administrator Portal
          </span>
        </div>

        <header className="mt-6 flex flex-col items-center text-center">
          {logoSrc ? (
            <img
              src={logoSrc}
              alt="Mabini Colleges, Inc. logo"
              width={100}
              height={100}
              className="h-[100px] w-[100px] rounded-full object-contain"
            />
          ) : (
            <>
              <Seal size={100} />
              <img
                src={asset('images/sacode-logo.png')}
                alt="Mabini Colleges, Inc. logo"
                width={100}
                height={100}
                className="hidden"
                onLoad={(e) => setLogoSrc(e.currentTarget.src)}
                onError={() => undefined}
              />
            </>
          )}
          <h1 className="mt-4 text-[30px] font-extrabold tracking-tight text-white sm:text-[32px]">
            Administrator Access
          </h1>
          <p className="mt-1 max-w-md text-[13px] font-medium text-white">
            Manage reports, maintenance staff and the campus equipment inventory.
          </p>
        </header>

        <main className="flex flex-1 flex-col items-center justify-center gap-4 py-10">
          <form onSubmit={submit} className="w-full max-w-md space-y-3 rounded-xl bg-white/10 p-5 backdrop-blur">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wide text-white/80">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-white/20 bg-white/90 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-400"
                required
              />
            </div>
            <div>
              <label
                htmlFor="adminPassword"
                className="block text-[11px] font-bold uppercase tracking-wide text-white/80"
              >
                Password
              </label>
              <div className="relative mt-1">
                <input
                  id="adminPassword"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  className="w-full rounded-lg border border-white/20 bg-white/90 py-2 pl-3 pr-24 text-sm text-slate-900 outline-none focus:border-blue-400"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 my-1 mr-1 flex items-center gap-1 rounded-md bg-blue-600 px-2.5 text-[12px] font-bold text-white transition hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                >
                  {showPassword ? (
                    <>
                      <EyeOff className="h-4 w-4" strokeWidth={2.2} />
                      Hide
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4" strokeWidth={2.2} />
                      Show
                    </>
                  )}
                </button>
              </div>
            </div>
            {error && <p className="text-sm text-red-200">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue-600 py-3 text-[14.5px] font-semibold text-white shadow-lg transition hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-white/85 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to instructor sign in
          </Link>
        </main>

        <footer className="space-y-0.5 text-center text-[12px] text-white/80">
          <p>Default admin: admin@mabini.edu.ph / admin</p>
          <p>Default staff: rey.manalo@mabini.edu.ph / staff</p>
        </footer>
      </div>
    </div>
  )
}