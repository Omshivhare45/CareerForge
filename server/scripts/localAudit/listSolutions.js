const helpers = `
function nodes(head, field = 'next') {
  const order = [];
  while (head && !order.includes(head)) {
    order.push(head);
    head = head[field];
  }
  return order;
}
function chain(values, field = 'next') {
  const list = values.map(x => new ListNode(x));
  list.forEach((n,i) => {
    n[field] = list[i+1] ?? null;
    if ('prev' in n) n.prev = list[i-1] ?? null;
  });
  return list[0] ?? null;
}
function loop(head) {
  const all = nodes(head);
  return all.at(-1)?.next ?? null;
}
const vals = h => nodes(h).map(n => n.val);
const sorted = a => a.sort((x,y) => x-y);
`;
const bodies = {
  624: 'return vals(head)',
  352: 'return head.next',
  354: 'return chain(vals(head).slice(0,-1))',
  353: 'return chain(vals(head).filter((_,i)=>i!==k-1))',
  351: 'return chain(vals(head).filter(v=>v!==x))',
  356: 'return chain([x,...vals(head)])',
  358: 'return chain([...vals(head),x])',
  357: 'const a=vals(head); a.splice(k-1,0,x); return chain(a)',
  359: 'return chain(vals(head).flatMap(v=>v===target?[x,v]:[v]))',
  347: 'return chain(nums)',
  350: 'return chain(vals(head).slice(0,-1))',
  349: 'return chain(vals(head).filter((_,i)=>i!==k-1))',
  363: 'node.prev.next=node.next; if(node.next)node.next.prev=node.prev',
  361: 'return chain([x,...vals(head)])',
  362: 'const a=vals(head); a.splice(-1,0,x); return chain(a)',
  360: 'const a=vals(head); a.splice(k-1,0,x); return chain(a)',
  355: 'const n=new ListNode(x); n.prev=node.prev; n.next=node; node.prev.next=n; node.prev=n',
  625: 'const num=h=>BigInt(vals(h).reverse().join("")); return chain(String(num(headA)+num(headB)).split("").reverse().map(Number))',
  628: 'const a=vals(head); return chain(a.filter((_,i)=>!(i%2)).concat(a.filter((_,i)=>i%2)))',
  629: 'return chain(sorted(vals(head)))',
  626: 'const a=vals(head); a.splice(-n,1); return chain(a)',
  627: 'return chain(vals(head).reverse())',
  617: 'return chain(String(BigInt(vals(head).join(""))+1n).split("").map(Number))',
  448: 'const a=nodes(head); return a[Math.floor(a.length/2)]',
  619: 'const a=vals(head); a.splice(Math.floor(a.length/2),1); return chain(a)',
  618: 'const a=vals(head); return a.join()===a.reverse().join()',
  621: 'return nodes(headA).find(n=>nodes(headB).includes(n)) ?? null',
  620: 'return !!loop(head)',
  622: 'return loop(head)',
  623: 'return nodes(loop(head)).length',
  614: 'const a=vals(head),b=[]; while(a.length>=k)b.push(...a.splice(0,k).reverse()); return chain([...b,...a])',
  615: 'const a=vals(head); return chain(a.splice(-(k%a.length)).concat(a))',
  613: 'return chain(sorted([...vals(headA),...vals(headB)]))',
  612: 'return chain(sorted(nodes(head).flatMap(n=>nodes(n,"child").map(v=>v.val))),"child")',
  616: 'return chain(sorted(vals(head)))',
  611: 'const a=nodes(head),b=nodes(chain(vals(head))); a.forEach((n,i)=>b[i].random=b[a.indexOf(n.random)]??null); return b[0]',
  609: 'return chain(vals(head).filter(v=>v!==target))',
  610: 'return chain([...new Set(vals(head))])',
  452: 'const a=vals(head); return a.flatMap(v=>v<target-v&&a.includes(target-v)?[[v,target-v]]:[])'
};

module.exports={helpers,bodies};
