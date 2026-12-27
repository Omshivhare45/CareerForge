// Additional answer-producing programs. Shared bodies use only the intersection
// of Java and C++ syntax. Sorting probes check the specified output, not technique.
const cpp = {},
  java = {};
function add(
  ids,
  body,
  javaBody = body
    .replaceAll('values.size()', 'values.length')
    .replaceAll('max(', 'Math.max(')
    .replaceAll('min(', 'Math.min(')
    .replaceAll('sqrt(', 'Math.sqrt('),
) {
  for (const n of [ids].flat()) {
    cpp[n] = body;
    java[n] = javaBody;
  }
}
add(367, 'int d=1;while(n>=10){n/=10;d++;}return d;');
add(368, 'int k=0;while(n>0){k+=n%2;n/=10;}return k;');
add(375, 'int k=0;while(n>0){k=max(k,n%10);n/=10;}return k;');
add(
  [376, 374],
  'long long k=0;int t=n;while(t>0){k=10*k+t%10;t/=10;}return (int)k;',
  'long k=0;int t=n;while(t>0){k=10*k+t%10;t/=10;}return (int)k;',
);
for (const m of [cpp, java]) m[374] = m[374].replace('(int)k', 'n==k');
add([380, 371], 'int x=1;while(n>1)x*=n--;return x;');
add([365, 377], 'if(n<2)return false;for(int i=2;i<=n/i;i++)if(n%i==0)return false;return true;');
add(
  364,
  'if(n<=1)return false;int s=1;for(int i=2;i<=n/i;i++)if(n%i==0){s+=i;if(i!=n/i)s+=n/i;}return s==n;',
);
add(369, 'int k=0;for(int x=2;x<=n;x++){int i=2;while(i<=x/i&&x%i!=0)i++;if(i>x/i)k++;}return k;');
add(372, 'while(n2!=0){int r=n%n2;n=n2;n2=r;}return n;');
add(373, 'int a=n,b=n2;while(b!=0){int r=a%b;a=b;b=r;}return n/a*n2;');
add(385, 'while(n>=10){int x=0;while(n>0){x+=n%10;n/=10;}n=x;}return n;');
add(386, 'int k=0;for(int i=1;i<=n;i++)k+=i;return k;');
add([381, 287], 'int a=0,b=1;while(n-->0){int t=a+b;a=b;b=t;}return a;');
for (const m of [java, cpp]) m[287] = m[287].replace('return a;', 'return b;');
add([343, 384], 'int s=0;for(int x:values)s+=x;return s;');
add(341, 'int s=0;for(int x:values)s+=x&1;return s;');
add([340, 379], 'for(int i=1;i<values.size();i++)if(values[i-1]>values[i])return false;return true;');
add(
  [342, 382, 383, 397],
  'reverse(values.begin(),values.end());return values;',
  'for(int i=0,j=values.length-1;i<j;i++,j--){var t=values[i];values[i]=values[j];values[j]=t;}return values;',
);
add(
  [378, 396],
  'return equal(s.begin(),s.end(),s.rbegin());',
  'return s.equals(new StringBuilder(s).reverse().toString());',
);
add(
  398,
  'return text.size()==text2.size()&&(text+text).find(text2)!=string::npos;',
  'return text.length()==text2.length()&&(text+text).contains(text2);',
);
add(
  [943, 944, 945, 946, 947, 574, 36],
  'sort(values.begin(),values.end());return values;',
  'Arrays.sort(values);return values;',
);
add([41, 81, 87], 'for(int i=0;i<values.size();i++)if(values[i]==n)return i;return -1;');
add(88, 'for(int x:values)if(x==n)return true;return false;');
add(38, 'int a=values[0];for(int v:values)a=max(a,v);return a;');
add(83, 'int a=values[0];for(int v:values)a=min(a,v);return a;');
add(84, 'int j=0;for(int i=1;i<values.size();i++)if(values[i]<values[j])j=i;return j;');
add(
  43,
  'int a=values[0],b=values[0];for(int v:values)a=max(a,v);for(int v:values)if(v<a&&(b==a||b<v))b=v;return b==a?-1:b;',
);
add(
  39,
  'int m=values.size();if(m==0)return values;auto b=values;for(int i=0;i<m;i++)b[i]=values[(i+n)%m];return b;',
  'int m=values.length;if(m==0)return values;int[] b=new int[m];for(int i=0;i<m;i++)b[i]=values[(i+n)%m];return b;',
);
for (const m of [cpp, java]) m[40] = m[39].replace('(i+n)', '(i+1)');
add(
  46,
  'int i=0;for(int x:nums)if(x!=0)nums[i++]=x;while(i<nums.size())nums[i++]=0;',
  'int i=0;for(int x:nums)if(x!=0)nums[i++]=x;while(i<nums.length)nums[i++]=0;',
);
add(47, 'int k=0;for(int i=0;i<values.size();i++)if(i==0||values[i]!=values[i-1])k++;return k;');
add(44, 'int k=values.size();for(int i=0;i<values.size();i++)k^=i^values[i];return k;');
add(22, 'int k=0,c=0;for(int v:values){if(c==0)k=v;c+=k==v?1:-1;}return k;');
add(
  37,
  'for(int i=0;i<nums.size();i++)for(int j=i+1;j<nums.size();j++)if(nums[i]+nums[j]==target)return {i,j};return {};',
  'for(int i=0;i<nums.length;i++)for(int j=i+1;j<nums.length;j++)if(nums[i]+nums[j]==target)return new int[]{i,j};return new int[0];',
);
add(
  [20, 26],
  'int k=0;for(int i=0;i<values.size();i++)for(int j=0;j<i;j++)if(values[j]>1LL*values[i])k++;return k;',
  'int k=0;for(int i=0;i<values.length;i++)for(int j=0;j<i;j++)if(values[j]>1L*values[i])k++;return k;',
);
for (const m of [cpp, java]) m[26] = m[26].replace('1L', '2L');
add(
  24,
  'int lo=values[0],hi=lo,b=lo;for(int i=1;i<values.size();i++){int v=values[i],x=lo*v,y=hi*v;lo=min(v,min(x,y));hi=max(v,max(x,y));b=max(b,hi);}return b;',
);
add(
  [564, 561, 562, 605],
  'int k=0;for(int i=0;i<values.size();i++){int s=0;for(int j=i;j<values.size();j++){s+=values[j];if(s==n)k=max(k,j-i+1);}}return k;',
);
for (const m of [cpp, java]) {
  m[605] = m[605].replace('s==n', 's==0');
  m[561] = m[561].replace(/k=(Math\.)?max\(k,j-i\+1\)/, 'k++');
  m[562] = m[561].replace('s+=', 's^=');
}
add([80, 89], 'int k=0;for(int x:values)if(x<n)k++;return k;');
add(82, 'int k=0;for(int x:values)if(x<=n2)k++;return k;');
add([90, 143], 'int k=0;for(int x:values)k^=x;return k;');
add(144, 'int a=0,b=0;for(int x:values){a=(a^x)&~b;b=(b^x)&~a;}return a;');
add(92, 'return (int)sqrt(n);');
add(75, 'int j=0;for(int i=1;i<values.size();i++)if(values[i]>values[j])j=i;return j;');
add(141, 'return __builtin_popcount(n^n2);', 'return Integer.bitCount(n^n2);');
add(542, 'int goal=values.size()-1;for(int i=goal;i>=0;i--)if(values[i]>=goal-i)goal=i;return goal==0;');
add(
  922,
  'int s=0;for(int i=0;i<n;i++)s+=values[i];int b=s;for(int i=0;i<n;i++){s+=values[values.size()-1-i]-values[n-1-i];b=max(b,s);}return b;',
);
add(29, 'int s=0,b=nums[0];for(int v:nums){s=max(v,s+v);b=max(s,b);}return b;');
module.exports = { cpp, java };
