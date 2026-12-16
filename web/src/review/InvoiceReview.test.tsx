import {afterEach,it,expect} from 'vitest'
import {cleanup,render,screen} from '@testing-library/react'
import InvoiceReview from './InvoiceReview'
afterEach(cleanup)
const base={invoice:'CARE-70519',pet:'Luna',shelter:'North',category:'Care'}
it('explains formatting collisions even across shelters',()=>{
  render(<InvoiceReview candidate={{...base,invoice:'care / 70519',shelter:'South'}} history={[base]}/>)
  expect(screen.getByText(/Different providers/)).toBeTruthy()
})
it('explains one edit without deciding intent',()=>{
  render(<InvoiceReview candidate={{...base,invoice:'CARE-70518'}} history={[base]}/>)
  expect(screen.getByText(/separate visits/)).toBeTruthy()
})
it('does not verify a new reference',()=>{
  render(<InvoiceReview candidate={base} history={[]}/>)
  expect(screen.getByRole('status').textContent).toContain('does not verify')
})
