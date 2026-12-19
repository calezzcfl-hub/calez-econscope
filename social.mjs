// Social listening YouTube (API resmi, kuota gratis). Simpan hanya angka agregat + kutipan pendek tanpa nama.
// Key: env YT_API_KEY, atau network secret di proxy (header X-Goog-Api-Key). Key tidak pernah ditulis ke file.
import fs from 'fs';
const KEY=process.env.YT_API_KEY||'proxy-injected',API='https://www.googleapis.com/youtube/v3/';
const QUERIES=['PHK karyawan 2026','susah cari kerja','harga sembako naik','cicilan pinjol','PHK karena AI','gaji UMR tidak cukup','harga beras mahal','susah nabung','kontrakan mahal','biaya hidup naik'];
const TOPICS={'Harga pangan':/harga|sembako|beras|minyak goreng|cabai|mahal/i,'Sulit mencari kerja':/cari kerja|lowongan|nganggur|pengangguran|lamar|interview/i,'PHK':/phk|di-?phk|pecat|layoff|dirumahkan/i,'Cicilan & utang':/cicilan|pinjol|utang|hutang|kredit|paylater/i,'Biaya tempat tinggal':/kontrakan|kos|sewa|rumah|kpr/i,'AI & otomatisasi':/\bai\b|robot|otomatis|chatgpt/i};
const NEG=/susah|sulit|mahal|capek|cape|lelah|stres|stress|pusing|gak ada|ga ada|nggak ada|tidak ada|parah|kecewa|takut|bingung|nyesek|miskin|gagal|nganggur|sedih|kesel|kesal|marah|benci|bangkrut|terlilit|ngutang|telat bayar|nunggak|kurang|minim|seuprit|selangit|mencekik|sengsara|menderita|hancur|rugi|ditolak|di ?phk|dipecat|korupsi|zalim|zolim|anjlok|krisis|resesi|mampus|ampun|hadeh|astaga|menyedihkan|putus asa|nangis|😭|😢|😡|🤬|😞|😩|💔/gi;
const POS=/alhamdulillah|semangat|syukur|bersyukur|berhasil|dapat kerja|dapet kerja|keterima|diterima kerja|bagus|membantu|terima ?kasih|makasih|mantap|keren|sukses|lancar|senang|seneng|bahagia|terbantu|bermanfaat|inspiratif|solusi|naik gaji|lunas|aman|optimis|👍|🙏|💪|😊|❤️/gi;
const NOT=/\b(tidak|tak|gak|ga|nggak|enggak|bukan|belum|kurang)\s+(\S+)/gi;
function score(t){let n=0,p=0;const flip=t.replace(NOT,(m,a,w)=>{if(POS.test(w)){n++;POS.lastIndex=0;return' '}POS.lastIndex=0;return m});
  n+=(flip.match(NEG)||[]).length;p+=(flip.match(POS)||[]).length;return [n,p]}
async function get(path,q){const r=await fetch(API+path+'?'+new URLSearchParams(q),{headers:{'X-Goog-Api-Key':KEY}});if(!r.ok)throw Error(path+' HTTP '+r.status+' '+(await r.text()).slice(0,200));return r.json()}
const texts=[],lex=[];
const after=new Date(Date.now()-30*864e5).toISOString(),seen=new Set(),out={source:'YouTube Data API v3 (komentar publik)',fetched:new Date().toISOString().slice(0,10),window:'30 hari',queries:QUERIES,videos:0,comments:0,topics:{},sentiment:{negatif:0,netral:0,positif:0},quotes:[],neg:{},method:'kamus kata + negasi (v2)'};
for(const t in TOPICS)out.topics[t]=0;const DUP=new Set(),dates=[];
for(const q of QUERIES){
  const s=await get('search',{part:'snippet',q,type:'video',regionCode:'ID',relevanceLanguage:'id',publishedAfter:after,maxResults:8,order:'relevance'});
  for(const it of s.items){const id=it.id.videoId;if(seen.has(id))continue;seen.add(id);
    const vt={id,title:it.snippet.title,ch:it.snippet.channelTitle,n:0};let c;try{c=await get('commentThreads',{part:'snippet',videoId:id,maxResults:100,textFormat:'plainText',order:'relevance'})}catch{continue}
    out.videos++;(out.src=out.src||[]).push(vt);
    for(const th of c.items){const sn0=th.snippet.topLevelComment.snippet,txt=sn0.textDisplay.replace(/@\S+/g,'@…').replace(/https?:\S+/g,'').replace(/\d{6,}/g,'…'),norm=txt.toLowerCase().replace(/[^a-z]/g,'');
      if(norm.length<4||DUP.has(norm)){out.spam=(out.spam||0)+1;continue}DUP.add(norm);vt.n++;dates.push(sn0.publishedAt.slice(0,10));
      out.comments++;texts.push(txt);for(const [t,re] of Object.entries(TOPICS))if(re.test(txt))out.topics[t]++;
      const [n,p]=score(txt),lab=n>p?'negatif':p>n?'positif':'netral';out.sentiment[lab]++;lex.push(lab);const tp=Object.entries(TOPICS).filter(([,re])=>re.test(txt)).map(([t])=>t);for(const t of tp){out.neg[t]=(out.neg[t]||0)+(lab==='negatif')}
      if(lab==='negatif'&&tp.length&&txt.length>40&&txt.length<160&&out.quotes.length<4)out.quotes.push(txt.trim())}}}
