import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react'
import { GalaxyBackground } from '../components/GalaxyBackground'
import { KosmikLogo } from '../components/KosmikLogo'
import { useAuth } from '../context/useAuth'
import { ApiError } from '../lib/api'

const CURRENT_YEAR = new Date().getFullYear()
const SHOW_DEMO_ACCOUNTS =
  import.meta.env.VITE_SHOW_DEMO_ACCOUNTS === 'true' ||
  (import.meta.env.DEV && import.meta.env.VITE_SHOW_DEMO_ACCOUNTS !== 'false')

interface AuthPageProps {
  mode: 'login' | 'register'
}

export function AuthPage({ mode }: AuthPageProps) {
  const isRegister = mode === 'register'
  const navigate = useNavigate()
  const { login, register } = useAuth()

  useEffect(() => {
    document.title = isRegister ? 'Daftar Akun | KosmikPod' : 'Masuk | KosmikPod'
  }, [isRegister])

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [touched, setTouched] = useState<{ name?: boolean; email?: boolean; password?: boolean }>({})

  const nameInvalid = isRegister && Boolean(touched.name) && name.trim().length === 0
  const emailInvalid = Boolean(touched.email) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  const passwordInvalid = Boolean(touched.password) && password.length < 8

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setServerError(null)
    setTouched({ name: true, email: true, password: true })

    if (
      (isRegister && name.trim().length === 0) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      password.length < 8
    ) {
      return
    }

    setSubmitting(true)
    try {
      if (isRegister) {
        await register(name.trim(), email.trim(), password)
      } else {
        await login(email.trim(), password)
      }
      navigate('/dashboard', { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message)
      } else {
        setServerError('Tidak dapat terhubung ke server. Pastikan backend Go berjalan.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col justify-between px-4 py-6 text-white sm:px-6">
      <GalaxyBackground />

      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link
          to="/"
          className="inline-flex min-h-10 items-center gap-2 rounded-xl px-2.5 py-1.5 text-sm font-medium text-teal-100/90 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>
      </header>

      <main className="mx-auto my-8 flex w-full max-w-[430px] flex-col items-center">
        <div className="mb-6">
          <Link to="/" aria-label="Beranda KosmikPod">
            <KosmikLogo variant="light" size="lg" />
          </Link>
        </div>

        <section
          aria-labelledby="auth-heading"
          className="w-full rounded-2xl border border-white/15 bg-[#0a1918]/85 p-7 shadow-2xl shadow-black/60 backdrop-blur-xl sm:p-8"
        >
          <div className="text-center">
            <h1 id="auth-heading" className="text-2xl font-bold tracking-tight text-white">
              {isRegister ? 'Buat Akun KosmikPod' : 'Masuk ke KosmikPod'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">
              {isRegister
                ? 'Mulai deploy VPS container dan AI Gateway Anda dalam hitungan detik.'
                : 'Kelola VPS container, top-up QRIS, dan API key AI Anda.'}
            </p>
          </div>

          {serverError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-400/40 bg-rose-500/15 px-3.5 py-3 text-sm text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          )}

          <form key={mode} onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 space-y-4">
            {isRegister && (
              <div>
                <label htmlFor="auth-name" className="block text-sm font-medium text-slate-200">
                  Nama Lengkap <span aria-hidden="true" className="text-teal-300">*</span>
                </label>
                <input
                  id="auth-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  enterKeyHint="next"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                  aria-invalid={nameInvalid}
                  aria-describedby={nameInvalid ? 'auth-name-error' : undefined}
                  placeholder="Nama lengkap Anda"
                  className={`kosmik-input mt-1.5 block min-h-12 w-full rounded-xl border bg-[#061110]/90 px-3.5 py-2.5 text-base text-white placeholder:text-slate-500 ${
                    nameInvalid ? 'kosmik-invalid border-rose-400' : 'border-white/15 focus:border-teal-400'
                  }`}
                />
                {nameInvalid && (
                  <p id="auth-name-error" className="mt-1.5 flex items-center gap-1 text-xs text-rose-300">
                    <span>Nama lengkap wajib diisi.</span>
                  </p>
                )}
              </div>
            )}

            <div>
              <label
                htmlFor={isRegister ? 'register-email' : 'login-email'}
                className="block text-sm font-medium text-slate-200"
              >
                Email <span aria-hidden="true" className="text-teal-300">*</span>
              </label>
              <input
                id={isRegister ? 'register-email' : 'login-email'}
                name={isRegister ? 'register-email' : 'login-email'}
                type="email"
                autoComplete={isRegister ? 'email' : 'username'}
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
                enterKeyHint="next"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                aria-invalid={emailInvalid}
                aria-describedby={emailInvalid ? 'auth-email-error' : undefined}
                placeholder="contoh@email.com"
                className={`kosmik-input mt-1.5 block min-h-12 w-full rounded-xl border bg-[#061110]/90 px-3.5 py-2.5 text-base text-white placeholder:text-slate-500 ${
                  emailInvalid ? 'kosmik-invalid border-rose-400' : 'border-white/15 focus:border-teal-400'
                }`}
              />
              {emailInvalid && (
                <p id="auth-email-error" className="mt-1.5 flex items-center gap-1 text-xs text-rose-300">
                  <span>Masukkan alamat email yang valid (contoh: nama@domain.com).</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor={isRegister ? 'register-password' : 'login-password'}
                className="block text-sm font-medium text-slate-200"
              >
                Password <span aria-hidden="true" className="text-teal-300">*</span>
              </label>
              {isRegister && (
                <span id="auth-pwd-hint" className="mt-0.5 block text-xs text-slate-400">
                  Minimal 8 karakter.
                </span>
              )}
              <div className="relative mt-1.5">
                <input
                  id={isRegister ? 'register-password' : 'login-password'}
                  name={isRegister ? 'register-password' : 'login-password'}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  minLength={8}
                  enterKeyHint="done"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                  aria-invalid={passwordInvalid}
                  aria-describedby={
                    [
                      isRegister ? 'auth-pwd-hint' : '',
                      passwordInvalid ? 'auth-pwd-error' : '',
                    ]
                      .filter(Boolean)
                      .join(' ') || undefined
                  }
                  placeholder={isRegister ? 'Minimal 8 karakter' : 'Masukkan password Anda'}
                  className={`kosmik-input block min-h-12 w-full rounded-xl border bg-[#061110]/90 py-2.5 pl-3.5 pr-12 text-base text-white placeholder:text-slate-500 ${
                    passwordInvalid ? 'kosmik-invalid border-rose-400' : 'border-white/15 focus:border-teal-400'
                  }`}
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-1 my-1 inline-flex w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {passwordInvalid && (
                <p id="auth-pwd-error" className="mt-1.5 flex items-center gap-1 text-xs text-rose-300">
                  <span>Password minimal 8 karakter.</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-teal-400 px-4 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-teal-500/20 transition-colors hover:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-65"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{isRegister ? 'Mendaftarkan Akun...' : 'Memverifikasi...'}</span>
                </>
              ) : (
                <span>{isRegister ? 'Buat Akun KosmikPod' : 'Masuk ke Dashboard'}</span>
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-white/10 pt-5 text-center text-sm text-slate-300">
            {isRegister ? (
              <>
                Sudah punya akun?{' '}
                <Link to="/login" className="font-semibold text-teal-300 hover:text-teal-200">
                  Masuk di sini
                </Link>
              </>
            ) : (
              <>
                Belum punya akun?{' '}
                <Link to="/register" className="font-semibold text-teal-300 hover:text-teal-200">
                  Daftar gratis sekarang
                </Link>
              </>
            )}
          </div>

          {!isRegister && SHOW_DEMO_ACCOUNTS && (
            <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-3.5 text-left">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-300">
                Akun Demo Siap Pakai
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEmail('admin@kosmikpod.dev')
                    setPassword('AdminKosmik123!')
                    setServerError(null)
                    setTouched({})
                  }}
                  className="min-h-9 rounded-lg border border-teal-400/30 bg-teal-400/10 px-2.5 py-1.5 text-xs font-semibold text-teal-200 transition-colors hover:bg-teal-400/20"
                >
                  Isi Login Admin
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('user@kosmikpod.dev')
                    setPassword('UserKosmik123!')
                    setServerError(null)
                    setTouched({})
                  }}
                  className="min-h-9 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/15"
                >
                  Isi Login User
                </button>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
                Admin: <span className="font-mono text-slate-300">admin@kosmikpod.dev</span> · User:{' '}
                <span className="font-mono text-slate-300">user@kosmikpod.dev</span>
              </p>
            </div>
          )}
        </section>
      </main>

      <footer className="text-center text-xs text-slate-400/80">
        &copy; {CURRENT_YEAR} KosmikPod Cloud Infrastructure
      </footer>
    </div>
  )
}
