Object.assign(glyphs,{
 trash:'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',
 check:'M4 12l5 5L20 6', reel:'M3 4h18v16H3z M3 8h18 M7 4l3 4 M14 4l3 4',
 back:'M20 12H4 M11 5l-7 7 7 7'
});
const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function toast(text){
 let el=$('#toast');if(!el){el=document.createElement('div');el.id='toast';el.setAttribute('role','status');document.body.append(el)}
 clearTimeout(el.timeout);el.textContent=text;el.hidden=false;el.timeout=setTimeout(()=>el.hidden=true,2400);
}
// 关闭动画结束后再关闭对话框。
async function dismissModal(){
 const m=$('#modal');if(!m.open)return;
 if(!reduced())await m.animate([{opacity:1},{opacity:0,transform:'translateY(4px)'}],{duration:150}).finished;
 if(m.open)m.close()
}
function newProjectDialog(){
 const modal=$('#modal');modal.innerHTML='<div class="sheet create-picker"><div class="row"><h2>新建项目</h2><button class="ghost" aria-label="关闭" onclick="dismissModal()">'+icon('close')+'</button></div><button class="creation-choice" onclick="dismissModal().then(()=>wizard())"><span class="choice-icon">'+icon('form')+'</span><span><b>引导创作</b><small>根据拍摄条件生成剧本与分镜</small></span>'+icon('arrow')+'</button><button class="creation-choice" onclick="dismissModal().then(()=>blankDialog())"><span class="choice-icon neutral">'+icon('plus')+'</span><span><b>空白项目</b><small>从已有项目导入或填写创作条件</small></span>'+icon('arrow')+'</button></div>';modal.showModal()
}
function home(){
 const items=db.projects.slice(1),draftExists=readDraft(null);
 return '<div class="library-page"><div class="launch-grid"><section class="sample-hero guide-hero"><img alt="" src="'+plates[5]+'"><div class="hero-content"><h2>开始你的影片</h2><p>填写拍摄条件，生成可编辑的剧本与分镜。</p>'+btn((draftExists?'继续创作引导':'开始创作引导')+' '+icon('arrow'),'wizard()','hero-button')+'</div></section><section class="launch-card blank-launch"><div class="launch-icon neutral">'+icon('plus')+'</div><div><h3>空白项目</h3><p>从零开始，或导入已有项目。</p></div>'+btn('新建空白项目 '+icon('arrow'),'blankDialog()','secondary')+'</section></div><section class="recent"><div class="library-head"><h2>项目 <span class="count">'+(items.length+1)+'</span></h2></div><div class="project-grid">'+items.map((p,i)=>projectTile(p,i+1)).reverse().join('')+sampleTile()+'</div></section></div>'
}
function sampleTile(){
 return '<article class="film-tile sample-tile"><button class="open-film" onclick="openProject(0,2)" aria-label="体验完整项目"><div class="film-cover"><img alt="" src="'+plates[0]+'"><span class="cover-label">示例影片</span></div><section><h3>'+esc(db.projects[0].title)+'</h3><span class="open-label">打开分镜 '+icon('arrow')+'</span></section></button><div class="film-actions"><span class="sample-lock">'+icon('reel')+' 内置示例</span></div></article>'
}
function projectTile(p,i){
 const s=p.shots[0],cover=s&&(s.still||blockingPlates[s.id%4]);
 return '<article class="film-tile" data-project="'+i+'"><button class="open-film" onclick="openProject('+i+')" aria-label="'+esc('打开项目 '+p.title)+'"><div class="film-cover">'+(cover?'<img src="'+cover+'" alt="">':icon('reel'))+'<span class="cover-label">'+(s?p.shots.length+' 个镜头':'空白项目')+'</span></div><section><h3>'+esc(p.title)+'</h3><span class="open-label">打开项目 '+icon('arrow')+'</span></section></button><div class="film-actions"><button class="ghost" aria-label="重命名 '+esc(p.title)+'" title="重命名" onclick="manageProject('+i+',false)">'+icon('edit')+'</button><button class="danger-text" aria-label="删除 '+esc(p.title)+'" title="删除项目" onclick="manageProject('+i+',true)">'+icon('trash')+' 删除</button></div></article>'
}
// 内置示例不允许重命名或删除。
function manageProject(index,remove){
 const target=db.projects[index];if(index<=0||!target)return;
 const modal=$('#modal');modal.innerHTML='<form class="sheet manage"><h2>'+(remove?'删除项目？':'重命名项目')+'</h2>'+(remove?'<p>「'+esc(target.title)+'」及其剧本、分镜和剪辑记录将从本机移除。</p>':input('项目名称','title',target.title,'text','maxlength="100"'))+'<footer><button type="button" class="secondary" onclick="dismissModal()">取消</button><button class="'+(remove?'danger':'primary')+'">'+icon(remove?'trash':'check')+(remove?'删除项目':'保存名称')+'</button></footer></form>';
 modal.showModal();const form=modal.querySelector('form');form.onsubmit=async e=>{
  e.preventDefault();const i=db.projects.indexOf(target);if(i<=0)return;
  if(remove){
   $('#view').inert=true;
   const active=project();const key=target.guideKey;db.projects.splice(i,1);pid=db.projects.indexOf(active);sel=null;
   if(key)localStorage.removeItem('n2s-guide-'+key);
   for(const {id} of target.edit||[]){if(localMedia.has(id)){URL.revokeObjectURL(localMedia.get(id).url);localMedia.delete(id)}if(selectedMedia===id)selectedMedia=null}
  }else{const name=form.elements.title.value.trim();if(!name)return;target.title=name;target.doc.title=name}
  save();await dismissModal();const tile=document.querySelector('[data-project="'+i+'"]');
  if(remove&&tile&&!reduced())await tile.animate([{opacity:1},{opacity:0,transform:'scale(.97)'}],{duration:160}).finished;
  $('#view').inert=false;render();toast(remove?'项目已删除':'项目名称已保存')
 }
}
function emptyView(){
 const labels=['剧本','分镜','三维预演','拍摄','剪辑'];
 return '<section class="empty-film"><div class="empty-intro"><span class="launch-icon">'+icon('reel')+'</span><h2>开始你的影片</h2><p>先填写创作条件，工作室会生成可编辑的剧本与分镜。</p><div class="empty-actions">'+btn(icon('form')+' 填写创作问卷','wizard(pid)','primary')+'<label class="import secondary">导入项目<input type="file" accept=".json" onchange="importProject(this.files[0])"></label></div></div><ol class="creation-flow">'+labels.map((n,i)=>'<li class="'+(i===0?'current':'')+'"><span>'+icon(navKeys[i+1])+'</span><b>'+n+'</b><small>'+(i===0?'从这里开始':'待开始')+'</small></li>').join('')+'</ol></section>'
}
