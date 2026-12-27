// Small-input oracles are audit-only. Each construction pairs arguments with an
// independent algebraic answer or an exhaustive witness. Never trust a user program.
const profiles = new Map();
function add(ids, solve, construct) {
  for (const n of [ids].flat()) profiles.set('a2z-' + n, { solve, construct });
}
const range = (n) => Array.from({ length: n }, (_, i) => i);
const sum = (a) => a.reduce((s, x) => s + x, 0);
const asc = (a, b) => a - b;
const copies = (n, x) => Array(n).fill(x);
const reverse = (s) => [...s].reverse().join('');
function subsets(a) {
  return a.reduce((r, x) => r.concat(r.map((s) => [...s, x])), [[]]);
}
function words(a) {
  return Array.from(a).flatMap((_, i) => Array.from(a.slice(i)).map((_, j) => a.slice(i, i + j + 1)));
}
function unique(a) {
  return [...new Set(a)];
}
function groups(a) {
  return unique(a.map((x) => JSON.stringify(x))).map(JSON.parse);
}
add(
  400,
  (a, b) => [...a].sort().join('') === [...b].sort().join(''),
  (t) => {
    const s = 'a'.repeat(t) + 'bbac';
    return [[s, reverse(s) + (t % 2 ? 'a' : '')], t % 2 === 0];
  },
);
add(
  86,
  (a, x) => [a.filter((v) => v <= x).at(-1) ?? -1, a.find((v) => v >= x) ?? -1],
  (t) => [
    [[t, t, t + 4], t + 1],
    [t, t + 4],
  ],
);
add(
  91,
  (n, m) => {
    const x = Math.round(m ** (1 / n));
    return x ** n === m ? x : -1;
  },
  (t) => [[3, t ** 3 + (t % 2)], t % 2 ? -1 : t],
);
add(
  95,
  (n, a, m, k) => {
    for (const day of [...a].sort(asc)) {
      let count = 0,
        streak = 0;
      for (const v of a) {
        streak = v <= day ? streak + 1 : 0;
        if (streak === k) {
          count++;
          streak = 0;
        }
      }
      if (count >= m) return day;
    }
    return -1;
  },
  (t) => [[6, [1, t + 2, 1, 1, t + 2, 1], 2, 2], t + 2],
);
add(
  805,
  (k, b, a) => {
    function cost(i, left) {
      if (i === a.length) return 0;
      if (!left) return Infinity;
      let best = Infinity,
        v = 0;
      for (let j = i; j < a.length; j++) {
        v += a[j];
        best = Math.min(best, Math.max(v, cost(j + 1, left - 1)));
      }
      return best;
    }
    return (cost(0, k) * b) % 10000003;
  },
  (t) => [[2, t, [t, 3 * t, 2 * t]], 4 * t * t],
);
add(
  [69, 68],
  (m, k) => m.flat().includes(k),
  (t) => [
    [
      [
        [t, t + 2],
        [t + 4, t + 6],
      ],
      t + (t % 2 ? 3 : 4),
    ],
    t % 2 === 0,
  ],
);
add(
  877,
  (x, n) => x ** n,
  (t) => {
    const n = (t % 12) + 1;
    return [[-2, -n], 1 / copies(n, -2).reduce((x, y) => x * y)];
  },
);
function parens(n) {
  if (!n) return [''];
  return range(n).flatMap((i) =>
    parens(i).flatMap((a) => parens(n - i - 1).map((b) => '(' + a + ')' + b)),
  );
}
add(876, parens, (t) => {
  const n = 1 + (t % 7);
  return [
    [n],
    range(1 << (2 * n))
      .map((m) =>
        range(n * 2)
          .map((i) => ((m >> i) & 1 ? '(' : ')'))
          .join(''),
      )
      .filter((s) => {
        let d = 0;
        return [...s].every((c) => (d += c === '(' ? 1 : -1) >= 0) && d === 0;
      }),
  ];
});
const masks = (a) => range(2 ** a.length).map((m) => a.filter((_, i) => (m >> i) & 1));
add([878, 142], subsets, (t) => {
  const a = [-t % 10, 10, 1, 3];
  return [[a], masks(a)];
});
add(
  868,
  (a) => groups(subsets(a.sort(asc))),
  (t) => {
    const x = (t % 9) + 1;
    return [[[0, x, x]], [[], [0], [x], [x, x], [0, x], [0, x, x]]];
  },
);
add(
  867,
  (a) => subsets(a).map(sum).sort(asc),
  (t) => [[[t, 2 * t, 4 * t]], range(8).map((i) => i * t)],
);
for (const n of [879, 880, 323, 318, 321, 320, 317, 324]) {
  function solve(a, k) {
    const b = subsets(a).map(sum),
      s = sum(a);
    if (n === 321) return b.includes(s / 2);
    if (n === 320) return Math.min(...b.map((x) => Math.abs(s - 2 * x)));
    if ([317, 324].includes(n)) return b.filter((x) => 2 * x - s === k).length;
    if ([879, 323].includes(n)) return b.includes(k);
    return b.filter((x) => x === k).length;
  }
  add(n, solve, (t) => {
    const a = [t, t, t, 2 * t],
      k = [317, 324].includes(n) ? t : 2 * t;
    if (n === 321) return [[a], false];
    if (n === 320) return [[a], t];
    return [[a, k], [879, 323].includes(n) ? true : 4];
  });
}
add(
  864,
  (a, k) => {
    function rec(i, s) {
      if (!s) return [[]];
      if (i >= a.length || s < 0) return [];
      return rec(i + 1, s).concat(rec(i, s - a[i]).map((r) => [a[i], ...r]));
    }
    return rec(0, k);
  },
  (t) => {
    let x = 2 + (t % 8);
    return [
      [[x, 2 * x], 3 * x],
      [
        [x, x, x],
        [x, 2 * x],
      ],
    ];
  },
);
add(
  865,
  (a, k) => groups(subsets(a.sort(asc)).filter((x) => sum(x) === k)),
  (t) => {
    let x = (t % 8) + 1;
    return [
      [[x, x, 2 * x], 2 * x],
      [[x, x], [2 * x]],
    ];
  },
);
add(
  866,
  (k, n) => subsets(range(9).map((i) => i + 1)).filter((a) => a.length === k && sum(a) === n),
  (t) => {
    const k = 2 + (t % 8);
    return [[k, (k * (k + 1)) / 2], [range(k).map((i) => i + 1)]];
  },
);
const keys = ['', '', 'abc', 'def', 'ghi', 'jkl', 'mno', 'pqrs', 'tuv', 'wxyz'];
add(
  875,
  (s) => [...s].reduce((r, d) => r.flatMap((x) => [...keys[d]].map((c) => x + c)), ['']),
  (t) => {
    let d = 2 + (t % 8);
    return [
      ['7' + d],
      range(4 * keys[d].length).map(
        (i) => 'pqrs'[Math.floor(i / keys[d].length)] + keys[d][i % keys[d].length],
      ),
    ];
  },
);
function partitions(s) {
  if (!s.length) return [[]];
  return range(s.length).flatMap((i) => {
    const a = s.slice(0, i + 1);
    return a === reverse(a) ? partitions(s.slice(i + 1)).map((b) => [a, ...b]) : [];
  });
}
add(871, partitions, (t) => {
  const c = String.fromCharCode(98 + (t % 24));
  return [['a' + c + 'a'], [['a', c, 'a'], ['a' + c + 'a']]];
});
add(
  874,
  (m, s) => {
    function dfs(i, j, k) {
      if (k === s.length) return true;
      if (m[i]?.[j] !== s[k]) return false;
      m[i][j] = null;
      const ok =
        dfs(i + 1, j, k + 1) || dfs(i - 1, j, k + 1) || dfs(i, j + 1, k + 1) || dfs(i, j - 1, k + 1);
      m[i][j] = s[k];
      return ok;
    }
    return m.some((r, i) => r.some((_, j) => dfs(i, j, 0)));
  },
  (t) => {
    let c = String.fromCharCode(66 + (t % 24));
    return [[[['A', c]], 'A' + c + (t % 2 ? 'A' : '')], t % 2 === 0];
  },
);
add(
  869,
  (n, m, e) => {
    const a = [];
    function paint(i) {
      if (i === n) return true;
      for (let c = 1; c <= m; c++) {
        if (e.some(([u, v]) => (u === i && a[v] === c) || (v === i && a[u] === c))) continue;
        a[i] = c;
        if (paint(i + 1)) return true;
        a[i] = 0;
      }
      return false;
    }
    return paint(0);
  },
  (t) => {
    const n = 3 + (t % 7);
    return [[n, 2, range(n).map((i) => [i, (i + 1) % n])], n % 2 === 0];
  },
);
add(
  [359, 355],
  (a, x, v) => {
    if (a.includes(x)) a.splice(a.indexOf(x), 0, v);
    return a;
  },
  (t) => [
    [[t, t + 2, t + 4], t + 4, t + 1],
    [t, t + 2, t + 1, t + 4],
  ],
);
add(
  363,
  (a, v) => a.filter((x) => x !== v),
  (t) => [
    [[t, t + 1, t + 2], t + 1],
    [t, t + 2],
  ],
);
add(
  625,
  (a, b) =>
    [...String(BigInt(a.reverse().join('')) + BigInt(b.reverse().join('')))].reverse().map(Number),
  (t) => {
    let n = (t % 17) + 2;
    return [
      [copies(n, 9), [1]],
      [...copies(n, 0), 1],
    ];
  },
);
add(
  617,
  (a) => [...String(BigInt(a.join('')) + 1n)].map(Number),
  (t) => {
    const n = t + 3;
    return [[copies(n, 9)], [1, ...copies(n, 0)]];
  },
);
add(
  621,
  (a, b, i, j) => a[i] ?? null,
  (t) => [[[t, t + 1, t + 2], [t + 3, t + 2], 2, 1], t + 2],
);
add(
  622,
  (a, i) => a[i] ?? null,
  (t) => [[[t, t + 1, t + 2], t % 2 ? -1 : 2], t % 2 ? null : t + 2],
);
add(
  612,
  (m) => m.flat().sort(asc),
  (t) => [
    [
      [
        [t, t + 3],
        [t + 1, t + 2],
      ],
    ],
    range(4).map((i) => t + i),
  ],
);
add(
  452,
  (a, k) =>
    a.flatMap((v, i) =>
      a
        .slice(i + 1)
        .filter((w) => w + v === k)
        .map((w) => [v, w]),
    ),
  (t) => [
    [[t, t + 1, t + 2, t + 3], 2 * t + 3],
    [
      [t, t + 3],
      [t + 1, t + 2],
    ],
  ],
);
add(
  145,
  (a) => a.filter((v) => a.indexOf(v) === a.lastIndexOf(v)).sort(asc),
  (t) => [[[t, -t, 0, t, t + 1, 0]], [-t, t + 1]],
);
add(
  140,
  (a, b) => Math.min(2147483647, Math.trunc(a / b)),
  (t) => [[-(t * 3 + 2), 3], -t],
);
add(
  543,
  (a) => {
    let f = 0,
      d = 0;
    for (const x of a) {
      if (x === 5) f++;
      else if (x === 10) {
        d++;
        f--;
      } else if (d) {
        d--;
        f--;
      } else f -= 3;
      if (f < 0) return false;
    }
    return true;
  },
  (t) => [[[...copies(t, 5), ...copies(t, 10), 20]], false],
);
add(
  551,
  (a) => {
    a.sort(asc);
    return Math.floor(sum(a.map((v, i) => v * (a.length - 1 - i))) / a.length);
  },
  (t) => [[[3 * t, t, 2 * t]], Math.floor((4 * t) / 3)],
);
add(
  547,
  (jobs) => {
    let p = 0,
      n = 0,
      s = new Set();
    for (const [, d, v] of jobs.sort((a, b) => b[2] - a[2]))
      for (let i = d; i; i--)
        if (!s.has(i)) {
          s.add(i);
          p += v;
          n++;
          break;
        }
    return [n, p];
  },
  (t) => [
    [
      [
        [1, 1, t],
        [2, 2, 2 * t],
        [3, 1, 3 * t],
      ],
    ],
    [2, 5 * t],
  ],
);
add(
  549,
  (a, b) => {
    let end = -1;
    return a
      .map((x, i) => [x, b[i]])
      .sort((x, y) => x[1] - y[1])
      .filter(([l, r]) => {
        if (l <= end) return false;
        end = r;
        return true;
      }).length;
  },
  (t) => [
    [
      [t, t + 1, t + 2],
      [t + 1, t + 2, t + 3],
    ],
    2,
  ],
);
add(
  550,
  (a) => {
    let end = -1;
    return a
      .sort((a, b) => a[1] - b[1])
      .filter(([l, r]) => {
        if (l < end) return true;
        end = r;
        return false;
      }).length;
  },
  (t) => [
    [
      [
        [t, t + 2],
        [t + 2, t + 3],
        [t, t + 3],
      ],
    ],
    1,
  ],
);
add(
  546,
  (a, x) => {
    const r = [];
    for (const [l, h] of [...a, x].sort((a, b) => a[0] - b[0])) {
      if (r.length && l <= r.at(-1)[1]) r.at(-1)[1] = Math.max(h, r.at(-1)[1]);
      else r.push([l, h]);
    }
    return r;
  },
  (t) => [
    [
      [
        [t, t + 2],
        [t + 4, t + 7],
      ],
      [t + 2, t + 4],
    ],
    [[t, t + 7]],
  ],
);
add(
  548,
  (a, b) => Math.max(...a.map((x) => a.filter((v, i) => v <= x && b[i] >= x).length)),
  (t) => [
    [
      [900 + t, 910 + t],
      [910 + t, 915 + t],
    ],
    2,
  ],
);
add(
  544,
  (a) => {
    const b = a.map(() => 1);
    for (let i = 1; i < a.length; i++) if (a[i] > a[i - 1]) b[i] = b[i - 1] + 1;
    for (let i = a.length - 2; i >= 0; i--) if (a[i] > a[i + 1]) b[i] = Math.max(b[i], b[i + 1] + 1);
    return sum(b);
  },
  (t) => [[[t, t + 1, t + 1, t]], 6],
);
add(
  595,
  (a) => {
    let d = [0];
    for (let i = 1; i < a.length; i++) d[i] = 1 + Math.min(...d.filter((_, j) => j + a[j] >= i));
    return d.at(-1);
  },
  (t) => [[copies(t + 3, 2)], Math.ceil((t + 2) / 2)],
);
add(
  928,
  (s, k) =>
    Math.max(
      ...words(s)
        .filter((x) => unique([...x]).length <= k)
        .map((x) => x.length),
    ),
  (t) => [['a'.repeat(t) + 'bc', 2], t + 1],
);
add(
  927,
  (s, k) =>
    Math.max(
      ...words(s)
        .filter((x) => [...x].some((c) => [...x].filter((v) => v !== c).length <= k))
        .map((x) => x.length),
    ),
  (t) => [['A'.repeat(t) + 'BC', 1], t + 1],
);
add(
  931,
  (s, p) =>
    words(s)
      .filter((x) => [...p].every((c) => x.split(c).length >= p.split(c).length))
      .sort((a, b) => a.length - b.length)[0] ?? '',
  (t) => {
    const x = 'a' + 'b'.repeat(t) + 'a';
    return [[x, 'aa'], x];
  },
);
add(
  925,
  (s) => words(s).filter((x) => unique([...x]).length === 3).length,
  (t) => [['a'.repeat(t) + 'bc'], t],
);
for (const [id, name] of Object.entries({
  390: 'ArrayStack',
  387: 'ArrayQueue',
  392: 'QueueStack',
  389: 'StackQueue',
  391: 'LinkedListStack',
  388: 'LinkedListQueue',
})) {
  const fifo = name.endsWith('Queue');
  add(
    +id,
    (ops, args) => {
      const a = [];
      return ops.map((op, i) => {
        if (op === 'push') {
          a.push(args[i][0]);
          return null;
        }
        if (op === 'isEmpty') return !a.length;
        if (op === 'pop') return fifo ? a.shift() : a.pop();
        if (op === 'top' || op === 'peek') return fifo ? a[0] : a.at(-1);
        return null;
      });
    },
    (t) => [
      [
        [name, 'push', 'push', 'pop', fifo ? 'peek' : 'top', 'pop', 'isEmpty'],
        [[], [t], [t + 1], [], [], [], []],
      ],
      [null, null, null, fifo ? t : t + 1, fifo ? t + 1 : t, fifo ? t + 1 : t, true],
    ],
  );
}
add(
  966,
  (s) => {
    while (/(\(\)|\[\]|\{\})/.test(s)) s = s.replace(/\(\)|\[\]|\{\}/g, '');
    return !s;
  },
  (t) => [['('.repeat(t) + '[{]}' + ')'.repeat(t)], false],
);
for (const id of [968, 969])
  add(
    id,
    (a) =>
      a.map(
        (x, i) => [...a.slice(i + 1), ...(id === 969 ? a.slice(0, i) : [])].find((v) => v > x) ?? -1,
      ),
    (t) => [[[t + 1, t, t, t + 2, t]], [t + 2, t + 2, t + 2, -1, id === 969 ? t + 1 : -1]],
  );
