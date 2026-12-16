export function PawBridgeLogo({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="8" fill="#1B4332" />
      <path
        d="M8 24C11.5 18.5 24.5 18.5 28 24"
        stroke="#FAF7F2"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="13.5" cy="14" r="2.2" fill="#FDE68A" />
      <circle cx="18" cy="11.5" r="2.2" fill="#FDE68A" />
      <circle cx="22.5" cy="14" r="2.2" fill="#FDE68A" />
      <ellipse cx="18" cy="17.5" rx="3.4" ry="2.6" fill="#FAF7F2" />
    </svg>
  )
}

export function AnimalIllustration({
  caseId,
  name,
  species,
  className = 'h-20 w-20',
}: {
  caseId: string
  name: string
  species?: 'dog' | 'cat' | 'other' | 'unknown'
  className?: string
}) {
  if (species === 'other' || species === 'unknown') {
    return (
      <svg
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        role="img"
        aria-label={`Original illustration for ${name}`}
      >
        <rect width="96" height="96" rx="12" fill="#F3EDE2" />
        <circle cx="48" cy="48" r="28" fill="#E8F0EB" />
        <circle cx="36" cy="39" r="5" fill="#1B4332" />
        <circle cx="48" cy="33" r="5" fill="#B45309" />
        <circle cx="60" cy="39" r="5" fill="#1B4332" />
        <ellipse cx="48" cy="54" rx="11" ry="9" fill="#1B4332" />
      </svg>
    )
  }

  if (caseId === 'case-luna' || species === 'cat') {
    return (
      <svg
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        role="img"
        aria-label={`Original illustration of ${name} the cat`}
      >
        <rect width="96" height="96" rx="12" fill="#F3EDE2" />
        <circle cx="48" cy="52" r="28" fill="#E8F0EB" />
        {/* Cat ears */}
        <path d="M29 44L25 22L42 33Z" fill="#4A5550" />
        <path d="M30 40L28 27L38 34Z" fill="#FDE68A" opacity="0.65" />
        <path d="M67 44L71 22L54 33Z" fill="#4A5550" />
        <path d="M66 40L68 27L58 34Z" fill="#FDE68A" opacity="0.65" />
        {/* Cat head */}
        <ellipse cx="48" cy="52" rx="22" ry="19" fill="#5A6660" />
        {/* Forehead tabby markings */}
        <path d="M44 36V41M48 35V42M52 36V41" stroke="#36403B" strokeWidth="2" strokeLinecap="round" />
        {/* Cream muzzle */}
        <ellipse cx="48" cy="59" rx="11" ry="8" fill="#FAF7F2" />
        {/* Eyes */}
        <circle cx="39" cy="49" r="3" fill="#1A2420" />
        <circle cx="40" cy="48" r="1" fill="#FFFFFF" />
        <circle cx="57" cy="49" r="3" fill="#1A2420" />
        <circle cx="58" cy="48" r="1" fill="#FFFFFF" />
        {/* Nose & mouth */}
        <path d="M46 56H50L48 59Z" fill="#B45309" />
        <path
          d="M44 61C45.5 62.5 47 62 48 60.5C49 62 50.5 62.5 52 61"
          stroke="#1A2420"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Whiskers */}
        <path
          d="M24 55L34 57M24 60L34 60M72 55L62 57M72 60L62 60"
          stroke="#36403B"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        {/* Collar */}
        <path d="M34 69C40 72 56 72 62 69" stroke="#1B4332" strokeWidth="4" strokeLinecap="round" />
        <circle cx="48" cy="72" r="2.5" fill="#D97706" />
      </svg>
    )
  }

  if (caseId === 'case-pepper') {
    return (
      <svg
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        role="img"
        aria-label={`Original illustration of ${name} the puppy`}
      >
        <rect width="96" height="96" rx="12" fill="#F3EDE2" />
        <circle cx="48" cy="52" r="28" fill="#FEF3C7" opacity="0.65" />
        {/* Floppy puppy ears */}
        <ellipse cx="26" cy="50" rx="7" ry="15" transform="rotate(14 26 50)" fill="#78350F" />
        <ellipse cx="70" cy="50" rx="7" ry="15" transform="rotate(-14 70 50)" fill="#78350F" />
        {/* Head */}
        <ellipse cx="48" cy="50" rx="20" ry="19" fill="#D97706" />
        {/* Eye patch */}
        <circle cx="39" cy="47" r="7" fill="#92400E" opacity="0.55" />
        {/* Snout */}
        <ellipse cx="48" cy="58" rx="11" ry="8" fill="#FAF7F2" />
        {/* Eyes */}
        <circle cx="39" cy="47" r="2.8" fill="#1A2420" />
        <circle cx="40" cy="46" r="0.9" fill="#FFFFFF" />
        <circle cx="57" cy="47" r="2.8" fill="#1A2420" />
        <circle cx="58" cy="46" r="0.9" fill="#FFFFFF" />
        {/* Nose */}
        <ellipse cx="48" cy="55" rx="3.8" ry="2.6" fill="#1A2420" />
        <path
          d="M44 60C46 62 50 62 52 60"
          stroke="#1A2420"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Forest bandana */}
        <path d="M33 67L48 76L63 67H33Z" fill="#1B4332" />
      </svg>
    )
  }

  // Default: Milo (Mixed Terrier dog)
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={`Original illustration of ${name} the dog`}
    >
      <rect width="96" height="96" rx="12" fill="#F3EDE2" />
      <circle cx="48" cy="52" r="28" fill="#E8F0EB" />
      {/* Perky terrier ears */}
      <path d="M30 42L25 23L41 33Z" fill="#92400E" />
      <path d="M66 42L71 23L55 33Z" fill="#92400E" />
      {/* Head */}
      <ellipse cx="48" cy="50" rx="21" ry="19" fill="#B45309" />
      {/* Cream face blaze & muzzle */}
      <path d="M48 33C45 41 44 47 48 53C52 47 51 41 48 33Z" fill="#FAF7F2" opacity="0.85" />
      <ellipse cx="48" cy="58" rx="12" ry="9" fill="#FAF7F2" />
      {/* Eyes */}
      <circle cx="39" cy="47" r="2.9" fill="#1A2420" />
      <circle cx="40" cy="46" r="1" fill="#FFFFFF" />
      <circle cx="57" cy="47" r="2.9" fill="#1A2420" />
      <circle cx="58" cy="46" r="1" fill="#FFFFFF" />
      {/* Nose */}
      <ellipse cx="48" cy="55" rx="4" ry="2.8" fill="#1A2420" />
      <path
        d="M44 61C46 63 50 63 52 61"
        stroke="#1A2420"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Collar */}
      <path d="M34 68C40 71 56 71 62 68" stroke="#1B4332" strokeWidth="4" strokeLinecap="round" />
      <rect x="45.5" y="69.5" width="5" height="5" rx="1" fill="#FDE68A" />
    </svg>
  )
}
