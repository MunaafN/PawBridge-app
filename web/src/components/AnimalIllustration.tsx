export { PawBridgeLogo } from '@/components/PawBridgeBrand'

export function AnimalIllustration({
  caseId,
  name,
  species,
  className = 'h-full w-full',
}: {
  caseId: string
  name: string
  species?: 'dog' | 'cat' | 'other' | 'unknown'
  className?: string
}) {
  if (species === 'other' || species === 'unknown') {
    return (
      <svg
        viewBox="0 0 320 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        role="img"
        aria-label={`Illustrative artwork for ${name}`}
      >
        <rect width="320" height="240" fill="#F5F0E5" />
        <circle cx="160" cy="126" r="82" fill="#E8F1EA" />
        <path
          d="M64 198C104 176 216 176 256 198"
          stroke="#174C3C"
          strokeOpacity="0.18"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="116" cy="94" r="16" fill="#174C3C" />
        <circle cx="160" cy="76" r="17" fill="#C66440" />
        <circle cx="204" cy="94" r="16" fill="#174C3C" />
        <ellipse cx="160" cy="142" rx="40" ry="30" fill="#174C3C" />
        <ellipse cx="160" cy="146" rx="16" ry="11" fill="#F2CE83" fillOpacity="0.7" />
      </svg>
    )
  }

  if (caseId === 'case-luna' || species === 'cat') {
    return (
      <svg
        viewBox="0 0 320 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        role="img"
        aria-label={`Illustrative portrait of ${name} the cat`}
      >
        <rect width="320" height="240" fill="#F5F0E5" />
        <circle cx="160" cy="130" r="86" fill="#E8F1EA" />
        {/* Subtle paw watermark */}
        <g transform="translate(262 46) rotate(14)" fill="#174C3C" fillOpacity="0.12">
          <circle cx="-7" cy="-8" r="3" />
          <circle cx="0" cy="-11" r="3" />
          <circle cx="7" cy="-8" r="3" />
          <ellipse cx="0" cy="0" rx="6" ry="4.5" />
        </g>
        {/* Cat ears */}
        <path d="M106 108L94 46L144 78Z" fill="#52635B" />
        <path d="M109 98L102 60L134 81Z" fill="#F2CE83" fillOpacity="0.65" />
        <path d="M214 108L226 46L176 78Z" fill="#52635B" />
        <path d="M211 98L218 60L186 81Z" fill="#F2CE83" fillOpacity="0.65" />
        {/* Cat head & shoulders */}
        <path d="M98 240C106 196 130 176 160 176C190 176 214 196 222 240Z" fill="#52635B" fillOpacity="0.9" />
        <ellipse cx="160" cy="126" rx="62" ry="54" fill="#63736B" />
        {/* Forehead markings */}
        <path d="M148 80V94M160 77V96M172 80V94" stroke="#172E25" strokeWidth="4" strokeLinecap="round" />
        {/* Cream muzzle */}
        <ellipse cx="160" cy="144" rx="30" ry="22" fill="#FAF9F4" />
        {/* Eyes */}
        <circle cx="136" cy="118" r="7.5" fill="#172E25" />
        <circle cx="138.5" cy="115.5" r="2.5" fill="#FFFFFF" />
        <circle cx="184" cy="118" r="7.5" fill="#172E25" />
        <circle cx="186.5" cy="115.5" r="2.5" fill="#FFFFFF" />
        {/* Whiskers */}
        <path d="M96 136L124 140M94 148L124 147M224 136L196 140M226 148L196 147" stroke="#172E25" strokeOpacity="0.45" strokeWidth="2.2" strokeLinecap="round" />
        {/* Nose & smile */}
        <path d="M153 136H167L160 144Z" fill="#C66440" />
        <path
          d="M149 150C153 154 157 152 160 148C163 152 167 154 171 150"
          stroke="#172E25"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 320 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={`Illustrative portrait of ${name} the dog`}
    >
      <rect width="320" height="240" fill="#F5F0E5" />
      <circle cx="160" cy="128" r="88" fill="#E8F1EA" />
      {/* Subtle paw watermark */}
      <g transform="translate(56 48) rotate(-14)" fill="#174C3C" fillOpacity="0.12">
        <circle cx="-7" cy="-8" r="3" />
        <circle cx="0" cy="-11" r="3" />
        <circle cx="7" cy="-8" r="3" />
        <ellipse cx="0" cy="0" rx="6" ry="4.5" />
      </g>
      {/* Shoulders & collar */}
      <path d="M96 240C106 192 130 174 160 174C190 174 214 192 224 240Z" fill="#C88D55" />
      <path d="M122 184C144 196 176 196 198 184" stroke="#174C3C" strokeWidth="10" strokeLinecap="round" />
      <circle cx="160" cy="196" r="6.5" fill="#F2CE83" />
      {/* Floppy ears */}
      <path d="M104 94C82 106 78 148 92 162C102 170 114 156 116 130Z" fill="#8C5832" />
      <path d="M216 94C238 106 242 148 228 162C218 170 206 156 204 130Z" fill="#8C5832" />
      {/* Dog head */}
      <ellipse cx="160" cy="122" rx="56" ry="52" fill="#D59A62" />
      {/* Cream muzzle */}
      <ellipse cx="160" cy="142" rx="31" ry="24" fill="#FAF9F4" />
      {/* Eyes */}
      <circle cx="136" cy="112" r="7.5" fill="#172E25" />
      <circle cx="138.5" cy="109.5" r="2.5" fill="#FFFFFF" />
      <circle cx="184" cy="112" r="7.5" fill="#172E25" />
      <circle cx="186.5" cy="109.5" r="2.5" fill="#FFFFFF" />
      {/* Nose & happy mouth */}
      <ellipse cx="160" cy="134" rx="10.5" ry="7.5" fill="#172E25" />
      <path
        d="M148 148C152.5 153 157 151 160 146C163 151 167.5 153 172 148"
        stroke="#172E25"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  )
}