add(
  967,
  (a) => {
    let i = 0;
    while (i < a.length - 1) {
      if (a[i] > 0 && a[i + 1] < 0) {
        const x = a[i] + a[i + 1];
        if (x === 0) a.splice(i, 2);
        else a.splice(x > 0 ? i + 1 : i, 1);
        i = Math.max(0, i - 1);
      } else i++;
    }
    return a;
  },
  (t) => [[[t, 1, -1, -t, t + 1]], [t + 1]],
);
add(
  971,
  (a) => sum(words(a).map((x) => Math.min(...x))) % 1000000007,
  (t) => [[copies(t + 2, 3)], (3 * (t + 2) * (t + 3)) / 2],
);
add(
  972,
  (a) => sum(words(a).map((x) => Math.max(...x) - Math.min(...x))),
  (t) => [[[t, -t, t]], 6 * t],
);
add(
  970,
  (s, k) => {
    let r = [];
    for (const c of s) {
      while (k && r.length && r.at(-1) > c) {
        r.pop();
        k--;
      }
      r.push(c);
    }
    return (
      r
        .slice(0, r.length - k)
        .join('')
        .replace(/^0+/, '') || '0'
    );
  },
  (t) => [['1' + '0'.repeat(t) + '2', 1], '2'],
);
add(
  958,
  (ops, args) => {
    const a = [];
    return ops.map((op, i) => {
      if (op === 'push') a.push(args[i][0]);
      if (op === 'pop') a.pop();
      if (op === 'getMin') return Math.min(...a);
      if (op === 'top') return a.at(-1);
      return null;
    });
  },
  (t) => [
    [
      ['MinStack', 'push', 'push', 'push', 'pop', 'getMin', 'pop', 'getMin'],
      [[], [t], [-t], [-t], [], [], [], []],
    ],
    [null, null, null, null, null, -t, null, t],
  ],
);
add(
  963,
  (a, k) => a.slice(k - 1).map((_, i) => Math.max(...a.slice(i, i + k))),
  (t) => [
    [[t, t, -t, -t, t], 2],
    [t, t, -t, t],
  ],
);
add(
  964,
  (n, a) =>
    a.map((v, i) => {
      let j = i;
      while (j > 0 && a[j - 1] <= v) j--;
      return i - j + 1;
    }),
  (t) => [
    [4, [t, t, t + 1, t]],
    [1, 2, 3, 1],
  ],
);
add(
  957,
  (a) => a.findIndex((row, i) => row.every((v, j) => i === j || (!v && a[j][i]))),
  (t) => {
    const n = (t % 7) + 3,
      k = t % n;
    return [[range(n).map((i) => range(n).map((j) => +(i !== k && j === k)))], k];
  },
);
add(
  961,
  (capacity, ops) => {
    const map = new Map();
    return ops.map(([op, k, v]) => {
      if (op === 2 && !map.has(k)) return -1;
      if (op === 2) v = map.get(k);
      map.delete(k);
      map.set(k, v);
      if (map.size > capacity) map.delete(map.keys().next().value);
      return op === 2 ? v : null;
    });
  },
  (t) => [
    [
      2,
      [
        [1, 1, t],
        [1, 2, 7],
        [2, 1],
        [1, 3, 9],
        [2, 2],
        [2, 1],
      ],
    ],
    [null, null, t, null, -1, t],
  ],
);
module.exports = { profiles, add, range, sum, asc, copies, subsets, unique, words, reverse, partitions };

