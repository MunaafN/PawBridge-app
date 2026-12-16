import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import App from '@/App'
import { STORAGE_KEY } from '@/lib/storage'

describe('PawBridge Phase 1-3 End-to-End Flows', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.location.hash = '#/planner'
  })

  afterEach(() => {
    cleanup()
  })

  it('renders default comparison (RM20 gift, RM20 pool) with simulation notice', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { name: /What can RM20 finish today\?/i }),
    ).toBeInTheDocument()
    expect(screen.getAllByText(/Simulation • no money moves/i).length).toBeGreaterThan(0)

    // Optimized plan button shows Luna + Pepper = RM40 total, RM20 donor, RM20 match, RM0 unused
    const optBtn = screen.getByRole('button', { name: /PawBridge Optimized/i })
    expect(within(optBtn).getByText('RM40')).toBeInTheDocument()
    expect(within(optBtn).getByText(/Luna/i)).toBeInTheDocument()
    expect(within(optBtn).getByText(/Pepper/i)).toBeInTheDocument()

    // Earliest plan button shows Milo = RM35 total, RM18 donor, RM17 match, RM2 unused
    const earBtn = screen.getByRole('button', { name: /Earliest Deadline/i })
    expect(within(earBtn).getAllByText('RM35').length).toBeGreaterThanOrEqual(1)
    expect(within(earBtn).getByText('RM18')).toBeInTheDocument()
    expect(within(earBtn).getByText('RM17')).toBeInTheDocument()
  })

  it('handles zero pool and odd totals accurately', async () => {
    const user = userEvent.setup()
    render(<App />)

    const poolInput = screen.getByLabelText(/Demo sponsor balance/i)
    await user.clear(poolInput)
    await user.type(poolInput, '0')

    const optBtn = screen.getByRole('button', { name: /PawBridge Optimized/i })
    expect(within(optBtn).getAllByText('RM0')).toHaveLength(2)

    // Require Milo (RM35) with RM20 gift & RM20 pool -> odd total RM35 -> donor RM18, match RM17
    await user.clear(poolInput)
    await user.type(poolInput, '20')
    const requireMilo = screen.getByRole('switch', { name: /Require Milo's bill only/i })
    await user.click(requireMilo)

    const optMilo = screen.getByRole('button', { name: /PawBridge Optimized/i })
    expect(within(optMilo).getAllByText('RM35').length).toBeGreaterThanOrEqual(1)
    expect(within(optMilo).getByText('RM18')).toBeInTheDocument()
    expect(within(optMilo).getByText('RM17')).toBeInTheDocument()
  })

  it('validates invalid inputs and disables confirm on no-fit', async () => {
    const user = userEvent.setup()
    render(<App />)

    const giftInput = screen.getByLabelText(/Your gift ceiling/i)
    await user.clear(giftInput)
    await user.type(giftInput, '0')
    expect(screen.getByText(/Gift ceiling must be between RM1 and RM1000/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Review simulated gift/i })).toBeDisabled()

    // No-fit: gift RM5, pool RM0
    await user.clear(giftInput)
    await user.type(giftInput, '5')
    const poolInput = screen.getByLabelText(/Demo sponsor balance/i)
    await user.clear(poolInput)
    await user.type(poolInput, '0')

    expect(screen.getByText(/No eligible bill fits within RM5/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Review simulated gift/i })).toBeDisabled()
  })

  it('completes two-step confirmation, locks pool, persists receipt, and resets cleanly', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Select Earliest Deadline (Milo RM35, donor RM18, match RM17)
    await user.click(screen.getByRole('button', { name: /Earliest Deadline/i }))
    await user.click(screen.getByRole('button', { name: /Review simulated gift/i }))

    const confirmBtn = screen.getByRole('button', { name: /Confirm simulation/i })
    await user.click(confirmBtn)

    // Redirected to Receipts
    expect(screen.getByText('Receipt SIM-0001')).toBeInTheDocument()
    expect(screen.getByText(/Milo — Post-tick fever/i)).toBeInTheDocument()

    // Check Sponsor Dashboard shows Starting RM20, Used RM17, Remaining RM3, Locked
    await user.click(screen.getByRole('button', { name: /^Sponsor$/i }))
    expect(screen.getByText(/Pool locked until reset/i)).toBeInTheDocument()
    expect(screen.getByText('RM17')).toBeInTheDocument()
    expect(screen.getByText('RM3')).toBeInTheDocument()

    // Pool input in Planner is disabled
    await user.click(screen.getByRole('button', { name: /^Planner$/i }))
    expect(screen.getByLabelText(/Demo sponsor balance/i)).toBeDisabled()

    // Reset demo restores initial state
    await user.click(screen.getByRole('button', { name: /Reset demo/i }))
    expect(screen.getByLabelText(/Demo sponsor balance/i)).not.toBeDisabled()
    expect(screen.getByLabelText(/Demo sponsor balance/i)).toHaveValue(20)
  })

  it('handles shelter sandbox submission, duplicate guard, pending exclusion, and approval', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /^Shelter/i }))

    // Duplicate invoice check
    await user.type(screen.getByLabelText(/Fictional animal name/i), 'Kopi')
    await user.type(screen.getByLabelText(/Fictional shelter name/i), 'Melaka Paws')
    await user.type(screen.getByLabelText(/Unique mock invoice ID/i), 'SIM-INV-2026-0101')
    await user.type(screen.getByLabelText(/Remaining RM/i), '15')
    await user.type(screen.getByLabelText(/Days until due/i), '1')
    await user.click(screen.getByRole('button', { name: /Add pending case/i }))
    expect(screen.getByText(/already exists/i)).toBeInTheDocument()

    // Unique invoice ID -> starts Pending
    const invInput = screen.getByLabelText(/Unique mock invoice ID/i)
    await user.clear(invInput)
    await user.type(invInput, 'SIM-INV-2026-0999')
    await user.click(screen.getByRole('button', { name: /Add pending case/i }))
    expect(screen.getByText(/Pending Demo Review/i)).toBeInTheDocument()

    // Pending case is excluded from Planner
    await user.click(screen.getByRole('button', { name: /^Planner$/i }))
    expect(screen.queryByText('Kopi')).not.toBeInTheDocument()

    // Approve Kopi in Shelter Dashboard
    await user.click(screen.getByRole('button', { name: /^Shelter/i }))
    const approveButtons = screen.getAllByRole('button', { name: /Approve for matching/i })
    await user.click(approveButtons[0])

    // Now Kopi appears in Planner
    await user.click(screen.getByRole('button', { name: /^Planner$/i }))
    expect(screen.getByRole('heading', { name: 'Kopi' })).toBeInTheDocument()
  })

  it('recovers gracefully from corrupt localStorage', () => {
    window.localStorage.setItem(STORAGE_KEY, '{corrupt-json!!')
    render(<App />)

    expect(
      screen.getByText(/Corrupt or outdated local browser storage was detected/i),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /What can RM20 finish today\?/i }),
    ).toBeInTheDocument()
  })

  it('persists transaction history across reload and prevents negative inputs', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)

    // Negative input is rejected
    const giftInput = screen.getByLabelText(/Your gift ceiling/i)
    await user.clear(giftInput)
    await user.type(giftInput, '-10')
    expect(screen.getByText(/whole ringgit integer/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Review simulated gift/i })).toBeDisabled()

    // Valid gift RM20 -> confirm PawBridge Optimized (Luna + Pepper RM40)
    await user.clear(giftInput)
    await user.type(giftInput, '20')
    await user.click(screen.getByRole('button', { name: /Review simulated gift/i }))
    await user.click(screen.getByRole('button', { name: /Confirm simulation/i }))
    expect(screen.getByText('Receipt SIM-0001')).toBeInTheDocument()

    // Simulate page reload by unmounting and remounting
    unmount()
    window.location.hash = '#/receipts'
    render(<App />)

    expect(screen.getByText('Receipt SIM-0001')).toBeInTheDocument()
    expect(screen.getByText(/Luna — FVRCP booster/i)).toBeInTheDocument()
  })

  it('excludes overdue/flagged cases and handles empty eligible dataset cleanly', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Mark all 3 open cases overdue in Shelter Dashboard
    await user.click(screen.getByRole('button', { name: /^Shelter/i }))
    for (let i = 0; i < 3; i++) {
      const overdueButtons = screen.getAllByRole('button', { name: /Mark overdue/i })
      await user.click(overdueButtons[0])
    }

    await user.click(screen.getByRole('button', { name: /^Planner$/i }))
    expect(
      screen.getByText(/No open bills currently eligible for matching/i),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Review simulated gift/i })).not.toBeInTheDocument()
  })
})
