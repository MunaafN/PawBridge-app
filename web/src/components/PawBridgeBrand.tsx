import { Check } from 'lucide-react'

interface LogoProps {
  className?: string
  variant?: 'full' | 'monochrome'
}

export function PawBridgeLogo({ className = 'h-9 w-9', variant = 'full' }: LogoProps) {
  const bg = variant === 'monochrome' ? '#192E26' : '#174C3C'
  const arch = variant === 'monochrome' ? '#FFFFFF' : '#F2BC65'
  const paw = '#FCFAF5'

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="11" fill={bg} />
      <path
        d="M8 27.5C13.2 19.5 26.8 19.5 32 27.5"
        stroke={arch}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="14" cy="14.5" r="2.2" fill={paw} />
      <circle cx="20" cy="11.8" r="2.35" fill={paw} />
      <circle cx="26" cy="14.5" r="2.2" fill={paw} />
      <ellipse cx="20" cy="19.2" rx="4.1" ry="3" fill={paw} />
    </svg>
  )
}

export function PawTrailSvg({ className = 'w-44 h-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8 38C58 14 146 44 210 18"
        stroke="#174C3C"
        strokeOpacity="0.22"
        strokeWidth="2"
        strokeDasharray="4 7"
        strokeLinecap="round"
      />
      <g transform="translate(52 18) rotate(-14)" fill="#174C3C" fillOpacity="0.28">
        <circle cx="-3" cy="-4" r="1.4" />
        <circle cx="1" cy="-5.2" r="1.4" />
        <circle cx="4.5" cy="-3.5" r="1.4" />
        <ellipse cx="0.8" cy="-0.5" rx="2.6" ry="2" />
      </g>
      <g transform="translate(124 27) rotate(10)" fill="#D77A5D" fillOpacity="0.45">
        <circle cx="-3" cy="-4" r="1.4" />
        <circle cx="1" cy="-5.2" r="1.4" />
        <circle cx="4.5" cy="-3.5" r="1.4" />
        <ellipse cx="0.8" cy="-0.5" rx="2.6" ry="2" />
      </g>
      <g transform="translate(184 18) rotate(-12)" fill="#174C3C" fillOpacity="0.28">
        <circle cx="-3" cy="-4" r="1.4" />
        <circle cx="1" cy="-5.2" r="1.4" />
        <circle cx="4.5" cy="-3.5" r="1.4" />
        <ellipse cx="0.8" cy="-0.5" rx="2.6" ry="2" />
      </g>
    </svg>
  )
}

export function SleepingCatSvg({ className = 'w-28 h-20' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 140 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="70" cy="78" rx="52" ry="10" fill="#E5F0E8" />
      <path
        d="M36 68C36 47 56 38 78 40C98 42 110 54 110 68C110 73 105 76 96 76H46C40 76 36 73 36 68Z"
        fill="#EFE5D4"
        stroke="#192E26"
        strokeWidth="2"
      />
      <path
        d="M96 71C109 71 118 65 120 56"
        stroke="#192E26"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="56" cy="56" r="15" fill="#F7F2E8" stroke="#192E26" strokeWidth="2" />
      <path d="M44 46L41 33L52 41" fill="#F7F2E8" stroke="#192E26" strokeWidth="2" strokeLinejoin="round" />
      <path d="M62 42L70 33L69 47" fill="#F7F2E8" stroke="#192E26" strokeWidth="2" strokeLinejoin="round" />
      <path d="M49 56C51 58 53 58 55 56" stroke="#192E26" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M59 56C61 58 63 58 65 56" stroke="#192E26" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="57" cy="60" r="1.5" fill="#D77A5D" />
    </svg>
  )
}

export function FooterLandscapeSvg({ className = 'w-40 h-14' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4 58C38 40 72 44 102 52C132 60 164 42 196 54"
        stroke="#174C3C"
        strokeOpacity="0.24"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="54" cy="40" r="6" fill="#E5F0E8" stroke="#174C3C" strokeWidth="1.6" />
      <path d="M49 36L47 29L53 34" stroke="#174C3C" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M59 36L61 29L55 34" stroke="#174C3C" strokeWidth="1.6" strokeLinejoin="round" />
      <circle cx="146" cy="42" r="7" fill="#F7F2E8" stroke="#174C3C" strokeWidth="1.6" />
      <path d="M139 40C136 42 136 47 139 49" stroke="#174C3C" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M153 40C156 42 156 47 153 49" stroke="#174C3C" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

export function SuccessAnimation() {
  return (
    <div className="relative mx-auto flex h-16 w-16 items-center justify-center" aria-hidden="true">
      <span className="pb-paw-ring absolute inset-0 rounded-full border-2 border-[#174C3C]/40 bg-[#E5F0E8]/50" />
      <span className="pb-paw-success relative flex h-14 w-14 items-center justify-center rounded-full bg-[#174C3C] text-[#FCFAF5] shadow-sm">
        <Check className="h-7 w-7 stroke-[2.5]" />
      </span>
    </div>
  )
}
