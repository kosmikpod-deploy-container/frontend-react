import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Bot,
  Check,
  Cpu,
  CreditCard,
  Globe,
  Pause,
  Play,
  Server,
  ShieldCheck,
  Terminal,
  Zap,
} from 'lucide-react'
import { OrbitNavbar } from '../components/OrbitNavbar'
import { KosmikLogo } from '../components/KosmikLogo'
import { useAuth } from '../context/useAuth'

const HERO_TARGETS = [
  { label: 'Cloud Container', color: '#6ee7b7' },
  { label: 'Node n8n', color: '#5eead4' },
  { label: 'Nginx & Redis', color: '#99f6e4' },
  { label: 'AI Gateway', color: '#a7f3d0' },
]

const CONTAINER_BLUEPRINTS = [
  {
    name: 'Kosmik Echo (Whoami)',
    price: 'Rp 5.000',
    period: '/deploy',
    tagline: 'HTTP echo microservice ultra-ringan untuk uji routing, header, dan port mapping.',
    specs: ['0.25 vCPU Limit', '128 MB RAM Cap', '64 PIDs Limit', 'Port 80/tcp → Localhost'],
    featured: false,
  },
  {
    name: 'Nginx Web Server',
    price: 'Rp 10.000',
    period: '/deploy',
    tagline: 'Web server produksi berbasis Alpine Linux untuk static site & reverse proxy.',
    specs: ['0.5 vCPU Limit', '256 MB RAM Cap', '128 PIDs Limit', 'Live Logs + Start/Stop'],
    featured: true,
  },
  {
    name: 'Redis 7 Cache',
    price: 'Rp 15.000',
    period: '/deploy',
    tagline: 'Server Redis in-memory terisolasi untuk cache aplikasi & message broker.',
    specs: ['0.5 vCPU Limit', '256 MB RAM Cap', '128 PIDs Limit', 'Port TCP 6379 Terisolasi'],
    featured: false,
  },
  {
    name: 'n8n Automation',
    price: 'Rp 25.000',
    period: '/deploy',
    tagline: 'Platform otomasi workflow low-code siap integrasi AI Gateway & webhook.',
    specs: ['1.0 vCPU Limit', '512 MB RAM Cap', '256 PIDs Limit', 'Port 5678/tcp Otomatis'],
    featured: false,
  },
]

