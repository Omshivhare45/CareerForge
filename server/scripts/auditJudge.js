const fs = require('node:fs');
const path = require('node:path');
const {problems} = require('./localAudit/inventory');
const fixtures = require('../shared/striver/striverCases.json');
const {families,generated} = require('../services/judgeFixtures');
const {sheetTasks} = require('../services/sheetJudge');
const {languages} = require('../services/execution/languageMapping');
const client = path.resolve(__dirname,'../../client');
const manifest = path.join(__dirname,'judge-manifest.json');
const runs = fs.existsSync(manifest) ? JSON.parse(fs.readFileSync(manifest)) : {};
// The offline mode must never initialize the live probe or database modules.
const local = process.argv.includes('--local');
const { probes, fingerprintFor } = local ? {probes:[]} : require('./validateJudge');
const evidence = [];

const rows = [];
const plain = html => (html || '').replaceAll('<sup>','^').replace(/<[^>]*>/g,' ').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&nbsp;',' ').replace(/\s+/g,' ').trim();

function record(id,title,collection,source,tests=[],hidden=0){
  const inputs=tests.map(t=>String(t.input??''));
  const issues=[];
  if (!hidden) issues.push('No private tests found');
  if (!tests.length) issues.push('No fixtures found');
  if (new Set(inputs).size!==inputs.length) issues.push('Repeated public inputs');
  if (!plain(source.constraints)) issues.push('Missing constraints');
  const row={
    id,title,collections:[collection],difficulty:source.difficulty??null,
    constraints:plain(source.constraints),timeComplexity:source.time??null,spaceComplexity:source.space??null,
    publicCount:tests.length,hiddenCount:hidden,largestPublicInputBytes:Math.max(0,...inputs.map(x=>Buffer.byteLength(x))),
    largestStressElements:null,edgeCoverage:[],comparison:null,timeSeconds:null,memoryMB:null,
    optimized:null,bruteForce:null,incorrect:null,languages:Object.fromEntries(Object.keys(languages).map(l=>[l,null])),
    issues,fixes:[],status:'Pending Validation'
  };
  rows.push(row);
  return row;
}

