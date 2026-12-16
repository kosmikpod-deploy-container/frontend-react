import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bot,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Server,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react'
import { KosmikLogo } from './KosmikLogo'
import { ThemeSegmentedControl, ThemeToggleButton } from './ThemeControl'
import { useAuth } from '../context/useAuth'
import { formatIDR } from '../lib/api'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, badge: null, end: true, adminOnly: false },
  { to: '/dashboard/wallet', label: 'Wallet & Top-Up', icon: Wallet, badge: null, end: false, adminOnly: false },
  { to: '/dashboard/containers', label: 'VPS & Containers', icon: Server, badge: 'Tahap 5', end: false, adminOnly: false },
  { to: '/dashboard/ai', label: 'AI Gateway', icon: Bot, badge: 'Tahap 4', end: false, adminOnly: false },
  { to: '/dashboard/admin', label: 'Admin Console', icon: ShieldCheck, badge: 'Admin', end: false, adminOnly: true },
]

function resolveBreadcrumb(pathname: string): string {
  const match = NAV_ITEMS.find((item) => (item.end ? pathname === item.to : pathname.startsWith(item.to)))
  return match?.label ?? 'Overview'
}

export function DashboardLayout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  const currentSection = resolveBreadcrumb(location.pathname)

  const handleLogout = async () => {
    setLoggingOut(true)
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-[#f4f6f8] text-slate-900 transition-colors duration-200 dark:bg-[#071110] dark:text-slate-100">
      <a href="#dashboard-main" className="skip-link visually-hidden">
        Lewati ke konten dashboard
      </a>

      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-[1px] lg:hidden"
        />
      )}

      {/* Left Corporate Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200/90 bg-white transition-transform duration-200 dark:border-teal-950/80 dark:bg-[#0b1716] lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[60px] items-center justify-between border-b border-slate-200/80 px-4 dark:border-teal-950/80">
          <Link to="/" aria-label="Beranda KosmikPod">
            <KosmikLogo variant="auto" size="sm" />
          </Link>
          <button
            type="button"
            aria-label="Tutup menu samping"
            onClick={() => setSidebarOpen(false)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-teal-950/60 dark:hover:text-slate-100 lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Control Plane
          </p>
          <nav aria-label="Menu Dashboard" className="mt-2 space-y-1">
            {NAV_ITEMS.filter((item) => !item.adminOnly || user?.role === 'admin').map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex min-h-10 items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#e8f4f2] text-[#0f4c45] shadow-2xs ring-1 ring-[#0f4c45]/10 dark:bg-teal-950/65 dark:text-teal-200 dark:ring-teal-500/30'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 ${
                            isActive ? 'text-[#0f766e] dark:text-teal-300' : 'text-slate-400 dark:text-slate-500'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{item.label}</span>
                      </span>
                      {item.badge && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              )
            })}
          </nav>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-teal-900/50 dark:bg-[#0f211f]">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Saldo Wallet
            </div>
            <div className="mt-1 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
              {formatIDR(user?.balance_idr ?? 0)}
            </div>
            <Link
              to="/dashboard/wallet"
              onClick={() => setSidebarOpen(false)}
              className="mt-3 inline-flex min-h-9 w-full items-center justify-center rounded-lg bg-[#0f4c45] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#136057] dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              Top-Up via QRIS
            </Link>
          </div>
        </div>

        <div className="space-y-2.5 border-t border-slate-200/80 p-3 dark:border-teal-950/80">
          <ThemeSegmentedControl />

          <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5 dark:border dark:border-teal-900/40 dark:bg-[#0f211f]">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {user?.name ?? 'User'}
                </span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                    user?.role === 'admin'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 dark:ring-1 dark:ring-amber-500/30'
                      : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {user?.role ?? 'user'}
                </span>
              </div>
              <div className="truncate text-xs text-slate-500 dark:text-slate-400">{user?.email ?? ''}</div>
            </div>
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={loggingOut}
              aria-label="Keluar dari akun"
              title="Keluar"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="lg:pl-64">
        {/* Topbar (60px Orbit-inspired corporate bar) */}
        <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between gap-4 border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur-md dark:border-teal-950/80 dark:bg-[#0b1716]/90 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Buka menu samping"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/70 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
              <span className="hidden text-slate-400 dark:text-slate-500 sm:inline">KosmikPod</span>
              <ChevronRight className="hidden h-4 w-4 text-slate-300 dark:text-slate-600 sm:inline" aria-hidden="true" />
              <span className="font-semibold text-slate-900 dark:text-slate-100">{currentSection}</span>
            </nav>
          </div>

          <div className="hidden max-w-xs flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 dark:border-slate-800 dark:bg-[#0f211f] dark:text-slate-400 md:flex">
            <Search className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" aria-hidden="true" />
            <span className="truncate">Cari container, transaksi, atau model AI...</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <ThemeToggleButton />

            <Link
              to="/dashboard/wallet"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold tabular-nums text-teal-900 hover:bg-teal-100 dark:border-teal-500/30 dark:bg-teal-950/70 dark:text-teal-200 dark:hover:bg-teal-900/70"
            >
              <Wallet className="h-3.5 w-3.5 text-teal-700 dark:text-teal-300" aria-hidden="true" />
              <span>{formatIDR(user?.balance_idr ?? 0)}</span>
            </Link>

            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={loggingOut}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:bg-[#0f211f] dark:text-slate-200 dark:hover:bg-slate-800/80"
            >
              <LogOut className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </header>

        <main id="dashboard-main" tabIndex={-1} className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
