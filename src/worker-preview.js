// QA aislado: sin D1 ni sincronización; diagnóstico MCP de solo lectura.
import { inspectAcordes } from './acordes-mcp-discovery-qa.mjs';
import { convertAuthorizedSheet } from './song-chord-converter-qa.mjs';
import { qaPreviewHtml } from './song-chord-preview-qa.mjs';
import { qaSearchHtml } from './song-search-ui-qa.mjs';
import { searchAcordesCatalog } from './acordes-catalog.mjs';
const LIMIT=65536;
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(url.pathname==='/api/song-search'){
   if(request.method!=='GET')return reply({error:'Método no permitido'},405);
   const q=(url.searchParams.get('q')||'').trim();
   if(q.length<2||q.length>120)return reply({ok:false,error:'Consulta inválida'},400);
   try{return reply({ok:true,query:q,results:await searchAcordesCatalog(q),errors:[]})}catch(e){return reply({ok:false,error:'No se pudo consultar Acordes.Online',results:[]},502)}
  }
  if(url.pathname==='/qa/offline-sw.js'){
   if(request.method!=='GET')return reply({error:'Método no permitido'},405);
   return new Response("const CACHE='eqe-qa-offline-20261216-v1';const PAGE='/qa/convert';\nself.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.add(new Request(PAGE,{cache:'reload'}));await self.skipWaiting()})()));\nself.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));\nself.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||u.pathname!==PAGE||e.request.mode!=='navigate')return;e.respondWith((async()=>{try{const r=await fetch(e.request);if(r.ok){const c=await caches.open(CACHE);await c.put(PAGE,r.clone())}return r}catch(err){const r=await caches.match(PAGE,{cacheName:CACHE});if(r)return r;throw err}})())});",{headers:{'Content-Type':'application/javascript; charset=utf-8','Cache-Control':'no-store','Service-Worker-Allowed':'/qa/'}});
  }
  if(url.pathname==='/qa/authorized-demo.json'){
   if(request.method!=='GET')return reply({error:'Método no permitido'},405);
   return reply({title:'Prueba original EQE',artist:'EQE QA',content:'[Intro]\nC G C G\n\n[Verso]\n[C]Texto [G]de [Am]prueba',license:'Contenido sintético creado exclusivamente para pruebas QA'});
  }
  if(url.pathname==='/qa/search'){
   if(request.method!=='GET')return reply({error:'Método no permitido'},405);
   return new Response(qaSearchHtml,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; worker-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"}});
  }
  if(url.pathname==='/qa/search-check'){
   if(request.method!=='GET')return reply({error:'Método no permitido'},405);
   const q=(url.searchParams.get('q')||'').trim(), artist=(url.searchParams.get('artist')||'').trim();
   if(q.length<2||q.length>120||artist.length>120)return reply({error:'Consulta inválida'},400);
   try{return reply(await inspectAcordes(q,artist))}catch(e){return reply({ok:false,error:String(e.message||e).slice(0,200)},502)}
  }
  if(url.pathname==='/qa/mcp-check'){
   if(request.method!=='GET')return reply({error:'Método no permitido'},405);
   try{return reply(await inspectAcordes())}catch(e){return reply({ok:false,error:String(e.message||e).slice(0,200)},502)}
  }
  if(url.pathname==='/qa/convert'){
   if(request.method!=='GET')return reply({error:'Método no permitido'},405);
   return new Response(qaPreviewHtml,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; worker-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"}});
  }
  if(url.pathname==='/api/qa/convert'){
   if(request.method!=='POST')return reply({error:'Método no permitido'},405);
   if(!(request.headers.get('content-type')||'').toLowerCase().startsWith('application/json'))return reply({error:'Se requiere JSON'},415);
   const origin=request.headers.get('origin');
   if(origin && origin!==url.origin)return reply({error:'Origen no permitido'},403);
   if(Number(request.headers.get('content-length')||0)>LIMIT)return reply({error:'Solicitud demasiado grande'},413);
   let body;
   try{
    const reader=request.body?.getReader();
    if(!reader)return reply({error:'JSON requerido'},400);
    let bytes=0; const decoder=new TextDecoder('utf-8',{fatal:true});let raw='';
    for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>LIMIT){await reader.cancel();return reply({error:'Solicitud demasiado grande'},413)}raw+=decoder.decode(value,{stream:true});}
    raw+=decoder.decode();body=JSON.parse(raw);
   }catch{return reply({error:'JSON inválido'},400)}
   if(!body||body.authorized!==true||typeof body.content!=='string'||!body.content.trim())return reply({error:'Se requiere texto propio o autorizado'},400);
   const sheet=convertAuthorizedSheet(body.content);
   return reply({ok:true,previewOnly:true,sheet});
  }
  if(url.pathname.startsWith('/api/')||url.pathname==='/export')return reply({error:'Entorno de pruebas sin sincronización en la nube'},403);
  return env.ASSETS.fetch(request);
 }
};
