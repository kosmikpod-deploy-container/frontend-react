import { useId } from 'react'

interface KosmikLogoProps {
  variant?: 'light' | 'dark' | 'auto'
  size?: 'sm' | 'md' | 'lg'
  showWordmark?: boolean
}

const SIZE_MAP = {
  sm: { icon: 28, text: 'text-base', gap: 'gap-2' },
  md: { icon: 34, text: 'text-xl', gap: 'gap-2.5' },
  lg: { icon: 40, text: 'text-2xl', gap: 'gap-3' },
} as const

export function KosmikLogo({
  variant = 'light',
  size = 'md',
  showWordmark = true,
}: KosmikLogoProps) {
  const gradId = useId()
  const accentId = useId()
  const spec = SIZE_MAP[size]

  const wordmarkColor =
    variant === 'light'
      ? 'text-white'
      : variant === 'dark'
        ? 'text-slate-900'
        : 'text-slate-900 dark:text-white'
  const subToneColor =
    variant === 'light'
      ? 'text-teal-300'
      : variant === 'dark'
        ? 'text-teal-700'
        : 'text-teal-700 dark:text-teal-300'

  return (
    <span className={`inline-flex items-center ${spec.gap} select-none`}>
      <svg
        width={spec.icon}
        height={spec.icon}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden={showWordmark ? 'true' : undefined}
        role={showWordmark ? undefined : 'img'}
        aria-label={showWordmark ? undefined : 'KosmikPod'}
        className="shrink-0"
      >
        <defs>
          <linearGradient id={gradId} x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0f2f2c" />
            <stop offset="55%" stopColor="#1d5b54" />
            <stop offset="100%" stopColor="#133d39" />
          </linearGradient>
          <linearGradient id={accentId} x1="12" y1="8" x2="31" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="55%" stopColor="#2dd4bf" />
            <stop offset="100%" stopColor="#14b8a6" />
          </linearGradient>
        </defs>

        {/* Corporate precision squircle container */}
        <rect
          x="2"
          y="2"
          width="36"
          height="36"
          rx="10"
          fill={`url(#${gradId})`}
          stroke="rgba(110, 231, 183, 0.35)"
          strokeWidth="1.5"
        />

        {/* Subtle orbital arc */}
        <path
          d="M8.5 29.5C12.5 33.2 21.5 34.4 29.5 29.2"
          stroke="rgba(102, 217, 198, 0.28)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Modified geometric "K": solid vertical blade + sliced orbital wing arms */}
        <path
          d="M12.5 10.5C12.5 9.67 13.17 9 14 9H16.2C17.03 9 17.7 9.67 17.7 10.5V29.5C17.7 30.33 17.03 31 16.2 31H14C13.17 31 12.5 30.33 12.5 29.5V10.5Z"
          fill="#FFFFFF"
        />
        <path
          d="M19.2 19.6L26.8 10.1C27.25 9.54 27.93 9.2 28.65 9.2H30.2C30.86 9.2 31.22 9.97 30.8 10.49L23.25 19.85L30.95 29.46C31.38 29.99 31.01 30.8 30.33 30.8H28.55C27.82 30.8 27.13 30.46 26.68 29.88L19.2 20.4V19.6Z"
          fill={`url(#${accentId})`}
        />
        {/* Star/spark node at orbital vertex */}
        <circle cx="29.5" cy="9.5" r="2" fill="#99f6e4" />
      </svg>

      {showWordmark && (
        <span className={`font-semibold tracking-tight leading-none ${spec.text} ${wordmarkColor}`}>
          Kosmik<span className={`font-bold ${subToneColor}`}>Pod</span>
        </span>
      )}
    </span>
  )
}
