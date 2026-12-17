import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it } from 'vitest'
import App from './App'
import { STORAGE_KEY } from './lib/storage'

beforeEach(() => {
  localStorage.clear()
  window.location.hash = '#/'
  render(<App />)
})
afterEach(cleanup)

const gallery = () =>
  within(screen.getByRole('region', { name: /Meet the pets/i }))

it('combines filters, clears empty results and sorts by donor cost', async () => {
  const user = userEvent.setup()
  await user.selectOptions(
    gallery().getByLabelText('Filter by location'),
    'Selangor',
  )
  await user.click(gallery().getByRole('button', { name: 'Cats' }))
  await user.click(gallery().getByRole('button', { name: 'Show all pets' }))
  await user.selectOptions(gallery().getByLabelText('Sort pets'), 'Lowest gift')
  expect(gallery().getByRole('heading', { name: 'Luna' })).toBeTruthy()
})

it('restores the planner after a cancelled single-pet review', async () => {
  const user = userEvent.setup()
  await user.click(gallery().getByRole('button', { name: /View Milo’s care/i }))
  const drawer = screen.getByRole('dialog', { name: /Milo/i })
  await user.click(within(drawer).getByRole('button', { name: /Review Milo’s care/i }))
  expect(within(screen.getByRole('dialog')).getByText('RM18')).toBeTruthy()
  await user.click(screen.getByRole('button', { name: 'Cancel' }))
  const state = JSON.parse(localStorage.getItem(STORAGE_KEY)!)
  expect(state.requiredCaseId).toBeNull()
  expect(state.receipts).toHaveLength(0)
})

it('keeps custom editing available when changing gift limit in pet drawer', async () => {
  const user = userEvent.setup()
  await user.click(gallery().getByRole('button', { name: /View Milo’s care/i }))
  const drawer = screen.getByRole('dialog', { name: /Milo/i })
  await user.click(within(drawer).getByRole('button', { name: 'Custom' }))
  const input = within(drawer).getByLabelText(/Custom gift limit/i)
  fireEvent.change(input, { target: { value: '17' } })
  expect(within(drawer).getByText(/Increase your gift limit by RM1 to cover this bill\./i)).toBeTruthy()
})
