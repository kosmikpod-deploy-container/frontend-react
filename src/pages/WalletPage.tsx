import { useCallback, useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Loader2,
  QrCode,
  RefreshCw,
  Wallet,
  X,
} from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useAuth } from '../context/useAuth'
import { ApiError, formatDateTimeID, formatIDR, walletApi } from '../lib/api'
import type { TopupOrder, WalletSummary } from '../lib/api'

const PRESET_AMOUNTS = [10_000, 25_000, 50_000, 100_000, 250_000]

function orderStatusBadge(status: TopupOrder['status']): { label: string; cls: string } {
  switch (status) {
    case 'paid':
      return {
        label: 'Berhasil Dibayar',
        cls: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300',
      }
    case 'pending':
      return {
        label: 'Menunggu Pembayaran',
        cls: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300',
      }
    case 'expired':
      return {
        label: 'Kedaluwarsa',
        cls: 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
      }
    case 'failed':
      return {
        label: 'Gagal',
        cls: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/60 dark:text-rose-300',
      }
  }
}

export function WalletPage() {
  const { user, refreshUser } = useAuth()
  const [summary, setSummary] = useState<WalletSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [amountInput, setAmountInput] = useState('50000')
  const [submitting, setSubmitting] = useState(false)
  const [simulating, setSimulating] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [statusNotice, setStatusNotice] = useState<string | null>(null)
  const [activeOrder, setActiveOrder] = useState<TopupOrder | null>(null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const dialogRef = useRef<HTMLDialogElement | null>(null)

  useEffect(() => {
    document.title = 'Wallet & Top-Up QRIS | KosmikPod'
  }, [])

  const loadWallet = useCallback(async () => {
    const data = await walletApi.summary()
    setSummary(data)
    return data
  }, [])

  useEffect(() => {
    let active = true
    walletApi
      .summary()
      .then((data) => {
        if (active) setSummary(data)
      })
      .catch((err) => {
        if (!active) return
        setErrorMsg(err instanceof ApiError ? err.message : 'Gagal memuat data wallet.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  // Handle native dialog close reset
  useEffect(() => {
    const dlg = dialogRef.current
    if (!dlg) return
    const handleClose = () => {
      dlg.returnValue = ''
      setActiveOrder(null)
    }
    dlg.addEventListener('close', handleClose)
    return () => {
      dlg.removeEventListener('close', handleClose)
    }
  }, [])

  const openOrderModal = useCallback((order: TopupOrder) => {
    setActiveOrder(order)
    const dlg = dialogRef.current
    if (dlg && !dlg.open) {
      dlg.showModal()
    }
  }, [])

  const closeOrderModal = useCallback(() => {
    const dlg = dialogRef.current
    if (dlg?.open) {
      dlg.close()
    } else {
      setActiveOrder(null)
    }
  }, [])

  // Poll pending active order every 3s while modal is open
  const activeOrderId = activeOrder?.order_id
  const activeOrderStatus = activeOrder?.status

  useEffect(() => {
    if (!activeOrderId || activeOrderStatus !== 'pending') {
      return
    }
    let cancelled = false
    const timer = window.setInterval(() => {
      walletApi
        .getOrder(activeOrderId)
        .then((res) => {
          if (cancelled) return
          setActiveOrder(res.order)
          if (res.order.status === 'paid') {
            setStatusNotice(`Top-up ${res.order.order_id} sebesar ${formatIDR(res.order.amount_idr)} berhasil masuk ke saldo!`)
            void Promise.all([loadWallet(), refreshUser()])
          }
        })
        .catch(() => {
          // Ignore transient polling error
        })
    }, 3000)

    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [activeOrderId, activeOrderStatus, loadWallet, refreshUser])

  const parsedAmount = Number(amountInput.replace(/[^\d]/g, '')) || 0

  const handleCreateTopup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrorMsg(null)
    setStatusNotice(null)

    if (parsedAmount < 10_000 || parsedAmount > 50_000_000) {
      setErrorMsg('Nominal top-up minimal Rp 10.000 dan maksimal Rp 50.000.000.')
      return
    }

    setSubmitting(true)
    try {
      const res = await walletApi.createTopup(parsedAmount)
      await loadWallet()
      openOrderModal(res.order)
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Gagal membuat tagihan QRIS.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSimulatePaid = async () => {
    if (!activeOrder) return
    setSimulating(true)
    setErrorMsg(null)
    try {
      const res = await walletApi.simulatePaid(activeOrder.order_id)
      setActiveOrder(res.order)
      setStatusNotice(`Top-up ${res.order.order_id} sebesar ${formatIDR(res.order.amount_idr)} berhasil masuk ke saldo!`)
      await Promise.all([loadWallet(), refreshUser()])
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Simulasi pembayaran gagal.')
    } finally {
      setSimulating(false)
    }
  }

  const handleManualRefresh = async () => {
    setErrorMsg(null)
    try {
      await Promise.all([loadWallet(), refreshUser()])
    } catch {
      setErrorMsg('Gagal menyegarkan data wallet.')
    }
  }

  const copyText = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedKey(label)
      window.setTimeout(() => setCopiedKey(null), 1800)
    } catch {
      // Clipboard blocked
    }
  }

  const balanceIDR = summary?.balance_idr ?? user?.balance_idr ?? 0
  const sandboxMode = summary?.sandbox_mode ?? 'local_mock'

  return (
    <div className="space-y-6">
      {/* Status Live Region */}
      {statusNotice && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-200"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span>{statusNotice}</span>
          </span>
          <button
            type="button"
            aria-label="Tutup notifikasi"
            onClick={() => setStatusNotice(null)}
            className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {errorMsg && !activeOrder && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/60 dark:text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {sandboxMode === 'sumopod_sandbox' && summary && !summary.webhook_configured && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" />
          <span>
            <strong>Webhook Sumopod belum aktif:</strong> tagihan sudah terhubung ke Sumopod Sandbox, tetapi{' '}
            <code className="font-mono font-semibold">SUMOPOD_PAY_WEBHOOK_SECRET</code> atau{' '}
            <code className="font-mono font-semibold">SUMOPOD_PAY_WEBHOOK_TOKEN</code> di{' '}
            <code className="font-mono">backend-go/.env</code> belum diisi, sehingga saldo belum bisa terverifikasi
            otomatis setelah pembayaran di halaman checkout.
          </span>
        </div>
      )}

      {/* Top Grid: Balance Overview + QRIS Top-Up Form */}
      <div className="grid gap-6 lg:grid-cols-[1fr_1.35fr]">
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-[#071615] p-6 text-white shadow-sm dark:border-teal-800/60">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-300">
                <Wallet className="h-4 w-4" aria-hidden="true" />
                Saldo Akun KosmikPod
              </span>
              <span className="rounded-full border border-teal-400/30 bg-teal-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-teal-200">
                {sandboxMode === 'sumopod_sandbox' ? 'Sumopod Sandbox' : 'Simulasi Lokal Dev'}
              </span>
            </div>

            <div className="mt-5 text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
              {formatIDR(balanceIDR)}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {sandboxMode === 'sumopod_sandbox'
                ? 'Terhubung ke Sumopod Managed Payment Sandbox (QRIS). Pembayaran terkonfirmasi otomatis lewat webhook.'
                : 'SUMOPOD_PAY_API_KEY belum diisi di backend/.env, sehingga tagihan QRIS berjalan dalam mode simulasi lokal.'}
            </p>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-300">
            <span>Total Transaksi: {summary?.transactions.length ?? 0}</span>
            <button
              type="button"
              onClick={() => void handleManualRefresh()}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1 font-medium text-white hover:bg-white/20"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Segarkan</span>
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">Top-Up Saldo via QRIS</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Pilih nominal cepat atau masukkan jumlah top-up dalam Rupiah.
          </p>

          <form onSubmit={(e) => void handleCreateTopup(e)} className="mt-5 space-y-4">
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Pilihan Nominal Cepat
              </span>
              <div className="mt-2 flex flex-wrap gap-2">
                {PRESET_AMOUNTS.map((preset) => {
                  const selected = parsedAmount === preset
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAmountInput(String(preset))}
                      className={`min-h-10 rounded-xl border px-3.5 py-2 text-xs font-semibold tabular-nums transition-colors ${
                        selected
                          ? 'border-[#0f4c45] bg-[#e8f4f2] text-[#0f4c45] dark:border-teal-400 dark:bg-teal-950/70 dark:text-teal-200'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0f211f] dark:text-slate-300 dark:hover:bg-slate-800/80'
                      }`}
                    >
                      {formatIDR(preset)}
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <label htmlFor="topup-amount" className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                Nominal Top-Up (IDR)
              </label>
              <span id="topup-amount-hint" className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                Minimal Rp 10.000 — Maksimal Rp 50.000.000
              </span>
              <div className="relative mt-1.5">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm font-semibold text-slate-500 dark:text-slate-400"
                >
                  Rp
                </span>
                <input
                  id="topup-amount"
                  name="amount"
                  type="text"
                  inputMode="numeric"
                  enterKeyHint="done"
                  required
                  aria-describedby="topup-amount-hint"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value.replace(/[^\d]/g, ''))}
                  className="block min-h-12 w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-base font-semibold tabular-nums text-slate-900 focus:border-[#0f4c45] dark:border-slate-700 dark:bg-[#071110] dark:text-white dark:focus:border-teal-400"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0f4c45] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#136057] disabled:cursor-not-allowed disabled:opacity-65 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Membuat Tagihan QRIS...</span>
                </>
              ) : (
                <>
                  <QrCode className="h-4 w-4" aria-hidden="true" />
                  <span>Buat Tagihan QRIS ({formatIDR(parsedAmount)})</span>
                </>
              )}
            </button>
          </form>
        </section>
      </div>

      {/* Recent Top-up Orders */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">Tagihan Top-Up Terbaru</h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Klik tombol lihat QRIS pada tagihan yang masih menunggu pembayaran.
        </p>

        {loading ? (
          <div className="mt-6 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Memuat daftar tagihan...</span>
          </div>
        ) : !summary?.orders.length ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Belum ada riwayat order top-up. Silakan buat tagihan QRIS pertama Anda di atas.
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {summary.orders.slice(0, 6).map((ord) => {
              const badge = orderStatusBadge(ord.status)
              return (
                <article
                  key={ord.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 dark:border-slate-800 dark:bg-[#0f211f]/60"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {ord.order_id}
                      </span>
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </div>
                    <div className="mt-2 text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                      {formatIDR(ord.amount_idr)}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{formatDateTimeID(ord.created_at)}</span>
                      </span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {ord.sandbox_mode === 'sumopod_sandbox' ? 'Sumopod' : 'Lokal'}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openOrderModal(ord)}
                    className="mt-3 inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-800 dark:bg-[#071110] dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{ord.status === 'pending' ? 'Bayar / Lihat QRIS' : 'Lihat Detail'}</span>
                  </button>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* Ledger Transactions Table (Responsive & Accessible) */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">Buku Besar Mutasi Saldo</h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Catatan atomik seluruh saldo masuk (credit) dan pemakaian layanan (debit).
        </p>

        {!summary?.transactions.length ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Belum ada mutasi saldo.
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="wallet-ledger-caption"
            className="kosmik-table-wrapper mt-4 rounded-xl border border-slate-200 dark:border-slate-800"
          >
            <table className="kosmik-ledger-table text-left text-sm">
              <caption id="wallet-ledger-caption" className="visually-hidden">
                Daftar riwayat mutasi kredit dan debit saldo wallet KosmikPod
              </caption>
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#0f211f] dark:text-slate-400">
                <tr>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    Keterangan
                  </th>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    Sumber
                  </th>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    Nominal
                  </th>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    Saldo Akhir
                  </th>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    Waktu
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {summary.transactions.map((tx) => {
                  const isCredit = tx.type === 'credit'
                  return (
                    <tr key={tx.id} className="hover:bg-slate-50/70 dark:hover:bg-teal-950/30">
                      <th scope="row" className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                              isCredit
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                                : 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                            }`}
                          >
                            {isCredit ? (
                              <ArrowDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </span>
                          <span>{tx.description || tx.reference_id || tx.source}</span>
                        </div>
                      </th>
                      <td data-label="Sumber" className="px-4 py-3 text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                        {tx.source}
                      </td>
                      <td
                        data-label="Nominal"
                        className={`px-4 py-3 font-semibold tabular-nums ${
                          isCredit ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {isCredit ? '+' : '-'}
                        {formatIDR(tx.amount_idr)}
                      </td>
                      <td data-label="Saldo Akhir" className="px-4 py-3 font-medium tabular-nums text-slate-800 dark:text-slate-200">
                        {formatIDR(tx.balance_after)}
                      </td>
                      <td data-label="Waktu" className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                        {formatDateTimeID(tx.created_at)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Native <dialog> Modal for QRIS Payment */}
      <dialog
        ref={dialogRef}
        aria-labelledby="qris-dialog-title"
        className="kosmik-dialog m-auto w-[min(92vw,440px)] rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl dark:border-teal-900/70 dark:bg-[#0c1a19] dark:text-slate-100"
      >
        {activeOrder && (
          <div className="p-6">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <h1 id="qris-dialog-title" className="text-lg font-bold text-slate-900 dark:text-white">
                  Pembayaran QRIS Top-Up
                </h1>
                <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">{activeOrder.order_id}</p>
              </div>
              <button
                type="button"
                aria-label="Tutup dialog pembayaran"
                onClick={closeOrderModal}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 text-center">
              {errorMsg && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-left text-xs text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/60 dark:text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {formatIDR(activeOrder.amount_idr)}
              </div>
              <div className="mt-2 flex justify-center">
                <span
                  className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${
                    orderStatusBadge(activeOrder.status).cls
                  }`}
                >
                  {orderStatusBadge(activeOrder.status).label}
                </span>
              </div>

              {activeOrder.payment_code &&
                (activeOrder.payment_code_type === 'QR_TEXT' ||
                (activeOrder.sandbox_mode === 'sumopod_sandbox' && !activeOrder.payment_code.startsWith('000201')) ? (
                  <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left dark:border-slate-800 dark:bg-[#071110]">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Kode Referensi Sumopod Sandbox (QR_TEXT)
                    </div>
                    <code className="mt-1.5 block break-all rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] text-slate-800 dark:border-slate-700 dark:bg-[#0c1a19] dark:text-teal-200">
                      {activeOrder.payment_code}
                    </code>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      Sandbox Sumopod mengembalikan referensi teks, bukan string QRIS EMVCo bank. Klik tombol{' '}
                      <strong>Buka Checkout Sumopod Sandbox</strong> di bawah untuk menyelesaikan simulasi pembayaran.
                    </p>
                    <button
                      type="button"
                      onClick={() => void copyText('qris', activeOrder.payment_code ?? '')}
                      className="mt-3 inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0f211f] dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      {copiedKey === 'qris' ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                          <span>Kode Referensi Disalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Salin Kode Referensi</span>
                        </>
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="mt-5 inline-flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                    <QRCodeSVG value={activeOrder.payment_code} size={196} />
                    <button
                      type="button"
                      onClick={() => void copyText('qris', activeOrder.payment_code ?? '')}
                      className="mt-3 inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {copiedKey === 'qris' ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                          <span>Kode QRIS Disalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Salin Kode QRIS</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}

              {activeOrder.status === 'pending' && (
                <p className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-700 dark:text-teal-300" aria-hidden="true" />
                  <span>Menunggu konfirmasi otomatis setiap 3 detik...</span>
                </p>
              )}
            </div>

            <div className="mt-6 space-y-2.5">
              {activeOrder.payment_link_url && (
                <a
                  href={activeOrder.payment_link_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0f4c45] px-4 text-sm font-semibold text-white hover:bg-[#136057] dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                >
                  <span>Buka Checkout Sumopod Sandbox</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}

              {activeOrder.sandbox_mode === 'local_mock' && activeOrder.status === 'pending' && (
                <button
                  type="button"
                  disabled={simulating}
                  onClick={() => void handleSimulatePaid()}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-65 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
                >
                  {simulating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Memproses Simulasi...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Simulasikan Bayar Berhasil</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={closeOrderModal}
                className="inline-flex min-h-10 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0f211f] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  )
}
