const localMedia=new Map();
function trimField(label,key,r,i){return '<label>'+label+'（秒）<input type="number" min="0" max="'+r.duration+'" step="0.01" value="'+r[key]+'" onchange="trimMedia('+i+',\''+key+'\',this)"></label>'}
// 校验剪切点是否处于素材有效时长内。
function trimMedia(i,key,input){const r=project().edit[i],v=+input.value;if(input.value&&v>=0&&v<=r.duration&&(key==='in'?v<r.out:v>r.in)){r[key]=v;save();refreshSequence()}else input.value=r[key]}
// 视频使用本机对象 URL，不上传。
async function addMedia(files){const p=project();p.edit??=[];try{for(const file of files){const url=URL.createObjectURL(file),video=document.createElement('video');const duration=await new Promise((ok,fail)=>{video.onloadedmetadata=()=>Number.isFinite(video.duration)?ok(video.duration):fail(Error('素材时长无效'));video.onerror=()=>fail(Error('无法读取视频'));video.src=url});
 let r=p.edit.find(x=>x.name===file.name&&x.size===file.size&&x.duration===duration);if(!r){if(p.edit.some(x=>x.name===file.name))throw Error('同名素材内容不同，请先重命名');r={id:crypto.randomUUID(),name:file.name,size:file.size,duration,in:0,out:duration,caption:''};p.edit.push(r)}if(localMedia.has(r.id))URL.revokeObjectURL(localMedia.get(r.id).url);localMedia.set(r.id,{file,url});selectedMedia=r.id;save()}render()}catch(e){alert(e.message)}}
