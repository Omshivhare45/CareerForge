const test = require('node:test');
const assert = require('node:assert/strict');
const { runInNewContext } = require('node:vm');
const { problems } = require('../shared/striver/striverA2z.json');
const cases = require('../shared/striver/striverCases.json');
const starter = import('../shared/striver/sheetStarter.mjs');

test('every sheet problem has varied inputs and runnable fixtures', async () => {
  const { sheetStarter, sheetProgram, parameterNames } = await starter;
  for (const problem of problems) {
    const rows = cases[problem.id];
    assert.ok(rows.length >= 5, problem.title);
    const inputs = new Set();
    for (const sample of rows) {
      const values = sample.input.split('\n').map(JSON.parse);
      assert.equal(values.length, parameterNames(problem).length, problem.title);
      inputs.add(JSON.stringify(values));
      assert.equal(typeof sample.expected, 'string');
    }
    assert.equal(inputs.size, rows.length, problem.title);
    for (const lang of ['cpp','java','javascript','python']) {
      const code = sheetStarter(problem, lang);
      if (problem.step === 7) assert.match(code, /^(#|\/\/) Provided by CareerForge/);
      for (const row of rows) assert.ok(sheetProgram(problem, lang, code, row.input));
    }
  }
});

// Independent examples of the learner-facing node API.
const {helpers,bodies}=require('../scripts/localAudit/listSolutions');
test('linked list reference solutions pass all fixtures through the shared judge', async () => {
  const { sheetStarter, sheetProgram } = await starter;
  for (const p of problems.filter(p => p.step === 7)) {
    const body = bodies[p.id.slice(4)];
    assert.ok(body, p.title);
    const code = helpers + sheetStarter(p,'javascript').replace('// Write your solution here.',body);
    for (const sample of cases[p.id]) {
      const source = sheetProgram(p,'javascript',code,sample.input);
      let result;
      runInNewContext(source, { console: { log(value) { result = value; } } });
      assert.equal(result, sample.expected, p.title + ' ' + sample.input);
    }
  }
});


test('identity, back links, and deep copies are checked independently of values', async () => {
  const { sheetStarter, sheetProgram } = await starter;
  for (const [id, input, body] of [
    [448, '[5,5,5,5]', 'return head'],
    [622, '[2,2,2]\n1', 'return new ListNode(2)'],
    [611, '[[5,0]]', 'return head'],
    [347, '[1,2]', 'const n = new ListNode(1); n.next = new ListNode(2); return n'],
    [627, '[1]', 'head.next = head; return head']
  ]) {
    const p = problems.find(row => row.id === 'a2z-' + id);
    const code = sheetStarter(p, 'javascript').replace('// Write your solution here.', body);
    assert.throws(() => runInNewContext(sheetProgram(p, 'javascript', code, input)), /Wrong node|Invalid list/);
  }
});

test('only unordered result sets allow reordering, preserving paths and multiplicity', async () => {
  const { matchesSample } = await import('../shared/striver/matchesSample.mjs');
  assert.ok(matchesSample('[[2,1],[3]]', '[[3],[1,2]]', 'a2z-878'));
  assert.ok(!matchesSample('[[1],[1]]', '[[1],[2]]', 'a2z-878'));
  assert.ok(!matchesSample('[["a","b"]]', '[["b","a"]]', 'a2z-510'));
  assert.ok(!matchesSample('[2,1]', '[1,2]', 'a2z-627'));
});

test('semantic comparisons reject malformed candidates and accept valid alternatives', async () => {
  const {matchesSample} = await import('../shared/striver/matchesSample.mjs');
  assert.ok(matchesSample('[1,0]', '[0,1]', 'a2z-37'));
  assert.ok(!matchesSample('[0,0]', '[0,1]', 'a2z-37'));
  assert.ok(matchesSample('[1,0,2]', '[0,1,2]', 'a2z-502','3\n[[0,2],[1,2]]'));
  assert.ok(!matchesSample('[2,0,1]', '[0,1,2]', 'a2z-502','3\n[[0,2],[1,2]]'));
  assert.ok(matchesSample('2','0','a2z-75','[3,1,4]'));
  assert.ok(!matchesSample('1','0','a2z-75','[3,1,4]'));
  assert.ok(matchesSample('[1,1]','[0,0]','a2z-65','[[3,1],[1,4]]'));
  assert.ok(matchesSample('0.5000001','0.5','a2z-78'));
  assert.ok(!matchesSample('"0.5"','0.5','a2z-78'));
});

test('independent references match the public suites and extra fixtures remain private', async () => {
  const { families, generated } = require('../services/judgeFixtures');
  const { matchesSample } = await import('../shared/striver/matchesSample.mjs');
  for (const [id, family] of families) {
    const extra = generated(id,cases[id]);
    assert.deepEqual(extra,generated(id,cases[id]));
    for (const t of extra) assert.equal(t.hidden,true);
    for (const t of cases[id]) {
      const expected = family.solve(...t.input.split('\n').map(JSON.parse));
      assert.ok(matchesSample(family.text ? expected : JSON.stringify(expected),t.expected,id,t.input),id);
    }
  }
});
