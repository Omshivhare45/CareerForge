// These exercises allow solutions in any order. Keep the sequence inside
// a partition, chessboard, or transformation path intact.
const unordered = new Set([
  'a2z-37', 'a2z-23', 'a2z-876', 'a2z-878', 'a2z-864', 'a2z-865', 'a2z-868',
  'a2z-866', 'a2z-875', 'a2z-871', 'a2z-870', 'a2z-142', 'a2z-121', 'a2z-510', 'a2z-511','a2z-867'
]);
const combinations = new Set(['a2z-497','a2z-27', 'a2z-28', 'a2z-878', 'a2z-864', 'a2z-865', 'a2z-868', 'a2z-866', 'a2z-142']);

function canonical(text, id) {
  const value = JSON.parse(text);
  if (!Array.isArray(value) || !(unordered.has(id) || combinations.has(id))) return JSON.stringify(value);
  const rows = value.map(row => JSON.stringify(combinations.has(id) && Array.isArray(row) ? row.sort() : row));
  return JSON.stringify(rows.sort());
}

export function matchesSample(actual, expected, id, input) {
  if(input&&ruleIds.has(id)){
    try{return validateAlternative(id,JSON.parse(actual),JSON.parse(expected),input.split('\n').map(JSON.parse));}
    catch{return false;}
  }
  if (id === 'a2z-78'||id==='a2z-489'||id==='a2z-877') {
    try {
      const value = JSON.parse(actual);
      return Number.isFinite(value) && Math.abs(value - Number(expected)) <= 1e-6;
    } catch { return false; }
  }
  if (id === 'a2z-65' && input) {
    try {
      const matrix = JSON.parse(input);
      const point = JSON.parse(actual);
      if (!Array.isArray(point) || point.length !== 2 || !point.every(Number.isInteger)) return false;
      const [i,j] = point;
      const value = matrix[i]?.[j];
      return value !== undefined && [[i-1,j],[i+1,j],[i,j-1],[i,j+1]].every(
        ([r,c]) => value > (matrix[r]?.[c] ?? -Infinity)
      );
    } catch { return false; }
  }
  if (id === 'a2z-75' && input) {
    try {
      const values = JSON.parse(input);
      const index = JSON.parse(actual);
      return Number.isInteger(index) && index >= 0 && index < values.length &&
        values[index] > (values[index-1] ?? -Infinity) &&
        values[index] > (values[index+1] ?? -Infinity);
    } catch { return false; }
  }
  if (id === 'a2z-502' && input) {
    try {
      const [size, edges] = input.split('\n').map(JSON.parse);
      const order = JSON.parse(actual);
      if (!Array.isArray(order) || order.length !== size || new Set(order).size !== size ||
          !order.every(v => Number.isInteger(v) && v >= 0 && v < size)) return false;
      const position = new Map(order.map((v,i) => [v,i]));
      return edges.every(([u,v]) => position.get(u) < position.get(v));
    } catch { return false; }
  }
  const normalize = text => text.replace(/\r\n?/g, '\n').split('\n').map(line => line.trimEnd()).join('\n').replace(/\n+$/, '');
  try {
    return canonical(actual, id) === canonical(expected, id);
  } catch {
    return normalize(actual) === normalize(expected);
  }
}


export function comparisonFor(id) {
  if(ruleIds.has(id))return 'semantic validator';
  if(['a2z-489','a2z-877'].includes(id))return 'absolute tolerance 1e-6';
  if (id === 'a2z-65') return 'strict grid peak';
  if (id === 'a2z-78') return 'absolute tolerance 1e-6';
  if (id === 'a2z-75') return 'strict peak index';
  if (id === 'a2z-502') return 'topological ordering';
  if (combinations.has(id)) return 'unordered combinations';
  return unordered.has(id) ? 'unordered outer array' : 'JSON ordered or text';
}

const ruleIds=new Set(['a2z-570','a2z-572','a2z-573','a2z-313','a2z-603','a2z-505','a2z-503','a2z-526','a2z-102']);
function subsequence(s,t){
 let i=0;
 for(const c of t)if(s[i]===c)i++;
 return i===s.length;
}
function validTree(a,values){
 if(!Array.isArray(a))return false;
 const slots=[[-Infinity,Infinity]];
 for(let i=0;i<a.length;i++){
   if(!slots[i])return false;
   const v=a[i]; if(v===null)continue;
   const [lo,hi]=slots[i];
   if(!Number.isInteger(v)||v<=lo||v>=hi||!values.delete(v))return false;
   slots.push([lo,v],[v,hi]);
 }
 return !values.size;
}
function validateAlternative(id,out,answer,[a,b,c]){
 if(id==='a2z-313')return typeof out==='string'&&out.length===answer.length&&subsequence(a,out)&&subsequence(b,out);
 if(id==='a2z-503'){
   if(typeof out!=='string'||out.length!==answer.length)return false;
   if(!out)return true;
   if(out.length!==b||new Set(out).size!==b||[...out].some(x=>x<'a'||x.charCodeAt(0)>=97+b))return false;
   return c.slice(1).every((word,i)=>{
     const prev=c[i];let j=0;
     while(j<prev.length&&prev[j]===word[j])j++;
     return j===prev.length||(j<word.length&&out.indexOf(prev[j])<out.indexOf(word[j]));
   });
 }
 if(!Array.isArray(out))return false;
 if(id==='a2z-102'){
   const values=new Set(a.filter(x=>x!==null));values.delete(b);
   return validTree(out,values);
 }
 if(!out.every(Number.isSafeInteger))return false;
 if(id==='a2z-505'){
   if(!answer.length)return !out.length;
   if(out.length!==a||new Set(out).size!==a||out.some(v=>v<0||v>=a))return false;
   const positions=[];out.forEach((v,i)=>positions[v]=i);
   return b.every(([course,pre])=>positions[pre]<positions[course]);
 }
 if(id==='a2z-526'){
   if(answer[0]===-1)return out.length===1&&out[0]===-1;
   if(out.length<3||out[0]!==answer[0]||out[1]!==1||out.at(-1)!==a||new Set(out.slice(1)).size!==out.length-1)return false;
   const weights=new Map();
   for(const [x,y,w]of c){const key=x+','+y;const best=Math.min(weights.get(key)??Infinity,w);weights.set(key,best);weights.set(y+','+x,best)}
   let cost=0;for(let i=2;i<out.length;i++)cost+=weights.get(out[i-1]+','+out[i]);
   return cost===answer[0];
 }
 if(id==='a2z-603'){
  const allowed=new Set(a);
  return out.length===answer.length&&out.sort((x,y)=>x-y).every((x,i)=>allowed.delete(x)&&(!i||x%out[i-1]===0));
 }
 if(id==='a2z-573')a[b]=c;
 if(a.length!==out.length)return false;
 const freq=new Map();for(const v of a)freq.set(v,1+(freq.get(v)||0));
 return out.every((v,i)=>{
   if(!freq.get(v))return false;
   freq.set(v,freq.get(v)-1);
   return !i||(id==='a2z-572'?out[(i-1)>>1]>=v:out[(i-1)>>1]<=v);
 });
}
