let live=null,frame=0,actorIndex=0,version=0,clockId=0;
// 停止播放并释放 WebGL 资源。
function disposeStage(){version++;cancelAnimationFrame(clockId);clockId=0;if(live){live.observer.disconnect();live.viewer.dispose();live.canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext();live=null}}
function preview(){return '<div class="monitor-layout"><div class="monitor"><div class="stage"><canvas id="canvas"></canvas></div><div id="loading" role="status">加载骨骼与动作…</div></div><details id="properties" open><summary>片段属性</summary><div id="actor-tools"></div></details></div><div id="transport"></div>'}
// 版本号用于丢弃已离开页面的异步加载结果。
async function mountStage(){const token=version,p=project(),canvas=$('#canvas');try{
 const data=compileProject(documentFor(p)),lenses=new Map();restoreEdits(data,p.previs,lenses);
 const host=canvas.parentElement,viewer=await createPreview(canvas,Object.keys(ACTIONS),data.actors,{width:host.clientWidth,height:host.clientHeight});
 if(token!==version){viewer.dispose();return}
 frame=0;actorIndex=0;const observer=new ResizeObserver(()=>{if(token===version&&host.isConnected&&host.clientWidth>0&&host.clientHeight>0)viewer.resize(host.clientWidth,host.clientHeight)});live={viewer,data,lenses,observer,canvas};observer.observe(host);
 $('#loading').textContent=data.actors.length+' 位角色 · 15 种骨骼动作 · '+data.sequence.fps+' fps';
 const seq=data.sequence;
 $('#actor-tools').innerHTML='<h3 id="actor-name"></h3><label>当前动作<select id="motion" onchange="changeMotion(this.value)">'+Object.entries(ACTIONS).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label>'+btn('在播放头拆分','splitLive()')+'<hr><label>镜头焦距（mm）<input id="lens" type="number" min="22" max="85" onchange="changeLens(+this.value)"></label>'+btn('设为分镜画面','captureFrame(this)');
 $('#transport').innerHTML='<div class="row"><h3>动作时间轴</h3><div class="choice">'+btn(icon('play')+' 播放','playLive(this)','primary player')+'<output id="clock"></output></div></div><div class="timeline"><div class="track ruler"><small>时间（秒）</small><div class="scale">'+Array.from({length:5},(_,i)=>'<span>'+Number((seq.totalFrames/seq.fps*i/4).toFixed(1))+'</span>').join('')+'<input id="playhead" aria-label="播放头" type="range" min="0" max="'+(seq.totalFrames-1)+'" value="0" oninput="scrub(+this.value)"></div></div><div id="tracks"></div><div class="cursor-bed"><i id="cursor"></i></div></div>';tracks();seekFrame(0)
 }catch(e){if(token===version)$('#loading').textContent='预演加载失败：'+e.message}}
function scrub(n){if(clockId)playLive($('.player'));seekFrame(n)}
function selectSpan(event,i,start,end){
 actorIndex=i;const box=event.currentTarget.getBoundingClientRect();
 const offset=event.detail?Math.floor((event.clientX-box.left)/box.width*(end-start)):0;
 scrub(Math.min(end-1,start+Math.max(0,offset)));$('#properties').open=true
}
function tracks(){const {data}=live;
 $('#tracks').innerHTML=data.actors.map((a,i)=>'<div class="track"><span>'+esc(a.name)+'</span><div class="segments">'+data.spans[a.id].map(s=>'<button title="'+ACTIONS[s.clip]+' · '+s.start+'–'+s.end+' 帧" style="width:'+100*(s.end-s.start)/data.sequence.totalFrames+'%" onclick="selectSpan(event,'+i+','+s.start+','+s.end+')">'+(s.visible===false?'场外':ACTIONS[s.clip])+'</button>').join('')+'</div></div>').join('')
}
// 采样时间轴并更新姿态与摄影机。
function seekFrame(n){if(!live)return;const {data,viewer,lenses}=live;frame=n;const f=evaluateFrame(data.sequence,n),clip=data.sequence.clips.find(s=>s.id===f.shotId);viewer.render(f,data.spans,data.sequence.fps,lenses.get(clip.id),clip.environment);$('#playhead').value=n;$('#clock').textContent=(n/data.sequence.fps).toFixed(2)+' / '+(data.sequence.totalFrames/data.sequence.fps)+' 秒';
 const span=data.spans[data.actors[actorIndex].id].find(s=>s.start<=n&&s.end>n);$('#cursor').style.left=(100*n/data.sequence.totalFrames)+'%';$('#actor-name').textContent=data.actors[actorIndex].name;$('#motion').value=span.clip;$('#motion').disabled=span.locked||span.visible===false;$('#lens').value=Math.round(lenses.get(clip.id)??f.objects[f.cameraId].focalLength);$('#lens').disabled=clip.locked;
 document.querySelectorAll('.segments').forEach((row,i)=>[...row.children].forEach((b,j)=>b.classList.toggle('active',i===actorIndex&&data.spans[data.actors[i].id][j]===span)))}
// 保存动作与焦距修改，供分镜渲染恢复。
function storeEdits(){project().previs=exportEdits(live.data,live.lenses);save();tracks();seekFrame(frame)}
function changeMotion(v){replaceAction(live.data,live.data.actors[actorIndex].id,frame,v);storeEdits()}
function splitLive(){try{splitAction(live.data.spans[live.data.actors[actorIndex].id],frame);storeEdits()}catch(e){alert(e.message)}}
function changeLens(v){if(v>=22&&v<=85)live.lenses.set(evaluateFrame(live.data.sequence,frame).shotId,v);storeEdits()}
function playLive(b){if(clockId){cancelAnimationFrame(clockId);clockId=0;b.innerHTML=icon('play')+' 播放';return}const seq=live.data.sequence,start=frame===seq.totalFrames-1?0:frame,t=performance.now();b.innerHTML=icon('pause')+' 暂停';function tick(){seekFrame(Math.min(seq.totalFrames-1,start+Math.floor((performance.now()-t)*seq.fps/1000)));if(frame<seq.totalFrames-1)clockId=requestAnimationFrame(tick);else{clockId=0;b.innerHTML=icon('play')+' 播放'}}tick()}

// 保存镜头局部帧号而非全局帧号。
function captureFrame(button){
 const id=evaluateFrame(live.data.sequence,frame).shotId,shot=project().shots.find(s=>s.source===id);
 if(!shot)return;
 shot.stillFrame=evaluateFrame(live.data.sequence,frame).localFrame;
 delete shot.still;
 save();button.textContent='已设为分镜画面';
}