function tree(a) {
  if (!a.length || a[0] == null) return null;
  const q = [{ v: a[0] }];
  let i = 1;
  for (const u of q)
    for (const k of ['l', 'r']) {
      const v = a[i++];
      if (v != null) {
        u[k] = { v };
        q.push(u[k]);
      }
    }
  return q[0];
}
function encode(root) {
  const q = [root],
    out = [];
  for (const u of q) {
    out.push(u?.v ?? null);
    if (u) q.push(u.l, u.r);
  }
  while (out.length && out.at(-1) == null) out.pop();
  return out;
}
function order(u, n) {
  if (!u) return [];
  const a = [order(u.l, n), order(u.r, n)];
  a.splice(n, 0, [u.v]);
  return a.flat();
}
function pairsTree(a) {
  const q = [[tree(a), 0, 0, 0]],
    rows = [];
  for (const [u, x, y, w] of q)
    if (u) {
      rows.push({ x, y, w, v: u.v });
      q.push([u.l, x - 1, y + 1, w * 2], [u.r, x + 1, y + 1, 2 * w + 1]);
    }
  return rows;
}
function treePaths(u) {
  if (!u) return [];
  if (!u.l && !u.r) return [[u.v]];
  return [...treePaths(u.l), ...treePaths(u.r)].map((p) => [u.v, ...p]);
}
const bst = (t) => [t + 4, t + 2, t + 6, t + 1, t + 3, t + 5, t + 7];
const chain = (t) => [t, null, t + 1, null, t + 2, null, t + 3];
add(
  136,
  (a) => [1, 0, 2].map((n) => order(tree(a), n)),
  (t) => [
    [chain(t)],
    [range(4).map((i) => i + t), range(4).map((i) => i + t), range(4).map((i) => t + 3 - i)],
  ],
);
for (const n of [127, 130, 132])
  add(
    n,
    (a) => {
      let best = -Infinity,
        balanced = true,
        span = 0;
      function walk(u) {
        if (!u) return 0;
        const l = walk(u.l),
          r = walk(u.r);
        if (Math.abs(l - r) > 1) balanced = false;
        span = Math.max(span, l + r);
        best = Math.max(best, u.v + Math.max(0, l) + Math.max(0, r));
        return n === 132 ? u.v + Math.max(0, l, r) : 1 + Math.max(l, r);
      }
      walk(tree(a));
      return n === 127 ? balanced : n === 130 ? span : best;
    },
    (t) => (n === 132 ? [[[-t, -t - 1, -t - 2]], -t] : [[chain(t)], n === 127 ? false : 3]),
  );
add(
  128,
  (a) => {
    function same(l, r) {
      return !l || !r ? l === r : l.v === r.v && same(l.l, r.r) && same(l.r, r.l);
    }
    const root = tree(a);
    return same(root, root);
  },
  (t) => [[[t, 1, 1, 2, null, t % 2 ? 2 : null, t % 2 ? null : 2]], t % 2 === 0],
);
add(
  185,
  (a) => {
    function ok(u) {
      return !u || (!u.l && !u.r) || (u.v === (u.l?.v || 0) + (u.r?.v || 0) && ok(u.l) && ok(u.r));
    }
    return ok(tree(a));
  },
  (t) => [[[3 * t, t, 2 * t, t + 1]], false],
);
add(
  116,
  (a) => {
    let u = tree(a);
    if (!u) return [];
    if (!u.l && !u.r) return [u.v];
    function side(v, left) {
      let b = [];
      while (v && (v.l || v.r)) {
        b.push(v.v);
        v = left ? v.l || v.r : v.r || v.l;
      }
      return b;
    }
    return [
      u.v,
      ...side(u.l, true),
      ...treePaths(u).map((p) => p.at(-1)),
      ...side(u.r, false).reverse(),
    ];
  },
  (t) => [[bst(t)], [4, 2, 1, 3, 5, 7, 6].map((i) => i + t)],
);
for (const n of [125, 124, 115])
  add(
    n,
    (a) => {
      const rows = pairsTree(a);
      return unique(rows.map((r) => r.x))
        .sort(asc)
        .map((x) => {
          const col = rows.filter((r) => r.x === x);
          return n === 125
            ? col.sort((a, b) => a.y - b.y || a.v - b.v).map((r) => r.v)
            : col.at(n === 124 ? 0 : -1).v;
        });
    },
    (t) => [
      [bst(t)],
      n === 125
        ? [[t + 1], [t + 2], [t + 4, t + 3, t + 5], [t + 6], [t + 7]]
        : [1, 2, n === 124 ? 4 : 5, 6, 7].map((i) => i + t),
    ],
  );
add(
  122,
  (a) => treePaths(tree(a)),
  (t) => [
    [[t, t + 1, t + 2, null, t + 3]],
    [
      [t, t + 1, t + 3],
      [t, t + 2],
    ],
  ],
);
for (const n of [118, 106])
  add(
    n,
    (a, x, y) => {
      function lca(u) {
        if (!u || u.v === x || u.v === y) return u;
        const l = lca(u.l),
          r = lca(u.r);
        return l && r ? u : l || r;
      }
      const v = lca(tree(a)).v;
      return n === 118 ? v : [v];
    },
    (t) => [[bst(t), t + 1, t + 3], n === 118 ? t + 2 : [t + 2]],
  );
add(
  119,
  (a) => {
    const levels = [];
    for (const { w, y } of pairsTree(a)) (levels[y] ??= []).push(w);
    return Math.max(...levels.map((v) => v.at(-1) - v[0] + 1));
  },
  (t) => [[[t, 2, 3, 4, null, null, 5, 6, null, null, 7]], 8],
);
for (const n of [121, 120])
  add(
    n,
    (a, x, k) => {
      const g = new Map();
      function build(u, p) {
        if (!u) return;
        g.set(
          u.v,
          [p, u.l, u.r].filter(Boolean).map((v) => v.v),
        );
        build(u.l, u);
        build(u.r, u);
      }
      build(tree(a));
      let q = [x],
        d = 0,
        seen = new Set(q);
      while (q.length) {
        if (n === 121 && d === k) return q;
        const next = q.flatMap((v) => g.get(v)).filter((v) => !seen.has(v));
        next.forEach((v) => seen.add(v));
        q = next;
        d++;
      }
      return n === 121 ? [] : d - 1;
    },
    (t) => (n === 121 ? [[bst(t), t + 1, 3], [t + 6]] : [[bst(t), t + 1], 4]),
  );
add(
  486,
  (a) =>
    order(tree(a), 0)
      .flatMap((x) => [x, null])
      .slice(0, -1),
  (t) => [[[t, t + 1, t + 2]], [t, null, t + 1, null, t + 2]],
);
add(
  111,
  (a, b) => (a === 2) !== (b === 2),
  (t) => [[1 + (t % 3), 1 + (Math.floor(t / 3) % 3)], (t % 3 === 1) !== (Math.floor(t / 3) % 3 === 1)],
);
for (const n of [110, 109])
  add(
    n,
    (p, a) => {
      function build(inorder) {
        if (!inorder.length) return;
        const v = n === 110 ? p.shift() : p.pop(),
          m = inorder.indexOf(v);
        if (m < 0) throw Error();
        const node = { v };
        if (n === 110) {
          node.l = build(inorder.slice(0, m));
          node.r = build(inorder.slice(m + 1));
        } else {
          node.r = build(inorder.slice(m + 1));
          node.l = build(inorder.slice(0, m));
        }
        return node;
      }
      return encode(build(a));
    },
    (t) => [
      [
        (n === 110 ? [4, 2, 1, 3, 6, 5, 7] : [1, 3, 2, 5, 7, 6, 4]).map((i) => i + t),
        range(7).map((i) => i + t + 1),
      ],
      bst(t),
    ],
  );
