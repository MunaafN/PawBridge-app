import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/App'
import { SEED_CASES } from '@/data/seedCases'
import {
  createDefaultState,
  LEGACY_STORAGE_KEY,
  PREF_STORAGE_KEY,
  STORAGE_KEY,
} from '@/lib/storage'

async function openMoreMenuItem(user: ReturnType<typeof userEvent.setup>, name: RegExp) {
  await user.click(screen.getByRole('button', { name: /More/i }))
  await user.click(screen.getByRole('menuitem', { name }))
}

describe('PawBridge Phase 1-3 End-to-End Flows', () => {
  beforeEach(() => {
    window.localStorage.clear()
    window.location.hash = '#/planner'
  })

  afterEach(() => {
    cleanup()
  })

  it('renders default comparison (RM20 gift, RM20 pool) with simulation notice', async () => {
    const user = userEvent.setup()
    render(<App />)

    expect(
      screen.getByRole('heading', { name: /Plan your gift/i }),
    ).toBeInTheDocument()
    expect(screen.getAllByText(/Simulation • no money moves/i).length).toBeGreaterThan(0)

    await user.click(screen.getByRole('button', { name: /Compare Plans/i }))

    // Optimized plan button shows Luna + Pepper = RM40 total, RM20 donor, RM20 match, RM0 unused
    const compareRegion = within(screen.getByRole('region', { name: /Compare allocation plans/i }))
    const optBtn = compareRegion.getByRole('button', { name: /PawBridge Optimized/i })
    expect(within(optBtn).getByText('RM40')).toBeInTheDocument()
    expect(within(optBtn).getByText(/Luna/i)).toBeInTheDocument()
    expect(within(optBtn).getByText(/Pepper/i)).toBeInTheDocument()

    // Earliest plan button shows Milo = RM35 total, RM18 donor, RM17 match, RM2 unused
    const earBtn = compareRegion.getByRole('button', { name: /Earliest Deadline/i })
    expect(within(earBtn).getAllByText('RM35').length).toBeGreaterThanOrEqual(1)
    expect(within(earBtn).getByText('RM18')).toBeInTheDocument()
    expect(within(earBtn).getByText('RM17')).toBeInTheDocument()
  })

  it('handles zero pool and odd totals accurately', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /Compare Plans/i }))

    const poolInput = screen.getByLabelText(/Simulated sponsor balance/i)
    fireEvent.change(poolInput, { target: { value: '0' } })

    const compareRegion = within(screen.getByRole('region', { name: /Compare allocation plans/i }))
    const optBtn = compareRegion.getByRole('button', { name: /PawBridge Optimized/i })
    expect(within(optBtn).getAllByText('RM0')).toHaveLength(2)

    // Require Milo (RM35) with RM20 gift & RM20 pool -> odd total RM35 -> donor RM18, match RM17
    fireEvent.change(poolInput, { target: { value: '20' } })
    await user.click(screen.getByRole('button', { name: /Choose a specific pet/i }))
    const requireButtons = screen.getAllByRole('button', { name: /^Require$/i })
    await user.click(requireButtons[0])

    const optMilo = compareRegion.getByRole('button', { name: /PawBridge Optimized/i })
    expect(within(optMilo).getAllByText('RM35').length).toBeGreaterThanOrEqual(1)
    expect(within(optMilo).getByText('RM18')).toBeInTheDocument()
    expect(within(optMilo).getByText('RM17')).toBeInTheDocument()
  })

  it('validates invalid inputs and disables confirm on no-fit', () => {
    render(<App />)

    const giftInput = screen.getByLabelText(/Your gift limit/i)
    fireEvent.change(giftInput, { target: { value: '0' } })
    expect(screen.getByText(/Gift ceiling must be between RM1 and RM1000/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Review simulated gift/i })).not.toBeInTheDocument()

    // No-fit: gift RM5, pool RM0
    fireEvent.change(giftInput, { target: { value: '5' } })
    const poolInput = screen.getByLabelText(/Simulated sponsor balance/i)
    fireEvent.change(poolInput, { target: { value: '0' } })

    expect(screen.getByText(/No eligible bill fits within RM5/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Review simulated gift/i })).not.toBeInTheDocument()
  })

  it('completes two-step confirmation, locks pool, persists receipt, and resets cleanly', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Select Earliest Deadline (Milo RM35, donor RM18, match RM17)
    await user.click(screen.getByRole('button', { name: /Earliest Deadline/i }))
    await user.click(screen.getByRole('button', { name: /Review simulated gift/i }))

    const confirmBtn = screen.getByRole('button', { name: /Confirm simulation/i })
    await user.click(confirmBtn)

    // Redirected to Receipts + Simulation complete modal
    expect(screen.getByText(/Simulation complete/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^View receipt$/i }))
    expect(screen.getByText(/Receipt SIM-0001-/i)).toBeInTheDocument()
    expect(screen.getByText(/Milo — Post-tick fever/i)).toBeInTheDocument()

    // Check Sponsor Dashboard shows Starting RM20, Used RM17, Remaining RM3, Locked
    await openMoreMenuItem(user, /Sponsor Dashboard/i)
    expect(await screen.findByText(/Pool locked until reset/i, {}, { timeout: 4000 })).toBeInTheDocument()
    expect(screen.getByText('RM17')).toBeInTheDocument()
    expect(screen.getByText('RM3')).toBeInTheDocument()

    // Pool input in Planner is disabled
    await user.click(screen.getByRole('button', { name: /^Plan a Gift$/i }))
    expect(screen.getByLabelText(/Simulated sponsor balance/i)).toBeDisabled()

    // Reset demo restores initial state
    await user.click(screen.getByRole('button', { name: /Reset Demo/i }))
    expect(screen.getByLabelText(/Simulated sponsor balance/i)).not.toBeDisabled()
    expect(screen.getByLabelText(/Simulated sponsor balance/i)).toHaveValue(20)
  })

  it('handles shelter sandbox submission, duplicate guard, pending exclusion, and approval', async () => {
    const user = userEvent.setup()
    render(<App />)

    await openMoreMenuItem(user, /Shelter Dashboard/i)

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
    await user.click(screen.getByRole('button', { name: /^Plan a Gift$/i }))
    await user.click(screen.getByRole('button', { name: /Choose a specific pet/i }))
    expect(screen.queryByText(/Kopi/i)).not.toBeInTheDocument()

    // Approve Kopi in Shelter Dashboard
    await openMoreMenuItem(user, /Shelter Dashboard/i)
    const approveButtons = screen.getAllByRole('button', { name: /Approve for matching/i })
    await user.click(approveButtons[0])

    // Now Kopi appears in Planner
    await user.click(screen.getByRole('button', { name: /^Plan a Gift$/i }))
    await user.click(screen.getByRole('button', { name: /Choose a specific pet/i }))
    expect(screen.getByText(/Kopi • RM15/i)).toBeInTheDocument()
  })

  it('recovers gracefully from corrupt localStorage', () => {
    window.localStorage.setItem(STORAGE_KEY, '{corrupt-json!!')
    render(<App />)

    expect(
      screen.getByText(/Corrupt or inconsistent local browser storage was detected/i),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /Plan your gift/i }),
    ).toBeInTheDocument()
  })

  it('persists transaction history across reload and prevents negative inputs', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)

    // Negative input is rejected
    const giftInput = screen.getByLabelText(/Your gift limit/i)
    fireEvent.change(giftInput, { target: { value: '-10' } })
    expect(screen.getByText(/whole ringgit integer/i)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Review simulated gift/i })).not.toBeInTheDocument()

    // Valid gift RM20 -> confirm PawBridge Optimized (Luna + Pepper RM40)
    fireEvent.change(giftInput, { target: { value: '20' } })
    await user.click(screen.getByRole('button', { name: /Review simulated gift/i }))
    await user.click(screen.getByRole('button', { name: /Confirm simulation/i }))
    await user.click(screen.getByRole('button', { name: /^View receipt$/i }))
    expect(screen.getByText(/Receipt SIM-0001-/i)).toBeInTheDocument()

    // Simulate page reload by unmounting and remounting
    unmount()
    window.location.hash = '#/receipts'
    render(<App />)

    expect(screen.getByText(/Receipt SIM-0001-/i)).toBeInTheDocument()
    expect(screen.getByText(/Luna — FVRCP booster/i)).toBeInTheDocument()
  })

  it('excludes overdue/flagged cases and handles empty eligible dataset cleanly', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Mark all 3 open cases overdue in Shelter Dashboard
    await openMoreMenuItem(user, /Shelter Dashboard/i)
    for (let i = 0; i < 3; i++) {
      const overdueButtons = screen.getAllByRole('button', { name: /Mark overdue/i })
      await user.click(overdueButtons[0])
    }

    await user.click(screen.getByRole('button', { name: /^Plan a Gift$/i }))
    expect(
      screen.getByText(/No eligible open bills are available right now/i),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Review simulated gift/i })).not.toBeInTheDocument()
  })

  it('rejects valid JSON with malformed receipt items or inconsistent balances', () => {
    const base = createDefaultState()
    const badState = {
      ...base,
      revision: 1,
      hasConfirmedOnce: true,
      poolInput: '3',
      receipts: [
        {
          receiptId: 'SIM-0001',
          createdAt: 'Dec 16, 2026',
          strategy: 'earliest',
          strategyLabel: 'Earliest Deadline',
          giftCeiling: 20,
          poolBefore: 20,
          poolAfter: 3,
          totalFunded: 35,
          donorShare: 18,
          sponsorMatch: 99, // Inconsistent: 18 + 99 !== 35
          unusedGift: 2,
          items: [SEED_CASES[0]],
        },
      ],
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(badState))
    render(<App />)

    expect(
      screen.getByText(/Corrupt or inconsistent local browser storage was detected/i),
    ).toBeInTheDocument()
  })

  it('rejects null receipt items and duplicate receipt IDs in storage', () => {
    const base = createDefaultState()
    const dupState = {
      ...base,
      revision: 1,
      hasConfirmedOnce: true,
      poolInput: '0',
      receipts: [
        {
          receiptId: 'SIM-0001',
          createdAt: 'Dec 16, 2026',
          strategy: 'optimized',
          strategyLabel: 'PawBridge Optimized',
          giftCeiling: 20,
          poolBefore: 20,
          poolAfter: 0,
          totalFunded: 40,
          donorShare: 20,
          sponsorMatch: 20,
          unusedGift: 0,
          items: [null],
        },
      ],
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(dupState))
    render(<App />)

    expect(
      screen.getByText(/Corrupt or inconsistent local browser storage was detected/i),
    ).toBeInTheDocument()
  })

  it('syncs cross-tab storage updates and invalidates stale open reviews', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Open review dialog in Tab 1
    await user.click(screen.getByRole('button', { name: /Review simulated gift/i }))
    expect(screen.getByText(/Review & confirm simulated allocation/i)).toBeInTheDocument()

    // Simulate Tab 2 committing a transaction and firing a storage event
    const tab2State = {
      ...createDefaultState(),
      revision: 1,
      hasConfirmedOnce: true,
      poolInput: '3',
      cases: SEED_CASES.map((c, idx) => (idx === 0 ? { ...c, status: 'funded' } : c)),
      receipts: [
        {
          receiptId: 'SIM-0001',
          createdAt: 'Dec 16, 2026',
          strategy: 'earliest',
          strategyLabel: 'Earliest Deadline',
          giftCeiling: 20,
          poolBefore: 20,
          poolAfter: 3,
          totalFunded: 35,
          donorShare: 18,
          sponsorMatch: 17,
          unusedGift: 2,
          items: [SEED_CASES[0]],
        },
      ],
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tab2State))
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: STORAGE_KEY,
          newValue: JSON.stringify(tab2State),
        }),
      )
    })

    expect(
      screen.getByText(
        /Your funding plan has changed because another tab updated the simulation\. Please review the latest allocation before confirming\./i,
      ),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Confirm simulation/i })).toBeDisabled()
  })

  it('prevents two-tab overwrite when Tab 1 and Tab 2 both open dialogs and confirm sequentially', async () => {
    const user = userEvent.setup()
    const tab1 = render(<App />)
    const tab2 = render(<App />)

    const t1 = within(tab1.container)
    const t2 = within(tab2.container)

    // Tab 1 selects PawBridge Optimized; Tab 2 selects Earliest Deadline
    await user.click(t1.getByRole('button', { name: /PawBridge Optimized/i }))
    await user.click(t2.getByRole('button', { name: /Earliest Deadline/i }))

    // Both tabs open their confirmation dialogs simultaneously
    await user.click(t1.getByRole('button', { name: /Review simulated gift/i }))
    fireEvent.click(t2.getByText(/Review simulated gift/i))

    // Tab 1 confirms first -> Luna & Pepper funded
    const confirmButtons = Array.from(document.querySelectorAll('button')).filter((btn) =>
      btn.textContent?.includes('Confirm simulation'),
    )
    expect(confirmButtons).toHaveLength(2)
    fireEvent.click(confirmButtons[0])
    await screen.findByText(/Receipt SIM-0001-/i)

    // Tab 2 attempts to confirm -> rejected cleanly without overwriting Tab 1's receipt
    fireEvent.click(confirmButtons[1])

    expect(
      await screen.findByText(
        /Your funding plan has changed because another tab updated the simulation\. Please review the latest allocation before confirming\./i,
      ),
    ).toBeInTheDocument()

    // Refresh Tab 1 and verify Luna & Pepper receipt is still preserved
    tab1.unmount()
    tab2.unmount()
    window.location.hash = '#/receipts'
    render(<App />)
    expect(screen.getByText(/Receipt SIM-0001-/i)).toBeInTheDocument()
    expect(screen.getByText(/Luna — FVRCP booster/i)).toBeInTheDocument()
    expect(screen.getByText(/Pepper — Deworming/i)).toBeInTheDocument()
  })

  it('renders Methodology section with v2 sponsor sensitivity metrics and project links', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Verify footer links
    expect(screen.getByRole('link', { name: /Kaggle Notebook/i })).toHaveAttribute(
      'href',
      'https://www.kaggle.com/code/munaafnadeem/pawbridge-intelligent-rescue-fund-allocation',
    )
    expect(screen.getByRole('link', { name: /GitHub/i })).toHaveAttribute(
      'href',
      'https://github.com/MunaafN/PawBridge-app',
    )
    expect(screen.getByRole('link', { name: /Competition Overview/i })).toHaveAttribute(
      'href',
      'https://www.kaggle.com/competitions/petfinder-ai-fur-good/overview',
    )

    await user.click(screen.getByRole('button', { name: /How It Works/i }))
    // All 10 research accordions start collapsed
    const acc01 = await screen.findByRole('button', { name: /01\. How PawBridge chooses care bills/i }, { timeout: 4000 })
    expect(acc01).toHaveAttribute('aria-expanded', 'false')

    // Expand all opens every accordion including benchmarks, Fair Funding, and recommendations
    await user.click(screen.getByRole('button', { name: /Expand all/i }))
    expect(acc01).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(/How sponsor support changes the results/i)).toBeInTheDocument()
    expect(screen.getAllByText('2.743').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('2.216').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('RM67.214')).toBeInTheDocument()
    expect(screen.getByText('RM71.062')).toBeInTheDocument()
    expect(screen.getByText(/Fair Funding & five consecutive donor simulation/i)).toBeInTheDocument()
    expect(screen.getAllByText('6.278').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText(/Personalized Campaign Recommendations/i)).toBeInTheDocument()
    expect(screen.getAllByText('0.5615').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('0.6575').length).toBeGreaterThanOrEqual(1)

    // Collapse all collapses them again
    await user.click(screen.getByRole('button', { name: /Collapse all/i }))
    expect(acc01).toHaveAttribute('aria-expanded', 'false')

    // Clicking an overview card opens its accordion
    await user.click(screen.getByRole('button', { name: /1\. How funds are allocated/i }))
    expect(acc01).toHaveAttribute('aria-expanded', 'true')
  })

  it('supports Fair Funding selection, updates eligibleSkips on unrestricted commit, and clears on reset', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)

    // Select Fair Funding and confirm (funds Luna & Pepper; Milo RM35 <= RM40 budget gets 1 eligible skip)
    await user.click(screen.getByRole('button', { name: /Fair Funding/i }))
    await user.click(screen.getByRole('button', { name: /Review simulated gift/i }))
    await user.click(screen.getByRole('button', { name: /Confirm simulation/i }))

    await user.click(screen.getByRole('button', { name: /^View receipt$/i }))
    expect(screen.getByText(/Receipt SIM-0001-/i)).toBeInTheDocument()
    expect(screen.getByText(/Strategy: Fair Funding/i)).toBeInTheDocument()

    // Navigate back to Planner -> Choose a specific pet shows Milo with 1 eligible skip
    await user.click(screen.getByRole('button', { name: /^Plan a Gift$/i }))
    await user.click(screen.getByRole('button', { name: /Choose a specific pet/i }))
    expect(screen.getByText(/1 eligible skip/i)).toBeInTheDocument()

    // Survives reload
    unmount()
    window.location.hash = '#/planner'
    render(<App />)
    await user.click(screen.getByRole('button', { name: /Choose a specific pet/i }))
    expect(screen.getByText(/1 eligible skip/i)).toBeInTheDocument()

    // Reset clears skip count
    await user.click(screen.getByRole('button', { name: /Reset Demo/i }))
    expect(screen.queryByText(/eligible skip/i)).not.toBeInTheDocument()
  })

  it('does not increment eligibleSkips on restricted gifts', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Require Luna's bill only -> Milo & Pepper must NOT gain eligibleSkips
    await user.click(screen.getByRole('button', { name: /Choose a specific pet/i }))
    const requireButtons = screen.getAllByRole('button', { name: /^Require$/i })
    await user.click(requireButtons[1])
    await user.click(screen.getByRole('button', { name: /Review simulated gift/i }))
    await user.click(screen.getByRole('button', { name: /Confirm simulation/i }))

    await user.click(screen.getByRole('button', { name: /^Return to planner$/i }))
    await user.click(screen.getByRole('button', { name: /Choose a specific pet/i }))
    expect(screen.queryByText(/eligible skip/i)).not.toBeInTheDocument()
  })

  it('migrates legacy localStorage without eligibleSkips and rejects invalid skip counts', () => {
    const legacyCases = SEED_CASES.map(({ eligibleSkips: _omit, ...rest }) => rest)
    const legacyState = {
      version: 2,
      revision: 1,
      cases: legacyCases,
      giftInput: '20',
      startingPool: 20,
      poolInput: '20',
      hasConfirmedOnce: false,
      receipts: [],
      selectedStrategy: 'optimized',
      requiredCaseId: null,
    }
    window.localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(legacyState))
    const { unmount } = render(<App />)
    expect(
      screen.queryByText(/Corrupt or inconsistent local browser storage was detected/i),
    ).not.toBeInTheDocument()
    unmount()
    window.localStorage.clear()

    // Invalid skip count (4 > 3) triggers recovery
    const invalidSkipState = {
      ...createDefaultState(),
      cases: SEED_CASES.map((c, i) => (i === 0 ? { ...c, eligibleSkips: 4 } : c)),
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(invalidSkipState))
    render(<App />)
    expect(
      screen.getByText(/Corrupt or inconsistent local browser storage was detected/i),
    ).toBeInTheDocument()
  })

  it('supports Find a pet that fits your gift panel, preferences, opt-in history, view stability, and clearing', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Collapsed by default
    const toggleBtn = screen.getByRole('button', { name: /Find a pet that fits your gift/i })
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false')

    // Open panel -> By deadline fallback (Luna & Pepper RM20 fit within RM40)
    await user.click(toggleBtn)
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('By deadline')).toBeInTheDocument()

    // Select Cat preference -> Luna appears with Species preference reason, views stay stable on preference change
    await user.selectOptions(screen.getByLabelText(/Animal preference/i), 'cat')
    expect(screen.getByText('Personalized order')).toBeInTheDocument()
    expect(screen.getByText('Species preference')).toBeInTheDocument()

    // Opt in to recent choices, then Review this bill on Luna and Confirm
    await user.click(screen.getByRole('switch', { name: /Use recent choices/i }))
    const reviewButtons = screen.getAllByRole('button', { name: /Review this bill/i })
    await user.click(reviewButtons[0])
    await user.click(screen.getByRole('button', { name: /Confirm simulation/i }))
    await user.click(screen.getByRole('button', { name: /^View receipt$/i }))

    // Preference history recorded 1 direct selection in PREF_STORAGE_KEY without names or amounts
    const rawPrefs = window.localStorage.getItem(PREF_STORAGE_KEY)
    expect(rawPrefs).toBeTruthy()
    expect(rawPrefs).not.toContain('Luna')
    expect(rawPrefs).not.toContain('SIM-INV')
    const parsedPrefs = JSON.parse(rawPrefs as string)
    expect(parsedPrefs.history).toEqual([{ species: 'cat', category: 'preventive' }])

    // Return to Planner (restriction was cleared automatically on confirmation) and clear preferences and history
    await user.click(screen.getByRole('button', { name: /^Plan a Gift$/i }))
    await user.click(screen.getByRole('button', { name: /Clear preferences and history/i }))
    const clearedPrefs = JSON.parse(window.localStorage.getItem(PREF_STORAGE_KEY) as string)
    expect(clearedPrefs.history).toEqual([])
    expect(clearedPrefs.optInHistory).toBe(false)
  })

  it('migrates legacy v2 storage to v3, ignores v2 storage events, and isolates reset', () => {
    const legacyV2 = {
      ...createDefaultState(),
      version: 2,
      revision: 3,
      poolInput: '20',
    }
    window.localStorage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(legacyV2))

    render(<App />)
    expect(
      screen.getByText(/Migrated existing simulation data from an older browser build/i),
    ).toBeInTheDocument()

    // Migrated into v3 without deleting v2
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeTruthy()
    expect(window.localStorage.getItem(LEGACY_STORAGE_KEY)).toBeTruthy()

    // Firing a storage event on the legacy v2 key must be ignored
    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: LEGACY_STORAGE_KEY,
          newValue: JSON.stringify({ ...legacyV2, giftInput: '999' }),
        }),
      )
    })
    expect(screen.getByLabelText(/Your gift limit/i)).toHaveValue(20)
  })

  it('navigates from Sponsor Explore monthly costs to Methodology #funding-costs and isolates planner state', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Confirm a planner gift first (Earliest Deadline -> Milo RM35, donor RM18, match RM17, pool remaining RM3)
    await user.click(screen.getByRole('button', { name: /Earliest Deadline/i }))
    await user.click(screen.getByRole('button', { name: /Review simulated gift/i }))
    await user.click(screen.getByRole('button', { name: /Confirm simulation/i }))
    await user.click(screen.getByRole('button', { name: /^View receipt$/i }))

    const beforeStorage = window.localStorage.getItem(STORAGE_KEY)

    // Navigate to Sponsor Dashboard and click Explore monthly costs
    await openMoreMenuItem(user, /Sponsor Dashboard/i)
    await user.click(await screen.findByRole('button', { name: /Explore monthly costs/i }, { timeout: 4000 }))

    // Lands on Methodology with CostExplorer visible inside #funding-costs
    expect(await screen.findByRole('heading', { name: /What could 1,000 visitors fund\?/i }, { timeout: 4000 })).toBeInTheDocument()
    const section = document.getElementById('funding-costs')
    expect(section).toBeTruthy()
    expect(section).toHaveTextContent('RM438.00')

    // Experiment with CostExplorer scenarios & invalid donors (1001)
    await user.click(screen.getByRole('button', { name: /Remove sponsor/i }))
    expect(section).toHaveTextContent('RM238.00')
    await user.click(screen.getByRole('button', { name: /Low uptake/i }))
    expect(section).toHaveTextContent('RM45.50')

    const donorsInput = screen.getByLabelText(/Donors per 1,000 active users/i)
    await user.clear(donorsInput)
    await user.type(donorsInput, '1001')
    expect(section).toHaveTextContent('Check the highlighted fields')

    // Confirm planner receipts and sponsor balance in localStorage are completely untouched
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(beforeStorage)
    await openMoreMenuItem(user, /Sponsor Dashboard/i)
    expect(screen.getByText('RM17')).toBeInTheDocument()
    expect(screen.getByText('RM3')).toBeInTheDocument()
  })

  it('scrolls to and focuses #funding-costs on direct #/how-it-works#funding-costs load', async () => {
    const scrollIntoViewMock = vi.fn()
    const origScrollIntoView = HTMLElement.prototype.scrollIntoView
    HTMLElement.prototype.scrollIntoView = scrollIntoViewMock

    try {
      window.location.hash = '#/how-it-works#funding-costs'
      render(<App />)

      await waitFor(() => expect(document.getElementById('funding-costs')).toBeTruthy(), { timeout: 4000 })
      const section = document.getElementById('funding-costs')
      expect(section).toBeTruthy()
      await waitFor(() => {
        expect(scrollIntoViewMock).toHaveBeenCalled()
        expect(document.activeElement).toBe(section)
      })
    } finally {
      HTMLElement.prototype.scrollIntoView = origScrollIntoView
    }
  })

  it('rejects empty-normalizing invoices, enforces human review acknowledgment, and runs independent Try invoice comparison', async () => {
    const user = userEvent.setup()
    render(<App />)

    const beforeStorage = window.localStorage.getItem(STORAGE_KEY)

    // Independent Try invoice comparison leaves localStorage untouched
    await openMoreMenuItem(user, /Shelter Dashboard/i)
    expect(screen.getByText(/separate visits/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Formatted match/i }))
    expect(screen.getByText(/Different providers/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /No match/i }))
    expect(screen.getByText(/No similar reference found/i)).toBeInTheDocument()
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(beforeStorage)

    // Reject invoice reference that normalizes to empty ('---')
    await user.type(screen.getByLabelText(/Fictional animal name/i), 'Nori')
    await user.type(screen.getByLabelText(/Fictional shelter name/i), 'Selangor Care')
    await user.type(screen.getByLabelText(/Unique mock invoice ID/i), '---')
    await user.type(screen.getByLabelText(/Remaining RM/i), '25')
    await user.type(screen.getByLabelText(/Days until due/i), '2')
    await user.click(screen.getByRole('button', { name: /Add pending case/i }))
    expect(screen.getByText(/references that normalize to empty are rejected/i)).toBeInTheDocument()

    // Submit formatted collision against Milo (SIM-INV-2026-0101)
    const invInput = screen.getByLabelText(/Unique mock invoice ID/i)
    await user.clear(invInput)
    await user.type(invInput, 'sim.inv / 2026 0101')
    await user.click(screen.getByRole('button', { name: /Add pending case/i }))

    // Approve triggers Human Review panel with explicit acknowledgment required
    const approveButtons = screen.getAllByRole('button', { name: /Approve for matching/i })
    await user.click(approveButtons[0])
    expect(screen.getByText(/Compare similar local invoice reference before approving Nori/i)).toBeInTheDocument()
    const confirmApproval = screen.getByRole('button', { name: /Confirm approval/i })
    expect(confirmApproval).toBeDisabled()

    await user.click(screen.getByRole('checkbox'))
    expect(confirmApproval).not.toBeDisabled()
    await user.click(confirmApproval)

    // Nori is now approved and visible in Planner
    await user.click(screen.getByRole('button', { name: /^Plan a Gift$/i }))
    await user.click(screen.getByRole('button', { name: /Choose a specific pet/i }))
    expect(screen.getByText(/Nori • RM25/i)).toBeInTheDocument()

    // Methodology displays TRUST.md table and Step 18 Robustness Dashboard when expanded
    await user.click(screen.getByRole('button', { name: /How It Works/i }))
    await user.click(await screen.findByRole('button', { name: /Expand all/i }, { timeout: 4000 }))
    expect(screen.getByRole('heading', { name: /Invoice Screening and Trust \(Synthetic Evaluation\)/i })).toBeInTheDocument()
    for (const values of [
      ['50', 'Exact', '7', '0', '43', '100%', '14%'],
      ['50', 'Normalized', '21', '5', '29', '80.8%', '42%'],
      ['50', 'Assisted', '43', '13', '7', '76.8%', '86%'],
      ['ML with optional history', '0.4790', '0.7185', '0.6575'],
      ['PawBridge Optimized', '6.196', '1.287', '0.287'],
    ]) {
      expect(Array.from(document.querySelectorAll('tbody tr'), row =>
        Array.from(row.querySelectorAll('td'), cell => cell.textContent)
      )).toContainEqual(values)
    }
    expect(screen.queryByText(/Wait—note|if any test checks/)).toBeNull()
    expect(screen.getByText('76.8%')).toBeInTheDocument()
    expect(screen.getByText('86%')).toBeInTheDocument()
    expect(screen.getByText(/Model Robustness, Historical Calibration/i)).toBeInTheDocument()
    expect(screen.getByText(/14,993 profiles/i)).toBeInTheDocument()
    expect(screen.getByText(/128,000 total subset evaluations/i)).toBeInTheDocument()
  })

  it('navigates from RecommendationPanel "Which bills are easy to miss?" to Methodology #urgent-experiment', async () => {
    const scrollIntoViewMock = vi.fn()
    const origScrollIntoView = HTMLElement.prototype.scrollIntoView
    HTMLElement.prototype.scrollIntoView = scrollIntoViewMock

    try {
      const user = userEvent.setup()
      render(<App />)

      await user.click(screen.getByRole('button', { name: /Find a pet that fits your gift/i }))
      await user.click(screen.getByRole('button', { name: /Which bills are easy to miss\?/i }))

      await waitFor(() => expect(document.getElementById('urgent-experiment')).toBeTruthy(), { timeout: 4000 })
      const section = document.getElementById('urgent-experiment')
      expect(section).toBeTruthy()
      await waitFor(() => {
        expect(scrollIntoViewMock).toHaveBeenCalled()
        expect(document.activeElement).toBe(section)
      })
    } finally {
      HTMLElement.prototype.scrollIntoView = origScrollIntoView
    }
  })
})
