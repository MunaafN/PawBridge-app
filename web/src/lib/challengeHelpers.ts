import { summary, type Prepared } from '@/challenge/client.mjs'
import type { State } from '@/challenge/engine.mjs'

export const UNRESOLVED_PREFIX = 'pb15:unresolved:'

export function isValidChallengeId(id: string | null | undefined): id is string {
  return typeof id === 'string' && /^[a-f0-9]{32}$/.test(id)
}

export function getTierThresholdMessage(
  donor: number,
  cap: number,
  remainingSponsor: number,
): string | null {
  if (remainingSponsor <= 0) return null
  if (donor < 40) {
    return `Next threshold at RM40 donor total (RM${40 - donor} more to switch from 1:2 to 1:1 matching).`
  }
  if (donor < 80) {
    return `Next threshold at RM80 donor total (RM${80 - donor} more to switch from 1:1 to 2:1 matching up to RM${cap} cap).`
  }
  return `Currently in 2:1 tier up to the RM${cap} sponsor cap.`
}

export function loadUnresolvedPledge(id: string): Prepared | null {
  if (!isValidChallengeId(id)) return null
  try {
    const raw = window.sessionStorage.getItem(UNRESOLVED_PREFIX + id)
    if (!raw) return null
    const p = JSON.parse(raw) as Prepared
    if (
      !p ||
      typeof p !== 'object' ||
      p.id !== id ||
      !p.body ||
      p.body.action !== 'pledge' ||
      typeof p.body.nonce !== 'string' ||
      !/^[a-f0-9]{32}$/.test(p.body.nonce) ||
      !Number.isInteger(p.body.amount) ||
      p.body.amount < 1 ||
      p.body.amount > 100 ||
      !Number.isInteger(p.body.version) ||
      p.body.version < 0 ||
      !p.quote ||
      typeof p.quote.total !== 'number'
    ) {
      window.sessionStorage.removeItem(UNRESOLVED_PREFIX + id)
      return null
    }
    return p
  } catch {
    return null
  }
}

export function saveUnresolvedPledge(id: string, prepared: Prepared): void {
  try {
    window.sessionStorage.setItem(UNRESOLVED_PREFIX + id, JSON.stringify(prepared))
  } catch {
    // ignore sessionStorage quota errors
  }
}

export function clearUnresolvedPledge(id: string): void {
  try {
    window.sessionStorage.removeItem(UNRESOLVED_PREFIX + id)
  } catch {
    // ignore
  }
}

export function downloadChallengePng(id: string, state: State): boolean {
  try {
    const canvas = document.createElement('canvas')
    canvas.width = 960
    canvas.height = 540
    const ctx = canvas.getContext('2d')
    if (!ctx) return false

    const { total, sponsor, bills } = summary(state)
    const completeCount = bills.filter((b) => b.funded === b.goal).length
    const label = state.track === 'care' ? 'Care Circle' : 'Meal Circle'
    const policyLabel = state.policy === 'flat' ? 'Flat 1:1 Match' : 'Tiered Match'
    const link = `${window.location.origin}/#/challenge/${id}`
    const endsText = new Date(state.ends).toLocaleString('en-MY', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })

    // Warm ivory background
    ctx.fillStyle = '#FAF7F2'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Forest green header strip
    ctx.fillStyle = '#1B4332'
    ctx.fillRect(0, 0, canvas.width, 84)

    ctx.fillStyle = '#FAF7F2'
    ctx.font = 'bold 28px Georgia, serif'
    ctx.fillText('PawBridge • Community Sponsor Challenge', 44, 52)

    // Simulation badge
    ctx.fillStyle = '#FEF3C7'
    ctx.fillRect(44, 110, 320, 34)
    ctx.fillStyle = '#92400E'
    ctx.font = 'bold 16px sans-serif'
    ctx.fillText('Simulation only • No money moves.', 58, 133)

    // Group & policy
    ctx.fillStyle = '#1A2420'
    ctx.font = 'bold 40px Georgia, serif'
    ctx.fillText(`${label} (${policyLabel})`, 44, 200)

    // Progress & split
    ctx.fillStyle = '#1B4332'
    ctx.font = 'bold 34px monospace'
    ctx.fillText(`RM${total} of RM200 goal`, 44, 260)

    ctx.fillStyle = '#4B5952'
    ctx.font = '22px sans-serif'
    ctx.fillText(
      `RM${state.donor} pledged by donors + RM${sponsor} sponsor match (cap RM${state.cap})`,
      44,
      305,
    )
    ctx.fillText(
      `${completeCount} of 3 fictional bills covered • Ends ${endsText}`,
      44,
      345,
    )

    // Progress bar
    ctx.fillStyle = '#E4DDD0'
    ctx.fillRect(44, 375, 872, 22)
    ctx.fillStyle = '#1B4332'
    ctx.fillRect(44, 375, Math.round((872 * Math.min(200, total)) / 200), 22)

    // Legible link box
    ctx.fillStyle = '#F3EDE2'
    ctx.fillRect(44, 425, 872, 72)
    ctx.strokeStyle = '#CFC5B4'
    ctx.lineWidth = 2
    ctx.strokeRect(44, 425, 872, 72)
    ctx.fillStyle = '#1A2420'
    ctx.font = 'bold 16px sans-serif'
    ctx.fillText('Shareable Challenge Link:', 62, 452)
    ctx.fillStyle = '#1B4332'
    ctx.font = '18px monospace'
    ctx.fillText(link, 62, 480)

    const url = canvas.toDataURL('image/png')
    const a = document.createElement('a')
    a.href = url
    a.download = `pawbridge-challenge-${id.slice(0, 8)}.png`
    a.click()
    return true
  } catch {
    return false
  }
}
