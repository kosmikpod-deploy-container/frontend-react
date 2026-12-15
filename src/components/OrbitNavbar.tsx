import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronDown, Cpu, CreditCard, Layers, Server } from 'lucide-react'
import { KosmikLogo } from './KosmikLogo'
import { useAuth } from '../context/useAuth'

interface NavCategory {
  key: string
  label: string
  tagline: string
  items: { title: string; desc: string; href: string }[]
}

const NAV_CATEGORIES: NavCategory[] = [
  {
    key: 'vps',
    label: 'Deploy VPS',
    tagline: 'Komputasi awan SSD NVMe berlatensi rendah di Jakarta & Singapura.',
    items: [
      { title: 'Cloud VPS Dedicated', desc: 'vCPU & RAM terisolasi dalam hitungan detik', href: '/#pricing' },
      { title: 'Region Jakarta Tier-3', desc: 'Akses lokal cepat untuk pengguna Indonesia', href: '/#features' },
      { title: 'Instant OS & Docker', desc: 'Siap menjalankan aplikasi produksi langsung', href: '/#features' },
      { title: 'Skalabilitas Fleksibel', desc: 'Upgrade kapasitas kapan saja tanpa migrasi rumit', href: '/#pricing' },
    ],
  },
  {
    key: 'container',
    label: 'Container Apps',
    tagline: 'Deploy template n8n, WhatsApp API, hingga image Docker kustom.',
    items: [
      { title: 'One-Click n8n & WAHA', desc: 'Otomasi workflow dan API siap pakai', href: '/#features' },
      { title: 'Live Container Logs', desc: 'Pantau stdout/stderr real-time dari dashboard', href: '/#features' },
      { title: 'Reverse Proxy & SSL', desc: 'Domain & port langsung aktif setelah deploy', href: '/#features' },
      { title: 'Resource Guardrails', desc: 'Batas CPU & memori aman untuk setiap pod', href: '/#pricing' },
    ],
  },
  {
    key: 'ai',
    label: 'AI Gateway',
    tagline: 'Satu endpoint OpenAI-compatible untuk puluhan model AI frontier.',
    items: [
      { title: 'OpenAI-Compatible API', desc: 'Tinggal arahkan base_url ke /v1', href: '/#ai-gateway' },
      { title: 'Multi-Provider Router', desc: 'Groq, Gemini Flash, hingga model open-weights', href: '/#ai-gateway' },
      { title: 'Manajemen API Key', desc: 'Generate, monitor token, dan revoke instan', href: '/#ai-gateway' },
      { title: 'Pay-As-You-Go Rupiah', desc: 'Potong saldo presisi per pemakaian token', href: '/#ai-gateway' },
    ],
  },
  {
    key: 'billing',
    label: 'Billing QRIS',
    tagline: 'Top-up saldo Rupiah transparan tanpa perlu kartu kredit.',
    items: [
      { title: 'QRIS Instan', desc: 'Scan dan saldo masuk otomatis lewat webhook', href: '/#pricing' },
      { title: 'Buku Besar Transaksi', desc: 'Riwayat mutasi kredit & debit tercatat rapi', href: '/#pricing' },
      { title: 'Tanpa Biaya Tersembunyi', desc: 'Bayar hanya untuk resource yang Anda jalankan', href: '/#pricing' },
    ],
  },
]

