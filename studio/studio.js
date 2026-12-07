const $=s=>document.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pages=['项目首页','剧本','分镜','三维预演','拍摄管理','剪辑'];
const sample={title:'潮汐来信',location:'海岸灯塔',genre:'剧情',people:2,equip:'手机',budget:300,idea:'退潮前，守塔人等来了一封迟到的信。',date:'2026-12-12',start:'15:00',end:'17:00',shots:[
 ['潮线','全景',6,'退潮露出礁石。阿澈沿着小径奔向灯塔。',''],['守望','中景',4,'守塔人放下望远镜，转向脚步声。','今天没有船。'],['来信','近景',5,'阿澈从外套里取出一封折皱的信。','我走陆路来的。'],['辨认','特写',4,'守塔人的手停在信封上的旧邮戳。',''],['灯火','中景',6,'两人并肩站在栏杆边。灯光第一次扫过海面。','她说，看到灯就知道家在哪。'],['回声','远景',5,'阿澈挥手离去，守塔人把信放进口袋。','']].map(([title,size,seconds,note,line],id)=>({id,title,size,seconds,note,line}))};
let db=JSON.parse(localStorage.getItem('n2s-studio-live-v1')||'null')||{projects:[sample]},pid=-1,page=0,sel=null,list=false,card=245,step=0,draft={},drag;
const project=()=>db.projects[pid],save=()=>localStorage.setItem('n2s-studio-live-v1',JSON.stringify(db)),btn=(label,action,cls='')=>'<button class="'+cls+'" onclick="'+action+'">'+label+'</button>';
// 切换页面时清除镜头选中状态。
function go(i){page=i;sel=null;render();window.scrollTo(0,0)}
function openProject(i,p=1){pid=i;go(p)}
// 将表单结果写回当前镜头并保存。
function editShot(e){e.preventDefault();const values=Object.fromEntries(new FormData(e.target));Object.assign(project().shots.find(s=>s.id===sel),values,{seconds:+values.seconds});save();sel=null;render()}
// 保存新顺序后，利用旧坐标执行位移动画。
function reorder(a,b){
 const arr=project().shots;if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||a>=arr.length||b<0||b>=arr.length||a===b)return;
 const old=new Map([...document.querySelectorAll('.shot')].map((el,i)=>[arr[i]?.id,el.getBoundingClientRect()]));
 arr.splice(b,0,arr.splice(a,1)[0]);save();render();
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 document.querySelectorAll('.shot').forEach((el,i)=>{const from=old.get(arr[i].id),to=el.getBoundingClientRect();if(!from)return;el.getAnimations().forEach(a=>a.cancel());el.animate([{transform:`translate(${from.left-to.left}px,${from.top-to.top}px)`,opacity:1},{transform:'none',opacity:1}],{duration:220,easing:'cubic-bezier(.2,.75,.25,1)'})});
}
function move(d){let i=project().shots.findIndex(s=>s.id===sel);reorder(i,i+d)}
function input(label,name,value,type='text',attrs=''){return '<label>'+label+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+attrs+' '+(name==='props'?'':'required')+'></label>'}
function area(label,name,value){return '<label>'+label+'<textarea rows="2" name="'+name+'">'+esc(value)+'</textarea></label>'}
