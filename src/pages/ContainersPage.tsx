import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  ExternalLink,
  HardDrive,
  Loader2,
  Play,
  RefreshCw,
  Rocket,
  Server,
  ShieldCheck,
  Square,
  Terminal,
  Trash2,
  Wallet,
  X,
} from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { ApiError, containersApi, formatDateTimeID, formatIDR } from '../lib/api'
import type { ContainerInstance, ContainersOverview } from '../lib/api'

const NAME_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9_-]{2,39}$/

function statusBadge(status: string): { label: string; cls: string } {
  switch (status) {
    case 'running':
      return {
        label: 'Running',
        cls: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300',
      }
    case 'exited':
      return {
        label: 'Stopped',
        cls: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300',
      }
    case 'creating':
      return {
        label: 'Creating',
        cls: 'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-500/30 dark:bg-teal-950/60 dark:text-teal-200',
      }
    case 'failed':
      return {
        label: 'Failed (Refunded)',
        cls: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/60 dark:text-rose-300',
      }
    default:
      return {
        label: status || 'Unknown',
        cls: 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
      }
  }
}

export function ContainersPage() {
  const { user, refreshUser } = useAuth()
  const [overview, setOverview] = useState<ContainersOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [statusNotice, setStatusNotice] = useState<string | null>(null)

  // Deploy form state
  const [selectedTemplateId, setSelectedTemplateId] = useState('whoami')
  const [containerName, setContainerName] = useState('')
  const [nameTouched, setNameTouched] = useState(false)
  const [deploying, setDeploying] = useState(false)
  const nameInputRef = useRef<HTMLInputElement | null>(null)

  // Row actions state
  const [busyId, setBusyId] = useState<string | null>(null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  // Logs native <dialog>
  const logsDialogRef = useRef<HTMLDialogElement | null>(null)
  const [logTarget, setLogTarget] = useState<ContainerInstance | null>(null)
  const [logContent, setLogContent] = useState('')
  const [loadingLogs, setLoadingLogs] = useState(false)

  // Delete confirmation native <dialog>
  const deleteDialogRef = useRef<HTMLDialogElement | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ContainerInstance | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    document.title = 'Deploy VPS & Container | KosmikPod'
  }, [])

  const loadOverview = useCallback(async () => {
    const data = await containersApi.overview()
    setOverview(data)
    return data
  }, [])

  useEffect(() => {
    let active = true
    containersApi
      .overview()
      .then((data) => {
        if (active) setOverview(data)
      })
      .catch((err) => {
        if (!active) return
        setErrorMsg(err instanceof ApiError ? err.message : 'Gagal memuat daftar container.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  // Reset native returnValue on dialog close
  useEffect(() => {
    const logsDlg = logsDialogRef.current
    const delDlg = deleteDialogRef.current

    const handleLogsClose = () => {
      if (logsDlg) logsDlg.returnValue = ''
      setLogTarget(null)
    }
    const handleDelClose = () => {
      if (delDlg) delDlg.returnValue = ''
      setDeleteTarget(null)
    }

    logsDlg?.addEventListener('close', handleLogsClose)
    delDlg?.addEventListener('close', handleDelClose)
    return () => {
      logsDlg?.removeEventListener('close', handleLogsClose)
      delDlg?.removeEventListener('close', handleDelClose)
    }
  }, [])

  const handleRefresh = async () => {
    setRefreshing(true)
    setErrorMsg(null)
    try {
      await Promise.all([loadOverview(), refreshUser()])
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Gagal menyegarkan daftar container.')
    } finally {
      setRefreshing(false)
    }
  }

  const copyText = async (tag: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedKey(tag)
      window.setTimeout(() => setCopiedKey((prev) => (prev === tag ? null : prev)), 1800)
    } catch {
      // Clipboard blocked
    }
  }

  const trimmedName = containerName.trim()
  const nameError =
    nameTouched && !NAME_PATTERN.test(trimmedName)
      ? "Gunakan 3-40 karakter dimulai huruf/angka (hanya huruf, angka, '-' atau '_')."
      : null

  const selectedTemplate =
    (overview?.templates ?? []).find((t) => t.id === selectedTemplateId) ?? overview?.templates[0]

  const handleDeploy = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrorMsg(null)
    setStatusNotice(null)
    setNameTouched(true)

    if (!NAME_PATTERN.test(trimmedName)) {
      nameInputRef.current?.focus()
      return
    }

    setDeploying(true)
    try {
      const res = await containersApi.deploy(selectedTemplateId, trimmedName)
      setContainerName('')
      setNameTouched(false)
      setStatusNotice(
        `Container "${res.container.name}" (${res.container.template_id}) berhasil di-deploy pada port ${res.container.host_port}!`,
      )
      await Promise.all([loadOverview(), refreshUser()])
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Gagal men-deploy container.')
      await Promise.allSettled([loadOverview(), refreshUser()])
    } finally {
      setDeploying(false)
    }
  }

  const handleStartStop = async (inst: ContainerInstance) => {
    setErrorMsg(null)
    setStatusNotice(null)
    setBusyId(inst.id)
    try {
      if (inst.status === 'running') {
        await containersApi.stop(inst.id)
        setStatusNotice(`Container "${inst.name}" telah dihentikan.`)
      } else {
        const res = await containersApi.start(inst.id)
        setStatusNotice(
          `Container "${inst.name}" kembali aktif (status: ${res.container.status}, port: ${res.container.host_port}).`,
        )
      }
      await loadOverview()
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Gagal mengubah status container.')
    } finally {
      setBusyId(null)
    }
  }

  const fetchLogs = useCallback(async (inst: ContainerInstance) => {
    setLoadingLogs(true)
    try {
      const res = await containersApi.logs(inst.id, 150)
      setLogContent(res.logs || '(Belum ada output log pada container ini)')
    } catch (err) {
      setLogContent(err instanceof ApiError ? `Error: ${err.message}` : 'Gagal memuat log container.')
    } finally {
      setLoadingLogs(false)
    }
  }, [])

  const openLogsModal = (inst: ContainerInstance) => {
    setLogTarget(inst)
    setLogContent('')
    const dlg = logsDialogRef.current
    if (dlg && !dlg.open) {
      dlg.showModal()
    }
    void fetchLogs(inst)
  }

  const closeLogsModal = () => {
    const dlg = logsDialogRef.current
    if (dlg?.open) dlg.close()
  }

  const openDeleteModal = (inst: ContainerInstance) => {
    setDeleteTarget(inst)
    const dlg = deleteDialogRef.current
    if (dlg && !dlg.open) {
      dlg.showModal()
    }
  }

  const closeDeleteModal = () => {
    const dlg = deleteDialogRef.current
    if (dlg?.open) dlg.close()
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setErrorMsg(null)
    setStatusNotice(null)
    try {
      await containersApi.remove(deleteTarget.id)
      setStatusNotice(`Container "${deleteTarget.name}" dan resource Docker-nya berhasil dihapus.`)
      closeDeleteModal()
      await loadOverview()
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Gagal menghapus container.')
      closeDeleteModal()
    } finally {
      setDeleting(false)
    }
  }

  const currentBalance = overview?.balance_idr ?? user?.balance_idr ?? 0
  const dockerUp = overview?.docker_available ?? false

  return (
    <div className="space-y-6">
      {/* Live Feedback Regions */}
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

      {errorMsg && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/60 dark:text-rose-200"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            <span>{errorMsg}</span>
          </span>
          <button
            type="button"
            aria-label="Tutup pesan galat"
            onClick={() => setErrorMsg(null)}
            className="rounded-lg p-1 text-rose-700 hover:bg-rose-100 dark:text-rose-300 dark:hover:bg-rose-900/60"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Header Card */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19] sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 dark:border-teal-500/30 dark:bg-teal-950/60 dark:text-teal-200">
              <Server className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tahap 5 Aktif · Docker SDK Orchestrator</span>
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                dockerUp
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/60 dark:text-rose-300'
              }`}
            >
              <span>Docker Engine: {loading ? 'Memeriksa...' : dockerUp ? 'Aktif' : 'Offline'}</span>
            </span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Deploy VPS &amp; Container Instan
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Luncurkan layanan terisolasi langsung di Docker Engine dengan alokasi port otomatis, pembatasan CPU/RAM, kontrol Start/Stop, dan live logs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleRefresh()}
          disabled={refreshing}
          className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-800 dark:bg-[#0f211f] dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Segarkan</span>
        </button>
      </section>

      {/* 4 KPI Cards */}
      <section aria-label="Ringkasan Container" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Saldo Wallet Aktif</span>
            <Wallet className="h-4 w-4 text-teal-700 dark:text-teal-300" aria-hidden="true" />
          </div>
          <div className="mt-3 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {formatIDR(currentBalance)}
          </div>
          <Link
            to="/dashboard/wallet"
            className="mt-1 inline-block text-xs font-medium text-teal-700 hover:underline dark:text-teal-300"
          >
            Top-Up via QRIS &rarr;
          </Link>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Container Berjalan</span>
            <Server className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <div className="mt-3 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {overview?.stats.running ?? 0} Running
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            dari {overview?.stats.total ?? 0} total instance ter-deploy
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Total Biaya Deploy</span>
            <HardDrive className="h-4 w-4 text-teal-700 dark:text-teal-300" aria-hidden="true" />
          </div>
          <div className="mt-3 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {formatIDR(overview?.stats.total_spent_idr ?? 0)}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Otomatis refund jika deploy gagal</p>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Keamanan &amp; Kuota</span>
            <ShieldCheck className="h-4 w-4 text-teal-700 dark:text-teal-300" aria-hidden="true" />
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">Sandbox Cgroup</div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Limit CPU, RAM, PIDs + localhost bind</p>
        </article>
      </section>

      {/* Deploy New Container Form */}
      <section
        aria-labelledby="deploy-form-heading"
        className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]"
      >
        <h2 id="deploy-form-heading" className="text-base font-bold text-slate-900 dark:text-white">
          Deploy Container Baru (1-Klik)
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Pilih blueprint image terverifikasi lalu beri nama unik instance Anda. Port host dialokasikan otomatis.
        </p>

        <form onSubmit={(e) => void handleDeploy(e)} aria-labelledby="deploy-form-heading" noValidate className="mt-5 space-y-5">
          <fieldset>
            <legend className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Pilih Template Container
            </legend>
            <div className="mt-2.5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {(overview?.templates ?? []).map((tpl) => {
                const checked = selectedTemplateId === tpl.id
                const radioId = `tpl-radio-${tpl.id}`
                return (
                  <label
                    key={tpl.id}
                    htmlFor={radioId}
                    className={`flex cursor-pointer flex-col justify-between rounded-xl border p-4 transition-colors ${
                      checked
                        ? 'border-[#0f4c45] bg-[#f4fbf9] ring-1 ring-[#0f4c45]/20 dark:border-teal-400 dark:bg-teal-950/40 dark:ring-teal-400/20'
                        : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#0f211f]/60 dark:hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {tpl.category}
                        </span>
                        <input
                          id={radioId}
                          type="radio"
                          name="template_id"
                          value={tpl.id}
                          checked={checked}
                          onChange={() => setSelectedTemplateId(tpl.id)}
                          className="h-4 w-4 accent-[#0f766e] dark:accent-teal-400"
                        />
                      </div>
                      <div className="mt-2 text-sm font-bold text-slate-900 dark:text-white">{tpl.name}</div>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">{tpl.image}</p>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {tpl.description}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                      <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                        <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {tpl.cpu_cores} vCPU · {tpl.memory_mb} MB
                        </span>
                      </span>
                      <span className="font-bold tabular-nums text-[#0f4c45] dark:text-teal-300">
                        {formatIDR(tpl.cost_idr)}
                      </span>
                    </div>
                  </label>
                )
              })}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <label htmlFor="container-name" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Nama Instance Container <span aria-hidden="true">*</span>
              </label>
              <span id="container-name-hint" className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                3-40 karakter dimulai huruf atau angka (contoh: api-toko-01)
              </span>
              <input
                ref={nameInputRef}
                id="container-name"
                name="container_name"
                type="text"
                required
                minLength={3}
                maxLength={40}
                pattern="^[a-zA-Z0-9][a-zA-Z0-9_-]{2,39}$"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                aria-describedby={nameError ? 'container-name-hint container-name-error' : 'container-name-hint'}
                aria-invalid={nameError ? 'true' : 'false'}
                value={containerName}
                onChange={(e) => setContainerName(e.target.value)}
                onBlur={() => setNameTouched(true)}
                placeholder="misal: demo-whoami"
                className="mt-1.5 block min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#0f4c45] dark:border-slate-700 dark:bg-[#071110] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-teal-400"
              />
              {nameError && (
                <p
                  id="container-name-error"
                  className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400"
                >
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{nameError}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={deploying || !selectedTemplate}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#0f4c45] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#136057] disabled:cursor-not-allowed disabled:opacity-65 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              {deploying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Menyiapkan Container...</span>
                </>
              ) : (
                <>
                  <Rocket className="h-4 w-4" aria-hidden="true" />
                  <span>
                    Deploy Container ({formatIDR(selectedTemplate?.cost_idr ?? 0)})
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Deployed Containers List */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">Daftar Container Ter-Deploy</h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Kelola siklus hidup container (Start, Stop, Logs, dan Delete permanen).
        </p>

        {loading ? (
          <div className="mt-6 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Memuat instance container...</span>
          </div>
        ) : !overview?.containers.length ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Belum ada container yang di-deploy. Pilih template di atas dan klik Deploy Container untuk memulai.
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="containers-table-caption"
            className="kosmik-table-wrapper mt-4 rounded-xl border border-slate-200 dark:border-slate-800"
          >
            <table className="kosmik-ledger-table text-left text-sm">
              <caption id="containers-table-caption" className="visually-hidden">
                Daftar instance container Docker yang dikelola melalui KosmikPod
              </caption>
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#0f211f] dark:text-slate-400">
                <tr>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    Instance
                  </th>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    Status
                  </th>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    Akses &amp; Port
                  </th>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    Biaya
                  </th>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {overview.containers.map((c) => {
                  const badge = statusBadge(c.status)
                  const isBusy = busyId === c.id
                  const isHTTP = Boolean(c.public_url?.startsWith('http'))
                  const hasRuntime = Boolean(c.docker_container_id) && c.status !== 'failed' && c.status !== 'removed'

                  return (
                    <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-teal-950/30">
                      <th scope="row" className="px-4 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                        <div className="font-semibold">{c.name}</div>
                        <div className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {c.image} &middot; {formatDateTimeID(c.created_at)}
                        </div>
                      </th>
                      <td data-label="Status" className="px-4 py-3.5">
                        <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.cls}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td data-label="Akses & Port" className="px-4 py-3.5">
                        {c.public_url && c.host_port > 0 ? (
                          <div className="flex flex-wrap items-center gap-2">
                            {isHTTP && c.status === 'running' ? (
                              <a
                                href={c.public_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-teal-700 hover:underline dark:text-teal-300"
                              >
                                <span>{c.public_url}</span>
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                              </a>
                            ) : (
                              <code className="font-mono text-xs text-slate-600 dark:text-slate-300">
                                {c.public_url}
                              </code>
                            )}
                            <button
                              type="button"
                              aria-label={`Salin alamat ${c.name}`}
                              onClick={() => void copyText(c.id, c.public_url ?? '')}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                              {copiedKey === c.id ? (
                                <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                              ) : (
                                <Copy className="h-3 w-3" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400 dark:text-slate-500">&mdash;</span>
                        )}
                      </td>
                      <td data-label="Biaya" className="px-4 py-3.5 text-xs font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                        {formatIDR(c.cost_idr)}
                      </td>
                      <td data-label="Aksi" className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center justify-end gap-1.5 sm:justify-start">
                          {hasRuntime && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleStartStop(c)}
                              className={`inline-flex min-h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition-colors disabled:opacity-50 ${
                                c.status === 'running'
                                  ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300 dark:hover:bg-amber-900/60'
                                  : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60'
                              }`}
                            >
                              {isBusy ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              ) : c.status === 'running' ? (
                                <Square className="h-3 w-3" aria-hidden="true" />
                              ) : (
                                <Play className="h-3 w-3" aria-hidden="true" />
                              )}
                              <span>{c.status === 'running' ? 'Stop' : 'Start'}</span>
                            </button>
                          )}

                          {hasRuntime && (
                            <button
                              type="button"
                              onClick={() => openLogsModal(c)}
                              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#071110] dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Logs</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => openDeleteModal(c)}
                            aria-label={`Hapus container ${c.name}`}
                            className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/60"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Hapus</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Native <dialog> Modal: Live Container Logs */}
      <dialog
        ref={logsDialogRef}
        aria-labelledby="logs-dialog-title"
        className="kosmik-dialog m-auto w-[min(94vw,760px)] rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl dark:border-teal-900/70 dark:bg-[#0c1a19] dark:text-slate-100"
      >
        {logTarget && (
          <div className="p-6">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <h1 id="logs-dialog-title" className="text-lg font-bold text-slate-900 dark:text-white">
                  Logs Container: {logTarget.name}
                </h1>
                <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                  {logTarget.image} &middot; Port {logTarget.host_port || '-'}
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup jendela logs"
                onClick={closeLogsModal}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4">
              <pre className="max-h-[380px] overflow-auto whitespace-pre-wrap rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-emerald-200">
                {loadingLogs ? 'Mengambil stdout/stderr dari Docker Engine...' : logContent}
              </pre>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={loadingLogs}
                onClick={() => void fetchLogs(logTarget)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-[#0f211f] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingLogs ? 'animate-spin' : ''}`} aria-hidden="true" />
                <span>Muat Ulang</span>
              </button>

              <button
                type="button"
                onClick={() => void copyText('logs-copy', logContent)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0f211f] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {copiedKey === 'logs-copy' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span>Logs Disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Salin Logs</span>
                  </>
                )}
              </button>

              <button
                type="button"
                autoFocus
                onClick={closeLogsModal}
                className="inline-flex min-h-9 items-center rounded-xl bg-[#0f4c45] px-4 text-xs font-semibold text-white hover:bg-[#136057] dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </dialog>

      {/* Native <dialog> Modal: Destructive Delete Confirmation (MWG: safe action gets autofocus) */}
      <dialog
        ref={deleteDialogRef}
        aria-labelledby="delete-dialog-title"
        className="kosmik-dialog m-auto w-[min(92vw,440px)] rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl dark:border-teal-900/70 dark:bg-[#0c1a19] dark:text-slate-100"
      >
        {deleteTarget && (
          <div className="p-6">
            <h1 id="delete-dialog-title" className="text-lg font-bold text-slate-900 dark:text-white">
              Hapus Container Permanen?
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Container <strong className="font-semibold text-slate-900 dark:text-white">{deleteTarget.name}</strong> ({deleteTarget.image}) beserta volume sementara di Docker Engine akan dihentikan dan dihapus permanen.
            </p>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deleting}
                onClick={() => void confirmDelete()}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-rose-600 px-4 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {deleting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Menghapus...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    <span>Ya, Hapus</span>
                  </>
                )}
              </button>

              <button
                type="button"
                autoFocus
                disabled={deleting}
                onClick={closeDeleteModal}
                className="inline-flex min-h-10 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0f211f] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Batal
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  )
}
