// Local compatibility probe. Never accept source from a request or a database.
// Only trusted reference implementations are run. Other signatures use throwing stubs.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs'),
  path = require('node:path'),
  os = require('node:os');
const { problems } = require('./inventory');
const { sheetTasks } = require('../../services/sheetJudge');
const { digest } = require('../../services/sheetSuites');
const priority = new Set(['a2z-42', 'a2z-73', 'a2z-74', 'a2z-79', 'a2z-67', 'a2z-926', 'a2z-290']);
const cpp = {
  42: 'int b=0,c=0;for(int x:values){c=x?c+1:0;b=max(b,c);}return b;',
  73: 'sort(values.begin(),values.end());int l=0,h=values.back()-values[0];while(l<h){int d=l+(h-l+1)/2,p=values[0],cnt=1;for(int i=1;i<n;i++)if(values[i]-p>=d){p=values[i];cnt++;}if(cnt>=n2)l=d;else h=d-1;}return l;',
  74: 'if(n>values.size())return -1;int l=*max_element(values.begin(),values.end()),h=accumulate(values.begin(),values.end(),0);while(l<h){int m=l+(h-l)/2,s=0,c=1;for(int v:values){if(s+v>m){s=0;c++;}s+=v;}if(c>n)l=m+1;else h=m;}return l;',
  67: 'vector<int> a;for(auto &r:matrix)a.insert(a.end(),r.begin(),r.end());sort(a.begin(),a.end());return a[a.size()/2];',
  926: 'int b=0,i=0;map<int,int> m;for(int j=0;j<values.size();j++){m[values[j]]++;while(m.size()>2){int x=values[i++];if(!--m[x])m.erase(x);}b=max(b,j-i+1);}return b;',
  290: 'int n=values.size();if(n==1)return values[0];int b=0;for(int i=0;i<2;i++){int p=0,q=0;for(int j=i;j<n-1+i;j++){int z=max(q,p+values[j]);p=q;q=z;}b=max(b,q);}return b;',
};
const java = {
  42: 'int b=0,c=0;for(int x:values){c=x==1?c+1:0;b=Math.max(b,c);}return b;',
  73: cpp[73]
    .replace('sort(values.begin(),values.end())', 'Arrays.sort(values)')
    .replace('values.back()', 'values[n-1]'),
  74: cpp[74]
    .replace('values.size()', 'values.length')
    .replace(
      '*max_element(values.begin(),values.end()),h=accumulate(values.begin(),values.end(),0)',
      'Arrays.stream(values).max().getAsInt(),h=Arrays.stream(values).sum()',
    ),
  67: 'int[] a=Arrays.stream(matrix).flatMapToInt(Arrays::stream).sorted().toArray();return a[a.length/2];',
  926: 'int b=0,i=0;Map<Integer,Integer> m=new HashMap<>();for(int j=0;j<values.length;j++){m.merge(values[j],1,Integer::sum);while(m.size()>2){int x=values[i++];if(m.merge(x,-1,Integer::sum)==0)m.remove(x);}b=Math.max(b,j-i+1);}return b;',
  290: cpp[290].replace('values.size()', 'values.length').replaceAll('max(', 'Math.max('),
};
const python = {
  42: "return max(map(len,''.join(map(str,values)).split('0')))",
  73: 'values.sort()\nl,h=0,values[-1]-values[0]\nwhile l<h:\n d=(l+h+1)//2\n c,p=1,values[0]\n for x in values[1:]:\n  if x-p>=d:c,p=c+1,x\n if c>=n2:l=d\n else:h=d-1\nreturn l',
  74: 'if n>len(values):return -1\nl,h=max(values),sum(values)\nwhile l<h:\n m=(l+h)//2\n c,s=1,0\n for x in values:\n  if s+x>m:c,s=c+1,0\n  s+=x\n if c>n:l=m+1\n else:h=m\nreturn l',
  67: 'a=sorted(x for row in matrix for x in row)\nreturn a[len(a)//2]',
  926: 'a=Counter()\ni=b=0\nfor j,x in enumerate(values):\n a[x]+=1\n while len(a)>2:\n  y=values[i];i+=1;a[y]-=1\n  if not a[y]:del a[y]\n b=max(b,j-i+1)\nreturn b',
  290: 'def best(a):\n p=q=0\n for x in a:p,q=q,max(q,p+x)\n return q\nreturn values[0] if len(values)==1 else max(best(values[1:]),best(values[:-1]))',
};
const languages = { cpp, java, python };
const names = { cpp: 'C++', java: 'Java', python: 'Python' };
const run = (cwd, cmd, args, input) =>
  spawnSync(cmd, args, {
    input,
    cwd,
    encoding: 'utf8',
    timeout: 120000,
    windowsHide: true,
    maxBuffer: 8000000,
  });
