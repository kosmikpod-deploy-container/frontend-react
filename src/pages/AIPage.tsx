import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Bot,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  KeyRound,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  Wallet,
  X,
} from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { aiApi, ApiError, formatDateTimeID, formatIDR } from '../lib/api'
import type { AIModelInfo, AIOverview, ChatMessageItem } from '../lib/api'

interface PlaygroundTurn extends ChatMessageItem {
  id: string
  status?: 'sent' | 'failed'
  errorText?: string
  meta?: {
    model: string
    provider: string
    mode: string
    promptTokens: number
    completionTokens: number
    totalTokens: number
    costIDR: number
  }
}

const STARTER_PROMPTS = [
  'Jelaskan singkat kelebihan arsitektur Go + Docker untuk platform cloud.',
  'Buatkan Dockerfile multi-stage ringkas untuk aplikasi React Vite.',
  'Berikan contoh query PostgreSQL atomik untuk debit saldo wallet.',
]

function modeBadge(mode: AIModelInfo['execution_mode']): { label: string; cls: string } {
  switch (mode) {
    case 'live_upstream':
      return {
        label: 'Live Upstream',
        cls: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-950/60 dark:text-emerald-300',
      }
    case 'local_mock':
      return {
        label: 'Simulasi Lokal Dev',
        cls: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300',
      }
    default:
      return {
        label: 'Belum Aktif',
        cls: 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
      }
  }
}

function resolveGatewayBaseURL(): string {
  const envBase = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '')
  if (envBase) return `${envBase}/v1`
  return 'http://localhost:8080/v1'
}

