const glyphs = {
 library:'M3 5h7l2 2h9v12H3z', script:'M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5',
 board:'M3 4h18v16H3z M3 10h18 M10 10v10', stage:'M3 6h12v12H3z M15 10l6-4v12l-6-4',
 shoot:'M4 6h16v15H4z M8 3v6 M16 3v6 M4 12h16',cut:'M3 6h18v12H3z M8 6v12 M15 6v12',
 fold:'M3 4h18v16H3z M9 4v16 M16 9l-3 3 3 3', plus:'M12 4v16 M4 12h16',
 form:'M5 3h14v18H5z M8 8h8 M8 12h5', arrow:'M4 12h15 M14 6l6 6-6 6',
 edit:'M4 20l5-1L20 8l-4-4L5 15z M13 7l4 4',play:'M7 4l13 8-13 8z',pause:'M8 4v16 M16 4v16',
 close:'M5 5l14 14 M19 5L5 19', list:'M3 6h18 M3 12h18 M3 18h18', grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'
};
function icon(key){return '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[key]+'"/></svg>'}
const navKeys=['library','script','board','stage','shoot','cut'];
let shownPage=-1,shownProject=null;
// 切换页面时释放预演资源并取消过期分镜任务。
function render(){
 const changed=page!==shownPage||project()!==shownProject;
 if(page===3&&!changed&&document.querySelector("#canvas"))return;
 if(shownPage===3)disposeStage();
 if(shownPage===2&&page!==2)window.cancelStoryboard?.();
 shownPage=page;shownProject=project();
 const p=project(), names=['我的项目',...pages.slice(1)];
 document.body.dataset.page=page;
 $('#rail').innerHTML='<div class="brand" aria-label="星叙工坊 · 简单制作微电影"><div class="brand-row"><img src="./xingxu-icon.webp" alt="" width="36" height="36"><span>星叙工坊</span></div><div class="brand-tagline">简单制作微电影</div></div><nav><button title="项目库" aria-label="项目库" class="'+(!page?'active':'')+'" onclick="go(0)">'+icon('library')+'<span>项目库</span></button>'+(page?'<div class="rail-project" aria-hidden="true"></div>'+names.slice(1).map((n,j)=>'<button title="'+n+'" aria-label="'+n+'" class="'+(page===j+1?'active':'')+'" onclick="go('+(j+1)+')">'+icon(navKeys[j+1])+'<span>'+n+'</span></button>').join(''):'')+'</nav><button class="fold" aria-label="切换侧栏" title="切换侧栏" onclick="toggleRail()">'+icon('fold')+'<span>'+ (document.body.classList.contains('slim')?'展开侧栏':'收起侧栏') +'</span></button>';
 $('#heading').textContent=names[page];$('#context').textContent=page?p.title:'';
 $('#header-action').innerHTML=page?'':'<button class="primary" onclick="newProjectDialog()">'+icon('plus')+' 新建项目</button>';
 $('#view').innerHTML=page===0?home():p.shots.length?[null,scriptView,board,preview,shoot,cut][page]():emptyView();
 if(changed&&!matchMedia("(prefers-reduced-motion:reduce)").matches)$("#view").animate([{opacity:.3,transform:"translateY(5px)"},{opacity:1,transform:"none"}],{duration:180});
 if(page===3&&p.shots.length)mountStage();if(page===2){bindDrag();window.refreshStoryboard?.();}
}
function toggleRail(){document.body.classList.toggle('slim');localStorage.setItem('n2s-rail',document.body.classList.contains('slim')?'1':'0');const el=$('#rail .fold span');if(el)el.textContent=document.body.classList.contains('slim')?'展开侧栏':'收起侧栏'}
if(localStorage.getItem('n2s-rail')==='1')document.body.classList.add('slim');
function shotEditor(s){
 return '<form id="editor" class="panel inspector" onsubmit="editShot(event)"><div class="row"><h3>镜头属性</h3><button type="button" aria-label="收起属性" onclick="sel=null;render()">'+icon('close')+'</button></div>'+
 input('标题','title',s.title)+input('景别','size',s.size)+input('时长（秒）','seconds',s.seconds,'number','min="1" max="600"')+area('动作','note',s.note)+area('对白','line',s.line)+
 '<footer><button class="primary">保存</button><span><button type="button" onclick="move(-1)">前移</button> <button type="button" onclick="move(1)">后移</button></span></footer></form>'
}
let outlineOpen=true;
function scriptView(){
 const p=project(),selected=p.shots.find(s=>s.id===sel),sceneTitle=id=>p.doc.scenes.find(sc=>sc.id===id)?.title||'场景';
 const chapters=p.shots.filter((s,i)=>!i||p.shots[i-1].scene!==s.scene);
 return '<div class="reading"><details class="outline" '+(outlineOpen?'open':'')+' ontoggle="outlineOpen=this.open"><summary>场景目录</summary>'+chapters.map(s=>btn(esc(sceneTitle(s.scene)),"document.getElementById(\'shot-"+s.id+"\').scrollIntoView({block:\'center\'})")).join('')+'</details><div class="manuscript '+(selected?'split':'')+'"><div class="paper"><h2>'+esc(p.title)+'</h2><p>'+esc(p.idea)+'</p><small>'+esc(p.location)+' · '+esc(p.doc.characters.map(c=>c.name).join('、'))+'</small>'+p.shots.map((s,i)=>'<article id="shot-'+s.id+'">'+(chapters.includes(s)?'<h3>'+esc(sceneTitle(s.scene))+'</h3>':'')+'<div class="row"><b>'+String(i+1).padStart(2,'0')+'　'+esc(s.title)+'</b><button class="context-edit ghost" aria-label="编辑镜头" title="编辑镜头" onclick="sel='+s.id+';render()">'+icon('edit')+' 编辑</button></div><p>'+esc(s.note)+'</p>'+(s.line?'<blockquote>'+esc(s.line)+'</blockquote>':'')+'</article>').join('')+'</div>'+(selected?shotEditor(selected):'')+'</div></div>'
}
// 固定图像区域，避免加载时布局跳动。
function shotCard(s,i){
 return '<button draggable="true" data-index="'+i+'" data-source="'+esc(s.source)+'" class="card shot '+(s.id===sel?'selected':'')+'" onclick="sel='+s.id+';render()"><div class="thumb" data-state="loading"><img alt="三维分镜" hidden><span class="render-state">等待渲染</span><span class="shot-number">'+String(i+1).padStart(2,'0')+'</span><span class="shot-edit">'+icon('edit')+' 编辑</span></div><section><div class="row shot-meta"><small>'+esc(s.size)+'</small><time>'+s.seconds+' s</time></div><h3>'+esc(s.title)+'</h3><p>'+esc(s.note)+'</p><blockquote class="'+(!s.line?'no-line':'')+'">'+esc(s.line||'—')+'</blockquote></section></button>'
}
function board(){
 const shots=project().shots,s=shots.find(x=>x.id===sel);
 return '<div class="toolbar"><div class="board-tools"><b>'+shots.length+' 个镜头</b><div class="choice">'+btn(icon('grid')+' 网格','list=false;render()',list?'':'active')+btn(icon('list')+' 镜头表','list=true;render()',list?'active':'')+'</div><span id="board-render-status" role="status" aria-live="polite"></span>'+btn('重新渲染','refreshStoryboard(true)','ghost')+'</div><label>卡片尺寸 <input aria-label="卡片尺寸" type="range" min="190" max="390" value="'+card+'" oninput="card=this.value;document.querySelector(\'#board\').style.setProperty(\'--card\',card+\'px\')"></label></div><div class="'+(s?'split':'')+'"><div id="board" class="grid '+(list?'list':'')+'" style="--card:'+card+'px">'+shots.map(shotCard).join('')+'</div>'+(s?shotEditor(s):'')+'</div>'
}
// 拖动索引对应项目镜头顺序。
function bindDrag(){
 document.querySelectorAll('.shot').forEach(el=>{
  el.ondragstart=()=>drag=+el.dataset.index;
  el.ondragover=e=>{e.preventDefault();el.dataset.insert=drag<+el.dataset.index?'after':'before'};
  el.ondragleave=()=>delete el.dataset.insert;
  el.ondragend=()=>document.querySelectorAll('[data-insert]').forEach(n=>delete n.dataset.insert);
  el.ondrop=e=>{e.preventDefault();reorder(drag,+el.dataset.index)}
 })
}
// 使用核心排期结果构建拍摄面板。
function shoot(){
 const p=project(),{status,report,blocks,unscheduled}=planFor(p);
 const clock=n=>[Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':');
 const issues=[...report.errors,...report.warnings,...unscheduled];
 const agenda=blocks.map(b=>'<li><time>'+clock(b.start)+'–'+clock(b.end)+'</time><div><b>'+esc(p.shots.find(s=>s.source===b.shotId).title)+'</b><small>'+esc(p.doc.days[b.day])+' · '+esc(p.doc.resources.find(r=>r.id===b.locationId)?.name)+'</small></div></li>').join('');
 const budget=p.doc.resources.map((r,i)=>'<label>'+esc(r.name)+'（元）<input type="number" min="0" step=".01" value="'+(r.cost??'')+'" onchange="project().doc.resources['+i+'].cost=this.value===\'\'?null:Math.max(0,+this.value);save();render()"></label>').join('');
 return '<div class="production"><div class="production-main"><section class="panel agenda"><div class="row"><h2>拍摄日程</h2><small>'+({invalid:'条件待确认',feasible:'可执行',unresolved:'部分待安排'}[status])+'</small></div><ul>'+agenda+'</ul>'+(issues.length?'<details '+(!blocks.length?'open':'')+'><summary>排期提示</summary>'+issues.map(x=>'<p>'+esc(x.message||x.reason)+'</p>').join('')+'</details>':'')+'</section><section class="panel"><h3>拍摄清单</h3>'+p.shots.map((s,i)=>'<label class="check"><input type="checkbox" '+(s.done?'checked':'')+' onchange="project().shots['+i+'].done=this.checked;save()">镜 '+(i+1)+'　'+esc(s.title)+'</label>').join('')+'</section></div><div class="production-info"><section class="panel"><h3>场景与人员</h3><p>'+esc(p.location)+'</p><small>'+esc(p.doc.characters.map(c=>c.name).join('、'))+' · '+esc(p.equip)+'</small><details><summary>资源详情</summary><p>'+esc(p.doc.resources.map(r=>r.name).join('、'))+'</p>'+btn('确认拍摄时段可用','confirmWindows()')+'</details></section><section class="panel"><h3>拍摄预算</h3><p>¥ '+p.budget+'　<small>资源费用 '+(report.cost===null?'待确认':'¥ '+report.cost)+'</small></p><details><summary>编辑资源费用</summary>'+budget+'</details></section><section class="panel"><h3>素材清单</h3><input type="file" multiple accept="video/*,image/*,audio/*" onchange="project().files=[...new Set([...(project().files||[]),...Array.from(this.files,f=>f.name)])];save();render()"><p>'+esc((p.files||[]).join(' · '))+'</p></section></div></div>'
}
