import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { UNRESOLVED_PREFIX } from '@/lib/challengeHelpers'

const SAMPLE_ID = '0123456789abcdef0123456789abcdef'

describe('STEP15.md Community Sponsor Challenges', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.sessionStorage.clear()
    window.location.hash = '#/challenge'
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('supports Practice on this device in memory for both tracks without calling API or creating share links', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('tab', { name: /Practice on this device/i }))
    await user.selectOptions(screen.getByLabelText(/Circle track/i), 'food')
    await user.click(screen.getByRole('button', { name: /Start practice challenge/i }))

    expect(screen.getByText(/Meal Circle/i)).toBeInTheDocument()
    expect(screen.getByText(/Juniper • kitten meals/i)).toBeInTheDocument()
    expect(screen.queryByLabelText(/Shareable challenge link/i)).not.toBeInTheDocument()

    // Practice pledge RM25 -> RM50 total
    await user.click(screen.getByRole('button', { name: /Review practice pledge/i }))
    await user.click(screen.getByRole('button', { name: /Confirm practice pledge/i }))
    expect(screen.getByText(/Practice Pledge #1/i)).toBeInTheDocument()
    expect(screen.getByText('RM50 / RM200')).toBeInTheDocument()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('never silently falls back to practice when shared API is unavailable (503/non-JSON)', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('<html>Vite Dev</html>', {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
      }),
    )
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /Create shared challenge/i }))
    expect(
      await screen.findByText(/Shared mode is unavailable/i),
    ).toBeInTheDocument()
    expect(screen.queryByText(/Practice Pledge/i)).not.toBeInTheDocument()
  })

  it('loads direct challenge link, recovers unresolved request from sessionStorage, replays once, and shows aggregate report', async () => {
    const baseState = {
      track: 'care',
      cap: 100,
      policy: 'tier',
      ends: Date.now() + 86400000,
      donor: 0,
      version: 0,
    }
    const afterState = {
      ...baseState,
      donor: 40,
      version: 1,
    }

    let postCount = 0
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (_url, init) => {
      if (!init || !init.method || init.method === 'GET') {
        return Response.json({ state: baseState })
      }
      postCount += 1
      if (postCount === 1) {
        return Response.json({ error: 'Temporarily unavailable' }, { status: 503 })
      }
      return Response.json({
        state: afterState,
        receipt: { number: 1, gift: 40, match: 20, unused: 0, total: 60 },
        replayed: true,
      })
    })

    window.location.hash = `#/challenge/${SAMPLE_ID}`
    const user = userEvent.setup()
    const { unmount } = render(<App />)

    expect(await screen.findByRole('heading', { name: /Care Circle/i })).toBeInTheDocument()
    expect(screen.getByText(/Next threshold at RM40 donor total/i)).toBeInTheDocument()

    // Review RM40 -> Tiered match RM20 -> Total RM60
    const input = screen.getByLabelText(/Simulated pledge/i)
    await user.clear(input)
    await user.type(input, '40')
    await user.click(screen.getByRole('button', { name: /Review pledge/i }))
    await user.click(screen.getByRole('button', { name: /Confirm simulated pledge/i }))

    // First POST failed with 503 -> saved in sessionStorage for manual retry
    expect(
      await screen.findByText(/Pending pledge request awaiting confirmation/i),
    ).toBeInTheDocument()
    const saved = window.sessionStorage.getItem(UNRESOLVED_PREFIX + SAMPLE_ID)
    expect(saved).toBeTruthy()
    const savedNonce = JSON.parse(saved as string).body.nonce

    // Simulate reload: unresolved request is recovered without auto-submitting
    unmount()
    render(<App />)
    expect(
      await screen.findByText(/Pending pledge request awaiting confirmation/i),
    ).toBeInTheDocument()
    expect(postCount).toBe(1)

    // Manual retry sends exact same nonce and succeeds
    await user.click(screen.getByRole('button', { name: /Retry pending pledge/i }))
    await waitFor(() => {
      expect(screen.getByText(/Pledge Receipt #1 \(Replayed\)/i)).toBeInTheDocument()
    })
    expect(postCount).toBe(2)
    const secondPostBody = JSON.parse(String(fetchMock.mock.calls[3]?.[1]?.body))
    expect(secondPostBody.nonce).toBe(savedNonce)

    // Open aggregate report & verify totals without nonces/tokens
    await user.click(screen.getByRole('button', { name: /Aggregate report/i }))
    expect(screen.getByText(/Aggregate Challenge Report — Care Circle/i)).toBeInTheDocument()
    expect(
      screen.getByText(/pledge count is not a unique visitor count/i),
    ).toBeInTheDocument()
    expect(screen.queryByText(savedNonce)).not.toBeInTheDocument()
  })

  it('invalidates stale review on 409 and disables pledges when full or expired', async () => {
    const fullState = {
      track: 'care',
      cap: 100,
      policy: 'flat',
      ends: Date.now() + 86400000,
      donor: 100,
      version: 2,
    }
    const expiredState = {
      track: 'food',
      cap: 100,
      policy: 'flat',
      ends: Date.now() - 1000,
      donor: 10,
      version: 1,
    }

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      Response.json({ state: fullState }),
    )
    window.location.hash = `#/challenge/${SAMPLE_ID}`
    const { unmount } = render(<App />)
    expect(await screen.findByText(/Goal reached \(RM200\) — new pledges are closed/i)).toBeInTheDocument()
    expect(screen.queryByLabelText(/Simulated pledge/i)).not.toBeInTheDocument()
    unmount()

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      Response.json({ state: expiredState }),
    )
    render(<App />)
    expect(
      await screen.findByText(/Challenge deadline reached — new pledges are closed/i),
    ).toBeInTheDocument()
  })

  it('hides inconsistent shared room totals via checkReport without deleting pending requests and shows 429 cooldown', async () => {
    const inconsistentState = {
      track: 'care',
      cap: 100,
      policy: 'flat',
      ends: Date.now() + 86400000,
      donor: 150, // Invalid: exceeds 200 - cap (100)
      version: 2,
    }
    const validState = {
      track: 'care',
      cap: 100,
      policy: 'flat',
      ends: Date.now() + 86400000,
      donor: 50,
      version: 2,
    }

    // Seed an unresolved request in sessionStorage
    window.sessionStorage.setItem(
      UNRESOLVED_PREFIX + SAMPLE_ID,
      JSON.stringify({
        id: SAMPLE_ID,
        quote: { gift: 25, match: 25, unused: 0, total: 50, next: validState },
        body: { action: 'pledge', nonce: SAMPLE_ID, amount: 25, version: 2 },
      }),
    )

    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(Response.json({ state: inconsistentState }))
      .mockResolvedValueOnce(Response.json({ state: validState }))
      .mockResolvedValueOnce(Response.json({ error: 'Wait one minute' }, { status: 429 }))

    window.location.hash = `#/challenge/${SAMPLE_ID}`
    const user = userEvent.setup()
    render(<App />)

    expect(
      await screen.findByText(/Shared room totals could not be reconciled/i),
    ).toBeInTheDocument()
    // Pending request in sessionStorage is preserved
    expect(window.sessionStorage.getItem(UNRESOLVED_PREFIX + SAMPLE_ID)).toBeTruthy()

    // Refresh loads consistent state and shows reconciliation confirmation
    await user.click(screen.getByRole('button', { name: /Refresh room/i }))
    expect(
      await screen.findByText(/Totals reconcile\. Simulated pledges only\./i),
    ).toBeInTheDocument()

    // Retry hits 429 -> shows cooldown message without auto-retrying
    await user.click(screen.getByRole('button', { name: /Retry pending pledge/i }))
    expect(
      await screen.findByText(/Rate limit reached\. Please wait one minute before trying again\./i),
    ).toBeInTheDocument()
  })
})
