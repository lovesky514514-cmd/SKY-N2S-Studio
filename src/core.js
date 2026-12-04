export function example(){
 return {version:1,title:"最后一封信",theme:"毕业前的告别",budget:200,targetSeconds:180,days:["2026-12-05","2026-12-06"],resources:[
 {id:"a1",type:"actor",name:"演员 A",cost:0,permission:"confirmed",windows:[{day:0,start:780,end:1020},{day:1,start:780,end:1020}]},
 {id:"a2",type:"actor",name:"演员 B",cost:0,permission:"confirmed",windows:[{day:0,start:780,end:1020}]},
 {id:"a3",type:"actor",name:"演员 C",cost:0,permission:"confirmed",windows:[{day:1,start:780,end:1020}]},
 {id:"l1",type:"location",name:"教室（示例）",cost:20,permission:"confirmed",windows:[{day:0,start:780,end:1020}]},
 {id:"l2",type:"location",name:"校园长椅（示例）",cost:0,permission:"confirmed",windows:[{day:1,start:780,end:1020}]},
 {id:"e1",type:"equipment",name:"手机",cost:0,permission:"confirmed",windows:[{day:0,start:780,end:1020},{day:1,start:780,end:1020}]},
 {id:"p1",type:"prop",name:"信封",cost:8,permission:"confirmed",windows:[{day:0,start:780,end:1020},{day:1,start:780,end:1020}]}
 ],characters:[{id:"c1",name:"小林",actorId:"a1"},{id:"c2",name:"小周",actorId:"a2"},{id:"c3",name:"小许",actorId:"a3"}],scenes:[
 {id:"s1",title:"留下的信",locationId:"l1",characterIds:["c1","c2"],action:"小林在教室收拾书本，小周递来信封。",dialogue:"小周：明天见。",shots:[{id:"sh1",size:"全景",seconds:30,minutes:25,resourceIds:["e1","p1"],note:"建立空间"},{id:"sh2",size:"特写",seconds:45,minutes:30,resourceIds:["e1","p1"],note:"信封与手"}]},
 {id:"s2",title:"告别",locationId:"l2",characterIds:["c1","c3"],action:"小林打开信，和小许坐在长椅上。",dialogue:"小许：以后也要记得这里。",shots:[{id:"sh3",size:"中景",seconds:60,minutes:35,resourceIds:["e1","p1"],note:"对话"},{id:"sh4",size:"远景",seconds:45,minutes:25,resourceIds:["e1"],note:"离开校园"}]}
 ],completed:[]};
}

export function blank(title,theme,budget,targetSeconds,days){return {version:1,title,theme,budget,targetSeconds,days,resources:[],characters:[],scenes:[],completed:[]};}

