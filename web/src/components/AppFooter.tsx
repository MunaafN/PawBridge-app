import { ExternalLink } from 'lucide-react'
import type { AppRouteTab } from '@/components/AppHeader'
import { FooterLandscapeSvg, PawBridgeLogo } from '@/components/PawBridgeBrand'

interface AppFooterProps {
  onNavigate: (target: AppRouteTab) => void
}

export function AppFooter({ onNavigate }: AppFooterProps) {
  return (
    <footer className="no-print mt-16 border-t border-[#E4E8E3] bg-[#F7F2E8]/75 py-10 text-xs text-[#52635C]">
      <div className="pb-container space-y-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-2 max-w-md">
            <div className="flex items-center gap-2.5">
              <PawBridgeLogo className="h-8 w-8" variant="monochrome" />
              <span className="font-display text-lg font-bold text-[#192E26]">PawBridge</span>
            </div>
            <p className="leading-relaxed">
              An open, simulated shelter care planner built for the Kaggle PetFinder.my AI Fur Good Research Hackathon.
            </p>
          </div>

          <FooterLandscapeSvg className="hidden h-14 w-44 shrink-0 md:block" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E8E3] pt-5">
          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 font-medium text-[#192E26]">
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="cursor-pointer hover:text-[#174C3C] hover:underline"
            >
              Explore Pets
            </button>
            <button
              type="button"
              onClick={() => onNavigate('planner')}
              className="cursor-pointer hover:text-[#174C3C] hover:underline"
            >
              Gift Planner
            </button>
            <button
              type="button"
              onClick={() => onNavigate('challenge')}
              className="cursor-pointer hover:text-[#174C3C] hover:underline"
            >
              Community Challenges
            </button>
            <button
              type="button"
              onClick={() => onNavigate('how-it-works')}
              className="cursor-pointer hover:text-[#174C3C] hover:underline"
            >
              Methodology
            </button>
          </nav>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <a
              href="https://www.kaggle.com/code/munaafnadeem/pawbridge-intelligent-rescue-fund-allocation"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#174C3C] hover:underline"
            >
              Kaggle Notebook
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <a
              href="https://github.com/MunaafN/PawBridge-app"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#174C3C] hover:underline"
            >
              GitHub
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
            <a
              href="https://www.kaggle.com/competitions/petfinder-ai-fur-good/overview"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#174C3C] hover:underline"
            >
              Competition Overview
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>

        <p className="text-[11px] leading-relaxed text-[#52635C]">
          Simulation only. No real money is transferred. Planner data stays in your browser. Shared challenges use temporary server-side storage. All cases and balances are fictional.
        </p>
      </div>
    </footer>
  )
}
