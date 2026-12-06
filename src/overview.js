import { schedule, validate } from './core.js';
import { defaultBlocking, validBlocking } from './board-editor.js';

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

// Read-only top-down composition uses the real stored blocking data. Default
// positions are explicitly identified; no fabricated frame or media thumbnail.
function composition(p,entry,compact=false){
 const {s,sh}=entry;
 const saved=validBlocking(sh.blocking);
 const objects=saved?sh.blocking:defaultBlocking(s.characterIds.map(id=>p.characters.find(c=>c.id===id)).filter(Boolean));
 const nodes=objects.map(o=>{
  const x=36+o.x*5.68,y=24+o.y*3.12;
  const color={camera:'#a7d9ed',actor:'#e5d1a3',prop:'#b4c8af',light:'#f2dfa4'}[o.type];
  const glyph=o.type==='camera'?'<rect x="-13" y="-8" width="26" height="16" rx="3"/><path d="M-6 -8 L0 -17 L6 -8" fill="none" stroke="'+color+'" stroke-width="2"/>':o.type==='actor'?'<circle r="11"/><path d="M0 -16v-7" stroke="'+color+'" stroke-width="2"/>':o.type==='prop'?'<rect x="-8" y="-8" width="16" height="16" rx="2"/>':'<path d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3Z"/>';
  return '<g transform="translate('+x+' '+y+')"><g transform="rotate('+o.angle+')" fill="'+color+'">'+glyph+'</g>'+(!compact?'<text y="27" text-anchor="middle" fill="#f0f2f2" font-size="11">'+esc(o.label.slice(0,14))+'</text>':'')+'</g>';
 }).join('');
 const grid=Array.from({length:15},(_,i)=>'<path d="M'+(40+i*40)+' 24V336"/>').join('')+Array.from({length:8},(_,i)=>'<path d="M36 '+(24+i*44)+'H604"/>').join('');
 return '<svg viewBox="0 0 640 360" role="img" aria-label="'+esc(shotLabel(sh))+'机位与走位预览" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="360" fill="#20282d"/><g stroke="#354349" stroke-width="1">'+grid+'</g><rect x="36" y="24" width="568" height="312" rx="2" stroke="#647279" stroke-width="1" fill="none"/><path d="M320 24V336M36 180H604" stroke="#617078" stroke-dasharray="4 6" opacity=".65"/>'+nodes+'</svg>';
}

