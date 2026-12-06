// Actual WebGL preview; dynamic imports expose missing JS/GLB errors rather than leaving a blank canvas.
const $=id=>document.getElementById(id);
let playing=false,request=0,preview,clock,seq,spans,evalFrame,last=-1;
function fail(error){playing=false;cancelAnimationFrame(request);$('live-message').hidden=false;$('live-message').textContent='三维预演加载失败：'+String(error?.message??error)+'。请检查浏览器 WebGL2 或重新加载页面。';$('live-status').textContent='渲染未就绪';document.body.dataset.liveReady='error';$('live-play').disabled=true;$('live-seek').disabled=true;}
function draw(frame){if(frame.frame===last)return;last=frame.frame;preview.render(frame,spans,seq.fps);$('live-shot').textContent=seq.clips.find(s=>s.id===frame.shotId).title;$('live-seek').value=frame.frame;$('live-time').textContent='00:'+String(Math.floor(frame.frame/seq.fps)).padStart(2,'0');}
function stop(){playing=false;cancelAnimationFrame(request);if(clock)draw(clock.pause());$('live-play').textContent='▶';$('live-play').setAttribute('aria-label','播放预演');}
function tick(){if(!playing)return;try{const f=clock.tick();draw(f);if(!clock.playing){clock.seek(0);clock.play();}request=requestAnimationFrame(tick);}catch(e){fail(e);}}
function start(){if(!preview||playing)return;playing=true;clock.play();$('live-play').textContent='Ⅱ';$('live-play').setAttribute('aria-label','暂停预演');tick();}
async function init(){
 try{const [demo,timeline,renderer]=await Promise.all([import('./previs/demo.js'),import('./previs/timeline.js'),import('./previs/renderer.js')]);const d=demo.makeDemo();seq=d.sequence;spans=d.spans;evalFrame=timeline.evaluateFrame;clock=timeline.createClock(seq);const ids=[...new Set(Object.values(spans).flat().map(s=>s.clip))];preview=await renderer.createPreview($('live-canvas'),ids,demo.ACTORS);const diag=preview.diagnostics();draw(clock.seek(0));$('live-message').hidden=true;$('live-play').disabled=false;$('live-seek').disabled=false;$('live-status').textContent='实时 WebGL · '+diag.bones.length+' 个骨骼角色';document.body.dataset.liveReady='true';window.__n2sLanding={diagnostics:()=>preview.diagnostics(),seek:f=>{stop();draw(clock.seek(f));},frame:()=>clock.tick().frame,bones:()=>preview.boneSnapshot()};if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.hidden)start();
 }catch(e){fail(e);}
}
$('live-play').onclick=()=>playing?stop():start();
$('live-seek').oninput=e=>{stop();draw(clock.seek(Number(e.target.value)));};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stop();});
$('live-canvas').addEventListener('webglcontextlost',e=>{e.preventDefault();fail(Error('WebGL 上下文丢失'));});
init();
