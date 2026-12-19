// Gabungkan halaman HTML + API live jadi satu worker.js untuk Cloudflare Workers
import fs from 'fs';const f=n=>JSON.stringify(fs.readFileSync(n,'utf8'));
fs.writeFileSync('worker.js',fs.readFileSync('worker-api.js','utf8')+'\nconst I='+f('index.html')+',P='+f('privacy.html')+',G='+f('cukup.html')+',KR='+f('karier_redirect.html')+';const M={"/":I,"/index.html":I,"/privacy":P,"/privacy.html":P,"/karier":KR,"/karier.html":KR,"/cukup":G,"/cukup.html":G};export default{async fetch(r,env,ctx){const u=new URL(r.url);if(u.pathname==="/api/live")return api(r,ctx);const b=M[u.pathname];return b?new Response(b,{headers:{"content-type":"text/html;charset=utf-8","cache-control":"no-cache"}}):new Response("Not found",{status:404})}}');
console.log('worker.js siap');
