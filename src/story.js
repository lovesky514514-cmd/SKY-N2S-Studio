import {schedule} from './core.js';
import {draftBeat} from './story-drafts.js';
// Independent implementation inspired by hierarchical generation and explicit narrative state.
const structures=[
 {id:'choice',name:'抉择',beats:[['目标','明确想完成的事','尚未决定','目标明确'],['代价','发现两种选择不能兼得','目标明确','代价显现'],['行动','以行动承担选择的后果','代价显现','选择完成']]},
 {id:'mystery',name:'线索',beats:[['疑问','发现与预期不符的细节','未知','疑问出现'],['验证','通过可见行动检验猜测','疑问出现','证据明确'],['揭示','证据改变对事件的理解','证据明确','真相确认']]},
 {id:'reverse',name:'视角反转',beats:[['判断','建立第一种理解','未判断','初步判断'],['反证','从另一视角发现遗漏','初步判断','判断动摇'],['重估','重新解释开场行为','判断动摇','新理解']]},
 {id:'deadline',name:'倒计时',beats:[['期限','确立必须按时完成的任务','未启动','任务启动'],['阻碍','出现迫使改变行动的阻碍','任务启动','计划改变'],['兑现','展示任务完成或未完成的具体结果','计划改变','结果明确']]},
 {id:'parallel',name:'平行对照',beats:[['常态','展示人物最初的做法','初始','常态建立'],['对照','让另一种做法产生不同结果','常态建立','差异出现'],['回响','回到开场动作并呈现改变','差异出现','改变可见']]},
 {id:'absence',name:'缺席',beats:[['痕迹','以空间或物件显示缺失','未知','缺失确认'],['追寻','通过寻找理解缺席原因','缺失确认','原因明确'],['留下','以新的行动回应缺失','原因明确','回应完成']]},
 {id:'exchange',name:'交换',beats:[['需求','呈现两种不同的需求','未连接','需求明确'],['尝试','尝试交换信息或帮助','需求明确','关系变化'],['结果','用可见结果展示关系的新状态','关系变化','关系确定']]},
 {id:'loop',name:'首尾呼应',beats:[['开场','展示一个可辨认的日常动作','起点','动作建立'],['变化','引入改变动作意义的事件','动作建立','意义改变'],['回归','重复动作但改变其结果或意义','意义改变','新状态']]}
];
export function normalizeText(s){return String(s??'').normalize('NFKC').toLowerCase().replace(/[\p{P}\p{S}\s]/gu,'');}
export function similarity(a,b){const n=s=>{const v=[...normalizeText(s)];return new Set(v.length<2?v:v.slice(1).map((x,i)=>v[i]+x));};const x=n(a),y=n(b);if(!x.size||!y.size)return 0;let hit=0;for(const k of x)if(y.has(k))hit++;return hit/(x.size+y.size-hit);}
export function auditStory(scenes){const issues=[];const rows=scenes.flatMap(s=>[{id:s.id,kind:'action',text:s.action},{id:s.id,kind:'dialogue',text:s.dialogue}]).filter(x=>normalizeText(x.text).length>=8);
 for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){const a=rows[i],b=rows[j];if(a.kind===b.kind&&similarity(a.text,b.text)>=.72)issues.push({code:'TEXT_REPEAT',sceneId:b.id,other:a.id,message:'场景 '+b.id+' 与 '+a.id+' 的'+(b.kind==='action'?'动作':'对白')+'高度相似'});}
 const seen=new Set();for(const s of scenes){if(s.beat&&seen.has(s.beat))issues.push({code:'BEAT_REPEAT',sceneId:s.id,message:'情节节点重复：'+s.beat});if(s.beat)seen.add(s.beat);if(s.stateIn&&s.stateIn===s.stateOut)issues.push({code:'NO_CHANGE',sceneId:s.id,message:'场景没有显式剧情状态变化'});}
 return issues;}
