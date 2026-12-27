// Reviewed solutions and deliberately incorrect submissions. No database code.
const pair = {
  cpp: {
    correct:
      'class Solution {public: vector<int> twoSum(vector<int>& a,int k){unordered_map<int,int> m;for(int i=0;i<a.size();++i){if(m.count(k-a[i]))return {m[k-a[i]],i};m[a[i]]=i;}return {};}};',
    firstPair: 'class Solution {public: vector<int> twoSum(vector<int>& a,int k){return {0,1};}};',
  },
  java: {
    correct:
      'class Solution {public int[] twoSum(int[] a,int k){Map<Integer,Integer> m=new HashMap<>();for(int i=0;i<a.length;i++){if(m.containsKey(k-a[i]))return new int[]{m.get(k-a[i]),i};m.put(a[i],i);}return new int[0];}}',
    firstPair: 'class Solution {public int[] twoSum(int[] a,int k){return new int[]{0,1};}}',
  },
  python: {
    correct:
      'class Solution:\n    def twoSum(self,a,k):\n        seen={}\n        for i,v in enumerate(a):\n            if k-v in seen:return [seen[k-v],i]\n            seen[v]=i',
    firstPair: 'class Solution:\n    def twoSum(self,a,k):return [0,1]',
  },
  javascript: {
    correct:
      'function twoSum(a,k){let m=new Map;for(let i=0;i<a.length;i++){if(m.has(k-a[i]))return [m.get(k-a[i]),i];m.set(a[i],i)}}',
    firstPair: 'function twoSum(){return [0,1]}',
    reuseIndex:
      'function twoSum(a,k){for(let i=0;i<a.length;i++){let j=a.indexOf(k-a[i]);if(j>=0)return [i,j]}return []}',
    reverseOrder:
      'function twoSum(a,k){for(let i=0;i<a.length;i++){let j=a.indexOf(k-a[i],i+1);if(j>=0)return [j,i]}return []}',
  },
};
const maximum = {
  cpp: {
    correct:
      'class Solution {public: int maxSubArray(vector<int>& a){int best=INT_MIN,sum=0;for(int x:a){sum=max(x,x+sum);best=max(best,sum);}return best;}};',
    empty:
      'class Solution {public: int maxSubArray(vector<int>& a){int best=0,sum=0;for(int x:a){sum=max(0,x+sum);best=max(best,sum);}return best;}};',
  },
  java: {
    correct:
      'class Solution {public int maxSubArray(int[] a){int best=a[0],sum=0;for(int x:a){sum=Math.max(x,x+sum);best=Math.max(best,sum);}return best;}}',
    empty:
      'class Solution {public int maxSubArray(int[] a){int best=0,sum=0;for(int x:a){sum=Math.max(0,x+sum);best=Math.max(best,sum);}return best;}}',
  },
  python: {
    correct:
      'class Solution:\n    def maxSubArray(self,a):\n        best,s=a[0],0\n        for x in a:s=max(x,x+s);best=max(best,s)\n        return best',
    empty:
      'class Solution:\n    def maxSubArray(self,a):\n        best=s=0\n        for x in a:s=max(0,x+s);best=max(best,s)\n        return best',
  },
  javascript: {
    correct:
      'function maxSubArray(a){let b=a[0],s=0;for(let x of a){s=Math.max(x,x+s);b=Math.max(b,s)}return b}',
    empty:
      'function maxSubArray(a){let b=0,s=0;for(let x of a){s=Math.max(x,x+s);b=Math.max(b,s)}return b}',
    positiveOnly: 'function maxSubArray(a){return a.reduce((s,x)=>s+Math.max(0,x),0)}',
    suffix: 'function maxSubArray(a){return a.reduce((s,x)=>Math.max(x,s+x),0)}',
  },
};
module.exports = { pair, maximum };
