// Diagnóstico de solo lectura: descubre el contrato MCP, sin recuperar letras.
export async function inspectAcordes(query='', artist=''){
 const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),9000);
 const headers={'Content-Type':'application/json','Accept':'application/json, text/event-stream'};
 let session='',version='';
 async function call(method,params,id){
  const h={...headers};if(session)h['Mcp-Session-Id']=session;if(version)h['MCP-Protocol-Version']=version;
  const response=await fetch('https://acordes.online/mcp',{method:'POST',headers:h,redirect:'manual',signal:controller.signal,body:JSON.stringify({jsonrpc:'2.0',method,params,...(id===undefined?{}:{id})})});
  if(response.status>=300 && response.status<400)throw Error(method+' redirección HTTP '+response.status+' no permitida');
  if(!response.ok)throw Error(method+' HTTP '+response.status);
  session=response.headers.get('Mcp-Session-Id')||session;
  if(id===undefined)return null;
  const type=response.headers.get('content-type')||'';
  if(type.includes('text/event-stream')){
   const reader=response.body.getReader(),decoder=new TextDecoder();let buf='',total=0;
   try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>262144)throw Error('Respuesta demasiado grande');buf+=decoder.decode(value,{stream:true});let end;while((end=buf.indexOf('\n'))>=0){const line=buf.slice(0,end).trim();buf=buf.slice(end+1);if(line.startsWith('data:')){try{const item=JSON.parse(line.slice(5));if(item.id===id){if(item.error)throw Error(item.error.message);return item.result}}catch(e){if(!(e instanceof SyntaxError))throw e}}}}}finally{reader.cancel().catch(()=>{});}
   throw Error('SSE sin respuesta');
  }
  const data=await response.json();if(data.error)throw Error(data.error.message);if(data.id!==id)throw Error('ID inesperado');return data.result;
 }
 try{const init=await call('initialize',{protocolVersion:'2025-03-26',capabilities:{},clientInfo:{name:'EQE-QA',version:'1.0'}},1);version=init.protocolVersion;await call('notifications/initialized',{});const list=await call('tools/list',{},2);const search=list.tools.find(t=>t.name==='buscar_canciones');if(query){if(!search)throw Error('Herramienta de búsqueda no disponible');const result=await call('tools/call',{name:'buscar_canciones',arguments:{consulta:query,...(artist?{artista:artist}:{}),limite:5}},3);if(result.isError)throw Error('El proveedor devolvió un error de búsqueda');return {ok:true,query,artist,result};}return {ok:true,protocolVersion:version,searchSchema:search?.inputSchema||null,chordSchema:list.tools.find(t=>t.name==='ver_acordes')?.inputSchema||null,tools:list.tools.map(t=>t.name)};}finally{clearTimeout(timer);}
}