export function generateCandidates(project,history=[]){
 const actors=project.resources.filter(r=>r.type==='actor'&&r.permission==='confirmed'&&r.cost!==null);
 const locations=project.resources.filter(r=>r.type==='location'&&r.permission==='confirmed'&&r.cost!==null);
 const devices=project.resources.filter(r=>r.type==='equipment'&&r.permission==='confirmed'&&r.cost!==null);
 if(!actors.length||!locations.length||!devices.length)return {candidates:[],reason:'至少需要已确认演员、场地和设备，且成本已知。'};
 if(!project.theme.trim())return {candidates:[],reason:'请填写故事主题或创意。'};
 if(!Number.isInteger(project.targetSeconds)||project.targetSeconds<3)return {candidates:[],reason:'三节点草稿需要至少3秒整数时长。'};
 const used=new Set(history.map(x=>x.signature)),previous=new Set(history.map(x=>x.structure));
 const results=[];
 // Schedule resource combinations once, then diversify the narrative independently.
 const ranked=xs=>xs.filter(x=>Number.isFinite(x.cost)&&x.cost>=0&&x.windows.length).sort((a,b)=>a.cost-b.cost||a.id.localeCompare(b.id));
 const combos=[];
 for(const actor of ranked(actors).slice(0,8))for(const loc of ranked(locations).slice(0,8))for(const dev of ranked(devices).slice(0,4))combos.push({actor,loc,dev,cost:actor.cost+loc.cost+dev.cost});
 combos.sort((a,b)=>a.cost-b.cost);
 let allocation=null,attempts=0;
 for(const {actor,loc,dev,cost} of combos.slice(0,48)){
  if(cost>project.budget)continue;
  attempts++;
  const p=JSON.parse(JSON.stringify(project));
  p.characters=[{id:'generated-character',name:actor.name,actorId:actor.id}];p.completed=[];
  p.scenes=Array.from({length:3},(_,i)=>{
   const duration=Math.floor(p.targetSeconds/3)+(i<p.targetSeconds%3?1:0);
   return {id:'generated-scene-'+i,title:'节点 '+(i+1),locationId:loc.id,characterIds:['generated-character'],action:'',dialogue:'',shots:[{id:'generated-shot-'+i,size:['全景','中景','特写'][i],seconds:duration,minutes:Math.max(5,Math.ceil(duration/5)),resourceIds:[dev.id],note:''}]};
  });
  const r=schedule(p);
  if(r.status==='feasible'){allocation={project:p,cost:r.report.cost};break;}
 }
 if(!allocation)return {candidates:[],attempts,reason:'在至多48组资源组合中未找到可行排期；不代表无解，请检查预算和时间窗。'};
 for(const st of structures){
  const signature=normalizeText(project.theme)+'|'+st.id;
  if(used.has(signature))continue;
  const p=JSON.parse(JSON.stringify(allocation.project));
  p.scenes=st.beats.map(([beat,action,stateIn,stateOut],i)=>{
   const sc=p.scenes[i];const sh=sc.shots[0];
   const d=draftBeat(st.id,i,p.characters[0].name,p.theme);
   return {...sc,title:beat+' · '+st.name,beat,stateIn,stateOut,action:d.action,dialogue:d.dialogue,shots:[{...sh,note:d.note,continuityIn:'剧情:'+stateIn,continuityOut:'剧情:'+stateOut}]};
  });
  if(!auditStory(p.scenes).length)results.push({structure:st.id,name:st.name,signature,project:p,cost:allocation.cost,score:(previous.has(st.id)?0:100)-allocation.cost/1000});
 }
 return {candidates:results.sort((a,b)=>b.score-a.score||a.structure.localeCompare(b.structure)).slice(0,4),attempts,reason:results.length?'':'该主题的结构候选已用完；修改主题或显式清空生成历史。'};
}
export function suggestRepairs(project){
 const out=[];let attempts=0;const current=schedule(project);
 if(current.status==='feasible')return out;
 const known=r=>r.permission==='confirmed'&&Number.isFinite(r.cost)&&r.cost>=0;
 const tryOne=(label,edit)=>{if(attempts>=64||out.length>=8)return;attempts++;const p=JSON.parse(JSON.stringify(project));edit(p);const r=schedule(p);if(r.status==='feasible')out.push({label,project:p,cost:r.report.cost});};
 for(const c of project.characters.filter(c=>!project.scenes.some(s=>s.characterIds.includes(c.id)&&s.shots.some(sh=>sh.locked||project.completed.includes(sh.id)))))for(const r of project.resources.filter(x=>x.type==='actor'&&known(x)&&x.id!==c.actorId))tryOne('将角色 '+c.name+' 改由 '+r.name+' 扮演',p=>{p.characters.find(x=>x.id===c.id).actorId=r.id;});
 for(const s of project.scenes.filter(s=>!s.shots.some(sh=>sh.locked||project.completed.includes(sh.id))))for(const r of project.resources.filter(x=>x.type==='location'&&known(x)&&x.id!==s.locationId))tryOne('将场景 '+s.title+' 移至 '+r.name,p=>{p.scenes.find(x=>x.id===s.id).locationId=r.id;});
 for(const s of project.scenes)for(const sh of s.shots.filter(sh=>!sh.locked&&!project.completed.includes(sh.id)))for(const r of project.resources.filter(x=>x.type==='equipment'&&known(x)))tryOne('为镜头 '+sh.id+' 改用 '+r.name,p=>{const q=p.scenes.find(x=>x.id===s.id).shots.find(x=>x.id===sh.id);q.resourceIds=[...new Set([...q.resourceIds.filter(id=>p.resources.find(x=>x.id===id)?.type!=='equipment'&&p.resources.some(x=>x.id===id)),r.id])];});
 return out.slice(0,8);
}
