"""Offline reference library for trusted generated Python drivers only."""
import bisect
import collections
import contextlib
import functools
import heapq
import io
import itertools
import json
import math
import operator
import sys

PATTERNS = [401,412,416,417,418,419,420,421,422,402,403,404,405,406,407,408,409,410,411,413,414,415]


def pattern(p, n):
    height = 2*n if p in (9,19) else 2*n-1 if p in (10,20,22) else n
    for i in range(height):
        k = min(i+1, height-i) if height > n else i+1
        if p in (5,6,8,15,19):
            k = n+1-k
        if p == 1: yield '*'*n
        if p in (2,5,10): yield '*'*k
        if p in (3,6): yield ''.join(map(str,range(1,k+1)))
        if p == 4: yield str(k)*k
        if p in (7,8,9): yield ('*'*(2*k-1)).center(2*n-1).rstrip()
        if p == 11: yield ' '.join(str((i-j+1)&1) for j in range(k))
        if p == 12: yield ''.join(str(min(j+1,2*n-j)) if min(j+1,2*n-j)<=k else ' ' for j in range(2*n))
        if p == 13: yield ' '.join(map(str,range(i*(i+1)//2+1,k*(k+1)//2+1)))
        if p in (14,15): yield ''.join(chr(65+j) for j in range(k))
        if p == 16: yield chr(65+i)*k
        if p == 17: yield ''.join(' ' if j<n-k else chr(65+k-1-abs(n-1-j)) for j in range(n+k-1))
        if p == 18: yield ' '.join(chr(65+j) for j in range(n-k,n))
        if p in (19,20): yield ''.join('*' if min(j,2*n-j-1)<k else ' ' for j in range(2*n))
        if p == 21: yield ''.join('*' if i in (0,n-1) or j in (0,n-1) else ' ' for j in range(n))
        if p == 22: yield ' '.join(str(n-min(i,j,height-1-i,height-1-j)) for j in range(height))


def linked(q, Node, head, b=None, c=None):
    if q in (620,623):
        visited = {}
        while head and head not in visited:
            visited[head] = len(visited)
            head = head.next
        if q == 620: return head is not None
        return len(visited)-visited[head] if head else 0
    if q == 448:
        fast = head
        while fast and fast.next:
            head,fast = head.next,fast.next.next
        return head
    def items(h):
        while h:
            yield h
            h = h.next
    nodes = list(map(Node,head)) if q == 347 else list(items(head))
    if q == 624: return [n.val for n in nodes]
    if q == 618: return all(x.val==y.val for x,y in zip(nodes,reversed(nodes)))
    if q in (352,354,350,353,349,626,619):
        idx = {352:0,354:-1,350:-1,619:len(nodes)//2}.get(q)
        if idx is None: idx = -b if q==626 else b-1
        if nodes: nodes.pop(idx)
    if q == 351:
        for n in nodes:
            if n.val == b:
                nodes.remove(n)
                break
    if q in (356,361,358,357,360,362):
        pos = {356:0,361:0,358:len(nodes),362:-1}.get(q)
        nodes.insert(c-1 if pos is None else pos,Node(b))
    if q == 628: nodes = nodes[::2]+nodes[1::2]
    if q == 627: nodes.reverse()
    if q == 614:
        for j in range(b,len(nodes)+1,b):
            nodes[j-b:j] = reversed(nodes[j-b:j])
    if q == 615 and nodes:
        nodes = collections.deque(nodes)
        nodes.rotate(b)
        nodes = list(nodes)
    if q == 613: nodes = list(heapq.merge(nodes,items(b),key=lambda x:x.val))
    if q in (616,629): nodes.sort(key=lambda x:x.val)
    if q == 609: nodes = [x for x in nodes if x.val!=b]
    if q == 610: nodes = [next(g) for _,g in itertools.groupby(nodes,key=lambda x:x.val)]
    for i,x in enumerate(nodes):
        x.next = nodes[i+1] if i+1<len(nodes) else None
        if hasattr(x,'prev'): x.prev = nodes[i-1] if i else None
    return nodes[0] if nodes else None


def tree(q, root, b=None):
    todo = [(root,0,-math.inf,math.inf,b)]
    rows = []
    seen = set()
    while todo:
        node,level,low,high,other = todo.pop()
        if q==129 and (bool(node)!=bool(other) or node and node.val!=other.val): return False
        if not node: continue
        if q==100 and not low<node.val<high: return False
        if q==99 and b-node.val in seen: return True
        seen.add(node.val)
        if level==len(rows): rows.append([])
        rows[level].append(node.val)
        todo.extend([(node.right,level+1,node.val,high,other.right if q==129 else None),
                     (node.left,level+1,low,node.val,other.left if q==129 else None)])
    if q==99: return False
    if q in (129,100): return True
    if q==134: return rows
    if q==131: return len(rows)
    if q==126: return [r[::-1] if i%2 else r for i,r in enumerate(rows)]
    if q==123: return [row[-1] for row in rows]
    if q==117: return sum(map(len,rows))
    order = 'LRV' if q==135 else 'VLR' if q in (137,138) else 'LVR'
    stack,answer = [root],[]
    while stack:
        x = stack.pop()
        if isinstance(x,int): answer.append(x)
        elif x: stack.extend({'L':x.left,'R':x.right,'V':x.val}[k] for k in order[::-1])
    return answer


def solve(q, a, b=None, c=None):
    if q in PATTERNS: return '\n'.join(pattern(PATTERNS.index(q)+1,a))
    if q in (367,368,375,376,374,366,385):
        x,d = a,[]
        while x or not d:
            x,y = divmod(x,10)
            d.append(y)
        if q==367: return len(d)
        if q==368: return sum(k&1 for k in d)
        if q==375: return max(d)
        if q==376: return functools.reduce(lambda n,k:10*n+k,d,0)
        if q==374: return all(d[i]==d[-i-1] for i in range(len(d)//2))
        if q==366: return a==sum(k**len(d) for k in d)
        while a>=10: a=sum(map(int,str(a)))
        return a
    if q in (364,365,377,370):
        factors=set()
        for i in range(1,math.isqrt(a)+1):
            if a%i==0: factors.update([i,a//i])
        if q==370: return sorted(factors)
        if q==364: return a>1 and sum(factors)==2*a
        return len(factors)==2
    if q==369:
        sieve=[False,False]+[True]*(a-1)
        for x in range(2,math.isqrt(a)+1):
            if sieve[x]:
                for k in range(x*x,a+1,x): sieve[k]=False
        return sum(sieve)
    if q in (371,380): return math.factorial(a)
    if q==372: return math.gcd(a,b)
    if q==373: return math.lcm(a,b)
    if q==386: return sum(range(a+1))
    if q in (381,287):
        n=a+(q==287)
        return sum(math.comb(n-1-i,i) for i in range((n+1)//2))
    if q in (343,384): return sum(b if q==343 else a)
    if q==341: return sum(x&1 for x in b)
    if q in (340,379):
        arr=b if q==340 else a
        return sorted(arr)==arr
    if q in (342,382,397,383): return (b if q==342 else a)[::-1]
    if q in (344,345,346,399):
        freq=collections.Counter(a)
        if q==399: return sorted(freq,key=lambda x:(-freq[x],x))
        counts=sorted(set(freq.values()))
        if q==346: return counts[0]+counts[-1]
        if q==345 and len(counts)<2:return -1
        return min(k for k in freq if freq[k]==counts[-1 if q==344 else -2])
    if q in (378,396): return all(x==y for x,y in zip(a,reversed(a)))
    if q==394:
        i=len(a)
        while i and int(a[i-1])%2==0:i-=1
        return a[:i].lstrip('0')
    if q==395:
        import os
        return os.path.commonprefix(a)
    if q==393:return len(a)==len(b) and len(set(zip(a,b)))==len(set(a))==len(set(b))
    if q==398:return any(a[i:]+a[:i]==b for i in range(len(a)+1))
    if q in (943,944,947,945,946,574,36):return sorted(a)
    if q==41:return next((i for i,x in enumerate(a) if x==b),-1)
    if q==38:return sorted(a)[-1]
    if q==43:return max((x for x in a if x<max(a)),default=-1)
    if q in (40,39):
        out=collections.deque(a)
        out.rotate(-1 if q==40 else -b)
        return list(out)
    if q==46:
        a.sort(key=lambda x:x==0)
        return
    if q==47:return sum(1 for _ in itertools.groupby(a))
    if q==44:return (set(range(len(a)+1))-set(a)).pop()
    if q==48:return [k for k,_ in itertools.groupby(heapq.merge(a,b))]
    if q==45:return sorted((collections.Counter(a)&collections.Counter(b)).elements())
    if q==22:return collections.Counter(a).most_common(1)[0][0]
    if q==30:
        result=[]
        for x in a[::-1]:
            if not result or x>result[-1]:result.append(x)
        return result[::-1]
    if q==34:return list(itertools.chain.from_iterable(zip((x for x in a if x>0),(x for x in a if x<0))))
    if q==33:
        result=[]
        while a:
            result+=a.pop(0)
            for row in a:
                if row: result.append(row.pop())
            if a:result+=a.pop()[::-1]
            for row in reversed(a):
                if row:result.append(row.pop(0))
        return result
    if q==813:return math.comb(a-1,b-1)
    if q==812:return [math.comb(a-1,i) for i in range(a)]
    if q==32:return [[math.comb(r,i) for i in range(r+1)] for r in range(a)]
    if q==35:return list(zip(*reversed(a)))
    if q==911:
        zs=[(i,j) for i,row in enumerate(a) for j,x in enumerate(row) if not x]
        for i,j in zs:
            for row in a:row[j]=0
            a[i]=[0]*len(a[i])
        return a
    if q==37:
        return next([i,j] for i,j in itertools.combinations(range(len(a)),2) if a[i]+a[j]==b)
    if q in (27,28):
        r=set()
        for prefix in itertools.combinations(range(len(a)),1 if q==27 else 2):
            target=(b or 0)-sum(a[i] for i in prefix)
            seen=set()
            for x in a[prefix[-1]+1:]:
                if target-x in seen:r.add(tuple(sorted([a[i] for i in prefix]+[target-x,x])))
                seen.add(x)
        return list(r)
    if q==31:
        tail=[]
        for i in range(len(a)-1,-1,-1):
            j=bisect.bisect_right(tail,a[i])
            if j<len(tail):
                v=tail.pop(j)
                bisect.insort(tail,a[i])
                return a[:i]+[v]+tail
            tail.append(a[i])
        return tail
    if q==23:return [x for x,f in collections.Counter(a).items() if f>len(a)//3]
    if q==21:
        diff=sum(a)-len(a)*(len(a)+1)//2
        repeated=collections.Counter(a).most_common(1)[0][0]
        return [repeated,repeated-diff]
    if q in (20,26):
        seen=[]
        count=0
        for x in a:
            count+=len(seen)-bisect.bisect_right(seen,(2 if q==26 else 1)*x)
            bisect.insort(seen,x)
        return count
    if q==24:
        lo=hi=best=a[0]
        for v in a[1:]:
            lo,hi=min(v,v*lo,v*hi),max(v,v*lo,v*hi)
            best=max(best,hi)
        return best
    if q==25:return list(heapq.merge(a[:len(a)-len(b)],b))
    if q==563:
        seq=sorted(set(a))
        return max((len(list(g)) for k,g in itertools.groupby(enumerate(seq),lambda t:t[1]-t[0])),default=0)
    if q in (564,605,561,562):
        total=best=0
        first={0:-1}
        freq=collections.Counter([0])
        for i,v in enumerate(a):
            total=total^v if q==562 else total+v
            key=total^b if q==562 else total-(b or 0)
            if q in (561,562):best+=freq[key]
            elif key in first:best=max(best,i-first[key])
            first.setdefault(total,i)
            freq[total]+=1
        return best
    if q in (80,89):return bisect.bisect_left(a,b)
    if q==82:return bisect.bisect_right(b,c)
    if q in (81,85):
        i=bisect.bisect_left(a,b)
        found=i<len(a) and a[i]==b
        if q==81:return i if found else -1
        return [i,bisect.bisect_right(a,b)-1] if found else [-1,-1]
    if q in (83,84,87,88):
        pivot=next((i for i in range(1,len(a)) if a[i]<a[i-1]),0)
        if q==83:return a[pivot]
        if q==84:return pivot
        ordered=a[pivot:]+a[:pivot]
        i=bisect.bisect_left(ordered,b)
        ok=i<len(a) and ordered[i]==b
        if q==88:return ok
        return (pivot+i)%len(a) if ok else -1
    if q in (90,143):return functools.reduce(operator.xor,a)
    if q==144:return (3*sum(set(a))-sum(a))//2
    if q==92:return math.isqrt(a)
    if q==75:
        lo,hi=0,len(a)-1
        while lo<hi:
            i=(lo+hi)//2
            if a[i]<a[i+1]:lo=i+1
            else:hi=i
        return lo
    if q==65:
        for i,row in enumerate(a):
            for j,x in enumerate(row):
                if all(x>a[u][v] for u,v in [(i-1,j),(i+1,j),(i,j+1),(i,j-1)] if 0<=u<len(a) and 0<=v<len(row)):
                    return [i,j]
    if q==77:
        import statistics
        return statistics.median(heapq.merge(a,b))
    if q==78:
        gaps=[y-x for x,y in zip(b,b[1:])]
        lo,hi=0,max(gaps)
        for _ in range(70):
            m=(lo+hi)/2
            if sum(math.ceil(x/m)-1 for x in gaps)>c:lo=m
            else:hi=m
        return hi
    if q==141:
        x=(a^b)&0xffffffff
        count=0
        while x:
            x&=x-1
            count+=1
        return count
    if q==146:
        ans=0
        while a%4 and a<=b:
            ans^=a
            a+=1
        while b>=a and b%4!=3:
            ans^=b
            b-=1
        return ans
    if q==542:
        goal=len(a)-1
        for i in reversed(range(len(a))):
            if i+a[i]>=goal:goal=i
        return goal==0
    if q==712:
        starts=sorted(x for x,y in a)
        ends=sorted(y for x,y in a)
        ans=[]
        j=0
        for i,x in enumerate(ends):
            if i+1==len(a) or x<starts[i+1]:
                ans.append([starts[j],x])
                j=i+1
        return ans
    if q==545:
        balances={0}
        for x in a:
            steps=[1] if x=='(' else [-1] if x==')' else [-1,0,1]
            balances={k+d for k in balances for d in steps if k+d>=0}
        return 0 in balances
    if q==922:
        gap=len(a)-b
        p=list(itertools.accumulate(a,initial=0))
        return p[-1]-min(p[i+gap]-p[i] for i in range(b+1))
    if q==929:
        start=best=0
        window=set()
        for i,ch in enumerate(a):
            while ch in window:
                window.remove(a[start])
                start+=1
            window.add(ch)
            best=max(best,len(window))
        return best
    if q==502:
        import graphlib
        graph=graphlib.TopologicalSorter()
        for i in range(a):graph.add(i)
        for u,v in b:graph.add(v,u)
        return list(graph.static_order())
    if q==308:
        masks=collections.defaultdict(int)
        for i,x in enumerate(b):masks[x]|=1<<i
        bits=0
        for x in a:
            m=masks[x]|bits
            bits=m&~(m-((bits<<1)|1))
        return bin(bits).count('1')
    raise KeyError(q)


def batch():
    jobs=json.load(sys.stdin)
    results=[]
    original=sys.stdin
    for source,data in jobs:
        try:
            sys.stdin=io.TextIOWrapper(io.BytesIO(data.encode()))
            with contextlib.redirect_stdout(io.StringIO()) as out:
                exec(source,dict(solve=solve,linked=linked,tree=tree))
            results.append(out.getvalue().rstrip('\n'))
        except Exception as exc:
            results.append({'error':type(exc).__name__})
        finally:
            sys.stdin=original
    json.dump(results,sys.stdout)


if __name__=='__main__':
    batch()
