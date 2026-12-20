// Arsip harian harga pangan PIHPS (Bank Indonesia) per provinsi -> data/harga.json
// Sumber: /api/live web ini (yang mengambil langsung dari PIHPS BI). Hanya data aktual, tanpa isian/perkiraan.
import fs from 'fs';
const U=process.env.LIVE_URL||'https://calez-econscope.mediacalez.workers.dev/api/live';
const F='data/harga.json';
const A=fs.existsSync(F)?JSON.parse(fs.readFileSync(F,'utf8')):{source:'PIHPS Nasional, Bank Indonesia (pasar tradisional)',url:'https://www.bi.go.id/hargapangan',items:[],prov:{}};
const d=(await (await fetch(U)).json()).pangan;if(!d||!d.prov)throw new Error('data pangan kosong');
let add=0;
for(const [pv,p] of Object.entries(d.prov)){
  const m=/(\d+)\/(\d+)\/(\d{4})/.exec(p.date||'');if(!m)continue;const Y=+m[3],M=+m[2];
  for(const k of Object.keys(p.r))if(!A.items.includes(k))A.items.push(k);
  const P=A.prov[pv]||(A.prov[pv]={});
  const day=(dd,mm)=>`${mm>M?Y-1:Y}-${String(mm).padStart(2,'0')}-${String(dd).padStart(2,'0')}`;
  const put=(dt,k,v)=>{if(!(v>0))return;const row=P[dt]||(P[dt]=[]);const i=A.items.indexOf(k);if(row[i]==null)add++;row[i]=v};
  for(const [k,h] of Object.entries(p.h||{}))for(const [s,v] of h){const [dd,mm]=s.split('/').map(Number);put(day(dd,mm),k,v)}
  for(const [k,v] of Object.entries(p.r))put(day(+m[1],M),k,v);
  for(const dt in P)P[dt]=A.items.map((_,i)=>P[dt][i]??null);
  A.prov[pv]=Object.fromEntries(Object.entries(P).sort());
}
A.updated=new Date().toISOString().slice(0,10);
fs.writeFileSync(F,JSON.stringify(A));
const n=Object.values(A.prov)[0];console.log('provinsi',Object.keys(A.prov).length,'hari',n?Object.keys(n).length:0,'nilai baru',add);
