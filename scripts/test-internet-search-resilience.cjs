const assert = require('node:assert/strict');
const fs = require('node:fs');
const html = fs.readFileSync(require('node:path').join(__dirname,'../public/index.html'),'utf8');
const match = html.match(/<script id="v69-internet-search-script">([\s\S]*?)<\/script>/);
assert.ok(match,'Internet search script missing');
class E {
 constructor(tag){this.tag=tag;this.children=[];this.events={};this.value='';this.disabled=false;this.style={};this._text='';}
 set innerHTML(x){this.children=[];this._text=x}
 set textContent(x){this.children=[];this._text=x}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join(' ')}
 appendChild(x){this.children.push(x);return x}
 replaceChildren(){this.children=[];this._text=''}
 addEventListener(n,f){this.events[n]=f}
 setAttribute(){} removeAttribute(){} focus(){}
}
const run = new Function('document','window','navigator','fetch','AbortController','setTimeout','clearTimeout','localStorage',match[1]);
async function main(){
 for(const mode of ['success','partial','empty','http502','network','offline','blank','timeout']){
 const host=new E('div'),input=new E('input'),launch=new E('button'),hint=new E('span'),win={};
 let calls=0,writes=0,abort=false,timer,cleared=0;
 class AC {constructor(){this.signal={}} abort(){abort=true;this.signal.aborted=true}}
 const fakeFetch=async(url,opt)=>{
 calls++;assert.equal(url,'/api/song-search?q=Kamikaze%20Amaral');
 assert.equal(opt.cache,'no-store');assert.ok(opt.signal);
 if(mode==='network')throw Error('network');
 if(mode==='timeout'){timer();const e=new Error('aborted');e.name='AbortError';throw e}
 return {ok:mode!=='http502',json:async()=>({ok:mode!=='http502',results:['success','partial'].includes(mode)?[{source:'cifraclub',title:'Kamikaze',artist:'Amaral',id:'fake'}]:[],errors:mode==='partial'?[{source:'ultimate-guitar'}]:[]})};
 };
 run({getElementById:id=>({internetSearchHost:host,q:input,internetSearchBtn:launch,internetSearchHint:hint})[id],createElement:t=>new E(t),createTextNode:t=>{const e=new E('text');e.textContent=t;return e}},win,{onLine:mode!=='offline'},fakeFetch,AC,(f,ms)=>{assert.equal(ms,12000);timer=f;return 1},()=>{cleared++},{setItem(){writes++},removeItem(){writes++},clear(){writes++}});
 input.value=mode==='blank'?'K':'Kamikaze Amaral';await win.qeInternetSongSearch();
 const walk=e=>[e,...e.children.flatMap(walk)];const links=walk(host).filter(e=>e.tag==='a');
 const expected=['partial','empty','http502','network','timeout'].includes(mode)?4:0;
 assert.equal(links.length,expected,mode);assert.equal(calls,['offline','blank'].includes(mode)?0:1,mode);assert.equal(writes,0,mode);assert.equal(launch.disabled,false,mode);assert.equal(cleared,calls,mode);
 assert.ok(links.every(x=>x.rel==='noopener noreferrer'&&x.href.startsWith('https://')),mode);
 if(expected)assert.ok(links.some(x=>x.textContent==='Acordes.Online'&&decodeURIComponent(x.href).includes('Kamikaze Amaral acordes site:acordes.online')),mode);
 if(mode==='timeout')assert.ok(abort,mode);
 if(mode==='offline')assert.ok(host.textContent.includes('Sin conexión'),mode);
 if(['success','partial'].includes(mode))assert.ok(host.textContent.includes('Kamikaze'),mode);
 console.log('PASS',mode);
 }
}
main().catch(e=>{console.error(e);process.exitCode=1});
