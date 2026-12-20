import { useEffect, useState } from 'react'
import { AlertCircle, CreditCard, Loader2, ShieldCheck, Users, Wallet } from 'lucide-react'
import { adminApi, ApiError, formatDateTimeID, formatIDR } from '../lib/api'
import type { AdminOverview } from '../lib/api'

export function AdminPage() {
  const [data, setData] = useState<AdminOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    document.title = 'Admin Console | KosmikPod'
  }, [])

  useEffect(() => {
    let active = true
    adminApi
      .overview()
      .then((res) => {
        if (active) setData(res)
      })
      .catch((err) => {
        if (!active) return
        setError(err instanceof ApiError ? err.message : 'Gagal memuat ringkasan admin.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-600 dark:border-teal-950/80 dark:bg-[#0c1a19] dark:text-slate-300">
        <Loader2 className="h-4 w-4 animate-spin text-teal-700 dark:text-teal-300" aria-hidden="true" />
        <span>Memuat ringkasan platform Admin...</span>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div
        role="alert"
        className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/60 dark:text-rose-200"
      >
        <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{error ?? 'Data admin tidak tersedia.'}</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Admin Console</span>
        </div>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Manajemen Pengguna &amp; Billing Platform
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Pantau seluruh akun terdaftar, total saldo mengendap, serta transaksi QRIS lintas pengguna.
        </p>
      </section>

      <section aria-label="Statistik Platform" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Total Pengguna</span>
            <Users className="h-4 w-4 text-teal-700 dark:text-teal-300" aria-hidden="true" />
          </div>
          <div className="mt-3 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {data.stats.total_users}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Termasuk {data.stats.admin_count} Admin</p>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Total Saldo Platform</span>
            <Wallet className="h-4 w-4 text-teal-700 dark:text-teal-300" aria-hidden="true" />
          </div>
          <div className="mt-3 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {formatIDR(data.stats.total_balance_idr)}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Akumulasi wallet seluruh akun</p>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Order Top-Up Lunas</span>
            <CreditCard className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <div className="mt-3 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {data.stats.paid_orders} / {data.stats.total_orders}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Order QRIS terverifikasi</p>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Kontrol Akses</span>
            <ShieldCheck className="h-4 w-4 text-amber-700 dark:text-amber-300" aria-hidden="true" />
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">RBAC Aktif</div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Proteksi JWT + Role Admin</p>
        </article>
      </section>

      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">Daftar Akun Terdaftar</h2>
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="admin-users-caption"
          className="kosmik-table-wrapper mt-4 rounded-xl border border-slate-200 dark:border-slate-800"
        >
          <table className="kosmik-ledger-table text-left text-sm">
            <caption id="admin-users-caption" className="visually-hidden">
              Daftar seluruh akun pengguna dan admin di KosmikPod
            </caption>
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#0f211f] dark:text-slate-400">
              <tr>
                <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">Nama</th>
                <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">Email</th>
                <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">Role</th>
                <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">Saldo</th>
                <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">Terdaftar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {data.users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-teal-950/30">
                  <th scope="row" className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{u.name}</th>
                  <td data-label="Email" className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">{u.email}</td>
                  <td data-label="Role" className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                        u.role === 'admin'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 dark:ring-1 dark:ring-amber-500/30'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td data-label="Saldo" className="px-4 py-3 font-semibold tabular-nums text-slate-900 dark:text-white">
                    {formatIDR(u.balance_idr)}
                  </td>
                  <td data-label="Terdaftar" className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                    {formatDateTimeID(u.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Order Top-Up Terbaru (Lintas Pengguna)
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          20 transaksi top-up QRIS terakhir dari seluruh akun di KosmikPod.
        </p>

        {!data.recent_orders.length ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Belum ada transaksi top-up tercatat.
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="admin-orders-caption"
            className="kosmik-table-wrapper mt-4 rounded-xl border border-slate-200 dark:border-slate-800"
          >
            <table className="kosmik-ledger-table text-left text-sm">
              <caption id="admin-orders-caption" className="visually-hidden">
                Daftar 20 order top-up QRIS terbaru lintas pengguna di KosmikPod
              </caption>
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#0f211f] dark:text-slate-400">
                <tr>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">Order ID</th>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">Pengguna</th>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">Nominal</th>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">Status</th>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {data.recent_orders.map((ord) => {
                  const statusCls =
                    ord.status === 'paid'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : ord.status === 'pending'
                        ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300'
                        : ord.status === 'failed'
                          ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/60 dark:text-rose-300'
                          : 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'

                  return (
                    <tr key={ord.order_id} className="hover:bg-slate-50/70 dark:hover:bg-teal-950/30">
                      <th scope="row" className="px-4 py-3 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {ord.order_id}
                      </th>
                      <td data-label="Pengguna" className="px-4 py-3 text-xs text-slate-700 dark:text-slate-200">
                        <div className="font-medium">{ord.user_name}</div>
                        <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">{ord.user_email}</div>
                      </td>
                      <td data-label="Nominal" className="px-4 py-3 font-semibold tabular-nums text-slate-900 dark:text-white">
                        {formatIDR(ord.amount_idr)}
                      </td>
                      <td data-label="Status" className="px-4 py-3">
                        <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase ${statusCls}`}>
                          {ord.status}
                        </span>
                      </td>
                      <td data-label="Waktu" className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                        {formatDateTimeID(ord.created_at)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
