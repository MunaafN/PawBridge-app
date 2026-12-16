export type AnimalSpecies = 'dog' | 'cat' | 'other' | 'unknown'

export type CaseStatus = 'open' | 'pending' | 'overdue' | 'flagged' | 'funded'

export interface MockInvoiceLine {
  description: string
  amountRM: number
}

export interface AnimalCase {
  id: string
  name: string
  species: AnimalSpecies
  ageLabel: string
  shelter: string
  location: string
  expense: string
  category: string
  remainingRM: number
  daysLeft: number
  dueLabel: string
  invoiceId: string
  invoiceDateLabel: string
  invoiceLines: MockInvoiceLine[]
  status: CaseStatus
  eligibleSkips?: number
}

/**
 * Seeded fictional open cases in stable order as specified in README.md Phase 1:
 * 1. Milo RM35 due in 1 day
 * 2. Luna RM20 due in 2 days
 * 3. Pepper RM20 due in 2 days
 *
 * All animals, shelters, and invoices are 100% fictional for simulation.
 */
export const SEED_CASES: AnimalCase[] = [
  {
    id: 'case-milo',
    name: 'Milo',
    species: 'dog',
    ageLabel: '3 yrs • Mixed Terrier',
    shelter: 'Harapan Paws Sanctuary (Fictional)',
    location: 'Selangor',
    expense: 'Post-tick fever blood panel & oral antibiotics',
    category: 'Veterinary Care',
    remainingRM: 35,
    daysLeft: 1,
    dueLabel: 'Due in 1 day (Demo Day +1)',
    invoiceId: 'SIM-INV-2026-0101',
    invoiceDateLabel: 'Issued Demo Day -4',
    invoiceLines: [
      { description: 'Complete blood count panel (mock)', amountRM: 22 },
      { description: 'Oral antibiotic course (mock)', amountRM: 13 },
    ],
    status: 'open',
    eligibleSkips: 0,
  },
  {
    id: 'case-luna',
    name: 'Luna',
    species: 'cat',
    ageLabel: '1.5 yrs • Domestic Shorthair',
    shelter: 'Lembah Cat Haven (Fictional)',
    location: 'Kuala Lumpur',
    expense: 'FVRCP booster & ear mite treatment',
    category: 'Preventive Care',
    remainingRM: 20,
    daysLeft: 2,
    dueLabel: 'Due in 2 days (Demo Day +2)',
    invoiceId: 'SIM-INV-2026-0102',
    invoiceDateLabel: 'Issued Demo Day -3',
    invoiceLines: [
      { description: 'FVRCP booster vaccine (mock)', amountRM: 12 },
      { description: 'Topical ear drops (mock)', amountRM: 8 },
    ],
    status: 'open',
    eligibleSkips: 0,
  },
  {
    id: 'case-pepper',
    name: 'Pepper',
    species: 'dog',
    ageLabel: '8 mos • Local Mongrel Pup',
    shelter: 'Bintang Stray Care (Fictional)',
    location: 'Penang',
    expense: 'Deworming & medicated skin wash',
    category: 'Recovery Care',
    remainingRM: 20,
    daysLeft: 2,
    dueLabel: 'Due in 2 days (Demo Day +2)',
    invoiceId: 'SIM-INV-2026-0103',
    invoiceDateLabel: 'Issued Demo Day -3',
    invoiceLines: [
      { description: 'Broad-spectrum dewormer (mock)', amountRM: 9 },
      { description: 'Antiseptic skin shampoo (mock)', amountRM: 11 },
    ],
    status: 'open',
    eligibleSkips: 0,
  },
]
