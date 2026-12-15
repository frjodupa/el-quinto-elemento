// Conversor experimental: contenido autorizado, sin acceso a red ni almacenamiento.
const roots={C:'DO',D:'RE',E:'MI',F:'FA',G:'SOL',A:'LA',B:'SI'};
const pattern=/^(DO|RE|MI|FA|SOL|LA|SI|[A-G])([#b♯♭]?)(m|maj|min|dim|aug|sus|add|M)?(2|4|5|6|7|9|11|13|maj7|m7|7sus4|add9|M7)*(?:\/(DO|RE|MI|FA|SOL|LA|SI|[A-G])([#b♯♭]?))?$/;
export function normalizeChord(token){
 const t=String(token).trim().replace(/♯/g,'#').replace(/♭/g,'b');
 if(!pattern.test(t))return null;
 return t.replace(/^(DO|RE|MI|FA|SOL|LA|SI|[A-G])/,r=>roots[r]||r).replace(/\/(DO|RE|MI|FA|SOL|LA|SI|[A-G])/g,(_,r)=>'/'+(roots[r]||r));
}
export function convertAuthorizedSheet(content){
 const lyrics=[], warnings=[], anchors=[];
 const chordData={lines:{},words:{},intro:'',introText:'',instrumentals:{},instrumentalsText:{},references:[]};
 let pending=[], section='', intro=[], instrumental=[];
 const flush=()=>{if(!pending.length)return;const seq=pending.map(x=>x.chord);if(section==='intro')intro.push(...seq);else if(section==='instrumental')instrumental.push(...seq);else warnings.push({type:'unattached-chords',chords:seq});pending=[];};
 const attach=(line,points)=>{
  const li=lyrics.length, starts=Array.from(line.matchAll(/\S+/g),m=>m.index);
  lyrics.push(line.trim().replace(/\s+/g,' '));
  for(const p of points){
   if(!starts.length){warnings.push({type:'unattached-chord',chord:p.chord});continue}
   let wi=0;
   // Chords inside a word belong to that word; spaces before a word choose next.
   for(let i=0;i<starts.length;i++){if(starts[i]<=p.column)wi=i;else if(p.column>=starts[i-1]+(line.slice(starts[i-1]).match(/^\S+/)||[''])[0].length){wi=i;break}else break}
   const key=li+':'+wi;
   anchors.push({line:li,word:wi,column:p.column,chord:p.chord});
   if(chordData.words[key])warnings.push({type:'multiple-chords-per-word',key,chord:p.chord});
   else chordData.words[key]=p.chord;
  }
 };
 for(const raw of String(content||'').replace(/\r\n?/g,'\n').split('\n')){
  const line=raw.replace(/\t/g,'    '), t=line.trim();
  if(!t){flush();continue}
  if(/^\[?(intro|instrumental|solo|verso|estrofa|chorus|coro|estribillo|puente|verse|bridge)\]?:?$/i.test(t)){flush();section=/intro/i.test(t)?'intro':/instrumental|solo/i.test(t)?'instrumental':'';continue}
  if(/^\{[^}]+\}$/.test(t)){warnings.push({type:'chordpro-directive',value:t});continue}
  const tokens=Array.from(line.matchAll(/\S+/g),m=>({column:m.index,chord:normalizeChord(m[0])}));
  if(tokens.length&&tokens.every(x=>x.chord)){flush();pending=tokens;continue}
  let plain='', pos=0, inline=[];
  for(const m of line.matchAll(/\[([^\]]+)\]/g)){
   const ch=normalizeChord(m[1]);if(!ch)continue;
   plain+=line.slice(pos,m.index);inline.push({column:plain.length,chord:ch});pos=m.index+m[0].length;
  }
  plain+=line.slice(pos);
  if(!plain.trim()){pending.push(...inline);continue}
  if(instrumental.length){chordData.instrumentals[String(lyrics.length)]=instrumental.join(' · ');if(!lyrics.length)warnings.push({type:'instrumental-at-start'});instrumental=[]}
  attach(plain,[...pending,...inline]);pending=[];
 }
 flush();chordData.intro=intro.join(' · ');
 if(instrumental.length){chordData.instrumentals[String(lyrics.length)]=instrumental.join(' · ');warnings.push({type:'instrumental-at-end'});}
 return {text:lyrics.join('\n'),chordData,anchors,warnings,requiresReview:warnings.length>0};
}
