// Only the explicitly public example is included in learner problem metadata.
const { normalizeInput, contractFor } = require('./problemDriver');
const { unavailable } = require('./execution/verdictMapper');
const thirdMax = (a) => {
  let first = -Infinity,
    second = -Infinity,
    third = -Infinity;
  for (const x of a) {
    if (x === first || x === second || x === third) continue;
    if (x > first) [first, second, third] = [x, first, second];
    else if (x > second) [second, third] = [x, second];
    else if (x > third) third = x;
  }
  return third === -Infinity ? first : third;
};
function twoSum(a, target) {
  const seen = new Map();
  let pair;
  for (const [i, v] of a.entries()) {
    const prev = seen.get(target - v);
    if (prev) {
      if (pair || prev.count > 1) throw unavailable();
      pair = prev.i + ' ' + i;
    }
    const entry = seen.get(v);
    if (entry) entry.count++;
    else seen.set(v, { i, count: 1 });
  }
  if (!pair) throw unavailable();
  return pair;
}
function maxSubArray(a) {
  let best = -Infinity,
    ending = 0;
  for (const v of a) {
    ending = Math.max(v, v + ending);
    best = Math.max(best, ending);
  }
  return best;
}
const solvers = { thirdMax, twoSum, maxSubArray };
function fixture(name, args, category) {
  const [a, ...rest] = args;
  return {
    input: [a.length, a.join(' '), ...rest].join('\n'),
    expectedOutput: String(solvers[name](...args)),
    category,
  };
}
function extras(name) {
  if (name === 'twoSum')
    return [
      fixture(name, [[11, 0, -17, 0, 25], 0], 'edge'),
      fixture(name, [[1000000000, -999999999, -4, 1, 18], 1], 'boundary'),
      fixture(name, [[7, -12, 8, 11, -3, 9], -15], 'edge'),
      fixture(
        name,
        [[...Array.from({ length: 99998 }, (_, i) => i + 1), -1000000000, 999999999], -1],
        'stress',
      ),
    ];
  if (name === 'maxSubArray')
    return [
      fixture(name, [[-10000, -7, -22, -19]], 'edge'),
      fixture(name, [[6, -8, 9, -1, 4, -19, 10]], 'edge'),
      fixture(name, [[10000]], 'boundary'),
      fixture(name, [[0, -8, 0, 0, -4]], 'edge'),
    ];
  if (name === 'thirdMax')
    return [
      fixture(name, [[4, 4, 9, 1, 7, 9]], 'edge'),
      fixture(name, [[-2147483648, 0, 2147483647, -2147483648, 0]], 'boundary'),
      fixture(name, [[-6, -2, -6]], 'edge'),
      fixture(name, [[0]], 'boundary'),
      fixture(
        name,
        [Array.from({ length: 10000 }, (_, i) => ((i * 7919 + 71) % 10007) - 5003)],
        'stress',
      ),
    ];
  return [];
}
function publicRows(problem) {
  const rows = problem.visibleTestCases || [],
    contract = contractFor(problem);
  if (contract?.name !== 'thirdMax') return rows;
  const example = fixture(contract.name, [[2, 1, 5, 8]], 'basic');
  try {
    if (
      [...(problem.hiddenTestCases || []), ...rows].some(
        (t) => normalizeInput(t.input, contract) === example.input,
      )
    )
      return rows;
  } catch {
    throw unavailable();
  }
  return [...rows, example];
}
function suite(problem, official) {
  const contract = contractFor(problem),
    name = contract?.name;
  const visible = [],
    hidden = [],
    seen = new Map();
  function add(t, target) {
    try {
      const input = contract ? normalizeInput(t.input, contract) : t.input;
      const expected = t.expectedOutput.trim();
      if (typeof input !== 'string' || !expected) throw unavailable();
      if (Object.hasOwn(solvers, name)) {
        const nums = input.split(/\s+/).map(Number),
          n = nums.shift(),
          a = nums.splice(0, n);
        if (String(solvers[name](a, ...nums)) !== expected) throw unavailable();
      }
      if (seen.has(input)) {
        if (seen.get(input) !== expected) throw unavailable();
        return;
      }
      seen.set(input, expected);
      target.push({ ...t, input });
    } catch {
      throw unavailable();
    }
  }
  for (const t of publicRows(problem)) add(t, visible);
  if (official) {
    for (const t of problem.hiddenTestCases || []) add(t, hidden);
    for (const t of extras(name)) add(t, hidden);
  }
  return { visible, hidden };
}
module.exports = { suite, publicRows, solvers, fixture, extras };
