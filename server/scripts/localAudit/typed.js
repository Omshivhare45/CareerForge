// Trusted local implementations for mixed JSON and non-scalar signatures.
const cpp = {
  111: 'return n!=n2 && (n==2 || n2==2);',
  106: 'while(root){if(root->val>max(n,n2))root=root->left;else if(root->val<min(n,n2))root=root->right;else return {root->val};}return {};',
  573: 'values[n]=n2;make_heap(values.begin(),values.end(),greater<int>());return values;',
  96: 'vector<int>a;for(auto x:values2)if(x!="null")a.push_back(stoi(x));sort(a.begin(),a.end());int j=0;string r="[";for(int i=1;i<values.size();i++){if(i>1)r+=",";r+=values[i]=="next"?to_string(a.at(j++)):(j<a.size()?"true":"false");}return r+"]";',
  567: 'int k=stoi(matrix[0][0]);priority_queue<int,vector<int>,greater<int>> q;auto put=[&](int v){q.push(v);if(q.size()>k)q.pop();};string s=matrix[0][1];for(char& c:s)if(c==44||c==91||c==93)c=32;istringstream stream(s);int x;while(stream>>x)put(x);string r="[null";for(int i=1;i<matrix.size();i++){put(stoi(matrix[i][0]));r+=","+to_string(q.top());}return r+"]";',
  1027: 'map<string,int> freq;string r="[null";for(int i=1;i<values.size();i++){auto op=values[i],w=matrix[i].substr(1,matrix[i].size()-2);string v="null";if(op=="insert")freq[w]++;else if(op=="erase")freq[w]--;else{int k=0;for(auto p:freq)if((op=="search"||op=="countWordsEqualTo")?p.first==w:p.first.find(w)==0)k+=p.second;v=op[0]==99?to_string(k):(k?"true":"false");}r+=","+v;}return r+"]";',
};
const java = {
  111: cpp[111],
  106: 'while(root!=null){if(root.val>Math.max(n,n2))root=root.left;else if(root.val<Math.min(n,n2))root=root.right;else return new int[]{root.val};}return new int[0];',
  573: 'values[n]=n2;Arrays.sort(values);return values;',
  96: 'int[] a=Arrays.stream(values2).filter(x->!x.equals("null")).mapToInt(Integer::parseInt).sorted().toArray();int j=0;StringJoiner r=new StringJoiner(",","[","]");for(int i=1;i<values.length;i++)r.add(values[i].equals("next")?String.valueOf(a[j++]):String.valueOf(j<a.length));return r.toString();',
  567: 'int k=Integer.parseInt(matrix[0][0]);PriorityQueue<Integer> q=new PriorityQueue<>();for(String s:matrix[0][1].replace("[","").replace("]","").split(","))if(!s.isEmpty())q.add(Integer.parseInt(s));String r="[null";for(int i=1;i<matrix.length;i++){q.add(Integer.parseInt(matrix[i][0]));while(q.size()>k)q.remove();r+=","+q.element();}return r+"]";',
  1027: 'Map<String,Integer> m=new HashMap<>();String r="[null";for(int i=1;i<values.length;i++){String op=values[i],w=matrix[i].substring(1,matrix[i].length()-1),v="null";if(op.equals("insert")||op.equals("erase"))m.merge(w,op.equals("insert")?1:-1,Integer::sum);else{int k=0;for(String s:m.keySet())if((op.equals("search")||op.equals("countWordsEqualTo"))?s.equals(w):s.startsWith(w))k+=m.get(s);v=op.startsWith("count")?String.valueOf(k):String.valueOf(k>0);}r+=","+v;}return r+"]";',
};
const python = {
  111: 'return (n==2) != (n2==2)',
  106: 'while root:\n if root.val>max(n,n2):root=root.left\n elif root.val<min(n,n2):root=root.right\n else:return [root.val]',
  573: 'values[n]=n2\nimport heapq\nheapq.heapify(values)\nreturn values',
  96: 'a=sorted(x for x in values2 if x!=None)\nreturn [a.pop(0) if op=="next" else bool(a) for op in values[1:]]',
  567: 'import heapq\nk,a=matrix[0]\nr=[None]\nfor v in matrix[1:]:\n a+=v;r.append(heapq.nlargest(k,a)[-1])\nreturn r',
  1027: 'r=[None];a=Counter()\nfor op,w in list(zip(values,matrix))[1:]:\n v=None\n if op=="insert":a[w]+=1\n elif op=="erase":a[w]-=1\n else:\n  v=a[w] if op in ["search","countWordsEqualTo"] else sum(a[s] for s in a if s.startswith(w))\n  if not op.startswith("count"):v=bool(v)\n r.append(v)\nreturn r',
};
for (const m of [cpp, java, python]) m[1028] = m[1027];
module.exports = { cpp, java, python };
