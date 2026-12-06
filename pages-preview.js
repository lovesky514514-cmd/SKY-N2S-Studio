import {compileProject} from './src/previs/project-adapter.js';
import {createPreview} from './src/previs/renderer.js';
import {evaluateFrame} from './src/previs/timeline.js';
import {ACTIONS,spanAt} from './src/previs/demo.js';
import {storyboardPlan} from './src/previs/storyboard-renderer.js';
const $=id=>document.getElementById(id);
const locations=['教室','走廊','宿舍','室外'];
const sizes=['全景','中景','近景','特写'];
const motions=[['walk','idle-listening'],['greeting','head-nod'],['sitting-writing','idle-listening'],['idle-talking','head-nod']];
const project={title:'校园微电影',characters:[{id:'a',name:'小林'},{id:'b',name:'小周'}],resources:locations.map((name,i)=>({id:'r'+i,name})),completed:[],scenes:locations.map((name,i)=>({id:'scene'+i,title:name,locationId:'r'+i,characterIds:['a','b'],action:'',shots:[{id:'shot'+i,seconds:4,size:sizes[i],note:name+' / '+sizes[i],motions:motions[i].map((clip,j)=>({characterId:j?'b':'a',clip}))}]}))};
const data=compileProject(project),seq=data.sequence,lenses=new Map(),preferred=new Map(),cards=new Map();
let viewer,selected=0,frame=0,playing=false,raf=0;
const names={classroom:'教室',corridor:'走廊',dorm:'宿舍',outdoor:'室外'};
function stop(){playing=false;cancelAnimationFrame(raf);$('play').textContent='播放';}
function draw(n){const clip=seq.clips[selected];frame=Math.max(clip.start,Math.min(clip.end-1,n));const f=evaluateFrame(seq,frame);const lens=lenses.get(clip.id)??f.objects[f.cameraId].focalLength;viewer.render(f,data.spans,seq.fps,lens,clip.environment);$('time').value=f.localFrame;$('clock').textContent=(f.localFrame/seq.fps).toFixed(2)+' s';$('lens').value=lens;$('lensvalue').textContent=lens.toFixed(0)+' mm';$('motion').textContent=data.actors.map(a=>a.name+'：'+ACTIONS[spanAt(data.spans[a.id],frame,seq.fps).current.clip]).join(' / ');}
function select(i){stop();selected=i;const c=seq.clips[i];for(const [id,node] of cards)node.button.classList.toggle('active',id===c.id);$('title').textContent='镜头 '+String(i+1).padStart(2,'0');$('scene').textContent=names[c.environment];$('size').textContent=c.size;$('time').max=c.frames-1;draw(c.start+(preferred.get(c.id)??Math.floor((c.frames-1)/2)));}
function image(item){viewer.render(item.frame,data.spans,seq.fps,item.lens,item.environment);const jpeg=viewer.capture();if(!jpeg.startsWith('data:image/jpeg')||jpeg.length<100)throw Error('未输出有效渲染图');const img=new Image();img.alt='真实三维分镜';img.src=jpeg;cards.get(item.id).thumb.replaceChildren(img);}
async function refresh(){stop();$('retry').disabled=true;$('play').disabled=true;$('capture').disabled=true;$('time').disabled=true;$('lens').disabled=true;for(const node of cards.values())node.button.disabled=true;try{const items=storyboardPlan(data,lenses,preferred);let done=0;for(const item of items){image(item);$('progress').textContent=++done+' / '+items.length+' 已渲染';await new Promise(r=>setTimeout(r,0));}draw(frame);$('error').textContent='';}catch(e){$('error').textContent=e.message;}finally{for(const id of ['retry','play','capture','time','lens'])$(id).disabled=false;for(const node of cards.values())node.button.disabled=false;}}
for(const [i,c] of seq.clips.entries()){const button=document.createElement('button');button.className='shot';button.disabled=true;const thumb=document.createElement('div');thumb.className='thumb';thumb.textContent='等待渲染';const meta=document.createElement('div');meta.className='meta';const title=document.createElement('b');title.textContent=String(i+1).padStart(2,'0')+' · '+names[c.environment];const label=document.createElement('span');label.textContent=c.size+' · 4s';meta.append(title,label);button.append(thumb,meta);button.onclick=()=>select(i);$('cards').append(button);cards.set(c.id,{button,thumb});}
$('play').onclick=()=>{if(playing){stop();return;}const c=seq.clips[selected],start=frame===c.end-1?c.start:frame,t=performance.now();playing=true;$('play').textContent='暂停';const tick=()=>{if(!playing)return;draw(Math.min(c.end-1,start+Math.floor((performance.now()-t)*seq.fps/1000)));if(frame===c.end-1)stop();else raf=requestAnimationFrame(tick);};tick();};
$('time').oninput=()=>{stop();draw(seq.clips[selected].start+Number($('time').value));};
$('lens').oninput=()=>{stop();lenses.set(seq.clips[selected].id,Number($('lens').value));draw(frame);};
$('lens').onchange=()=>{const c=seq.clips[selected];image(storyboardPlan(data,lenses,preferred).find(i=>i.id===c.id));draw(frame);};
$('capture').onclick=()=>{stop();const c=seq.clips[selected];preferred.set(c.id,frame-c.start);image(storyboardPlan(data,lenses,preferred).find(i=>i.id===c.id));draw(frame);};
$('retry').onclick=refresh;
try{viewer=await createPreview($('preview'),Object.keys(ACTIONS),data.actors,{width:768,height:432,pixelRatio:1});select(0);await refresh();const d=viewer.diagnostics();$('diagnostics').textContent=d.bones.length+' 位角色 · '+d.clips.length+' 种骨骼动作 · '+d.triangles.toLocaleString()+' 三角面';}catch(e){$('error').textContent='真实 WebGL 渲染初始化失败：'+e.message;$('progress').textContent='渲染未通过';$('diagnostics').textContent='请检查浏览器硬件加速与 WebGL2 支持';}
window.addEventListener('pagehide',()=>{stop();viewer?.dispose();},{once:true});
