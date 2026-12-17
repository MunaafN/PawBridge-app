import { useState } from 'react'
import { ArrowRight, MapPin, SlidersHorizontal, X } from 'lucide-react'
import type { AnimalCase } from '@/data/seedCases'
import { AnimalIllustration } from '@/components/AnimalIllustration'
import { SleepingCatSvg } from '@/components/PawBridgeBrand'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const SPRITE_POSITIONS: Record<string, string> = {
  'case-milo': '0% 0%',
  'case-luna': '100% 0%',
  'case-pepper': '0% 100%',
}

const FILTER_OPTIONS = ['All pets', 'Due tomorrow', 'Dogs', 'Cats', 'Fits my gift'] as const

interface PetGalleryProps {
  cases: AnimalCase[]
  ceiling: number | null
  pool: number | null
  onSelectPet: (pet: AnimalCase) => void
  onOpenPlanner: () => void
  onOpenReceipts: () => void
  onOpenShelter: () => void
}

export function PetGallery({
  cases,
  ceiling,
  pool,
  onSelectPet,
  onOpenPlanner,
  onOpenReceipts,
  onOpenShelter,
}: PetGalleryProps) {
  const [filter, setFilter] = useState<(typeof FILTER_OPTIONS)[number]>('All pets')
  const [place, setPlace] = useState('')
  const [sort, setSort] = useState<'Due soonest' | 'Lowest gift' | 'Largest bill'>('Due soonest')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const locations = Array.from(new Set(cases.map((p) => p.location).filter(Boolean))).sort()
  const activeLocation = locations.includes(place) ? place : ''
  const valid = ceiling !== null && pool !== null

  const getMatch = (p: AnimalCase) => Math.min(pool ?? 0, Math.floor(p.remainingRM / 2))
  const getCost = (p: AnimalCase) => p.remainingRM - getMatch(p)

  const visible = cases
    .filter(
      (p) =>
        (!activeLocation || activeLocation === p.location) &&
        (filter === 'All pets' ||
          (filter === 'Due tomorrow' && p.daysLeft === 1) ||
          (filter === 'Dogs' && p.species === 'dog') ||
          (filter === 'Cats' && p.species === 'cat') ||
          (filter === 'Fits my gift' && valid && getCost(p) <= ceiling)),
    )
    .sort((a, b) =>
      sort === 'Due soonest'
        ? a.daysLeft - b.daysLeft
        : sort === 'Lowest gift'
          ? getCost(a) - getCost(b)
          : b.remainingRM - a.remainingRM,
    )

  const hasFilters = filter !== 'All pets' || activeLocation !== '' || sort !== 'Due soonest'

  const clearFilters = () => {
    setFilter('All pets')
    setPlace('')
    setSort('Due soonest')
  }

  return (
    <section id="meet-the-pets" aria-labelledby="meet-pets-heading" className="scroll-mt-20 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <h2 id="meet-pets-heading" className="pb-section-title text-[#192E26]">
              Meet the pets
            </h2>
            <span
              role="status"
              className="rounded-full bg-[#E5F0E8] px-3 py-0.5 text-xs font-semibold tabular-nums text-[#174C3C]"
            >
              {cases.length} {cases.length === 1 ? 'open bill' : 'open bills'}
            </span>
          </div>
          <p className="text-sm text-[#53635B] sm:text-base">
            Explore fictional care bills and see how sponsor matching can help. Each card shows one independent option.
          </p>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex min-h-[38px] w-fit cursor-pointer items-center gap-1.5 rounded-lg border border-[#CBD4CE] bg-white px-3 py-1.5 text-xs font-medium text-[#192E26] hover:bg-[#F7F2E8]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Clear filters
          </button>
        )}
      </div>

      {/* Filter & Sort Controls */}
      {cases.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter pets">
              {FILTER_OPTIONS.map((opt) => {
                const active = filter === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(opt)}
                    className={cn(
                      'min-h-[40px] cursor-pointer rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174C3C]',
                      active
                        ? 'border-[#174C3C] bg-[#174C3C] text-white'
                        : 'border-[#CBD4CE] bg-white text-[#192E26] hover:bg-[#F0F7F2]',
                    )}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>

            {/* Mobile drawer toggle for secondary filters */}
            <button
              type="button"
              aria-expanded={mobileFiltersOpen}
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#CBD4CE] bg-white px-3.5 text-sm font-medium text-[#192E26] md:hidden"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#174C3C]" aria-hidden="true" />
              <span>Filter &amp; Sort</span>
            </button>

            {/* Desktop location & sort */}
            <div className="hidden items-center gap-2.5 md:flex">
              <label className="sr-only" htmlFor="pet-location-select">
                Filter by location
              </label>
              <select
                id="pet-location-select"
                aria-label="Filter by location"
                value={activeLocation}
                onChange={(e) => setPlace(e.target.value)}
                className="h-10 rounded-xl border border-[#CBD4CE] bg-white px-3 text-sm text-[#192E26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174C3C]"
              >
                <option value="">All locations</option>
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>

              <label className="sr-only" htmlFor="pet-sort-select">
                Sort pets
              </label>
              <select
                id="pet-sort-select"
                aria-label="Sort pets"
                value={sort}
                onChange={(e) =>
                  setSort(e.target.value as 'Due soonest' | 'Lowest gift' | 'Largest bill')
                }
                className="h-10 rounded-xl border border-[#CBD4CE] bg-white px-3 text-sm text-[#192E26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174C3C]"
              >
                <option value="Due soonest">Due soonest</option>
                <option value="Lowest gift">Lowest gift</option>
                <option value="Largest bill">Largest bill</option>
              </select>
            </div>
          </div>

          {/* Mobile secondary filter drawer */}
          {mobileFiltersOpen && (
            <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E4E8E3] bg-[#F7F2E8] p-4 sm:grid-cols-2 md:hidden">
              <label className="space-y-1 text-xs font-medium text-[#192E26]">
                <span>Location</span>
                <select
                  aria-label="Mobile filter by location"
                  value={activeLocation}
                  onChange={(e) => setPlace(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[#CBD4CE] bg-white px-3 text-sm text-[#192E26]"
                >
                  <option value="">All locations</option>
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 text-xs font-medium text-[#192E26]">
                <span>Sort by</span>
                <select
                  aria-label="Mobile sort pets"
                  value={sort}
                  onChange={(e) =>
                    setSort(e.target.value as 'Due soonest' | 'Lowest gift' | 'Largest bill')
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-[#CBD4CE] bg-white px-3 text-sm text-[#192E26]"
                >
                  <option value="Due soonest">Due soonest</option>
                  <option value="Lowest gift">Lowest gift</option>
                  <option value="Largest bill">Largest bill</option>
                </select>
              </label>
            </div>
          )}
        </div>
      )}

      {/* Empty States */}
      {cases.length === 0 ? (
        <div className="rounded-3xl border border-[#E4E8E3] bg-[#F7F2E8]/70 p-8 text-center sm:p-10">
          <SleepingCatSvg className="mx-auto mb-3 h-20 w-28" />
          <h3 className="pb-card-title text-[#192E26]">All available shelter bills are funded</h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#52635C]">
            There are no open fictional cases right now. You can review your simulated receipts or add a new fictional case in the Shelter Dashboard.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button type="button" onClick={onOpenReceipts} className="rounded-xl bg-[#174C3C] text-white hover:bg-[#10382D]">
              View receipts
            </Button>
            <Button type="button" variant="outline" onClick={onOpenShelter} className="rounded-xl border-[#CBD4CE] bg-white">
              Open Shelter Dashboard
            </Button>
          </div>
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-3xl border border-[#E4E8E3] bg-[#F7F2E8]/70 p-8 text-center sm:p-10">
          <SleepingCatSvg className="mx-auto mb-3 h-20 w-28" />
          <h3 className="pb-card-title text-[#192E26]">
            {filter === 'Fits my gift'
              ? 'No open bills fit your current gift limit'
              : 'No pets match these filters'}
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#52635C]">
            {filter === 'Fits my gift'
              ? 'Try increasing your gift limit in the Planner or showing all open pets.'
              : 'Clear active filters to see all open fictional shelter cases.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Button type="button" onClick={clearFilters} className="rounded-xl bg-[#174C3C] text-white hover:bg-[#10382D]">
              Show all pets
            </Button>
            {filter === 'Fits my gift' && (
              <Button type="button" variant="outline" onClick={onOpenPlanner} className="rounded-xl border-[#CBD4CE] bg-white">
                Adjust gift in Planner
              </Button>
            )}
          </div>
        </div>
      ) : (
        /* Three-column Editorial Pet Grid */
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((pet) => {
            const spritePos = SPRITE_POSITIONS[pet.id]
            const match = getMatch(pet)
            const donor = getCost(pet)
            const sponsorPct = pet.remainingRM > 0 ? Math.round((match / pet.remainingRM) * 100) : 0
            const dueText = pet.daysLeft === 1 ? 'Due tomorrow' : `Due in ${pet.daysLeft} days`

            return (
              <article
                key={pet.id}
                className="pb-card-lift flex flex-col overflow-hidden rounded-2xl border border-[#E4E8E3] bg-white"
              >
                {/* Portrait (45–55% of card visual weight) */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFE5D4]">
                  {spritePos ? (
                    <span
                      role="img"
                      aria-label={`${pet.name}, illustrative fictional ${pet.species}`}
                      className="pb-portrait-sprite pb-card-photo"
                      style={{ backgroundPosition: spritePos }}
                    />
                  ) : (
                    <div className="pb-card-photo h-full w-full">
                      <AnimalIllustration
                        caseId={pet.id}
                        name={pet.name}
                        species={pet.species}
                        className="h-full w-full"
                      />
                    </div>
                  )}

                  <span
                    className={cn(
                      'absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold shadow-xs',
                      pet.daysLeft <= 1
                        ? 'bg-[#FEF6E4] text-[#784905]'
                        : 'bg-[#FCFAF5]/95 text-[#174C3C]',
                    )}
                  >
                    {dueText}
                  </span>
                </div>

                {/* Concise Card Body */}
                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="pb-card-title text-[#192E26]">{pet.name}</h3>
                      <span className="text-sm font-bold tabular-nums text-[#192E26]">
                        RM{pet.remainingRM} bill
                      </span>
                    </div>

                    <p className="flex items-center gap-1 text-xs text-[#52635C]">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#174C3C]" aria-hidden="true" />
                      <span className="truncate">
                        {pet.ageLabel.split(' • ')[0]} · {pet.location}
                      </span>
                    </p>

                    <p className="line-clamp-2 text-sm text-[#52635C]">{pet.expense}</p>
                  </div>

                  {/* Accurate Sponsor + Donor Split Bar (never fake past donations) */}
                  <div className="space-y-2.5">
                    <div
                      aria-hidden="true"
                      className="flex h-2 w-full overflow-hidden rounded-full bg-[#EFE5D4]"
                    >
                      <div
                        className="h-full bg-[#174C3C] transition-all duration-300"
                        style={{ width: `${sponsorPct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-xs tabular-nums">
                      <span className="text-[#174C3C] font-medium">
                        Sponsor match: RM{match}
                      </span>
                      <span className="font-semibold text-[#192E26]">
                        Your share: RM{donor}
                      </span>
                    </div>

                    <Button
                      type="button"
                      onClick={() => onSelectPet(pet)}
                      className="group w-full min-h-[42px] rounded-xl bg-[#174C3C] text-sm font-semibold text-white hover:bg-[#10382D]"
                    >
                      <span>View {pet.name}’s care</span>
                      <ArrowRight
                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
