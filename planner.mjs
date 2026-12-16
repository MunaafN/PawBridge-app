// Input order breaks exact ties. Use a stable order across previews.
const valid = (n, max) => Number.isInteger(n) && n > 0 && n <= max;

function validateRows(rows) {
  if (
    !Array.isArray(rows) ||
    rows.length > 100 ||
    rows.some((r) => !Array.isArray(r) || r.length !== 2 || !valid(r[0], 100000) || !valid(r[1], 365))
  ) {
    throw RangeError("Invalid cases or budget");
  }
}

function validatePlanArgs(rows, budget) {
  validateRows(rows);
  if (!Number.isInteger(budget) || budget < 0 || budget > 2000) {
    throw RangeError("Invalid cases or budget");
  }
}

function validateGiftAndPool(rows, gift, pool) {
  if (!Number.isInteger(gift) || gift < 1 || gift > 1000 || !Number.isSafeInteger(pool) || pool < 0) {
    throw RangeError("Invalid gift or pool");
  }
  validateRows(rows);
}

export function plan(rows, budget) {
  validatePlanArgs(rows, budget);
  const states = new Map([[0, { points: 0, ids: [] }]]);
  rows.forEach(([gap, days], i) => {
    for (const [spent, state] of [...states]) {
      const cost = spent + gap;
      const points = state.points + (days <= 2 ? 4 : days <= 7 ? 2 : 1);
      if (cost <= budget && (!states.has(cost) || states.get(cost).points < points)) {
        states.set(cost, { points, ids: [...state.ids, i] });
      }
    }
  });
  return [...states].sort(([x, a], [y, b]) => b.points - a.points || x - y)[0][1].ids;
}

export function quote(rows, gift, pool) {
  validateGiftAndPool(rows, gift, pool);
  const ids = plan(rows, gift + Math.min(gift, pool));
  const total = ids.reduce((s, i) => s + rows[i][0], 0);
  const match = Math.min(pool, Math.floor(total / 2));
  return { ids, total, match, donor: total - match, unused: gift - (total - match) };
}

export function earliest(rows, gift, pool) {
  validateGiftAndPool(rows, gift, pool);
  let available = gift + Math.min(gift, pool);
  const ids = rows
    .map((_, i) => i)
    .sort((a, b) => rows[a][1] - rows[b][1])
    .filter((i) => {
      if (rows[i][0] > available) return false;
      available -= rows[i][0];
      return true;
    });
  const total = gift + Math.min(gift, pool) - available;
  const match = Math.min(pool, Math.floor(total / 2));
  return { ids, total, match, donor: total - match, unused: gift - total + match };
}
