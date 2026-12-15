import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'

interface Star {
  x: number
  y: number
  radius: number
  alpha: number
  alphaDir: number
  twinkleSpeed: number
  vx: number
  vy: number
  tint: string
}

const STAR_TINTS = [
  '255, 255, 255',
  '204, 251, 241',
  '153, 246, 228',
  '224, 242, 254',
]

function createStars(width: number, height: number, count: number): Star[] {
  const stars: Star[] = []
  for (let i = 0; i < count; i++) {
    const depth = Math.random()
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.45 + depth * 1.35,
      alpha: 0.2 + Math.random() * 0.75,
      alphaDir: Math.random() > 0.5 ? 1 : -1,
      twinkleSpeed: 0.004 + Math.random() * 0.014,
      vx: -(0.04 + depth * 0.22),
      vy: -(0.02 + depth * 0.1),
      tint: STAR_TINTS[i % STAR_TINTS.length],
    })
  }
  return stars
}

export function GalaxyBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [paused, setPaused] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let stars = createStars(width, height, Math.min(340, Math.max(180, Math.floor((width * height) / 4800))))
    let rafId = 0

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      stars = createStars(width, height, Math.min(340, Math.max(180, Math.floor((width * height) / 4800))))
    }

    const drawFrame = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height)
      for (const s of stars) {
        if (animate) {
          s.x += s.vx
          s.y += s.vy
          if (s.x < -2) s.x = width + 2
          if (s.y < -2) s.y = height + 2

          s.alpha += s.twinkleSpeed * s.alphaDir
          if (s.alpha >= 0.95) {
            s.alpha = 0.95
            s.alphaDir = -1
          } else if (s.alpha <= 0.15) {
            s.alpha = 0.15
            s.alphaDir = 1
          }
        }

        ctx.beginPath()
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${s.tint}, ${s.alpha.toFixed(3)})`
        ctx.fill()

        if (s.radius > 1.35 && s.alpha > 0.65) {
          ctx.beginPath()
          ctx.arc(s.x, s.y, s.radius * 2.4, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(${s.tint}, ${(s.alpha * 0.14).toFixed(3)})`
          ctx.fill()
        }
      }
    }

    resize()
    drawFrame(false)

    const tick = () => {
      drawFrame(true)
      rafId = window.requestAnimationFrame(tick)
    }

    if (!paused) {
      rafId = window.requestAnimationFrame(tick)
    }

    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('resize', resize)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [paused])

  return (
    <>
      <div className="kosmik-night-sky fixed inset-0 -z-20" aria-hidden="true" />
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 -z-10"
        aria-hidden="true"
      />
      <button
        type="button"
        onClick={() => setPaused((prev) => !prev)}
        className="fixed bottom-4 right-4 z-20 inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-3 py-1.5 text-xs font-medium text-teal-100/90 backdrop-blur-md transition-colors hover:bg-black/70 hover:text-white"
      >
        {paused ? (
          <>
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Putar Bintang</span>
          </>
        ) : (
          <>
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Jeda Bintang</span>
          </>
        )}
      </button>
    </>
  )
}