add(
  112,
  (a) => encode(tree(a)),
  (t) => [[chain(t)], chain(t)],
);
add(
  108,
  (a, x) => {
    let u = tree(a);
    while (u && u.v !== x) u = x < u.v ? u.l : u.r;
    return encode(u);
  },
  (t) => [
    [bst(t), t + 6],
    [t + 6, t + 5, t + 7],
  ],
);
for (const n of [107, 103])
  add(
    n,
    (a, x) => {
      const b = order(tree(a), 1).filter((v) => n === 107 || v !== x);
      return [b.filter((v) => v <= x).at(-1) ?? -1, b.find((v) => v >= x) ?? -1];
    },
    (t) => [[bst(t), t + 4], n === 107 ? [t + 4, t + 4] : [t + 3, t + 5]],
  );
function insert(u, v) {
  if (!u) return { v };
  let k = v < u.v ? 'l' : 'r';
  u[k] = insert(u[k], v);
  return u;
}
add(
  104,
  (a, v) => encode(insert(tree(a), v)),
  (t) => [
    [[t + 4, t + 2, t + 6], t + 5],
    [t + 4, t + 2, t + 6, null, null, t + 5],
  ],
);
add(
  101,
  (a) => encode(a.reduce(insert, null)),
  (t) => [[[4, 2, 1, 3, 6, 5, 7].map((i) => t + i)], bst(t)],
);
add(
  105,
  (a, k) => {
    const b = order(tree(a), 1);
    return [b[k - 1], b.at(-k)];
  },
  (t) => [
    [bst(t), 3],
    [t + 3, t + 5],
  ],
);
add(
  96,
  (ops, a) => {
    const b = order(tree(a), 1);
    return ops.slice(1).map((op) => (op === 'next' ? b.shift() : !!b.length));
  },
  (t) => [
    [['BSTIterator', 'hasNext', 'next', 'next', 'hasNext'], bst(t)],
    [true, t + 1, t + 2, true],
  ],
);
add(
  97,
  (a) => {
    let u = tree(a),
      b = order(u, 1).sort(asc);
    function fix(v) {
      if (!v) return;
      fix(v.l);
      v.v = b.shift();
      fix(v.r);
    }
    fix(u);
    return encode(u);
  },
  (t) => {
    const b = bst(t);
    [b[3], b[6]] = [b[6], b[3]];
    return [[b], bst(t)];
  },
);
add(
  98,
  (a) => {
    function size(u) {
      if (!u) return 0;
      const b = order(u, 1);
      return b.every((x, i) => !i || b[i - 1] < x) ? b.length : Math.max(size(u.l), size(u.r));
    }
    return size(tree(a));
  },
  (t) => [[[t + 4, t + 2, t + 6, t + 1, t + 5]], 3],
);
add(
  571,
  (a) => a.every((v, i) => !i || a[(i - 1) >> 1] <= v),
  (t) => [[[t, t + 1, t + 2, t]], false],
);
add(
  578,
  (a, k) => a.sort((x, y) => y - x)[k - 1],
  (t) => [[[t, t, t + 1, t - 1], 3], t],
);
add(
  567,
  (ops, args) => {
    const [k, a] = args[0];
    return [
      null,
      ...args.slice(1).map(([v]) => {
        a.push(v);
        return a.sort((x, y) => y - x)[k - 1];
      }),
    ];
  },
  (t) => [
    [
      ['KthLargest', 'add', 'add', 'add'],
      [[2, [t, t + 2]], [t + 3], [t + 3], [t]],
    ],
    [null, t + 2, t + 3, t + 3],
  ],
);

const edges = (n) => range(n - 1).map((i) => [i, i + 1]);
const undirected = (n, e) =>
  range(n).map((i) => e.filter((x) => x.includes(i)).map(([u, v]) => (u === i ? v : u)));
const neighbors = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
function reach(adj, s) {
  const q = [s],
    seen = new Set(q);
  for (const i of q)
    for (const j of adj[i])
      if (!seen.has(j)) {
        seen.add(j);
        q.push(j);
      }
  return q;
}
function components(adj) {
  const seen = new Set();
  let count = 0;
  for (const i of range(adj.length))
    if (!seen.has(i)) {
      count++;
      reach(adj, i).forEach((v) => seen.add(v));
    }
  return count;
}
function paintGrid(m, i, j, target, value, dirs = neighbors) {
  const q = [[i, j]],
    seen = new Set();
  if (target === value) return [];
  for (const [x, y] of q) {
    if (m[x]?.[y] !== target) continue;
    m[x][y] = value;
    seen.add(x + ',' + y);
    for (const [u, v] of dirs) q.push([x + u, y + v]);
  }
  return [...seen].map((s) => s.split(',').map(Number));
}
const square = (n, fn) => range(n).map((i) => range(n).map((j) => fn(i, j)));
add(
  529,
  (n, e) => {
    const g = undirected(n, e),
      a = [];
    function dfs(i) {
      if (a.includes(i)) return;
      a.push(i);
      g[i].forEach(dfs);
    }
    dfs(0);
    return [a, reach(g, 0)];
  },
  (t) => {
    const n = t + 4;
    return [
      [n, edges(n)],
      [range(n), range(n)],
    ];
  },
);
add(
  528,
  (n, e) => components(undirected(n, e)),
  (t) => [[t + 5, edges(t + 2)], 4],
);
add(
  535,
  (m) => components(m.map((r) => range(r.length).filter((j) => r[j]))),
  (t) => [[square(t + 2, (i, j) => +(i % 2 === j % 2))], 2],
);
add(
  534,
  (m) => {
    let count = 0;
    for (const i of range(m.length))
      for (const j of range(m[i].length))
        if (m[i][j] === '1') {
          count++;
          paintGrid(m, i, j, '1', '0', [...neighbors, [1, 1], [1, -1], [-1, 1], [-1, -1]]);
        }
    return count;
  },
  (t) => [[square(t + 3, (i, j) => String(+(i === j)))], 1],
);
add(
  531,
  (m, i, j, v) => {
    paintGrid(m, i, j, m[i][j], v);
    return m;
  },
  (t) => [
    [square(t + 2, (i, j) => +(i === j)), 0, 0, 2],
    square(t + 2, (i, j) => (i + j === 0 ? 2 : +(i === j))),
  ],
);
for (const n of [533, 537])
  add(
    n,
    (m) => {
      const x = n === 533 ? 1 : 'O',
        v = n === 533 ? 0 : 'T';
      for (let i = 0; i < m.length; i++)
        for (let j = 0; j < m[i].length; j++)
          if (!i || !j || i === m.length - 1 || j === m[0].length - 1) paintGrid(m, i, j, x, v);
      return n === 533 ? sum(m.flat()) : m.map((r) => r.map((c) => (c === 'T' ? 'O' : 'X')));
    },
    (t) => {
      const d = 3 + (t % 10);
      return n === 533
        ? [[square(d, (i, j) => +(i === j))], d - 2]
        : [
            [square(d, (i, j) => (i === j ? 'O' : 'X'))],
            square(d, (i, j) => (i === j && (i === 0 || i === d - 1) ? 'O' : 'X')),
          ];
    },
  );
add(
  536,
  (m) => {
    let minutes = 0;
    while (m.flat().includes(1)) {
      const next = [];
      m.forEach((r, i) =>
        r.forEach((x, j) => {
          if (x === 1 && neighbors.some(([a, b]) => m[i + a]?.[j + b] === 2)) next.push([i, j]);
        }),
      );
      if (!next.length) return -1;
      for (const [i, j] of next) m[i][j] = 2;
      minutes++;
    }
    return minutes;
  },
  (t) => [[[[2, ...copies(t + 1, 1)]]], t + 1],
);
add(
  530,
  (m) => {
    const sources = m.flatMap((r, i) => r.flatMap((x, j) => (x ? [[i, j]] : [])));
    return m.map((r, i) =>
      r.map((_, j) => Math.min(...sources.map(([x, y]) => Math.abs(x - i) + Math.abs(y - j)))),
    );
  },
  (t) => [[square((t % 8) + 3, (i, j) => +(i === j))], square((t % 8) + 3, (i, j) => Math.abs(i - j))],
);
add(
  532,
  (m) => {
    const s = new Set();
    m.forEach((row, i) =>
      row.forEach((x, j) => {
        if (x) s.add(JSON.stringify(paintGrid(m, i, j, 1, 0).map(([a, b]) => [a - i, b - j])));
      }),
    );
    return s.size;
  },
  (t) => [
    [
      [
        [1, 1, ...copies(t, 0), 1, 1],
        [1, 0, ...copies(t, 0), 0, 1],
      ],
    ],
    2,
  ],
);
add(
  501,
  (n, g) => sum(g.map((x) => x.length)) / 2 > n - components(g),
  (t) => {
    const n = t + 4;
    return [[n, undirected(n, [...edges(n - 1), [0, 2]])], true];
  },
);
add(
  499,
  (n, e) => {
    const g = undirected(n, e),
      color = [];
    for (let i = 0; i < n; i++)
      if (color[i] === undefined) {
        color[i] = 0;
        for (const u of reach(g, i))
          for (const v of g[u]) {
            if (color[v] === color[u]) return false;
            color[v] = 1 - color[u];
          }
      }
    return true;
  },
  (t) => {
    let n = t + 3;
    return [[n, edges(n).concat([[0, n - 1]])], n % 2 === 0];
  },
);
function safe(n, g) {
  const valid = new Set();
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) if (g[i].every((v) => valid.has(v))) valid.add(i);
  return [...valid].sort(asc);
}
for (const n of [500, 506, 498])
  add(
    n,
    (v, g) => {
      if (n === 498) {
        const r = g.map((_, i) => reach(g, i));
        return r.filter((a, i) => !a.some((j) => j < i && r[j].includes(i))).length;
      }
      const a = safe(v, g);
      return n === 500 ? a.length !== v : a;
    },
    (t) => {
      const m = t + 4,
        g = range(m).map((i) => (i === m - 1 ? [] : i === m - 2 ? [0] : [i + 1]));
      return [[m, g], n === 500 ? true : n === 506 ? [m - 1] : 2];
    },
  );
