import { schedule, validate } from './core.js';

const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link = (label,stage,cls='overview-link') => '<button type="button" class="'+cls+'" data-stage="'+stage+'">'+esc(label)+'</button>';
const clock = n => String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
const number = n => String(n+1).padStart(2,'0');
const shotLabel = sh => sh.title || sh.size || '未命名镜头';
const heading = (title,stage,label='查看全部') => '<div class="overview-section-head"><h2>'+title+'</h2>'+link(label,stage)+'</div>';

export function overviewState(p, selectedId=''){
 const entries=p.scenes.flatMap(s=>s.shots.map(sh=>({s,sh})));
 const completed=new Set(p.completed);
 const selected=entries.find(x=>x.sh.id===selectedId)||entries.find(x=>!completed.has(x.sh.id))||entries[0];
 const shotCount=entries.length, done=entries.filter(x=>completed.has(x.sh.id)).length;
 const report=validate(p);
 const steps=[
  {label:'完善剧本',stage:'script',done:p.characters.length>0&&p.scenes.length>0&&p.scenes.every(s=>s.action||s.dialogue)},
  {label:'制作分镜',stage:'boards',done:p.scenes.length>0&&p.scenes.every(s=>s.shots.length>0&&s.characterIds.length>0)},
  {label:'确认资源与排期',stage:'plan',done:shotCount>0&&report.errors.length===0},
  {label:'完成拍摄',stage:'tasks',done:shotCount>0&&done===shotCount},
  {label:'剪辑与字幕',stage:'cut',done:false}
 ];
 const plan=shotCount&&report.errors.length===0?schedule(p):null;
 steps[2].done=plan?.status==='feasible';
 const next=steps.find(x=>!x.done);
 return {entries,selected,shotCount,done,steps,next,plan,report};
}

export function renderFilmOverview(p,selectedId='',projects='',icon=()=>'',composer=''){
 if(!p||!p.scenes.some(s=>s.shots.length))return renderWorkbench(p,projects,icon,composer);
 const {entries,selected,shotCount,done,steps,next,plan,report}=overviewState(p,selectedId);
 const assets=Array.isArray(p.assets)?p.assets:[];
 const progress=shotCount?Math.round(done/shotCount*100):0;
 const guide='<section class="film-creation-guide" aria-label="影片创作引导"><div><strong>'+(p.generation?'影片方案已生成':shotCount?'继续创作当前影片':'自动生成影片')+'</strong><p>'+(p.generation?'预演 → 排期 → 拍摄':'角色 · 剧本 · 分镜 · 三维预演')+'</p></div><div class="film-guide-actions"><button type="button" class="'+(shotCount?'overview-link':'primary')+'" data-action="generate-film">'+(shotCount?'调整创作条件':'自动生成')+'</button>'+(shotCount?link('查看剧本','script'):'')+'</div></section>';
 const title='<header class="film-heading"><div><h1>'+esc(p.title)+'</h1>'+(p.theme?'<p>'+esc(p.theme)+'</p>':'')+'</div>'+(shotCount?'<div class="film-progress"><div><span>拍摄进度</span><strong>'+done+' / '+shotCount+' 镜头</strong></div><progress max="100" value="'+progress+'" aria-label="拍摄进度"></progress></div>':'')+'</header>';

 const stepList='<ol class="film-steps">'+steps.map((s,i)=>'<li class="'+(s.done?'is-done':s===next?'is-next':'')+'"><button type="button" data-stage="'+s.stage+'"><span class="film-step-mark">'+(s.done?'✓':number(i))+'</span><span>'+s.label+'</span>'+(s===next?'<small>当前</small>':'')+'</button></li>').join('')+'</ol>';
 const nextPanel='<aside class="film-next"><div class="overview-section-head"><h2>当前任务</h2></div><div class="film-next-action"><h3>'+next.label+'</h3>'+(shotCount?link('继续创作 →',next.stage,'primary film-continue'):'<button type="button" class="primary film-continue" data-action="generate-film">自动生成 →</button>')+'</div>'+stepList+(shotCount&&report.errors.length?'<div class="film-issue">'+link('检查 '+report.errors.length+' 项资源问题','resources')+'</div>':'')+'</aside>';
 const preview=selected?'<iframe class="film-live-frame" title="当前影片三维动画预演" src="./src/film-preview.html"></iframe><div class="film-preview-note">简化场景</div>':'<div class="film-empty-preview"><div class="film-empty-icon" aria-hidden="true"><svg viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="5" y="10" width="38" height="28" rx="4"/><path d="M19 18l12 6-12 6zM5 16h38M12 10v6M36 10v6"/></svg></div><h3>尚未生成分镜</h3><p>'+(p.scenes.length?'':'')+'</p>'+'<button type="button" class="primary" data-action="generate-film">自动生成</button>'+'</div>';
 const script=p.scenes.length?'<div class="film-scenes">'+p.scenes.slice(0,3).map((s,i)=>'<article><span>'+number(i)+'</span><div><strong>'+esc(s.title)+'</strong><p>'+esc(s.action||s.dialogue||'待补充剧情')+'</p></div></article>').join('')+'</div>':'<p class="film-empty-copy">'+esc(p.theme||'暂无剧本')+'</p>'+link('开始故事创作','create','overview-link');
 const blocks=(plan?.blocks||[]).filter(b=>!p.completed.includes(b.shotId)).slice(0,3);
 const plans=blocks.length?'<div class="film-plan-list">'+blocks.map(b=>'<article><time>'+esc(p.days[b.day])+' · '+clock(b.start)+'</time><strong>'+esc(p.scenes.find(s=>s.id===b.sceneId)?.title||'')+'</strong><small>'+esc(p.resources.find(r=>r.id===b.locationId)?.name||'')+'</small></article>').join('')+'</div>':'<p class="film-empty-copy">'+(plan?.status==='feasible'?'待拍镜头已完成。':plan?.status==='unresolved'?'部分镜头尚未找到可行时间。':shotCount?'资源待确认':'待生成')+'</p>'+'';
 const media=assets.length?'<div class="film-media-list">'+assets.slice(-3).reverse().map(x=>'<article><span class="film-file-icon" aria-hidden="true">▤</span><div><strong>'+esc(x.name)+'</strong><small>'+esc(x.type||'本地文件')+' · '+Math.round(x.size/1024)+' KB</small></div></article>').join('')+'</div>':'<p class="film-empty-copy">暂无素材</p>'+'';
 return '<div class="film-overview'+(shotCount?'':' film-draft-empty')+'">'+title+'<div class="film-workspace"><section class="film-storyboard">'+heading('分镜与预演','boards','打开预演 →')+preview+'</section>'+nextPanel+'</div><div class="film-details"><section class="film-summary">'+heading('剧本摘要','script')+script+'</section><section>'+heading('拍摄计划','plan')+plans+'</section><section>'+heading('素材库','assets')+media+'</section></div>'+guide+renderToolDirectory(p,icon)+projects+'</div>';
}

