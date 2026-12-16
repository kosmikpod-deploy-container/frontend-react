import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Bot, Server } from 'lucide-react'

interface ComingSoonModulePageProps {
  stage: 'ai' | 'containers'
}

const MODULE_META = {
  ai: {
    title: 'AI Gateway & Chat Playground',
    stageLabel: 'Tahap 4',
    icon: Bot,
    description:
      'Halaman ini akan menyediakan generator API Key (sk-kosmik-...), katalog model gratis (Groq, Gemini, OpenRouter), Chat Playground, dan log pemotongan saldo per token.',
  },
  containers: {
    title: 'Deploy VPS & Container',
    stageLabel: 'Tahap 5',
    icon: Server,
    description:
      'Halaman ini akan menyediakan pilihan template container (whoami, nginx, n8n), tombol Deploy via Docker SDK, kontrol Start/Stop/Delete, dan live logs.',
  },
} as const

export function ComingSoonModulePage({ stage }: ComingSoonModulePageProps) {
  const meta = MODULE_META[stage]
  const Icon = meta.icon

  useEffect(() => {
    document.title = `${meta.title} | KosmikPod`
  }, [meta.title])

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-8 shadow-2xs dark:border-teal-950/80 dark:bg-[#0c1a19]">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <span className="mt-4 inline-block rounded-full border border-teal-200 bg-teal-50 px-3 py-0.5 text-xs font-semibold text-teal-800 dark:border-teal-500/30 dark:bg-teal-950/60 dark:text-teal-200">
        {meta.stageLabel} — Siap Dibangun Berikutnya
      </span>
      <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{meta.title}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">{meta.description}</p>

      <div className="mt-6">
        <Link
          to="/dashboard"
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0f211f] dark:text-slate-200 dark:hover:bg-slate-800/80"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Overview</span>
        </Link>
      </div>
    </section>
  )
}
