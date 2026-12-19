// Snapshot harga pangan PIHPS Bank Indonesia (pasar tradisional) per provinsi
const B='https://www.bi.go.id/hargapangan/WebSite/',H={headers:{'User-Agent':'Mozilla/5.0'}};
const j=u=>fetch(B+u,H).then(r=>r.json());
const end=new Date(),st=new Date(end-14*864e5),f=d=>d.toISOString().slice(0,10);
const prov=(await j('TabelHarga/GetRefProvince')).data,out={source:'PIHPS Nasional, Bank Indonesia (pasar tradisional)',url:'https://www.bi.go.id/hargapangan',fetched:f(end),prov:{}};
for(const p of [{id:0,name:'Rata-rata nasional'},...prov]){
 const d=(await j(`TabelHarga/GetGridDataDaerah?price_type_id=1&comcat_id=&province_id=${p.id}&regency_id=&market_id=&tipe_laporan=1&start_date=${f(st)}&end_date=${f(end)}`)).data;
 const r={};let date='';for(const x of d.filter(x=>x.level==1)){const ks=Object.keys(x).filter(k=>/\d+\/\d+\/\d+/.test(k)&&x[k]&&x[k]!='-');if(!ks.length)continue;const k=ks.at(-1);date=k;r[x.name]=+x[k].replace(/,/g,'')}
 out.prov[p.name]={date,r};}
const fs=await import('fs');fs.writeFileSync('pangan.json',JSON.stringify(out));console.log(Object.keys(out.prov).length,JSON.stringify(out.prov['DKI Jakarta']))