for (const id of [504, 505])
  add(
    id,
    (n, e) => {
      const a = [];
      while (a.length < n) {
        const i = range(n).find((j) => !a.includes(j) && e.every(([u, v]) => u !== j || a.includes(v)));
        if (i == null) return id === 504 ? false : [];
        a.push(i);
      }
      return id === 504 ? true : a;
    },
    (t) => {
      const n = t + 3;
      return [[n, edges(n)], id === 504 ? true : range(n).reverse()];
    },
  );
add(
  503,
  (n, k, words) => {
    const letters = range(k).map((i) => String.fromCharCode(97 + i)),
      e = [];
    for (let i = 1; i < n; i++) {
      const j = [...words[i]].findIndex((c, j) => words[i - 1][j] && words[i - 1][j] !== c);
      if (j >= 0) e.push([words[i - 1][j], words[i][j]]);
    }
    let s = '';
    while (letters.length) {
      const j = letters.findIndex((c) => e.every(([u, v]) => v !== c || s.includes(u)));
      if (j < 0) return '';
      s += letters.splice(j, 1)[0];
    }
    return s;
  },
  (t) => {
    const s = 'abcdefghijklmnopqrstuvwxyz'.slice(0, 4 + (t % 16));
    return [[s.length, s.length, [...reverse(s)]], reverse(s)];
  },
);
function dist(n, edges, s, dual = false) {
  const d = range(n).map(() => Infinity);
  d[s] = 0;
  for (let k = 1; k < n; k++)
    for (const [u, v, w = 1] of edges) {
      d[v] = Math.min(d[v], d[u] + w);
      if (dual) d[u] = Math.min(d[u], d[v] + w);
    }
  return d;
}
for (const id of [507, 508, 520, 518])
  add(
    id,
    (n, a, b) => {
      const g = id === 507 || id === 508 ? b : a;
      const d = dist(n, g, id === 507 || id === 508 ? 0 : b, id === 508 || id === 520);
      if (id === 518 && g.some(([u, v, w]) => d[u] + w < d[v])) return [-1];
      return d.map((x) => (Number.isFinite(x) ? x : id === 518 ? 1e9 : -1));
    },
    (t) => {
      const n = t + 4,
        w = id === 508 ? 1 : 3;
      const g = edges(n).map((e) => (id === 508 ? e : [...e, w]));
      return [id === 507 || id === 508 ? [n, n - 1, g] : [n, g, 0], range(n).map((i) => i * w)];
    },
  );
function ladder(start, end, words) {
  let q = [[start]];
  const seen = new Set([start]);
  while (q.length) {
    const result = q.filter((a) => a.at(-1) === end);
    if (result.length) return result;
    q = q.flatMap((a) =>
      words
        .filter((w) => !seen.has(w) && [...w].filter((x, i) => x !== a.at(-1)[i]).length === 1)
        .map((w) => [...a, w]),
    );
    q.forEach((a) => seen.add(a.at(-1)));
  }
  return [];
}
for (const id of [509, 510])
  add(
    id,
    (a, b, c) => (id === 509 ? ladder(b, c, a)[0]?.length || 0 : ladder(a, b, c)),
    (t) => {
      const n = 3 + (t % 8),
        p = range(n + 1).map((i) => 'b'.repeat(i) + 'a'.repeat(n - i));
      return [
        id === 509 ? [p.slice(1), p[0], p[n]] : [p[0], p[n], p.slice(1)],
        id === 509 ? n + 1 : [p],
      ];
    },
  );
add(
  527,
  (m, s, d) => {
    let q = [s];
    for (let k = 0; q.length; k++) {
      const next = [];
      for (const [i, j] of q) {
        if (m[i]?.[j] !== 1) continue;
        if (i === d[0] && j === d[1]) return k;
        m[i][j] = 0;
        for (const [x, y] of neighbors) next.push([i + x, j + y]);
      }
      q = next;
    }
    return -1;
  },
  (t) => {
    const n = 3 + (t % 8);
    return [[square(n, () => 1), [0, 0], [n - 1, n - 1]], 2 * n - 2];
  },
);
add(
  525,
  (m) => {
    const d = m.map((r) => r.map(() => Infinity));
    d[0][0] = 0;
    for (let k = 0; k < m.flat().length; k++)
      m.forEach((r, i) =>
        r.forEach((v, j) => {
          for (const [a, b] of neighbors)
            if (m[i + a]?.[j + b] != null)
              d[i][j] = Math.min(d[i][j], Math.max(d[i + a][j + b], Math.abs(v - m[i + a][j + b])));
        }),
      );
    return d.at(-1).at(-1);
  },
  (t) => [
    [
      [
        [1, t + 1, 1],
        [1, t + 1, 1],
      ],
    ],
    t,
  ],
);
add(
  519,
  (n, e, s, d, k) => {
    let a = range(n).map((i) => (i === s ? 0 : Infinity));
    while (k-- >= 0) {
      const b = a.slice();
      for (const [u, v, w] of e) b[v] = Math.min(b[v], a[u] + w);
      a = b;
    }
    return a[d] === Infinity ? -1 : a[d];
  },
  (t) => [
    [
      3,
      [
        [0, 1, 1],
        [1, 2, 1],
        [0, 2, t + 4],
      ],
      0,
      2,
      0,
    ],
    t + 4,
  ],
);
add(
  523,
  (a, x, y) => {
    const q = [x],
      d = new Map([[x, 0]]);
    for (const v of q) {
      if (v === y) return d.get(v);
      for (const f of a) {
        const w = (v * f) % 100000;
        if (!d.has(w)) {
          d.set(w, 1 + d.get(v));
          q.push(w);
        }
      }
    }
    return -1;
  },
  (t) => [[[2, 3], t, 6 * t], 2],
);
add(
  524,
  (n, m, e) => {
    const d = dist(n, e, 0, true),
      ways = [1];
    for (const i of range(n).sort((a, b) => d[a] - d[b]))
      if (i)
        ways[i] = sum(
          e
            .filter(([u, v, w]) => (u === i && d[v] + w === d[i]) || (v === i && d[u] + w === d[i]))
            .map(([u, v]) => ways[u === i ? v : u]),
        );
    return ways[n - 1];
  },
  (t) => [
    [
      4,
      4,
      [
        [0, 1, t],
        [0, 2, t],
        [1, 3, 2],
        [2, 3, 2],
      ],
    ],
    2,
  ],
);
add(
  522,
  (m) => {
    let a = m.map((r) => r.map((x) => (x === -1 ? Infinity : x)));
    for (let k = 0; k < a.length; k++) a = a.map((r) => r.map((v, j) => Math.min(v, r[k] + a[k][j])));
    return a.map((r) => r.map((v) => (v === Infinity ? -1 : v)));
  },
  (t) => [
    [
      [
        [0, t, -1],
        [-1, 0, t],
        [-1, -1, 0],
      ],
    ],
    [
      [0, t, 2 * t],
      [-1, 0, t],
      [-1, -1, 0],
    ],
  ],
);
add(
  521,
  (n, m, e, k) => {
    const a = range(n).map((i) => dist(n, e, i, true).filter((x) => x <= k).length);
    return a.lastIndexOf(Math.min(...a));
  },
  (t) => [
    [
      3,
      2,
      [
        [0, 1, t],
        [1, 2, t],
      ],
      t,
    ],
    2,
  ],
);
add(
  516,
  (ops, args) => {
    let a = range(args[0][0] + 1);
    return ops.map((op, i) => {
      if (!i) return null;
      const [x, y] = args[i];
      if (op === 'find') return a[x] === a[y];
      a = a.map((v) => (v === a[x] ? a[y] : v));
      return null;
    });
  },
  (t) => [
    [
      ['DisjointSet', 'unionByRank', 'unionBySize', 'find', 'find'],
      [[t + 4], [0, 1], [1, t + 2], [0, t + 2], [t + 1, 0]],
    ],
    [null, null, null, true, false],
  ],
);
add(
  517,
  (n, g) => {
    let s = new Set([0]),
      ans = 0;
    while (s.size < n) {
      const edge = [...s]
        .flatMap((v) => g[v])
        .filter(([x]) => !s.has(x))
        .sort((a, b) => a[1] - b[1])[0];
      if (!edge) return -1;
      s.add(edge[0]);
      ans += edge[1];
    }
    return ans;
  },
  (t) => [
    [
      3,
      [
        [
          [1, t],
          [2, 3 * t],
        ],
        [
          [0, t],
          [2, t],
        ],
        [
          [0, 3 * t],
          [1, t],
        ],
      ],
    ],
    2 * t,
  ],
);
add(
  515,
  (n, g) => (g.length < n - 1 ? -1 : components(undirected(n, g)) - 1),
  (t) => [[t + 4, [...edges(t + 3), [0, 2]]], 1],
);
add(
  514,
  (m, n, k, ops) => {
    const a = [];
    return ops.map(([x, y]) => {
      if (!a.some(([u, v]) => u === x && v === y)) a.push([x, y]);
      return components(
        a.map(([u, v]) =>
          range(a.length).filter((i) => Math.abs(a[i][0] - u) + Math.abs(a[i][1] - v) === 1),
        ),
      );
    });
  },
  (t) => [
    [
      t + 2,
      3,
      4,
      [
        [t, 0],
        [t, 2],
        [t, 1],
        [t, 1],
      ],
    ],
    [1, 2, 1, 1],
  ],
);
add(
  512,
  (m) => {
    const n = m.length;
    let best = 0;
    for (const i of range(n))
      for (const j of range(n))
        if (!m[i][j]) {
          let a = structuredClone(m);
          a[i][j] = 1;
          best = Math.max(best, paintGrid(a, i, j, 1, 0).length);
        }
    return best || n * n;
  },
  (t) => {
    const n = (t % 6) + 3;
    return [[square(n, (i, j) => +(i === j))], 3];
  },
);
add(
  513,
  (n, a) => n - components(a.map(([x, y]) => range(n).filter((i) => a[i][0] === x || a[i][1] === y))),
  (t) => [
    [
      4,
      [
        [t, 0],
        [t, 1],
        [t + 1, 1],
        [t + 2, 2],
      ],
    ],
    2,
  ],
);
add(
  497,
  (n, g) =>
    g
      .filter(
        (e, i) =>
          components(
            undirected(
              n,
              g.filter((_, j) => i !== j),
            ),
          ) > 1,
      )
      .map((e) => e.sort(asc))
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]),
  (t) => [[t + 4, edges(t + 4)], edges(t + 4)],
);
add(
  496,
  (n, g) => {
    const a = range(n).filter(
      (i) =>
        components(g.map((row, j) => (i === j ? [] : row.filter((x) => x !== i)))) > components(g) + 1,
    );
    return a.length ? a : [-1];
  },
  (t) => [[t + 4, undirected(t + 4, edges(t + 4))], range(t + 2).map((i) => i + 1)],
);

