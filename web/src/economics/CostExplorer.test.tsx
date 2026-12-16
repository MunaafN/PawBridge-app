import { afterEach, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import CostExplorer from './CostExplorer'
afterEach(cleanup)
it('accounts for sponsorship separately and restores the example',()=>{
  render(<CostExplorer />)
  const result=()=>screen.getByRole('status').textContent
  expect(result()).toContain('RM438.00')
  fireEvent.click(screen.getByText('Remove sponsor'))
  expect(result()).toContain('RM238.00')
  fireEvent.click(screen.getByText('Low uptake'))
  expect(result()).toContain('Funding shortfall')
  expect(result()).toContain('RM45.50')
  fireEvent.click(screen.getByText('Reset example'))
  expect(result()).toContain('RM438.00')
})
it('hides stale results on invalid input',()=>{
  render(<CostExplorer />)
  const input=screen.getByLabelText(/Donors per 1,000/)
  for(const value of ['','-1','2.5','1001']){
    fireEvent.change(input,{target:{value}})
    expect(screen.getByRole('status').textContent).toContain('Check the highlighted fields')
  }
  fireEvent.change(input,{target:{value:'0'}})
  expect(screen.getByRole('status').textContent).toContain('RM140.00')
})
