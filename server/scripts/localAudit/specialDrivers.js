// Validate the native stdin stress path and both generations of heapify drafts.
// Only compile trusted, locally authored source.
const { languages, run } = require('./compatibility');
const { spawnSync } = require('child_process');
const fs = require('fs'),
  os = require('os'),
  path = require('path');
const { problems } = require('./inventory');
const { sheetTasks } = require('../../services/sheetJudge');
const { names } = require('./languages');
const { digest } = require('../../services/sheetSuites');
const base = path.resolve(__dirname, '../../audit');
const file = (f) => fs.readFileSync(require.resolve(f), 'utf8');
const fingerprint = () =>
  digest(
    [
      './specialDrivers',
      './typed',
      './portable',
      '../../services/sheetJudge',
      '../../services/sheetMethod',
      '../../shared/striver/sheetStarter.mjs',
      '../../services/mergeSortStress',
      '../../services/problemDriver',
      '../../shared/striver/matchesSample.mjs',
      '../../services/sheetRegressions.json',
    ].map(file),
  );
async function main() {
  const { methodSpec } = await import('../../shared/striver/sheetStarter.mjs');
  const { matchesSample } = await import('../../shared/striver/matchesSample.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-stdin-'));
  const invoke = ([cmd, ...args], input = '') =>
    spawnSync(cmd, args, { input, encoding: 'utf8', cwd: dir, windowsHide: true, timeout: 60000 });
  const results = [];
  try {
    for (const lang of ['cpp', 'java', 'python']) {
      const config = languages[lang];
      const command =
        lang === 'cpp'
          ? [path.join(dir, 'solution.exe')]
          : lang === 'python'
            ? [
                ...[['py', '-3'], ['python3'], ['python']].find(
                  (x) => invoke([...x, '--version']).status === 0,
                ),
                config.file,
              ]
            : config.run;
      for (const n of [29, 945, 946, 574, 573, 137, 129, 138]) {
        const p = problems.find((x) => x.id === 'a2z-' + n),
          s = methodSpec(p, lang);
        let body =
          lang === 'python'
            ? n === 29
              ? 's=best=nums[0]\nfor v in nums[1:]:s=max(v,s+v);best=max(best,s)\nreturn best'
              : 'return sorted(values)'
            : require('./portable')[lang][n];
        if (n === 573) body = require('./typed')[lang][n].replace(/return values;?/, '');
        if (n === 137 || n === 138)
          body =
            lang === 'python'
              ? 'def pre(x):return [x.val]+pre(x.left)+pre(x.right) if x else []\nreturn pre(root)'
              : lang === 'cpp'
                ? 'vector<int> a;function<void(TreeNode*)> visit=[&](TreeNode* x){if(x){a.push_back(x->val);visit(x->left);visit(x->right);}};visit(root);return a;'
                : 'List<Integer> a=new ArrayList<>();class Walk{void visit(TreeNode x){if(x!=null){a.add(x.val);visit(x.left);visit(x.right);}}}new Walk().visit(root);return a.stream().mapToInt(Integer::intValue).toArray();';
        if (n === 129)
          body =
            lang === 'python'
              ? 'def eq(x,y):return x==y if not x or not y else x.val==y.val and eq(x.left,y.left) and eq(x.right,y.right)\nreturn eq(root1,root2)'
              : lang === 'cpp'
                ? 'function<bool(TreeNode*,TreeNode*)> eq=[&](TreeNode*x,TreeNode*y){return !x||!y?x==y:x->val==y->val&&eq(x->left,y->left)&&eq(x->right,y->right);};return eq(root1,root2);'
                : 'class Walk{boolean eq(TreeNode x,TreeNode y){return x==null||y==null?x==y:x.val==y.val&&eq(x.left,y.left)&&eq(x.right,y.right);}}return new Walk().eq(root1,root2);';
        let code =
          lang === 'python'
            ? s.starter.replace('        pass', '        ' + body.replaceAll('\n', '\n        '))
            : s.starter.replace('        \n', '        ' + body + '\n');
        if (n === 573)
          code = code.replace(/(vector<int>|int\[\]) heapifyAlgorithm/, 'void heapifyAlgorithm');
        const tasks = (await sheetTasks(p.id, names[lang], code, false, 'function')).filter(
          (t) => [573, 137, 138, 129].includes(n) || t.native || n === 29,
        );
        let prev,
          passed = 0;
        for (const task of tasks) {
          if (prev !== task.source) {
            fs.writeFileSync(path.join(dir, config.file), task.source);
            if (config.compile && invoke(config.compile).status !== 0) break;
            prev = task.source;
          }
          const result = invoke(command, task.input);
          if (
            result.status === 0 &&
            matchesSample(result.stdout.trim(), task.expected, p.id, task.validatorInput)
          )
            passed++;
        }
        results.push({ id: p.id, lang, passed, required: tasks.length });
        console.log(lang, n, passed, tasks.length);
      }
    }
    fs.writeFileSync(
      path.join(base, 'a2z-special.json'),
      JSON.stringify({ fingerprint: fingerprint(), results }, null, 2) + '\n',
    );
    if (results.some((r) => !r.required || r.passed !== r.required)) process.exitCode = 1;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
module.exports = { fingerprint };
if (require.main === module)
  main().catch((e) => {
    console.log(e.name, e.code);
    process.exitCode = 1;
  });
