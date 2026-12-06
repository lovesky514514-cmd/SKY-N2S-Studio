// Local, conservative script-to-previs compiler. Never mutates the source project.
import {compileSequence} from './timeline.js';
import {ACTIONS,FPS} from './demo.js';
import {sceneKind} from './environments.js';
import {restoreRow} from './motion-edit.js';
import {composeCamera} from './camera-edit.js';
import {defaultPositions,stageActors,seated} from './staging.js';
export const PROJECT_KEY='sky-n2s-studio:v1';
const colors=[0xe8e9e9,0xc9d5e2,0xdcd2bf,0xbccdc4,0xe0c8cc,0xcbd0e6];
const rules=[[/开门|推开门/,'open-door'],[/桌面拾取|拿起桌/,'pickup-table'],[/拾取|捡起/,'pick-up'],[/书写|写字/,'sitting-writing'],[/左转|转身/,'turn-left-90'],[/右转/,'turn-right-90'],[/坐下|落座/,'sitting-enter'],[/坐着|坐姿/,'sitting-idle'],[/起身|站起/,'sitting-exit'],[/招手|挥手|打招呼/,'greeting'],[/点头/,'head-nod'],[/走向|走进|走来|走路|步行|离开|走出/,'walk'],[/交谈|说话|对白|对话|说道/,'idle-talking'],[/倾听|听着/,'idle-listening'],[/站立|站着|等待/,'idle-a']];
export function identifyAction(text){
 const hits=[...new Set(rules.filter(([re])=>re.test(text)).map(([,id])=>id))];
 return {clip:hits.length===1?hits[0]:'idle-a',uncertain:hits.length!==1,alternatives:hits};
}
const loopable=new Set(['walk','idle-a','idle-talking','idle-listening','sitting-idle','sitting-writing']);
const key=(frame,value,interpolation='linear')=>({frame,value,interpolation});
const tr=(objectId,property,a,b,n)=>({objectId,property,keys:b===undefined?[key(0,a)]:[key(0,a,'smooth'),key(n,b)]});
const clone=x=>JSON.parse(JSON.stringify(x));
export function compileProject(project){
 if(!project||!Array.isArray(project.characters)||!Array.isArray(project.scenes))throw Error('没有可用项目，请返回工作台创建影片。');
 const scenes=project.scenes.filter(s=>Array.isArray(s.shots)&&s.shots.length);
 const used=new Set(scenes.flatMap(s=>s.characterIds||[]));
 const chars=project.characters.filter(c=>used.has(c.id));
 if(!chars.length||chars.length>6)throw Error('当前预演支持1–6个出场角色。');
 if([...used].some(id=>!chars.some(c=>c.id===id)))throw Error('剧本引用了不存在的角色。');
 if(new Set(chars.map(c=>c.id)).size!==chars.length)throw Error('角色ID重复。');
 const actors=chars.map((c,i)=>({id:'actor-'+i,sourceId:c.id,name:String(c.name),color:colors[i]}));
 const spans=Object.fromEntries(actors.map(a=>[a.id,[]])),warnings=[],shots=[];
 let cursor=0;const positions=new Map();
 for(const scene of scenes){
  const cast=actors.filter(a=>scene.characterIds.includes(a.sourceId));
  for(const [id,p] of defaultPositions(cast))positions.set(id,p);
  if(!cast.length)warnings.push(scene.title+'：无出场角色。');
  for(const sh of scene.shots){
   const n=Math.round(Number(sh.seconds)*FPS);
   if(!Number.isSafeInteger(n)||n<1||n>FPS*600)throw Error('镜头时长需在1帧至600秒之间。');
   const cameraId='camera-'+shots.length,tracks=[],entries=[];const environment=sceneKind(project.resources?.find(r=>r.id===scene.locationId)?.name||scene.title);
   const text=String(sh.note||'').trim()||String(scene.action||'');
   const guess=identifyAction(text);
   const explicit=Array.isArray(sh.motions)?sh.motions.filter(m=>m&&cast.some(a=>a.sourceId===m.characterId)&&Object.hasOwn(ACTIONS,m.clip)):[];
   const assigned=new Map(explicit.map(m=>[m.characterId,m.clip]));
   const complete=cast.length>0&&cast.every(a=>assigned.has(a.sourceId));
   if(!complete&&guess.uncertain)warnings.push(scene.title+' / '+sh.id+'：动作不明确，待人工确认。');
   const protectedShot=!!sh.locked||(project.completed||[]).includes(sh.id);
   for(const a of actors){
    const visible=cast.includes(a),start=(positions.get(a.id)||[0,0,0]).slice();
    const named=cast.filter(c=>text.includes(c.name));
    const subject=visible&&(named.length===1?named[0]===a:cast.length===1);
    let clip=visible?(assigned.get(a.sourceId)||(subject?guess.clip:'idle-a')):'idle-a';
    if(!assigned.has(a.sourceId)&&!subject&&visible&&guess.clip!=='idle-a')warnings.push(scene.title+' / '+sh.id+' / '+a.name+'：动作主体待确认。');
    if(sh.blocking&&Array.isArray(sh.blocking)){const mark=sh.blocking.find(o=>o.id==='actor-'+a.sourceId&&o.type==='actor');if(mark&&Number.isFinite(mark.x)&&Number.isFinite(mark.y)){start[0]=Math.max(-3.8,Math.min(3.8,(mark.x-50)*.09));start[2]=Math.max(-1.5,Math.min(1.5,(mark.y-50)*.04));}}
    entries.push({id:a.id,visible,start,clip,explicitBlocking:!!sh.blocking});
   }
   const staged=stageActors(entries.filter(e=>e.visible),n/FPS),byId=new Map(staged.map(e=>[e.id,e]));
   for(const entry of entries){
    const e=byId.get(entry.id)||{...entry,end:entry.start,yaw:0};
    if(e.blocked)warnings.push(scene.title+' / '+sh.id+'：行走路径受阻，待人工调整。');
    if(e.adjusted&&e.explicitBlocking)warnings.push(scene.title+' / '+sh.id+'：走位间距不足，已修正。');
    positions.set(e.id,e.end);
    tracks.push(tr(e.id,'position',e.start,e.end,n),tr(e.id,'yaw',e.yaw));
    spans[e.id].push({start:cursor,end:cursor+n,clip:e.clip,loop:loopable.has(e.clip),visible:e.visible,locked:protectedShot,shotId:sh.id});
   }
   const seatIndex=staged.findIndex(e=>seated(e.clip)),close=['近景','特写'].includes(sh.size);
   const subject=close&&seatIndex>=0?seatIndex:shots.length;
   const c=composeCamera(staged.map(e=>e.mid),sh.size,subject);
   if(close&&seatIndex>=0){c.position[1]-=.47;c.target[1]-=.47;}
   tracks.push(tr(cameraId,'position',c.position),tr(cameraId,'target',c.target),tr(cameraId,'focalLength',c.focalLength));
   shots.push({id:sh.id,title:scene.title+' · '+(sh.note||sh.size),size:sh.size,frames:n,cameraId,tracks,environment,locked:protectedShot});cursor+=n;
   if(shots.length>200||cursor>FPS*1800)throw Error('预演上限为200镜头、30分钟。');
  }
 }
 const sequence=compileSequence({fps:FPS,shots});
 return {sequence,spans,actors,title:project.title,sourceSignature:JSON.stringify([project.title,project.characters,project.scenes,project.completed,project.resources]),warnings:[...new Set(warnings)].slice(0,80)};
}
export function replaceAction(data,actorId,frame,clip){
 if(!Object.hasOwn(ACTIONS,clip))throw Error('Unknown action');
 const row=data.spans[actorId],s=row?.find(x=>x.start<=frame&&frame<x.end);
 if(!s||s.locked||s.visible===false)throw Error('该动作轨不可编辑。');
 s.clip=clip;s.loop=loopable.has(clip);
}
export function exportEdits(data,overrides){return {version:1,sourceSignature:data.sourceSignature,actions:clone(data.spans),lenses:[...overrides]};}
export function restoreEdits(data,saved,overrides){
 if(!saved||saved.version!==1||saved.sourceSignature!==data.sourceSignature)return false;
 const next={},lens=new Map();
 for(const a of data.actors){const row=restoreRow(data.spans[a.id],saved.actions?.[a.id],ACTIONS,loopable);if(!row)return false;next[a.id]=row;}
 if(!Array.isArray(saved.lenses))return false;
 for(const pair of saved.lenses){if(!Array.isArray(pair)||pair.length!==2)return false;const [id,v]=pair;if(!data.sequence.clips.some(c=>c.id===id&&!c.locked)||!Number.isFinite(v)||v<22||v>85)return false;lens.set(id,v);}
 data.spans=next;for(const [id,v] of lens)overrides.set(id,v);return true;
}
