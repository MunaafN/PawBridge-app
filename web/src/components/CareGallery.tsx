import { useRef, useState } from 'react'
import { ArrowRight, ChevronDown, MapPin, FileText } from 'lucide-react'
import type { AnimalCase } from '@/data/seedCases'
import { AnimalIllustration } from './AnimalIllustration'
import './care.css'

type Props = {
  cases: AnimalCase[]
  gift: string
  ceiling: number | null
  pool: number | null
  onGift: (s: string) => void
  review: (pet: AnimalCase) => void
  invoice: (pet: AnimalCase) => void
  challenges: () => void
}
const photos: Record<string, string> = {
  'case-milo': '0% 0%',
  'case-luna': '100% 0%',
  'case-pepper': '0% 100%',
}
const stories: Record<string, string> = {
  'case-milo':
    'Milo is recovering from tick fever. His shelter needs help covering a follow-up blood test and a course of antibiotics.',
  'case-luna':
    'Luna is due for a booster vaccine. Her shelter is also treating an ear mite infection so she can rest comfortably.',
  'case-pepper':
    'Pepper needs a deworming treatment and a medicated wash to help his skin recover while he settles into shelter care.',
}
const filters = ['All pets', 'Due tomorrow', 'Dogs', 'Cats', 'Fits my gift']
const shelterName = (p: AnimalCase) => p.shelter.replace(/ \(Fictional\)$/, '')
const due = (p: AnimalCase) =>
  p.daysLeft === 1 ? 'Due tomorrow' : 'Due in ' + p.daysLeft + ' days'
