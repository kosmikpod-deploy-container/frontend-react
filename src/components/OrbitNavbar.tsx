import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Bot, ChevronDown, Cpu, CreditCard, Layers, Server, ShieldCheck } from 'lucide-react'
import { KosmikLogo } from './KosmikLogo'
import { useAuth } from '../context/useAuth'

interface NavCategory {
  key: string
  label: string
  tier: 'primary' | 'secondary'
  previewTitle: string
  previewBadge: string
  previewCaption: string
  items: { title: string; href: string }[]
}

const NAV_CATEGORIES: NavCategory[] = [
  {
    key: 'vps',
    label: 'Deploy VPS',
    tier: 'primary',
    previewTitle: 'Cloud VPS NVMe · Region Jakarta',
    previewBadge: 'Provisioning < 15 detik',
    previewCaption: 'Setiap paket diawali saldo fleksibel via QRIS, tanpa kartu kredit.',
    items: [
      { title: 'Blueprint Whoami Rp 5rb', href: '/#pricing' },
      { title: 'Nginx Web Server Rp 10rb', href: '/#pricing' },
      { title: 'Redis 7 Cache Rp 15rb', href: '/#pricing' },
      { title: 'n8n Automation Rp 25rb', href: '/#pricing' },
      { title: 'Region Jakarta Tier-3', href: '/#features' },
      { title: 'Bandingkan Spesifikasi', href: '/#pricing' },
    ],
  },
  {
    key: 'containers',
    label: 'Containers',
    tier: 'primary',
    previewTitle: 'One-Click Docker Runtime',
    previewBadge: 'Whoami · Nginx · Redis · n8n',
    previewCaption: 'Deploy container instan dengan batas CPU/RAM terisolasi dan live logs.',
    items: [
      { title: 'Node Otomasi n8n', href: '/#features' },
      { title: 'Redis 7 Cache', href: '/#features' },
      { title: 'Web Service & Nginx', href: '/#features' },
      { title: 'Live Container Logs', href: '/#features' },
      { title: 'Start, Stop & Restart', href: '/#features' },
      { title: 'Alokasi Port Otomatis', href: '/#features' },
    ],
  },
  {
    key: 'ai',
    label: 'AI Gateway',
    tier: 'primary',
    previewTitle: 'POST /v1/chat/completions',
    previewBadge: 'OpenAI-Compatible',
    previewCaption: 'Satu API key untuk banyak model AI dengan pemotongan saldo presisi.',
    items: [
      { title: 'OpenAI-Compatible API', href: '/#ai-gateway' },
      { title: 'Multi-Provider Router', href: '/#ai-gateway' },
      { title: 'Manajemen API Key', href: '/#ai-gateway' },
      { title: 'Chat Playground', href: '/#ai-gateway' },
      { title: 'Metering Token IDR', href: '/#ai-gateway' },
    ],
  },
  {
    key: 'billing',
    label: 'Get paid',
    tier: 'primary',
    previewTitle: 'Billing QRIS Rupiah',
    previewBadge: 'Webhook Idempoten',
    previewCaption: 'Top-up instan melalui QRIS sandbox maupun produksi dengan audit ledger.',
    items: [
      { title: 'Top-Up QRIS Instan', href: '/#pricing' },
      { title: 'Managed Payment Sandbox', href: '/#features' },
      { title: 'Buku Besar Mutasi', href: '/#features' },
      { title: 'Tanpa Kartu Kredit', href: '/#pricing' },
    ],
  },
  {
    key: 'build',
    label: 'Build',
    tier: 'primary',
    previewTitle: 'Developer Control Plane',
    previewBadge: 'Go + React + Redis',
    previewCaption: 'Arsitektur modular berkecepatan tinggi dengan keamanan JWT & Redis.',
    items: [
      { title: 'Dashboard Control Plane', href: '/dashboard' },
      { title: 'Integrasi cURL & SDK', href: '/#ai-gateway' },
      { title: 'Status Infrastruktur', href: '/#features' },
      { title: 'Isolasi Container', href: '/#features' },
    ],
  },
  {
    key: 'solutions',
    label: 'Solusi',
    tier: 'secondary',
    previewTitle: 'Untuk Developer & Startup',
    previewBadge: 'UMKM · Agensi · SaaS',
    previewCaption: 'Cocok untuk tim produk yang butuh deploy cepat dalam Rupiah.',
    items: [
      { title: 'Startup & Indie Hacker', href: '/#pricing' },
      { title: 'Agensi Otomasi n8n', href: '/#pricing' },
      { title: 'Bot & AI Agent', href: '/#ai-gateway' },
    ],
  },
  {
    key: 'resources',
    label: 'Dokumentasi',
    tier: 'secondary',
    previewTitle: 'Panduan Integrasi API',
    previewBadge: 'Quickstart 2 Menit',
    previewCaption: 'Dokumentasi endpoint REST, webhook QRIS, dan contoh kode OpenAI SDK.',
    items: [
      { title: 'Quickstart Deploy VPS', href: '/#pricing' },
      { title: 'Contoh OpenAI SDK', href: '/#ai-gateway' },
      { title: 'Masuk ke Console', href: '/login' },
    ],
  },
  {
    key: 'company',
    label: 'Perusahaan',
    tier: 'secondary',
    previewTitle: 'Tentang KosmikPod',
    previewBadge: 'Region Indonesia',
    previewCaption: 'Dibangun untuk memudahkan developer Indonesia meluncurkan layanan cloud.',
    items: [
      { title: 'Keamanan & Privasi', href: '/#features' },
      { title: 'Daftar Akun Gratis', href: '/register' },
    ],
  },
]