async function sheetAudit(){
  const {methodSpec}=await import('../shared/striver/sheetStarter.mjs');
  const {matchesSample,comparisonFor}=await import('../shared/striver/matchesSample.mjs');
  for(const problem of problems){
    const {id,title,step,difficulty}=problem;
    const statement=require(path.join(client,'src/features/dsa/utils/statements',step+'.json'))[id] || {};
    const tests=fixtures[id] || [];
    const row=record(id,title,'Striver A2Z',{...statement,difficulty},tests);

    row.statement=plain(statement.description);
    row.exampleCount=statement.examples?.length??0;
    if(!statement.description || !row.exampleCount) row.issues.push('Incomplete statement');
    row.comparison=comparisonFor(id);
    if(id==='a2z-502') row.fixes.push('Clarified directed edge list input');
    row.comparisonChecks=0;
    for(const [i,t] of tests.entries()){
      if(!matchesSample(t.expected,t.expected,id,t.input) ||
         matchesSample(t.expected+'\n__invalid__',t.expected,id,t.input)){
        row.issues.push('Comparison failed at public case '+(i+1));
      } else row.comparisonChecks++;
    }
    row.timeSeconds=2;
    if (id==='a2z-29') {row.timeComplexity='O(n)';row.spaceComplexity='O(1)';}
    const family=families.get(id);
    if(family){
      row.timeComplexity=family.complexity;
      row.spaceComplexity=family.space;
      const extra=generated(id,tests);
      if(extra.length) row.fixes.push(extra.length+' private reference cases');
      for(const [index,t] of tests.entries()){
        const result=family.solve(...t.input.split('\n').map(JSON.parse));
        const actual=family.text ? result : JSON.stringify(result);
        if(!matchesSample(actual,t.expected,id,t.input)) row.issues.push('Reference mismatch at public case '+(index+1));
      }
      row.referenceChecked=tests.length;
    }
    if(['a2z-37','a2z-502','a2z-75','a2z-65','a2z-78'].includes(id)) row.fixes.push('Comparison corrected');
    if(['a2z-946','a2z-574'].includes(id)) row.fixes.push('Four maximum-size sort cases');
    if(!family) row.issues.push('Public answers need independent verification');
    const args=tests.map(t=>t.input.split('\n').map(JSON.parse));
    for(const [label,check] of Object.entries({empty:x=>x?.length===0,single:x=>x?.length===1,negative:x=>typeof x==='number'&&x<0,zero:x=>x===0,duplicates:x=>Array.isArray(x)&&new Set(x).size<x.length})){
      if(args.some(a=>a.concat(a.flat(3)).some(check))) row.edgeCoverage.push(label);
    }
    for(const [language,{key}] of Object.entries(languages)){
      try {
        const spec=methodSpec(problem,key,statement.examples?.[0]);
        const tasks=await sheetTasks(id,language,spec.starter,false,'function');
        const visible=await sheetTasks(id,language,spec.starter,true,'function');
        const hidden=tasks.filter(t=>t.hidden);
        if(language==='JavaScript'){
          const seen=new Map();
          row.hiddenDuplicates=0;
          row.conflicts=0;
          for(const task of tasks){
            const key=JSON.stringify([task.source,task.input]);
            if(task.hidden && seen.has(key)){
              row.hiddenDuplicates++;
              if(seen.get(key)!==task.expected)row.conflicts++;
            }
            seen.set(key,task.expected);
          }
          if(row.hiddenDuplicates)row.issues.push('Repeated private driver input');
          if(row.conflicts)row.issues.push('Conflicting expected outputs');
        }
        if(visible.length!==tests.length || tasks.length!==visible.length+hidden.length ||
           visible.some((t,i)=>t.hidden || t.expected!==tests[i].expected ||
             tasks[i].hidden || tasks[i].source!==t.source || tasks[i].expected!==t.expected)){
          row.issues.push(language+' run/submit separation failed');
        }
        if(hidden.some(t=>t.expected==null || !t.source)) row.issues.push(language+' private plan failed');
        row.hiddenCount=hidden.length;
        const stress=hidden.filter(t=>t.native);
        if(stress.length){
          row.largestStressElements=id==='a2z-29'?100000:Math.max(...stress.map(t=>t.input.length));
          row.memoryMB=stress[0].memoryLimit??512;
        }
        if(tasks.some(t=>Buffer.byteLength(t.source)>100000)) row.issues.push(language+' source too large');
        row.languages[language]={signature:spec.starter.split('\n').find(line=>line.includes(spec.method+'(')).trim(),drivers:tasks.length,stressLimit:stress[0]?.timeLimit??null,live:null};
      } catch { row.issues.push(language+' driver generation failed'); }
    }
    if(row.hiddenCount) row.issues=row.issues.filter(x=>x!=='No private tests found');
    if(!row.largestStressElements) row.issues.push('No native stress suite');
    row.status=row.issues.some(x=>/failed|mismatch/.test(x))?'Failed Validation':'Partially Verified';
    for(const probe of probes.filter(p=>p.problem===id)){
      const {language,name}=probe;
      const key=[id,language,name].join('/');
      const run=runs[key];
      if(!run || !row.languages[language] || run.fingerprint!==await fingerprintFor(probe)){
        row.issues.push('Missing or stale probe '+key);
        continue;
      }
      const live=row.languages[language].live??={};
      live[name]=run;
      evidence.push([key,run.verdict,run.passedCount+'/'+run.totalCount,run.visibleRuntime??'unknown',run.visibleMemory??'unknown',run.elapsedMs].join(' | '));
      if(language==='C++'){
        if(['optimized','incorrect'].includes(name)) row[name]=run.verdict;
        if(name==='exchange') row.bruteForce=run.verdict;
      }
      const expected={optimized:'AC',alternative:'AC',incorrect:'WA',exception:'RTE',compilation:'CE',wrongType:'CE',malformed:'WA',infinite:'TLE'}[name];
      if(expected && run.verdict!==expected){
        row.issues.push(key+' expected '+expected+' received '+run.verdict);
        row.status='Failed Validation';
      }
      if(['poorPivot','exchange','bubble','selection'].includes(name)&&run.verdict==='AC') row.issues.push(name+' passed within limits');
    }
  }
}

