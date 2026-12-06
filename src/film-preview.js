import {compileProject,PROJECT_KEY,restoreEdits} from './previs/project-adapter.js';
import {createPreview} from './previs/renderer.js';
import {createClock,evaluateFrame,sampleTrack} from './previs/timeline.js';
import {spanAt,ACTIONS} from './previs/demo.js';
import {pathDistance} from './previs/locomotion.js';
import {cameraFrame,restoreCamera} from './previs/camera-edit.js';
import {SCENES} from './previs/environments.js';
const $=id=>document.getElementById(id);
let data,clock,preview,raf=0,active='',disposed=false;
const lens=new Map(),camera=new Map();
const tc=sec=>String(Math.floor(sec/60)).padStart(2,'0')+':'+String(Math.floor(sec%60)).padStart(2,'0');
function paint(f,ui=true){
 const {sequence,spans,actors}=data,shot=sequence.clips.find(c=>c.id===f.shotId);
 const rendered=cameraFrame(f,shot,camera);
 rendered.motionDistance=Object.fromEntries(actors.map(a=>{const s=spanAt(spans[a.id],f.frame,sequence.fps).current,t=shot.tracks.find(t=>t.objectId===a.id&&t.property==='position');return [a.id,pathDistance(t,Math.max(0,s.start-shot.start),f.localFrame,sampleTrack)];}));
 preview.render(rendered,spans,sequence.fps,lens.get(shot.id)??null,shot.environment||'classroom');
 if(!ui)return;
 $('seek').value=f.frame;$('time').textContent=tc(f.frame/sequence.fps)+' / '+tc(sequence.totalFrames/sequence.fps);
 $('title').textContent=shot.title;$('scene').textContent=SCENES[shot.environment]||'场景模板';
 $('motion').textContent=actors.filter(a=>spanAt(spans[a.id],f.frame,sequence.fps).current.visible!==false).map(a=>a.name+' · '+ACTIONS[spanAt(spans[a.id],f.frame,sequence.fps).current.clip]).join(' / ');
 if(active!==shot.id){active=shot.id;for(const b of $('shots').children)b.setAttribute('aria-pressed',String(b.dataset.shot===active));}
}
function pause(){cancelAnimationFrame(raf);if(clock&&preview)paint(clock.pause());$('play').textContent='▶';$('play').setAttribute('aria-label','播放');}
function seek(n){pause();paint(clock.seek(n));}
function tick(){if(disposed||!clock.playing)return;paint(clock.tick());if(clock.playing)raf=requestAnimationFrame(tick);else pause();}
function fail(e){$('loading').hidden=false;$('loading').textContent='三维预演不可用：'+e.message;document.body.dataset.ready='error';for(const id of ['play','prev','next','seek'])$(id).disabled=true;}
async function init(){
 try{
  data=compileProject(JSON.parse(localStorage.getItem(PROJECT_KEY)||'null'));
  try{const projectId=new URLSearchParams(location.search).get('workspace')==='boords'?localStorage.getItem('sky-n2s-studio:active-project:v1'):null;const saved=JSON.parse(localStorage.getItem(PROJECT_KEY+':previs:'+(projectId?'boords:'+projectId:'project'))||'null');if(restoreEdits(data,saved,lens))restoreCamera(saved.camera??[],data.sequence,camera);}catch{}
  clock=createClock(data.sequence);
  const ids=[...new Set(Object.values(data.spans).flat().map(s=>s.clip))];
  preview=await createPreview($('view'),ids,data.actors);
  if(disposed){preview.dispose();return;}
  for(const [i,c] of data.sequence.clips.entries()){
   paint(evaluateFrame(data.sequence,c.start+Math.floor(c.frames/2)),false);
   const b=document.createElement('button'),img=document.createElement('img'),caption=document.createElement('span');
   b.dataset.shot=c.id;b.title=c.title;img.src=preview.capture();img.alt=c.title;caption.textContent=String(i+1).padStart(2,'0')+' · '+c.size;b.append(img,caption);b.onclick=()=>seek(c.start);$('shots').append(b);
  }
  $('seek').max=data.sequence.totalFrames-1;for(const id of ['play','prev','next','seek'])$(id).disabled=false;
  $('loading').hidden=true;paint(clock.seek(0));document.body.dataset.ready='true';
  window.__filmPreview={diagnostics:()=>preview.diagnostics(),bones:()=>preview.boneSnapshot(),seek,state:()=>clock.tick(),actors:()=>data.actors.map(a=>a.name)};
 }catch(e){fail(e);}
}
$('play').onclick=()=>{if(clock.playing){pause();return;}if(clock.tick().frame>=data.sequence.totalFrames-1)clock.seek(0);clock.play();$('play').textContent='Ⅱ';$('play').setAttribute('aria-label','暂停');tick();};
$('seek').oninput=e=>seek(Number(e.target.value));
for(const [id,delta] of [['prev',-1],['next',1]])$(id).onclick=()=>{const clips=data.sequence.clips,i=clips.findIndex(c=>c.id===active);seek(clips[Math.max(0,Math.min(clips.length-1,i+delta))].start);};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&preview)pause();});
window.addEventListener('pagehide',()=>{disposed=true;cancelAnimationFrame(raf);preview?.dispose();});
init();