const PRIMARY_CATEGORIES = NAV_CATEGORIES.filter((c) => c.tier === 'primary')
const SECONDARY_CATEGORIES = NAV_CATEGORIES.filter((c) => c.tier === 'secondary')

function WaveButtonText({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((ch, idx) => (
        <span key={`${ch}-${idx}`} style={{ transitionDelay: `${idx * 20}ms` }}>
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </>
  )
}

function CategoryPreviewTile({ category }: { category: NavCategory }) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-gradient-to-br from-[#0e2a27] via-[#0a1d1b] to-[#061110] p-5 aspect-[7/5]">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/25 bg-teal-400/10 px-2.5 py-0.5 text-[11px] font-semibold text-teal-300">
          {category.key === 'vps' && <Server className="h-3.5 w-3.5" aria-hidden="true" />}
          {category.key === 'containers' && <Layers className="h-3.5 w-3.5" aria-hidden="true" />}
          {category.key === 'ai' && <Bot className="h-3.5 w-3.5" aria-hidden="true" />}
          {category.key === 'billing' && <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />}
          {category.key !== 'vps' &&
            category.key !== 'containers' &&
            category.key !== 'ai' &&
            category.key !== 'billing' && <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />}
          <span>{category.previewBadge}</span>
        </span>
        <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
      </div>

      <div className="my-auto py-3">
        <div className="text-lg font-semibold tracking-tight text-white">{category.previewTitle}</div>
        <div className="mt-3 space-y-2">
          <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs">
            <span className="text-slate-300">Status Layanan</span>
            <span className="font-semibold text-emerald-300">Siap Deploy</span>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-xs">
            <span className="text-slate-300">Region Utama</span>
            <span className="font-mono text-teal-200">jkt-01 · 12ms</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs text-teal-200/80">
        <span>Mulai dari Rp 5.000/deploy</span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </div>
    </div>
  )
}

export function OrbitNavbar() {
  const { isAuthenticated } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [closing, setClosing] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activeKey, setActiveKey] = useState(NAV_CATEGORIES[0].key)
  const [mobileAccordion, setMobileAccordion] = useState<string | null>(NAV_CATEGORIES[0].key)

  const menuPanelId = useId()
  const navRef = useRef<HTMLElement | null>(null)
  const menuToggleRef = useRef<HTMLButtonElement | null>(null)
  const railRef = useRef<HTMLDivElement | null>(null)
  const markRef = useRef<HTMLSpanElement | null>(null)
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const closeTimerRef = useRef<number | null>(null)

  const activeCategory = NAV_CATEGORIES.find((c) => c.key === activeKey) ?? NAV_CATEGORIES[0]
  const isCompactScrolled = scrolled && !menuOpen

  const openMenu = useCallback(() => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    setClosing(false)
    setMenuOpen(true)
  }, [])

  const closeMenu = useCallback(() => {
    setMenuOpen(false)
    setClosing(true)
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current)
    }
    closeTimerRef.current = window.setTimeout(() => {
      setClosing(false)
      closeTimerRef.current = null
    }, 650)
  }, [])

  const toggleMenu = useCallback(() => {
    if (menuOpen) closeMenu()
    else openMenu()
  }, [menuOpen, closeMenu, openMenu])

  // Track window scroll for Orbit's signature compact pill transform + logo swap
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (closeTimerRef.current) {
        window.clearTimeout(closeTimerRef.current)
      }
    }
  }, [])

  // Dismiss on Escape or outside click
  useEffect(() => {
    if (!menuOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeMenu()
        menuToggleRef.current?.focus()
      }
    }
    const onPointerDown = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        closeMenu()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onPointerDown)
    }
  }, [menuOpen, closeMenu])

  // Position glowing teal indicator bar next to active tab without extra React re-renders
  useLayoutEffect(() => {
    if (!menuOpen) return
    const btn = tabRefs.current[activeKey]
    const rail = railRef.current
    const mark = markRef.current
    if (!btn || !rail || !mark) return
    const btnRect = btn.getBoundingClientRect()
    const railRect = rail.getBoundingClientRect()
    const nextHeight = Math.max(22, Math.round(btnRect.height * 0.72))
    const nextTop = Math.round(btnRect.top - railRect.top + (btnRect.height - nextHeight) / 2)
    mark.style.transform = `translateY(${nextTop}px)`
    mark.style.height = `${nextHeight}px`
  }, [activeKey, menuOpen])

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      const next = NAV_CATEGORIES[(idx + 1) % NAV_CATEGORIES.length]
      setActiveKey(next.key)
      tabRefs.current[next.key]?.focus()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const prev = NAV_CATEGORIES[(idx - 1 + NAV_CATEGORIES.length) % NAV_CATEGORIES.length]
      setActiveKey(prev.key)
      tabRefs.current[prev.key]?.focus()
    }
  }

  return (
    <>
      <div
        aria-hidden="true"
        onClick={closeMenu}
        className={`kosmik-overlay ${menuOpen ? 'kosmik-overlay-visible' : ''}`}
      />

      <header className="kosmik-header-wrapper">
        <nav
          ref={navRef}
          aria-label="Utama"
          className={`kosmik-navbar text-white ${
            menuOpen
              ? 'kosmik-nav-expanded'
              : `kosmik-nav-collapsed ${closing ? 'kosmik-nav-closing' : ''} ${
                  isCompactScrolled ? 'kosmik-nav-scrolled' : ''
                }`
          }`}
        >
          <div className="kosmik-nav-top">
            {/* Left: Orbit-style [= MENU] toggle */}
            <div className="flex items-center">
              <button
                ref={menuToggleRef}
                type="button"
                aria-expanded={menuOpen}
                aria-controls={menuPanelId}
                aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                onClick={toggleMenu}
                className="inline-flex min-h-10 items-center gap-2.5 rounded-xl px-1.5 py-1 text-white transition-transform hover:scale-[1.03] active:scale-[0.97]"
              >
                <span className="kosmik-toggle-bars" aria-hidden="true">
                  <span className="kosmik-toggle-bar" />
                  <span className="kosmik-toggle-bar" />
                </span>
                <span className="hidden text-[0.8rem] font-semibold uppercase tracking-[0.12em] text-white/85 md:inline">
                  Menu
                </span>
              </button>
            </div>

            {/* Center: Full logo at top -> smoothly swaps to compact K mark on scroll down */}
            <Link
              to="/"
              onClick={closeMenu}
              aria-label="Beranda KosmikPod"
              className="kosmik-logo-container rounded-xl px-2"
            >
              <span
                className={`kosmik-logo-layer ${isCompactScrolled ? 'kosmik-logo-hidden' : ''}`}
              >
                <KosmikLogo variant="light" size="md" />
              </span>
              <span
                aria-hidden="true"
                className={`kosmik-logo-layer kosmik-logo-scrolled ${
                  isCompactScrolled ? '' : 'kosmik-logo-hidden'
                }`}
              >
                <KosmikLogo variant="light" size="md" showWordmark={false} />
              </span>
            </Link>

            {/* Right: Pricing, Log in, White Pill Wave CTA */}
            <div className="flex items-center justify-end gap-4 sm:gap-5">
              <a
                href="/#pricing"
                onClick={closeMenu}
                className="hidden text-[0.975rem] font-medium whitespace-nowrap text-white/95 transition-opacity hover:opacity-75 md:inline"
              >
                Harga VPS
              </a>

              {isAuthenticated ? (
                <Link to="/dashboard" onClick={closeMenu} className="kosmik-cta-btn" aria-label="Buka Dashboard">
                  <span className="kosmik-cta-text-wrap">
                    <span className="kosmik-cta-default">
                      <WaveButtonText text="Dashboard" />
                    </span>
                    <span className="kosmik-cta-hover" aria-hidden="true">
                      <WaveButtonText text="Buka Panel" />
                    </span>
                  </span>
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="hidden text-[0.975rem] font-medium whitespace-nowrap text-white/95 transition-opacity hover:opacity-75 md:inline"
                  >
                    Log in
                  </Link>
                  <Link to="/register" onClick={closeMenu} className="kosmik-cta-btn" aria-label="Mulai gratis">
                    <span className="kosmik-cta-text-wrap">
                      <span className="kosmik-cta-default">
                        <WaveButtonText text="Mulai gratis" />
                      </span>
                      <span className="kosmik-cta-hover" aria-hidden="true">
                        <WaveButtonText text="Gas deploy" />
                      </span>
                    </span>
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Smooth CSS grid-row animated mega-menu */}
          <div id={menuPanelId} className="kosmik-nav-bottom" inert={!menuOpen}>
            <div className="kosmik-nav-bottom-overflow">
              <div className="px-4 pb-5 pt-1 sm:px-6">
                {/* Desktop 3-column Orbit Index Layout */}
                <div className="hidden min-h-[26rem] md:grid md:grid-cols-[17.5rem_minmax(0,1fr)_21rem] md:gap-4">
                  {/* Left Rail */}
                  <div
                    ref={railRef}
                    role="tablist"
                    aria-orientation="vertical"
                    aria-label="Kategori Layanan"
                    className="kosmik-index-rail"
                  >
                    <span
                      ref={markRef}
                      aria-hidden="true"
                      className="kosmik-index-mark"
                      style={{
                        transform: 'translateY(10px)',
                        height: '34px',
                      }}
                    />

                    {PRIMARY_CATEGORIES.map((cat, idx) => {
                      const selected = cat.key === activeKey
                      return (
                        <button
                          key={cat.key}
                          ref={(el) => {
                            tabRefs.current[cat.key] = el
                          }}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          tabIndex={selected ? 0 : -1}
                          onClick={() => setActiveKey(cat.key)}
                          onMouseEnter={() => setActiveKey(cat.key)}
                          onKeyDown={(e) => handleTabKeyDown(e, idx)}
                          className="kosmik-index-job"
                        >
                          {cat.label}
                        </button>
                      )
                    })}

                    <div className="my-4 h-px w-full bg-white/10" aria-hidden="true" />

                    {SECONDARY_CATEGORIES.map((cat, idx) => {
                      const selected = cat.key === activeKey
                      const flatIdx = PRIMARY_CATEGORIES.length + idx
                      return (
                        <button
                          key={cat.key}
                          ref={(el) => {
                            tabRefs.current[cat.key] = el
                          }}
                          type="button"
                          role="tab"
                          aria-selected={selected}
                          tabIndex={selected ? 0 : -1}
                          onClick={() => setActiveKey(cat.key)}
                          onMouseEnter={() => setActiveKey(cat.key)}
                          onKeyDown={(e) => handleTabKeyDown(e, flatIdx)}
                          className="kosmik-index-more"
                        >
                          {cat.label}
                        </button>
                      )
                    })}
                  </div>

                  {/* Middle Column Links */}
                  <div
                    role="tabpanel"
                    key={activeCategory.key}
                    className="border-l border-white/10 px-6 py-3"
                  >
                    <ul className="grid grid-cols-2 gap-x-3 gap-y-1">
                      {activeCategory.items.map((item, idx) => (
                        <li
                          key={item.title}
                          className="kosmik-index-list-item"
                          style={{ animationDelay: `${idx * 22}ms` }}
                        >
                          {item.href.startsWith('/#') ? (
                            <a
                              href={item.href}
                              onClick={closeMenu}
                              className="block rounded-xl px-3.5 py-2.5 text-[1.0625rem] font-medium text-white transition-colors hover:bg-white/10"
                            >
                              {item.title}
                            </a>
                          ) : (
                            <Link
                              to={item.href}
                              onClick={closeMenu}
                              className="block rounded-xl px-3.5 py-2.5 text-[1.0625rem] font-medium text-white transition-colors hover:bg-white/10"
                            >
                              {item.title}
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Right Column Preview Tile */}
                  <div className="flex flex-col gap-3 py-2 pl-1">
                    <CategoryPreviewTile category={activeCategory} />
                    <p className="text-sm leading-relaxed text-white/65">{activeCategory.previewCaption}</p>
                  </div>
                </div>

                {/* Mobile Accordion Menu */}
                <div className="space-y-2 md:hidden">
                  <div className="mb-3 grid grid-cols-2 gap-2">
                    <a
                      href="/#pricing"
                      onClick={closeMenu}
                      className="inline-flex min-h-11 items-center justify-center rounded-full bg-white/10 px-4 text-sm font-medium text-white"
                    >
                      Harga VPS
                    </a>
                    <Link
                      to={isAuthenticated ? '/dashboard' : '/login'}
                      onClick={closeMenu}
                      className="inline-flex min-h-11 items-center justify-center rounded-full bg-white/10 px-4 text-sm font-medium text-white"
                    >
                      {isAuthenticated ? 'Dashboard' : 'Log in'}
                    </Link>
                  </div>

                  {NAV_CATEGORIES.map((cat) => {
                    const expanded = mobileAccordion === cat.key
                    return (
                      <div key={cat.key} className="border-b border-white/10">
                        <button
                          type="button"
                          aria-expanded={expanded}
                          onClick={() => setMobileAccordion(expanded ? null : cat.key)}
                          className="flex min-h-11 w-full items-center justify-between py-3 text-left text-xs font-semibold uppercase tracking-[0.12em] text-white/85"
                        >
                          <span className="flex items-center gap-2">
                            {cat.key === 'vps' && <Server className="h-4 w-4 text-teal-300" aria-hidden="true" />}
                            {cat.key === 'containers' && (
                              <Layers className="h-4 w-4 text-teal-300" aria-hidden="true" />
                            )}
                            {cat.key === 'ai' && <Cpu className="h-4 w-4 text-teal-300" aria-hidden="true" />}
                            {cat.key === 'billing' && (
                              <CreditCard className="h-4 w-4 text-teal-300" aria-hidden="true" />
                            )}
                            {cat.label}
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 text-white/60 transition-transform ${expanded ? 'rotate-180' : ''}`}
                            aria-hidden="true"
                          />
                        </button>
                        {expanded && (
                          <ul className="space-y-1 pb-3">
                            {cat.items.map((item) => (
                              <li key={item.title}>
                                {item.href.startsWith('/#') ? (
                                  <a
                                    href={item.href}
                                    onClick={closeMenu}
                                    className="block rounded-xl px-3 py-2 text-sm font-medium text-white/90 hover:bg-white/10"
                                  >
                                    {item.title}
                                  </a>
                                ) : (
                                  <Link
                                    to={item.href}
                                    onClick={closeMenu}
                                    className="block rounded-xl px-3 py-2 text-sm font-medium text-white/90 hover:bg-white/10"
                                  >
                                    {item.title}
                                  </Link>
                                )}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )
                  })}

                  <div className="mt-4 rounded-2xl bg-gradient-to-br from-[#1a4d4d] to-[#0d3333] p-5">
                    <div className="text-lg font-medium text-white">Deploy VPS &amp; AI Gateway</div>
                    <p className="mt-1 text-sm text-white/75">
                      Mulai dari Rp 5.000/deploy, bayar saldo instan pakai QRIS.
                    </p>
                    <Link
                      to="/register"
                      onClick={closeMenu}
                      className="mt-4 inline-flex min-h-10 items-center justify-center rounded-full bg-white px-5 py-2 text-sm font-semibold text-black"
                    >
                      Mulai gratis
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </header>
    </>
  )
}
