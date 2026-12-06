import {isProjectDocument} from '../src/document.js';
import {generateFilm} from '../src/film-generator.js';
import {blank,schedule} from '../src/core.js';
import {compileProject,replaceAction,restoreEdits,exportEdits} from '../src/previs/project-adapter.js';
import {splitAction} from '../src/previs/motion-edit.js';
import {createPreview} from '../src/previs/renderer.js';
import {evaluateFrame} from '../src/previs/timeline.js';
import {ACTIONS} from '../src/previs/demo.js';
import {compileEdit,editManifest,subtitles} from '../src/cut/model.js';
Object.assign(window,{compileProject,replaceAction,restoreEdits,exportEdits,splitAction,createPreview,evaluateFrame,ACTIONS,compileEdit,editManifest,subtitles});
function priced(value,free){return String(value||'').split(/[,，、\n]/).map(x=>x.trim()).filter(Boolean).map(x=>free&&!x.includes('|')?x+' | 0':x).join('\n')}
window.buildFilm=function(d,title){
 const doc=generateFilm({title,theme:d.idea,genre:({剧情:'warm',悬疑:'suspense',喜剧:'comedy'})[d.genre],count:+d.people,names:priced(d.names,d.free),locations:priced(d.location,d.free),devices:priced(d.equip,d.free),props:priced(d.props,d.free),zeroActors:!!d.free,budget:+d.budget,duration:+d.duration*60,dates:d.date,start:d.start,end:d.end,confirmed:!!d.confirmed});
 const shots=doc.scenes.flatMap(scene=>scene.shots.map((s,i)=>({...s,source:s.id,scene:scene.id,line:i?'':scene.dialogue}))).map((s,id)=>({...s,id}));
 return {...d,title:doc.title,doc,shots}
};
window.blankDialog=function(){const modal=$('#modal');modal.innerHTML='<form class="sheet"><h2>新建空白项目</h2>'+input('影片名称','title','','text','maxlength="100"')+'<footer><button type="button" onclick="this.closest(\'dialog\').close()">取消</button><button class="primary">'+icon('plus')+' 创建项目</button></footer></form>';modal.querySelector('form').onsubmit=e=>{e.preventDefault();const title=e.target.elements.title.value.trim();if(!title)return;const doc=blank(title,'',0,60,[new Date().toLocaleDateString('sv-SE')]);pid=db.projects.push({title,idea:'',genre:'空白项目',doc,shots:[]})-1;save();modal.close();go(1)};modal.showModal()};

// Rebuild the ordered document from edited shots. Consecutive shots keep their scene together.
window.documentFor=function(p){
 const d=structuredClone(p.doc),scenes=[];for(const s of p.shots){
 const source=d.scenes.find(x=>x.id===s.scene),shot=source.shots.find(x=>x.id===s.source);
 let scene=scenes.at(-1);if(scene?.source!==source.id){scene={...source,source:source.id,id:source.id+'-'+scenes.length,shots:[]};scenes.push(scene)}
 scene.shots.push({...shot,title:s.title,seconds:+s.seconds,size:s.size,note:s.note});}
 d.scenes=scenes;d.completed=p.shots.filter(s=>s.done).map(s=>s.source);return d
};
window.planFor=p=>schedule(documentFor(p));
window.confirmWindows=()=>{const p=project(),mins=s=>{const [h,m]=s.split(':').map(Number);return h*60+m};for(const r of p.doc.resources){r.permission='confirmed';r.windows=p.doc.days.map((_,day)=>({day,start:mins(p.start),end:mins(p.end)}))}save();render()};
if(!db.projects[0].doc){let p=db.projects[0];const model=buildFilm({...p,duration:1,names:'阿澈、守塔人',confirmed:true,free:true},p.title);
 const scene=model.doc.scenes[0],base=scene.shots[0],moves=['walk','turn-left-90','pick-up','head-nod','idle-talking','greeting'];scene.shots=p.shots.map((s,i)=>({...base,id:'sample-'+i,motions:base.motions.map((m,j)=>({...m,clip:j?'idle-listening':moves[i]}))}));p.doc={...model.doc,targetSeconds:30,scenes:[scene]};p.shots.forEach((s,i)=>Object.assign(s,{source:scene.shots[i].id,scene:scene.id}));save()}
render();

window.importProject=async function(file){
 if(!file)return;const target=project();
 try{const doc=JSON.parse(await file.text());if(!isProjectDocument(doc))throw Error('请选择有效的 N2S 项目文档');
 const resources=type=>doc.resources.filter(r=>r.type===type).map(r=>r.name).join('、');
 const shots=doc.scenes.flatMap(scene=>scene.shots.map((s,i)=>({...s,source:s.id,scene:scene.id,title:s.title||scene.title,line:i?'':scene.dialogue,done:doc.completed.includes(s.id)}))).map((s,id)=>({...s,id}));
 Object.assign(target,{doc,shots,title:doc.title,genre:'导入项目',location:resources('location'),people:doc.characters.length,equip:resources('equipment'),props:resources('prop'),budget:doc.budget,idea:doc.theme,date:doc.days[0],start:'09:00',end:'17:00'});save();render()}catch(e){alert(e.message)}
};
