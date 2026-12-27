function books(a, k) {
  if (k > a.length) return -1;
  let left = Math.max(...a),
    right = a.reduce((x, y) => x + y);
  while (left < right) {
    const mid = Math.floor((left + right) / 2);
    let sum = 0,
      groups = 1;
    for (const v of a) {
      if (sum + v > mid) {
        groups++;
        sum = 0;
      }
      sum += v;
    }
    if (groups > k) left = mid + 1;
    else right = mid;
  }
  return left;
}

function split(a, k) {
  if (k > a.length) return -1;
  if (k === 1) return a.reduce((x, y) => x + y);
  let best = Infinity,
    sum = 0;
  for (let i = 0; i <= a.length - k; i++) {
    sum += a[i];
    best = Math.min(best, Math.max(sum, split(a.slice(i + 1), k - 1)));
  }
  return best;
}

function merge(a, k) {
  if (k > a.length) return -1;
  while (a.length > k) {
    const sums = a.slice(1).map((v, i) => v + a[i]);
    const min = Math.min(...sums);
    a.splice(sums.indexOf(min), 2, min);
  }
  return a[0] === undefined ? -1 : Math.max(...a);
}

function cows(n, k, a) {
  a.sort((x, y) => x - y);
  let left = 0,
    right = a[n - 1] - a[0];
  while (left < right) {
    const mid = Math.ceil((left + right) / 2);
    let last = a[0],
      count = 1;
    for (let i = 1; i < n; i++)
      if (a[i] - last >= mid) {
        last = a[i];
        count++;
      }
    if (count >= k) left = mid;
    else right = mid - 1;
  }
  return left;
}

function place(n, k, a) {
  const sorted = [...a].sort((x, y) => x - y);
  function search(start, left, last) {
    if (!left) return Infinity;
    let best = 0;
    for (let i = start; i <= n - left; i++) {
      best = Math.max(best, Math.min(sorted[i] - last, search(i + 1, left - 1, sorted[i])));
    }
    return best;
  }
  return search(0, k, -Infinity);
}

function ones(a) {
  let count = 0,
    best = 0;
  for (const v of a) {
    count = v ? count + 1 : 0;
    best = Math.max(best, count);
  }
  return best;
}

function kadane(a) {
  let sum = 0,
    best = -Infinity;
  for (const v of a) {
    sum = Math.max(v, sum + v);
    best = Math.max(best, sum);
  }
  return best;
}

function prefix(a) {
  let sum = 0,
    min = 0,
    best = -Infinity;
  for (const v of a) {
    sum += v;
    best = Math.max(best, sum - min);
    min = Math.min(min, sum);
  }
  return best;
}

// Each entry uses the driver's argument order. Stress oracles for uniform
// pages and equally spaced stalls follow from balancing / pigeonhole bounds.
const registry = {
  'a2z-74': {
    name: 'bookAllocationProblem',
    solve: books,
    oracle: split,
    mutations: {
      merge,
      sorted: (a, k) =>
        books(
          a.sort((x, y) => x - y),
          k,
        ),
      average: (a, k) => Math.ceil(a.reduce((x, y) => x + y) / k),
      largest: (a) => Math.max(...a),
    },
    edge: [
      [[100000], 1],
      [[1], 2],
      [[3, 1, 2], 3],
    ],
    adversarial: [
      [[4, 3, 3, 4], 2],
      [[10, 30, 20], 2],
    ],
    random: (r) => {
      const n = 1 + r(10);
      return [Array.from({ length: n }, () => 1 + r(100)), 1 + r(n + 1)];
    },
    stress: () => [Array(10000).fill(100000), 37],
    stressOracle: (a, k) => Math.ceil(a.length / k) * a[0],
  },
  'a2z-73': {
    name: 'aggressiveCows',
    solve: cows,
    oracle: place,
    mutations: {
      span: (n, k, a) => Math.max(...a) - Math.min(...a),
      average: (n, k, a) => Math.floor((Math.max(...a) - Math.min(...a)) / (k - 1)),
      positive: (n, k, a) => Math.max(1, cows(n, k, a)),
      capped: (n, k, a) => Math.min(9, cows(n, k, a)),
    },
    edge: [
      [2, 2, [0, 1000000000]],
      [3, 3, [2, 2, 2]],
    ],
    adversarial: [
      [5, 3, [100, 0, 1, 2, 3]],
      [4, 3, [8, 1, 8, 1]],
    ],
    random: (r) => {
      const n = 2 + r(9);
      return [n, 2 + r(n - 1), Array.from({ length: n }, () => r(21))];
    },
    stress: () => [100000, 391, Array.from({ length: 100000 }, (_, i) => i * 10000)],
    stressOracle: (n, k, a) => Math.floor((n - 1) / (k - 1)) * (a[1] - a[0]),
  },
  'a2z-42': {
    name: 'maximumConsecutiveOnes',
    solve: ones,
    oracle: (a) =>
      a
        .join('')
        .split('0')
        .reduce((m, s) => Math.max(m, s.length), 0),
    mutations: {
      total: (a) => a.reduce((x, y) => x + y),
      trailing: (a) => a.join('').split('0').at(-1).length,
      capped: (a) => Math.min(37, ones(a)),
      leading: (a) => a.join('').split('0')[0].length,
    },
    edge: [[[0]], [[1]], [[0, 0]]],
    adversarial: [[[1, 0, 1, 1, 0]], [Array(41).fill(1).concat(0, 1)]],
    random: (r) => [Array.from({ length: 1 + r(50) }, () => r(2))],
    stress: () => [Array(100000).fill(1)],
  },
  'a2z-29': {
    name: 'maxSubArray',
    solve: kadane,
    oracle: prefix,
    mutations: {
      empty: (a) => Math.max(0, kadane(a)),
      total: (a) => a.reduce((x, y) => x + y),
      positives: (a) => a.reduce((x, y) => x + Math.max(y, 0), 0),
      largest: (a) => Math.max(...a),
    },
    edge: [[[-10000]], [[10000]], [[0]]],
    adversarial: [[[9, -1, 9, -50, 4]], [[-8, -3, -5]]],
    random: (r) => [Array.from({ length: 1 + r(30) }, () => r(41) - 20)],
    stress: () => [Array(100000).fill(10000)],
  },
};
module.exports = registry;
require('./expanded')(registry);
require('./dynamic')(registry);

for (const id of Object.keys(registry)) require('./inventory').assertA2Z(id);
