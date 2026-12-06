import { generateFilm } from './film-generator.js';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Date().toLocaleDateString('sv-SE');
const field=(label,name,value,type='text',attrs='')=>'<label class="film-q-field">'+label+'<input type="'+type+'" name="'+name+'" value="'+esc(value)+'" '+attrs+'></label>';
const area=(label,name,value,placeholder='')=>'<label class="film-q-field">'+label+'<textarea name="'+name+'" rows="2" placeholder="'+esc(placeholder)+'">'+esc(value)+'</textarea></label>';
export function openFilmQuestionnaire({theme='',project=null,onGenerate}){
 if(document.getElementById('film-questionnaire'))return;
 const resources=project?.resources||[],forType=type=>resources.filter(r=>r.type===type).map(r=>r.name+(r.cost===null?'':' | '+r.cost)).join('\n');
 const dialog=document.createElement('dialog');dialog.id='film-questionnaire';dialog.className='film-questionnaire';dialog.setAttribute('aria-labelledby','film-q-title');
 const genre=project?.generation?.genre||'youth';
 const genreChoices=[['warm','温情','人与人之间的故事'],['youth','青春','成长与校园生活'],['suspense','悬疑','线索与剧情反转'],['comedy','轻喜剧','轻松有趣的日常']];
 const count=Math.min(6,Math.max(1,resources.filter(r=>r.type==='actor').length||2));
 const pick=(group,value,label,active)=>'<button type="button" data-q-pick="'+group+'" data-value="'+value+'" aria-pressed="'+active+'">'+label+'</button>';
 dialog.innerHTML='<form novalidate><div class="film-q-heading"><strong class="film-q-brand">SKY N2S Studio</strong><button type="button" data-q-close aria-label="关闭问卷">跳过引导</button></div><div class="film-q-layout"><aside class="film-q-visual" aria-label="创作流程"><div class="q-visual-content"><span class="q-visual-count" data-q-visual-count>01 / 03</span><h2 data-q-visual-title></h2><p data-q-visual-copy></p><div class="q-visual-art" data-q-art></div></div><div class="q-visual-foot"><span class="q-model-dot"></span> 本地生成 · 无需 API Key</div></aside><div class="film-q-body"><div class="film-q-progress" aria-label="问卷步骤"><span></span><span></span><span></span></div><h2 id="film-q-title" class="film-q-title">想拍一部怎样的电影？</h2>'+
 '<section data-q-step><p class="film-q-help">选一个方向，没有具体故事也可以继续。</p><div class="q-choice-grid" aria-label="影片类型">'+genreChoices.map(([v,label,desc])=>pick('genre',v,'<strong>'+label+'</strong><small>'+desc+'</small>',genre===v)).join('')+'</div><select class="sr-only" name="genre" aria-label="影片类型" tabindex="-1">'+genreChoices.map(([v,l])=>'<option value="'+v+'" '+(genre===v?'selected':'')+'>'+l+'</option>').join('')+'</select>'+area('故事想法（选填）','theme',theme||project?.theme||'','例如：毕业前最后一次见面')+'<div class="film-q-two">'+field('片名（选填）','title',project?.title==='未命名影片'?'':project?.title||'')+field('成片时长（秒）','duration',project?.targetSeconds||180,'number','min="30" max="900" required')+'</div><div class="film-q-picks q-duration">'+[60,120,180,300].map(n=>pick('duration',String(n),n/60+' 分钟',Number(project?.targetSeconds||180)===n)).join('')+'</div></section>'+
 '<section data-q-step hidden><p class="film-q-help">按现有人员和场地生成，不要求专业设备。</p>'+field('可出演人数（1–6 人）','count',count,'number','min="1" max="6" required')+'<div class="film-q-picks q-count">'+[1,2,3,4,5,6].map(n=>pick('count',String(n),n+' 人',count===n)).join('')+'</div>'+area('可用场地','locations',forType('location'),'也可以手动输入其他地点')+'<div class="film-q-picks" aria-label="常用场地">'+['教室','走廊','宿舍','操场','校园长椅'].map(v=>'<button type="button" data-q-place="'+v+'" aria-pressed="false">'+v+'</button>').join('')+'</div>'+area('拍摄设备','devices',forType('equipment')||'手机','例如：手机 | 0')+'<details class="q-optional"><summary>补充演员姓名与道具（选填）</summary>'+area('演员姓名','names',forType('actor'),'每行一个，可填 名字 | 成本')+area('道具','props',forType('prop'),'每行一个，可附成本')+'</details></section>'+
 '<section data-q-step hidden><p class="film-q-help">条件尚未确认也能先生成三维草稿。</p>'+field('总预算（元）','budget',project?.budget??0,'number','min="0" step=".01" required')+area('可拍摄日期','dates',project?.days?.join('\n')||today(),'每行一个 YYYY-MM-DD')+'<div class="film-q-two">'+field('开始时间','start','13:00','time','required')+field('结束时间','end','17:00','time','required')+'</div><details class="q-optional"><summary>成本与资源授权</summary><label class="film-q-check"><input name="zeroActors" type="checkbox">未填写成本的演员免费参与</label><label class="film-q-check"><input name="confirmed" type="checkbox">上述资源的权限和可用时间均已确认</label></details><div class="q-result-summary"><strong>即将生成</strong><span data-q-summary></span><small>未确认的费用与资源会保留待确认状态。</small></div></section><p class="film-q-error" role="alert" hidden></p></div></div><div class="film-q-footer"><span data-q-count>1 / 3</span><div class="q-footer-actions"><button type="button" data-q-back>上一步</button><button type="button" class="primary" data-q-next>下一步 →</button><button type="submit" class="primary" data-q-submit hidden>自动生成影片方案 →</button></div></div></form>';
 document.body.append(dialog);const f=dialog.querySelector('form'),sections=[...f.querySelectorAll('[data-q-step]')],error=f.querySelector('.film-q-error');let step=0;
 const guides=[
 {title:'从一个想法，到一部电影',copy:'选定方向，系统替你完成故事和剧本。',question:'想拍一部怎样的电影？',cards:[['01','故事创意','选择主题与风格'],['02','结构化剧本','自动生成角色、动作和对白'],['03','镜头语言','自动拆分分镜']]},
 {title:'用手头的资源，拍得出来',copy:'根据现有演员和地点安排剧情。',question:'你有哪些拍摄条件？',cards:[['01','演员','匹配三维角色'],['02','场地','匹配三维场景'],['03','设备','约束拍摄方案']]},
 {title:'先预演，再正式开拍',copy:'生成后可以直接观看三维动画，并按计划执行。',question:'安排预算和拍摄时间',cards:[['01','三维预演','骨骼动画与摄影机'],['02','拍摄计划','检查预算与可用时间'],['03','拍摄与剪辑','按镜头完成影片']]}
 ];
 const syncPicks=()=>{for(const button of f.querySelectorAll('[data-q-pick]'))button.setAttribute('aria-pressed',String(f.elements[button.dataset.qPick].value===button.dataset.value));};
 for(const button of f.querySelectorAll('[data-q-pick]'))button.onclick=()=>{f.elements[button.dataset.qPick].value=button.dataset.value;syncPicks();};
 for(const name of ['genre','count','duration'])f.elements[name].addEventListener('input',syncPicks);
 function show(){
  const g=guides[step];
  sections.forEach((s,i)=>{s.hidden=i!==step;});
  f.querySelectorAll('.film-q-progress span').forEach((s,i)=>s.classList.toggle('active',i<=step));
  f.querySelector('[data-q-back]').disabled=step===0;f.querySelector('[data-q-next]').hidden=step===2;f.querySelector('[data-q-submit]').hidden=step!==2;
  f.querySelector('[data-q-count]').textContent=(step+1)+' / 3';
  f.querySelector('[data-q-visual-count]').textContent='0'+(step+1)+' / 03';
  f.querySelector('[data-q-visual-title]').textContent=g.title;f.querySelector('[data-q-visual-copy]').textContent=g.copy;
  f.querySelector('#film-q-title').textContent=g.question;
  const art=f.querySelector('[data-q-art]');art.innerHTML=g.cards.map(([n,t,d])=>'<div class="q-art-card"><span>'+n+'</span><div><strong>'+t+'</strong><small>'+d+'</small></div></div>').join('');
  art.classList.remove('q-enter');void art.offsetWidth;art.classList.add('q-enter');
  f.querySelector('[data-q-summary]').textContent=f.elements.count.value+' 名演员 · '+f.elements.duration.value+' 秒 · '+f.elements.locations.value.split(/[\n、,，]+/).filter(x=>x.trim()).length+' 个场地';
  error.hidden=true;syncPicks();f.querySelector('.film-q-body').scrollTop=0;sections[step].querySelector('button,input:not([tabindex="-1"]),textarea,select:not([tabindex="-1"])')?.focus({preventScroll:true});
 }
 function valid(){for(const el of sections[step].querySelectorAll('input,select,textarea'))if(!el.reportValidity())return false;if(step===1&&(!f.elements.locations.value.trim()||!f.elements.devices.value.trim())){error.textContent='至少填写一个真实可用的场地和设备。';error.hidden=false;return false;}return true;}
 function syncPlaces(){const names=f.elements.locations.value.split(/[\n、,，]+/).map(v=>v.split('|')[0].trim());for(const b of f.querySelectorAll('[data-q-place]'))b.setAttribute('aria-pressed',String(names.includes(b.dataset.qPlace)));}
 for(const b of f.querySelectorAll('[data-q-place]'))b.onclick=()=>{const place=b.dataset.qPlace,lines=f.elements.locations.value.split(/[\n、,，]+/).filter(v=>v.trim());const i=lines.findIndex(v=>v.split('|')[0].trim()===place);if(i>=0)lines.splice(i,1);else lines.push(place);f.elements.locations.value=lines.join('\n');syncPlaces();};f.elements.locations.addEventListener('input',syncPlaces);syncPlaces();
 function dismiss(){if(dialog.open)dialog.close();dialog.remove();}
 dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
 f.querySelector('[data-q-close]').onclick=dismiss;f.querySelector('[data-q-back]').onclick=()=>{if(step>0){step--;show();}};f.querySelector('[data-q-next]').onclick=()=>{if(valid()&&step<2){step++;show();}};
 f.addEventListener('submit',e=>{e.preventDefault();if(step!==2){if(valid()){step++;show();}return;}if(!valid())return;const d=Object.fromEntries(new FormData(f));d.confirmed=f.elements.confirmed.checked;d.zeroActors=f.elements.zeroActors.checked;d.variant=Date.now();try{const next=generateFilm(d);if(onGenerate(next)!==false)dismiss();}catch(err){error.textContent=err.message;error.hidden=false;}});
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.showModal();show();
}
