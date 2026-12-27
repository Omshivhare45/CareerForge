// Functional evidence for the four identity-sensitive contracts. A verdict from
// a trusted solution cannot certify process isolation against a hostile program.
const { problems } = require('./inventory');
const { sheetTasks } = require('../../services/sheetJudge');
const { checkBatch, run, names } = require('./languages');
const { digest } = require('../../services/sheetSuites');
const fs = require('fs'),
  os = require('os'),
  path = require('path');
const cpp = {
  448: 'ListNode *fast=head;while(fast&&fast->next){head=head->next;fast=fast->next->next;}return head;',
  621: 'ListNode *a=headA,*b=headB;while(a!=b){a=a?a->next:headB;b=b?b->next:headA;}return a;',
  622: 'unordered_set<ListNode*> seen;while(head&&seen.insert(head).second)head=head->next;return head;',
  611: 'unordered_map<ListNode*,ListNode*> m;for(auto n=head;n;n=n->next)m[n]=new ListNode(n->val);for(auto n=head;n;n=n->next){m[n]->random=m[n->random];m[n]->next=m[n->next];}return m[head];',
};
const java = {
  448: 'ListNode fast=head;while(fast!=null&&fast.next!=null){head=head.next;fast=fast.next.next;}return head;',
  621: 'ListNode a=headA,b=headB;while(a!=b){a=a!=null?a.next:headB;b=b!=null?b.next:headA;}return a;',
  622: 'Set<ListNode> seen=new HashSet<>();while(head!=null&&seen.add(head))head=head.next;return head;',
  611: 'Map<ListNode,ListNode> m=new IdentityHashMap<>();for(ListNode n=head;n!=null;n=n.next)m.put(n,new ListNode(n.val));for(ListNode n=head;n!=null;n=n.next){m.get(n).random=m.get(n.random);m.get(n).next=m.get(n.next);}return m.get(head);',
};
const python = {
  448: 'fast=head\nwhile fast and fast.next:head,fast=head.next,fast.next.next\nreturn head',
  621: 'a,b=headA,headB\nwhile a is not b:a,b=(a.next if a else headB),(b.next if b else headA)\nreturn a',
  622: 'seen=set()\nwhile head and head not in seen:seen.add(head);head=head.next\nreturn head',
  611: 'm={None:None};n=head\nwhile n:m[n]=ListNode(n.val);n=n.next\nn=head\nwhile n:m[n].random=m[n.random];m[n].next=m[n.next];n=n.next\nreturn m[head]',
};
const fingerprint = () =>
  digest([require('./qualify').driverKey(), fs.readFileSync(__filename, 'utf8')]);
async function main() {
  const { methodSpec } = await import('../../shared/striver/sheetStarter.mjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-nodes-'));
  const results = [];
  try {
    for (const [lang, bodies] of Object.entries({ cpp, java, python })) {
      const cmd =
        lang === 'python'
          ? [['py', '-3'], ['python3'], ['python']].find(
              (x) => run(dir, x[0], x.slice(1).concat('--version')).status === 0,
            )
          : null;
      const tasks = [];
      for (const [n, body] of Object.entries(bodies)) {
        const id = 'a2z-' + n;
        const s = methodSpec(
          problems.find((p) => p.id === id),
          lang,
        );
        const code =
          lang === 'python'
            ? s.starter.replace('        pass', '        ' + body.replaceAll('\n', '\n        '))
            : s.starter.replace('        \n', '        ' + body + '\n');
        for (const t of await sheetTasks(id, names[lang], code, false, 'function')) {
          tasks.push({
            id,
            execute: true,
            source: t.source,
            check: (value) => {
              try {
                return JSON.stringify(JSON.parse(value)) === JSON.stringify(JSON.parse(t.expected));
              } catch {
                return false;
              }
            },
          });
        }
      }
      const rows = checkBatch(lang, tasks, dir, cmd);
      for (const n of Object.keys(bodies)) {
        const id = 'a2z-' + n,
          group = rows.filter((r) => r.id === id);
        results.push({
          lang,
          id,
          passed: group.filter((r) => r.stage === 'passed').length,
          required: group.length,
        });
      }
    }
    console.log(results);
    fs.writeFileSync(
      path.resolve(__dirname, '../../audit/a2z-node-solutions.json'),
      JSON.stringify({ fingerprint: fingerprint(), results }, null, 2) + '\n',
    );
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