export function AIPage() {
  const { user, refreshUser } = useAuth()
  const [overview, setOverview] = useState<AIOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [statusNotice, setStatusNotice] = useState<string | null>(null)

  // API key creation form state (validate-input-after-interaction)
  const [keyName, setKeyName] = useState('')
  const [keyTouched, setKeyTouched] = useState(false)
  const [creatingKey, setCreatingKey] = useState(false)
  const [revokingKeyId, setRevokingKeyId] = useState<string | null>(null)
  const [newPlaintextKey, setNewPlaintextKey] = useState<string | null>(null)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const keyNameInputRef = useRef<HTMLInputElement | null>(null)

  // Chat Playground state
  const [selectedModel, setSelectedModel] = useState('kosmik-fast')
  const [selectedKeyId, setSelectedKeyId] = useState('')
  const [promptInput, setPromptInput] = useState('')
  const [turns, setTurns] = useState<PlaygroundTurn[]>([])
  const [sendingChat, setSendingChat] = useState(false)
  const chatEndRef = useRef<HTMLDivElement | null>(null)
  const playgroundRef = useRef<HTMLElement | null>(null)

  const gatewayBaseURL = resolveGatewayBaseURL()

  useEffect(() => {
    document.title = 'AI Gateway & Chat Playground | KosmikPod'
  }, [])

  const loadOverview = useCallback(async () => {
    const data = await aiApi.overview()
    setOverview(data)
    return data
  }, [])

  useEffect(() => {
    let active = true
    aiApi
      .overview()
      .then((data) => {
        if (active) setOverview(data)
      })
      .catch((err) => {
        if (!active) return
        setErrorMsg(err instanceof ApiError ? err.message : 'Gagal memuat ringkasan AI Gateway.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [turns.length, sendingChat])

  const handleRefresh = async () => {
    setRefreshing(true)
    setErrorMsg(null)
    try {
      await Promise.all([loadOverview(), refreshUser()])
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Gagal menyegarkan data AI Gateway.')
    } finally {
      setRefreshing(false)
    }
  }

  const copyValue = async (tag: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(tag)
      window.setTimeout(() => setCopiedId((prev) => (prev === tag ? null : prev)), 1800)
    } catch {
      // Clipboard blocked in restricted context
    }
  }

  const keyNameError =
    keyTouched && (keyName.trim().length === 0 || keyName.trim().length > 60)
      ? 'Masukkan nama label API key antara 1 hingga 60 karakter.'
      : null

  const handleCreateKey = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setErrorMsg(null)
    setStatusNotice(null)
    setKeyTouched(true)

    const trimmed = keyName.trim()
    if (trimmed.length === 0 || trimmed.length > 60) {
      keyNameInputRef.current?.focus()
      return
    }

    setCreatingKey(true)
    try {
      const res = await aiApi.createKey(trimmed)
      setNewPlaintextKey(res.key.plaintext_key)
      setKeyName('')
      setKeyTouched(false)
      setStatusNotice(`API Key "${res.key.name}" berhasil dibuat.`)
      await loadOverview()
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Gagal membuat API key baru.')
    } finally {
      setCreatingKey(false)
    }
  }

  const handleRevokeKey = async (keyId: string, name: string) => {
    setErrorMsg(null)
    setStatusNotice(null)
    setRevokingKeyId(keyId)
    try {
      await aiApi.revokeKey(keyId)
      if (selectedKeyId === keyId) {
        setSelectedKeyId('')
      }
      setStatusNotice(`API Key "${name}" telah dicabut dan tidak dapat digunakan lagi.`)
      await loadOverview()
    } catch (err) {
      setErrorMsg(err instanceof ApiError ? err.message : 'Gagal mencabut API key.')
    } finally {
      setRevokingKeyId(null)
    }
  }

  const executeTurn = async (userTurn: PlaygroundTurn, baseHistory: PlaygroundTurn[]) => {
    setErrorMsg(null)
    setSendingChat(true)

    try {
      const historyPayload: ChatMessageItem[] = [...baseHistory, userTurn]
        .filter((t) => t.status !== 'failed')
        .slice(-12)
        .map((t) => ({
          role: t.role,
          content: t.content,
        }))

      const res = await aiApi.playgroundChat({
        model: selectedModel,
        messages: historyPayload,
        api_key_id: selectedKeyId || undefined,
      })

      const replyContent = res.choices[0]?.message?.content ?? '(Tidak ada respons dari model)'
      const assistantTurn: PlaygroundTurn = {
        id: res.id || `assistant-${Date.now()}`,
        role: 'assistant',
        content: replyContent,
        status: 'sent',
        meta: {
          model: res.model,
          provider: res.kosmikpod?.upstream_provider ?? 'kosmikpod',
          mode: res.kosmikpod?.execution_mode ?? 'local_mock',
          promptTokens: res.usage.prompt_tokens,
          completionTokens: res.usage.completion_tokens,
          totalTokens: res.usage.total_tokens,
          costIDR: res.kosmikpod?.cost_idr ?? 0,
        },
      }
      setTurns((prev) => [
        ...prev.map((t) => (t.id === userTurn.id ? { ...t, status: 'sent' as const, errorText: undefined } : t)),
        assistantTurn,
      ])
      await Promise.all([loadOverview(), refreshUser()])
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Gagal menghubungi AI Gateway.'
      setErrorMsg(message)
      setTurns((prev) =>
        prev.map((t) => (t.id === userTurn.id ? { ...t, status: 'failed' as const, errorText: message } : t)),
      )
    } finally {
      setSendingChat(false)
    }
  }

  const sendPrompt = async (rawPrompt: string) => {
    const clean = rawPrompt.trim()
    if (!clean || sendingChat) return

    const userTurn: PlaygroundTurn = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: clean,
      status: 'sent',
    }
    const baseHistory = turns.filter((t) => t.status !== 'failed')
    setTurns((prev) => [...prev, userTurn])
    setPromptInput('')
    await executeTurn(userTurn, baseHistory)
  }

  const retryTurn = async (turnId: string) => {
    if (sendingChat) return
    const idx = turns.findIndex((t) => t.id === turnId)
    if (idx === -1) return
    const target = { ...turns[idx], status: 'sent' as const, errorText: undefined }
    const baseHistory = turns.slice(0, idx).filter((t) => t.status !== 'failed')
    setTurns((prev) => prev.map((t) => (t.id === turnId ? target : t)))
    await executeTurn(target, baseHistory)
  }

  const handleChatSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    void sendPrompt(promptInput)
  }

  const handleComposerKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      void sendPrompt(promptInput)
    }
  }

  const handlePickModelFromCatalog = (modelId: string) => {
    setSelectedModel(modelId)
    playgroundRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const activeKeys = useMemo(() => (overview?.keys ?? []).filter((k) => k.is_active), [overview?.keys])
  const currentBalance = overview?.balance_idr ?? user?.balance_idr ?? 0
  const curlSnippet = useMemo(() => {
    const tokenDisplay = newPlaintextKey ?? 'sk-kosmik-API_KEY_ANDA'
    return `curl ${gatewayBaseURL}/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${tokenDisplay}" \\
  -d '{
    "model": "${selectedModel}",
    "messages": [
      {"role": "user", "content": "Halo KosmikPod AI!"}
    ]
  }'`
  }, [gatewayBaseURL, newPlaintextKey, selectedModel])

  return (
    <div className="space-y-6">
      {/* Alerts */}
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

      {/* Header Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19] sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 dark:border-teal-500/30 dark:bg-teal-950/60 dark:text-teal-200">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tahap 4 Aktif · OpenAI-Compatible Gateway</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            AI Gateway &amp; Chat Playground
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Kelola API key <code className="font-mono text-xs font-semibold">sk-kosmik-*</code>, uji model Groq, Gemini 4, dan OpenRouter, dengan billing Rupiah otomatis per token.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void copyValue('base-url', gatewayBaseURL)}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-[#0f211f] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {copiedId === 'base-url' ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Base URL Disalin</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-mono">{gatewayBaseURL}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={refreshing}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-800 dark:bg-[#0f211f] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>Segarkan</span>
          </button>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <section aria-label="Ringkasan Pemakaian AI" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
            <span>API Key Aktif</span>
            <KeyRound className="h-4 w-4 text-teal-700 dark:text-teal-300" aria-hidden="true" />
          </div>
          <div className="mt-3 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {overview?.stats.active_keys ?? 0} Keys
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Maksimal 20 key aktif per akun</p>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Total Request AI</span>
            <Bot className="h-4 w-4 text-teal-700 dark:text-teal-300" aria-hidden="true" />
          </div>
          <div className="mt-3 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {overview?.stats.total_requests ?? 0}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {(overview?.stats.total_tokens ?? 0).toLocaleString('id-ID')} token diproses
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <span>Total Biaya AI</span>
            <Sparkles className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <div className="mt-3 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
            {formatIDR(overview?.stats.total_spent_idr ?? 0)}
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Tercatat atomik di buku besar</p>
        </article>
      </section>

      {/* Main 2-Column Workspace: Chat Playground + API Keys */}
      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Left: Chat Playground */}
        <section
          ref={playgroundRef}
          aria-labelledby="ai-playground-heading"
          className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <h2 id="ai-playground-heading" className="text-base font-bold text-slate-900 dark:text-white">
                Chat Playground
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Uji langsung endpoint chat dengan potongan saldo wallet real-time.
              </p>
            </div>

            {turns.length > 0 && (
              <button
                type="button"
                onClick={() => setTurns([])}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Bersihkan Chat
              </button>
            )}
          </div>

          {/* Model & API Key Selectors */}
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="ai-chat-model" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Model AI
              </label>
              <select
                id="ai-chat-model"
                name="model"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="mt-1 block min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-[#071110] dark:text-slate-100"
              >
                {(overview?.models ?? []).map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} — {formatIDR(m.price_per_1k_idr)}/1K
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ai-chat-key" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Atribusi API Key (Opsional)
              </label>
              <select
                id="ai-chat-key"
                name="api_key_id"
                value={selectedKeyId}
                onChange={(e) => setSelectedKeyId(e.target.value)}
                className="mt-1 block min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 dark:border-slate-700 dark:bg-[#071110] dark:text-slate-100"
              >
                <option value="">Sesi Dashboard (Default)</option>
                {activeKeys.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.name} ({k.key_prefix})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Conversation Log */}
          <div
            role="log"
            aria-live="polite"
            aria-label="Percakapan AI Playground"
            className="mt-4 flex h-[340px] flex-col gap-3 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-[#071110]"
          >
            {turns.length === 0 ? (
              <div className="my-auto text-center">
                <Bot className="mx-auto h-8 w-8 text-teal-700 dark:text-teal-300" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
                  Mulai percakapan dengan AI Gateway KosmikPod
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Pilih salah satu contoh prompt di bawah atau ketik pertanyaan Anda sendiri:
                </p>
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  {STARTER_PROMPTS.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => void sendPrompt(sample)}
                      disabled={sendingChat}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50/60 dark:border-slate-800 dark:bg-[#0c1a19] dark:text-slate-200 dark:hover:border-teal-500/40 dark:hover:bg-teal-950/50"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              turns.map((t) => {
                const isUser = t.role === 'user'
                const isFailed = t.status === 'failed'
                return (
                  <div key={t.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        isUser
                          ? isFailed
                            ? 'border border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-500/40 dark:bg-rose-950/60 dark:text-rose-100'
                            : 'bg-[#0f4c45] text-white dark:bg-teal-500 dark:text-slate-950'
                          : 'border border-slate-200 bg-white text-slate-800 shadow-2xs dark:border-slate-800 dark:bg-[#0c1a19] dark:text-slate-100'
                      }`}
                    >
                      {t.content}
                    </div>
                    {isUser && isFailed && (
                      <div className="mt-1 flex flex-wrap items-center justify-end gap-2 px-1 text-[11px] text-rose-700 dark:text-rose-300">
                        <span className="inline-flex items-center gap-1">
                          <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{t.errorText || 'Gagal mengirim pesan'}</span>
                        </span>
                        <button
                          type="button"
                          disabled={sendingChat}
                          onClick={() => void retryTurn(t.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-rose-300 bg-white px-2 py-0.5 font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50 dark:border-rose-500/40 dark:bg-[#071110] dark:text-rose-200 dark:hover:bg-rose-950/60"
                        >
                          <RefreshCw className="h-2.5 w-2.5" aria-hidden="true" />
                          <span>Coba Lagi</span>
                        </button>
                      </div>
                    )}
                    {!isUser && t.meta && (
                      <div className="mt-1 flex flex-wrap items-center gap-2 px-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-mono font-semibold">{t.meta.model}</span>
                        <span>&middot;</span>
                        <span>{t.meta.provider}</span>
                        <span>&middot;</span>
                        <span>{t.meta.totalTokens} token</span>
                        <span>&middot;</span>
                        <span className="font-semibold text-teal-700 dark:text-teal-300">
                          -{formatIDR(t.meta.costIDR)}
                        </span>
                      </div>
                    )}
                  </div>
                )
              })
            )}

            {sendingChat && (
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-700 dark:text-teal-300" aria-hidden="true" />
                <span>Menunggu respons model...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Prompt Composer Form */}
          <form onSubmit={handleChatSubmit} aria-labelledby="ai-playground-heading" className="mt-4 space-y-2.5">
            <div>
              <label htmlFor="ai-chat-prompt" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Prompt Anda
              </label>
              <span id="ai-chat-hint" className="mt-0.5 block text-[11px] text-slate-500 dark:text-slate-400">
                Tekan Enter untuk mengirim, Shift+Enter untuk baris baru.
              </span>
              <textarea
                id="ai-chat-prompt"
                name="prompt"
                rows={3}
                required
                aria-describedby="ai-chat-hint"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                onKeyDown={handleComposerKeyDown}
                placeholder="Tulis pertanyaan atau perintah untuk AI..."
                className="mt-1.5 block w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0f4c45] dark:border-slate-700 dark:bg-[#071110] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-teal-400"
              />
            </div>

            <div className="flex items-center justify-end">
              <button
                type="submit"
                disabled={sendingChat || promptInput.trim().length === 0}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#0f4c45] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#136057] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
              >
                {sendingChat ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Memproses...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>Kirim Prompt</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Right: API Key Manager + SDK Snippet */}
        <div className="space-y-6">
          <section
            aria-labelledby="ai-keys-heading"
            className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]"
          >
            <h2 id="ai-keys-heading" className="text-base font-bold text-slate-900 dark:text-white">
              Kelola API Key
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Gunakan key ini pada aplikasi eksternal (OpenAI SDK, LangChain, n8n, atau curl).
            </p>

            {/* One-Time Key Reveal */}
            {newPlaintextKey && (
              <div
                role="status"
                aria-live="polite"
                className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-500/40 dark:bg-emerald-950/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-200">
                    API Key Baru Berhasil Dibuat
                  </span>
                  <button
                    type="button"
                    aria-label="Tutup tampilan secret API key"
                    onClick={() => setNewPlaintextKey(null)}
                    className="rounded p-1 text-emerald-700 hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-200/90">
                  Salin sekarang — kunci lengkap ini hanya ditampilkan satu kali demi keamanan:
                </p>
                <div className="mt-2 flex items-center gap-2 rounded-lg border border-emerald-200 bg-white px-3 py-2 dark:border-emerald-500/30 dark:bg-[#071110]">
                  <code className="min-w-0 flex-1 overflow-x-auto font-mono text-xs font-semibold text-slate-900 dark:text-emerald-200">
                    {newPlaintextKey}
                  </code>
                  <button
                    type="button"
                    onClick={() => void copyValue('new-key', newPlaintextKey)}
                    className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:text-slate-950"
                  >
                    {copiedId === 'new-key' ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Disalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Salin</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            <form
              onSubmit={(e) => void handleCreateKey(e)}
              aria-labelledby="ai-keys-heading"
              noValidate
              className="mt-4 space-y-3"
            >
              <div>
                <label htmlFor="ai-key-name" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Nama Label Key <span aria-hidden="true">*</span>
                </label>
                <span id="ai-key-hint" className="mt-0.5 block text-[11px] text-slate-500 dark:text-slate-400">
                  Contoh: n8n-automation atau app-backend (1-60 karakter)
                </span>
                <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                  <input
                    ref={keyNameInputRef}
                    id="ai-key-name"
                    name="key_name"
                    type="text"
                    required
                    maxLength={60}
                    autoComplete="off"
                    aria-describedby={keyNameError ? 'ai-key-hint ai-key-error' : 'ai-key-hint'}
                    aria-invalid={keyNameError ? 'true' : 'false'}
                    value={keyName}
                    onChange={(e) => setKeyName(e.target.value)}
                    onBlur={() => setKeyTouched(true)}
                    placeholder="Nama API key..."
                    className="min-h-11 flex-1 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0f4c45] dark:border-slate-700 dark:bg-[#071110] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-teal-400"
                  />
                  <button
                    type="submit"
                    disabled={creatingKey}
                    className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0f4c45] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#136057] disabled:opacity-65 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                  >
                    {creatingKey ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        <span>Membuat...</span>
                      </>
                    ) : (
                      <>
                        <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Buat API Key</span>
                      </>
                    )}
                  </button>
                </div>
                {keyNameError && (
                  <p id="ai-key-error" className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{keyNameError}</span>
                  </p>
                )}
              </div>
            </form>

            {/* Key List */}
            <div className="mt-5 space-y-2.5">
              {loading ? (
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>Memuat daftar API key...</span>
                </div>
              ) : !overview?.keys.length ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  Belum ada API key. Buat key pertama Anda di atas untuk memanggil <code>/v1/chat/completions</code>.
                </div>
              ) : (
                overview.keys.map((k) => (
                  <div
                    key={k.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-800 dark:bg-[#0f211f]/70"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {k.name}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            k.is_active
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                              : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {k.is_active ? 'Aktif' : 'Dicabut'}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <code className="font-mono">{k.key_prefix}</code>
                        <span>&middot;</span>
                        <span>{formatDateTimeID(k.created_at)}</span>
                      </div>
                    </div>

                    {k.is_active && (
                      <button
                        type="button"
                        disabled={revokingKeyId === k.id}
                        onClick={() => void handleRevokeKey(k.id, k.name)}
                        aria-label={`Cabut API Key ${k.name}`}
                        className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/60"
                      >
                        {revokingKeyId === k.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>Cabut</span>
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>

          {/* OpenAI SDK / cURL Quick Reference */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Code2 className="h-4 w-4 text-teal-700 dark:text-teal-300" aria-hidden="true" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">Integrasi OpenAI SDK / cURL</h2>
              </div>
              <button
                type="button"
                onClick={() => void copyValue('curl-snippet', curlSnippet)}
                className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {copiedId === 'curl-snippet' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span>Disalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Salin cURL</span>
                  </>
                )}
              </button>
            </div>
            <pre className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-slate-950 p-3.5 font-mono text-[11px] leading-relaxed text-teal-200 dark:border-slate-800">
              <code>{curlSnippet}</code>
            </pre>
          </section>
        </div>
      </div>

      {/* Model Catalog */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">Katalog Model AI Tersedia</h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Otomatis terhubung ke API key upstream di backend atau mode simulasi lokal dev saat API key upstream belum diisi.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(overview?.models ?? []).map((m) => {
            const badge = modeBadge(m.execution_mode)
            const activeInPlayground = selectedModel === m.id
            return (
              <article
                key={m.id}
                className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                  activeInPlayground
                    ? 'border-[#0f4c45] bg-[#f4fbf9] dark:border-teal-400/70 dark:bg-teal-950/35'
                    : 'border-slate-200 dark:border-slate-800 dark:bg-[#0f211f]/50'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      {m.provider}
                    </span>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge.cls}`}>
                      {badge.label}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-sm font-bold text-slate-900 dark:text-white">{m.name}</h3>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    ID: {m.id}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{m.description}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <div className="text-xs">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatIDR(m.price_per_1k_idr)}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400"> / 1K token</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handlePickModelFromCatalog(m.id)}
                    className="inline-flex min-h-8 items-center rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#071110] dark:text-teal-300 dark:hover:bg-slate-800"
                  >
                    {activeInPlayground ? 'Dipilih' : 'Pilih Model'}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* Usage Logs Table */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">Riwayat Pemakaian AI Gateway</h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Audit jumlah token dan biaya IDR yang didebit untuk setiap permintaan model.
        </p>

        {!overview?.usage_logs.length ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
            Belum ada log pemakaian AI. Coba kirim satu prompt pada Chat Playground di atas.
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="ai-usage-caption"
            className="kosmik-table-wrapper mt-4 rounded-xl border border-slate-200 dark:border-slate-800"
          >
            <table className="kosmik-ledger-table text-left text-sm">
              <caption id="ai-usage-caption" className="visually-hidden">
                Daftar riwayat pemakaian AI Gateway dan pemotongan saldo wallet KosmikPod
              </caption>
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:bg-[#0f211f] dark:text-slate-400">
                <tr>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    Model
                  </th>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    Sumber Key
                  </th>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    Provider
                  </th>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    Token
                  </th>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    Biaya
                  </th>
                  <th scope="col" className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    Waktu
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {overview.usage_logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70 dark:hover:bg-teal-950/30">
                    <th scope="row" className="px-4 py-3 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {log.model}
                    </th>
                    <td data-label="Sumber Key" className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {log.api_key_name || 'Dashboard Playground'}
                    </td>
                    <td data-label="Provider" className="px-4 py-3 font-mono text-xs uppercase text-slate-600 dark:text-slate-300">
                      {log.upstream_provider}
                    </td>
                    <td data-label="Token" className="px-4 py-3 text-xs tabular-nums text-slate-700 dark:text-slate-200">
                      {log.total_tokens.toLocaleString('id-ID')} ({log.prompt_tokens}+{log.completion_tokens})
                    </td>
                    <td data-label="Biaya" className="px-4 py-3 font-semibold tabular-nums text-rose-700 dark:text-rose-400">
                      -{formatIDR(log.cost_idr)}
                    </td>
                    <td data-label="Waktu" className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                      {formatDateTimeID(log.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