function toolButton(stage,label,detail,icon){return '<button class="workbench-tool" data-action="home-tool" data-id="'+stage+'"><span class="workbench-icon">'+icon(stage)+'</span><span><strong>'+label+'</strong><small>'+detail+'</small></span><span class="tool-arrow" aria-hidden="true">›</span></button>';}
function renderToolDirectory(p,icon){
 const resources=p?.resources||[],scenes=p?.scenes||[],shots=scenes.flatMap(s=>s.shots);
 const groups=[
 ['创作', [['create','故事创作','生成 / 导入剧本'],['script','剧本与角色',scenes.length+' 个场景'],['boards','分镜与三维预演',shots.length+' 个镜头']]],
 ['拍摄',[['resources','影片与资源',resources.length+' 项资源'],['plan','拍摄计划','日期与排期'],['tasks','拍摄清单','镜头执行']]],
 ['后期',[['assets','素材登记',(p?.assets||[]).length+' 项素材'],['cut','影片剪辑','时间轴与字幕']]]
 ];
 return '<section class="panel workbench-directory"><div class="card-head"><h2>创作工具</h2></div><div class="workbench-tool-groups">'+groups.map(([label,tools])=>'<div class="workbench-tool-group"><h3>'+label+'</h3>'+tools.map(x=>toolButton(...x,icon)).join('')+'</div>').join('')+'</div></section>';
}
function renderWorkbench(p,projects,icon,composer){
 const create=p?'<section class="panel home-intro"><h2>新建微电影</h2><div class="home-target"><strong>'+esc(p.title)+'</strong><small>'+esc(p.theme||'尚未生成')+'</small></div><button class="primary" data-action="generate-film">填写问卷 · 自动生成</button></section>':'';
 const flow=[['create','故事与剧本','自动生成'],['script','角色与场景','审核剧本'],['boards','分镜预演','三维动画'],['plan','拍摄计划','确认资源'],['tasks','实际拍摄','执行清单'],['cut','后期剪辑','剪辑与字幕']];
 return '<div class="film-overview home-workbench"><header class="film-heading"><h1>影片工作台</h1></header><div class="home-workbench-grid">'+(composer||create)+'<section class="panel home-status"><div class="card-head"><h2>当前项目</h2></div><strong>'+esc(p?.title||'未创建')+'</strong><div class="home-counts"><div><b>'+(p?.characters.length||0)+'</b><small>角色</small></div><div><b>'+(p?.scenes.length||0)+'</b><small>场景</small></div><div><b>'+(p?.resources.length||0)+'</b><small>资源</small></div></div></section><section class="panel home-flow"><div class="card-head"><h2>创作流程</h2></div>'+flow.map((x,i)=>'<button class="home-flow-row" data-action="home-tool" data-id="'+x[0]+'"><span class="home-flow-number">'+String(i+1).padStart(2,'0')+'</span><strong>'+x[1]+'</strong><small>'+x[2]+'</small><span aria-hidden="true">›</span></button>').join('')+'</section>'+renderToolDirectory(p,icon)+projects+'</div></div>';
}
