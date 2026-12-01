import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output';
const E=e=>({e}),V=E('#VALUE!'),Q=E('#NUM!'),K=E('#N/A'),D=E('#DIV/0!'),R=E('#REF!'),N=E('#NAME?');
const isE=v=>v&&v.e;
const fl=Math.floor;
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/g;
const cv=s=>[s.charCodeAt(0)-64,+s.slice(1)];
let m,u,z;
function parse(s){try{const T=[...s.matchAll(TOK)];let i=0;
const op=v=>T[i]?.[5]==v;
const PR={'=':0,'<>':0,'<':0,'>':0,'<=':0,'>=':0,'&':1,'+':2,'-':2,'*':3,'/':3,'^':4};
const e=p=>{let a=un(),q;while(op('%')){i++;a=[6,a]}while((q=PR[T[i]?.[5]])!=undefined&&q>=p){let o=T[i++][5];a=[7,o,a,e(q+1)]}return a};
const un=()=>op('-')||op('+')?[5,T[i++][5],un()]:prim();
const prim=()=>{let t=T[i++]||[];
if(t[1]!=undefined)return[0,+t[1]];
if(t[2]!=undefined)return[0,t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]!=undefined){let p=t[3].replaceAll('$','').split(':'),a=cv(p[0]),b=p[1]?cv(p[1]):a;return p[1]?[2,Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]:[1,a[0],a[1]]}
if(t[4]!=undefined){let w=t[4].toUpperCase();
if(op('(')){i++;let A=[];while(!op(')')){A.push(e(0));if(op(','))i++;else break}if(!op(')'))throw 0;i++;return[4,w,A]}
return w=='TRUE'?[0,true]:w=='FALSE'?[0,false]:[3,w]}
if(t[5]=='('){let x=e(0);if(!op(')'))throw 0;i++;return x}
throw 0};
return e(0)}catch{return[0,0]}}
function names(n,R){let k=n[0];if(k==1)R.push([n[1],n[2],n[1],n[2]]);else if(k==2)R.push(n.slice(1));else if(k==5||k==6)names(n[k==5?2:1],R);else if(k==7||k==4){let L=k==7?n.slice(2):n[2];for(let a of L)names(a,R)}}
const NT=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const toN=v=>typeof v=='number'?v:v==null?0:isE(v)?v:typeof v=='boolean'?(v?1:0):((m=NT.exec(v))?m[2]?+m[1]/100:+m[1]:V);
const nT=n=>''+ +n.toPrecision(15);
const toT=v=>typeof v=='string'?v:v==null?'':isE(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):nT(v);
const toB=v=>typeof v=='boolean'?v:isE(v)?v:v==null?false:typeof v=='number'?v!=0:((u=v.toUpperCase())=='TRUE'?true:u=='FALSE'?false:V);
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const ord=(a,b)=>{a=a??(typeof b=='number'?0:typeof b=='string'?'':false);b=b??(typeof a=='number'?0:typeof a=='string'?'':false);let x=rk(a),y=rk(b);if(x!=y)return x-y;if(x==1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0};
const fin=x=>isFinite(x)?x:Q;
const fmt=v=>isE(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):''+v;
function W(text){
const M=new Map(),F=[];
for(let L of text.split('\n')){if(!L)continue;let[f,s]=L.split('\t'),c=f.charCodeAt(0)-64,r=+f.slice(1),o=s[0]=='=',x={c,r,f:o,ref:f,ast:o?parse(s.slice(1)):null,v:o?void 0:s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s};M.set(r*32+c,x);if(o)F.push(x)}
const RC=new Map();
function rc(f){let s=RC.get(f);if(s)return s;s=new Set;RC.set(f,s);let R=[];names(f.ast,R);for(let q of R)for(let g of F)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3]){s.add(g);for(let y of rc(g))s.add(y)}return s}
const C=new Set(F.filter(f=>rc(f).has(f)));
const val=(c,r)=>{let x=M.get(r*32+c);if(!x)return null;if(!x.f)return x.v;if(C.has(x))return E('#CIRC!');return x.v??(x.v=ev(x.ast)??0);};
const rO=n=>n[0]==1||n[0]==2?{c1:n[1],r1:n[2],c2:n[0]==2?n[3]:n[1],r2:n[0]==2?n[4]:n[2]}:null;
const cO=q=>{let o=[];for(let r=q.r1;r<=q.r2;r++)for(let c=q.c1;c<=q.c2;c++)o.push(val(c,r));return o};
const nums=A=>{let o=[];for(let a of A){let q=rO(a);if(q){for(let v of cO(q)){if(isE(v))return v;typeof v=='number'&&o.push(v)}}else{let v=toN(ev(a));if(isE(v))return v;o.push(v)}}return o};
const look=(v,L,t)=>{let f=-1;for(let k=0;k<L.length;k++){let x=L[k];if(x==null||isE(x)||rk(x)!=rk(v))continue;let o=ord(x,v);if(t==0){if(o==0)return k}else if(t==1?o<=0:o>=0)f=k;else break}return f};
const wn=a=>{let v=toN(ev(a));return isE(v)?v:Math.trunc(v)};
const ar=(A,a,b)=>A.length<a||A.length>b?V:0;
const agg=f=>A=>{let x=nums(A);return isE(x)?x:f(x)};
const FN={
SUM:agg(x=>fin(x.reduce((s,v)=>s+v,0))),
AVERAGE:agg(x=>x.length?fin(x.reduce((s,v)=>s+v,0)/x.length):D),
MIN:agg(x=>x.reduce((a,v)=>v<a?v:a,x[0]??0)),
MAX:agg(x=>x.reduce((a,v)=>v>a?v:a,x[0]??0)),
COUNT(A){let n=0;for(let a of A){let q=rO(a);if(q){for(let v of cO(q))n+=typeof v=='number';continue}let v=ev(a);n+=typeof v=='number'||typeof v=='boolean'||typeof v=='string'&&!isE(toN(v))}return n},
IF(A){if(z=ar(A,2,3))return z;let c=toB(ev(A[0]));if(isE(c))return c;return c?ev(A[1]):A[2]?ev(A[2]):false},
VLOOKUP(A){if(z=ar(A,3,4))return z;let v=ev(A[0]);if(isE(v))return v;if(v==null)return K;let q=rO(A[1]);if(!q)return V;let c=wn(A[2]);if(isE(c))return c;let p=A[3]?toB(ev(A[3])):true;if(isE(p))return p;if(c<1)return V;if(c>q.c2-q.c1+1)return R;let k=look(v,cO({...q,c2:q.c1}),p?1:0);return k<0?K:val(q.c1+c-1,q.r1+k)},
INDEX(A){if(z=ar(A,2,3))return z;let q=rO(A[0]);if(!q)return V;let r=wn(A[1]);if(isE(r))return r;let c=1;if(A[2]){c=wn(A[2]);if(isE(c))return c}else if(q.r1==q.r2&&q.c2>q.c1){c=r;r=1}if(r<1||c<1)return V;if(r>q.r2-q.r1+1||c>q.c2-q.c1+1)return R;return val(q.c1+c-1,q.r1+r-1)},
MATCH(A){if(z=ar(A,2,3))return z;let v=ev(A[0]);if(isE(v))return v;if(v==null)return K;let q=rO(A[1]);if(!q)return V;let t=A[2]?wn(A[2]):1;if(isE(t))return t;if(q.r1!=q.r2&&q.c1!=q.c2)return K;let k=look(v,cO(q),Math.sign(t));return k<0?K:k+1},
CONCAT(A){let s='';for(let a of A){let q=rO(a);for(let v of q?cO(q):[ev(a)]){let t=toT(v);if(isE(t))return t;s+=t}}return s},
LEFT:A=>side(A,1),RIGHT:A=>side(A,0),
LEN(A){if(z=ar(A,1,1))return z;let t=toT(ev(A[0]));return isE(t)?t:t.length},
DATE(A){if(z=ar(A,3,3))return z;let p=A.map(wn),e=p.find(isE);if(e)return e;let[y,mo,d]=p;if(y<1900||y>9999)return Q;let s=fl(Date.UTC(y,mo-1,d)/864e5)+25569;return s<61||s>2958465?Q:s},
YEAR:A=>part(A,0),MONTH:A=>part(A,1),DAY:A=>part(A,2)};
function side(A,l){if(z=ar(A,1,2))return z;let t=toT(ev(A[0]));if(isE(t))return t;let n=A[1]?wn(A[1]):1;if(isE(n))return n;if(n<0)return V;return l?t.slice(0,n):n==0?'':t.slice(-n)}
function part(A,k){if(z=ar(A,1,1))return z;let n=toN(ev(A[0]));if(isE(n))return n;n=fl(n);if(n<61||n>2958465)return Q;let D=new Date((n-25569)*864e5);return[D.getUTCFullYear(),D.getUTCMonth()+1,D.getUTCDate()][k]}
const H=[n=>n[1],n=>val(n[1],n[2]),()=>V,()=>N,n=>FN[n[1]]?FN[n[1]](n[2]):N,n=>{let v=ev(n[2]),x;return n[1]=='+'?v:isE(x=toN(v))?x:-x||0},n=>{let x=toN(ev(n[1]));return isE(x)?x:x/100},n=>{let o=n[1],a=ev(n[2]),b=ev(n[3]);
if(o=='&'){let s=toT(a),t=isE(s)?s:toT(b);return isE(t)?t:s+t}
if(/^[<>=]/.test(o)){if(isE(a))return a;if(isE(b))return b;let r=ord(a,b);return{'=':r==0,'<>':r!=0,'<':r<0,'>':r>0,'<=':r<=0,'>=':r>=0}[o]}
let x=toN(a);if(isE(x))return x;let y=toN(b);if(isE(y))return y;
if(o=='/')return y==0?D:fin(x/y);
if(o=='^'){if(x==0&&y==0)return Q;if(x==0&&y<0)return D;let p=Math.pow(x,y);return p!=p?Q:fin(p)}
return fin({'+':x+y,'-':x-y,'*':x*y}[o])}];
const ev=n=>H[n[0]](n);
return F.map(x=>x.ref+'\t'+fmt(val(x.c,x.r))+'\n').join('')}
for(let id of fs.readdirSync(I)){let a=I+'/'+id,b=O+'/'+id,t=fs.readFileSync(a+'/workbook.txt','utf8'),o=W(t);fs.mkdirSync(b,{recursive:!0});fs.writeFileSync(b+'/values.txt',o)}
