const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function defaultBlocking(characters=[]){
 return [{id:'camera',type:'camera',label:'相机',x:50,y:82,angle:0},...characters.slice(0,8).map((c,i)=>({id:'actor-'+c.id,type:'actor',label:c.name,x:Math.min(85,25+i*18),y:35+(i%2)*12,angle:0}))];
}
export function validBlocking(items){return Array.isArray(items)&&items.length<=24&&new Set(items.map(x=>x?.id)).size===items.length&&items.every(x=>x&&typeof x.id==='string'&&typeof x.label==='string'&&['camera','actor','prop','light'].includes(x.type)&&Number.isFinite(x.x)&&x.x>=0&&x.x<=100&&Number.isFinite(x.y)&&x.y>=0&&x.y<=100&&Number.isFinite(x.angle)&&x.angle>=0&&x.angle<360);}
export function moveObject(items,id,x,y){if(!validBlocking(items)||!Number.isFinite(x)||!Number.isFinite(y))return items;return items.map(o=>o.id===id?{...o,x:Math.round(clamp(x,5,95)*10)/10,y:Math.round(clamp(y,5,95)*10)/10}:o);}
export function rotateObject(items,id,delta){return items.map(o=>o.id===id?{...o,angle:((o.angle+delta)%360+360)%360}:o);}
const icons={camera:'▣',actor:'●',prop:'◆',light:'✦'};
export function boardMarkup(items,locked=false){
 return '<section class="blocking-editor" data-blocking><div class="blocking-top"><div><strong>机位与走位</strong><span>俯视平面 / 16:9</span></div><span class="blocking-status">'+(locked?'已锁定':'可编辑')+'</span></div><div class="blocking-canvas" tabindex="0" aria-label="分镜构图画布"><div class="blocking-axis x"></div><div class="blocking-axis y"></div><span class="canvas-label">场景平面</span>'+items.map(o=>'<button type="button" class="blocking-object '+o.type+'" data-object="'+esc(o.id)+'" style="left:'+o.x+'%;top:'+o.y+'%;--angle:'+o.angle+'deg" aria-label="'+esc(o.label)+'" '+(locked?'disabled':'')+'><span class="object-icon">'+icons[o.type]+'</span><span class="object-label">'+esc(o.label)+'</span></button>').join('')+'</div><div class="blocking-toolbar"><span>拖拽位置 · 方向键微调</span><div><button type="button" data-block-action="rotate" '+(locked?'disabled':'')+'>旋转 15°</button><button type="button" data-block-action="prop" '+(locked?'disabled':'')+'>＋ 道具</button><button type="button" data-block-action="light" '+(locked?'disabled':'')+'>＋ 灯光</button><button type="button" data-block-action="delete" '+(locked?'disabled':'')+'>移除</button></div></div></section>';
}
// Commit once on pointer release. Do not modify locked shots or external media.
export function mountBlocking(root,initial,onCommit,{locked=false}={}){
 let items=initial.map(x=>({...x})),selected=items[0]?.id,drag=null;
 function paint(){root.innerHTML=boardMarkup(items,locked);root.querySelectorAll('[data-object]').forEach(b=>b.classList.toggle('selected',b.dataset.object===selected));}
 function commit(next){if(locked)return;items=next;onCommit(items.map(x=>({...x})));paint();}
 paint();
 root.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-object]');if(!b||locked)return;selected=b.dataset.object;drag={id:selected,pointer:e.pointerId,x:e.clientX,y:e.clientY};b.setPointerCapture(e.pointerId);b.classList.add('selected');});
 root.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.pointer)return;const box=root.querySelector('.blocking-canvas').getBoundingClientRect();const p=moveObject(items,drag.id,(e.clientX-box.left)/box.width*100,(e.clientY-box.top)/box.height*100);const o=p.find(x=>x.id===drag.id),b=[...root.querySelectorAll('[data-object]')].find(x=>x.dataset.object===drag.id);if(b){b.style.left=o.x+'%';b.style.top=o.y+'%';}drag.next=p;});
 root.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.pointer)return;const next=drag.next;drag=null;if(next)commit(next);else paint();});
 root.addEventListener('pointercancel',()=>{drag=null;paint();});
 root.addEventListener('keydown',e=>{const b=e.target.closest('[data-object]');if(!b||locked)return;const offsets={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]};if(!offsets[e.key])return;e.preventDefault();selected=b.dataset.object;const o=items.find(x=>x.id===selected),[dx,dy]=offsets[e.key];commit(moveObject(items,selected,o.x+dx,o.y+dy));[...root.querySelectorAll('[data-object]')].find(x=>x.dataset.object===selected)?.focus();});
 root.addEventListener('click',e=>{const b=e.target.closest('[data-block-action]');if(!b||locked)return;const action=b.dataset.blockAction;if(action==='rotate'&&selected)commit(rotateObject(items,selected,15));if(action==='delete'&&selected&&selected!=='camera'){const next=items.filter(x=>x.id!==selected);selected=next[0]?.id;commit(next);}if(['prop','light'].includes(action)&&items.length<24){const id=globalThis.crypto?.randomUUID?.()||String(Date.now());selected=id;commit([...items,{id,type:action,label:action==='prop'?'道具':'灯光',x:65,y:58,angle:0}]);}});
}

