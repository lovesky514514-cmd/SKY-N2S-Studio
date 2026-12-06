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
 const guide='<div class="film-creation-guide"><button type="button" class="overview-link" data-action="generate-film">调整创作条件</button></div>';
 const title='<header class="film-heading"><div><h1>'+esc(p.title)+'</h1>'+(p.theme?'<p>'+esc(p.theme)+'</p>':'')+'</div>'+(shotCount?'<div class="film-progress"><div><span>拍摄进度</span><strong>'+done+' / '+shotCount+' 镜头</strong></div><progress max="100" value="'+progress+'" aria-label="拍摄进度"></progress></div>':'')+'</header>';

 const stepList='<ol class="film-steps">'+steps.map((s,i)=>'<li class="'+(s.done?'is-done':s===next?'is-next':'')+'"><button type="button" data-stage="'+s.stage+'"><span class="film-step-mark">'+(s.done?'✓':number(i))+'</span><span>'+s.label+'</span>'+(s===next?'<small>当前</small>':'')+'</button></li>').join('')+'</ol>';
 const nextPanel='<aside class="film-next"><div class="overview-section-head"><h2>当前任务</h2></div><div class="film-next-action"><h3>'+next.label+'</h3>'+(shotCount?link('继续创作 →',next.stage,'primary film-continue'):'<button type="button" class="primary film-continue" data-action="generate-film">自动生成 →</button>')+'</div>'+stepList+(shotCount&&report.errors.length?'<div class="film-issue">'+link('检查 '+report.errors.length+' 项资源问题','resources')+'</div>':'')+'</aside>';
 const preview=selected?'<iframe class="film-live-frame" title="当前影片三维动画预演" src="./src/film-preview.html"></iframe><div class="film-preview-note">简化场景</div>':'<div class="film-empty-preview"><div class="film-empty-icon" aria-hidden="true"><svg viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="5" y="10" width="38" height="28" rx="4"/><path d="M19 18l12 6-12 6zM5 16h38M12 10v6M36 10v6"/></svg></div><h3>尚未生成分镜</h3><p>'+(p.scenes.length?'':'')+'</p>'+'<button type="button" class="primary" data-action="generate-film">自动生成</button>'+'</div>';
 const script=p.scenes.length?'<div class="film-scenes">'+p.scenes.slice(0,3).map((s,i)=>'<article><span>'+number(i)+'</span><div><strong>'+esc(s.title)+'</strong><p>'+esc(s.action||s.dialogue||'待补充剧情')+'</p></div></article>').join('')+'</div>':'<p class="film-empty-copy">'+esc(p.theme||'暂无剧本')+'</p>'+link('开始故事创作','create','overview-link');
 const blocks=(plan?.blocks||[]).filter(b=>!p.completed.includes(b.shotId)).slice(0,3);
 const plans=blocks.length?'<div class="film-plan-list">'+blocks.map(b=>'<article><time>'+esc(p.days[b.day])+' · '+clock(b.start)+'</time><strong>'+esc(p.scenes.find(s=>s.id===b.sceneId)?.title||'')+'</strong><small>'+esc(p.resources.find(r=>r.id===b.locationId)?.name||'')+'</small></article>').join('')+'</div>':'<p class="film-empty-copy">'+(plan?.status==='feasible'?'待拍镜头已完成。':plan?.status==='unresolved'?'部分镜头尚未找到可行时间。':shotCount?'资源待确认':'待生成')+'</p>'+'';
 const media=assets.length?'<div class="film-media-list">'+assets.slice(-3).reverse().map(x=>'<article><span class="film-file-icon" aria-hidden="true">▤</span><div><strong>'+esc(x.name)+'</strong><small>'+esc(x.type||'本地文件')+' · '+Math.round(x.size/1024)+' KB</small></div></article>').join('')+'</div>':'<p class="film-empty-copy">暂无素材</p>'+'';
 return '<div class="film-overview film-active-overview">'+title+'<div class="film-workspace"><section class="film-storyboard">'+heading('分镜与预演','boards','打开预演 →')+preview+'</section>'+nextPanel+'</div><details class="film-extra panel"><summary>影片详情</summary><div class="film-details"><section class="film-summary">'+heading('剧本摘要','script')+script+'</section><section>'+heading('拍摄计划','plan')+plans+'</section><section>'+heading('素材库','assets')+media+'</section></div>'+guide+'</details>'+projects+'</div>';
}

function renderWorkbench(p,projects,icon,composer){
 const create=p?'<section class="panel home-intro"><h2>开始创作</h2><div class="home-target"><strong>'+esc(p.title)+'</strong>'+(p.theme?'<small>'+esc(p.theme)+'</small>':'')+'</div><button class="primary" data-action="generate-film">填写问卷 →</button></section>':'';
 const flow=[['01','确定拍摄条件','人数、场地与设备'],['02','自动生成方案','故事、对白与分镜'],['03','预演与拍摄','观看三维动画，确认计划']];
 return '<div class="film-overview home-workbench"><header class="film-heading"><h1>影片工作台</h1></header><div class="home-workbench-grid">'+(composer||create)+'<section class="panel home-status"><div class="card-head"><h2>创作方向</h2></div>'+(p?'<span class="home-current-title">'+esc(p.title)+'</span>':'')+'<ol class="home-inspiration">'+flow.map(([n,t,d])=>'<li><span class="home-flow-number">'+n+'</span><div><strong>'+t+'</strong><small>'+d+'</small></div></li>').join('')+'</ol></section>'+projects+'</div></div>';
}
