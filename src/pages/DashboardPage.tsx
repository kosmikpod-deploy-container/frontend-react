import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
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
import { aiApi, authApi, containersApi, formatIDR } from '../lib/api'
import type { AIOverview, ContainersOverview, HealthResponse } from '../lib/api'

function badgeTone(state: string): string {
  if (state === 'up' || state === 'ok') {
    return 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300'
  }
  if (state === 'down' || state === 'degraded') {
    return 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/60 dark:text-rose-300'
  }
  return 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-950/60 dark:text-amber-300'
}

export function DashboardPage() {
  const { user, refreshUser } = useAuth()
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [aiOverview, setAiOverview] = useState<AIOverview | null>(null)
  const [containersOverview, setContainersOverview] = useState<ContainersOverview | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    document.title = 'Overview Dashboard | KosmikPod'
  }, [])

  useEffect(() => {
    let active = true
    Promise.allSettled([authApi.health(), aiApi.overview(), containersApi.overview()]).then(
      ([healthRes, aiRes, containersRes]) => {
        if (!active) return
        if (healthRes.status === 'fulfilled') setHealth(healthRes.value)
        else setHealth(null)
        if (aiRes.status === 'fulfilled') setAiOverview(aiRes.value)
        if (containersRes.status === 'fulfilled') setContainersOverview(containersRes.value)
      },
    )
    return () => {
      active = false
    }
  }, [])

  const handleRefresh = useCallback(async () => {
    setRefreshing(true)
    try {
      const [h, a, c] = await Promise.all([
        authApi.health(),
        aiApi.overview(),
        containersApi.overview(),
        refreshUser(),
      ])
      setHealth(h)
      setAiOverview(a)
      setContainersOverview(c)
    } catch {
      setHealth(null)
    } finally {
      setRefreshing(false)
    }
  }, [refreshUser])

  return (
    <div className="space-y-6">
      {/* Corporate Welcome Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19] sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 dark:border-teal-500/30 dark:bg-teal-950/60 dark:text-teal-200">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sesi Terautentikasi · Tahap 1–5 Aktif</span>
            </div>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase ${
                user?.role === 'admin'
                  ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300'
                  : 'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-300'
              }`}
            >
              Role: {user?.role ?? 'user'}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Selamat datang, {user?.name ?? 'Developer'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Pusat kendali cloud VPS, container runtime, billing QRIS, dan API key AI KosmikPod Anda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={refreshing}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-800 dark:bg-[#0f211f] dark:text-slate-200 dark:hover:bg-slate-800/80"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Segarkan</span>
          </button>
          <Link
            to="/dashboard/wallet"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#0f4c45] px-4 py-2 text-sm font-semibold text-white hover:bg-[#136057] dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
          >
            <Wallet className="h-4 w-4" aria-hidden="true" />
            <span>Top-Up Saldo</span>
          </Link>
        </div>
      </section>

      {/* 4 Corporate KPI Cards */}
      <section aria-label="Ringkasan Akun" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Saldo Wallet
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300">
              <Wallet className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {formatIDR(user?.balance_idr ?? 0)}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Siap dipakai untuk deploy &amp; AI API</p>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              VPS &amp; Containers
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300">
              <Server className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {containersOverview?.stats.running ?? 0} Aktif
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            dari {containersOverview?.stats.total ?? 0} container Docker
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              AI API Keys
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300">
              <Bot className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {aiOverview?.stats.active_keys ?? 0} Keys
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {aiOverview?.stats.total_requests ?? 0} request &middot; {(aiOverview?.stats.total_tokens ?? 0).toLocaleString('id-ID')} token
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Status Control Plane
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
              <Activity className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-bold uppercase text-slate-900 dark:text-white">
            {health?.status ?? 'Checking'}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">PostgreSQL + Redis + Docker Engine</p>
        </article>
      </section>

      {/* Two-Column Corporate Detail Panels */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* System Infrastructure Status */}
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Kesehatan Infrastruktur</h2>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase ${badgeTone(
                health?.status ?? 'unknown',
              )}`}
            >
              {health?.status ?? 'memuat'}
            </span>
          </div>

          <div className="mt-4 divide-y divide-slate-100 dark:divide-teal-950/70">
            <div className="flex items-center justify-between py-3">
              <span className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                <Database className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden="true" />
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
              <span className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                <Cpu className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden="true" />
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
              <span className="flex items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200">
                <Server className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden="true" />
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
        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">Peta Modul KosmikPod</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Progres implementasi fitur seleksi secara bertahap:
          </p>

          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 dark:border-emerald-500/30 dark:bg-emerald-950/35">
              <span className="flex items-center gap-2.5 font-medium text-emerald-950 dark:text-emerald-100">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                Tahap 2: Autentikasi (Register, Login, Logout + Galaxy UI)
              </span>
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Selesai</span>
            </li>

            <li>
              <Link
                to="/dashboard/wallet"
                className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 transition-colors hover:border-emerald-300 dark:border-emerald-500/30 dark:bg-emerald-950/35 dark:hover:border-emerald-400/50"
              >
                <span className="flex items-center gap-2.5 font-medium text-emerald-950 dark:text-emerald-100">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  Tahap 3: Top-Up Saldo QRIS (Sumopod Sandbox + Webhook)
                </span>
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Selesai</span>
              </Link>
            </li>

            <li>
              <Link
                to="/dashboard/ai"
                className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 transition-colors hover:border-emerald-300 dark:border-emerald-500/30 dark:bg-emerald-950/35 dark:hover:border-emerald-400/50"
              >
                <span className="flex items-center gap-2.5 font-medium text-emerald-950 dark:text-emerald-100">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  Tahap 4: Jualan AI (OpenAI-Compatible AI Gateway + Playground)
                </span>
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Selesai</span>
              </Link>
            </li>

            <li>
              <Link
                to="/dashboard/containers"
                className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 transition-colors hover:border-emerald-300 dark:border-emerald-500/30 dark:bg-emerald-950/35 dark:hover:border-emerald-400/50"
              >
                <span className="flex items-center gap-2.5 font-medium text-emerald-950 dark:text-emerald-100">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  Tahap 5: Deploy Container (Docker SDK + Port + Logs)
                </span>
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Selesai</span>
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </div>
  )
}
