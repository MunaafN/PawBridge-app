import { describe, expect, it } from 'vitest'
import { fairQuote, nextSkips, quote } from '@/lib/planner'

describe('STEP13.md isolated Fair Funding verification', () => {
  it('chooses RM80 over two RM35 bills at 40/40 when skips are zero, while Original chooses both RM35 bills', () => {
    const rows: [number, number][] = [
      [80, 8],
      [35, 8],
      [35, 8],
    ]
    expect(quote(rows, 40, 40).ids).toEqual([1, 2])
    expect(fairQuote(rows, 40, 40).ids).toEqual([0])
  })

  it('chooses both RM35 bills when prior skip counts are [0, 1, 1]', () => {
    const rows: [number, number][] = [
      [80, 8],
      [35, 8],
      [35, 8],
    ]
    expect(fairQuote(rows, 40, 40, [0, 1, 1]).ids).toEqual([1, 2])
  })

  it('prioritizes the due-tomorrow RM35 bill over a 3-skip RM80 bill', () => {
    const rows: [number, number][] = [
      [80, 8],
      [35, 1],
    ]
    expect(fairQuote(rows, 40, 40, [3, 0]).ids).toEqual([1])
  })

  it('produces identical Original and Fair results on default Milo/Luna/Pepper at 20/20', () => {
    const rows: [number, number][] = [
      [35, 1],
      [20, 2],
      [20, 2],
    ]
    expect(quote(rows, 20, 20).ids).toEqual([1, 2])
    expect(fairQuote(rows, 20, 20).ids).toEqual([1, 2])
  })

  it('does not increment skips for restricted gifts', () => {
    const rows: [number, number][] = [
      [80, 8],
      [35, 8],
      [35, 8],
    ]
    expect(nextSkips(rows, [0, 1, 1], 40, 40, [0], true)).toEqual([null, 1, 1])
  })
})