export function validate(p){
 const errors=[],warnings=[]; const err=(code,message)=>errors.push({code,message});
 if(!p||p.version!==1||!Array.isArray(p.resources)||!Array.isArray(p.characters)||!Array.isArray(p.scenes)||!Array.isArray(p.days)||!Array.isArray(p.completed)){err("SCHEMA","项目结构无效");return {errors,warnings,cost:null,seconds:0};}
 if(typeof p.title!=="string"||!p.title.trim())err("TITLE","项目名称不能为空");
 if(!Number.isFinite(p.budget)||p.budget<0)err("BUDGET_INVALID","预算必须是非负数字");
 if(!Number.isFinite(p.targetSeconds)||p.targetSeconds<=0)err("DURATION_INVALID","目标时长必须大于零");
 if(!p.days.length||p.days.length>31||new Set(p.days).size!==p.days.length||p.days.some(d=>typeof d!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(d)))err("DAYS","拍摄日期无效或重复");
 const ids=new Set(), resources=new Map(), chars=new Map(), used=new Set();let seconds=0;
 const unique=(o)=>{if(!o||typeof o.id!=="string"||!o.id||ids.has(o.id)){err("ID","缺少或重复 ID");return false;}ids.add(o.id);return true;};
 for(const r of p.resources){if(!unique(r))continue;resources.set(r.id,r);if(!["actor","location","equipment","prop","crew"].includes(r.type))err("TYPE","未知资源类型");if(r.cost!==null&&(!Number.isFinite(r.cost)||r.cost<0))err("COST_INVALID",r.name+"：成本无效");if(!Array.isArray(r.windows)||r.windows.some(w=>!w||!Number.isInteger(w.day)||w.day<0||w.day>=p.days.length||!Number.isInteger(w.start)||!Number.isInteger(w.end)||w.start<0||w.end>1440||w.start>=w.end))err("WINDOW",r.name+"：时间窗无效");}
 const require=(id,type,label)=>{const r=resources.get(id);if(!r||type&&r.type!==type){err("RESOURCE",label+"：缺少有效资源 "+id);return;}used.add(id);};
 for(const c of p.characters){if(!unique(c))continue;chars.set(c.id,c);if(!resources.has(c.actorId)||resources.get(c.actorId).type!=="actor")err("ACTOR",c.name+"：未分配有效演员");}
 for(const s of p.scenes){if(!unique(s))continue;require(s.locationId,"location",s.title);if(!Array.isArray(s.characterIds)||!Array.isArray(s.shots)||!s.shots.length){err("SCENE",s.title+"：场景结构无效");continue;}const actors=new Set();for(const id of s.characterIds){const c=chars.get(id);if(!c){err("CHARACTER",s.title+"：未知角色 "+id);continue;}if(actors.has(c.actorId))err("ACTOR_CONFLICT",s.title+"：同一演员同时承担多个角色");actors.add(c.actorId);require(c.actorId,"actor",s.title);}
 for(const sh of s.shots){if(!unique(sh))continue;if(!Number.isFinite(sh.seconds)||sh.seconds<=0||!Number.isInteger(sh.minutes)||sh.minutes<=0||sh.minutes>1440)err("SHOT_DURATION",sh.id+"：时长无效");else seconds+=sh.seconds;if(!Array.isArray(sh.resourceIds)){err("SHOT",sh.id+"：资源列表无效");continue;}for(const id of sh.resourceIds)require(id,null,sh.id);if(!sh.resourceIds.some(id=>resources.get(id)?.type==="equipment"))err("EQUIPMENT",sh.id+"：未分配拍摄设备");}}
 if(!p.scenes.length)err("EMPTY","暂无场景");
 let cost=0,unknown=false;for(const id of used){const r=resources.get(id);if(r.permission!=="confirmed")err("PERMISSION",r.name+"：尚未确认使用权限");if(r.cost===null||!Number.isFinite(r.cost)||r.cost<0){unknown=true;err("COST_UNKNOWN",r.name+"：成本未知");}else cost+=r.cost;}
 if(cost>p.budget)err("BUDGET","已知成本超预算");
 if(seconds!==p.targetSeconds)warnings.push({code:"DURATION",message:"预计成片 "+seconds+" 秒，目标 "+p.targetSeconds+" 秒"});
 return {errors,warnings,cost:unknown?null:cost,seconds};
}

export function schedule(p){
 const report=validate(p); if(report.errors.length)return {status:"invalid",report,blocks:[],unscheduled:[]};
 const resources=new Map(p.resources.map(r=>[r.id,r])),chars=new Map(p.characters.map(c=>[c.id,c]));let jobs=[];
 for(const s of p.scenes)for(const sh of s.shots){const ids=[...new Set([s.locationId,...s.characterIds.map(id=>chars.get(id).actorId),...sh.resourceIds])];jobs.push({scene:s,shot:sh,ids,slots:[]});}
 for(const job of jobs)for(let d=0;d<p.days.length;d++)for(let start=0;start+job.shot.minutes<=1440;start+=5){const end=start+job.shot.minutes;if(job.ids.every(id=>resources.get(id).windows.some(w=>w.day===d&&w.start<=start&&w.end>=end)))job.slots.push({day:d,start,end});}
 // Most constrained shots first; single crew, 15-minute location setup buffer.
 jobs.sort((a,b)=>a.slots.length-b.slots.length||b.shot.minutes-a.shot.minutes||a.shot.id.localeCompare(b.shot.id));
 const blocks=[],unscheduled=[];for(const job of jobs){const slot=job.slots.find(w=>blocks.every(b=>b.day!==w.day||w.end+(b.locationId===job.scene.locationId?0:15)<=b.start||b.end+(b.locationId===job.scene.locationId?0:15)<=w.start));if(!slot){unscheduled.push({shotId:job.shot.id,reason:"未找到满足资源时间窗和转场间隔的空档"});continue;}blocks.push({...slot,shotId:job.shot.id,sceneId:job.scene.id,locationId:job.scene.locationId,resourceIds:job.ids});}
 blocks.sort((a,b)=>a.day-b.day||a.start-b.start);return {status:unscheduled.length?"unresolved":"feasible",report,blocks,unscheduled};
}

export function csv(p,result){const safe=v=>{let s=String(v??"");if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};return [["日期","开始分钟","结束分钟","场景","镜头","地点","资源"],...result.blocks.map(b=>[p.days[b.day],b.start,b.end,p.scenes.find(s=>s.id===b.sceneId)?.title,b.shotId,p.resources.find(r=>r.id===b.locationId)?.name,b.resourceIds.map(id=>p.resources.find(r=>r.id===id)?.name).join(" / ")])].map(row=>row.map(safe).join(",")).join("\r\n");}
