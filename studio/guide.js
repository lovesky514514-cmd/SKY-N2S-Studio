let fillProject=null,guideStore='';
const guideSteps=['影片构想','现场条件','拍摄安排'];
// 草稿按项目分别保存。
function readDraft(target){const id=target===null?'new':db.projects[target]?.guideKey;if(!id)return null;try{return JSON.parse(localStorage.getItem('n2s-guide-'+id))}catch{return null}}
function wizard(target=null){
 fillProject=target;
 if(target!==null&&!db.projects[target].guideKey){db.projects[target].guideKey=crypto.randomUUID();save()}
 guideStore='n2s-guide-'+(target===null?'new':db.projects[target].guideKey);
 const stored=readDraft(target);step=stored?.step??0;
 draft=stored?.draft??{genre:'剧情',duration:1,people:2,location:'校园',equip:'手机',budget:100,start:'14:00',end:'16:00',date:new Date().toLocaleDateString('sv-SE')};
 drawWizard();$('#modal').showModal()
}
// 同步表单和复选框状态，支持恢复填写。
function rememberGuide(){
 const f=$('#guide');if(!f)return;
 Object.assign(draft,Object.fromEntries(new FormData(f)));
 for(const box of f.querySelectorAll('[type=checkbox]'))draft[box.name]=box.checked;
 localStorage.setItem(guideStore,JSON.stringify({step,draft}))
}
function choices(name,values){return '<div class="options">'+values.map(v=>'<button type="button" aria-pressed="'+(draft[name]===v)+'" onclick="choose(this,\''+name+'\')">'+v+'<i>'+icon('check')+'</i></button>').join('')+'</div>'}
function choose(el,name){draft[name]=el.firstChild.textContent;for(const b of el.parentNode.children)b.setAttribute('aria-pressed',b===el);rememberGuide()}
async function leaveGuide(){rememberGuide();await dismissModal();if(!page)render();toast('创作草稿已保存在本机')}
$('#modal').addEventListener('cancel',e=>{if($('#guide')){e.preventDefault();leaveGuide()}});
function drawWizard(){
 const fields=[
 area('故事想法（选填）','idea',draft.idea)+'<fieldset><legend>影片类型</legend>'+choices('genre',['剧情','悬疑','喜剧'])+'</fieldset>'+input('成片时长（分钟）','duration',draft.duration,'number','min="1" max="15"'),
 '<div class="field-pair">'+input('可出演人数','people',draft.people,'number','min="1" max="6"')+input('可用场地','location',draft.location)+'</div><fieldset><legend>拍摄设备</legend>'+choices('equip',['手机','相机','摄像机'])+'</fieldset>'+area('演员姓名（选填，以顿号分隔）','names',draft.names)+area('道具（选填）','props',draft.props),
 '<div class="field-pair">'+input('预算（元）','budget',draft.budget,'number','min="0"')+input('拍摄日期','date',draft.date,'date')+input('开始时间','start',draft.start,'time')+input('结束时间','end',draft.end,'time')+'</div>'+[['confirmed','资源可用时间已确认'],['free','所有资源免费使用']].map(([k,v])=>'<label class="check"><input type="checkbox" name="'+k+'" '+(draft[k]?'checked':'')+'>'+v+'</label>').join('')
 ];
 $('#modal').innerHTML='<form id="guide" onsubmit="advance(event)" oninput="rememberGuide()"><div class="guide-top"><h2>新片创作引导</h2><button type="button" class="ghost" aria-label="保存草稿并关闭" onclick="leaveGuide()">'+icon('close')+'</button></div><ol class="guide-steps">'+guideSteps.map((v,i)=>'<li class="'+(i===step?'current':i<step?'passed':'')+'"><span>0'+(i+1)+'</span>'+v+'</li>').join('')+'</ol><div class="guide-fields"><h3>'+['想拍一部怎样的影片？','有哪些可用的拍摄条件？','计划何时开拍？'][step]+'</h3>'+fields[step]+'</div><footer><button type="button" class="ghost" onclick="'+(step?'stepGuide(-1)':'leaveGuide()')+'">'+(step?icon('back')+'上一步':'保存并退出')+'</button><button class="primary">'+(step===2?'生成影片方案':'下一步')+icon('arrow')+'</button></footer></form>';
 if($('#modal').open)$('#guide h3')?.scrollIntoView({block:'nearest'})
}
function stepGuide(delta){rememberGuide();step+=delta;drawWizard();rememberGuide()}
// 完成问卷后校验时段并生成影片。
function advance(e){
 e.preventDefault();rememberGuide();if(step<2){stepGuide(1);return}
 if(draft.end<=draft.start){let end=e.target.elements.end;end.setCustomValidity('结束时间须晚于开始时间');end.reportValidity();end.oninput=()=>end.setCustomValidity('');return}
 try{const p=buildFilm(draft,fillProject===null?'':db.projects[fillProject].title);
 if(fillProject===null){pid=db.projects.push(p)-1}else{pid=fillProject;db.projects[pid]=p}
 save();localStorage.removeItem(guideStore);$('#modal').close();go(1);toast('影片方案已保存')
 }catch(error){alert(error.message)}
}
