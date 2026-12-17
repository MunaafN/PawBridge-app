import { useEffect, useRef, useState } from 'react'
import {
  BookOpen,
  Building2,
  ChevronDown,
  Compass,
  HeartHandshake,
  Menu,
  Receipt,
  RotateCcw,
  Sparkles,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import { PawBridgeLogo } from '@/components/PawBridgeBrand'
import { cn } from '@/lib/utils'

export type AppRouteTab =
  | 'explore'
  | 'planner'
  | 'challenge'
  | 'shelter'
  | 'sponsor'
  | 'receipts'
  | 'how-it-works'

interface AppHeaderProps {
  route: AppRouteTab
  receiptsCount: number
  pendingCount: number
  showReset: boolean
  onNavigate: (target: AppRouteTab) => void
  onResetDemo: () => void
}

export function SimulationDisclosureBar() {
  return (
    <div className="no-print border-b border-[#E4E8E3] bg-[#F7F2E8] px-4 py-2 text-center text-xs leading-snug text-[#192E26]">
      <span className="font-medium">Simulation only.</span> No real money is transferred. Planner data stays in your browser. Shared challenges use temporary server-side storage. All cases and balances are fictional.
    </div>
  )
}

export function AppHeader({
  route,
  receiptsCount,
  pendingCount,
  showReset,
  onNavigate,
  onResetDemo,
}: AppHeaderProps) {
  const [moreOpen, setMoreOpen] = useState(false)
  const moreRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!moreOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false)
    }
    const onPointerDown = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('mousedown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('mousedown', onPointerDown)
    }
  }, [moreOpen])

  const isMoreActive = route === 'shelter' || route === 'sponsor'

  const go = (target: AppRouteTab) => {
    setMoreOpen(false)
    onNavigate(target)
  }

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E4E8E3] bg-[#FCFAF5]/95 backdrop-blur-xs">
      <div className="pb-container flex h-16 items-center justify-between gap-4">
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault()
            go('explore')
          }}
          className="flex items-center gap-2.5 rounded-lg py-1 pr-2 text-[#192E26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174C3C]"
        >
          <PawBridgeLogo className="h-9 w-9 shrink-0" />
          <span className="font-display text-xl font-bold tracking-tight text-[#192E26]">
            PawBridge
          </span>
        </a>

        {/* Desktop primary navigation */}
        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {(
            [
              ['explore', 'Explore'],
              ['planner', 'Plan a Gift'],
              ['challenge', 'Challenges'],
              ['how-it-works', 'How It Works'],
            ] as const
          ).map(([key, label]) => {
            const active = route === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => go(key)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative min-h-[40px] cursor-pointer rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174C3C]',
                  active
                    ? 'bg-[#E5F0E8] text-[#174C3C]'
                    : 'text-[#52635C] hover:bg-[#F7F2E8] hover:text-[#192E26]',
                )}
              >
                {label}
              </button>
            )
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => go('receipts')}
            aria-current={route === 'receipts' ? 'page' : undefined}
            className={cn(
              'hidden min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174C3C] sm:inline-flex',
              route === 'receipts'
                ? 'border-[#174C3C] bg-[#174C3C] text-white'
                : 'border-[#CBD4CE] bg-white text-[#192E26] hover:bg-[#F7F2E8]',
            )}
          >
            <Receipt className="h-4 w-4" aria-hidden="true" />
            <span>Receipts ({receiptsCount})</span>
          </button>

          <div ref={moreRef} className="relative">
            <button
              type="button"
              aria-expanded={moreOpen}
              aria-haspopup="menu"
              onClick={() => setMoreOpen((v) => !v)}
              className={cn(
                'inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174C3C]',
                isMoreActive || moreOpen
                  ? 'border-[#174C3C] bg-[#E5F0E8] text-[#174C3C]'
                  : 'border-[#CBD4CE] bg-white text-[#192E26] hover:bg-[#F7F2E8]',
              )}
            >
              <span className="hidden md:inline">More</span>
              <span className="md:hidden">Menu</span>
              {pendingCount > 0 && (
                <span
                  aria-label={`${pendingCount} pending shelter cases`}
                  className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F2BC65] px-1.5 text-xs font-semibold text-[#192E26]"
                >
                  {pendingCount}
                </span>
              )}
              {moreOpen ? (
                <X className="h-4 w-4 md:hidden" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4 md:hidden" aria-hidden="true" />
              )}
              <ChevronDown className="hidden h-4 w-4 md:inline" aria-hidden="true" />
            </button>

            {moreOpen && (
              <div
                role="menu"
                aria-label="Secondary pages"
                className="absolute right-0 mt-2 w-60 rounded-xl border border-[#E4E8E3] bg-white p-1.5 shadow-lg"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => go('shelter')}
                  className={cn(
                    'flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-[#F0F7F2]',
                    route === 'shelter' ? 'bg-[#E5F0E8] text-[#174C3C]' : 'text-[#192E26]',
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-[#174C3C]" aria-hidden="true" />
                    Shelter Dashboard
                  </span>
                  {pendingCount > 0 && (
                    <span className="rounded-full bg-[#FEF6E4] px-2 py-0.5 text-xs font-semibold text-[#784905]">
                      {pendingCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => go('sponsor')}
                  className={cn(
                    'flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-[#F0F7F2]',
                    route === 'sponsor' ? 'bg-[#E5F0E8] text-[#174C3C]' : 'text-[#192E26]',
                  )}
                >
                  <Wallet className="h-4 w-4 text-[#174C3C]" aria-hidden="true" />
                  Sponsor Dashboard
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => go('how-it-works')}
                  className={cn(
                    'flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors hover:bg-[#F0F7F2]',
                    route === 'how-it-works' ? 'bg-[#E5F0E8] text-[#174C3C]' : 'text-[#192E26]',
                  )}
                >
                  <BookOpen className="h-4 w-4 text-[#174C3C]" aria-hidden="true" />
                  Methodology
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => go('receipts')}
                  className="flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#192E26] transition-colors hover:bg-[#F0F7F2] sm:hidden"
                >
                  <span className="flex items-center gap-2">
                    <Receipt className="h-4 w-4 text-[#174C3C]" aria-hidden="true" />
                    Receipts
                  </span>
                  <span className="text-xs text-[#52635C]">({receiptsCount})</span>
                </button>

                {showReset && (
                  <>
                    <div className="my-1 border-t border-[#E4E8E3]" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setMoreOpen(false)
                        onResetDemo()
                      }}
                      className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#A52E2D] transition-colors hover:bg-[#FDF2F2]"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                      Reset Demo
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export function MobileBottomNav({
  route,
  receiptsCount,
  pendingCount,
  onNavigate,
}: {
  route: AppRouteTab
  receiptsCount: number
  pendingCount: number
  onNavigate: (target: AppRouteTab) => void
}) {
  const items: {
    key: AppRouteTab
    label: string
    icon: typeof Compass
    badge?: number
  }[] = [
    { key: 'explore', label: 'Explore', icon: Compass },
    { key: 'planner', label: 'Planner', icon: Sparkles },
    { key: 'challenge', label: 'Challenges', icon: Users },
    { key: 'receipts', label: 'Receipts', icon: Receipt, badge: receiptsCount > 0 ? receiptsCount : undefined },
    {
      key: route === 'shelter' || route === 'sponsor' || route === 'how-it-works' ? route : 'how-it-works',
      label: 'Method',
      icon: HeartHandshake,
      badge: pendingCount > 0 ? pendingCount : undefined,
    },
  ]

  return (
    <nav
      aria-label="Mobile navigation"
      className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-[#E4E8E3] bg-[#FCFAF5]/95 backdrop-blur-xs md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="grid grid-cols-5">
        {items.map(({ key, label, icon: Icon, badge }) => {
          const active = route === key
          return (
            <button
              key={label}
              type="button"
              onClick={() => onNavigate(key)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex min-h-[56px] cursor-pointer flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174C3C]',
                active ? 'text-[#174C3C]' : 'text-[#52635C] hover:text-[#192E26]',
              )}
            >
              <span
                className={cn(
                  'relative flex h-7 w-10 items-center justify-center rounded-full transition-colors',
                  active && 'bg-[#E5F0E8]',
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {badge !== undefined && (
                  <span className="absolute -right-1 -top-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#174C3C] px-1 text-[10px] font-semibold text-white">
                    {badge}
                  </span>
                )}
              </span>
              <span>{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
