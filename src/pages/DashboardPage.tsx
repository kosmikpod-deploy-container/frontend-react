import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Cpu,
  Database,
  RefreshCw,
  Server,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { authApi, formatIDR } from '../lib/api'
import type { HealthResponse } from '../lib/api'

function badgeTone(state: string): string {
  if (state === 'up' || state === 'ok') {
    return 'border-emerald-200 bg-emerald-50 text-emerald-700'
  }
  if (state === 'down' || state === 'degraded') {
    return 'border-rose-200 bg-rose-50 text-rose-700'
  }
  return 'border-amber-200 bg-amber-50 text-amber-700'
}

export function DashboardPage() {
  const { user, refreshUser } = useAuth()
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    document.title = 'Overview Dashboard | KosmikPod'
  }, [])

  useEffect(() => {
    let active = true
    authApi
      .health()
      .then((res) => {
        if (active) setHealth(res)
      })
      .catch(() => {
        if (active) setHealth(null)
      })
    return () => {
      active = false
    }
  }, [])

  const handleRefresh = useCallback(async () => {
    setRefreshing(true)
    try {
      const [h] = await Promise.all([authApi.health(), refreshUser()])
      setHealth(h)
    } catch {
      setHealth(null)
    } finally {
      setRefreshing(false)
    }
  }, [refreshUser])

  return (
    <div className="space-y-6">
      {/* Corporate Welcome Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sesi Terautentikasi · Tahap 3 Aktif</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Selamat datang, {user?.name ?? 'Developer'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pusat kendali cloud VPS, container runtime, billing QRIS, dan API key AI KosmikPod Anda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={refreshing}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Segarkan</span>
          </button>
          <Link
            to="/dashboard/wallet"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#0f4c45] px-4 py-2 text-sm font-semibold text-white hover:bg-[#136057]"
          >
            <Wallet className="h-4 w-4" aria-hidden="true" />
            <span>Top-Up Saldo</span>
          </Link>
        </div>
      </section>

      {/* 4 Corporate KPI Cards */}
      <section aria-label="Ringkasan Akun" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Saldo Wallet
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Wallet className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-bold tabular-nums text-slate-900">
            {formatIDR(user?.balance_idr ?? 0)}
          </div>
          <p className="mt-1 text-xs text-slate-500">Siap dipakai untuk deploy &amp; AI API</p>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              VPS &amp; Containers
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Server className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-bold tabular-nums text-slate-900">0 Aktif</div>
          <p className="mt-1 text-xs text-slate-500">Diaktifkan pada Tahap 5 (Docker SDK)</p>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              AI API Keys
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Bot className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-bold tabular-nums text-slate-900">0 Keys</div>
          <p className="mt-1 text-xs text-slate-500">Diaktifkan pada Tahap 4 (AI Gateway)</p>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Status Control Plane
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Activity className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-bold uppercase text-slate-900">
            {health?.status ?? 'Checking'}
          </div>
          <p className="mt-1 text-xs text-slate-500">PostgreSQL + Redis + Docker Engine</p>
        </article>
      </section>

      {/* Two-Column Corporate Detail Panels */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* System Infrastructure Status */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Kesehatan Infrastruktur</h2>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase ${badgeTone(
                health?.status ?? 'unknown',
              )}`}
            >
              {health?.status ?? 'memuat'}
            </span>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            <div className="flex items-center justify-between py-3">
              <span className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
                <Database className="h-4 w-4 text-slate-400" aria-hidden="true" />
                PostgreSQL Database (Users &amp; Ledger)
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeTone(
                  health?.services.postgres ?? 'unknown',
                )}`}
              >
                {health?.services.postgres ?? '...'}
              </span>
            </div>

            <div className="flex items-center justify-between py-3">
              <span className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
                <Cpu className="h-4 w-4 text-slate-400" aria-hidden="true" />
                Redis Cache &amp; Auth Revocation
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeTone(
                  health?.services.redis ?? 'unknown',
                )}`}
              >
                {health?.services.redis ?? '...'}
              </span>
            </div>

            <div className="flex items-center justify-between py-3">
              <span className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
                <Server className="h-4 w-4 text-slate-400" aria-hidden="true" />
                Docker Engine Daemon
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeTone(
                  health?.services.docker ?? 'unknown',
                )}`}
              >
                {health?.services.docker ?? '...'}
              </span>
            </div>
          </div>
        </section>

        {/* Stage Progress & Quick Navigation */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs">
          <h2 className="text-base font-semibold text-slate-900">Peta Modul KosmikPod</h2>
          <p className="mt-1 text-sm text-slate-600">
            Progres implementasi fitur seleksi secara bertahap:
          </p>

          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3">
              <span className="flex items-center gap-2.5 font-medium text-emerald-950">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                Tahap 2: Autentikasi (Register, Login, Logout + Galaxy UI)
              </span>
              <span className="text-xs font-semibold text-emerald-700">Selesai</span>
            </li>

            <li>
              <Link
                to="/dashboard/wallet"
                className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 transition-colors hover:border-emerald-300"
              >
                <span className="flex items-center gap-2.5 font-medium text-emerald-950">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  Tahap 3: Top-Up Saldo QRIS (Sumopod Sandbox + Webhook)
                </span>
                <span className="text-xs font-semibold text-emerald-700">Selesai</span>
              </Link>
            </li>

            <li>
              <Link
                to="/dashboard/ai"
                className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 transition-colors hover:border-teal-300 hover:bg-teal-50/40"
              >
                <span className="font-medium text-slate-800">
                  Tahap 4: Jualan AI (OpenAI-Compatible AI Gateway + Playground)
                </span>
                <ArrowUpRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
              </Link>
            </li>

            <li>
              <Link
                to="/dashboard/containers"
                className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 transition-colors hover:border-teal-300 hover:bg-teal-50/40"
              >
                <span className="font-medium text-slate-800">
                  Tahap 5: Deploy Container (Docker SDK + Port + Logs)
                </span>
                <ArrowUpRight className="h-4 w-4 text-slate-400" aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </div>
  )
}
