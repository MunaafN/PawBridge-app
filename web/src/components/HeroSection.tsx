import { ArrowDown, ArrowRight } from 'lucide-react'
import { PawTrailSvg } from '@/components/PawBridgeBrand'
import { Button } from '@/components/ui/button'

interface HeroSectionProps {
  gift: number | null
  pool: number | null
  openCount: number
  onPlanGift: () => void
  onMeetPets: () => void
}

export function HeroSection({
  gift,
  pool,
  openCount,
  onPlanGift,
  onMeetPets,
}: HeroSectionProps) {
  const safeGift = gift ?? 20
  const safePool = pool ?? 20
  const potentialMatch = Math.min(safeGift, safePool)
  const potentialCombined = safeGift + potentialMatch

  return (
    <div className="space-y-4">
      <section
        aria-labelledby="hero-heading"
        className="pb-enter relative overflow-hidden rounded-3xl border border-[#E3E7E2] bg-[#F5F0E5] px-6 py-7 sm:px-10 sm:py-10 lg:px-12 lg:py-11"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#E8F1EA]/80"
        />

        <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-8">
          {/* ~52% Left: Compact editorial headline, subheading & actions */}
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#FCFAF5] px-3 py-1 text-xs font-medium text-[#174C3C]">
              <span className="h-2 w-2 rounded-full bg-[#C66440]" aria-hidden="true" />
              {openCount} open fictional {openCount === 1 ? 'care bill' : 'care bills'}
            </span>

            <div className="space-y-3">
              <h1 id="hero-heading" className="pb-hero-title text-[#172E25]">
                Small gifts.
                <br />
                Big days for shelter pets.
              </h1>
              <p className="max-w-lg text-base leading-relaxed text-[#53635B]">
                Find the shelter care bills your gift can cover with a little help from a sponsor.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                type="button"
                size="lg"
                onClick={onPlanGift}
                className="group min-h-[46px] rounded-xl bg-[#174C3C] px-6 text-base font-semibold text-white hover:bg-[#10382D]"
              >
                <span>Plan a Gift</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Button>

              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={onMeetPets}
                className="min-h-[46px] rounded-xl border-[#C8D1CB] bg-white px-5 text-base font-medium text-[#172E25] hover:bg-[#E8F1EA]"
              >
                <span>Meet the Pets</span>
                <ArrowDown className="h-4 w-4 text-[#174C3C]" aria-hidden="true" />
              </Button>
            </div>
          </div>

          {/* ~48% Right: Sharp organic portraits with paw trail */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto flex max-w-md items-end justify-center gap-4 lg:justify-end">
              <PawTrailSvg className="pointer-events-none absolute -top-5 left-2 hidden sm:block" />

              <figure className="relative w-48 shrink-0 sm:w-56">
                <div className="aspect-[4/5] overflow-hidden rounded-t-[100px] rounded-b-2xl border-2 border-white bg-[#EBE3D3] shadow-sm">
                  <span
                    role="img"
                    aria-label="Milo, illustrative rescue dog portrait"
                    className="pb-portrait-sprite"
                    style={{ backgroundPosition: '0% 0%' }}
                  />
                </div>
                <figcaption className="mt-1.5 flex items-center justify-between px-1 text-xs text-[#53635B]">
                  <span className="font-semibold text-[#172E25]">Milo · Dog</span>
                </figcaption>
              </figure>

              <figure className="relative mb-5 hidden w-36 shrink-0 sm:block">
                <div className="aspect-square overflow-hidden rounded-2xl border-2 border-white bg-[#E8F1EA] shadow-sm">
                  <span
                    role="img"
                    aria-label="Luna, illustrative rescue cat portrait"
                    className="pb-portrait-sprite"
                    style={{ backgroundPosition: '100% 0%' }}
                  />
                </div>
                <figcaption className="mt-1.5 flex items-center justify-between px-1 text-xs text-[#53635B]">
                  <span className="font-semibold text-[#172E25]">Luna · Cat</span>
                </figcaption>
              </figure>
            </div>
            <p className="mt-2 text-center text-[11px] text-[#53635B] lg:text-right">
              Illustrative portraits of fictional shelter cases.
            </p>
          </div>
        </div>
      </section>

      {/* Compact Horizontal Budget Overview Strip */}
      <div
        aria-label="Simulated budget overview"
        className="rounded-2xl border border-[#E3E7E2] bg-white px-5 py-3.5"
      >
        <div className="grid grid-cols-1 gap-3 divide-y divide-[#E3E7E2] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="flex items-center justify-between sm:block sm:pr-4">
            <span className="text-xs font-medium text-[#53635B]">Your gift limit</span>
            <p className="text-base font-bold tabular-nums text-[#172E25]">RM{safeGift}</p>
          </div>
          <div className="flex items-center justify-between pt-2.5 sm:block sm:px-4 sm:pt-0">
            <span className="text-xs font-medium text-[#53635B]">Available sponsor balance</span>
            <p className="text-base font-bold tabular-nums text-[#174C3C]">RM{safePool}</p>
          </div>
          <div className="flex items-center justify-between pt-2.5 sm:block sm:pl-4 sm:pt-0">
            <span className="text-xs font-medium text-[#53635B]">
              Maximum combined budget (not actual spend)
            </span>
            <p className="text-base font-bold tabular-nums text-[#174C3C]">Up to RM{potentialCombined}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
