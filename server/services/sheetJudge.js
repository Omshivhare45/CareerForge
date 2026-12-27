const catalog = require('../shared/striver/striverA2z.json');
const cases = require('../shared/striver/striverCases.json');
const { languages } = require('./execution/languageMapping');
const { ExecutionError } = require('./execution/verdictMapper');

// Private regression cases are outside the directory shared with Vite.
// Add new contests here or load their versioned fixtures from MongoDB.
function parentheses(n) {
  const rows = [];
  function build(prefix, left, right) {
    if (!right) rows.push(prefix);
    if (left) build(prefix + '(', left - 1, right);
    if (right > left) build(prefix + ')', left, right - 1);
  }
  build('', n, n);
  return rows;
}

const privateCases = new Map([
  ['a2z-42', [[ [Array(37).fill(1).concat(0, 1, 1)] , 37 ]]],
  ['a2z-400', [[['abcbcaab', 'bccbaaac'], false]]],
  ['a2z-29', [[[[4,-6,7,-2,8,-14,9]], 13]]],
  ['a2z-87', [[[[51,60,72,83,2,7,18,29,33], 29], 7]]],
  ['a2z-876', [[[6], parentheses(6)]]]
]);

function suiteRows(id,visibleOnly=false,custom,additions){
  if(!Object.hasOwn(cases,id))throw new ExecutionError(400,'Unknown sheet problem.');
  const tests = custom !== undefined ? [{input:custom,hidden:false}] : cases[id].map(sample => ({ ...sample, hidden: false }));
  if (!visibleOnly) {
    for (const [args, answer] of privateCases.get(id) || []) {
      tests.push({ input: args.map(value => JSON.stringify(value)).join('\n'), expected: JSON.stringify(answer), hidden: true });
    }
  }
  // Exhaust the 3 x 3 traversal domain. Previously published cases cannot be
  // treated as secret. Correctness rests on checking every ordered pair.
  if (!visibleOnly && id==='a2z-111') {
    const examples=new Set(tests.map(t=>t.input));
    for(let a=1;a<=3;a++)for(let b=1;b<=3;b++){
      const input=a+'\n'+b;
      if(!examples.has(input))tests.push({input,expected:String(a!==b&&(a===2||b===2)),hidden:true});
    }
    if(tests.length!==9 || new Set(tests.map(t=>t.input)).size!==9 ||
       tests.some(t=>{const [a,b]=t.input.split('\n').map(Number);return t.expected!==String((a===2)!==(b===2))}))throw new ExecutionError(503,'Incomplete traversal assessment.');
  }
  if (!visibleOnly) tests.push(...require('./judgeFixtures').generated(id,tests));
  if (!visibleOnly) require('./sheetSuites').append(id, tests, additions);
  if (!visibleOnly) {
    const { digest, canonical } = require('./sheetSuites');
    const suiteVersion = digest(tests.map(t=>[t.input,t.expected,t.hidden,t.priority]));
    tests.forEach((t,i)=>{
      t.question=id;
      t.fixtureId=t.id??digest([id,canonical(t.input)]);
      t.visibility=t.hidden?'hidden':'public';
      t.category??='normal';
      t.validation??='inherited';
      t.constraints??='A2Z statement '+id;
      t.suiteVersion=suiteVersion;
      t.priority??=i===0?0:t.hidden?40:50;
    });
  }
  return tests;
}

async function sheetTasks(id, language, code, visibleOnly, mode, custom, additions) {
  const problem = catalog.problems.find(row => row.id === id);
  if (!problem) throw new ExecutionError(400, 'Unknown sheet problem.');
  const { sheetProgram, methodSpec } = await import('../shared/striver/sheetStarter.mjs');
  const lang = languages[language].key;
  const spec = methodSpec(problem,lang);
  const adapt = input => mode === 'function' ? require('./sheetMethod').adaptMethod(spec,lang,code,input) : code;
  if (custom !== undefined) {
    if (!visibleOnly || custom.split('\n').length !== cases[id][0].input.split('\n').length) {
      throw new ExecutionError(400,'Enter one JSON value per parameter.');
    }
    try { custom.split('\n').forEach(line => JSON.parse(line)); }
    catch { throw new ExecutionError(400,'Enter one JSON value per parameter.'); }
  }
  const tests=suiteRows(id,visibleOnly,custom,additions);
  const tasks = tests.map(test => {
    try {
      // The typed adapter builds the actual tree from the original JSON. Its
      // unused transport array may have inferred int[] from dense examples.
      // Native int arrays cannot carry nulls in a later sparse tree.
      let transport = test.input;
      if(mode==='function' && spec.trees && (lang==='cpp'||lang==='java')){
        transport=test.input.split('\n').map((line,i)=>
          i<spec.trees && /^(vector<int>|int\[\]) /.test(spec.original[i]) &&
            JSON.parse(line).includes(null) ? '[]' : line).join('\n');
      }
      const source = sheetProgram(problem, lang, adapt(test.input), transport);
      return { source, input:'', expected:test.expected, hidden:test.hidden, priority:test.hidden?test.priority:undefined, caseId:test.id, suiteVersion:test.hidden?test.suiteVersion:undefined, validatorInput: ['a2z-502','a2z-75','a2z-65','a2z-570','a2z-572','a2z-573','a2z-313','a2z-603','a2z-505','a2z-503','a2z-526','a2z-102'].includes(id) ? test.input : undefined };
    } catch (error) {
      if (custom !== undefined) throw new ExecutionError(400,'Check the argument types and node structure.');
      throw error;
    }
  });
  if (['a2z-945','a2z-946','a2z-574'].includes(id) && !visibleOnly) {
    tasks.push(...require('./mergeSortStress').stressTasks(language, adapt(''), spec.name));
  }
  if (id === 'a2z-29' && !visibleOnly) {
    const { maximumStress, solutionDriver } = require('./problemDriver');
    const source = solutionDriver(lang, adapt(''), {name:spec.name,returnType:'int',freeFunction:true});
    tasks.push(maximumStress(source,2,512));
  }
  return tasks;
}

module.exports = { sheetTasks, suiteRows };
