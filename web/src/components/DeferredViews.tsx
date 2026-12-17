import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { ComponentProps, ReactNode } from 'react'

const Sponsor = lazy(async () => ({
  default: (await import('./SponsorDashboard')).SponsorDashboard,
}))
const Method = lazy(async () => ({
  default: (await import('./HowItWorksSection')).HowItWorksSection,
}))
const Chart = lazy(async () => ({
  default: (await import('./FundingBreakdownChart')).FundingBreakdownChart,
}))

// A stale asset URL after a deployment should leave the planner usable.
class LoadBoundary extends Component<{ children: ReactNode; label: string }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="rounded-lg border bg-white p-5" role="alert">
        Could not display {this.props.label}. Check your connection.{' '}
        <button className="underline" type="button" onClick={() => window.location.reload()}>
          Reload page
        </button>
      </div>
    )
  }
}

export function SponsorDashboard(props: ComponentProps<typeof Sponsor>) {
  return (
    <LoadBoundary label="the sponsor dashboard">
      <Suspense fallback={<p role="status">Loading sponsor dashboard…</p>}>
        <Sponsor {...props} />
      </Suspense>
    </LoadBoundary>
  )
}

// Run focus handling only after the suspended content has mounted.
function FocusSection({ id }: { id: string | null }) {
  useEffect(() => {
    if (!id) return
    let inner = 0
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        const el = document.getElementById(id)
        el?.scrollIntoView?.({ behavior: 'auto', block: 'start' })
        el?.focus()
      })
    })
    return () => {
      cancelAnimationFrame(outer)
      cancelAnimationFrame(inner)
    }
  }, [id])
  return null
}

export function HowItWorksSection({ target }: { target: string | null }) {
  return (
    <LoadBoundary label="the methodology">
      <Suspense fallback={<p role="status">Loading methodology…</p>}>
        <Method target={target} />
        <FocusSection id={target} />
      </Suspense>
    </LoadBoundary>
  )
}

export function FundingBreakdownChart(props: ComponentProps<typeof Chart>) {
  const marker = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const target = marker.current
    if (!target || !('IntersectionObserver' in window)) {
      setReady(true)
      return
    }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setReady(true)
        observer.disconnect()
      }
    }, { rootMargin: '450px 0px' })
    observer.observe(target)
    const show = () => setReady(true)
    window.addEventListener('beforeprint', show)
    return () => {
      observer.disconnect()
      window.removeEventListener('beforeprint', show)
    }
  }, [])
  const placeholder = (
    <div className="min-h-80 rounded-lg border bg-white p-5">
      <h3 className="font-display text-base font-semibold">Funding breakdown comparison (RM)</h3>
      <p className="text-sm">The plans above list all three funding splits.</p>
    </div>
  )
  return (
    <div ref={marker}>
      <LoadBoundary label="the chart">
        <Suspense fallback={placeholder}>
          {ready ? <Chart {...props} /> : placeholder}
        </Suspense>
      </LoadBoundary>
    </div>
  )
}
