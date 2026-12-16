import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { UrgentSlotExperiment } from '@/components/UrgentSlotExperiment'

describe('STEP18.md UrgentSlotExperiment ("Which bills are easy to miss?")', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  afterEach(() => {
    cleanup()
  })

  it('renders default example (Original: Pip/Coco/Ash, Optional: Pip/Coco/Fern) and handles RM10, RM5 no-fit, pending Fern, zero sponsor, invalid input, and reset', async () => {
    const user = userEvent.setup()
    render(<UrgentSlotExperiment />)

    const origHeading = screen.getByRole('heading', { name: /Original Ranker/i })
    const optHeading = screen.getByRole('heading', { name: /Optional Urgent-Slot/i })
    const origBox = origHeading.closest('div')!.parentElement!
    const optBox = optHeading.closest('div')!.parentElement!

    expect(within(origBox).getByText(/Pip \(dog\)/i)).toBeInTheDocument()
    expect(within(origBox).getByText(/Coco \(dog\)/i)).toBeInTheDocument()
    expect(within(origBox).getByText(/Ash \(dog\)/i)).toBeInTheDocument()
    expect(within(origBox).queryByText(/Fern \(cat\)/i)).not.toBeInTheDocument()

    expect(within(optBox).getByText(/Pip \(dog\)/i)).toBeInTheDocument()
    expect(within(optBox).getByText(/Coco \(dog\)/i)).toBeInTheDocument()
    expect(within(optBox).getByText(/Fern \(cat\)/i)).toBeInTheDocument()
    expect(screen.getByText(/Urgent bill surfaced/i)).toBeInTheDocument()

    // RM10 with RM25 pool -> only Pip (RM20 <= 20) fits
    const giftInput = screen.getByLabelText(/Donation budget/i)
    fireEvent.change(giftInput, { target: { value: '10' } })
    expect(within(origBox).getByText(/Pip \(dog\)/i)).toBeInTheDocument()
    expect(within(origBox).queryByText(/Coco \(dog\)/i)).not.toBeInTheDocument()

    // RM5 with RM25 pool -> max RM10 -> no bill fits
    fireEvent.change(giftInput, { target: { value: '5' } })
    expect(screen.getAllByText(/No affordable open bills\./i)).toHaveLength(2)

    // Reset restores defaults
    await user.click(screen.getByRole('button', { name: /Reset example/i }))
    expect(within(optBox).getByText(/Fern \(cat\)/i)).toBeInTheDocument()

    // Pending Fern must never appear
    await user.click(screen.getByRole('switch', { name: /Toggle Fern open status/i }))
    expect(within(optBox).queryByText(/Fern \(cat\)/i)).not.toBeInTheDocument()

    // Zero sponsor availability reduces max affordable bill from RM50 to RM25 (Pip RM20 & Coco RM25 fit; Ash RM30 & Fern RM40 drop out)
    await user.click(screen.getByRole('button', { name: /Reset example/i }))
    const poolInput = screen.getByLabelText(/Sponsor availability/i)
    fireEvent.change(poolInput, { target: { value: '0' } })
    expect(within(origBox).getByText(/Pip \(dog\)/i)).toBeInTheDocument()
    expect(within(origBox).getByText(/Coco \(dog\)/i)).toBeInTheDocument()
    expect(within(origBox).queryByText(/Ash \(dog\)/i)).not.toBeInTheDocument()
    expect(within(optBox).queryByText(/Fern \(cat\)/i)).not.toBeInTheDocument()

    // Switching species preference to Cat surfaces Fern in Original Ranker too
    await user.click(screen.getByRole('button', { name: /Reset example/i }))
    await user.selectOptions(screen.getByLabelText(/Preferred animal species/i), 'cat')
    expect(within(origBox).getByText(/Fern \(cat\)/i)).toBeInTheDocument()

    // Invalid input (0 gift) shows validation error
    fireEvent.change(giftInput, { target: { value: '0' } })
    expect(screen.getByRole('alert')).toHaveTextContent(/Enter whole integers/i)

    // Zero side effects on localStorage
    expect(window.localStorage.length).toBe(0)
  })
})
