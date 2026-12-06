const localMedia=new Map();
function trimField(label,key,r,i){return '<label>'+label+'（秒）<input type="number" min="0" max="'+r.duration+'" step="0.01" value="'+r[key]+'" onchange="trimMedia('+i+',\''+key+'\',this)"></label>'}
function trimMedia(i,key,input){const r=project().edit[i],v=+input.value;if(input.value&&v>=0&&v<=r.duration&&(key==='in'?v<r.out:v>r.in)){r[key]=v;save();refreshSequence()}else input.value=r[key]}
async function addMedia(files){const p=project();p.edit??=[];try{for(const file of files){const url=URL.createObjectURL(file),video=document.createElement('video');const duration=await new Promise((ok,fail)=>{video.onloadedmetadata=()=>Number.isFinite(video.duration)?ok(video.duration):fail(Error('素材时长无效'));video.onerror=()=>fail(Error('无法读取视频'));video.src=url});
 let r=p.edit.find(x=>x.name===file.name&&x.size===file.size&&x.duration===duration);if(!r){if(p.edit.some(x=>x.name===file.name))throw Error('同名素材内容不同，请先重命名');r={id:crypto.randomUUID(),name:file.name,size:file.size,duration,in:0,out:duration,caption:''};p.edit.push(r)}if(localMedia.has(r.id))URL.revokeObjectURL(localMedia.get(r.id).url);localMedia.set(r.id,{file,url});selectedMedia=r.id;save()}render()}catch(e){alert(e.message)}}
async function deliverCut(kind){const p=project();try{const clips=compileEdit(p.edit.map(r=>({...r,assetId:r.id})),p.edit),manifest=editManifest(p.title,clips);let blob;if(kind==='mp4'){if(location.protocol==='https:')throw Error('在线版支持剪辑清单与字幕导出；MP4 请使用本地工作室。');if(p.edit.some(r=>!localMedia.has(r.id)))throw Error('请重新选择本项目的原始视频');if(p.edit.reduce((sum,r)=>sum+r.size,0)>96*1024*1024)throw Error('单次本机导出支持合计 96 MB 素材');$('#cutstatus').textContent='FFmpeg 正在本机渲染…';
 const files=await Promise.all(p.edit.map(r=>new Promise((ok,fail)=>{const reader=new FileReader();reader.onload=()=>ok({name:r.name,data:reader.result.split(',')[1]});reader.onerror=fail;reader.readAsDataURL(localMedia.get(r.id).file)})));
 const res=await fetch('/render',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({manifest,files})});if(!res.ok)throw Error(await res.text());blob=await res.blob()}else blob=new Blob([kind==='json'?JSON.stringify(manifest,null,2):subtitles(clips)]);
 const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download='n2s-edit.'+kind;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);if($('#cutstatus'))$('#cutstatus').textContent='导出完成'}catch(e){if($('#cutstatus'))$('#cutstatus').textContent=e.message}}
let selectedMedia=null;
function selectMedia(i){selectedMedia=project().edit[i].id;render()}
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
 return '<div class="cut-desk '+(r?'has-selection':'')+'">'+source+monitor+props+'</div><div class="panel sequence-panel"><div class="row"><h3>剪辑序列</h3>'+(rows.length?'<div class="choice">'+btn('下载剪辑清单',"deliverCut(\'json\')")+btn('下载字幕',"deliverCut(\'srt\')")+btn('导出 MP4',"deliverCut(\'mp4\')",'primary')+'</div>':'')+'</div><div class="sequence">'+sequence(rows)+'</div><small role="status" id="cutstatus"></small></div>'
}
