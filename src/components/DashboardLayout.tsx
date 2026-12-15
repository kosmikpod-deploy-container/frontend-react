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
  Wallet,
  X,
} from 'lucide-react'
import { KosmikLogo } from './KosmikLogo'
import { useAuth } from '../context/useAuth'
import { formatIDR } from '../lib/api'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, badge: null, end: true },
  { to: '/dashboard/wallet', label: 'Wallet & Top-Up', icon: Wallet, badge: 'Tahap 3', end: false },
  { to: '/dashboard/containers', label: 'VPS & Containers', icon: Server, badge: 'Tahap 5', end: false },
  { to: '/dashboard/ai', label: 'AI Gateway', icon: Bot, badge: 'Tahap 4', end: false },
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
    <div className="min-h-screen bg-[#f4f6f8] text-slate-900">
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
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200/90 bg-white transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[60px] items-center justify-between border-b border-slate-200/80 px-4">
          <Link to="/" aria-label="Beranda KosmikPod">
            <KosmikLogo variant="dark" size="sm" />
          </Link>
          <button
            type="button"
            aria-label="Tutup menu samping"
            onClick={() => setSidebarOpen(false)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Control Plane
          </p>
          <nav aria-label="Menu Dashboard" className="mt-2 space-y-1">
            {NAV_ITEMS.map((item) => {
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
                        ? 'bg-[#e8f4f2] text-[#0f4c45] shadow-2xs ring-1 ring-[#0f4c45]/10'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 ${isActive ? 'text-[#0f766e]' : 'text-slate-400'}`}
                          aria-hidden="true"
                        />
                        <span>{item.label}</span>
                      </span>
                      {item.badge && (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              )
            })}
          </nav>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Saldo Wallet
            </div>
            <div className="mt-1 text-lg font-bold tabular-nums text-slate-900">
              {formatIDR(user?.balance_idr ?? 0)}
            </div>
            <Link
              to="/dashboard/wallet"
              onClick={() => setSidebarOpen(false)}
              className="mt-3 inline-flex min-h-9 w-full items-center justify-center rounded-lg bg-[#0f4c45] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#136057]"
            >
              Top-Up via QRIS
            </Link>
          </div>
        </div>

        <div className="border-t border-slate-200/80 p-3">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-slate-900">{user?.name ?? 'User'}</div>
              <div className="truncate text-xs text-slate-500">{user?.email ?? ''}</div>
            </div>
            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={loggingOut}
              aria-label="Keluar dari akun"
              title="Keluar"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="lg:pl-64">
        {/* Topbar (60px Orbit-inspired corporate bar) */}
        <header className="sticky top-0 z-30 flex h-[60px] items-center justify-between gap-4 border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Buka menu samping"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
              <span className="hidden text-slate-400 sm:inline">KosmikPod</span>
              <ChevronRight className="hidden h-4 w-4 text-slate-300 sm:inline" aria-hidden="true" />
              <span className="font-semibold text-slate-900">{currentSection}</span>
            </nav>
          </div>

          <div className="hidden max-w-xs flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 md:flex">
            <Search className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span className="truncate">Cari container, transaksi, atau model AI...</span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/dashboard/wallet"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-semibold tabular-nums text-teal-900 hover:bg-teal-100"
            >
              <Wallet className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
              <span>{formatIDR(user?.balance_idr ?? 0)}</span>
            </Link>

            <button
              type="button"
              onClick={() => void handleLogout()}
              disabled={loggingOut}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              <LogOut className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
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
