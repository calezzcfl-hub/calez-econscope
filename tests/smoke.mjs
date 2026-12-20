// Tes otomatis Calez Econscope. Jalan: node tests/smoke.mjs (butuh playwright).
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';
const require=createRequire(import.meta.url);const {kerja}=await import('../solo.mjs');const KJ=kerja();const {chromium}=require('playwright');
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');
const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';if(p==='/cukup')p='/cukup.html';if(p==='/kerja'){r.writeHead(200,{'content-type':'text/html; charset=utf-8'});return r.end(KJ)}const f=path.join(root,p);if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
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
  await t(nm+': tombol − + bulat (ga gepeng) di layar sempit',async()=>{await p.setViewportSize({width:320,height:800});await p.evaluate(()=>{localStorage.ec_list=JSON.stringify({q:{},own:[],open:1});document.querySelector('.blj')&&document.querySelector('.blj').remove();draw()});await p.waitForTimeout(300);const z=await p.$$eval('.st button',x=>x.map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)]}));await p.setViewportSize(vp);eq(z.length>5,'tombol ga ketemu');eq(z.every(([w,h])=>Math.abs(w-h)<=1&&w>=28),'gepeng: '+JSON.stringify(z[0]))});
  await t(nm+': unduh Excel',async()=>{const [d]=await Promise.all([p.waitForEvent('download',{timeout:5000}),p.click('[data-dl=xls]')]);eq(/\.csv$/.test(d.suggestedFilename()),'bukan csv')});
  await t(nm+': semua tab kebuka tanpa error',async()=>{for(let i=0;i<8;i++){await p.evaluate(i=>go(i),i);await p.waitForTimeout(150)}await p.evaluate(()=>go(0))});
  await t(nm+': tanpa error JavaScript',async()=>eq(!er.length,er.join(' | ')));
  const q=await c.newPage();const e2=[];q.on('pageerror',e=>e2.push(e.message));await q.goto(U+'/cukup.html',{waitUntil:'domcontentloaded'});await q.waitForTimeout(800);
  await t(nm+': cek gaji kosong minta isi gaji',async()=>eq((await q.innerText('#res')).includes('Isi gajimu dulu'),'pesan isi gaji ga ada'));
  await t(nm+': cek gaji kasih hasil',async()=>{await q.locator('#gaji').pressSequentially('4500000');for(const[i,v]of[[0,1500000],[2,600000]]){await q.fill('[data-o="'+i+'"]',String(v));await q.dispatchEvent('[data-o="'+i+'"]','input')}await q.waitForTimeout(300);const s=await q.innerText('#res .big');eq(/CUKUP|MEPET|KURANG|BELUM/i.test(s),'hasil: '+s)});
  await t(nm+': cek gaji tanpa error JavaScript',async()=>eq(!e2.length,e2.join(' | ')));
  const k=await c.newPage();const e3=[];k.on('pageerror',e=>e3.push(e.message));await k.goto(U+'/kerja',{waitUntil:'domcontentloaded'});await k.waitForTimeout(1500);
  await t(nm+': /kerja tampil + cek gaji tertanam',async()=>{eq(/Kerjaan/.test(await k.title()),'judul salah');eq(await k.$('.back2'),'tombol balik hilang');eq(await k.$('iframe[src*="cukup"]'),'cek gaji ga tertanam')});
  await t(nm+': /kerja tanpa error JavaScript',async()=>eq(!e3.length,e3.join(' | ')));
  for(const [pg,u] of [[p,'/'],[q,'/cukup'],[k,'/kerja']]){await t(nm+': tampilan '+u+' ga melebar ke samping',async()=>{const w=await pg.evaluate(()=>{const W=innerWidth,bad=[];document.querySelectorAll('body *').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||r.right<=W+1)return;let a=e.parentElement,sc=false;while(a){const o=getComputedStyle(a).overflowX;if((o==='auto'||o==='scroll')&&a!==document.body&&a!==document.documentElement){sc=true;break}if(o!=='visible'&&a!==document.body&&a!==document.documentElement){const ar=a.getBoundingClientRect();if(ar.right<=W+1){sc=true;break}}a=a.parentElement}if(!sc)bad.push((e.className||e.tagName)+'')});return {sw:document.documentElement.scrollWidth,W,bad:[...new Set(bad)].slice(0,4)}});eq(w.sw<=w.W+1&&!w.bad.length,'melebar: '+w.sw+'>'+w.W+' '+w.bad.join(','))})}
  await t(nm+': teks utama ga ketutup / ga kepotong',async()=>{const z=await p.evaluate(()=>[...document.querySelectorAll('h1,h2,.cta1')].filter(e=>e.offsetParent&&e.getBoundingClientRect().width>0).filter(e=>e.scrollWidth>e.clientWidth+2).map(e=>e.textContent.slice(0,30)));eq(!z.length,'kepotong: '+z.join(' / '))});
  await c.close()}
await t('Arsip harga valid',async()=>{const A=JSON.parse(fs.readFileSync(path.join(root,'data/harga.json'),'utf8'));eq(A.items.length>5,'item kurang');eq(Object.keys(A.prov).length>30,'provinsi kurang');for(const [pv,P] of Object.entries(A.prov))for(const [d,row] of Object.entries(P)){eq(/^\d{4}-\d{2}-\d{2}$/.test(d),'tanggal salah '+d);eq(row.length===A.items.length,'baris salah '+pv+' '+d);eq(row.every(v=>v===null||(v>0&&v<1e7)),'harga aneh '+pv+' '+d)}});
await t('Kebijakan privasi lengkap',async()=>{const s=fs.readFileSync(path.join(root,'privacy.html'),'utf8');for(const k of ['Berlaku sejak','localStorage','Cloudflare KV','PIHPS'])eq(s.includes(k),'kurang: '+k)});
await t('Ga ada API key bocor',async()=>{for(const f of ['index.html','cukup.html','privacy.html','worker-api.js'])eq(!/AIza[0-9A-Za-z_-]{30}|sk-[A-Za-z0-9]{20}/.test(fs.readFileSync(path.join(root,f),'utf8')),'key di '+f)});
await b.close();srv.close();console.log(`\n${ok} lolos, ${fail} gagal`);process.exit(fail?1:0);
