import {compileEdit,subtitles,editManifest,locateClip} from './model.js';
const $=id=>document.getElementById(id),key='sky-n2s-studio:v1',v=$('video');
let project;try{project=JSON.parse(localStorage.getItem(key)||'null');}catch{}
const signature=JSON.stringify([project?.title??'独立粗剪',project?.scenes?.map(s=>s.id)??[]]);
const storage=key+':cut:'+signature;
let data={assets:[],segments:[]};try{const saved=JSON.parse(localStorage.getItem(storage)||'null');if(saved&&Array.isArray(saved.assets)&&Array.isArray(saved.segments)){compileEdit(saved.segments,saved.assets);data=saved;}}catch{}
const urls=new Map();let playing=false,active=null,run=0;
const uid=()=>crypto.randomUUID();
const status=s=>$('status').textContent=s;
const save=()=>{try{localStorage.setItem(storage,JSON.stringify(data));status('剪辑决定已保存在本机');}catch{status('保存失败，请导出剪辑工程');}};
const button=(text,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;return b;};
function download(name,text,mime){const u=URL.createObjectURL(new Blob([text],{type:mime})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function sha(bytes){return crypto.subtle.digest('SHA-256',bytes).then(x=>[...new Uint8Array(x)].map(b=>b.toString(16).padStart(2,'0')).join(''));}
async function fingerprint(file){const n=1024*1024,a=await file.slice(0,n).arrayBuffer(),b=await file.slice(Math.max(0,file.size-n)).arrayBuffer();const joined=new Uint8Array(a.byteLength+b.byteLength);joined.set(new Uint8Array(a));joined.set(new Uint8Array(b),a.byteLength);return 'sample-sha256:'+file.size+':'+await sha(joined);}
function metadata(url){return new Promise((resolve,reject)=>{const m=document.createElement('video');let timer=setTimeout(()=>done(Error('素材读取超时')),10000);const done=e=>{clearTimeout(timer);const d=m.duration;m.removeAttribute('src');m.load();e?reject(e):resolve(d);};m.onloadedmetadata=()=>done();m.onerror=()=>done(Error('浏览器无法解码此素材'));m.preload='metadata';m.src=url;});}
function halt(){playing=false;run++;v.pause();active=null;$('caption').textContent='';}
async function importFiles(files){halt();for(const file of files){const url=URL.createObjectURL(file);try{const checksum=await fingerprint(file),duration=await metadata(url);if(!Number.isFinite(duration)||duration<=0)throw Error('未知视频时长');let a=data.assets.find(a=>a.name===file.name&&a.checksum===checksum);if(!a){if(data.assets.length>=100)throw Error('素材上限100个');a={id:uid(),name:file.name,size:file.size,duration,checksum};data.assets.push(a);}if(urls.has(a.id))URL.revokeObjectURL(urls.get(a.id));urls.set(a.id,url);save();}catch(e){URL.revokeObjectURL(url);status(file.name+'：'+e.message);}}render();}
function commit(next){try{compileEdit(next,data.assets);halt();data.segments=next;save();render();}catch(e){status(e.message);}}
function add(a){commit([...data.segments,{id:uid(),assetId:a.id,in:0,out:a.duration,caption:''}]);}
function render(){const assets=$('assets'),rows=$('segments'),strip=$('strip');assets.replaceChildren();rows.replaceChildren();strip.replaceChildren();
 for(const a of data.assets){const d=document.createElement('div');d.className='media-row';const name=document.createElement('strong');name.textContent=a.name;const detail=document.createElement('p');detail.className='muted';detail.textContent=a.duration.toFixed(2)+' 秒 · '+(urls.has(a.id)?'已连接':'待重新连接');d.append(name,detail,button('加入时间线',()=>add(a)));assets.append(d);}
 const clips=compileEdit(data.segments,data.assets),total=clips.at(-1)?.end??0;if(!data.assets.length){const e=document.createElement('div');e.className='cut-empty';e.textContent='还没有素材。先点击上方「导入视频」。';assets.append(e);}if(!clips.length){const e=document.createElement('div');e.className='cut-empty';e.textContent='从素材列表添加第一个片段。';rows.append(e);}$('play-all').disabled=!clips.length||clips.some(c=>!urls.has(c.assetId));$('stop').disabled=!clips.length;for(const id of ['export-json','export-srt','export-vtt','export-csv'])$(id).disabled=!clips.length;$('video-empty').hidden=!!v.src;$('duration').textContent=total.toFixed(2)+' 秒';
 for(const [i,c] of clips.entries()){const b=button(String(i+1)+' '+c.name,()=>preview(c));b.style.width=((c.end-c.start)/Math.max(total,.01)*100)+'%';strip.append(b);
 const row=document.createElement('div');row.className='segment-row';const title=document.createElement('small');title.textContent=(i+1)+' · '+c.name;row.append(title);
 for(const [label,prop] of [['入点（秒）','in'],['出点（秒）','out'],['字幕','caption']]){const l=document.createElement('label'),input=document.createElement('input');l.textContent=label;input.type=prop==='caption'?'text':'number';input.step='.01';input.min='0';input.value=c[prop];input.setAttribute('aria-label',label+' '+(i+1));input.onchange=()=>commit(data.segments.map((s,j)=>i===j?{...s,[prop]:prop==='caption'?input.value:Number(input.value)}:s));l.append(input);row.append(l);}
 const actions=document.createElement('div');actions.className='actions';actions.append(button('上移',()=>{if(i===0)return;const n=[...data.segments];[n[i-1],n[i]]=[n[i],n[i-1]];commit(n);}),button('下移',()=>{if(i===data.segments.length-1)return;const n=[...data.segments];[n[i+1],n[i]]=[n[i],n[i+1]];commit(n);}),button('删除',()=>commit(data.segments.filter((_,j)=>j!==i))));actions.children[0].disabled=i===0;actions.children[1].disabled=i===data.segments.length-1;actions.children[2].classList.add('danger');row.append(actions);rows.append(row);}
}
async function load(c,token){const u=urls.get(c.assetId);if(!u)throw Error('请重新连接 '+c.name);if(v.src!==u){await new Promise((resolve,reject)=>{let timer=setTimeout(()=>finish(Error('视频加载超时')),8000);function finish(e){clearTimeout(timer);v.removeEventListener('loadedmetadata',ready);v.removeEventListener('error',bad);e?reject(e):resolve();}const ready=()=>finish(),bad=()=>finish(Error('视频加载失败'));v.addEventListener('loadedmetadata',ready,{once:true});v.addEventListener('error',bad,{once:true});v.src=u;});}if(token!==run)return false;v.currentTime=c.in;$('video-empty').hidden=true;active=c;$('caption').textContent=c.caption;return true;}
async function preview(c){halt();const token=run;try{if(await load(c,token))await v.play();}catch(e){status(e.message);}}
async function advance(c){const token=run;try{if(await load(c,token))await v.play();}catch(e){halt();status(e.message);}}
v.ontimeupdate=()=>{if(!active)return;$('position').textContent=(active.start+Math.max(0,v.currentTime-active.in)).toFixed(2)+' s';if(v.currentTime>=active.out-.04)next();};
v.onended=()=>next();
function next(){const old=active;if(!old)return;active=null;if(!playing){v.pause();return;}const clips=compileEdit(data.segments,data.assets),i=clips.findIndex(c=>c.id===old.id);if(i<0||!clips[i+1]){halt();return;}advance(clips[i+1]);}
$('play-all').onclick=()=>{halt();const clips=compileEdit(data.segments,data.assets);if(clips.length){playing=true;advance(clips[0]);}};
$('stop').onclick=halt;$('files').onchange=async e=>{const files=[...e.target.files];e.target.value='';await importFiles(files);};
$('export-json').onclick=()=>download('n2s-edit.json',JSON.stringify(editManifest(project?.title??'独立粗剪',compileEdit(data.segments,data.assets)),null,2),'application/json');
$('export-srt').onclick=()=>download('n2s.srt',subtitles(compileEdit(data.segments,data.assets)),'text/plain');
$('export-vtt').onclick=()=>download('n2s.vtt',subtitles(compileEdit(data.segments,data.assets),true),'text/vtt');
$('export-csv').onclick=()=>{const quote=x=>'"'+String(x).replace(/^[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"';download('n2s-edit.csv','素材,入点,出点,时间线起点,时间线终点,字幕\n'+compileEdit(data.segments,data.assets).map(c=>[c.name,c.in,c.out,c.start,c.end,c.caption].map(quote).join(',')).join('\n'),'text/csv');};
$('project-title').textContent=project?.title??'独立剪辑';render();
