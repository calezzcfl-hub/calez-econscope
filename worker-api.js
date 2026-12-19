// Data live: kurs USD/IDR (open.er-api.com, gratis) + harga pangan PIHPS Bank Indonesia. Cache 3 jam.
async function live(){const B='https://www.bi.go.id/hargapangan/WebSite/',H={headers:{'User-Agent':'Mozilla/5.0'}},j=u=>fetch(u,H).then(r=>r.json());
 const out={fetched:new Date().toISOString()};
 try{const r=await j('https://open.er-api.com/v6/latest/USD');if(r.result==='success')out.usd={rate:r.rates.IDR,updated:r.time_last_update_utc,source:'Exchange Rate API',url:'https://www.exchangerate-api.com'}}catch(e){}
 try{const f=d=>d.toISOString().slice(0,10),end=new Date(),st=new Date(end-10*864e5),prov=(await j(B+'TabelHarga/GetRefProvince')).data;
  const res=await Promise.all(prov.map(p=>j(B+`TabelHarga/GetGridDataDaerah?price_type_id=1&comcat_id=&province_id=${p.id}&regency_id=&market_id=&tipe_laporan=1&start_date=${f(st)}&end_date=${f(end)}`).then(x=>[p.name,x.data]).catch(()=>[p.name,null])));
  const pv={};for(const [n,d] of res){if(!d)continue;const r={};let date='';for(const x of d.filter(x=>x.level==1)){const ks=Object.keys(x).filter(k=>/\d+\/\d+\/\d+/.test(k)&&x[k]&&x[k]!='-');if(!ks.length)continue;date=ks.at(-1);r[x.name]=+x[date].replace(/,/g,'')}if(Object.keys(r).length)pv[n]={date,r}}
  if(Object.keys(pv).length)out.pangan={source:'PIHPS Nasional, Bank Indonesia (pasar tradisional)',url:'https://www.bi.go.id/hargapangan',fetched:f(end),prov:pv}}catch(e){}
 return out}
async function api(req,ctx){const c=caches.default,key=new Request('https://cache.local/live-v1');let r=await c.match(key);
 if(!r){r=new Response(JSON.stringify(await live()),{headers:{'content-type':'application/json','cache-control':'public, max-age=10800'}});ctx.waitUntil(c.put(key,r.clone()))}return r}