async function main(){
  await sheetAudit();
  const summary={publicSuitesCrossChecked:rows.filter(r=>r.referenceChecked).length,records:rows.length,repairs:rows.filter(r=>r.fixes.length).length,withoutHidden:rows.filter(r=>!r.hiddenCount).length};
  summary.publicComparisonChecks=rows.reduce((sum,r)=>sum+(r.comparisonChecks||0),0);
  summary.liveProbes=evidence.length;
  summary.sheetWithoutHidden=rows.filter(r=>r.id.startsWith('a2z-')&&!r.hiddenCount).length;
  summary.missingConstraints=rows.filter(r=>!r.constraints).length;
  summary.publicReferenceDisagreements=rows.filter(r=>r.issues.some(x=>x.startsWith('Reference mismatch'))).length;
  for(const status of ['Verified','Partially Verified','Failed Validation','Pending Validation']) summary[status]=rows.filter(r=>r.status===status).length;
  const dir=path.join(__dirname,'../audit');
  fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,'judge.json'),JSON.stringify({summary,rows},null,2));
  const lines=['# CareerForge Striver A2Z judge audit','',...Object.entries(summary).map(([key,n])=>'- '+key+' — '+n),'',
    'Each record is a canonical Striver A2Z ID. Existing probe evidence is historical. Partial means structural checks only unless live evidence is listed. Null means unknown. Edge tags describe public inputs. Sheet memory limits refer to native stress cases.','',
    '## Queue evidence','','OnlineCompiler with isolated queue storage. Visible figures are submission response fields. Elapsed milliseconds include queue and network overhead. Private timings and peak memory are unavailable here. A matching plan fingerprint allows a recorded run to be reused. Provider changes require fresh runs.','',
    '| Probe | Verdict | Passed | Visible runtime | Visible memory | Elapsed ms |','|---|---|---|---|---|---|',...evidence,'',
    'Quick Sorting and Heap Sort use four 100,000-element cases. The compact transport uses only 26 distinct values. This limits pivot diversity. A passing last-pivot implementation does not establish a worst-case bound.','',
    '## Remaining work','','Review missing oracles, statement constraints, output equivalence and driver compatibility. Calibrate limits in the provider before qualification. Public fixtures and driver generation alone cannot establish correctness.','',
    '| ID | Problem | Public / hidden | Status | Findings |','|---|---|---|---|---|',
    ...rows.map(r=>[r.id,r.title,r.publicCount+' / '+r.hiddenCount,r.status,r.issues.join(', ')].map(x=>String(x).replaceAll('|','/')).join(' | '))];
  fs.writeFileSync(path.join(dir,'judge.md'),lines.join('\n')+'\n');
  console.log(summary);
}
async function inventory(){
  await sheetAudit();
  return rows.filter(row=>row.publicCount || row.id.startsWith('a2z-')).map(row=>({
    id:row.id,title:row.title,collections:row.collections,publicCount:row.publicCount,hiddenCount:row.hiddenCount,
    hiddenDuplicates:row.hiddenDuplicates||0,conflicts:row.conflicts||0,
    issues:row.issues.filter(s=>!['No native stress suite','Public answers need independent verification'].includes(s))
  }));
}
const run = local ? require('./localAudit').main(process.argv.slice(2).filter(arg=>arg!=='--local'),inventory) : main();
run.catch(e=>{console.error('Inventory failed',e.name,e.code);process.exitCode=1;});
