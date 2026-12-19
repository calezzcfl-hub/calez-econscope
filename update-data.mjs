// Ambil data IMF DataMapper (gratis, tanpa API key) lalu tanam ke index.html.
// Jalankan: node update-data.mjs
import fs from 'fs';
const KEYS={PCPIPCH:'Kenaikan harga / inflasi (%)',LUR:'Pengangguran (%)',NGDP_RPCH:'Pertumbuhan ekonomi (%)',NGDPDPC:'Pendapatan rata-rata per orang (USD)'};
const AREAS=['IDN','WEOWORLD','AS5','JPN','USA'];
const out={source:'IMF World Economic Outlook via DataMapper API',url:'https://www.imf.org/external/datamapper',fetched:new Date().toISOString().slice(0,10),labels:KEYS,data:{}};
for(const k of Object.keys(KEYS)){
  const r=await fetch('https://www.imf.org/external/datamapper/api/v1/'+k,{headers:{'User-Agent':'curl/8'}});
  if(!r.ok)throw Error(k+' HTTP '+r.status);
  const v=(await r.json()).values[k];out.data[k]={};
  for(const a of AREAS){const s=v[a];if(!s)continue;out.data[k][a]={};
    for(let y=2007;y<=2030;y++)if(s[y]!=null)out.data[k][a][y]=+(+s[y]).toFixed(2)}}
// World Bank Data360 (gratis, tanpa key). Kemiskinan bersumber BPS, kurs bersumber BI/IMF IFS.
const WB={SI_POV_NAHC:'Penduduk miskin (%)',PA_NUS_FCRF:'Harga 1 dolar AS (Rp)',NE_CON_PRVT_KD_ZG:'Belanja rumah tangga, tumbuh (%)'};
const WBA={IDN:'IDN',WEOWORLD:'WLD',JPN:'JPN',USA:'USA'};
out.wb={source:'World Bank WDI via Data360 API',url:'https://data360.worldbank.org',keys:Object.keys(WB)};
for(const [k,lab] of Object.entries(WB)){out.labels[k]=lab;out.data[k]={};
  for(const [a,c] of Object.entries(WBA)){
    const r=await fetch(`https://data360api.worldbank.org/data360/data?DATABASE_ID=WB_WDI&INDICATOR=WB_WDI_${k}&REF_AREA=${c}`,{headers:{'User-Agent':'curl/8'}});
    if(!r.ok)throw Error(k+' '+c+' HTTP '+r.status);
    const rows=(await r.json()).value.filter(x=>+x.TIME_PERIOD>=2007&&x.OBS_VALUE!=null);
    if(rows.length){out.data[k][a]={};for(const x of rows)out.data[k][a][x.TIME_PERIOD]=+(+x.OBS_VALUE).toFixed(2)}}}
// ILOSTAT (ILO, gratis): pekerja per jenis pekerjaan & pengangguran per pendidikan, Indonesia.
async function ilo(id){const r=await fetch(`https://rplumber.ilo.org/data/indicator/?id=${id}&ref_area=IDN&sex=SEX_T&timefrom=2007&format=.csv`,{headers:{'User-Agent':'curl/8'}});if(!r.ok)throw Error(id+' HTTP '+r.status);
  const rows=(await r.text()).trim().split('\n').slice(1).map(l=>l.split(',')),last=Math.max(...rows.map(x=>+x[5])),o={year:last,v:{}};
  for(const x of rows)if(+x[5]===last)o.v[x[4]]=+x[6];return o}
out.ilo={source:'ILOSTAT (Organisasi Perburuhan Internasional), data Sakernas BPS',url:'https://ilostat.ilo.org',occ:await ilo('EMP_TEMP_SEX_OCU_NB_A'),edu:await ilo('UNE_DEAP_SEX_EDU_RT_A')};
const f=new URL('./index.html',import.meta.url),h=fs.readFileSync(f,'utf8');
const re=/<script id=imf type=application\/json>[\s\S]*?<\/script>/;
if(!re.test(h))throw Error('Penanda <script id=imf> tidak ditemukan');
fs.writeFileSync(f,h.replace(re,()=>'<script id=imf type=application/json>'+JSON.stringify(out)+'</script>'));
console.log('OK',out.fetched);
