// Layout preferences only. Never mutates projects, playback state or edited keyframes.
const $=id=>document.getElementById(id),root=document.body;
const key='sky-n2s-layout:v1';
let saved={};try{const value=JSON.parse(localStorage.getItem(key)||'{}');if(value&&typeof value==='object')saved=value;}catch{}
function persist(){try{localStorage.setItem(key,JSON.stringify(saved));}catch{}}
function setButton(button,expanded,label){button.setAttribute('aria-expanded',String(expanded));button.setAttribute('aria-label',(expanded?'收起':'展开')+label);button.title=(expanded?'收起':'展开')+label;}
if($('nav-toggle')){
 const button=$('nav-toggle');
 function update(){const expanded=saved.nav!==false;root.classList.toggle('nav-collapsed',!expanded);setButton(button,expanded,'侧边栏');}
 button.onclick=()=>{saved.nav=saved.nav===false;persist();update();};update();
 // Restore folds after app rerenders; the native summary remains keyboard accessible.
 function restoreFolds(){for(const el of document.querySelectorAll('details[data-fold]')){const value=saved.folds?.[el.dataset.fold];if(typeof value==='boolean'&&el.open!==value)el.open=value;}}
 document.addEventListener('toggle',e=>{const el=e.target;if(el.matches?.('details[data-fold]')&&el.isConnected){saved.folds={...saved.folds,[el.dataset.fold]:el.open};persist();}},true);
 const host=$('main');new MutationObserver(restoreFolds).observe(host,{childList:true,subtree:true});restoreFolds();
}
if($('shots-toggle')){
 const embedded=new URLSearchParams(location.search).get('embed')==='1';
 const scope=embedded?'embedded':'previs';
 const state={shots:true,properties:true,tracks:true,...saved[scope]};let previous=null;
 const panels=[['shots','shots-panel','镜头'],['properties','properties-panel','属性'],['tracks','track-content','动作轨']];
 function apply(){
  for(const [name,id,label] of panels){const on=state[name]!==false;$ (id).hidden=!on;root.classList.toggle('hide-'+name,!on);setButton($(name+'-toggle'),on,label);}
  $('focus-toggle').setAttribute('aria-pressed',String(state.shots===false&&state.properties===false));
  $('focus-toggle').title=state.shots===false&&state.properties===false?'退出专注预览':'专注预览';
  $('focus-toggle').setAttribute('aria-label',$('focus-toggle').title);
  saved[scope]={...state};persist();
 }
 for(const [name] of panels)$(name+'-toggle').onclick=()=>{previous=null;state[name]=state[name]===false;apply();};
 $('focus-toggle').onclick=()=>{if(state.shots===false&&state.properties===false){Object.assign(state,previous||{shots:true,properties:true});previous=null;}else{previous={shots:state.shots,properties:state.properties};state.shots=state.properties=false;}apply();};
 apply();
}