add(
  292,
  (m) => {
    let a = [0, 0, 0];
    for (const row of m) a = row.map((x, i) => x + Math.max(...a.filter((_, j) => i !== j)));
    return Math.max(...a);
  },
  (t) => [
    [
      [
        [t, 1, 1],
        [t, 1, 1],
        [t, 1, 1],
      ],
    ],
    2 * t + 1,
  ],
);
function pathsGrid(m) {
  const dp = copies(m[0].length, 0);
  dp[0] = 1;
  for (const r of m) r.forEach((v, i) => (dp[i] = v ? 0 : dp[i] + (dp[i - 1] || 0)));
  return dp.at(-1);
}
add(
  297,
  (n, m) => pathsGrid(range(n).map(() => copies(m, 0))),
  (t) => [[3, t + 2], ((t + 3) * (t + 2)) / 2],
);
add(300, pathsGrid, (t) => {
  let n = t + 3;
  return [[[copies(n, 0), [0, 1, ...copies(n - 2, 0)]]], n - 2];
});
for (const n of [298, 299])
  add(
    n,
    (m) => {
      let d = m.at(-1);
      for (let i = m.length - 2; i >= 0; i--)
        d = m[i].map((v, j) => v + Math.min(...d.slice(n === 299 ? j : Math.max(0, j - 1), j + 2)));
      return Math.min(...d);
    },
    (t) =>
      n === 298
        ? [
            [
              [
                [t, 2 * t],
                [3 * t, t],
              ],
            ],
            2 * t,
          ]
        : [[[[t], [t, 3 * t], [4 * t, t, 3 * t]]], 3 * t],
  );
add(
  296,
  (m) => {
    const w = m[0].length,
      cache = new Map();
    function visit(i, x, y) {
      if (i === m.length) return 0;
      if (x < 0 || y < 0 || x >= w || y >= w) return -Infinity;
      const key = [i, x, y].join();
      if (cache.has(key)) return cache.get(key);
      let next = -Infinity;
      for (let u = x - 1; u <= x + 1; u++)
        for (let v = y - 1; v <= y + 1; v++) next = Math.max(next, visit(i + 1, u, v));
      const answer = m[i][x] + (x === y ? 0 : m[i][y]) + next;
      cache.set(key, answer);
      return answer;
    }
    return visit(0, 0, w - 1);
  },
  (t) => [
    [
      [
        [t, 1, t],
        [1, t, 1],
      ],
    ],
    3 * t + 1,
  ],
);
for (const n of [303, 304])
  add(
    n,
    (a, k = 2) => {
      const buy = copies(k + 1, -Infinity),
        sell = copies(k + 1, 0);
      for (const v of a)
        for (let i = 1; i <= k; i++) {
          buy[i] = Math.max(buy[i], sell[i - 1] - v);
          sell[i] = Math.max(sell[i], buy[i] + v);
        }
      return sell[k];
    },
    (t) => {
      const a = [1, t + 1, 1, t + 1, 1, t + 1];
      return [n === 303 ? [a] : [a, 2], 2 * t];
    },
  );
for (const n of [315, 325, 322])
  add(
    n,
    (values, weights, k) => {
      if (n === 322) {
        k = weights;
        weights = range(k).map((i) => i + 1);
      }
      const d = copies(k + 1, 0);
      values.forEach((v, i) => {
        const w = weights[i];
        if (n === 315) {
          for (let j = k; j >= w; j--) d[j] = Math.max(d[j], v + d[j - w]);
        } else for (let j = w; j <= k; j++) d[j] = Math.max(d[j], v + d[j - w]);
      });
      return d[k];
    },
    (t) =>
      n === 322 ? [[[t, 3 * t, t, t], 4], 6 * t] : [[[t, 3 * t], [1, 2], 4], n === 315 ? 4 * t : 6 * t],
  );
for (const n of [319, 316])
  add(
    n,
    (a, k) => {
      const d = copies(k + 1, n === 319 ? Infinity : 0);
      d[0] = n === 319 ? 0 : 1;
      for (const x of a)
        for (let j = x; j <= k; j++) d[j] = n === 319 ? Math.min(d[j], 1 + d[j - x]) : d[j] + d[j - x];
      return d[k] === Infinity ? -1 : d[k];
    },
    (t) => [[[2, 4], 4 * t], n === 319 ? t : t + 1],
  );
add(
  640,
  (words) => {
    let d = new Map();
    for (const s of words.sort((a, b) => a.length - b.length))
      d.set(s, 1 + Math.max(...range(s.length).map((i) => d.get(s.slice(0, i) + s.slice(i + 1)) || 0)));
    return Math.max(...d.values());
  },
  (t) => {
    let n = (t % 17) + 4;
    return [[range(n).map((i) => 'a'.repeat(n - i))], n];
  },
);
function lengths(a) {
  const d = [];
  a.forEach((x, i) => d.push(1 + Math.max(0, ...d.filter((_, j) => a[j] < x))));
  return d;
}
add(
  633,
  (a) => {
    const r = lengths([...a].reverse()).reverse();
    return Math.max(...lengths(a).map((v, i) => v + r[i] - 1));
  },
  (t) => [[[1, t + 1, t + 2, t + 1, 1]], 5],
);
add(
  780,
  (a) => {
    const d = lengths(a),
      ways = [];
    a.forEach((v, i) =>
      ways.push(d[i] === 1 ? 1 : sum(ways.filter((_, j) => d[j] === d[i] - 1 && a[j] < v))),
    );
    const k = Math.max(...d);
    return sum(ways.filter((_, i) => d[i] === k));
  },
  (t) => [[[t, t, t + 1, t + 1, t + 2]], 4],
);
function lcs(a, b) {
  let row = copies(b.length + 1, 0);
  for (const x of a) {
    let last = row;
    row = [0];
    [...b].forEach((y, j) => row.push(x === y ? last[j] + 1 : Math.max(last[j + 1], row[j])));
  }
  return row.at(-1);
}
add(
  309,
  (a, b) =>
    Math.max(
      0,
      ...words(a)
        .filter((w) => b.includes(w))
        .map((w) => w.length),
    ),
  (t) => [['a'.repeat(t) + 'bc', 'd' + 'a'.repeat(t) + 'c'], t],
);
for (const n of [310, 312])
  add(
    n,
    (s) => (n === 310 ? lcs(s, reverse(s)) : s.length - lcs(s, reverse(s))),
    (t) => [['a'.repeat(t) + 'b' + 'a'.repeat(t) + 'c'], n === 310 ? 2 * t + 1 : 1],
  );
