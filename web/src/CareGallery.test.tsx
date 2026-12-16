import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it } from 'vitest'
import App from './App'
import { STORAGE_KEY } from './lib/storage'

beforeEach(() => {
  localStorage.clear()
  window.location.hash = '#/planner'
  render(<App />)
})
afterEach(cleanup)
const gallery = () =>
  within(screen.getByRole('region', { name: /Fund care for shelter pets/ }))

it('combines filters, clears empty results and sorts by donor cost', async () => {
  const user = userEvent.setup()
  await user.selectOptions(
    gallery().getByLabelText('Filter by location'),
    'Selangor',
  )
  await user.click(gallery().getByText('Cats'))
  await user.click(gallery().getByText('Show all pets'))
  await user.selectOptions(gallery().getByLabelText('Sort pets'), 'Lowest gift')
  expect(gallery().getByRole('heading', { name: 'Luna' })).toBeTruthy()
})

it('restores the planner after a cancelled single-pet review', async () => {
  const user = userEvent.setup()
  await user.click(gallery().getByText('Review Milo’s care'))
  expect(within(screen.getByRole('dialog')).getByText('RM18')).toBeTruthy()
  await user.click(screen.getByText('Cancel'))
  const state = JSON.parse(localStorage.getItem(STORAGE_KEY)!)
  expect(state.requiredCaseId).toBeNull()
  expect(state.receipts).toHaveLength(0)
})

it('keeps custom editing available when clearing a filtered gift', async () => {
  const user = userEvent.setup()
  await user.click(gallery().getByText('Fits my gift'))
  await user.click(gallery().getByText('Custom'))
  const input = gallery().getByLabelText('Gift limit (RM)')
  await user.clear(input)
  await user.type(input, '17')
  expect(gallery().getByText(/RM1 short/)).toBeTruthy()
  expect(
    (document.getElementById('gift-ceiling-input') as HTMLInputElement).value,
  ).toBe('17')
})
