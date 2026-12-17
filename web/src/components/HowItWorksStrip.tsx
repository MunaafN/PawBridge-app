import { ArrowRight, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface HowItWorksStripProps {
  onOpenPlanner: () => void
  onOpenMethodology: () => void
  onOpenChallenges: () => void
}

export function HowItWorksStrip({
  onOpenPlanner,
  onOpenMethodology,
  onOpenChallenges,
}: HowItWorksStripProps) {
  const steps = [
    {
      num: '01',
      title: 'Choose your gift',
      body: 'Set the amount you are comfortable contributing.',
      svg: (
        <svg viewBox="0 0 64 48" fill="none" className="h-11 w-14" aria-hidden="true">
          <rect x="6" y="10" width="52" height="30" rx="8" fill="#E8F1EA" stroke="#174C3C" strokeWidth="1.8" />
          <circle cx="32" cy="25" r="8" fill="#FAF9F4" stroke="#174C3C" strokeWidth="1.8" />
          <path d="M29 25H35M32 22V28" stroke="#174C3C" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      num: '02',
      title: 'Find a match',
      body: 'PawBridge checks which bills your gift and available sponsor support can cover.',
      svg: (
        <svg viewBox="0 0 64 48" fill="none" className="h-11 w-14" aria-hidden="true">
          <circle cx="24" cy="24" r="13" fill="#F5F0E5" stroke="#174C3C" strokeWidth="1.8" />
          <circle cx="40" cy="24" r="13" fill="#E8F1EA" stroke="#174C3C" strokeWidth="1.8" />
          <path d="M28 24H36" stroke="#C66440" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      num: '03',
      title: 'Review your plan',
      body: 'Compare options and confirm your simulated gift.',
      svg: (
        <svg viewBox="0 0 64 48" fill="none" className="h-11 w-14" aria-hidden="true">
          <rect x="12" y="6" width="40" height="36" rx="8" fill="#FAF9F4" stroke="#174C3C" strokeWidth="1.8" />
          <path d="M22 25L29 31L42 18" stroke="#174C3C" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
  ]

  return (
    <div className="space-y-10">
      {/* Lighter 3-Step Visual Strip */}
      <section aria-labelledby="how-strip-heading" className="relative py-2">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="how-strip-heading" className="pb-section-title text-[#172E25]">
              How PawBridge works
            </h2>
            <p className="mt-1 text-sm text-[#53635B]">
              Three simple steps from setting a limit to reviewing a simulated receipt.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenMethodology}
            className="inline-flex w-fit cursor-pointer items-center gap-1.5 text-sm font-semibold text-[#174C3C] underline underline-offset-4 hover:text-[#10382D]"
          >
            <span>Explore the methodology</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="relative mt-7">
          {/* Subtle curved dotted paw-print path on desktop */}
          <svg
            viewBox="0 0 900 40"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute left-1/6 top-4 hidden h-8 w-2/3 md:block"
          >
            <path
              d="M20 28C190 4 360 36 530 14C670 -2 780 28 880 18"
              stroke="#174C3C"
              strokeOpacity="0.22"
              strokeWidth="2"
              strokeDasharray="4 8"
              strokeLinecap="round"
            />
          </svg>

          <div className="relative grid grid-cols-1 gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <div key={step.num} className="space-y-2.5 border-t border-[#E3E7E2] pt-4 md:border-t-0 md:pt-0">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#F5F0E5] px-2.5 py-0.5 font-mono-code text-xs font-semibold text-[#704404]">
                    {step.num}
                  </span>
                  {step.svg}
                </div>
                <h3 className="pb-card-title text-[#172E25]">{step.title}</h3>
                <p className="text-sm leading-relaxed text-[#53635B]">{step.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E3E7E2] pt-4">
          <p className="text-xs text-[#53635B]">
            Ready to test custom gift limits, preferences, and strategy comparisons?
          </p>
          <Button
            type="button"
            onClick={onOpenPlanner}
            className="rounded-xl bg-[#174C3C] text-sm font-semibold text-white hover:bg-[#10382D]"
          >
            <span>Open Gift Planner</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </section>

      {/* Compact Soft-Sage Community Challenge Banner */}
      <section
        aria-labelledby="challenge-intro-heading"
        className="overflow-hidden rounded-3xl border border-[#E3E7E2] bg-[#E8F1EA] px-6 py-7 sm:px-9"
      >
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
          <div className="md:col-span-8 space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#174C3C]">
              <Users className="h-3.5 w-3.5 text-[#C66440]" aria-hidden="true" />
              Community Challenges • RM200 goal
            </span>
            <h2 id="challenge-intro-heading" className="pb-section-title text-[#172E25]">
              Good things happen together.
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-[#53635B] sm:text-base">
              Create a shared challenge and explore how small gifts can work together.
            </p>
            <div className="pt-2">
              <Button
                type="button"
                onClick={onOpenChallenges}
                className="rounded-xl bg-[#174C3C] text-sm font-semibold text-white hover:bg-[#10382D]"
              >
                <span>Explore Challenges</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <div className="md:col-span-4 flex justify-center md:justify-end">
            <div className="aspect-square w-36 overflow-hidden rounded-2xl border-2 border-white bg-[#F5F0E5] shadow-xs sm:w-44">
              <span
                role="img"
                aria-label="Illustrative shelter kitten representing Community Challenges"
                className="pb-portrait-sprite"
                style={{ backgroundPosition: '100% 100%' }}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