add(
  311,
  (a, b) => a.length + b.length - 2 * lcs(a, b),
  (t) => [['a'.repeat(t) + 'b', 'b' + 'a'.repeat(t)], 2],
);
add(
  306,
  (a, b) => {
    const d = [1, ...copies(b.length, 0)];
    for (const c of a) for (let i = b.length - 1; i >= 0; i--) if (c === b[i]) d[i + 1] += d[i];
    return d.at(-1);
  },
  (t) => [['a'.repeat(t + 1), 'aa'], (t * (t + 1)) / 2],
);
add(
  307,
  (a, b) => {
    let d = range(b.length + 1);
    for (const x of a) {
      const last = d;
      d = [last[0] + 1];
      [...b].forEach((y, j) => d.push(Math.min(last[j] + (x !== y), last[j + 1] + 1, d[j] + 1)));
    }
    return d.at(-1);
  },
  (t) => [['a'.repeat(t), 'b'.repeat(t)], t],
);
add(
  314,
  (a, p) => {
    let d = [true, ...copies(a.length, false)];
    for (const c of p) {
      const last = d;
      d = [c === '*' && last[0]];
      [...a].forEach((x, j) =>
        d.push(c === '*' ? last[j + 1] || d[j] : last[j] && (x === c || c === '?')),
      );
    }
    return d.at(-1);
  },
  (t) => [['a'.repeat(t) + 'b', 'a*?' + (t % 2 ? 'c' : '')], t % 2 === 0],
);
add(
  327,
  (a) => {
    function f(i, j) {
      if (j === i + 1) return 0;
      let ans = Infinity;
      for (let k = i + 1; k < j; k++) ans = Math.min(ans, f(i, k) + f(k, j) + a[i] * a[k] * a[j]);
      return ans;
    }
    return f(0, a.length - 1);
  },
  (t) => [[[t, t, t, t, t]], 3 * t ** 3],
);
add(
  326,
  (a) => {
    function burst(b) {
      return Math.max(
        0,
        ...b.map((v, i) => v * (b[i - 1] ?? 1) * (b[i + 1] ?? 1) + burst(b.filter((_, j) => i !== j))),
      );
    }
    return burst(a);
  },
  (t) => [[[1, t, 1]], 3 * t],
);
add(
  329,
  (s) => Math.min(...partitions(s).map((a) => a.length - 1)),
  (t) => [['abc'.repeat((t % 4) + 1)], 3 * ((t % 4) + 1) - 1],
);
add(
  810,
  (a, k) => {
    const d = [0];
    for (let i = 1; i <= a.length; i++) {
      let best = 0;
      for (let j = Math.max(0, i - k); j < i; j++)
        best = Math.max(best, d[j] + Math.max(...a.slice(j, i)) * (i - j));
      d.push(best);
    }
    return d.at(-1);
  },
  (t) => [[[t, 0, 0, t], 2], 4 * t],
);
add(
  276,
  (s) => {
    function values(x) {
      if (x.length === 1) return [x === 'T'];
      const out = [];
      for (let i = 1; i < x.length; i += 2)
        for (const a of values(x.slice(0, i)))
          for (const b of values(x.slice(i + 1)))
            out.push(x[i] === '|' ? a || b : x[i] === '&' ? a && b : a !== b);
      return out;
    }
    return values(s).filter(Boolean).length;
  },
  (t) => {
    const n = (t % 6) + 2;
    let c = 1;
    for (let i = 0; i < n - 1; i++) c = (c * (4 * i + 2)) / (i + 2);
    return [[copies(n, 'T').join('&')], c];
  },
);
for (const n of [1027, 1028])
  add(
    n,
    (ops, args) => {
      const a = [];
      return ops.map((op, i) => {
        const x = args[i];
        if (op === 'insert') a.push(x);
        if (op === 'erase') a.splice(a.indexOf(x), 1);
        if (op === 'search') return a.includes(x);
        if (op === 'startsWith') return a.some((v) => v.startsWith(x));
        if (op === 'countWordsEqualTo') return a.filter((v) => v === x).length;
        if (op === 'countWordsStartingWith') return a.filter((v) => v.startsWith(x)).length;
        return null;
      });
    },
    (t) => {
      const s = 'a'.repeat(t);
      return n === 1027
        ? [
            [
              ['Trie', 'insert', 'insert', 'erase', 'countWordsEqualTo', 'countWordsStartingWith'],
              [[], s, s, s, s, s],
            ],
            [null, null, null, null, 1, 1],
          ]
        : [
            [
              ['Trie', 'insert', 'search', 'startsWith', 'search'],
              [[], s + 'b', s, s, s + 'b'],
            ],
            [null, null, false, true, true],
          ];
    },
  );
add(
  1023,
  (a) =>
    a
      .filter((s) => range(s.length).every((i) => a.includes(s.slice(0, i + 1))))
      .sort((x, y) => y.length - x.length || x.localeCompare(y))[0] ?? 'None',
  (t) => [[['a', 'b', 'bc', 'ab', 'd'.repeat(t + 2)]], 'ab'],
);
add(
  1026,
  (s) => new Set(words(s)).size + 1,
  (t) => [['a'.repeat(t) + 'b'], 2 * t + 2],
);
add(
  1024,
  (a) => Math.max(...a.flatMap((x) => a.map((y) => x ^ y))),
  (t) => {
    const x = 2 ** (1 + (t % 29));
    return [[[x, x - 1, 0]], 2 * x - 1];
  },
);
add(
  1025,
  (a, q) => q.map(([x, m]) => Math.max(-1, ...a.filter((y) => y <= m).map((y) => y ^ x))),
  (t) => [
    [
      [t, t + 1],
      [
        [t, t - 1],
        [t, t],
        [t, t + 1],
      ],
    ],
    [-1, 0, t ^ (t + 1)],
  ],
);
add(
  984,
  (s) => s.trim().split(/\s+/).reverse().join(' '),
  (t) => [['one  ' + 'a'.repeat(t) + ' two'], 'two ' + 'a'.repeat(t) + ' one'],
);
add(
  983,
  (s) => {
    if (s.length % 2) return -1;
    while (s.includes('()')) s = s.replaceAll('()', '');
    return Math.ceil(s.split('(').length / 2 - 0.5) + Math.ceil(s.split(')').length / 2 - 0.5);
  },
  (t) => [[')'.repeat(t) + '('.repeat(t)], t + (t % 2)],
);
add(
  982,
  (n) => {
    let s = '1';
    while (--n) s = s.replace(/(.)\1*/g, (m) => m.length + m[0]);
    return s;
  },
  (t) => {
    const n = 1 + (t % 14);
    let s = '1';
    for (let i = 1; i < n; i++) {
      let out = '';
      for (let j = 0; j < s.length; ) {
        let k = j + 1;
        while (s[k] === s[j]) k++;
        out += String(k - j) + s[j];
        j = k;
      }
      s = out;
    }
    return [[n], s];
  },
);
add(
  [979, 981, 977],
  (a, b) => range(a.length).filter((i) => a.startsWith(b, i)),
  (t) => [['a'.repeat(t + 2), 'aaa'], range(t)],
);
add(
  980,
  (s) => {
    let k = s.length;
    while (reverse(s.slice(0, k)) !== s.slice(0, k)) k--;
    return reverse(s.slice(k)) + s;
  },
  (t) => [['a'.repeat(t) + 'b'], 'b' + 'a'.repeat(t) + 'b'],
);
add(
  978,
  (s) => {
    for (let i = s.length - 1; i > 0; i--) if (s.endsWith(s.slice(0, i))) return s.slice(0, i);
    return '';
  },
  (t) => [['ab'.repeat(t + 1)], 'ab'.repeat(t)],
);
function prime(n) {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
}
function sieve(n) {
  const a = copies(n + 1, true);
  for (let i = 2; i * i <= n; i++) if (a[i]) for (let j = i * i; j <= n; j += i) a[j] = false;
  return range(n + 1).filter((i) => i >= 2 && a[i]);
}
add(
  653,
  (n) => range(n + 1).filter(prime),
  (t) => [[t * t + 2], sieve(t * t + 2)],
);
add(
  651,
  (q) => q.map(([l, r]) => range(r - l + 1).filter((i) => prime(l + i)).length),
  (t) => [
    [
      [
        [1, t + 10],
        [t, t + 10],
      ],
    ],
    [sieve(t + 10).length, sieve(t + 10).length - sieve(t - 1).length],
  ],
);
add(
  652,
  (a) =>
    a.map((x) => {
      let out = [];
      for (let i = 2; i <= x; i++)
        while (x % i === 0) {
          out.push(i);
          x /= i;
        }
      return out;
    }),
  (t) => {
    const k = (t % 14) + 1;
    return [[[2 ** k, 3 * 2 ** k]], [copies(k, 2), [...copies(k, 2), 3]]];
  },
);

