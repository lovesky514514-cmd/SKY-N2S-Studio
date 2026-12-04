import { example, blank, validate, schedule, csv } from './core.js';
import { checkContinuity, isProjectDocument } from './document.js';

const $ = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const KEY = 'sky-n2s-studio:v1';
const stages = [['home','创作首页'],['resources','资源管理'],['script','剧本编辑'],['boards','分镜设计'],['plan','拍摄计划'],['tasks','拍摄清单']];
const types = {actor:'演员',location:'场地',equipment:'设备',prop:'道具',crew:'工作人员'};
let project = null, stage = 'home', storageError = false;
try { const saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (isProjectDocument(saved)) project = saved; } catch { storageError = true; }
const today = () => new Date().toLocaleDateString('sv-SE');
const btn = (label, action, id='', cls='') => '<button type="button" class="'+cls+'" data-action="'+action+'" data-id="'+esc(id)+'">'+esc(label)+'</button>';
const field = (label,name,value,type='text',extra='') => '<label class="field">'+esc(label)+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></label>';
const area = (label,name,value) => '<label class="field">'+esc(label)+'<textarea name="'+name+'">'+esc(value)+'</textarea></label>';
const option = (value,label,selected) => '<option value="'+esc(value)+'"'+(selected?' selected':'')+'>'+esc(label)+'</option>';
const select = (label,name,options,value) => '<label class="field">'+esc(label)+'<select name="'+name+'">'+options.map(([v,l])=>option(v,l,v===value)).join('')+'</select></label>';
const check = (name,value,label,checked) => '<label class="choice"><input type="checkbox" name="'+name+'" value="'+esc(value)+'"'+(checked?' checked':'')+'>'+esc(label)+'</label>';
const form = (kind,id,body,actions='') => '<form class="panel" data-kind="'+kind+'" data-id="'+esc(id)+'">'+body+'<div class="actions"><button class="primary" type="submit">保存</button>'+actions+'</div></form>';
const time = n => String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const minutes = s => {const [h,m]=s.split(':').map(Number);return h*60+m;};
const res = id => project.resources.find(r=>r.id===id);
const char = id => project.characters.find(c=>c.id===id);
const shot = id => project.scenes.flatMap(s=>s.shots).find(x=>x.id===id);
const resourceOptions = type => [['','请选择'],...project.resources.filter(r=>r.type===type).map(r=>[r.id,r.name])];
const download = (name,content,mime) => {const url=URL.createObjectURL(new Blob([content],{type:mime}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),500);};
function notify(message){$('save-status').textContent=message;}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(project));storageError=false;notify('已保存到本机');}catch{storageError=true;notify('保存失败，请导出备份');}}
function changeStage(next){if(next!=='home'&&!project){stage='home';render();notify('请先创建或载入项目');return;}stage=next;render();$('main').focus();}
function apply(fn){fn();persist();render();}
function replaceProject(next){if(project&&!confirm('替换当前工作区？请先导出需要保留的项目。'))return;project=next;persist();changeStage('resources');}
function renderHome(){
 return '<section class="welcome"><div class="welcome-mark">N2S</div><h1>把你的故事拍成电影</h1><p>剧本、分镜、拍摄计划，从一个想法开始。</p><form class="prompt" data-kind="quick"><label class="sr-only" for="idea">影片主题</label><input id="idea" name="theme" required placeholder="你想拍一个怎样的故事？"><button class="primary" type="submit">开始创作 →</button></form><div class="welcome-actions">'+btn('体验示例','demo')+(project?btn('继续当前影片','resume'):'')+'</div></section>'+(project?'<section class="panel recent"><h2>当前影片</h2><h3>'+esc(project.title)+'</h3><p>'+esc(project.theme)+'</p>'+btn('打开工作台','resume')+'</section>':'');
}
function projectSettings(){return form('settings','', '<h2>影片设定</h2><div class="fields">'+field('片名','title',project.title,'text','required maxlength="100"')+field('主题','theme',project.theme)+field('预算（元）','budget',project.budget,'number','min="0" required step="0.01"')+field('成片时长（秒）','target',project.targetSeconds,'number','min="1" required')+area('拍摄日期（每行一个 YYYY-MM-DD）','days',project.days.join('\n'))+'</div><p class="muted">调整日期会按原日期迁移时间窗；已删除日期的时间窗会移除。</p>');}
function resourceForm(r={}){
 const id=r.id||'',windows=r.windows||[];
 return form('resource',id,'<h3>'+esc(r.name||'新增资源')+'</h3><div class="fields">'+field('名称','name',r.name||'','text','required maxlength="100"')+select('类型','type',Object.entries(types),r.type||'actor')+field('一次性成本（元，留空为未知）','cost',r.cost??'','number','min="0" step="0.01"')+select('使用权限','permission',[['pending','待确认'],['confirmed','已确认'],['denied','拒绝']],r.permission||'pending')+'</div><div class="availability"><h4>可用时间</h4>'+project.days.map((d,i)=>{const w=windows.find(w=>w.day===i);return '<div class="window">'+check('available',i,d,!!w)+'<input aria-label="'+esc(d)+'开始时间" type="time" name="start'+i+'" value="'+time(w?.start??780)+'"><span>至</span><input aria-label="'+esc(d)+'结束时间" type="time" name="end'+i+'" value="'+time(w?.end??1020)+'"></div>';}).join('')+'</div>',id?btn('移除资源','remove-resource',id):'');
}
function renderResources(){return '<h1>资源管理</h1>'+projectSettings()+'<div class="section-head"><h2>可用资源 · '+project.resources.length+'</h2></div><div class="resource-grid">'+project.resources.map(resourceForm).join('')+resourceForm()+'</div>';}
function characterForm(c={}){return form('character',c.id||'', '<h3>'+esc(c.name||'新增角色')+'</h3><div class="fields">'+field('角色名','name',c.name||'','text','required')+select('演员','actorId',resourceOptions('actor'),c.actorId||'')+'</div>',c.id?btn('移除角色','remove-character',c.id):'');}
function sceneForm(s={}){return form('scene',s.id||'', '<h3>'+esc(s.title||'新增场景')+'</h3><div class="fields">'+field('场景标题','title',s.title||'','text','required')+select('场地','locationId',resourceOptions('location'),s.locationId||'')+'</div><div class="choices"><b>出场角色</b>'+project.characters.map(c=>check('characterIds',c.id,c.name,(s.characterIds||[]).includes(c.id))).join('')+'</div>'+area('动作','action',s.action||'')+area('对白','dialogue',s.dialogue||'')+(s.id?'<p class="muted">'+s.shots.length+' 个镜头</p>':''),s.id?btn('移除场景','remove-scene',s.id):'');}
function renderScript(){return '<h1>剧本编辑</h1><div class="section-head"><h2>角色</h2></div><div class="resource-grid">'+project.characters.map(characterForm).join('')+characterForm()+'</div><div class="section-head"><h2>场景</h2></div>'+project.scenes.map(sceneForm).join('')+sceneForm();}
function frame(size){
 const scale={远景:.55,全景:.75,中景:1,近景:1.4,特写:2}[size]||1;
 return '<svg viewBox="0 0 240 135" role="img" aria-label="示意构图 '+esc(size)+'"><rect width="240" height="135" fill="#eaf2fb"/><path d="M0 91L75 60H165L240 91M0 135L75 60M240 135L165 60" fill="none" stroke="#a8bcd1"/><path d="M80 0V135M160 0V135M0 45H240M0 90H240" stroke="#5483b3" opacity=".35" stroke-dasharray="4 4"/><g transform="translate(120 98) scale('+scale+')"><circle cy="-41" r="13" fill="#5483b3"/><path d="M0 -27V5M-20 -16H20M0 5L-13 28M0 5L13 28" fill="none" stroke="#052659" stroke-width="6" stroke-linecap="round"/></g></svg>';
}
function shotForm(s,sh={}){
 const ids=sh.resourceIds||[];
 return '<article class="shot">'+frame(sh.size||'中景')+form('shot',sh.id||'', '<input type="hidden" name="sceneId" value="'+esc(s.id)+'"><h3>'+esc(sh.id?'镜头 '+(s.shots.indexOf(sh)+1):'新增镜头')+'</h3><div class="fields">'+select('景别','size',['远景','全景','中景','近景','特写'].map(x=>[x,x]),sh.size||'中景')+field('成片秒数','seconds',sh.seconds||10,'number','min="1" required')+field('拍摄分钟','minutes',sh.minutes||15,'number','min="1" max="1440" required')+'</div><div class="choices"><b>所需资源</b>'+project.resources.filter(r=>['equipment','prop','crew'].includes(r.type)).map(r=>check('resourceIds',r.id,r.name,ids.includes(r.id))).join('')+'</div>'+area('镜头描述','note',sh.note||'')+field('连续性进入状态（例如 信封:桌上）','continuityIn',sh.continuityIn||'')+field('连续性结束状态','continuityOut',sh.continuityOut||'')+'<div class="choices">'+check('jump','yes','有意跳切 / 时间变化',!!sh.jump)+'</div>',sh.id?btn('删除镜头','remove-shot',sh.id)+btn('上移','move-up',sh.id)+btn('下移','move-down',sh.id):'')+'</article>';
}
function renderBoards(){return '<h1>分镜设计</h1><p class="muted">当前为矢量构图示意，可调整景别、镜头资源、时长和顺序。</p>'+(project.scenes.length?project.scenes.map(s=>'<section><h2>'+esc(s.title)+'</h2><div class="shot-grid">'+s.shots.map(sh=>shotForm(s,sh)).join('')+shotForm(s)+'</div></section>').join(''):'<p class="empty">先创建一个场景。</p>');}
function renderPlan(tasks=false){
 const r=schedule(project);
 const state={feasible:'已找到可行排期',invalid:'资源或数据存在冲突',unresolved:'排期未解决（不代表无解）'}[r.status];
 return '<h1>'+(tasks?'拍摄清单':'拍摄计划')+'</h1><div class="panel"><h2>'+state+'</h2><p>'+r.blocks.length+' 个已安排镜头 · '+r.unscheduled.length+' 个待解决</p>'+(r.status==='feasible'?'<div class="actions">'+btn('下载 CSV','csv','', 'primary')+btn('打印 / 保存 PDF','print')+'</div>':'<p class="muted">当前计划不得作为已确认通告单导出。</p>')+r.unscheduled.map(u=>'<p class="error">'+esc(u.shotId+'：'+u.reason)+'</p>').join('')+'</div>'+project.days.map((d,i)=>{const rows=r.blocks.filter(b=>b.day===i);return '<section class="panel"><h2>'+esc(d)+'</h2>'+(rows.length?(tasks?rows.map(b=>'<label class="task"><input type="checkbox" data-complete="'+esc(b.shotId)+'"'+(project.completed.includes(b.shotId)?' checked':'')+'><span><b>'+time(b.start)+'–'+time(b.end)+' '+esc(project.scenes.find(s=>s.id===b.sceneId)?.title)+'</b><br>'+esc(shot(b.shotId)?.size)+' · '+esc(shot(b.shotId)?.note)+'<br><small>'+esc(res(b.locationId)?.name)+'</small></span></label>').join(''):'<div class="table-wrap"><table><thead><tr><th>时间</th><th>场景</th><th>镜头</th><th>地点</th><th>资源</th></tr></thead><tbody>'+rows.map(b=>'<tr><td>'+time(b.start)+'–'+time(b.end)+'</td><td>'+esc(project.scenes.find(s=>s.id===b.sceneId)?.title)+'</td><td>'+esc(shot(b.shotId)?.size)+' · '+esc(shot(b.shotId)?.note)+'</td><td>'+esc(res(b.locationId)?.name)+'</td><td>'+esc(b.resourceIds.map(id=>res(id)?.name).join('、'))+'</td></tr>').join('')+'</tbody></table></div>'):'<p class="empty">暂无安排</p>')+'</section>';}).join('');
}
function renderInspector(){
 if(!project){$('inspector').innerHTML='<h2>创作工作区</h2><p class="muted">创建影片或载入示例后开始。</p>';return;}
 const r=validate(project),continuity=checkContinuity(project),all=project.scenes.flatMap(s=>s.shots);
 $('inspector').innerHTML='<h2>实时检查</h2><div class="stat"><small>预算</small><b>'+(r.cost===null?'待确认':'¥ '+r.cost)+' / '+esc(project.budget)+'</b></div><div class="stat"><small>成片时长</small><b>'+r.seconds+' / '+esc(project.targetSeconds)+' 秒</b></div><div class="stat"><small>拍摄进度</small><b>'+all.filter(s=>project.completed.includes(s.id)).length+' / '+all.length+'</b></div><h3>资源约束</h3>'+(r.errors.length?r.errors.map(x=>'<div class="error">'+esc(x.message)+'</div>').join(''):'<p class="ok">资源引用与成本检查通过</p>')+r.warnings.map(x=>'<div class="warn">'+esc(x.message)+'</div>').join('')+'<h3>连续性</h3>'+(continuity.length?continuity.map(x=>'<div class="warn">'+esc(x.message)+'</div>').join(''):'<p class="muted">未发现已标注状态冲突</p>')+(storageError?'<p class="error">本地存储不可用，请导出 JSON。</p>':'');
}
function render(){document.body.classList.toggle('home',stage==='home');$('project-name').textContent=project?.title||'尚无影片';$('nav').innerHTML=stages.map(([id,label])=>'<button data-stage="'+id+'" class="'+(id===stage?'active':'')+'" '+(id===stage?'aria-current="page"':'')+'>'+label+'</button>').join('');$('main').innerHTML=stage==='home'?renderHome():stage==='resources'?renderResources():stage==='script'?renderScript():stage==='boards'?renderBoards():renderPlan(stage==='tasks');$('backup').disabled=!project;renderInspector();}
const fresh = (theme='') => blank('未命名影片',theme,200,180,[today()]);
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.stage){changeStage(b.dataset.stage);return;}
 const a=b.dataset.action,id=b.dataset.id;
 if(a==='demo'||b.id==='demo'){replaceProject(example());return;}
 if(b.id==='new'){replaceProject(fresh());return;}
 if(a==='resume'){changeStage('resources');return;}
 if(b.id==='backup'&&project){download('n2s-project.json',JSON.stringify(project,null,2),'application/json');return;}
 if(!project)return;
 if(a==='csv'){const r=schedule(project);if(r.status==='feasible')download('shooting-plan.csv','\ufeff'+csv(project,r),'text/csv;charset=utf-8');return;}
 if(a==='print'){if(schedule(project).status==='feasible')window.print();return;}
 if(a?.startsWith('remove-')&&!confirm('确定移除？关联资源缺失会在检查面板提示。'))return;
 if(a==='remove-resource')apply(()=>{project.resources=project.resources.filter(x=>x.id!==id);});
 if(a==='remove-character')apply(()=>{project.characters=project.characters.filter(x=>x.id!==id);});
 if(a==='remove-scene')apply(()=>{const removed=project.scenes.find(x=>x.id===id)?.shots.map(x=>x.id)||[];project.scenes=project.scenes.filter(x=>x.id!==id);project.completed=project.completed.filter(x=>!removed.includes(x));});
 if(a==='remove-shot')apply(()=>{for(const s of project.scenes)s.shots=s.shots.filter(x=>x.id!==id);project.completed=project.completed.filter(x=>x!==id);});
 if(a==='move-up'||a==='move-down')apply(()=>{for(const s of project.scenes){const i=s.shots.findIndex(x=>x.id===id);if(i<0)continue;const j=i+(a==='move-up'?-1:1);if(j>=0&&j<s.shots.length)[s.shots[i],s.shots[j]]=[s.shots[j],s.shots[i]];}});
});
document.addEventListener('submit',e=>{
 const f=e.target,k=f.dataset.kind;if(!k)return;e.preventDefault();
 const d=new FormData(f),g=n=>String(d.get(n)??'').trim(),id=f.dataset.id;
 if(k==='quick'){replaceProject(fresh(g('theme')));return;}
 if(!project)return;
 if(k==='settings'){
  const days=g('days').split(/\s+/).filter(Boolean);
  if(!days.length||days.length>31||new Set(days).size!==days.length||days.some(x=>!/^\d{4}-\d{2}-\d{2}$/.test(x)||Number.isNaN(Date.parse(x))||new Date(x).toISOString().slice(0,10)!==x)){alert('请输入有效、唯一的日期，最多31天。');return;}
  apply(()=>{for(const r of project.resources)r.windows=r.windows.map(w=>({...w,day:days.indexOf(project.days[w.day])})).filter(w=>w.day>=0);Object.assign(project,{title:g('title'),theme:g('theme'),budget:Number(g('budget')),targetSeconds:Number(g('target')),days});});return;
 }
 const replace=(arr,o)=>{const index=arr.findIndex(x=>x.id===id);if(index<0)arr.push(o);else arr[index]=o;};
 if(k==='resource'){
  const windows=d.getAll('available').map(Number).map(day=>({day,start:minutes(g('start'+day)),end:minutes(g('end'+day))}));
  if(windows.some(w=>!Number.isFinite(w.start)||!Number.isFinite(w.end)||w.start>=w.end)){alert('结束时间必须晚于开始时间。');return;}
  apply(()=>replace(project.resources,{id:id||uid(),name:g('name'),type:g('type'),cost:g('cost')===''?null:Number(g('cost')),permission:g('permission'),windows}));return;
 }
 if(k==='character')apply(()=>replace(project.characters,{id:id||uid(),name:g('name'),actorId:g('actorId')}));
 if(k==='scene')apply(()=>replace(project.scenes,{id:id||uid(),title:g('title'),locationId:g('locationId'),characterIds:d.getAll('characterIds'),action:g('action'),dialogue:g('dialogue'),shots:project.scenes.find(s=>s.id===id)?.shots||[]}));
 if(k==='shot')apply(()=>{const s=project.scenes.find(s=>s.id===g('sceneId'));if(s)replace(s.shots,{id:id||uid(),size:g('size'),seconds:Number(g('seconds')),minutes:Number(g('minutes')),resourceIds:d.getAll('resourceIds'),note:g('note'),continuityIn:g('continuityIn'),continuityOut:g('continuityOut'),jump:d.has('jump')});});
});
document.addEventListener('change',async e=>{
 if(e.target.dataset.complete&&project){const id=e.target.dataset.complete;apply(()=>{project.completed=project.completed.filter(x=>x!==id);if(e.target.checked)project.completed.push(id);});}
 if(e.target.id==='import'&&e.target.files[0]){try{const file=e.target.files[0];if(file.size>5_000_000)throw Error('文件超过5MB');const data=JSON.parse(await file.text());if(!isProjectDocument(data))throw Error('项目格式无效');replaceProject(data);}catch(err){alert('导入失败：'+err.message);}finally{e.target.value='';}}
});
render();
