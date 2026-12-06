import {loadLibrary,saveLibrary,putProject,selectProject} from './project-library.js';
import { openFilmQuestionnaire } from './film-questionnaire.js?v=route-guide4';
import { renderFilmOverview } from './overview.js?v=workbench8';
import { example, blank, validate, schedule, csv } from './core.js';
import { checkContinuity, isProjectDocument } from './document.js';
import { generateCandidates, auditStory, suggestRepairs } from './story.js';
import { createHistory } from './history.js';
import { importFountain } from './fountain-import.js';
import { defaultBlocking, validBlocking, mountBlocking } from './board-editor.js';

const $ = id => document.getElementById(id);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const KEY = 'sky-n2s-studio:v1';
const stages = [['home','概览'],['resources','影片与资源'],['create','故事创作'],['script','剧本'],['boards','分镜与预演'],['plan','拍摄计划'],['tasks','拍摄清单'],['assets','素材'],['cut','影片剪辑']];
const navIcons={home:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',resources:'<path d="M4 7h16v13H4zM8 7V4h8v3M4 12h16"/>',create:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',script:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/>',boards:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>',plan:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M7 14h3m4 0h3M7 17h3"/>',tasks:'<path d="m4 6 2 2 4-4M4 12l2 2 4-4M4 18l2 2 4-4M13 6h7m-7 6h7m-7 6h7"/>',assets:'<path d="M3 6h7l2 3h9v11H3z"/><path d="m9 16 2-2 3 3 2-2 3 3"/>'};
navIcons.cut='<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 10h4m10 0h4M3 15h4m10 0h4"/>';
const navIcon=id=>'<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+navIcons[id]+'</svg>';
const types = {actor:'演员',location:'场地',equipment:'设备',prop:'道具',crew:'工作人员'};
let project = null, stage = 'home', storageError = false;
let overviewShot='';
let editing=false,selectedBoard='',boardMode='preview',editorSelection={kind:'settings',id:'',sceneId:''};
const history=createHistory(20);let candidates=[],repairs=[],generationMessage='',fountainDraft=[],dirty=false;
let creativeHistory=[];try{const v=JSON.parse(localStorage.getItem(KEY+':creative')||'[]');if(Array.isArray(v))creativeHistory=v.filter(x=>x&&typeof x.signature==='string'&&typeof x.structure==='string').slice(-200);}catch{}
function saveCreative(){try{localStorage.setItem(KEY+':creative',JSON.stringify(creativeHistory.slice(-200)));}catch{notify('创作历史未能持久保存');}}
function invalidate(){candidates=[];repairs=[];fountainDraft=[];generationMessage='';}
function confirmDirty(){return !dirty||confirm('当前页面有未保存的编辑，确定放弃？');}
const clone=x=>JSON.parse(JSON.stringify(x));
try { const saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (isProjectDocument(saved)) project = saved; } catch { storageError = true; }
let library=loadLibrary(localStorage,project);
const today = () => new Date().toLocaleDateString('sv-SE');
const btn = (label, action, id='', cls='', disabled=false) => '<button type="button" class="'+cls+'" data-action="'+action+'" data-id="'+esc(id)+'"'+(disabled?' disabled':'')+'>'+esc(label)+'</button>';
const field = (label,name,value,type='text',extra='') => '<label class="field">'+esc(label)+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></label>';
const area = (label,name,value) => '<label class="field">'+esc(label)+'<textarea name="'+name+'">'+esc(value)+'</textarea></label>';
const option = (value,label,selected) => '<option value="'+esc(value)+'"'+(selected?' selected':'')+'>'+esc(label)+'</option>';
const select = (label,name,options,value) => '<label class="field">'+esc(label)+'<select name="'+name+'">'+options.map(([v,l])=>option(v,l,v===value)).join('')+'</select></label>';
const check = (name,value,label,checked) => '<label class="choice"><input type="checkbox" name="'+name+'" value="'+esc(value)+'"'+(checked?' checked':'')+'>'+esc(label)+'</label>';
const form = (kind,id,body,actions='') => '<form class="panel edit-form" data-kind="'+kind+'" data-id="'+esc(id)+'">'+body+'<div class="actions form-actions"><button class="primary" type="submit">'+({settings:'保存影片设定',resource:id?'保存资源':'添加资源',character:id?'保存角色':'添加角色',scene:id?'保存场景':'添加场景',shot:id?'保存镜头':'添加镜头',asset:'登记素材'}[kind]||'保存')+'</button>'+btn('取消修改','cancel-edit','','quiet')+actions+'</div></form>';
const time = n => String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const minutes = s => {const [h,m]=s.split(':').map(Number);return h*60+m;};
const res = id => project.resources.find(r=>r.id===id);
const char = id => project.characters.find(c=>c.id===id);
const shot = id => project.scenes.flatMap(s=>s.shots).find(x=>x.id===id);
const resourceOptions = type => [['','请选择'],...project.resources.filter(r=>r.type===type).map(r=>[r.id,r.name])];
const download = (name,content,mime) => {const url=URL.createObjectURL(new Blob([content],{type:mime}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),500);};
function notify(message){$('save-status').textContent=message;}
function persist(){try{if(project){const id=library.active||uid(),kind=library.entries.find(x=>x.id===id)?.kind||'personal';library=putProject(library,id,project,kind);saveLibrary(localStorage,library);}localStorage.setItem(KEY,JSON.stringify(project));storageError=false;notify('已保存到本机');}catch{storageError=true;notify('保存失败，请导出备份');}}
function changeStage(next){if(!confirmDirty())return;dirty=false;editing=false;if(!project&&next==='boards'){openFilmQuestionnaire({onGenerate:n=>replaceProject(n,'new')});return;}if(!['home','demo-preview','cut'].includes(next)&&!project){stage='home';render();notify('请先创建或载入项目');return;}if(stage!==next){editorSelection={kind:next==='resources'?'settings':next==='script'?(project?.scenes.length?'scene':'character'):'shot',id:next==='script'?(project?.scenes[0]?.id||''):'',sceneId:project?.scenes[0]?.id||''};if(next==='boards')boardMode='preview';}stage=next;window.history.replaceState(null,'','?stage='+encodeURIComponent(stage));render();window.scrollTo({top:0,behavior:'instant'});$('main').focus({preventScroll:true});}
function apply(fn){history.record(project);fn();dirty=false;editing=false;invalidate();persist();render();}
function replaceProject(next,mode='replace'){if(!confirmDirty())return false;if(mode==='replace'&&project&&!confirm('重新生成将替换当前影片的剧本与分镜，确定继续？'))return false;if(mode==='new'||!library.active)library={...library,active:uid()};project=next;overviewShot='';history.clear();dirty=false;editing=false;editorSelection={kind:'settings',id:'',sceneId:''};invalidate();persist();changeStage('home');return true;}
function openProject(id){
 if(!confirmDirty())return false;
 if(project)persist();
 if(id==='example'&&!library.entries.some(x=>x.id===id))library=putProject(library,id,example(),'example');
 const found=selectProject(library,id);if(!found)return false;
 library=found.library;project=found.document;history.clear();dirty=false;editing=false;overviewShot='';invalidate();persist();changeStage('home');return true;
}
function projectRows(){
 const list=library.entries.filter(x=>x.id!=='example').map(x=>({id:x.id,title:x.document.title,info:x.document.scenes.length+' 个场景',example:false}));
 list.push({id:'example',title:library.entries.find(x=>x.id==='example')?.document.title||example().title,info:'示例项目',example:true});
 return list.map(x=>'<button class="project-entry'+(library.active===x.id?' active':'')+'" data-action="open-project" data-id="'+esc(x.id)+'">'+navIcon('assets')+'<span>'+esc(x.title)+'</span>'+(x.example?'<small>示例</small>':'')+'</button>').join('');
}
function homeProjectList(){
 const entries=library.entries.filter(x=>x.id!=='example').map(x=>({id:x.id,title:x.document.title,info:x.document.scenes.length+' 个场景 · '+x.document.scenes.flatMap(s=>s.shots).length+' 个镜头'}));
 entries.push({id:'example',title:library.entries.find(x=>x.id==='example')?.document.title||example().title,info:'示例项目'});
 return '<section class="panel home-projects"><div class="card-head"><h2>影片项目</h2>'+btn('＋ 新建影片','start-new','','primary')+'</div>'+entries.map(x=>'<button class="home-project-row" data-action="open-project" data-id="'+esc(x.id)+'">'+navIcon('assets')+'<span><strong>'+esc(x.title)+'</strong><small>'+esc(x.info)+'</small></span>'+(library.active===x.id?'<small>当前项目</small>':'')+'<span aria-hidden="true">›</span></button>').join('')+'</section>';
}
function routeCard(title,body,action='',kind=''){return '<section class="route-card '+kind+'"><div class="card-head"><h2>'+esc(title)+'</h2>'+action+'</div>'+body+'</section>';}
function renderHome(){
 if(project)return renderFilmOverview(project,overviewShot,homeProjectList(),navIcon);
 const composer='<section class="welcome home-intro panel"><h2>新建微电影</h2><form class="prompt" data-kind="quick"><label class="sr-only" for="idea">影片主题</label><textarea id="idea" name="theme" rows="2" placeholder="故事想法（选填）"></textarea><div class="composer-toolbar"><button type="button" class="composer-add" data-action="composer-tools" aria-label="更多创作方式" aria-expanded="false">＋</button><span class="composer-caption"></span><button type="submit" class="primary composer-send">开始创作 →</button></div><div id="composer-tools" class="composer-menu" hidden><button type="button" data-action="open-project" data-id="example">打开示例项目</button><button type="button" data-stage="cut">独立剪辑</button></div></form><div class="welcome-actions">'+btn('直接填写问卷','start-new','','quiet creation-questionnaire')+'</div></section>';
 return renderFilmOverview(null,'',homeProjectList(),navIcon,composer);
}
function projectSettings(){return form('settings','', '<h2>影片设定</h2><div class="fields">'+field('片名','title',project.title,'text','required maxlength="100"')+field('主题','theme',project.theme)+field('预算（元）','budget',project.budget,'number','min="0" required step="0.01"')+field('成片时长（秒）','target',project.targetSeconds,'number','min="1" required')+area('拍摄日期（每行一个 YYYY-MM-DD）','days',project.days.join('\n'))+'</div><p class="muted">调整日期会按原日期迁移时间窗；已删除日期的时间窗会移除。</p>');}
function resourceForm(r={}){
 const id=r.id||'',windows=r.windows||[];
 return form('resource',id,'<h3>'+esc(r.name||'新增资源')+'</h3><div class="fields">'+field('名称','name',r.name||'','text','required maxlength="100"')+select('类型','type',Object.entries(types),r.type||'actor')+field('一次性成本（元，留空为未知）','cost',r.cost??'','number','min="0" step="0.01"')+select('使用权限','permission',[['pending','待确认'],['confirmed','已确认'],['denied','拒绝']],r.permission||'pending')+'</div><div class="availability"><h4>可用时间</h4>'+project.days.map((d,i)=>{const w=windows.find(w=>w.day===i);return '<div class="window">'+check('available',i,d,!!w)+'<input aria-label="'+esc(d)+'开始时间" type="time" name="start'+i+'" value="'+time(w?.start??780)+'"><span>至</span><input aria-label="'+esc(d)+'结束时间" type="time" name="end'+i+'" value="'+time(w?.end??1020)+'"></div>';}).join('')+'</div>',id?btn('移除资源','remove-resource',id,'danger'):'');
}
function editorButton(kind,id,title,subtitle='',sceneId=''){
 const selected=editorSelection.kind===kind&&editorSelection.id===id&&(kind!=='shot'||editorSelection.sceneId===sceneId);
 return '<button type="button" class="object-row'+(selected?' selected':'')+'" aria-pressed="'+selected+'" data-action="select-editor" data-kind-select="'+esc(kind)+'" data-id="'+esc(id)+'" data-scene-select="'+esc(sceneId)+'"><span><strong>'+esc(title)+'</strong>'+(subtitle?'<small>'+esc(subtitle)+'</small>':'')+'</span><span aria-hidden="true">›</span></button>';
}
function editorLayout(list,content){return '<div class="route-grid object-cards" aria-label="选择编辑对象">'+list+'</div>'+(editing?'<dialog id="object-dialog" class="route-dialog" aria-label="编辑对象"><div class="dialog-top"><strong>编辑详情</strong>'+btn('关闭','cancel-edit','','quiet')+'</div><div class="dialog-body">'+content+'</div></dialog>':'');}
function renderResources(){
 const groups=Object.entries(types).map(([type,label])=>{const items=project.resources.filter(r=>r.type===type);return items.length?'<details class="object-group resource-group" data-fold="resource-'+esc(type)+'" open><summary><h3>'+esc(label)+' <span>'+items.length+'</span></h3></summary><div class="resource-items">'+items.map(r=>editorButton('resource',r.id,r.name,({confirmed:'已确认',denied:'已拒绝',pending:'待确认'}[r.permission]||'待确认')+' · '+(r.cost===null?'成本未知':'¥'+r.cost))).join('')+'</div></details>':'';}).join('');
 const active=editorSelection.kind==='resource'?project.resources.find(r=>r.id===editorSelection.id):null;
 const content=editorSelection.kind==='resource'?resourceForm(active||{}):projectSettings();
 return '<div class="page-heading"><div><h1>影片与资源</h1><p>'+project.resources.length+' 项资源</p></div>'+btn('＋ 添加资源','add-resource','','primary')+'</div>'+editorLayout(routeCard('影片设定','<div class="card-metrics"><span>预算 <b>¥'+esc(project.budget)+'</b></span><span>目标时长 <b>'+esc(project.targetSeconds)+'s</b></span></div><p class="muted">'+project.days.length+' 个拍摄日期</p>',btn('编辑','select-editor','','quiet').replace('data-id=""','data-id="" data-kind-select="settings"'),'span-7')+routeCard('资源概况','<div class="metric-number">'+project.resources.length+'<small> 项资源</small></div><p class="muted">'+project.resources.filter(r=>r.permission==='confirmed').length+' 项已确认权限</p>','','span-5')+(groups||routeCard('还没有资源','<p class="muted">先添加演员、场地或拍摄设备。</p>','','span-12')),content);
}
function characterForm(c={}){return form('character',c.id||'', '<h3>'+esc(c.name||'新增角色')+'</h3><div class="fields">'+field('角色名','name',c.name||'','text','required')+select('演员','actorId',resourceOptions('actor'),c.actorId||'')+'</div>',c.id?btn('移除角色','remove-character',c.id,'danger'):'');}
function sceneForm(s={}){return form('scene',s.id||'', '<h3>'+esc(s.title||'新增场景')+'</h3><div class="fields">'+field('场景标题','title',s.title||'','text','required')+select('场地','locationId',resourceOptions('location'),s.locationId||'')+'</div><div class="choices"><b>出场角色</b>'+project.characters.map(c=>check('characterIds',c.id,c.name,(s.characterIds||[]).includes(c.id))).join('')+'</div>'+area('动作','action',s.action||'')+area('对白','dialogue',s.dialogue||'')+(s.id?'<p class="muted">'+s.shots.length+' 个镜头</p>':''),s.id?btn('移除场景','remove-scene',s.id,'danger'):'');}
function renderScript(){
 if(!['character','scene'].includes(editorSelection.kind))editorSelection={kind:'scene',id:project.scenes[0]?.id||'',sceneId:''};
 const list='<div class="object-group"><div class="group-head"><h3>角色 · '+project.characters.length+'</h3>'+btn('添加角色','add-character','',project.characters.length?'quiet':'primary')+'</div>'+(project.characters.length?'':'<p class="muted">暂无角色</p>')+project.characters.map(c=>editorButton('character',c.id,c.name,res(c.actorId)?.name||'未绑定演员')).join('')+'</div><div class="object-group"><div class="group-head"><h3>场景 · '+project.scenes.length+'</h3>'+btn('添加场景','add-scene','','quiet')+'</div>'+(project.scenes.length?'':'<p class="muted">暂无场景</p>')+project.scenes.map(s=>'<article class="script-scene">'+editorButton('scene',s.id,s.title,s.shots.length+' 个镜头')+(s.action?'<p>'+esc(s.action)+'</p>':'')+(s.dialogue?'<blockquote>'+esc(s.dialogue)+'</blockquote>':'')+'</article>').join('')+'</div>';
 const content=editorSelection.kind==='character'?characterForm(project.characters.find(c=>c.id===editorSelection.id)||{}):sceneForm(project.scenes.find(s=>s.id===editorSelection.id)||{});
 const starter=project.scenes.length?'':'<section class="script-starter"><div><h2>剧本</h2><div class="starter-metadata"><span>角色 · 场景 · 动作 · 对白</span></div><p>尚未生成</p></div><div class="starter-steps"><h2>自动创作</h2><ol><li>填写拍摄条件</li><li>生成剧情与分镜</li><li>阅读与修改</li></ol>'+btn('自动生成','generate-film','','primary')+'</div></section>';return '<div class="page-heading"><div><h1>剧本</h1></div><div class="heading-actions">'+(project.scenes.length?btn('重新生成','generate-film','','primary'):'')+'</div></div>'+starter+editorLayout(list,content)+'<details class="panel quiet-details"><summary>剧情检查</summary>'+renderStoryAudit()+'</details>';
}
function shotForm(s,sh={}){
 const ids=sh.resourceIds||[];
 return '<article class="shot">'+form('shot',sh.id||'', '<input type="hidden" name="sceneId" value="'+esc(s.id)+'"><h3>'+esc(sh.id?'镜头 '+(s.shots.indexOf(sh)+1):'新增镜头')+'</h3><div class="fields">'+select('景别','size',['远景','全景','中景','近景','特写'].map(x=>[x,x]),sh.size||'中景')+field('成片秒数','seconds',sh.seconds||10,'number','min="1" required')+field('拍摄分钟','minutes',sh.minutes||15,'number','min="1" max="1440" required')+'</div><div class="choices"><b>所需资源</b>'+project.resources.filter(r=>['equipment','prop','crew'].includes(r.type)).map(r=>check('resourceIds',r.id,r.name,ids.includes(r.id))).join('')+'</div>'+area('镜头描述','note',sh.note||'')+field('连续性进入状态（例如 信封:桌上）','continuityIn',sh.continuityIn||'')+field('连续性结束状态','continuityOut',sh.continuityOut||'')+'<div class="choices">'+check('jump','yes','有意跳切 / 时间变化',!!sh.jump)+check('locked','yes','锁定镜头',!!sh.locked)+'</div>',sh.id?btn('删除镜头','remove-shot',sh.id,'danger',!!sh.locked||project.completed.includes(sh.id))+btn('上移','move-up',sh.id,'quiet',!!sh.locked||project.completed.includes(sh.id)||s.shots.indexOf(sh)===0)+btn('下移','move-down',sh.id,'quiet',!!sh.locked||project.completed.includes(sh.id)||s.shots.indexOf(sh)===s.shots.length-1):'')+'</article>';
}
function renderBlockingPanel(){
 const entries=project.scenes.flatMap(s=>s.shots.map(sh=>({s,sh})));
 if(!entries.length)return '';
 if(!entries.some(x=>x.sh.id===selectedBoard))selectedBoard=entries[0].sh.id;
 return '<section class="panel"><label class="field">选择要编辑的镜头<select id="blocking-shot">'+entries.map(({s,sh})=>option(sh.id,s.title+' / '+sh.size,sh.id===selectedBoard)).join('')+'</select></label><div id="blocking-root"></div></section>';
}
function mountSelectedBoard(){
 const root=$('blocking-root');if(!root)return;
 const s=project.scenes.find(s=>s.shots.some(sh=>sh.id===selectedBoard)),sh=s?.shots.find(sh=>sh.id===selectedBoard);if(!sh)return;
 const items=validBlocking(sh.blocking)?sh.blocking:defaultBlocking(s.characterIds.map(char).filter(Boolean));
 mountBlocking(root,items,next=>{if(sh.locked||project.completed.includes(sh.id))return;history.record(project);sh.blocking=next;invalidate();persist();renderInspector();const bar=document.querySelector('.history-bar');if(bar)bar.outerHTML=renderHistory();},{locked:!!sh.locked||project.completed.includes(sh.id)});
}
function hasPrevis(){return !!(project?.characters.length&&project.scenes.some(s=>s.shots.length&&s.characterIds.length));}
const frameSignatures=new Map();
function activeMode(){return stage==='demo-preview'?'boards':stage==='create'?'script':['resources','plan','tasks','assets'].includes(stage)?'home':stage;}
function syncWorkspace(){const demo=stage==='demo-preview',showPrevis=demo||(stage==='boards'&&boardMode==='preview'&&hasPrevis()),showCut=stage==='cut';document.body.classList.toggle('editor-mode',showPrevis||showCut);document.body.classList.toggle('first-run-mode',!project&&stage==='home');$('mode-switch').hidden=!project&&stage==='home';$('workspace-project').textContent=project?.title||'N2S Studio';$('workspace-project').title=project?.title||'N2S Studio';$('project-name').disabled=!project;for(const b of document.querySelectorAll('#mode-switch button,#workspace-menu button')){b.disabled=!project&&!['home','boards','cut','demo-preview'].includes(b.dataset.stage);b.setAttribute('aria-pressed',String(b.dataset.stage===activeMode()));}for(const [id,show,src,signature] of [['previs-host',showPrevis,demo?'./previs.html?embed=1':'./previs.html?project=1&embed=1',demo?'demo':JSON.stringify([library.active,project?.title,project?.characters,project?.scenes,project?.completed,project?.resources])],['cut-host',showCut,'./cut.html?embed=1',JSON.stringify([library.active,project?.title,project?.scenes?.map(s=>s.id)])]]){const host=$(id);host.hidden=!show;let frame=host.querySelector('iframe');if(show&&(!frame||frameSignatures.get(id)!==signature)){host.replaceChildren();frame=document.createElement('iframe');frame.title=id==='previs-host'?(demo?'三维预演示例':'当前影片三维预演编辑器'):'影片剪辑编辑器';frame.src=src;host.append(frame);frameSignatures.set(id,signature);}if(frame&&!show)frame.contentWindow?.postMessage({type:'n2s-workspace-hide'},location.origin);} }
function renderBoards(){
 const entries=project.scenes.flatMap(s=>s.shots.map(sh=>({s,sh}))),valid=entries.length&&project.characters.length&&project.scenes.some(s=>s.shots.length&&s.characterIds.length);
 const toggle='<div class="segmented" role="group" aria-label="分镜工作区">'+['preview','parameters'].map((mode,i)=>'<button type="button" data-action="board-mode" data-id="'+mode+'" aria-pressed="'+(boardMode===mode)+'">'+['三维预演','镜头参数'][i]+'</button>').join('')+'</div>';
 if(boardMode==='preview')return '<div class="page-heading"><div><h1>分镜与预演</h1></div>'+toggle+'</div>'+(valid?'':'<section class="previs-entry"><div><strong>尚未生成分镜</strong><span></span></div><div class="actions">'+btn('自动生成','generate-film','','primary')+(!project.scenes.length||!project.characters.length?btn('编辑剧本','go-script','','quiet'):!entries.length?btn('添加镜头','add-first-shot','','quiet'):btn('编辑剧本','go-script','','quiet'))+'</div></section>');
 const s=project.scenes.find(x=>x.id===editorSelection.sceneId)||project.scenes[0];
 const list=project.scenes.map(sc=>'<div class="object-group"><div class="group-head"><h3>'+esc(sc.title)+'</h3>'+btn('添加镜头','add-shot',sc.id)+'</div>'+sc.shots.map((sh,i)=>editorButton('shot',sh.id,String(i+1).padStart(2,'0')+' · '+sh.size,sh.seconds+' 秒'+(sh.locked?' · 已锁定':''),sc.id)).join('')+'</div>').join('');
 const sh=s?.shots.find(x=>x.id===editorSelection.id);
 return '<div class="page-heading"><div><h1>分镜与预演</h1><p>'+entries.length+' 个镜头</p></div>'+toggle+'</div>'+(s?editorLayout(list,shotForm(s,sh||{})):'<div class="empty-state"><h2>还没有场景</h2>'+btn('编辑剧本','go-script','','primary')+'</div>')+(entries.length?'<details class="panel quiet-details"><summary>二维机位辅助图</summary>'+renderBlockingPanel()+'</details>':'');
}
function renderPlan(tasks=false){
 const r=schedule(project);
 const state={feasible:'已找到可行排期',invalid:'资源或数据存在冲突',unresolved:'排期未解决（不代表无解）'}[r.status];
 return '<h1>'+(tasks?'拍摄清单':'拍摄计划')+'</h1><div class="panel"><h2>'+state+'</h2><p>'+r.blocks.length+' 个已安排镜头 · '+r.unscheduled.length+' 个待解决</p>'+(r.status==='feasible'?'<div class="actions">'+btn('下载 CSV','csv','', 'primary')+btn('打印 / 保存 PDF','print')+'</div>':'<p class="muted">当前计划不得作为已确认通告单导出。</p>')+r.unscheduled.map(u=>'<p class="error">'+esc(u.shotId+'：'+u.reason)+'</p>').join('')+'</div>'+project.days.map((d,i)=>{const rows=r.blocks.filter(b=>b.day===i);return '<section class="panel"><h2>'+esc(d)+'</h2>'+(rows.length?(tasks?rows.map(b=>'<label class="task"><input type="checkbox" data-complete="'+esc(b.shotId)+'"'+(project.completed.includes(b.shotId)?' checked':'')+'><span><b>'+time(b.start)+'–'+time(b.end)+' '+esc(project.scenes.find(s=>s.id===b.sceneId)?.title)+'</b><br>'+esc(shot(b.shotId)?.size)+' · '+esc(shot(b.shotId)?.note)+'<br><small>'+esc(res(b.locationId)?.name)+'</small></span></label>').join(''):'<div class="table-wrap"><table><thead><tr><th>时间</th><th>场景</th><th>镜头</th><th>地点</th><th>资源</th></tr></thead><tbody>'+rows.map(b=>'<tr><td>'+time(b.start)+'–'+time(b.end)+'</td><td>'+esc(project.scenes.find(s=>s.id===b.sceneId)?.title)+'</td><td>'+esc(shot(b.shotId)?.size)+' · '+esc(shot(b.shotId)?.note)+'</td><td>'+esc(res(b.locationId)?.name)+'</td><td>'+esc(b.resourceIds.map(id=>res(id)?.name).join('、'))+'</td></tr>').join('')+'</tbody></table></div>'):'<p class="empty">暂无安排</p>')+'</section>';}).join('');
}
function renderInspector(){
 if(!project){$('inspector').innerHTML='<h2>创作工作区</h2><p class="muted">创建影片或载入示例后开始。</p>';return;}
 const r=validate(project),continuity=checkContinuity(project),all=project.scenes.flatMap(s=>s.shots);
 $('inspector').innerHTML='<h2>实时检查</h2><div class="stat"><small>预算</small><b>'+(r.cost===null?'待确认':'¥ '+r.cost)+' / '+esc(project.budget)+'</b></div><div class="stat"><small>成片时长</small><b>'+r.seconds+' / '+esc(project.targetSeconds)+' 秒</b></div><div class="stat"><small>拍摄进度</small><b>'+all.filter(s=>project.completed.includes(s.id)).length+' / '+all.length+'</b></div><h3>资源约束</h3>'+(r.errors.length?r.errors.map(x=>'<div class="error">'+esc(x.message)+'</div>').join(''):'<p class="ok">✓ 资源检查通过</p>')+r.warnings.map(x=>'<div class="warn">'+esc(x.message)+'</div>').join('')+'<h3>连续性</h3>'+(continuity.length?continuity.map(x=>'<div class="warn">'+esc(x.message)+'</div>').join(''):'<p class="muted">未发现已标注状态冲突</p>')+(storageError?'<p class="error">本地存储不可用，请导出 JSON。</p>':'');
}

function renderStoryAudit(){
 const issues=auditStory(project.scenes);
 return '<section class="panel"><h2>剧情质量检查</h2>'+(issues.length?issues.map(x=>'<p class="warn">'+esc(x.message)+'</p>').join(''):'<p class="muted">未发现已标注的情节重复或高相似文本；不代表已完成语义原创性验证。</p>')+'</section>';
}
function renderCreate(){
 return '<h1>故事创作</h1><section class="panel"><h2>'+esc(project.theme||'尚未填写主题')+'</h2><p class="muted">离线资源约束生成 · 自动生成角色、剧情、对白及分镜。生成结果是可编辑草稿，未确认资源不会被视为已授权。</p><div class="actions">'+btn('填写问卷并自动生成','generate-film','','primary')+'</div><details class="quiet-details"><summary>创作历史</summary><small>已记录 '+creativeHistory.length+' 条候选指纹</small>'+btn('清空创作历史','clear-creative')+'</details>'+(generationMessage?'<p class="warn">'+esc(generationMessage)+'</p>':'')+'</section><div class="resource-grid">'+candidates.map((c,i)=>'<section class="panel"><h2>'+esc(c.name)+'</h2><small>预计资源成本 ¥'+esc(c.cost)+'</small>'+c.project.scenes.map(x=>'<h3>'+esc(x.title)+'</h3><p>'+esc(x.action)+'</p><p>'+esc(x.dialogue)+'</p><small>'+esc(x.stateIn)+' → '+esc(x.stateOut)+'</small>').join('')+'<div class="actions">'+btn('应用此草稿','apply-candidate',i,'primary')+'</div></section>').join('')+'</div><section class="panel"><h2>导入标准剧本</h2><p class="muted">Fountain 文本解析；导入后手动绑定真实演员和场地。</p><label class="field">选择 Fountain 文件<input type="file" id="fountain-file" accept=".fountain,.txt,.spmd"></label>'+fountainDraft.map(x=>'<h3>'+esc(x.title)+'</h3><p>'+esc(x.action)+'</p><p>'+esc(x.dialogue)+'</p>').join('')+(fountainDraft.length?btn('应用导入草稿','apply-fountain','','primary'):'')+'</section>';
}
function renderAssets(){
 const all=project.scenes.flatMap(s=>s.shots.map(sh=>({sh,s})));
 const items=Array.isArray(project.assets)?project.assets:[];
 return '<h1>素材登记</h1><p><button class="primary" data-action="go-stage" data-id="cut">进入粗剪与字幕 →</button></p><section class="panel"><p>素材保留在本机；仅登记文件名、大小、类型和镜头关联，不上传视频，不保证重新打开后仍可播放。</p>'+form('asset','','<div class="fields">'+select('关联镜头','shotId',[['','请选择'],...all.map(({sh,s})=>[sh.id,s.title+' / '+sh.size])],'')+'<label class="field">本地文件<input name="media" type="file" accept="video/*,audio/*,image/*" required></label>'+field('权属备注','rights','')+'</div>')+'</section>'+items.map(x=>'<article class="panel"><h3>'+esc(x.name)+'</h3><p>'+esc(x.type)+' · '+Math.round(x.size/1024)+' KB · '+esc(shot(x.shotId)?.size||'镜头已移除')+'</p><p>'+esc(x.rights||'权属待确认')+'</p>'+btn('移除登记','remove-asset',x.id)+'</article>').join('');
}
function renderRepairs(){
 return '<section class="panel"><h2>资源修复建议</h2><p class="muted">仅提出重新校验后可行的单项替换，不更改锁定或已拍摄镜头。</p>'+btn('寻找替代资源','repairs','','primary')+repairs.map((r,i)=>'<div class="repair-row"><p>'+esc(r.label)+' · ¥'+esc(r.cost)+'</p>'+btn('确认应用','apply-repair',i)+'</div>').join('')+'</section>';
}
function renderHistory(){return '<div class="history-bar">'+btn('撤销','undo','','quiet',!history.counts.undo)+btn('重做','redo','','quiet',!history.counts.redo)+'</div>';}

function render(){const previousDialog=$('object-dialog');if(previousDialog?.open)previousDialog.close();document.body.classList.toggle('home',stage==='home');document.body.classList.toggle('boards-view',stage==='boards');document.body.dataset.stage=stage;if(new URLSearchParams(location.search).get('stage')!==stage)window.history.replaceState(null,'','?stage='+encodeURIComponent(stage));$('project-name').innerHTML=navIcon('assets')+'<span>'+esc(project?.title||'尚无影片')+'</span>';$('project-list').innerHTML=projectRows();$('nav').innerHTML=stages.filter(([id])=>['resources','create','plan','tasks','assets'].includes(id)).map(([id,label])=>'<button data-stage="'+id+'" aria-label="'+esc(label)+'" title="'+esc(label)+'" class="'+(id===stage?'active':'')+'" '+(id===stage?'aria-current="page"':'')+(id!=='home'&&!project?' disabled':'')+'>'+navIcon(id)+'<span>'+label+'</span></button>').join('');$('main').innerHTML=stage==='home'?renderHome():stage==='resources'?renderResources():stage==='script'?renderScript():stage==='demo-preview'?'<div class="page-heading"><div><h1>三维预演示例</h1></div>'+btn('返回概览','demo-home','','quiet')+'</div>':stage==='boards'?renderBoards():stage==='create'?renderCreate():stage==='assets'?renderAssets():stage==='cut'?'<div class="page-heading"><div><h1>影片剪辑</h1></div></div>':renderPlan(stage==='tasks')+(stage==='plan'?renderRepairs():'');if(project&&!['home','cut','demo-preview'].includes(stage)&&!(stage==='boards'&&boardMode==='preview'&&hasPrevis())){const heading=$('main').querySelector('.page-heading');if(heading)heading.insertAdjacentHTML('afterbegin',renderHistory());else $('main').insertAdjacentHTML('afterbegin',renderHistory());}$('backup').disabled=!project;renderInspector();if(stage==='boards'&&boardMode==='parameters')mountSelectedBoard();if(project&&['resources','plan','tasks','assets','create'].includes(stage)){const heading=$('main').querySelector('.page-heading');const nav='<div class="breadcrumb">'+btn(stage==='create'?'‹ 剧本':'‹ 概览','go-stage',stage==='create'?'script':'home','quiet')+'</div>';if(heading)heading.insertAdjacentHTML('beforebegin',nav);else $('main').insertAdjacentHTML('afterbegin',nav);}const dialog=$('object-dialog');if(dialog){dialog.addEventListener('cancel',e=>{e.preventDefault();if(confirmDirty()){dirty=false;editing=false;render();}});dialog.showModal();const first=dialog.querySelector('input:not([type=hidden]),textarea,select');first?.focus({preventScroll:true});}const status=$('check-summary');if(status){const r=project?validate(project):null;status.textContent=r?'资源检查 · '+r.errors.length+' 项问题':'资源检查';}if(!dialog&&editing)editing=false;syncWorkspace();}
const fresh = (theme='') => blank('未命名影片',theme,200,180,[today()]);
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.stage){changeStage(b.dataset.stage);return;}
 const a=b.dataset.action,id=b.dataset.id;
 if(a==='composer-tools'){const m=$('composer-tools');m.hidden=!m.hidden;b.setAttribute('aria-expanded',String(!m.hidden));return;}
 if(a==='demo-home'){changeStage('home');return;}
 if(a==='open-project'){openProject(id);return;}
 if(a==='demo'||b.id==='demo'){openProject('example');return;}
 if(b.id==='new'){openFilmQuestionnaire({onGenerate:next=>replaceProject(next,'new')});return;}
 if(a==='resume'){changeStage('resources');return;}if(a==='start-new'){openFilmQuestionnaire({onGenerate:next=>replaceProject(next,'new')});return;}
 if(b.id==='backup'&&project){download('n2s-project.json',JSON.stringify(project,null,2),'application/json');return;}
 if(!project)return;
 if(a==='overview-shot'){if(!shot(id))return;overviewShot=id;render();[...document.querySelectorAll('.film-thumb')].find(el=>el.dataset.id===id)?.focus({preventScroll:true});return;}
 if(a==='go-stage'){changeStage(id);return;}
 if(a==='add-first-shot'){if(!confirmDirty())return;const scene=project.scenes.find(s=>s.characterIds.length)||project.scenes[0];if(!scene){changeStage('script');return;}dirty=false;boardMode='parameters';editorSelection={kind:'shot',id:'',sceneId:scene.id};editing=true;render();return;}
 if(['select-editor','add-resource','add-character','add-scene','add-shot','cancel-edit','board-mode','go-script'].includes(a)){if(!confirmDirty())return;dirty=false;if(a==='cancel-edit'){editing=false;render();notify('已取消修改');return;}if(a==='go-script'){changeStage('script');return;}if(['select-editor','add-resource','add-character','add-scene','add-shot'].includes(a))editing=true;if(a==='select-editor')editorSelection={kind:b.dataset.kindSelect,id,sceneId:b.dataset.sceneSelect||''};if(a==='add-resource')editorSelection={kind:'resource',id:'',sceneId:''};if(a==='add-character')editorSelection={kind:'character',id:'',sceneId:''};if(a==='add-scene')editorSelection={kind:'scene',id:'',sceneId:''};if(a==='add-shot')editorSelection={kind:'shot',id:'',sceneId:id};if(a==='board-mode'){editing=false;boardMode=id;if(id==='parameters'){const s=project.scenes[0];editorSelection={kind:'shot',id:s?.shots[0]?.id||'',sceneId:s?.id||''};}}render();return;}
 if((a?.startsWith('remove-')||a==='move-up'||a==='move-down')&&dirty&&!confirmDirty())return;
 if(['generate','clear-creative','apply-candidate','apply-fountain','repairs','apply-repair','undo','redo','remove-asset'].includes(a)&&!confirmDirty())return;
 if(a==='generate-film'){openFilmQuestionnaire({project,onGenerate:replaceProject});return;}
 if(a==='home-tool'){if(project||id==='cut')changeStage(id);else openFilmQuestionnaire({onGenerate:next=>replaceProject(next,'new')});return;}
 if(a==='generate'){
  const r=generateCandidates(project,creativeHistory);candidates=r.candidates;generationMessage=r.reason||'候选已通过资源排期检查；请选择草稿。';
  creativeHistory=[...creativeHistory,...candidates.map(x=>({structure:x.structure,signature:x.signature}))].slice(-200);saveCreative();dirty=false;render();return;
 }
 if(a==='clear-creative'){if(confirm('确定清空本机创作指纹？此前结构可能再次出现。')){creativeHistory=[];saveCreative();invalidate();dirty=false;render();}return;}
 if(a==='apply-candidate'){const c=candidates[Number(id)];if(!c)return;if(project.scenes.some(s=>s.shots.some(sh=>sh.locked||project.completed.includes(sh.id)))||(project.assets||[]).length){alert('当前影片有锁定镜头、已拍摄镜头或素材；请新建项目后生成，避免覆盖。');return;}if(confirm('应用候选将替换当前角色和场景。可撤销。'))apply(()=>{project=c.project;stage='script';});return;}
 if(a==='apply-fountain'){if(project.scenes.some(s=>s.shots.some(sh=>sh.locked||project.completed.includes(sh.id)))||(project.assets||[]).length){alert('当前项目有受保护内容，请新建影片再导入。');return;}if(confirm('追加导入场景及角色，资源需手动绑定。'))apply(()=>{for(const sc of fountainDraft){const ids=sc.speakers.map(name=>{let c=project.characters.find(x=>x.name===name);if(!c){c={id:uid(),name,actorId:''};project.characters.push(c);}return c.id;});project.scenes.push({id:uid(),title:sc.title,action:sc.action,dialogue:sc.dialogue,locationId:'',characterIds:ids,shots:[]});}stage='script';});return;}
 if(a==='repairs'){repairs=suggestRepairs(project);dirty=false;render();if(!repairs.length)notify('没有找到可行的单项替换');return;}
 if(a==='apply-repair'){const r=repairs[Number(id)];if(r&&confirm(r.label+'？'))apply(()=>{project=r.project;});return;}
 if(a==='undo'||a==='redo'){const next=history[a](project);if(next){project=next;dirty=false;invalidate();persist();render();}return;}
 if(a==='remove-asset'){if(confirm('仅移除素材登记，不删除原文件。'))apply(()=>{project.assets=(project.assets||[]).filter(x=>x.id!==id);});return;}
 if(a==='csv'){const r=schedule(project);if(r.status==='feasible')download('shooting-plan.csv','\ufeff'+csv(project,r),'text/csv;charset=utf-8');return;}
 if(a==='print'){if(schedule(project).status==='feasible')window.print();return;}
 if(['remove-shot','move-up','move-down'].includes(a)&&(shot(id)?.locked||project.completed.includes(id))){alert('请先解锁镜头。');return;}
 if(a==='remove-character'&&project.scenes.some(s=>s.characterIds.includes(id)&&s.shots.some(sh=>sh.locked||project.completed.includes(sh.id)))){alert('角色关联受保护镜头，不能移除。');return;}
 if(a==='remove-scene'&&project.scenes.find(s=>s.id===id)?.shots.some(sh=>sh.locked||project.completed.includes(sh.id))){alert('场景含受保护镜头，不能移除。');return;}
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
 if(k==='quick'){openFilmQuestionnaire({theme:g('theme'),onGenerate:next=>replaceProject(next,'new')});return;}
 if(!project)return;
 if(k==='asset'){const file=d.get('media');if(!shot(g('shotId'))||!file||!file.name){alert('请选择有效镜头和文件。');return;}apply(()=>{project.assets=[...(project.assets||[]),{id:uid(),shotId:g('shotId'),name:file.name,type:file.type,size:file.size,rights:g('rights'),createdAt:new Date().toISOString()}];});return;}
 if(k==='settings'){
  const days=g('days').split(/\s+/).filter(Boolean);
  if(!days.length||days.length>31||new Set(days).size!==days.length||days.some(x=>!/^\d{4}-\d{2}-\d{2}$/.test(x)||Number.isNaN(Date.parse(x))||new Date(x).toISOString().slice(0,10)!==x)){alert('请输入有效、唯一的日期，最多31天。');return;}
  apply(()=>{for(const r of project.resources)r.windows=r.windows.map(w=>({...w,day:days.indexOf(project.days[w.day])})).filter(w=>w.day>=0);Object.assign(project,{title:g('title'),theme:g('theme'),budget:Number(g('budget')),targetSeconds:Number(g('target')),days});});return;
 }
 const replace=(arr,o)=>{const index=arr.findIndex(x=>x.id===id);if(index<0)arr.push(o);else arr[index]=o;};
 if(k==='resource'){
  const windows=d.getAll('available').map(Number).map(day=>({day,start:minutes(g('start'+day)),end:minutes(g('end'+day))}));
  if(windows.some(w=>!Number.isFinite(w.start)||!Number.isFinite(w.end)||w.start>=w.end)){alert('结束时间必须晚于开始时间。');return;}
  const nextId=id||uid();apply(()=>{replace(project.resources,{id:nextId,name:g('name'),type:g('type'),cost:g('cost')===''?null:Number(g('cost')),permission:g('permission'),windows});editorSelection={kind:'resource',id:nextId,sceneId:''};});return;
 }
 if(k==='character'){const nextId=id||uid();apply(()=>{replace(project.characters,{id:nextId,name:g('name'),actorId:g('actorId')});editorSelection={kind:'character',id:nextId,sceneId:''};});}
 if(k==='scene'){const nextId=id||uid();apply(()=>{replace(project.scenes,{...project.scenes.find(s=>s.id===id),id:nextId,title:g('title'),locationId:g('locationId'),characterIds:d.getAll('characterIds'),action:g('action'),dialogue:g('dialogue'),shots:project.scenes.find(s=>s.id===id)?.shots||[]});editorSelection={kind:'scene',id:nextId,sceneId:''};});}
 if(k==='shot'&&id&&shot(id)?.locked){if(d.has('locked')){alert('镜头已锁定；请取消锁定并单独保存后再编辑。');return;}if(confirm('仅解除锁定，其他编辑不应用。'))apply(()=>{shot(id).locked=false;});return;}
 if(k==='shot'&&id&&project.completed.includes(id)){alert('已拍摄镜头不能直接编辑，请先在拍摄清单取消完成标记。');return;}
 if(k==='shot'){const nextId=id||uid();apply(()=>{const s=project.scenes.find(s=>s.id===g('sceneId'));if(s){replace(s.shots,{...s.shots.find(sh=>sh.id===id),id:nextId,size:g('size'),seconds:Number(g('seconds')),minutes:Number(g('minutes')),resourceIds:d.getAll('resourceIds'),note:g('note'),continuityIn:g('continuityIn'),continuityOut:g('continuityOut'),jump:d.has('jump'),locked:d.has('locked')});editorSelection={kind:'shot',id:nextId,sceneId:s.id};}});}
});
document.addEventListener('keydown',e=>{if(e.target.id==='idea'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();e.target.form.requestSubmit();}if(e.key==='Escape'){const m=$('composer-tools');if(m&&!m.hidden){m.hidden=true;const b=document.querySelector('[data-action=composer-tools]');b?.setAttribute('aria-expanded','false');b?.focus();}}});
document.addEventListener('input',e=>{if(e.target.id==='idea'){e.target.style.height='auto';e.target.style.height=Math.min(160,e.target.scrollHeight)+'px';}});
document.addEventListener('click',e=>{const m=$('composer-tools');if(m&&!m.hidden&&!e.target.closest('#composer-tools,[data-action=composer-tools]')){m.hidden=true;document.querySelector('[data-action=composer-tools]')?.setAttribute('aria-expanded','false');}});
function markDirty(){dirty=true;notify('有未保存的修改');}
document.addEventListener('input',e=>{if(e.target.closest('form[data-kind]:not([data-kind=quick])'))markDirty();});
document.addEventListener('click',e=>{const link=e.target.closest('a[href]');if(link&&dirty){if(!confirmDirty())e.preventDefault();else dirty=false;}});
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
document.addEventListener('change',async e=>{
 if(e.target.closest('form[data-kind]:not([data-kind=quick])'))markDirty();
 if(e.target.id==='blocking-shot'){if(confirmDirty()){selectedBoard=e.target.value;dirty=false;render();}else e.target.value=selectedBoard;return;}
 if(e.target.id==='fountain-file'&&e.target.files[0]){try{fountainDraft=importFountain(await e.target.files[0].text());dirty=false;render();if(!fountainDraft.length)notify('未解析到场景');}catch(err){alert('剧本解析失败：'+err.message);}return;}
 if(e.target.dataset.complete&&project){const id=e.target.dataset.complete;apply(()=>{project.completed=project.completed.filter(x=>x!==id);if(e.target.checked)project.completed.push(id);});}
 if(e.target.id==='import'&&e.target.files[0]){try{const file=e.target.files[0];if(file.size>5_000_000)throw Error('文件超过5MB');const data=JSON.parse(await file.text());if(!isProjectDocument(data))throw Error('项目格式无效');replaceProject(data,'new');}catch(err){alert('导入失败：'+err.message);}finally{e.target.value='';}}
});
const initialStage=new URLSearchParams(location.search).get('stage');if(initialStage&&initialStage!=='home'&&(initialStage==='demo-preview'||initialStage==='cut'||initialStage==='boards'||(project&&stages.some(([id])=>id===initialStage))))changeStage(initialStage);else render();

// Prompt once per tab session, with a permanent manual entry after dismissal.
if(!['cut','demo-preview'].includes(stage)&&(!project||!hasPrevis())){let seen=false;try{seen=sessionStorage.getItem(KEY+':creation-guide-v6')==='1';sessionStorage.setItem(KEY+':creation-guide-v6','1');}catch{}if(!seen)openFilmQuestionnaire({project,onGenerate:n=>replaceProject(n,project?'replace':'new')});}