function checkBatch(lang, rows, dir, pythonCmd) {
  const starts = performance.now();
  let compile, result;
  if (lang === 'python') {
    const program =
      "import sys,json,io,contextlib\nclass Probe(Exception):pass\nfor i,(s,execute) in enumerate(json.load(sys.stdin)):\n c=compile(s,'driver','exec')\n if execute:\n  with contextlib.redirect_stdout(io.StringIO()) as out:\n   try: exec(c,{'Probe':Probe})\n   except Probe as e: print(str(e))\n  print(str(i)+' '+out.getvalue().strip())";
    compile = run(
      dir,
      pythonCmd[0],
      [...pythonCmd.slice(1), '-c', program],
      JSON.stringify(rows.map((r) => [r.source, r.execute])),
    );
    result = compile;
  } else {
    const isCpp = lang === 'cpp';
    const source = rows
      .map(({ source }, i) =>
        isCpp
          ? 'namespace Test' +
            i +
            ' {\n' +
            source.replace(/^#include[^\n]*\n/gm, '').replace(/int main\(\)/, 'void invoke()') +
            '\n}'
          : 'class Test' +
            i +
            ' {\n' +
            source
              .replace(/^import java.util.\*;/m, '')
              .replace('public class Main', 'static class Main') +
            '\n}',
      )
      .join('\n');
    const body = rows
      .map(({ execute }, i) =>
        !execute
          ? ''
          : isCpp
            ? 'std::cout<<"' +
              i +
              ' ";try{Test' +
              i +
              '::invoke();}catch(const std::string& e){std::cout<<e;}std::cout<<"\\n";'
            : 'System.out.print("' +
              i +
              ' ");try{Test' +
              i +
              '.Main.main(new String[0]);}catch(Probe e){System.out.print(e.getMessage());}System.out.println();',
      )
      .join('\n');
    const file = isCpp ? 'batch.cpp' : 'Batch.java';
    fs.writeFileSync(
      path.join(dir, file),
      isCpp
        ? '#include <bits/stdc++.h>\n' + source + '\nint main(){' + body + '}'
        : 'import java.util.*;\nclass Probe extends RuntimeException{Probe(String s){super(s);}}\n' +
            source +
            '\npublic class Batch { public static void main(String[] args) throws Exception {' +
            body +
            '}}',
    );
    compile = isCpp
      ? run(dir, 'g++', ['-std=c++14', '-O0', file, '-o', 'batch.exe'])
      : run(dir, 'javac', ['-encoding', 'UTF-8', file]);
    if (compile.status === 0)
      result = isCpp
        ? run(dir, path.join(dir, 'batch.exe'), [])
        : run(dir, 'java', ['-cp', '.', 'Batch']);
  }
  if (compile.status !== 0 || result?.status !== 0) {
    if (rows.length === 1)
      return [{ id: rows[0].id, stage: compile.status !== 0 ? 'compile failure' : 'runtime failure' }];
    const half = rows.length >> 1;
    return [rows.slice(0, half), rows.slice(half)].flatMap((part) =>
      checkBatch(lang, part, dir, pythonCmd),
    );
  }
  const outputs = new Map(
    result.stdout
      .trim()
      .split(/\r?\n/)
      .map((s) => [s.split(' ')[0], s.slice(s.indexOf(' ') + 1)]),
  );
  return rows.map((r, i) => ({
    id: r.id,
    stage: !r.execute
      ? 'compiled'
      : (r.check ? r.check(outputs.get(String(i))) : outputs.get(String(i)) === r.expected)
        ? 'passed'
        : 'wrong answer',
  }));
}
async function main() {
  const { methodSpec } = await import('../../shared/striver/sheetStarter.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'careerforge-drivers-'));
  const report = {};
  const dest = path.resolve(__dirname, '../../audit/a2z-languages.json');
  try {
    for (const [lang, bodies] of Object.entries(languages)) {
      const pythonCmd =
        lang === 'python'
          ? [['python3'], ['python'], ['py', '-3']].find(
              ([cmd, ...args]) => run(dir, cmd, [...args, '--version']).status === 0,
            )
          : null;
      if (lang === 'python' && !pythonCmd) {
        report[lang] = { unavailable: true };
        continue;
      }
      const rows = [];
      for (const p of problems) {
        const n = Number(p.id.slice(4)),
          execute = priority.has(p.id);
        const body =
          bodies[n === 79 ? 74 : n] ??
          (lang === 'cpp'
            ? 'throw 1;'
            : lang === 'java'
              ? 'throw new RuntimeException();'
              : 'raise RuntimeError()');
        const starter = methodSpec(p, lang).starter;
        const code =
          lang === 'python'
            ? starter.replace('        pass', '        ' + body.replaceAll('\n', '\n        '))
            : starter.replace('        \n', '        ' + body + '\n');
        const tasks = await sheetTasks(p.id, names[lang], code, false, 'function');
        const inputs = execute ? tasks : [tasks[0], ...tasks.filter((t) => t.caseId)];
        for (const t of inputs) rows.push({ id: p.id, source: t.source, expected: t.expected, execute });
      }
      const detail = [],
        start = performance.now();
      for (let i = 0; i < rows.length; i += 60) {
        const batch = rows.slice(i, i + 60);
        const key = digest([lang, batch, fs.readFileSync(__filename, 'utf8')]);
        const cache = path.resolve(__dirname, '../../audit/.local-checkpoints/native-' + key + '.json');
        fs.mkdirSync(path.dirname(cache), { recursive: true });
        const results = fs.existsSync(cache)
          ? JSON.parse(fs.readFileSync(cache))
          : checkBatch(lang, batch, dir, pythonCmd);
        if (results.every((r) => ['compiled', 'passed'].includes(r.stage)))
          fs.writeFileSync(cache, JSON.stringify(results));
        detail.push(...results);
      }
      const issues = detail.filter((r) => !['compiled', 'passed'].includes(r.stage));
      report[lang] = {
        questions: new Set(rows.map((r) => r.id)).size,
        drivers: rows.length,
        referencePasses: detail.filter((r) => r.stage === 'passed').length,
        issues,
        elapsedMs: Math.round(performance.now() - start),
        detail,
      };
      console.log(lang, rows.length, report[lang].referencePasses, issues.length);
      fs.writeFileSync(dest, JSON.stringify(report, null, 2));
    }
    fs.writeFileSync(dest, JSON.stringify(report, null, 2));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
module.exports = { languages, names, run, checkBatch };
if (require.main === module)
  main().catch((e) => {
    console.error('Compatibility check failed', e.name, e.code);
    process.exitCode = 1;
  });