// Gemini (opsional, kuota gratis): label ulang sentimen & topik, deteksi sarkasme. Key dari env GEMINI_API_KEY, tidak ditulis ke file.
const GK=process.env.GEMINI_API_KEY,TN=Object.keys(TOPICS);
if(GK){try{const lab=[];
  for(let i=0;i<texts.length;i+=60){const batch=texts.slice(i,i+60);
    const prompt='Kamu analis opini publik Indonesia. Untuk tiap komentar YouTube bernomor, beri sentimen terhadap kondisi ekonomi/hidup penulis (negatif/netral/positif; candaan atau sarkasme yang mengeluh = negatif), topik dari daftar '+JSON.stringify(TN)+' (boleh kosong), dan sarkas true/false. Jawab JSON array urut sesuai nomor.\n'+batch.map((t,j)=>(j+1)+'. '+t.replace(/\s+/g,' ').slice(0,400)).join('\n');
    const body={contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json',responseSchema:{type:'ARRAY',items:{type:'OBJECT',properties:{s:{type:'STRING',enum:['negatif','netral','positif']},t:{type:'ARRAY',items:{type:'STRING',enum:TN}},x:{type:'BOOLEAN'}},required:['s','t','x']}}}};
    let j;for(let a=0;a<4;a++){const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent',{method:'POST',headers:{'x-goog-api-key':GK,'content-type':'application/json'},body:JSON.stringify(body)});
      if(r.ok){j=await r.json();break}if(r.status!==429&&r.status<500)throw Error('Gemini HTTP '+r.status);await new Promise(z=>setTimeout(z,15000))}
    if(!j)throw Error('Gemini gagal');const arr=JSON.parse(j.candidates[0].content.parts[0].text);if(arr.length!==batch.length)throw Error('jumlah label tidak cocok');lab.push(...arr)}
  const g={sentiment:{negatif:0,netral:0,positif:0},topics:Object.fromEntries(TN.map(t=>[t,0])),neg:{},sarcasm:0};
  lab.forEach((l,i)=>{g.sentiment[l.s]++;if(l.x)g.sarcasm++;for(const t of new Set(l.t)){g.topics[t]++;g.neg[t]=(g.neg[t]||0)+(l.s==='negatif')}});
  globalThis.__lab=lab;out.agree=Math.round(100*lab.filter((l,i)=>l.s===lex[i]).length/lab.length);out.sarcasm=g.sarcasm;
  Object.assign(out,{sentiment:g.sentiment,topics:g.topics,neg:g.neg,method:'Gemini 3.1 Flash-Lite (AI); cocok dengan kamus kata '+out.agree+'%'});
  out.quotes=texts.filter((t,i)=>lab[i].s==='negatif'&&lab[i].t.length&&t.length>40&&t.length<160&&!/\bPT\.?\s|\bCV\s|\b08\d/i.test(t)).slice(0,4).map(t=>t.trim());
  const ok=t=>t.length>40&&t.length<170&&!/\bPT\.?\s|\bCV\s|\b08\d/i.test(t);out.byTopic={};for(const tp of TN)out.byTopic[tp]=texts.filter((t,i)=>lab[i].s==='negatif'&&lab[i].t.includes(tp)&&ok(t)).slice(0,2).map(t=>t.trim().replace(/\s+/g,' '));
}catch(e){console.error('Gemini dilewati:',e.message)}}

// Analisis tambahan: timeline mingguan, topik yang naik, kata kunci, sumber
{const T=Object.keys(TOPICS),LB=(globalThis.__lab)||texts.map((t,i)=>({s:lex[i],t:T.filter(k=>TOPICS[k].test(t))}));
const now=Date.parse(out.fetched),wk=d=>Math.min(3,Math.floor((now-Date.parse(d))/(7*864e5)));out.weeks=[3,2,1,0].map(w=>{const ix=dates.map((d,i)=>wk(d)===w?i:-1).filter(i=>i>=0),n=ix.length,ng=ix.filter(i=>LB[i].s==='negatif').length,tp={};for(const k of T){const a=ix.filter(i=>LB[i].t.includes(k));tp[k]=[a.length,a.filter(i=>LB[i].s==='negatif').length]}return {w,n,ng,tp}});
const STOP=new Set('yang dan di ke dari ini itu aja ada tidak gak ga nggak udah sudah juga untuk dengan kita kami saya aku gue gw lu lo kalo kalau bisa jadi karena tapi apa sama mau masih lagi pak bu bang min kak orang banget bgt sih deh dong nya the semua jangan harus akan pada atau dalam seperti cuma buat dah klo yg ya kok pun ini lebih kayak kaya tu tuh mana trus terus emang memang hanya makin'.split(' '));
const f={};texts.forEach((t,i)=>{if(LB[i].s!=='negatif')return;for(const w of new Set(t.toLowerCase().match(/[a-z]{4,}/g)||[]))if(!STOP.has(w))f[w]=(f[w]||0)+1});out.keywords=Object.entries(f).sort((a,b)=>b[1]-a[1]).slice(0,15);
out.src=(out.src||[]).filter(v=>v.n).sort((a,b)=>b.n-a.n).slice(0,12);}
const f=new URL('./index.html',import.meta.url),h=fs.readFileSync(f,'utf8'),re=/<script id=social type=application\/json>[\s\S]*?<\/script>/;
if(!re.test(h))throw Error('Penanda <script id=social> tidak ditemukan');
fs.writeFileSync(f,h.replace(re,()=>'<script id=social type=application/json>'+JSON.stringify(out).replace(/</g,'\\u003c')+'</script>'));
console.log('OK',out.videos,'video',out.comments,'komentar');