export function OrbitNavbar() {
  const { isAuthenticated } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeKey, setActiveKey] = useState(NAV_CATEGORIES[0].key)
  const [mobileAccordion, setMobileAccordion] = useState<string | null>(NAV_CATEGORIES[0].key)
  const menuPanelId = useId()
  const navRef = useRef<HTMLElement | null>(null)

  const activeCategory = NAV_CATEGORIES.find((c) => c.key === activeKey) ?? NAV_CATEGORIES[0]

  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
      }
    }
    const onPointerDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onPointerDown)
    }
  }, [menuOpen])

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      const next = NAV_CATEGORIES[(idx + 1) % NAV_CATEGORIES.length]
      setActiveKey(next.key)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const prev = NAV_CATEGORIES[(idx - 1 + NAV_CATEGORIES.length) % NAV_CATEGORIES.length]
      setActiveKey(prev.key)
    }
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <nav
        ref={navRef}
        aria-label="Utama"
        className="mx-auto max-w-6xl rounded-2xl border border-white/12 bg-[#091716]/85 text-white shadow-xl shadow-black/35 backdrop-blur-xl transition-colors"
      >
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-3 py-2.5 sm:px-5">
          {/* Left: Orbit-style [= Menu] toggle */}
          <div className="flex items-center">
            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls={menuPanelId}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex min-h-10 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-teal-50/90 transition-colors hover:bg-white/10 hover:text-white"
            >
              <span className="flex w-4 flex-col gap-1.5" aria-hidden="true">
                <span
                  className={`block h-0.5 w-full rounded-full bg-current transition-transform duration-200 ${
                    menuOpen ? 'translate-y-1 rotate-45' : ''
                  }`}
                />
                <span
                  className={`block h-0.5 w-full rounded-full bg-current transition-transform duration-200 ${
                    menuOpen ? '-translate-y-1 -rotate-45' : ''
                  }`}
                />
              </span>
              <span>Menu</span>
            </button>
          </div>

          {/* Center: Modified K Logo + kosmikpod */}
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="inline-flex min-h-10 items-center justify-center rounded-xl px-2 py-1 transition-opacity hover:opacity-90"
          >
            <KosmikLogo variant="light" size="md" />
          </Link>

          {/* Right: Pricing, Log in, CTA */}
          <div className="flex items-center justify-end gap-1 sm:gap-2">
            <a
              href="/#pricing"
              onClick={() => setMenuOpen(false)}
              className="hidden min-h-10 items-center rounded-xl px-3 py-2 text-sm font-medium text-teal-100/85 transition-colors hover:bg-white/10 hover:text-white md:inline-flex"
            >
              Harga VPS
            </a>

            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-teal-400 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-300"
              >
                <span>Dashboard</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden min-h-10 items-center rounded-xl px-3 py-2 text-sm font-medium text-teal-100/90 transition-colors hover:bg-white/10 hover:text-white sm:inline-flex"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className="group relative inline-flex min-h-10 items-center justify-center overflow-hidden rounded-xl bg-teal-400 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-teal-300"
                >
                  <span className="inline-flex items-center gap-1.5 transition-transform duration-200 group-hover:-translate-y-8">
                    Mulai Gratis
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute inline-flex translate-y-8 items-center gap-1 transition-transform duration-200 group-hover:translate-y-0"
                  >
                    Gas Deploy <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Expandable Mega-Menu (Orbit-inspired 2-column desktop + accordion mobile) */}
        {menuOpen && (
          <div id={menuPanelId} className="border-t border-white/10 px-4 py-5 sm:px-6">
            {/* Desktop rail + panel */}
            <div className="hidden gap-6 md:grid md:grid-cols-[200px_1fr_240px]">
              <div
                role="tablist"
                aria-orientation="vertical"
                aria-label="Kategori Layanan"
                className="flex flex-col gap-1 border-r border-white/10 pr-4"
              >
                {NAV_CATEGORIES.map((cat, idx) => {
                  const selected = cat.key === activeKey
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveKey(cat.key)}
                      onMouseEnter={() => setActiveKey(cat.key)}
                      onKeyDown={(e) => handleTabKeyDown(e, idx)}
                      className={`flex min-h-10 items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors ${
                        selected
                          ? 'bg-teal-400/15 text-teal-300'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <ArrowRight
                        className={`h-3.5 w-3.5 transition-opacity ${selected ? 'opacity-100' : 'opacity-0'}`}
                        aria-hidden="true"
                      />
                    </button>
                  )
                })}
              </div>

              <div role="tabpanel" className="flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-teal-300/90">
                    {activeCategory.label}
                  </p>
                  <p className="mt-1 text-sm text-slate-300">{activeCategory.tagline}</p>
                  <ul className="mt-4 grid grid-cols-2 gap-3">
                    {activeCategory.items.map((item) => (
                      <li key={item.title}>
                        <a
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className="block rounded-xl border border-white/5 bg-white/[0.03] p-3 transition-colors hover:border-teal-400/35 hover:bg-white/[0.07]"
                        >
                          <div className="text-sm font-semibold text-white">{item.title}</div>
                          <div className="mt-0.5 text-xs text-slate-300/85">{item.desc}</div>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-teal-400/20 bg-gradient-to-br from-teal-950/90 to-[#0c2422] p-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-300">
                    <Server className="h-4 w-4" aria-hidden="true" />
                    <span>Promo Deploy VPS</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-white">
                    Deploy Cloud VPS &amp; Container mulai Rp 25.000/bulan.
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-teal-100/80">
                    Top-up saldo fleksibel pakai QRIS tanpa kartu kredit, langsung terintegrasi AI Gateway.
                  </p>
                </div>
                <div className="mt-4 flex flex-col gap-2">
                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="inline-flex min-h-10 items-center justify-center rounded-xl bg-teal-400 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-300"
                  >
                    Buat Akun Sekarang
                  </Link>
                </div>
              </div>
            </div>

            {/* Mobile menu */}
            <div className="space-y-3 md:hidden">
              <div className="grid grid-cols-2 gap-2 border-b border-white/10 pb-3">
                <a
                  href="/#pricing"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 px-3 text-sm font-medium text-white"
                >
                  Harga VPS
                </a>
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 px-3 text-sm font-medium text-white"
                >
                  Masuk
                </Link>
              </div>

              {NAV_CATEGORIES.map((cat) => {
                const expanded = mobileAccordion === cat.key
                return (
                  <div key={cat.key} className="rounded-xl border border-white/10 bg-white/[0.03]">
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() => setMobileAccordion(expanded ? null : cat.key)}
                      className="flex min-h-11 w-full items-center justify-between px-3.5 py-2 text-sm font-semibold text-white"
                    >
                      <span className="flex items-center gap-2">
                        {cat.key === 'vps' && <Server className="h-4 w-4 text-teal-300" aria-hidden="true" />}
                        {cat.key === 'container' && <Layers className="h-4 w-4 text-teal-300" aria-hidden="true" />}
                        {cat.key === 'ai' && <Cpu className="h-4 w-4 text-teal-300" aria-hidden="true" />}
                        {cat.key === 'billing' && <CreditCard className="h-4 w-4 text-teal-300" aria-hidden="true" />}
                        {cat.label}
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-slate-300 transition-transform ${expanded ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                    {expanded && (
                      <ul className="space-y-1 border-t border-white/10 px-3.5 py-2.5">
                        {cat.items.map((item) => (
                          <li key={item.title}>
                            <a
                              href={item.href}
                              onClick={() => setMenuOpen(false)}
                              className="block rounded-lg px-2 py-1.5 text-sm text-teal-100/90 hover:bg-white/10"
                            >
                              {item.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </nav>
    </header>
  )
}
