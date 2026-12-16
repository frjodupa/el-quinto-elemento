import {inspectAcordes} from './acordes-mcp-discovery-qa.mjs';
export function normalizeAcordesResults(payload){
 const rows=payload?.result?.structuredContent?.canciones;
 if(!Array.isArray(rows))throw Error('Formato de catálogo no reconocido');
 const seen=new Set(),results=[];
 for(const item of rows){
  if(typeof item?.id!=='string'||typeof item.cancion!=='string'||typeof item.artista!=='string'||!item.cancion.trim()||!item.artista.trim())continue;
  if(!/^[a-z0-9_-]+\/[a-z0-9_-]+$/i.test(item.id)||seen.has(item.id))continue;
  const canonical='https://acordes.online/'+item.id;
  if(item.url!==canonical&&item.url!==canonical+'/')continue;
  seen.add(item.id);results.push({source:'acordes-online',id:item.id,title:item.cancion,artist:item.artista,url:canonical,referenceOnly:true});
 }
 return results;
}
export async function searchAcordesCatalog(query){
 return normalizeAcordesResults(await inspectAcordes(query));
}