let cutJob=null,cutResult=null,cutMessage='',cutProgress=0;
const nativeAvailable=()=>location.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(location.hostname);
// 统一同步导出状态，支持界面重新渲染。
function syncCutExport(){
 const status=$('#cutstatus'),progress=$('#cut-progress'),cancel=$('#cut-cancel'),link=$('#cut-download');
 if(status)status.textContent=cutMessage;
 if(progress){progress.hidden=!cutJob||cutJob.native;progress.value=cutProgress;}
 if(cancel)cancel.hidden=!cutJob||cutJob.native||cutJob.controller.signal.aborted;
 if(link){const ready=cutResult&&cutResult.project===project();link.hidden=!ready;if(ready){link.href=cutResult.url;link.download='n2s-edit.mp4';}else link.removeAttribute('href');}
 document.querySelectorAll('[data-cut-export]').forEach(b=>b.disabled=!!cutJob);
}
function cancelCutExport(){if(!cutJob||cutJob.native)return;cutJob.controller.abort();cutMessage='正在取消导出…';syncCutExport();}
function clearCutResult(){if(cutResult)URL.revokeObjectURL(cutResult.url);cutResult=null;}
function downloadCut(blob,kind){const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download='n2s-edit.'+kind;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
// 快照剪辑决策，再交给选定引擎。
async function deliverCut(kind){
 const p=project();if(cutJob)return;
 try{
  const rows=p.edit.map(r=>({...r})),clips=compileEdit(rows.map(r=>({...r,assetId:r.id})),rows),manifest=editManifest(p.title,clips);
  if(kind!=='mp4'&&kind!=='native'){downloadCut(new Blob([kind==='json'?JSON.stringify(manifest,null,2):subtitles(clips)]),kind);cutMessage='导出完成';syncCutExport();return;}
  const files=new Map(rows.map(r=>[r.id,localMedia.get(r.id)?.file]));
  if(rows.some(r=>!files.get(r.id)))throw Error('请重新导入所有原始视频');
  if(!rows.length)throw Error('请先导入视频');
  const native=kind==='native';if(native&&!nativeAvailable())throw Error('原生导出仅适用于本机工作室');
  if(rows.reduce((sum,r)=>sum+r.size,0)>96*1024*1024)throw Error('单次导出支持合计 96 MB 素材');
  clearCutResult();const controller=new AbortController();cutJob={controller,native};cutMessage=native?'FFmpeg 正在本机渲染…':'正在准备浏览器导出…';cutProgress=0;syncCutExport();
  let blob;
  if(native){
   const payload=await Promise.all(rows.map(r=>new Promise((ok,fail)=>{const reader=new FileReader();reader.onload=()=>ok({name:r.name,data:reader.result.split(',')[1]});reader.onerror=fail;reader.readAsDataURL(files.get(r.id));})));
   const res=await fetch('/render',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({manifest,files:payload})});if(!res.ok)throw Error(await res.text());blob=await res.blob();
  }else{
   const {exportMp4}=await import('./wasm-export.js');
   blob=await exportMp4(clips,files,{signal:controller.signal,onProgress:(value,message)=>{cutProgress=value;cutMessage=message;syncCutExport();}});
  }
  if(controller.signal.aborted)throw new DOMException('导出已取消','AbortError');
  cutResult={project:p,url:URL.createObjectURL(blob)};cutMessage='导出完成，点击下载 MP4';cutProgress=100;
 }catch(e){cutMessage=e.name==='AbortError'?'已取消导出':'导出失败：'+e.message;}
 finally{cutJob=null;syncCutExport();}
}
window.addEventListener('pagehide',()=>{if(cutJob&&!cutJob.native)cutJob.controller.abort();clearCutResult();});
function exportStatusMarkup(){
 const ready=cutResult&&cutResult.project===project();
 return '<div class="cut-export-state"><small role="status" id="cutstatus" aria-live="polite">'+esc(cutMessage)+'</small><progress id="cut-progress" max="100" value="'+cutProgress+'" '+(!cutJob||cutJob.native?'hidden':'')+' aria-label="视频导出进度"></progress><button id="cut-cancel" class="ghost" onclick="cancelCutExport()" '+(!cutJob||cutJob.native||cutJob.controller.signal.aborted?'hidden':'')+'>取消导出</button><a id="cut-download" class="secondary" '+(ready?'href="'+cutResult.url+'" download="n2s-edit.mp4"':'hidden')+'>下载 MP4</a></div>';
}
function exportButtons(){
 return '<button data-cut-export '+(cutJob?'disabled':'')+' onclick="deliverCut(\'json\')">下载剪辑清单</button><button data-cut-export '+(cutJob?'disabled':'')+' onclick="deliverCut(\'srt\')">下载字幕</button><button class="primary" data-cut-export '+(cutJob?'disabled':'')+' onclick="deliverCut(\'mp4\')">导出 MP4</button>'+(nativeAvailable()?'<button data-cut-export '+(cutJob?'disabled':'')+' onclick="deliverCut(\'native\')">原生 FFmpeg</button>':'');
}
let selectedMedia=null;
function selectMedia(i){selectedMedia=project().edit[i].id;render()}
// 按有效片段时长分配时间轴宽度。
function sequence(rows){
 const total=rows.reduce((a,r)=>a+r.out-r.in,0);
 return rows.map((r,i)=>'<button class="'+(r.id===selectedMedia?'active':'')+'" style="width:'+100*(r.out-r.in)/total+'%" title="'+esc(r.name)+'" onclick="selectMedia('+i+')">'+(i+1)+' · '+(r.out-r.in).toFixed(2)+'s</button>').join('')
}
function refreshSequence(){const el=$('.sequence');if(el)el.innerHTML=sequence(project().edit)}
function cut(){
 const rows=project().edit||[],i=rows.findIndex(r=>r.id===selectedMedia),r=rows[i],media=r&&localMedia.get(r.id);
 const source='<section class="panel bin"><h3>素材</h3><label class="import">导入视频<input aria-label="导入视频" type="file" accept="video/*" multiple onchange="addMedia(this.files)"></label>'+rows.map((m,j)=>btn(esc(m.name),'selectMedia('+j+')',m===r?'active':'')).join('')+'</section>';
 const monitor='<div class="cut-monitor">'+(media?'<video controls src="'+media.url+'" onloadedmetadata="this.currentTime=project().edit['+i+'].in"></video>':'<div class="monitor-empty">'+icon('cut')+'<h3>'+(r?'重新导入原始视频':rows.length?'选择片段预览':'导入你的第一段素材')+'</h3><label class="import secondary">选择视频<input aria-label="选择视频" type="file" accept="video/*" multiple onchange="addMedia(this.files)"></label></div>')+'</div>';
 const props=r?'<section class="panel"><h3>片段属性</h3>'+trimField('入点','in',r,i)+trimField('出点','out',r,i)+'<label>字幕<input value="'+esc(r.caption)+'" onchange="project().edit['+i+'].caption=this.value;save()"></label>'+btn('移除片段','project().edit.splice('+i+',1);selectedMedia=null;save();render()')+'</section>':'';
 return '<div class="cut-desk '+(r?'has-selection':'')+'"><div class="cut-primary">'+monitor+'<div class="panel sequence-panel"><div class="row"><h3>剪辑序列</h3>'+(rows.length?'<div class="choice">'+exportButtons()+'</div>':'')+'</div><div class="sequence">'+sequence(rows)+'</div>'+exportStatusMarkup()+'</div></div><div class="cut-secondary">'+source+props+'</div></div>'
}
