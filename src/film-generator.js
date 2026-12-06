import { blank } from './core.js';
import { defaultBlocking } from './board-editor.js';

// Tiny conditional categorical language model: learn token-transition counts from
// an original, embedded corpus of short-film beats. Tokens are semantic clauses,
// not characters. This is not a neural LLM; no network or model download.
const corpus={
 warm:[
  ['约定','迟疑','倾听','回应'],['约定','误会','倾听','回应'],['留念','迟疑','坦白','释怀'],['留念','误会','坦白','回应'],['约定','误会','坦白','释怀']
 ],
 suspense:[
  ['发现','疑问','验证','揭示'],['发现','矛盾','验证','揭示'],['约定','疑问','回看','揭示'],['发现','疑问','回看','领悟']
 ],
 youth:[
  ['目标','阻碍','尝试','改变'],['约定','迟疑','尝试','改变'],['目标','误会','倾听','回应'],['目标','阻碍','坦白','改变']
 ],
 comedy:[
  ['目标','误会','尝试','揭示'],['约定','矛盾','回看','改变'],['目标','阻碍','尝试','回应'],['约定','误会','验证','揭示']
 ]
};
const lex={
 '约定':['提出一个与主题有关的约定，等待回应。','今天能不能把这件事做完？','说话'],
 '留念':['停在熟悉的位置，环顾四周，将视线留在原处。','我想好好记住今天。','站立'],
 '发现':['走进场地，突然停步，回头观察。','等一下，好像哪里不对。','走进'],
 '目标':['走到场地中央，明确自己今天想做的事。','今天我想试着做一件事。','走向'],
 '迟疑':['准备开口又停下，低头片刻，重新抬起头。','我一直不知道该怎么说。','站立'],
 '误会':['听到回答后停顿，转开视线，再回头确认。','你刚才不是这个意思吗？','转身'],
 '疑问':['沿着刚才的视线重新观察，停下来思索。','如果我一开始就想错了呢？','站立'],
 '矛盾':['在原来的位置和另一侧之间来回观察。','这和刚才说的不一样。','转身'],
 '阻碍':['向前走出一步又停住，重新调整方向。','看来原来的办法行不通。','走向'],
 '倾听':['停下自己的动作，将注意力转向对方或镜头。','我想先听听真正的原因。','站立'],
 '坦白':['抬头，面对对方或镜头，认真说出自己的真实想法。','其实我不是那么想的。','说话'],
 '验证':['回到开场的位置，重复刚才的动作并核对结果。','再做一次，就知道了。','走向'],
 '回看':['转过身，重新观察开场时忽略的地方。','原来我漏掉了这一点。','转身'],
 '尝试':['调整站姿，换一种方式重新完成刚才的行动。','那就换个办法试试。','点头'],
 '回应':['望向对方或镜头，点头并向前走出一步。','好，那就从现在开始。','点头'],
 '释怀':['停顿，轻轻点头，转身走离原处。','我会记住的。','走出'],
 '揭示':['重新面对镜头，说出开场行为的另一种解释。','原来答案一直就在这里。','说话'],
 '领悟':['停下，回望最初的位置，确认新的理解。','现在我明白了。','点头'],
 '改变':['回到开场的位置，以不同的态度重复起初的动作。','这一次，不一样了。','转身']
};
const titles={warm:'把话说完',suspense:'被忽略的细节',youth:'今天的决定',comedy:'原来是这样'};
const reply={warm:'我在听，你慢慢说。',suspense:'再想想你刚才看到的。',youth:'那我们一起试试。',comedy:'等等，你是不是理解错了？'};
function seed(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.codePointAt(0),16777619);return h>>>0;}
function rng(s){let h=seed(s);return ()=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return h/4294967296;};}
export function sampleBeats(genre,key){
 const data=corpus[genre]||corpus.youth,random=rng(key);
 const counts=new Map();
 for(const row of data){let prev='START';row.forEach((word,i)=>{const k=i+':'+prev;if(!counts.has(k))counts.set(k,new Map());const m=counts.get(k);m.set(word,(m.get(word)||0)+1);prev=word;});}
 let prev='START';return Array.from({length:4},(_,i)=>{const m=counts.get(i+':'+prev);let pick=random()*[...m.values()].reduce((a,b)=>a+b,0);for(const [word,n] of m){pick-=n;if(pick<0){prev=word;return word;}}prev=[...m.keys()].at(-1);return prev;});
}
const lines=s=>String(s||'').split(/[\n、,，]+/).map(v=>v.trim()).filter(Boolean);
const limit=(v,n)=>String(v||'').trim().slice(0,n);
const dateOK=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const minute=s=>{const [h,m]=String(s).split(':').map(Number);return h*60+m;};
function parseResource(line){const [name,...rest]=line.split('|');const raw=rest.join('|').trim();if(!name.trim())throw Error('资源名称不能为空');const cost=raw===''?null:Number(raw);if(cost!==null&&(!Number.isFinite(cost)||cost<0))throw Error('资源成本必须为非负数字');return {name:limit(name,100),cost};}
export function generateFilm(input){
 const count=Number(input.count),duration=Number(input.duration),budget=Number(input.budget),theme=limit(input.theme,300),genre=Object.hasOwn(corpus,input.genre)?input.genre:'youth';
 if(!Number.isInteger(count)||count<1||count>6)throw Error('演员人数应为 1–6 人');
 if(!Number.isInteger(duration)||duration<30||duration>900)throw Error('影片时长应为 30–900 秒');
 if(!Number.isFinite(budget)||budget<0)throw Error('预算应为非负数字');
 const dates=[...new Set(lines(input.dates))];if(!dates.length||dates.length>31||!dates.every(dateOK))throw Error('请填写有效拍摄日期');
 const start=minute(input.start),end=minute(input.end);if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>1440||start>=end)throw Error('拍摄时间段无效');
 const names=lines(input.names);if(names.length>count)throw Error('演员姓名数量超过演员人数');
 const locs=lines(input.locations).map(parseResource),devices=lines(input.devices).map(parseResource),props=lines(input.props).map(parseResource);
 if(!locs.length||!devices.length)throw Error('至少填写一个可用场地和设备');
 if(locs.length+devices.length+props.length+count>100)throw Error('资源最多 100 项');
 const p=blank(limit(input.title,100)||titles[genre],theme,budget,duration,dates);
 const windows=dates.map((_,day)=>({day,start,end}));
 const create=(type,name,cost,i)=>({id:type+'-'+i,type,name,cost,permission:input.confirmed?'confirmed':'pending',windows:input.confirmed?windows.map(w=>({...w})):[]});
 const actors=Array.from({length:count},(_,i)=>{const r=names[i]?parseResource(names[i]):{name:'演员 '+(i+1),cost:null};return create('actor',r.name,input.zeroActors&&r.cost===null?0:r.cost,i);});
 const locations=locs.map((r,i)=>create('location',r.name,r.cost,i)),equipment=devices.map((r,i)=>create('equipment',r.name,r.cost,i)),propList=props.map((r,i)=>create('prop',r.name,r.cost,i));
 p.resources=[...actors,...locations,...equipment,...propList];
 p.characters=actors.map((r,i)=>({id:'character-'+i,name:names[i]?r.name:'角色 '+(i+1),actorId:r.id}));
 const key=theme+'|'+genre+'|'+String(input.variant||0),beats=sampleBeats(genre,key);
 // Limit to real locations and available cast; all actors appear over the film.
 const groups=Array.from({length:4},(_,i)=>p.characters.filter((_,j)=>j%4===i));
 const goal=theme||({warm:'一次真诚的交流',suspense:'弄清一个反常细节',youth:'完成一个小目标',comedy:'解开一次误会'}[genre]);
 p.scenes=beats.map((beat,i)=>{
  const loc=locations[Math.min(i,locations.length-1)],lead=p.characters[0],cast=[...new Map([lead,...groups[i],...(count>1?[p.characters[1+i%(count-1)]]:[])].map(c=>[c.id,c])).values()];
  const [action,line,motion]=lex[beat],partner=cast.find(c=>c.id!==lead.id);
  const stateIn=i?beats[i-1]:'开始',stateOut=beat;
  const sceneSeconds=Math.floor(duration/4)+(i<duration%4?1:0);
  const parts=[Math.ceil(sceneSeconds*.58),Math.floor(sceneSeconds*.42)];parts[1]=sceneSeconds-parts[0];
  const dialogue=lead.name+'：'+(i===0?'关于「'+goal+'」，'+line:line)+(partner?'\n'+partner.name+'：'+(i===3?'我明白你的意思了。':reply[genre]):'');
  const stageAction=lead.name+'在'+loc.name+'，'+action+(partner?' '+partner.name+'面对'+lead.name+'，停顿后回应。':'')+(i===0?' 故事围绕「'+goal+'」展开。':'');
  const clips={'站立':'idle-a','说话':'idle-talking','走进':'walk','走向':'walk','走出':'walk','转身':'turn-left-90','点头':'head-nod'};
  const shots=parts.map((seconds,j)=>({id:'shot-'+i+'-'+j,title:beat+' · '+(j?'反应':'行动'),size:j?'特写':i===0?'全景':'中景',seconds,minutes:Math.max(5,Math.ceil(seconds/3)),resourceIds:[equipment[0].id],note:j?lead.name+'的表情与反应；保持轴线。':lead.name+motion+'；'+stageAction,continuityIn:'剧情:'+stateIn,continuityOut:'剧情:'+(j?stateOut:stateIn),blocking:defaultBlocking(cast),motions:cast.map(c=>({characterId:c.id,clip:c.id===lead.id?(j?'head-nod':clips[motion]||'idle-a'):(j?'idle-talking':'idle-listening')}))}));
  return {id:'scene-'+i,title:beat+' · '+loc.name,locationId:loc.id,characterIds:cast.map(c=>c.id),beat,stateIn,stateOut,action:stageAction,dialogue,shots};
 });
 p.generation={engine:'local-conditional-clauses-v1',genre,theme,variant:String(input.variant||0),status:'draft'};
 return p;
}
