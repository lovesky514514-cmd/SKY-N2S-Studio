import {makeDemo,ACTORS,ACTIONS,spanAt} from './demo.js';
import {createClock,evaluateFrame} from './timeline.js';
import {createPreview} from './renderer.js';
import {compileProject,PROJECT_KEY,replaceAction,exportEdits,restoreEdits} from './project-adapter.js';
const $=id=>document.getElementById(id);
const projectMode=new URLSearchParams(location.search).get('project')==='1';
let data;let startupError='';try{data=projectMode?compileProject(JSON.parse(localStorage.getItem(PROJECT_KEY)||'null')):{...makeDemo(),actors:ACTORS,title:'最后一封信 · 教室片段',sourceSignature:'demo-v1',warnings:[]};}catch(e){startupError=e.message;data={...makeDemo(),actors:ACTORS,sourceSignature:'demo-v1',warnings:[]};}
const overrides=new Map(),editKey=PROJECT_KEY+':previs:'+(projectMode?'project':'demo');
try{restoreEdits(data,JSON.parse(localStorage.getItem(editKey)||'null'),overrides);}catch{}
const {sequence,spans,actors}=data,clock=createClock(sequence);
function saveEdits(){try{localStorage.setItem(editKey,JSON.stringify(exportEdits(data,overrides)));$('edit-status').textContent='已保存预演编辑';}catch{$('edit-status').textContent='保存失败';}}
let preview=null,raf=0,lastShot='';
const tc=f=>[Math.floor(f/(sequence.fps*60)),Math.floor(f/sequence.fps)%60,f%sequence.fps].map(x=>String(x).padStart(2,'0')).join(':');
const pct=n=>n/sequence.totalFrames*100;
function paint(f){preview.render(f,spans,sequence.fps,overrides.get(f.shotId)??null);$('seek').value=f.frame;$('time').textContent=tc(f.frame);for(const h of document.querySelectorAll('.playhead'))h.style.left=pct(f.frame)+'%';
 if(f.shotId!==lastShot){lastShot=f.shotId;const s=sequence.clips.find(c=>c.id===lastShot);$('shot-title').textContent=s.title+' · '+s.size;$('current-name').textContent=s.title;for(const e of document.querySelectorAll('[data-shot]'))e.classList.toggle(e.classList.contains('shot-card')?'active':'selected',e.dataset.shot===lastShot);}
 const protectedShot=sequence.clips.find(c=>c.id===f.shotId).locked;$('lens').disabled=!!protectedShot;$('reset-lens').disabled=!!protectedShot;
 const lens=overrides.get(f.shotId)??f.objects[f.cameraId].focalLength;$('lens').value=lens;$('lens-label').textContent=lens+' mm';
 for(const a of actors){const s=spanAt(spans[a.id],f.frame,sequence.fps).current;const el=document.getElementById('motion-'+a.id);el.value=s.clip;el.disabled=!!s.locked||s.visible===false;}
 $('play').textContent=clock.playing?'Ⅱ':'▶';$('play').setAttribute('aria-label',clock.playing?'暂停':'播放');}