function portrait(p?: AnimalCase) {
  const position = p ? photos[p.id] : '100% 100%'
  return (
    <span className="care-photo" aria-hidden="true">
      {typeof position === 'string' ? (
        <span style={{ backgroundPosition: position }} />
      ) : (
        p && (
          <AnimalIllustration
            name={p.name}
            species={p.species}
            caseId={p.id}
            className="size-full"
          />
        )
      )}
    </span>
  )
}
function Meter({ value, max }: { value: number; max: number }) {
  return (
    <span className="care-meter" aria-hidden="true">
      <span style={{ width: (100 * value) / max + '%' }} />
    </span>
  )
}
export function CareGallery({
  cases,
  gift,
  ceiling,
  pool,
  onGift,
  review,
  invoice,
  challenges,
}: Props) {
  const [filter, setFilter] = useState(filters[0])
  const [place, setPlace] = useState('')
  const [sort, setSort] = useState('Due soonest')
  const [focus, setFocus] = useState('')
  const [page, setPage] = useState(0)
  const [custom, setCustom] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const locations = Array.from(
    new Set(cases.map((p) => p.location).filter(Boolean)),
  ).sort()
  const location = locations.includes(place) ? place : ''
  const valid = ceiling !== null && pool !== null
  const match = (p: AnimalCase) =>
    Math.min(pool ?? 0, Math.floor(p.remainingRM / 2))
  const cost = (p: AnimalCase) => p.remainingRM - match(p)
  const visible = cases
    .filter(
      (p) =>
        (!location || location === p.location) &&
        (filter === 'All pets' ||
          (filter === 'Due tomorrow' && p.daysLeft === 1) ||
          (filter === 'Dogs' && p.species === 'dog') ||
          (filter === 'Cats' && p.species === 'cat') ||
          (filter === 'Fits my gift' && valid && cost(p) <= ceiling)),
    )
    .sort((a, b) =>
      sort === 'Due soonest'
        ? a.daysLeft - b.daysLeft
        : sort === 'Lowest gift'
          ? cost(a) - cost(b)
          : b.remainingRM - a.remainingRM,
    )
  const pet = visible.find((x) => x.id === focus) ?? visible[0]
  const others = visible.filter((x) => x.id !== pet?.id)
  const perPage = others.length > 2 ? 3 : 2
  const pages = Math.ceil(others.length / perPage)
  const current = Math.max(0, Math.min(page, pages - 1))
  function restart() {
    setPage(0)
    setFocus('')
  }
  function reset() {
    restart()
    setFilter(filters[0])
    setPlace('')
    setSort('Due soonest')
  }
  function select(p: AnimalCase) {
    setFocus(p.id)
    requestAnimationFrame(() => {
      title.current?.focus({ preventScroll: true })
      title.current?.closest('article')?.scrollIntoView?.({ block: 'nearest' })
    })
  }
  function jump(id: string) {
    const el = document.getElementById(id)
    el?.focus({ preventScroll: true })
    el?.scrollIntoView?.({ block: 'center' })
  }
  if (!cases.length) return null
  return (
    <section className="care" aria-labelledby="care-title">
      <h1 id="care-title">Fund care for shelter pets in Malaysia</h1>
      <p className="care-deck">
        Choose a pet to see how a sponsor can match your gift, or{' '}
        <button type="button" onClick={() => jump('budget-inputs-heading')}>
          compare plans for several pets
        </button>
        .
      </p>
      <div className="care-tools">
        <div className="care-chips" role="group" aria-label="Filter pets">
          {filters.map((f) => (
            <button
              type="button"
              key={f}
              aria-pressed={f === filter}
              onClick={() => {
                setFilter(f)
                restart()
              }}
            >
              {f}
            </button>
          ))}
        </div>
        <label className="care-select">
          <select
            value={location}
            aria-label="Filter by location"
            onChange={(e) => {
              setPlace(e.target.value)
              restart()
            }}
          >
            <option value="">All locations</option>
            {locations.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>
          <ChevronDown size={15} />
        </label>
        <span className="care-result" role="status">
          {visible.length} {visible.length === 1 ? 'pet' : 'pets'}
        </span>
        <label className="care-select care-sort">
          Sort by
          <select
            aria-label="Sort pets"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value)
              restart()
            }}
          >
            <option>Due soonest</option>
            <option>Lowest gift</option>
            <option>Largest bill</option>
          </select>
          <ChevronDown size={15} />
        </label>
      </div>
      {!pet ? (
        <div className="care-empty">
          <h2>No pets match these filters</h2>
          <button type="button" onClick={reset}>
            Show all pets
          </button>{' '}
          ·{' '}
          <button type="button" onClick={() => jump('gift-ceiling-input')}>
            Adjust gift
          </button>
        </div>
      ) : (
        <div className="care-grid">
          <article className="care-feature">
            <div className="care-portrait">
              {portrait(pet)}
              <button
                type="button"
                className="care-invoice"
                onClick={() => invoice(pet)}
              >
                <FileText size={16} /> View itemized bill
              </button>
            </div>
            <div className="care-detail">
              <span className="care-badge">
                {pet.category} · {due(pet)}
              </span>
              <h2 tabIndex={-1} ref={title}>
                {pet.name}
              </h2>
              <p className="care-place">
                <MapPin size={15} />
                {[pet.ageLabel.split(' • ')[0], shelterName(pet), pet.location]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
              <p className="care-story">{stories[pet.id] ?? pet.expense}</p>
              <div className="care-estimate">
                <Meter value={match(pet)} max={pet.remainingRM} />
                <span>
                  <b>RM{match(pet)} possible match</b> on a RM{pet.remainingRM}{' '}
                  bill
                </span>
              </div>
              <div className="care-table">
                {pet.invoiceLines.map((line, i) => (
                  <div key={i}>
                    <span>{line.description.replace(/ \(mock\)$/, '')}</span>
                    <span>RM{line.amountRM}</span>
                  </div>
                ))}
                <div>
                  <span>Potential sponsor match</span>
                  <span>−RM{match(pet)}</span>
                </div>
                <div>
                  <b>Your share</b>
                  <b>RM{cost(pet)}</b>
                </div>
              </div>
              <div
                className="care-gifts"
                role="group"
                aria-label="Set gift limit"
              >
                {[10, 20, 50].map((n) => (
                  <button
                    type="button"
                    aria-label={'Limit gift to RM' + n}
                    aria-pressed={!custom && gift === String(n)}
                    key={n}
                    onClick={() => {
                      setCustom(false)
                      onGift(String(n))
                    }}
                  >
                    RM {n}
                  </button>
                ))}
                <button
                  type="button"
                  aria-pressed={custom || !['10', '20', '50'].includes(gift)}
                  onClick={() => setCustom(!custom)}
                >
                  {!custom && ceiling && ![10, 20, 50].includes(ceiling)
                    ? 'RM ' + ceiling
                    : 'Custom'}
                </button>
              </div>
              {custom && (
                <label className="care-custom">
                  Gift limit (RM)
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    step="1"
                    value={gift}
                    onChange={(e) => {
                      if (filter === 'Fits my gift') {
                        setFocus(pet.id)
                        setFilter(filters[0])
                      }
                      onGift(e.target.value)
                    }}
                    aria-invalid={ceiling === null}
                    aria-describedby="care-help"
                  />
                </label>
              )}
              <button
                type="button"
                className="care-primary"
                onClick={() => {
                  if (pool === null) jump('sponsor-pool-input')
                  else if (!ceiling || cost(pet) > ceiling)
                    jump('gift-ceiling-input')
                  else review(pet)
                }}
              >
                {!valid
                  ? 'Check budget settings'
                  : cost(pet) > ceiling
                    ? 'Adjust limit to cover RM' + cost(pet)
                    : 'Review ' + pet.name + '’s care'}{' '}
                <ArrowRight size={17} />
              </button>
              <p id="care-help" className="care-note" role="status">
                {!valid
                  ? 'Use whole RM values. Gift 1–1,000 and sponsor balance 0–1,000.'
                  : cost(pet) > ceiling
                    ? 'Your RM' +
                      ceiling +
                      ' limit is RM' +
                      (cost(pet) - ceiling) +
                      ' short.'
                    : 'RM' +
                      cost(pet) +
                      ' of your RM' +
                      ceiling +
                      ' limit · Simulation only'}
              </p>
            </div>
          </article>
          {others.length > 0 && (
            <aside className="care-side" aria-label="More pets">
              {others
                .slice(current * perPage, (current + 1) * perPage)
                .map((p) => (
                  <button
                    type="button"
                    className="care-mini"
                    key={p.id}
                    onClick={() => select(p)}
                    aria-label={
                      p.name +
                      ', View care, ' +
                      due(p) +
                      ', RM' +
                      cost(p) +
                      ' donor share'
                    }
                  >
                    {portrait(p)}
                    <span className="care-mini-detail">
                      <span className="care-badge">{due(p)}</span>
                      <strong>{p.name}</strong>
                      <span className="care-sub">{shelterName(p)}</span>
                      <Meter value={match(p)} max={p.remainingRM} />
                      <span>
                        RM{match(p)} match on RM{p.remainingRM}
                      </span>
                      <span className="care-link">
                        <span>RM{cost(p)} to give</span>
                        <b>
                          View care <ArrowRight size={14} />
                        </b>
                      </span>
                    </span>
                  </button>
                ))}
              {others.length <= 2 && (
                <button
                  type="button"
                  className="care-mini"
                  onClick={challenges}
                >
                  {portrait()}
                  <span className="care-mini-detail">
                    <span className="care-badge">Community challenge</span>
                    <strong>Care together</strong>
                    <span className="care-sub">
                      Pool simulated gifts with friends for meals or veterinary
                      care.
                    </span>
                    <span className="care-link">
                      <span>RM200 goal</span>
                      <b>
                        Explore <ArrowRight size={14} />
                      </b>
                    </span>
                  </span>
                </button>
              )}
              {pages > 1 && (
                <div className="care-pages">
                  <button
                    type="button"
                    disabled={!current}
                    onClick={() => setPage(current - 1)}
                  >
                    Previous
                  </button>{' '}
                  {current + 1} / {pages}{' '}
                  <button
                    type="button"
                    disabled={current + 1 === pages}
                    onClick={() => setPage(current + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </aside>
          )}
        </div>
      )}
    </section>
  )
}
