// Tes otomatis Calez Econscope. Jalan: node tests/smoke.mjs (butuh playwright).
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';
const require=createRequire(import.meta.url);const {chromium}=require('playwright');
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';if(p==='/cukup')p='/cukup.html';const f=path.join(root,p);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
const U='http://localhost:'+srv.address().port;let fail=0,ok=0;
const t=async(n,fn)=>{try{await fn();ok++;console.log('✓',n)}catch(e){fail++;console.log('✗',n,'→',e.message.split('\n')[0])}};
const eq=(c,m)=>{if(!c)throw new Error(m)};
const b=await chromium.launch();
for(const [nm,vp] of [['HP',{width:390,height:844}],['Desktop',{width:1280,height:900}]]){
  const c=await b.newContext({viewport:vp,acceptDownloads:true});await c.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
  const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
  await p.goto(U+'/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(1200);
  await t(nm+': halaman utama tampil',async()=>{eq(await p.isVisible('.cta1'),'tombol cek gaji hilang');eq(await p.$('.wk'),'bagian Minggu ini hilang')});
  await t(nm+': kartu harga & banding provinsi',async()=>{eq(await p.$$eval('.wk .wc',x=>x.length)>3,'kartu harga kurang');eq(/urutan \d+ termurah dari \d+/.test(await p.innerText('.wk .cmp')),'banding provinsi salah')});
  await t(nm+': harga ga boleh 0/NaN',async()=>{const s=await p.innerText('.wk');eq(!/NaN|undefined|Rp0\b/.test(s),'ada angka rusak: '+s.match(/NaN|undefined|Rp0\b/))});
  await t(nm+': pantau ★ tersimpan',async()=>{await p.click('.wk .wc[data-w]');await p.waitForTimeout(200);eq((await p.evaluate(()=>localStorage.ec_watch)).length>4,'ga tersimpan');eq(await p.$('.wk .wc.on'),'tanda ★ ga muncul')});
  await t(nm+': ganti provinsi',async()=>{const o=await p.$$eval('.wk select option',x=>x.map(y=>y.value));await p.selectOption('.wk select',o[1]);await p.waitForTimeout(200);eq((await p.innerText('.wk .cmp')).includes(o[1]),'provinsi ga berubah')});
  await t(nm+': unduh Excel',async()=>{const [d]=await Promise.all([p.waitForEvent('download',{timeout:5000}),p.click('[data-dl=xls]')]);eq(/\.csv$/.test(d.suggestedFilename()),'bukan csv')});
  await t(nm+': semua tab kebuka tanpa error',async()=>{for(let i=0;i<8;i++){await p.evaluate(i=>go(i),i);await p.waitForTimeout(150)}await p.evaluate(()=>go(0))});
  await t(nm+': tanpa error JavaScript',async()=>eq(!er.length,er.join(' | ')));
  const q=await c.newPage();const e2=[];q.on('pageerror',e=>e2.push(e.message));await q.goto(U+'/cukup.html',{waitUntil:'domcontentloaded'});await q.waitForTimeout(800);
  await t(nm+': cek gaji kosong minta isi gaji',async()=>eq((await q.innerText('#res')).includes('Isi gajimu dulu'),'pesan isi gaji ga ada'));
  await t(nm+': cek gaji kasih hasil',async()=>{await q.locator('#gaji').pressSequentially('4500000');for(const[i,v]of[[0,1500000],[2,600000]]){await q.fill('[data-o="'+i+'"]',String(v));await q.dispatchEvent('[data-o="'+i+'"]','input')}await q.waitForTimeout(300);const s=await q.innerText('#res .big');eq(/CUKUP|MEPET|KURANG|BELUM/i.test(s),'hasil: '+s)});
  await t(nm+': cek gaji tanpa error JavaScript',async()=>eq(!e2.length,e2.join(' | ')));
  await c.close()}
await t('Kebijakan privasi lengkap',async()=>{const s=fs.readFileSync(path.join(root,'privacy.html'),'utf8');for(const k of ['Berlaku sejak','localStorage','Cloudflare KV','PIHPS'])eq(s.includes(k),'kurang: '+k)});
await t('Ga ada API key bocor',async()=>{for(const f of ['index.html','cukup.html','privacy.html','worker-api.js'])eq(!/AIza[0-9A-Za-z_-]{30}|sk-[A-Za-z0-9]{20}/.test(fs.readFileSync(path.join(root,f),'utf8')),'key di '+f)});
await b.close();srv.close();console.log(`\n${ok} lolos, ${fail} gagal`);process.exit(fail?1:0);
