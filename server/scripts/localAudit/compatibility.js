const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { createProvider } = require('../../services/execution/onlineCompiler');

// Only static, reviewed source is compiled. Private data is sent over stdin.
const languages = {
  cpp: {
    file: 'main.cpp',
    compile: ['g++', '-std=c++14', 'main.cpp', '-o', 'solution.exe'],
    run: ['solution.exe'],
    correct:
      'class Solution {public: int thirdMax(vector<int>& a){set<int> s(a.begin(),a.end());auto it=s.rbegin();if(s.size()>=3) advance(it,2);return *it;}};',
    last: 'class Solution {public: int thirdMax(vector<int>& nums){return nums[nums.size()-1];}};',
  },
  java: {
    file: 'Main.java',
    compile: ['javac', 'Main.java'],
    run: ['java', '-cp', '.', 'Main'],
    correct:
      'class Solution {public int thirdMax(int[] a){TreeSet<Integer> s=new TreeSet<>();for(int x:a)s.add(x);if(s.size()>=3){s.pollLast();s.pollLast();}return s.last();}}',
    last: 'class Solution {public int thirdMax(int[] a){return a[a.length-1];}}',
  },
  python: {
    file: 'main.py',
    run: ['python', 'main.py'],
    correct:
      'class Solution:\n    def thirdMax(self, a):\n        b=sorted(set(a))\n        return b[-3] if len(b)>=3 else b[-1]',
    last: 'class Solution:\n    def thirdMax(self, a):\n        return a[-1]',
  },
};
languages.javascript = {
  file: 'main.js',
  run: [process.execPath, 'main.js'],
  correct: 'function thirdMax(nums){let a=[...new Set(nums)].sort((a,b)=>b-a);return a[2]??a[0]}',
  last: 'function thirdMax(nums){return nums.at(-1)}',
};

const runner = require('../../services/codeRunnerService');
const Problem = require('../../models/Problem');
const daily = require('../../services/potd.service');
async function plan(doc, kind, language, code) {
  // Offline CLI only. Replace both database dependencies and restore on every exit.
  const find = Problem.findOne,
    assign = daily.assign;
  try {
    Problem.findOne = (filter) => ({
      lean: async () => (filter._id === doc._id ? { ...doc, problemType: 'Coding' } : null),
    });
    daily.assign = async () => ({ problemId: { equals: (id) => id === doc._id } });
    return await runner.prepare(
      runner.validate(kind, { problemId: doc._id, language, code, mode: 'function' }),
      {},
      new Date(),
    );
  } finally {
    Problem.findOne = find;
    daily.assign = assign;
  }
}
async function exercise(doc, language, code, kinds = ['run', 'submit']) {
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'cf-driver-'));
  const config = languages[language];
  const run = ([cmd, ...args], input = '') =>
    spawnSync(cmd, args, { input, cwd: dir, timeout: 30000, windowsHide: true, encoding: 'utf8' });
  try {
    let command = config.run;
    if (language === 'cpp') command = [path.join(dir, 'solution.exe')];
    if (language === 'python') {
      const python = [['py', '-3'], ['python3'], ['python']].find(
        (x) => run([...x, '--version']).status === 0,
      );
      if (!python) throw Error('interpreter');
      command = [...python, config.file];
    }
    let compiled;
    const result = {};
    const provider = createProvider({
      key: 'offline',
      http: {
        async request({ method, data }) {
          if (method === 'GET')
            return {
              data: {
                monthly_limit: 100000,
                running_submissions: 4,
                submissions_per_minute: 60,
                pending_submissions: 32,
                remaining: 10000,
              },
            };
          if (data.tests?.length !== 1 || data.code !== compiled) throw Error('plan');
          const t = data.tests[0],
            proc = run(command, t.input);
          if (proc.status !== 0) throw Error('process');
          const passed = proc.stdout.trim() === t.expected_output.trim();
          const verdict = passed ? 'accepted' : 'wrong_answer';
          return {
            data: {
              total: 1,
              passed: Number(passed),
              verdict,
              tests: [{ hidden: t.hidden, verdict, ...(!t.hidden && { output: proc.stdout }) }],
            },
          };
        },
      },
    });
    for (const kind of kinds) {
      const job = await plan(doc, kind, language, code);
      const results = [];
      for (const task of job.tasks) {
        if (compiled !== task.source) {
          compiled = task.source;
          fs.writeFileSync(path.join(dir, config.file), compiled);
          if (config.compile && run(config.compile).status !== 0) throw Error('compiler');
        }
        const [raw] = await provider.execute(job.spec.language, [task]);
        const row = await runner.evaluate(job.spec, task, raw);
        results.push(row);
        if (!row.passed && kind === 'submit') break;
      }
      const { data } = runner.summarize({ ...job, results });
      result[kind] = {
        verdict: data.verdict,
        passed: data.passedCount,
        total: data.totalCount,
        skipped: data.skippedCount,
        private: job.tasks.filter((t) => t.hidden).length,
      };
    }
    return result;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
module.exports = { languages, exercise, plan };
if (require.main === module) {
  const doc = require('../../audit/.local-checkpoints/standalone.private.json').docs.find(
    (x) => x.slug === 'third-maximum-number',
  );
  exercise(doc, 'cpp', languages.cpp.last)
    .then(console.log)
    .catch((e) => {
      console.log(e.name, e.code);
      process.exitCode = 1;
    });
}
