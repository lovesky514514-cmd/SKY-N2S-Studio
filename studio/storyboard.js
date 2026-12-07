import {storyboardPlan,renderStoryboard} from '../src/previs/storyboard-renderer.js';
import {compileProject,restoreEdits} from '../src/previs/project-adapter.js';

const memory=new Map();
let serial=Promise.resolve(),generation=0,dbPromise;
const maxEntries=240;
function remember(key,image){memory.delete(key);memory.set(key,image);if(memory.size>maxEntries)memory.delete(memory.keys().next().value);}
// 缓存不可用时回退到内存，不阻断渲染。
function cacheDB(){
 if(!dbPromise)dbPromise=new Promise(resolve=>{
  try{const req=indexedDB.open('n2s-storyboards-v1',1);req.onupgradeneeded=()=>{const store=req.result.createObjectStore('frames',{keyPath:'key'});store.createIndex('saved','saved');};req.onsuccess=()=>resolve(req.result);req.onerror=req.onblocked=()=>resolve(null);}catch{resolve(null);}
 });return dbPromise;
}
async function cacheRead(key){
 if(memory.has(key))return memory.get(key);
 const db=await cacheDB();if(!db)return null;
 return new Promise(resolve=>{try{const q=db.transaction('frames').objectStore('frames').get(key);q.onsuccess=()=>{const image=q.result?.image;if(image)remember(key,image);resolve(image||null);};q.onerror=()=>resolve(null);}catch{resolve(null);}});
}
// 限制缓存条目，优先淘汰旧画面。
async function cacheWrite(key,image){
 remember(key,image);const db=await cacheDB();if(!db)return;
 try{const tx=db.transaction('frames','readwrite'),store=tx.objectStore('frames');store.put({key,image,saved:Date.now()});const q=store.count();q.onsuccess=()=>{let excess=q.result-maxEntries;if(excess>0){const cursor=store.index('saved').openCursor();cursor.onsuccess=()=>{const c=cursor.result;if(c&&excess-->0){c.delete();c.continue();}};}};}catch{}
}
function nodes(id){return [...document.querySelectorAll('#board [data-source]')].filter(el=>el.dataset.source===id);}
function show(item,image){for(const el of nodes(item.id)){const thumb=el.querySelector('.thumb'),img=thumb.querySelector('img'),status=thumb.querySelector('.render-state');img.src=image;img.hidden=false;thumb.dataset.state='ready';status.textContent='';}}
function state(id,message,kind='loading'){for(const el of nodes(id)){const thumb=el.querySelector('.thumb');thumb.dataset.state=kind;thumb.querySelector('.render-state').textContent=message;}}
function summary(text){const el=document.querySelector('#board-render-status');if(el)el.textContent=text;}
// 串行执行渲染，代次令牌阻止过期任务覆盖新页面。
function queue(force=false){
 const token=++generation,p=project();if(page!==2||!p?.shots.length)return;
 const active=()=>token===generation&&page===2&&project()===p&&!!document.querySelector('#board');
 serial=serial.catch(()=>{}).then(async()=>{
  if(!active())return;
  let items=[];const canvas=document.createElement('canvas');let attempted=false;
  try{
   const data=compileProject(documentFor(p)),lenses=new Map();restoreEdits(data,p.previs,lenses);
   items=storyboardPlan(data,lenses,new Map(p.shots.map(s=>[s.source,s.stillFrame])));
   const missing=[];let done=0;
   for(const item of items){if(!active())return;const image=force?null:await cacheRead(item.key);if(!active())return;if(image){show(item,image);done++;}else{state(item.id,'等待渲染');missing.push(item);}}
   summary(`${done} / ${items.length} 已渲染`);
   attempted=missing.length>0;
   await renderStoryboard(data,missing,{canvas,shouldContinue:active,yieldFrame:()=>new Promise(resolve=>setTimeout(resolve,0)),onImage(item,image){void cacheWrite(item.key,image);if(active()){show(item,image);summary(`${++done} / ${items.length} 已渲染`);}}});
  }catch(error){if(active()){for(const item of (items.length?items:p.shots.map(s=>({id:s.source})))){if(nodes(item.id).some(el=>el.querySelector('.thumb').dataset.state!=='ready'))state(item.id,'渲染失败 · 可重试','error');}summary('渲染失败：'+error.message);}}
  finally{if(attempted)canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();}
 });
}
window.refreshStoryboard=queue;
window.cancelStoryboard=()=>{generation++;};