function queens(n) {
  const rows = [];
  function place(cols) {
    if (cols.length === n) {
      rows.push(cols.map((x) => '.'.repeat(x) + 'Q' + '.'.repeat(n - x - 1)));
      return;
    }
    for (const x of range(n))
      if (cols.every((v, i) => x !== v && Math.abs(x - v) !== cols.length - i)) place([...cols, x]);
  }
  place([]);
  return rows;
}
add(870, queens, (t) => {
  const n = 1 + (t % 7);
  const out = [];
  function perm(p, rest) {
    if (!rest.length) {
      if (new Set(p.map((v, i) => v + i)).size === n && new Set(p.map((v, i) => v - i)).size === n)
        out.push(
          p.map((i) =>
            range(n)
              .map((j) => (i === j ? 'Q' : '.'))
              .join(''),
          ),
        );
      return;
    }
    for (const v of rest)
      perm(
        [...p, v],
        rest.filter((x) => x !== v),
      );
  }
  perm([], range(n));
  return [[n], out];
});
add(
  872,
  (n, m) => {
    const a = [];
    function visit(i, j, s) {
      if (!m[i]?.[j]) return;
      if (i === n - 1 && j === n - 1) {
        a.push(s);
        return;
      }
      m[i][j] = 0;
      visit(i + 1, j, s + 'D');
      visit(i, j - 1, s + 'L');
      visit(i, j + 1, s + 'R');
      visit(i - 1, j, s + 'U');
      m[i][j] = 1;
    }
    visit(0, 0, '');
    return a;
  },
  (t) => {
    const n = (t % 4) + 2;
    return [
      [n, square(n, (i, j) => +(i === 0 || j === n - 1))],
      ['R'.repeat(n - 1) + 'D'.repeat(n - 1)],
    ];
  },
);
add(
  873,
  (m) => {
    function fill() {
      for (const i of range(9))
        for (const j of range(9))
          if (m[i][j] === '.') {
            for (const c of '123456789')
              if (
                !m[i].includes(c) &&
                !m.some((r) => r[j] === c) &&
                !range(9).some((k) => m[i - (i % 3) + Math.floor(k / 3)][j - (j % 3) + (k % 3)] === c)
              ) {
                m[i][j] = c;
                if (fill()) return true;
                m[i][j] = '.';
              }
            return false;
          }
      return true;
    }
    if (!fill()) throw Error();
    return m;
  },
  (t) => {
    const grid = square(9, (i, j) => String(1 + ((i * 3 + Math.floor(i / 3) + j + t) % 9)));
    return [[square(9, (i, j) => (i === j ? '.' : grid[i][j]))], grid];
  },
);
add(
  611,
  (a) => a.map(([x, j]) => [x, j]),
  (t) => [
    [
      [
        [t, 2],
        [-t, 1],
        [t, 0],
      ],
    ],
    [
      [t, 2],
      [-t, 1],
      [t, 0],
    ],
  ],
);
add(
  489,
  (v, w, k) => {
    let total = 0;
    for (const i of range(w.length).sort((i, j) => v[j] / w[j] - v[i] / w[i])) {
      const take = Math.min(w[i], k);
      total += (take * v[i]) / w[i];
      k -= take;
    }
    return Number(total.toFixed(6));
  },
  (t) => [[[t, 3 * t], [4, 2], 3], 3 * t + t / 4],
);
add(
  962,
  (m) => {
    let best = 0;
    for (let i = 0; i < m.length; i++) {
      let cols = copies(m[0].length, 1);
      for (let j = i; j < m.length; j++) {
        let run = 0;
        cols = cols.map((v, k) => v * m[j][k]);
        for (const v of cols) {
          run = v ? run + 1 : 0;
          best = Math.max(best, run * (j - i + 1));
        }
      }
    }
    return best;
  },
  (t) => [[[copies(t + 2, 1), [0, ...copies(t, 1), 0], copies(t + 2, 1)]], 3 * t],
);
add(
  960,
  (ops, args) => {
    const a = new Map(),
      cap = args[0][0];
    return ops.map((op, i) => {
      if (!i) return null;
      const [k, v] = args[i];
      let item = a.get(k);
      if (!item && op === 'get') return -1;
      if (!item && a.size === cap)
        a.delete([...a].sort(([, x], [, y]) => x.f - y.f || x.time - y.time)[0][0]);
      item ??= { f: 0 };
      item.f++;
      item.time = i;
      if (op === 'put') item.v = v;
      a.set(k, item);
      return op === 'put' ? null : item.v;
    });
  },
  (t) => [
    [
      ['LFUCache', 'put', 'put', 'get', 'put', 'get', 'get'],
      [[2], [1, t], [2, t + 1], [1], [3, 4], [2], [1]],
    ],
    [null, null, null, t, null, -1, t],
  ],
);
add(
  102,
  (a, k) => {
    function del(u, x) {
      if (!u) return u;
      if (u.v === x) {
        if (!u.l) return u.r;
        if (!u.r) return u.l;
        let v = u.r;
        while (v.l) v = v.l;
        u.v = v.v;
        u.r = del(u.r, v.v);
      } else if (x < u.v) u.l = del(u.l, x);
      else u.r = del(u.r, x);
      return u;
    }
    return encode(del(tree(a), k));
  },
  (t) => [
    [[t + 1, t, t + 2], t],
    [t + 1, null, t + 2],
  ],
);
function heap(a, sign) {
  for (let i = (a.length >> 1) - 1; i >= 0; i--) {
    let j = i;
    while (2 * j + 1 < a.length) {
      let k = 2 * j + 1;
      if (k + 1 < a.length && sign * a[k + 1] < sign * a[k]) k++;
      if (sign * a[j] <= sign * a[k]) break;
      [a[j], a[k]] = [a[k], a[j]];
      j = k;
    }
  }
  return a;
}
add(
  573,
  (a, i, x) => {
    a[i] = x;
    while (i && a[(i - 1) >> 1] > a[i]) {
      let p = (i - 1) >> 1;
      [a[i], a[p]] = [a[p], a[i]];
      i = p;
    }
    return heap(a, 1);
  },
  (t) => [
    [[t, t + 2, t + 3], 2, t - 1],
    [t - 1, t + 2, t],
  ],
);
add(
  570,
  (a) => heap(a, 1),
  (t) => [[[t + 2, t, t + 1]], [t, t + 2, t + 1]],
);
add(
  572,
  (a) => heap(a, -1),
  (t) => [[[t, t + 1, t + 2]], [t + 2, t + 1, t]],
);
for (const id of [575, 576])
  add(
    id,
    (ops, args) => {
      const a = [],
        s = id === 576 ? 1 : -1;
      let j = 0;
      return ops.map((op) => {
        if (op.startsWith('get')) return a[0];
        if (op === 'heapSize') return a.length;
        if (op === 'isEmpty') return +!a.length;
        if (op === 'insert') a.push(args[j++][0]);
        if (op === 'changeKey') {
          const [i, x] = args[j++];
          a[i] = x;
        }
        if (op.startsWith('ex')) {
          const x = a.pop();
          if (a.length) a[0] = x;
        }
        heap(a, s);
        return null;
      });
    },
    (t) => {
      const min = id === 576;
      return [
        [
          [
            min ? 'initializeheap' : 'initializeHeap',
            'insert',
            'insert',
            min ? 'getMin' : 'getMax',
            'heapSize',
          ],
          [[t], [-t]],
        ],
        [null, null, null, min ? -t : t, 2],
      ];
    },
  );
add(
  526,
  (n, m, g) => {
    const d = dist(n + 1, g, 1, true);
    if (!Number.isFinite(d[n])) return [-1];
    const a = [n];
    while (a[0] !== 1) {
      const v = a[0],
        e = g.find(([i, j, w]) => (v === i && d[j] + w === d[v]) || (v === j && d[i] + w === d[v]));
      if (!e || a.length > n) throw Error();
      a.unshift(e[0] + e[1] - v);
    }
    return [d[n], ...a];
  },
  (t) => [
    [
      3,
      3,
      [
        [1, 2, t],
        [2, 3, t],
        [1, 3, 2 * t + 1],
      ],
    ],
    [2 * t, 1, 2, 3],
  ],
);
add(
  511,
  (n, a) => {
    const g = a.map((x) => range(n).filter((j) => x.slice(1).some((v) => a[j].includes(v))));
    const seen = new Set(),
      out = [];
    for (let i = 0; i < n; i++)
      if (!seen.has(i)) {
        const group = reach(g, i);
        group.forEach((j) => seen.add(j));
        out.push([a[i][0], ...unique(group.flatMap((j) => a[j].slice(1))).sort()]);
      }
    return out;
  },
  (t) => {
    const a = 'a' + t + '@x.com',
      b = 'b' + t + '@x.com',
      c = 'c' + t + '@x.com';
    return [
      [
        3,
        [
          ['Joe', a],
          ['Joe', c],
          ['Joe', a, b, c],
        ],
      ],
      [['Joe', a, b, c]],
    ];
  },
);
add(
  851,
  (a) => {
    const d = lengths(a.map((x) => -x).reverse()).reverse(),
      out = [];
    let k = Math.max(...d);
    for (let i = 0; i < a.length; i++)
      if (d[i] >= k && (!out.length || a[i] > out.at(-1))) {
        out.push(a[i]);
        k--;
      }
    return out;
  },
  (t) => [[[t, t + 2, t + 1, t + 3]], [t, t + 2, t + 3]],
);
add(
  603,
  (a) => {
    a.sort(asc);
    const d = [];
    for (const x of a) {
      const p = d.filter((r) => x % r.at(-1) === 0).sort((x, y) => y.length - x.length)[0] || [];
      d.push([...p, x]);
    }
    return d.sort((x, y) => y.length - x.length)[0];
  },
  (t) => [[[4 * t, t, 2 * t, 3 * t]], [t, 2 * t, 4 * t]],
);
add(
  313,
  (a, b) => {
    let s = '';
    while (a && b) {
      if (a[0] === b[0]) {
        s += a[0];
        a = a.slice(1);
        b = b.slice(1);
      } else if (lcs(a.slice(1), b) >= lcs(a, b.slice(1))) {
        s += a[0];
        a = a.slice(1);
      } else {
        s += b[0];
        b = b.slice(1);
      }
    }
    return s + a + b;
  },
  (t) => [['a'.repeat(t) + 'b', 'bc'], 'a'.repeat(t) + 'bc'],
);
