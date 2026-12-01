import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output',
TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y,
D={e:'#DIV/0!'},V={e:'#VALUE!'},Y={e:'#REF!'},M={e:'#NAME?'},A={e:'#N/A'},U={e:'#NUM!'},
Is=v=>v!==null&&typeof v=='object'&&typeof v.e=='string',
fin=x=>Number.isFinite(x)?x:U,
wh=v=>Is(v)?v:Math.trunc(v),
NRE=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/,
cn=v=>{if(typeof v=='number')return v;if(v===null)return 0;if(Is(v))return v;if(typeof v=='boolean')return v?1:0;const m=NRE.exec(v);return m?m[2]?+m[1]/100:+m[1]:V},
nt=n=>n===0?'0':String(Number(n.toPrecision(15))),
ct=v=>typeof v=='string'?v:v===null?'':Is(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):nt(v),
cb=v=>{if(typeof v=='boolean')return v;if(Is(v))return v;if(v===null)return false;if(typeof v=='number')return v!==0;const u=v.toUpperCase();return u=='TRUE'?true:u=='FALSE'?false:V},
rk=v=>typeof v=='number'?0:typeof v=='string'?1:2,
ord=(a,b)=>{if(a===null)a=typeof b=='number'?0:typeof b=='string'?'':false;if(b===null)b=typeof a=='number'?0:typeof a=='string'?'':false;const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1){const l=a.toLowerCase(),m=b.toLowerCase();return l<m?-1:l>m?1:0}return a<b?-1:a>b?1:0},
at=s=>[s.charCodeAt(0)-64,+s.slice(1)],
parse=src=>{
const ts=[];let m;TOK.lastIndex=0;
while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
let i=0;
const op=v=>ts[i]?.[5]===v;
const bin=(nx,ops)=>()=>{let a=nx();while(ts[i]&&ops.includes(ts[i][5]))a=['b',ts[i++][5],a,nx()];return a};
const prim=()=>{
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){
const[p,q=p]=t[3].replaceAll('$','').split(':').map(at);
return['g',Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1]),p===q];
}
if(t[4]){
const w=t[4].toUpperCase();
if(op('(')){
const a=[];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;
return['f',w,a];
}
return w=='TRUE'?['l',true]:w=='FALSE'?['l',false]:['x',w];
}
const e=cmp();i++;return e;
};
const un=()=>{let a=op('-')||op('+')?['n',ts[i++][5],un()]:prim();for(;op('%');i++)a=['p',a];return a};
const cmp=bin(bin(bin(bin(bin(un,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return cmp();
},
wb=text=>{
const cells=new Map(),order=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),c=ref.charCodeAt(0)-64,r=+ref.slice(1),x={c,r,ref};
if(s[0]=='='){x.a=parse(s.slice(1));order.push(x)}
else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x);
}
const Fs=[...cells.values()].filter(x=>x.a);
const col=(n,rs)=>{
const k=n[0];
if(k=='g')rs.push(n.slice(1,5));
else if(k=='b'){col(n[2],rs);col(n[3],rs)}
else if(k=='n')col(n[2],rs);
else if(k=='p')col(n[1],rs);
else if(k=='f')for(const a of n[2])col(a,rs);
};
for(const f of Fs){
const rs=[];col(f.a,rs);
const d=[];
for(const q of rs)for(const g of Fs)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3]&&g.m!==f){g.m=f;d.push(g)}
f.d=d;
}
const circ=new Set();
let ni=0;
const ix=new Map(),lo=new Map(),st=[],on=new Set();
const visit=v=>{
ix.set(v,ni);lo.set(v,ni);ni++;st.push(v);on.add(v);
for(const w of v.d){
if(!ix.has(w)){visit(w);lo.set(v,Math.min(lo.get(v),lo.get(w)))}
else if(on.has(w))lo.set(v,Math.min(lo.get(v),ix.get(w)));
}
if(lo.get(v)===ix.get(v)){
const c=[];let w;
do{w=st.pop();on.delete(w);c.push(w)}while(w!==v);
if(c.length>1||v.d.includes(v))for(const x of c)circ.add(x);
}
};
for(const f of Fs)if(!ix.has(f))visit(f);
const get=(c,r)=>{const x=cells.get(r*32+c);return!x?null:!x.a?x.v:circ.has(x)?{e:'#CIRC!'}:x.v===undefined?x.v=ev(x.a)??0:x.v};
const rect=n=>n[0]=='g'?n.slice(1,5):null;
const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
const nums=a=>{const o=[];for(const x of a){const q=rect(x);for(const v of q?all(q):[cn(ev(x))]){if(Is(v))return v;if(typeof v=='number'||!q)o.push(v)}}return o};
const nz=(a,f)=>{const x=nums(a);return Is(x)?x:f(x)};
const sm=x=>x.reduce((s,v)=>s+v,0);
const look=(v,l,t)=>{
let f=-1;
for(let k=0;k<l.length;k++){
const x=l[k];
if(x===null||Is(x)||rk(x)!==rk(v))continue;
const o=ord(x,v);
if(t===0){if(o===0)return k}
else if(t===1?o<=0:o>=0)f=k;
else break;
}
return f;
};
const side=(a,l)=>{
const t=ct(ev(a[0]));if(Is(t))return t;
const n=a.length===2?wh(cn(ev(a[1]))):1;
if(n<0)return V;
return l?t.slice(0,n):n===0?'':t.slice(-n);
};
const part=(a,k)=>{
let n=cn(ev(a[0]));if(Is(n))return n;
n=Math.floor(n);
if(n<61||n>2958465)return U;
const z=new Date((n-25569)*864e5);
return k?k==1?z.getUTCMonth()+1:z.getUTCDate():z.getUTCFullYear();
};
const ev=n=>{
const k=n[0];
if(k=='l')return n[1];
if(k=='g')return n[5]?get(n[1],n[2]):V;
if(k=='x')return M;
if(k=='n'){
const v=ev(n[2]);
if(n[1]==='+')return v;
const x=cn(v);
return Is(x)?x:x===0?0:-x;
}
if(k=='p'){const x=cn(ev(n[1]));return Is(x)?x:x/100}
if(k=='f')return Object.hasOwn(FN,n[1])?FN[n[1]](n[2]):M;
return bin(n[1],ev(n[2]),ev(n[3]));
};
const bin=(op,a,b)=>{
if(op=='&'){const s=ct(a);if(Is(s))return s;const t=ct(b);return Is(t)?t:s+t}
if(op[0]=='='||op[0]=='<'||op[0]=='>'){
if(Is(a))return a;if(Is(b))return b;
const o=ord(a,b);
return op=='='?o===0:op=='<>'?o!==0:op=='<'?o<0:op=='>'?o>0:op=='<='?o<=0:o>=0;
}
const x=cn(a);if(Is(x))return x;
const y=cn(b);if(Is(y))return y;
if(op==='+')return fin(x+y);
if(op==='-')return fin(x-y);
if(op==='*')return fin(x*y);
if(op==='/')return y===0?D:fin(x/y);
if(x===0&&y===0)return U;
if(x===0&&y<0)return D;
const p=Math.pow(x,y);
return Number.isNaN(p)?U:fin(p);
};
const FN={
SUM:a=>nz(a,x=>fin(sm(x))),
AVERAGE:a=>nz(a,x=>x.length?fin(sm(x)/x.length):D),
MIN:a=>nz(a,x=>x.reduce((m,v)=>v<m?v:m,x[0]??0)),
MAX:a=>nz(a,x=>x.reduce((m,v)=>v>m?v:m,x[0]??0)),
COUNT:a=>{let n=0;for(const x of a){const q=rect(x);if(q){for(const v of all(q))if(typeof v=='number')n++;continue}const v=ev(x);if(typeof v=='number')n++;else if(typeof v=='boolean'||(typeof v=='string'&&!Is(cn(v))))n++}return n},
IF:a=>{const c=cb(ev(a[0]));if(Is(c))return c;if(c)return ev(a[1]);return a.length===3?ev(a[2]):false},
VLOOKUP:a=>{
const v=ev(a[0]);
const q=rect(a[1]);
const c=wh(cn(ev(a[2])));
const p=a.length===4?cb(ev(a[3])):true;
if(c<1)return V;
if(c>q[2]-q[0]+1)return Y;
const k=look(v,all([q[0],q[1],q[0],q[3]]),p?1:0);
if(k<0)return A;
return get(q[0]+c-1,q[1]+k);
},
INDEX:a=>{
const q=rect(a[0]);
let r=wh(cn(ev(a[1])));if(Is(r))return r;
let c=1;
if(a.length===3)c=wh(cn(ev(a[2])));
else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}
if(r<1||c<1)return V;
if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return Y;
return get(q[0]+c-1,q[1]+r-1);
},
MATCH:a=>{
const v=ev(a[0]);
const q=rect(a[1]);
let t=1;
if(a.length===3){t=wh(cn(ev(a[2])));t=Math.sign(t)}
if(q[1]!==q[3]&&q[0]!==q[2])return A;
const k=look(v,all(q),t);
return k<0?A:k+1;
},
CONCAT:a=>{let s='';for(const x of a){const q=rect(x);for(const v of q?all(q):[ev(x)]){const t=ct(v);if(Is(t))return t;s+=t}}return s},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
LEN:a=>{const t=ct(ev(a[0]));return Is(t)?t:t.length},
DATE:a=>{
const p=[];
for(const x of a)p.push(wh(cn(ev(x))));
const y=p[0],m=p[1],d=p[2];
if(y<1900||y>9999)return U;
const s=Date.UTC(y,m-1,d)/864e5+25569;
if(!Number.isFinite(s)||s<61||s>2958465)return U;
return s;
},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2),
};
const fmt=v=>Is(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):String(v);
return order.map(x=>x.ref+'\t'+fmt(get(x.c,x.r))+'\n').join('');
};
for(const id of readdirSync(I)){
const d=O+'/'+id;
mkdirSync(d,{recursive:true});
let v;
try{v=wb(readFileSync(I+'/'+id+'/workbook.txt','utf8'))}catch{v=''}
writeFileSync(d+'/values.txt',v);
}
