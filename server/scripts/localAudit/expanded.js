// Every serialized reference must be self-contained in the generated judge driver.
module.exports = function expand(registry) {
  const list = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
  const values = (r, n = 1 + r(9), limit = 25, low = 0) => list(n, () => low + r(limit));
  const sorted = (a) => a.sort((x, y) => x - y);
  const uniform = (n, x) => Array(n).fill(x);
  function add(id, name, solve, oracle, mutations, edge, adversarial, random, stress, stressOracle) {
    registry['a2z-' + id] = {
      name,
      solve,
      oracle,
      mutations,
      edge: [edge],
      adversarial: [adversarial],
      random,
      stress,
      stressOracle,
    };
  }
  function divisor(a, k) {
    let l = 1,
      h = Math.max(...a);
    while (l < h) {
      const m = Math.floor((l + h) / 2);
      if (a.reduce((s, v) => s + Math.ceil(v / m), 0) <= k) h = m;
      else l = m + 1;
    }
    return l;
  }
  function linear(a, k) {
    for (let d = 1; d <= Math.max(...a); d++) {
      let cost = 0;
      for (const v of a) cost += 1 + Math.floor((v - 1) / d);
      if (cost <= k) return d;
    }
  }
  add(
    93,
    'findTheSmallestDivisor',
    divisor,
    linear,
    {
      pooled: (a, k) => Math.ceil(a.reduce((x, y) => x + y) / k),
      peak: (a) => Math.max(...a),
    },
    [[6], 100],
    [[1, 1, 23], 5],
    (r) => {
      const a = values(r, 1 + r(9), 40, 1);
      return [a, a.length + r(20)];
    },
    () => [uniform(50000, 1000000), 100000],
    (a, k) => Math.ceil(a[0] / Math.floor(k / a.length)),
  );
  function bananas(n, a, h) {
    let low = 1,
      high = Math.max(...a);
    while (low < high) {
      const m = Math.floor((low + high) / 2);
      let time = 0;
      for (const x of a) time += Math.ceil(x / m);
      if (time <= h) high = m;
      else low = m + 1;
    }
    return low;
  }
  // Enumerate feasible speed breakpoints by the number of hours on a pile.
  function speeds(n, a, h) {
    let best = Math.max(...a);
    for (const x of a)
      for (let hours = 1; hours <= h - n + 1; hours++) {
        const s = Math.ceil(x / hours);
        if (a.reduce((t, v) => t + Math.ceil(v / s), 0) <= h) best = Math.min(best, s);
      }
    return best;
  }
  add(
    94,
    'kokoEatingBananas',
    bananas,
    speeds,
    {
      pooled: (n, a, h) => Math.ceil(a.reduce((x, y) => x + y) / h),
      oneHour: (n, a) => Math.max(...a),
    },
    [1, [19], 20],
    [3, [2, 2, 45], 5],
    (r) => {
      const n = 1 + r(9);
      return [n, values(r, n, 50, 1), n + r(20)];
    },
    () => [10000, uniform(10000, 1000000000), 30000],
    (n, a, h) => Math.ceil(a[0] / Math.floor(h / n)),
  );
  const partition = registry['a2z-74'];
  const books = partition.solve;
  for (const [id, name, n, v] of [
    [161, 'capacityToShipPackagesWithinDDays', 50000, 500],
    [79, 'splitArrayLargestSum', 10000, 10000],
  ]) {
    add(
      id,
      name,
      partition.solve,
      partition.oracle,
      {
        reorder: (a, k) =>
          books(
            a.sort((x, y) => x - y),
            k,
          ),
        average: (a, k) => Math.ceil(a.reduce((x, y) => x + y) / k),
      },
      [[v], 1],
      [[13, 41, 19], 2],
      (r) => {
        const a = values(r, 1 + r(9), 40, 1);
        return [a, 1 + r(a.length)];
      },
      () => [uniform(n, v), 97],
      (a, k) => Math.ceil(a.length / k) * a[0],
    );
  }

  function missing(a, k) {
    let l = 0,
      h = a.length;
    while (l < h) {
      const m = (l + h) >> 1;
      if (a[m] - m - 1 < k) l = m + 1;
      else h = m;
    }
    return l + k;
  }
  function scanMissing(a, k) {
    const s = new Set(a);
    for (let i = 1; ; i++) if (!s.has(i) && !--k) return i;
  }
  add(
    600,
    'kthMissingPositiveNumber',
    missing,
    scanMissing,
    { after: (a, k) => a.at(-1) + k, ignorePrefix: (a, k) => k },
    [[2], 1],
    [[1, 3, 4, 8], 3],
    (r) => [sorted([...new Set(values(r, 1 + r(10), 30, 1))]), 1 + r(15)],
    () => [list(1000, (i) => 2 * i + 1), 1000],
  );
  function kth(a, b, k) {
    let i = 0,
      j = 0;
    while (--k > 0) {
      if ((a[i] ?? Infinity) < (b[j] ?? Infinity)) i++;
      else j++;
    }
    return Math.min(a[i] ?? Infinity, b[j] ?? Infinity);
  }
  function flatten(a, b, k) {
    return [...a, ...b].sort((x, y) => x - y)[k - 1];
  }
  add(
    76,
    'kthElementOf2SortedArrays',
    kth,
    flatten,
    {
      concatenate: (a, b, k) => a.concat(b)[k - 1],
      unique: (a, b, k) => [...new Set([...a, ...b].sort((x, y) => x - y))][k - 1] ?? -1,
    },
    [[0], [0], 2],
    [[5, 5, 9], [1, 5, 8], 4],
    (r) => {
      const a = sorted(values(r)),
        b = sorted(values(r));
      return [a, b, 1 + r(a.length + b.length)];
    },
    () => [list(10000, (i) => i * 2), list(10000, (i) => i * 2 + 1), 13000],
  );
  function median(a) {
    let l = 1,
      h = 1e9;
    while (l < h) {
      const m = Math.floor((l + h) / 2);
      let count = 0;
      for (const row of a) for (const x of row) if (x <= m) count++;
      if (count * 2 > a.length * a[0].length) h = m;
      else l = m + 1;
    }
    return l;
  }
  function sortedMedian(a) {
    const b = a.flat().sort((x, y) => x - y);
    return b[b.length >> 1];
  }
  add(
    67,
    'matrixMedian',
    median,
    sortedMedian,
    {
      center: (a) => a[a.length >> 1][a[0].length >> 1],
      middleRow: (a) => a.map((row) => row[row.length >> 1]).sort((x, y) => x - y)[a.length >> 1],
    },
    [[[10]]],
    [
      [
        [1, 2, 4],
        [1, 9, 10],
        [3, 5, 6],
      ],
    ],
    (r) => {
      const m = 1 + 2 * r(4);
      return [list(1 + 2 * r(4), () => sorted(values(r, m, 20, 1)))];
    },
    () => [list(999, () => list(999, (i) => i + 1))],
    (a) => a[0][a[0].length >> 1],
  );
  function most(a) {
    let col = a[0].length - 1,
      ans = -1;
    for (let i = 0; i < a.length; i++)
      while (col >= 0 && a[i][col]) {
        col--;
        ans = i;
      }
    return ans;
  }
  function sums(a) {
    const s = a.map((row) => row.reduce((x, y) => x + y));
    return Math.max(...s) ? s.indexOf(Math.max(...s)) : -1;
  }
  add(
    66,
    'findRowWithMaximum1S',
    most,
    sums,
    {
      lastTie: (a) => {
        const s = a.map((row) => row.filter(Boolean).length);
        return Math.max(...s) ? s.lastIndexOf(Math.max(...s)) : -1;
      },
      zeroDefault: (a) => Math.max(0, most(a)),
    },
    [[[0, 0, 0]]],
    [
      [
        [0, 1],
        [0, 1],
      ],
    ],
    (r) => {
      const m = 1 + r(8);
      return [list(1 + r(8), () => sorted(values(r, m, 2)))];
    },
    () => [list(100, (i) => list(100, (j) => +(j >= i)))],
  );
  function cookies(a, b) {
    a.sort((x, y) => x - y);
    b.sort((x, y) => x - y);
    let i = 0;
    for (const x of b) if (x >= a[i]) i++;
    return i;
  }
  function match(a, b) {
    const owner = [];
    function assign(i, seen) {
      for (let j = 0; j < b.length; j++) {
        if (b[j] < a[i] || seen.has(j)) continue;
        seen.add(j);
        if (owner[j] == null || assign(owner[j], seen)) {
          owner[j] = i;
          return true;
        }
      }
      return false;
    }
    return a.filter((_, i) => assign(i, new Set())).length;
  }
  add(
    541,
    'assignCookies',
    cookies,
    match,
    {
      count: (a, b) => Math.min(a.length, b.length),
      strict: (a, b) =>
        cookies(
          a.map((v) => v + 1),
          b,
        ),
    },
    [[4], []],
    [
      [4, 4, 9],
      [4, 4, 1],
    ],
    (r) => [values(r, 1 + r(8), 10, 1), values(r, r(9), 10, 1)],
    () => [uniform(30000, 2147483647), uniform(30000, 2147483647)],
    (a, b) => Math.min(a.length, b.length),
  );
  function flips(a, k) {
    let left = 0,
      best = 0;
    for (let i = 0; i < a.length; i++) {
      if (!a[i]) k--;
      while (k < 0) if (!a[left++]) k++;
      best = Math.max(best, i - left + 1);
    }
    return best;
  }
  function bruteFlips(a, k) {
    let best = 0;
    for (let i = 0; i < a.length; i++) {
      let z = 0;
      for (let j = i; j < a.length; j++) {
        z += 1 - a[j];
        if (z > k) break;
        best = Math.max(best, j - i + 1);
      }
    }
    return best;
  }
  add(
    930,
    'maxConsecutiveOnesIII',
    flips,
    bruteFlips,
    {
      disconnected: (a, k) => Math.min(a.length, a.filter(Boolean).length + k),
      oneFlip: (a) => flips(a, 1),
    },
    [[0, 0, 0], 0],
    [[1, 0, 0, 1, 0, 0, 1], 2],
    (r) => {
      const a = values(r, 1 + r(16), 2);
      return [a, r(a.length + 1)];
    },
    () => [uniform(100000, 0), 1234],
    (a, k) => k,
  );
  function fruit(a) {
    let l = 0,
      best = 0;
    const m = new Map();
    for (let i = 0; i < a.length; i++) {
      m.set(a[i], (m.get(a[i]) || 0) + 1);
      while (m.size > 2) {
        const x = a[l++];
        m.set(x, m.get(x) - 1);
        if (!m.get(x)) m.delete(x);
      }
      best = Math.max(best, i - l + 1);
    }
    return best;
  }
  function bruteFruit(a) {
    let best = 0;
    for (let i = 0; i < a.length; i++) {
      const s = new Set();
      for (let j = i; j < a.length && s.add(a[j]).size <= 2; j++) best = Math.max(best, j - i + 1);
    }
    return best;
  }
  add(
    926,
    'fruitIntoBaskets',
    fruit,
    bruteFruit,
    {
      prefix: (a) => {
        const s = new Set();
        return a.filter((v) => s.add(v).size <= 2).length;
      },
      topTwo: (a) =>
        [...new Set(a)]
          .map((x) => a.filter((y) => y === x).length)
          .sort((x, y) => y - x)
          .slice(0, 2)
          .reduce((x, y) => x + y),
    },
    [[0]],
    [[0, 1, 2, 2, 2, 1, 0]],
    (r) => {
      const n = 1 + r(13);
      return [values(r, n, Math.min(5, n))];
    },
    () => [list(100000, (i) => i % 3)],
    () => 2,
  );
  function parity(a, k) {
    let sum = 0,
      total = 0;
    const counts = new Map([[0, 1]]);
    for (const x of a) {
      sum += x % 2;
      total += counts.get(sum - k) || 0;
      counts.set(sum, 1 + (counts.get(sum) || 0));
    }
    return total;
  }
  function bruteParity(a, k) {
    let total = 0;
    for (let i = 0; i < a.length; i++) {
      let s = 0;
      for (let j = i; j < a.length; j++) {
        s += a[j] & 1;
        if (s === k) total++;
      }
    }
    return total;
  }
  for (const [id, name, n] of [
    [923, 'binarySubarraysWithSum', 30000],
    [924, 'countNumberOfNiceSubarrays', 50000],
  ]) {
    add(
      id,
      name,
      parity,
      bruteParity,
      {
        prefixOnly: (a, k) => {
          let s = 0;
          return a.filter((x) => (s += x % 2) === k).length;
        },
        noPadding: (a, k) => Math.max(0, a.filter((x) => x % 2).length - k + 1),
      },
      id === 923 ? [[0, 0, 0], 0] : [[2, 4], 1],
      id === 923 ? [[0, 1, 0, 1, 0], 1] : [[2, 1, 2, 3, 2], 1],
      (r) => {
        const a = values(r, 1 + r(16), id === 923 ? 2 : 20, id === 923 ? 0 : 1);
        return [a, id === 923 ? r(a.length + 1) : 1 + r(a.length)];
      },
      () => [uniform(n, 1), 11],
      (a, k) => a.length - k + 1,
    );
  }
  function distinct(a, k) {
    function bounded(limit) {
      const m = new Map();
      let l = 0,
        total = 0;
      for (let i = 0; i < a.length; i++) {
        m.set(a[i], 1 + (m.get(a[i]) || 0));
        while (m.size > limit) {
          const x = a[l++];
          m.set(x, m.get(x) - 1);
          if (!m.get(x)) m.delete(x);
        }
        total += i - l + 1;
      }
      return total;
    }
    return bounded(k) - bounded(k - 1);
  }
  function bruteDistinct(a, k) {
    let total = 0;
    for (let i = 0; i < a.length; i++) {
      const s = new Set();
      for (let j = i; j < a.length; j++) if (s.add(a[j]).size === k) total++;
    }
    return total;
  }
  add(
    988,
    'subarraysWithKDifferentIntegers',
    distinct,
    bruteDistinct,
    {
      fixed: (a, k) => a.filter((_, i) => new Set(a.slice(i, i + k)).size === k).length,
      prefixOnly: (a, k) => {
        const s = new Set();
        return a.filter((x) => s.add(x).size === k).length;
      },
    },
    [[1, 1], 2],
    [[1, 2, 1, 2, 2], 2],
    (r) => {
      const n = 1 + r(14);
      return [values(r, n, Math.min(n, 5), 1), 1 + r(n)];
    },
    () => [uniform(20000, 1), 1],
    (a) => (a.length * (a.length + 1)) / 2,
  );
  function water(a) {
    let l = 0,
      r = a.length - 1,
      left = 0,
      right = 0,
      total = 0;
    while (l <= r) {
      if (a[l] <= a[r]) {
        left = Math.max(left, a[l]);
        total += left - a[l++];
      } else {
        right = Math.max(right, a[r]);
        total += right - a[r--];
      }
    }
    return total;
  }
  function bruteWater(a) {
    return a.reduce(
      (s, v, i) => s + Math.min(Math.max(...a.slice(0, i + 1)), Math.max(...a.slice(i))) - v,
      0,
    );
  }
  add(
    965,
    'trappingRainwater',
    water,
    bruteWater,
    {
      endpoints: (a) => a.reduce((s, v) => s + Math.max(0, Math.min(a[0], a.at(-1)) - v), 0),
      neighbors: (a) =>
        a.slice(1, -1).reduce((s, v, i) => s + Math.max(0, Math.min(a[i], a[i + 2]) - v), 0),
    },
    [[100000]],
    [[1, 7, 1, 1, 7, 1]],
    (r) => [values(r, 1 + r(18))],
    () => [[10000, ...uniform(99998, 0), 10000]],
    (a) => (a.length - 2) * a[0],
  );
  function rectangle(a) {
    const s = [-1];
    let best = 0;
    for (let i = 0; i <= a.length; i++) {
      while (s.length > 1 && a[s.at(-1)] >= (a[i] ?? 0)) {
        const v = a[s.pop()];
        best = Math.max(best, v * (i - 1 - s.at(-1)));
      }
      s.push(i);
    }
    return best;
  }
  function bruteRect(a) {
    let best = 0;
    for (let i = 0; i < a.length; i++) {
      let h = Infinity;
      for (let j = i; j < a.length; j++) {
        h = Math.min(h, a[j]);
        best = Math.max(best, (j - i + 1) * h);
      }
    }
    return best;
  }
  add(
    959,
    'largestRectangleInAHistogram',
    rectangle,
    bruteRect,
    {
      tallest: (a) => Math.max(...a),
      whole: (a) => Math.min(...a) * a.length,
    },
    [[0, 0]],
    [[1, 7, 7, 1]],
    (r) => [values(r, 1 + r(16))],
    () => [uniform(100000, 10000)],
    (a) => a.length * a[0],
  );
  function frog(a) {
    const dp = [0];
    for (let i = 1; i < a.length; i++)
      dp[i] = Math.min(
        dp[i - 1] + Math.abs(a[i] - a[i - 1]),
        i > 1 ? dp[i - 2] + Math.abs(a[i] - a[i - 2]) : Infinity,
      );
    return dp.at(-1);
  }
  function paths(a) {
    function visit(i) {
      if (i === a.length - 1) return 0;
      let best = Infinity;
      for (let j = i + 1; j <= i + 2 && j < a.length; j++)
        best = Math.min(best, Math.abs(a[j] - a[i]) + visit(j));
      return best;
    }
    return visit(0);
  }
  add(
    288,
    'frogJump',
    frog,
    paths,
    {
      walk: (a) => a.slice(1).reduce((s, v, i) => s + Math.abs(v - a[i]), 0),
      direct: (a) => Math.abs(a.at(-1) - a[0]),
    },
    [[10000]],
    [[1, 8, 10, 2]],
    (r) => [values(r, 1 + r(11))],
    () => [list(10000, (i) => i)],
    (a) => a.at(-1) - a[0],
  );
  function nonadjacent(a) {
    let prev = 0,
      best = 0;
    for (const x of a) [prev, best] = [best, Math.max(best, prev + x)];
    return best;
  }
  function masks(a) {
    let best = 0;
    for (let mask = 0; mask < 2 ** a.length; mask++) {
      if (mask & (mask << 1)) continue;
      let s = 0;
      for (let i = 0; i < a.length; i++) if (mask & (1 << i)) s += a[i];
      best = Math.max(best, s);
    }
    return best;
  }
  add(
    291,
    'maximumSumOfNonAdjacentElements',
    nonadjacent,
    masks,
    {
      fixedParity: (a) =>
        Math.max(...[0, 1].map((p) => a.reduce((s, x, i) => s + (i % 2 === p ? x : 0), 0))),
      circular: (a) => Math.max(nonadjacent(a.slice(1)), nonadjacent(a.slice(0, -1))),
    },
    [[1000]],
    [[9, 1, 1, 9]],
    (r) => [values(r, 1 + r(11))],
    () => [uniform(100000, 1000)],
    (a) => Math.ceil(a.length / 2) * a[0],
  );
  function single(a) {
    let low = Infinity,
      best = 0;
    for (const v of a) {
      low = Math.min(low, v);
      best = Math.max(best, v - low);
    }
    return best;
  }
  function pairs(a) {
    let best = 0;
    for (let i = 0; i < a.length; i++)
      for (let j = i + 1; j < a.length; j++) best = Math.max(best, a[j] - a[i]);
    return best;
  }
  function multi(a) {
    let sum = 0;
    for (let i = 1; i < a.length; i++) sum += Math.max(0, a[i] - a[i - 1]);
    return sum;
  }
  function trade(a) {
    let cash = 0,
      held = -Infinity;
    for (const x of a) [cash, held] = [Math.max(cash, held + x), Math.max(held, cash - x)];
    return cash;
  }
  add(
    301,
    'bestTimeToBuyAndSellStock',
    single,
    pairs,
    {
      ignoreOrder: (a) => Math.max(...a) - Math.min(...a),
      unlimited: multi,
    },
    [[1000000]],
    [[20, 1, 10, 2, 8]],
    (r) => [values(r, 1 + r(17))],
    () => [list(100000, (i) => i)],
    (a) => a.length - 1,
  );
  add(
    302,
    'bestTimeToBuyAndSellStockII',
    multi,
    trade,
    {
      oneTrade: single,
      endpoints: (a) => Math.max(0, a.at(-1) - a[0]),
    },
    [[10000]],
    [[1, 9, 1, 9, 0]],
    (r) => [values(r, 1 + r(17))],
    () => [list(100000, (i) => i % 2)],
    (a) => a.length / 2,
  );
};
