module.exports = function register(registry) {
  const heights = (r) => Array.from({ length: 1 + r(10) }, () => r(17));
  function lis(a) {
    const tails = [];
    for (const v of a) {
      let l = 0,
        h = tails.length;
      while (l < h) {
        const m = (l + h) >> 1;
        if (tails[m] < v) l = m + 1;
        else h = m;
      }
      tails[l] = v;
    }
    return tails.length;
  }
  function quadratic(a) {
    const d = a.map(() => 1);
    for (let i = 1; i < a.length; i++)
      for (let j = 0; j < i; j++) if (a[j] < a[i]) d[i] = Math.max(d[i], d[j] + 1);
    return Math.max(...d);
  }
  registry['a2z-636'] = {
    name: 'longestIncreasingSubsequence',
    solve: lis,
    oracle: quadratic,
    mutations: {
      unique: (a) => new Set(a).size,
      nondecreasing: (a) => lis(a.map((x, i) => x * (a.length + 1) + i)),
    },
    edge: [[[-1000000]], [[1000000, 1000000]]],
    adversarial: [[[9, 2, 2, 1, 4, 3]]],
    random: (r) => [heights(r).map((v) => v - 8)],
    stress: () => [Array.from({ length: 100000 }, (_, i) => i - 50000)],
    stressOracle: (a) => a.length,
  };
  function circular(a) {
    function line(b) {
      let x = 0,
        y = 0;
      for (const v of b) [x, y] = [y, Math.max(y, x + v)];
      return y;
    }
    return a.length === 1 ? a[0] : Math.max(line(a.slice(1)), line(a.slice(0, -1)));
  }
  function enumerate(a) {
    let best = 0;
    for (let mask = 0; mask < 2 ** a.length; mask++) {
      if (mask & (mask << 1)) continue;
      if (a.length > 1 && mask & 1 && mask & (1 << (a.length - 1))) continue;
      let sum = 0;
      for (let i = 0; i < a.length; i++) if (mask & (1 << i)) sum += a[i];
      best = Math.max(sum, best);
    }
    return best;
  }
  registry['a2z-290'] = {
    name: 'houseRobber',
    solve: circular,
    oracle: enumerate,
    mutations: { linear: (a) => circular([...a, 0]), skipFirst: (a) => circular([...a.slice(1), 0]) },
    edge: [[[1000]], [[0, 0]]],
    adversarial: [[[12, 1, 7, 1, 11]]],
    random: (r) => [heights(r)],
    stress: () => [Array(100000).fill(1000)],
    stressOracle: (a) => Math.floor(a.length / 2) * a[0],
  };
  function jump(a, k) {
    const d = [0];
    for (let i = 1; i < a.length; i++) {
      d[i] = Infinity;
      for (let j = Math.max(0, i - k); j < i; j++) d[i] = Math.min(d[i], d[j] + Math.abs(a[i] - a[j]));
    }
    return d.at(-1);
  }
  function paths(a, k) {
    function visit(i) {
      if (i === a.length - 1) return 0;
      let best = Infinity;
      for (let j = i + 1; j <= i + k && j < a.length; j++)
        best = Math.min(best, Math.abs(a[i] - a[j]) + visit(j));
      return best;
    }
    return visit(0);
  }
  registry['a2z-289'] = {
    name: 'frogJumpWithKDistances',
    solve: jump,
    oracle: paths,
    mutations: { alwaysTwo: (a) => jump(a, 2), direct: (a) => Math.abs(a.at(-1) - a[0]) },
    edge: [[[0], 1]],
    adversarial: [
      [[0, 10, 10, 0], 3],
      [[0, 10, 0], 1],
    ],
    random: (r) => {
      const a = heights(r);
      return [a, 1 + r(a.length)];
    },
    stress: () => [Array.from({ length: 10000 }, (_, i) => i), 10],
    stressOracle: (a) => a.length - 1,
  };
  function fee(a, f) {
    let cash = 0,
      held = -Infinity;
    for (const v of a) [cash, held] = [Math.max(cash, held + v - f), Math.max(held, cash - v)];
    return cash;
  }
  function trades(a, f) {
    function profit(i) {
      let best = 0;
      for (let buy = i; buy < a.length; buy++)
        for (let sell = buy + 1; sell < a.length; sell++)
          best = Math.max(best, a[sell] - a[buy] - f + profit(sell + 1));
      return best;
    }
    return profit(0);
  }
  registry['a2z-305'] = {
    name: 'bestTimeToBuyAndSellStockWithTransactionFees',
    solve: fee,
    oracle: trades,
    mutations: { ignoreFee: (a) => fee(a, 0), chargeOnce: (a, f) => Math.max(0, fee(a, 0) - f) },
    edge: [[[0], 0]],
    adversarial: [[[1, 10, 1, 10], 3]],
    random: (r) => [heights(r), r(11)],
    stress: () => [Array.from({ length: 100000 }, (_, i) => (i % 2) * 10000), 23],
    stressOracle: (a, f) => (a.length / 2) * (10000 - f),
  };
};
