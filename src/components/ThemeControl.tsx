import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from '../context/useTheme'
import type { ThemePreference } from '../context/useTheme'

export function ThemeToggleButton() {
  const { resolvedTheme, toggleTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Aktifkan tampilan terang' : 'Aktifkan tampilan gelap'}
      title={isDark ? 'Ganti ke tampilan terang' : 'Ganti ke tampilan gelap'}
      className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0f211f] dark:text-slate-200 dark:hover:bg-slate-800/80"
    >
      {isDark ? (
        <>
          <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
          <span className="hidden sm:inline">Terang</span>
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
          <span className="hidden sm:inline">Gelap</span>
        </>
      )}
    </button>
  )
}

const THEME_OPTIONS: ReadonlyArray<{
  value: ThemePreference
  label: string
  icon: typeof Sun
}> = [
  { value: 'light', label: 'Terang', icon: Sun },
  { value: 'dark', label: 'Gelap', icon: Moon },
  { value: 'system', label: 'Sistem', icon: Monitor },
]

export function ThemeSegmentedControl() {
  const { preference, systemTheme, setPreference } = useTheme()

  const statusText =
    preference === 'system'
      ? `Sistem (${systemTheme === 'dark' ? 'Gelap' : 'Terang'})`
      : preference === 'dark'
        ? 'Mode Gelap'
        : 'Mode Terang'

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-2.5 dark:border-teal-900/50 dark:bg-[#0f211f]">
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Tampilan
        </span>
        <span className="text-[11px] font-medium text-teal-700 dark:text-teal-300">{statusText}</span>
      </div>

      <div
        role="group"
        aria-label="Pilih tema tampilan"
        className="mt-2 grid grid-cols-3 gap-1 rounded-lg bg-slate-200/70 p-1 dark:bg-[#071110]"
      >
        {THEME_OPTIONS.map((opt) => {
          const Icon = opt.icon
          const active = preference === opt.value
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              onClick={() => setPreference(opt.value)}
              className={`inline-flex min-h-8 items-center justify-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-white text-[#0f4c45] shadow-2xs ring-1 ring-slate-200/80 dark:bg-teal-500/20 dark:text-teal-200 dark:ring-1 dark:ring-teal-400/40'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{opt.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
