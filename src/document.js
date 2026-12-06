// Structural import validation is separate from feasibility checks.
const str=v=>typeof v==='string';
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const list=(v,f)=>Array.isArray(v)&&v.every(f);
const num=Number.isFinite;
const id=o=>obj(o)&&str(o.id)&&o.id.length>0;
const validDate=d=>str(d)&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
import {validBlocking} from './board-editor.js';
import {ACTIONS} from './previs/demo.js';
const shot=s=>id(s)&&str(s.size)&&num(s.seconds)&&num(s.minutes)&&list(s.resourceIds,str)&&str(s.note)&&(s.continuityIn===undefined||str(s.continuityIn))&&(s.continuityOut===undefined||str(s.continuityOut))&&(s.jump===undefined||typeof s.jump==='boolean')&&(s.locked===undefined||typeof s.locked==='boolean')&&(s.blocking===undefined||validBlocking(s.blocking))&&(s.motions===undefined||(list(s.motions,m=>obj(m)&&str(m.characterId)&&Object.hasOwn(ACTIONS,m.clip))&&s.motions.length<=6&&new Set(s.motions.map(m=>m.characterId)).size===s.motions.length));
export function isProjectDocument(p){
 return obj(p)&&p.version===1&&str(p.title)&&str(p.theme)&&num(p.budget)&&num(p.targetSeconds)&&list(p.days,validDate)&&p.days.length>0&&p.days.length<=31&&new Set(p.days).size===p.days.length&&list(p.resources,r=>id(r)&&str(r.name)&&str(r.type)&&(r.cost===null||num(r.cost))&&str(r.permission)&&list(r.windows,w=>obj(w)&&Number.isInteger(w.day)&&Number.isInteger(w.start)&&Number.isInteger(w.end)))&&p.resources.length<=200&&list(p.characters,c=>id(c)&&str(c.name)&&str(c.actorId))&&list(p.scenes,s=>id(s)&&str(s.title)&&str(s.locationId)&&list(s.characterIds,str)&&str(s.action)&&str(s.dialogue)&&list(s.shots,shot))&&p.scenes.reduce((n,s)=>n+s.shots.length,0)<=200&&list(p.completed,str);
}
function parse(s){const out=new Map();for(const part of (s||'').split(/[;；\n]/)){const i=part.search(/[:：]/);if(i>0){const k=part.slice(0,i).trim(),v=part.slice(i+1).trim();if(k&&v)out.set(k,v);}}return out;}
export function checkContinuity(p){
 const state=new Map(),issues=[];
 for(const scene of p.scenes)for(const shot of scene.shots){
  const input=parse(shot.continuityIn),output=parse(shot.continuityOut);
  if(shot.jump)state.clear();
  for(const [k,v] of input){if(state.has(k)&&state.get(k)!==v)issues.push({shotId:shot.id,key:k,message:scene.title+' / '+shot.id+'：'+k+' 上一状态为「'+state.get(k)+'」，进入状态为「'+v+'」'});state.set(k,v);}
  for(const [k,v] of output)state.set(k,v);
 }
 return issues;
}