export function renderFilmOverview(p,selectedId=''){
 const {entries,selected,shotCount,done,steps,next,plan,report}=overviewState(p,selectedId);
 const assets=Array.isArray(p.assets)?p.assets:[];
 const progress=shotCount?Math.round(done/shotCount*100):0;
 const title='<header class="film-heading"><div><div class="film-kicker">当前影片</div><h1>'+esc(p.title)+'</h1>'+(p.theme?'<p>'+esc(p.theme)+'</p>':'')+'</div><div class="film-progress"><div><span>拍摄进度</span><strong>'+(shotCount?done+' / '+shotCount+' 镜头':'尚未制作分镜')+'</strong></div><progress max="100" value="'+progress+'" aria-label="拍摄进度"></progress></div></header>';
 const stepList='<ol class="film-steps">'+steps.map((s,i)=>'<li class="'+(s.done?'is-done':s===next?'is-next':'')+'"><button type="button" data-stage="'+s.stage+'"><span class="film-step-mark">'+(s.done?'✓':number(i))+'</span><span>'+s.label+'</span>'+(s===next?'<small>当前</small>':'')+'</button></li>').join('')+'</ol>';
 const nextPanel='<aside class="film-next"><div class="overview-section-head"><h2>当前任务</h2></div><div class="film-next-action"><h3>'+next.label+'</h3>'+link('继续创作 →',next.stage,'primary film-continue')+'</div>'+stepList+(shotCount&&report.errors.length?'<div class="film-issue">'+link('检查 '+report.errors.length+' 项资源问题','resources')+'</div>':'')+'</aside>';
 const preview=selected?'<div class="film-monitor">'+composition(p,selected)+'<span class="film-monitor-label">'+(validBlocking(selected.sh.blocking)?'已保存走位':'默认走位')+' · 俯视</span><span class="film-monitor-counter">'+number(entries.indexOf(selected))+' / '+String(shotCount).padStart(2,'0')+'</span></div><div class="film-shot-caption"><div><strong>'+esc(selected.s.title)+' · '+esc(shotLabel(selected.sh))+'</strong><p>'+esc(selected.sh.note||selected.s.action||'')+'</p></div><span>'+esc(selected.sh.seconds)+'s</span></div><div class="film-strip" aria-label="选择镜头">'+entries.map((entry,i)=>'<button type="button" class="film-thumb" data-action="overview-shot" data-id="'+esc(entry.sh.id)+'" aria-pressed="'+(entry===selected)+'" title="'+esc(entry.s.title+' · '+shotLabel(entry.sh))+'">'+composition(p,entry,true)+'<span>'+number(i)+' · '+esc(shotLabel(entry.sh))+'</span></button>').join('')+'</div>':'<div class="film-empty-preview"><div class="film-empty-icon" aria-hidden="true"><svg viewBox="0 0 48 48" width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="5" y="10" width="38" height="28" rx="4"/><path d="M19 18l12 6-12 6zM5 16h38M12 10v6M36 10v6"/></svg></div><h3>让故事变成第一个镜头</h3><p>'+(p.scenes.length?'为已有场景添加镜头，开始构图与预演。':'先写下故事和场景，再制作分镜。')+'</p>'+link(p.scenes.length?'添加镜头':'编写剧本',p.scenes.length?'boards':'script','primary')+'</div>';
 const script=p.scenes.length?'<div class="film-scenes">'+p.scenes.slice(0,3).map((s,i)=>'<article><span>'+number(i)+'</span><div><strong>'+esc(s.title)+'</strong><p>'+esc(s.action||s.dialogue||'待补充剧情')+'</p></div></article>').join('')+'</div>':'<p class="film-empty-copy">'+esc(p.theme||'还没有剧本。')+'</p>'+link('开始故事创作','create','overview-link');
 const blocks=(plan?.blocks||[]).filter(b=>!p.completed.includes(b.shotId)).slice(0,3);
 const plans=blocks.length?'<div class="film-plan-list">'+blocks.map(b=>'<article><time>'+esc(p.days[b.day])+' · '+clock(b.start)+'</time><strong>'+esc(p.scenes.find(s=>s.id===b.sceneId)?.title||'')+'</strong><small>'+esc(p.resources.find(r=>r.id===b.locationId)?.name||'')+'</small></article>').join('')+'</div>':'<p class="film-empty-copy">'+(plan?.status==='feasible'?'待拍镜头已完成。':plan?.status==='unresolved'?'部分镜头尚未找到可行时间。':shotCount?'完善资源后即可生成拍摄计划。':'完成分镜后安排拍摄。')+'</p>'+link('查看拍摄计划','plan');
 const media=assets.length?'<div class="film-media-list">'+assets.slice(-3).reverse().map(x=>'<article><span class="film-file-icon" aria-hidden="true">▤</span><div><strong>'+esc(x.name)+'</strong><small>'+esc(x.type||'本地文件')+' · '+Math.round(x.size/1024)+' KB</small></div></article>').join('')+'</div>':'<p class="film-empty-copy">登记拍摄的视频、音频和图片。</p>'+link('添加素材','assets');
 return '<div class="film-overview">'+title+'<div class="film-workspace"><section class="film-storyboard">'+heading('分镜与预演','boards','打开预演 →')+preview+'</section>'+nextPanel+'</div><div class="film-details"><section class="film-summary">'+heading('剧本摘要','script')+script+'</section><section>'+heading('拍摄计划','plan')+plans+'</section><section>'+heading('素材库','assets')+media+'</section></div></div>';
}