export function LandingPage() {
  const { isAuthenticated } = useAuth()
  const [targetIdx, setTargetIdx] = useState(0)
  const [cyclePaused, setCyclePaused] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    document.title = 'KosmikPod — Deploy VPS, Container & AI Gateway Indonesia'
  }, [])

  useEffect(() => {
    if (cyclePaused) return
    const timer = window.setInterval(() => {
      setTargetIdx((prev) => (prev + 1) % HERO_TARGETS.length)
    }, 3000)
    return () => window.clearInterval(timer)
  }, [cyclePaused])

  const activeTarget = HERO_TARGETS[targetIdx]

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <a href="#main-content" className="skip-link visually-hidden">
        Lewati ke konten utama
      </a>

      <OrbitNavbar />

      <main id="main-content" tabIndex={-1}>
        {/* Hero Section (Orbit-inspired cosmic emerald-slate showcase) */}
        <section className="kosmik-night-sky relative overflow-hidden pt-28 pb-20 text-white sm:pt-36 sm:pb-28">
          {/* Subtle grid backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(153,246,228,0.12)_1px,transparent_1px)] [background-size:28px_28px] opacity-35"
          />

          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1.08fr_0.92fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-400/10 px-3.5 py-1 text-xs font-medium text-teal-200">
                <Globe className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
                <span>Infrastruktur Cloud &amp; AI Gateway Indonesia — Region Jakarta</span>
              </div>

              <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]">
                Infrastruktur{' '}
                <span className="inline-block" style={{ color: activeTarget.color }}>
                  {activeTarget.label}
                </span>{' '}
                Anda, siap meluncur dalam hitungan detik.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Deploy VPS NVMe, container Docker instan (Whoami, Nginx, Redis, n8n), hingga akses{' '}
                <strong className="font-semibold text-white">AI Gateway OpenAI-compatible</strong> dalam satu
                dashboard korporat dengan pembayaran QRIS Rupiah.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-teal-400 px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-teal-500/20 transition-colors hover:bg-teal-300"
                >
                  <span>{isAuthenticated ? 'Buka Dashboard' : 'Mulai Deploy Sekarang'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#pricing"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Lihat Paket VPS
                </a>
                <button
                  type="button"
                  onClick={() => setCyclePaused((prev) => !prev)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-teal-200/80 hover:bg-white/10 hover:text-white"
                >
                  {cyclePaused ? (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Putar sorotan</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Jeda sorotan</span>
                    </>
                  )}
                </button>
              </div>

              <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
                <div>
                  <dt className="text-xs text-slate-400">Waktu Provisioning</dt>
                  <dd className="mt-1 text-xl font-bold text-white">&lt; 15 Detik</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Latensi Lokal ID</dt>
                  <dd className="mt-1 text-xl font-bold text-teal-300">~12 ms</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Pembayaran</dt>
                  <dd className="mt-1 text-xl font-bold text-white">QRIS IDR</dd>
                </div>
              </dl>
            </div>

            {/* Right: Corporate Control Panel Showcase Card */}
            <div className="rounded-2xl border border-white/15 bg-[#0a1918]/90 p-5 shadow-2xl shadow-black/50 backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
                  <span className="text-xs font-semibold text-teal-100">
                    kosmikpod-control-plane · jkt-01
                  </span>
                </div>
                <span className="rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  99.98% Uptime
                </span>
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-400/15 text-teal-300">
                      <Server className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">vps-n8n-production</div>
                      <div className="text-xs text-slate-400">2 vCPU · 2 GB RAM · Region Jakarta</div>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-medium text-emerald-300">
                    Running
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-400/15 text-cyan-300">
                      <Terminal className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-white">nginx-web-server</div>
                      <div className="text-xs text-slate-400">0.5 vCPU · 256 MB RAM · Port :32768</div>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-xs font-medium text-emerald-300">
                    Healthy
                  </span>
                </div>

                <div className="rounded-xl border border-teal-400/25 bg-teal-950/50 p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-semibold text-teal-200">
                      <Bot className="h-4 w-4 text-teal-300" aria-hidden="true" />
                      AI Gateway Endpoint
                    </span>
                    <span className="font-mono text-emerald-300">POST /v1/chat/completions · 200 OK</span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-black/30 p-2">
                      <div className="text-[11px] text-slate-400">Latency</div>
                      <div className="mt-0.5 text-xs font-semibold text-white">184 ms</div>
                    </div>
                    <div className="rounded-lg bg-black/30 p-2">
                      <div className="text-[11px] text-slate-400">Saldo</div>
                      <div className="mt-0.5 text-xs font-semibold text-teal-300">Rp 150.000</div>
                    </div>
                    <div className="rounded-lg bg-black/30 p-2">
                      <div className="text-[11px] text-slate-400">Active Keys</div>
                      <div className="mt-0.5 text-xs font-semibold text-white">4 Keys</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
              Kapabilitas Platform
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Semua kebutuhan deploy VPS dan AI API tanpa kerumitan DevOps.
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Dibangun untuk developer, startup, dan tim produk yang ingin fokus meluncurkan layanan tanpa
              menghabiskan waktu merakit konfigurasi infrastruktur dari nol.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Zap className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">Deploy VPS &amp; Container Instan</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Pilih template siap pakai atau container Docker dengan isolasi CPU/RAM yang langsung aktif dalam
                hitungan detik.
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Cpu className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">AI Gateway Terpadu</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Satu API key OpenAI-compatible untuk berbagai model AI cepat dan konteks panjang dengan pemotongan
                saldo otomatis.
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <CreditCard className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">Top-Up QRIS Otomatis</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Tidak perlu kartu kredit USD. Isi saldo pakai Rupiah via QRIS dan pantau setiap mutasi secara
                transparan.
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">Aman &amp; Terpantau</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Autentikasi JWT terproteksi Redis, audit log transaksi atomik di PostgreSQL, serta live container
                logs.
              </p>
            </article>
          </div>
        </section>

        {/* VPS & Container Pricing Section */}
        <section id="pricing" className="border-y border-slate-200 bg-white py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                Paket Deploy VPS &amp; Container
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Harga jelas dalam Rupiah, mulai dari Rp 5.000
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Aktifkan blueprint container siap pakai sesuai kebutuhan Anda dari saldo wallet QRIS dengan
                auto-refund bila provisioning gagal.
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {CONTAINER_BLUEPRINTS.map((plan) => (
                <article
                  key={plan.name}
                  className={`flex flex-col justify-between rounded-2xl border p-7 ${
                    plan.featured
                      ? 'border-teal-600 bg-[#071615] text-white shadow-xl shadow-teal-950/15'
                      : 'border-slate-200 bg-slate-50/70 text-slate-900'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-bold">{plan.name}</h3>
                      {plan.featured && (
                        <span className="rounded-full bg-teal-400 px-2.5 py-0.5 text-xs font-semibold text-slate-950">
                          Paling Populer
                        </span>
                      )}
                    </div>
                    <p className={`mt-2 text-sm ${plan.featured ? 'text-slate-300' : 'text-slate-600'}`}>
                      {plan.tagline}
                    </p>
                    <div className="mt-6 flex items-baseline gap-1">
                      <span className="text-3xl font-bold tracking-tight">{plan.price}</span>
                      <span className={`text-sm ${plan.featured ? 'text-slate-300' : 'text-slate-500'}`}>
                        {plan.period}
                      </span>
                    </div>

                    <ul className="mt-6 space-y-3 text-sm">
                      {plan.specs.map((spec) => (
                        <li key={spec} className="flex items-start gap-2.5">
                          <Check
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              plan.featured ? 'text-teal-300' : 'text-teal-700'
                            }`}
                            aria-hidden="true"
                          />
                          <span className={plan.featured ? 'text-slate-200' : 'text-slate-700'}>{spec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    to={isAuthenticated ? '/dashboard' : '/register'}
                    className={`mt-8 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                      plan.featured
                        ? 'bg-teal-400 text-slate-950 hover:bg-teal-300'
                        : 'bg-slate-900 text-white hover:bg-slate-800'
                    }`}
                  >
                    <span>Pilih {plan.name}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* AI Gateway Developer Section */}
        <section id="ai-gateway" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="grid items-center gap-10 rounded-3xl border border-slate-200 bg-slate-950 p-8 text-white sm:p-12 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                AI Gateway OpenAI-Compatible
              </p>
              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                Hubungkan aplikasi Anda ke berbagai model AI dalam 1 baris konfigurasi
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Gunakan OpenAI SDK atau cURL standar dengan mengarahkan endpoint ke gateway KosmikPod. Token
                terhitung otomatis dari saldo akun Anda.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to={isAuthenticated ? '/dashboard' : '/register'}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-teal-300"
                >
                  <Activity className="h-4 w-4" aria-hidden="true" />
                  <span>Coba AI Gateway</span>
                </Link>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-black/50 p-5 font-mono text-xs leading-relaxed text-teal-100">
              <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-2 text-[11px] text-slate-400">
                <span>Request Contoh (OpenAI-Compatible)</span>
                <span>HTTPS · JSON</span>
              </div>
              <pre>{`curl -X POST https://api.kosmikpod.dev/v1/chat/completions \\
  -H "Authorization: Bearer sk-kosmik-..." \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "kosmik-fast",
    "messages": [
      {"role": "user", "content": "Halo KosmikPod!"}
    ]
  }'`}</pre>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800 bg-[#060f0e] py-12 text-slate-300">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 px-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <KosmikLogo variant="light" size="md" />
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-slate-400">
              Platform Cloud VPS, Container Deployment, dan AI Gateway berbahasa Indonesia dengan billing QRIS
              transparan.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-sm">
            <a href="/#features" className="hover:text-white">
              Fitur
            </a>
            <a href="/#pricing" className="hover:text-white">
              Paket VPS
            </a>
            <a href="/#ai-gateway" className="hover:text-white">
              AI Gateway
            </a>
            <Link to="/login" className="hover:text-white">
              Masuk
            </Link>
            <Link to="/register" className="font-semibold text-teal-300 hover:text-teal-200">
              Daftar Gratis
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