function seek(f){if(!preview)return;cancelAnimationFrame(raf);clock.pause();paint(clock.seek(Number(f)));}
function loop(){if(!clock.playing)return;paint(clock.tick());if(clock.playing)raf=requestAnimationFrame(loop);}
function play(){if(!preview)return;if(clock.playing){cancelAnimationFrame(raf);paint(clock.pause());return;}if(clock.tick().frame>=sequence.totalFrames-1)clock.seek(0);clock.play();loop();}
function jump(d){const f=clock.tick(),i=sequence.clips.findIndex(c=>c.id===f.shotId);seek(sequence.clips[Math.max(0,Math.min(sequence.clips.length-1,i+d))].start);}
function refreshMotionRows(){const tracks=$('tracks');while(tracks.children.length>2)tracks.lastChild.remove();for(const a of actors)tracks.append(row(a.name,spans[a.id],'motion'));}
function row(name,segments,kind){const r=document.createElement('div');r.className='track-row';const n=document.createElement('span');n.className='track-name';n.textContent=name;r.append(n);const lane=document.createElement('div');lane.className='lane';for(const s of segments){const b=document.createElement('button');b.className='clip '+kind;b.style.width=pct(s.end-s.start)+'%';b.textContent=s.title??ACTIONS[s.clip];b.title=b.textContent;if(s.id)b.dataset.shot=s.id;b.onclick=()=>seek(s.start);lane.append(b);}const h=document.createElement('div');h.className='playhead';lane.append(h);r.append(lane);return r;}
async function init(){
 if(startupError){$('loading').textContent=startupError;document.body.dataset.ready='error';return;}
 $('project-title').textContent=data.title;$('timeline-meta').textContent=sequence.fps+' FPS · '+(sequence.totalFrames/sequence.fps).toFixed(1)+' 秒';$('warnings').textContent=data.warnings.length?data.warnings.join('\n'):'未发现待确认动作。';
 const ruler=document.createElement('div');ruler.className='track-row';ruler.innerHTML='<span class="track-name">时间</span><div class="lane ruler"></div>';for(let t=0;t<=sequence.totalFrames/sequence.fps;t+=Math.max(1,Math.ceil(sequence.totalFrames/sequence.fps/7))){const s=document.createElement('span');s.textContent=t+'s';ruler.lastChild.append(s);}
 $('tracks').replaceChildren(ruler,row('摄影机',sequence.clips,'camera'),...actors.map(a=>row(a.name,spans[a.id],'motion')));$('seek').max=sequence.totalFrames-1;$('duration').textContent='/ '+tc(sequence.totalFrames);
 for(const a of actors){const d=document.createElement('div');d.className='actor';d.append(a.name);const s=document.createElement('select');s.id='motion-'+a.id;s.setAttribute('aria-label',a.name+'动作');for(const [id,label] of Object.entries(ACTIONS)){const op=document.createElement('option');op.value=id;op.textContent=label;s.append(op);}s.disabled=true;s.onchange=()=>{try{const f=clock.pause();cancelAnimationFrame(raf);replaceAction(data,a.id,f.frame,s.value);saveEdits();refreshMotionRows();paint(f);}catch(e){alert(e.message);}};d.append(s);$('actor-status').append(d);}
 try{const ids=Object.keys(ACTIONS);preview=await createPreview($('view'),ids,actors);
 for(const [i,c] of sequence.clips.entries()){preview.render(evaluateFrame(sequence,c.start+Math.floor(c.frames/2)),spans,sequence.fps);const b=document.createElement('button');b.className='shot-card';b.dataset.shot=c.id;const img=document.createElement('img');img.src=preview.capture();img.alt=c.title;const title=document.createElement('strong');title.textContent=String(i+1).padStart(2,'0')+' / '+c.title;const info=document.createElement('small');info.textContent=c.size+' · '+c.frames/sequence.fps+' 秒';b.append(img,title,info);b.onclick=()=>seek(c.start);$('shots').append(b);}
 $('loading').hidden=true;$('play').disabled=false;$('seek').disabled=false;$('lens').disabled=false;const diag=preview.diagnostics();$('rig-status').textContent=diag.bones.join(' + ')+' 骨骼 / '+diag.clips.length+' 动作';paint(clock.seek(0));window.__n2sPrevis={seek,diagnostics:()=>preview.diagnostics(),boneSnapshot:()=>preview.boneSnapshot(),state:()=>clock.tick()};document.body.dataset.ready='true';
 }catch(e){$('loading').textContent='三维加载失败：'+e.message;document.body.dataset.ready='error';console.error(e);}}
$('play').onclick=play;$('seek').oninput=e=>seek(e.target.value);$('previous').onclick=()=>jump(-1);$('next').onclick=()=>jump(1);
$('lens').oninput=e=>{if(preview){const f=clock.tick();if(sequence.clips.find(c=>c.id===f.shotId).locked)return;overrides.set(f.shotId,Number(e.target.value));saveEdits();paint(f);}};$('reset-lens').onclick=()=>{if(preview){const f=clock.tick();if(sequence.clips.find(c=>c.id===f.shotId).locked)return;overrides.delete(f.shotId);saveEdits();paint(f);}};
function view(v){if(preview){preview.setFree(v);$('camera-view').classList.toggle('active',!v);$('free-view').classList.toggle('active',v);}}$('camera-view').onclick=()=>view(false);$('free-view').onclick=()=>view(true);$('guides').onclick=()=>$('guide').classList.toggle('hidden');document.addEventListener('keydown',e=>{if(e.code==='Space'&&!['INPUT','BUTTON','TEXTAREA','SELECT'].includes(e.target.tagName)){e.preventDefault();play();}});init();
