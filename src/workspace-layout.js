// Layout preferences only. Never mutates projects, playback state or edited keyframes.
const $=id=>document.getElementById(id),root=document.body;
const key='sky-n2s-layout:v1';
let saved={};try{const value=JSON.parse(localStorage.getItem(key)||'{}');if(value&&typeof value==='object')saved=value;}catch{}
function persist(){try{localStorage.setItem(key,JSON.stringify(saved));}catch{}}
function setButton(button,expanded,label){button.setAttribute('aria-expanded',String(expanded));button.setAttribute('aria-label',(expanded?'收起':'展开')+label);button.title=(expanded?'收起':'展开')+label;}
if($('nav-toggle')){
 const button=$('nav-toggle'),sidebar=$('studio-sidebar'),scrim=$('sidebar-scrim'),mobile=matchMedia('(max-width: 820px)');
 let openMobile=false;
 function update(){const expanded=mobile.matches?openMobile:saved.nav!==false;root.classList.toggle('nav-collapsed',!expanded);root.classList.toggle('mobile-drawer',mobile.matches&&expanded);sidebar.inert=!expanded;sidebar.setAttribute('aria-hidden',String(!expanded));scrim.hidden=!mobile.matches||!expanded;button.hidden=expanded&&!mobile.matches;setButton(button,expanded,'侧边栏');}
 function toggle(){if(mobile.matches)openMobile=!openMobile;else{saved.nav=saved.nav===false;persist();}update();}
 function close(){if(mobile.matches)openMobile=false;else{saved.nav=false;persist();}update();button.focus({preventScroll:true});}
 button.onclick=()=>{toggle();if(!mobile.matches&&saved.nav!==false)$('sidebar-close').focus({preventScroll:true});};$('sidebar-close').onclick=close;scrim.onclick=close;
 mobile.addEventListener('change',()=>{openMobile=false;update();});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('mobile-drawer')&&!document.querySelector('dialog[open]'))close();});
 sidebar.addEventListener('click',e=>{if(mobile.matches&&e.target.closest('button[data-stage],#new,#demo')){openMobile=false;update();}});update();
 function restoreFolds(){for(const el of document.querySelectorAll('details[data-fold]')){const value=saved.folds?.[el.dataset.fold];if(typeof value==='boolean'&&el.open!==value)el.open=value;}}
 document.addEventListener('toggle',e=>{const el=e.target;if(el.matches?.('details[data-fold]')&&el.isConnected){saved.folds={...saved.folds,[el.dataset.fold]:el.open};persist();}},true);
 new MutationObserver(restoreFolds).observe($('main'),{childList:true,subtree:true});restoreFolds();
}
if($('shots-toggle')){
 const embedded=new URLSearchParams(location.search).get('embed')==='1',scope=embedded?'embedded':'previs';
 const defaults={shots:true,properties:true,tracks:true,shotWidth:184,propertyWidth:244,trackHeight:250,pinned:false};
 const state={...defaults,...saved[scope]};let previous=null;
 const panels=[['shots','shots-panel','镜头'],['properties','properties-panel','属性'],['tracks','track-content','动作轨']];
 const editor=$('main');
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,Number.isFinite(n)?n:a));
 function dimensions(){
  const w=editor.clientWidth,h=editor.clientHeight;
  const max=Math.max(126,Math.min(380,Math.floor((w-360)/2)));
  editor.style.setProperty('--dock-left',state.shots===false?'0px':clamp(state.shotWidth,126,max)+'px');
  editor.style.setProperty('--dock-right',state.properties===false?'0px':clamp(state.propertyWidth,126,max)+'px');
  editor.style.setProperty('--dock-bottom',state.tracks===false?'78px':clamp(state.trackHeight,190,Math.max(190,Math.floor(h*.58)))+'px');
 }
 function apply(){
  for(const [name,id,label] of panels){const on=state[name]!==false;$(id).hidden=!on;root.classList.toggle('hide-'+name,!on);setButton($(name+'-toggle'),on,label);}
  $('edge-shots').hidden=state.shots!==false;$('edge-properties').hidden=state.properties!==false;
  $('resize-shots').hidden=state.shots===false;$('resize-properties').hidden=state.properties===false;$('resize-tracks').hidden=state.tracks===false;
  $('pin-properties').setAttribute('aria-pressed',String(!!state.pinned));
  $('pin-properties').title=state.pinned?'取消固定属性面板':'固定属性面板';
  $('focus-toggle').setAttribute('aria-pressed',String(state.shots===false&&state.properties===false));
  $('focus-toggle').title=state.shots===false&&state.properties===false?'退出专注预览':'专注预览';$('focus-toggle').setAttribute('aria-label',$('focus-toggle').title);
  dimensions();saved[scope]={...state};persist();
 }
 for(const [name] of panels)$(name+'-toggle').onclick=()=>{previous=null;state[name]=state[name]===false;apply();};
 $('edge-shots').onclick=()=>{state.shots=true;apply();};$('edge-properties').onclick=()=>{state.properties=true;apply();};
 $('pin-properties').onclick=()=>{state.pinned=!state.pinned;apply();};
 $('focus-toggle').onclick=()=>{if(state.shots===false&&state.properties===false){Object.assign(state,previous||{shots:true,properties:true});previous=null;}else{previous={shots:state.shots,properties:state.properties};state.shots=state.properties=false;}apply();};
 $('layout-reset').onclick=()=>{Object.assign(state,defaults);previous=null;apply();};
 function resize(id,prop,axis,direction){const el=$(id);
  function change(value){state[prop]=clamp(value,prop==='trackHeight'?190:126,prop==='trackHeight'?520:380);dimensions();el.setAttribute('aria-valuenow',String(Math.round(state[prop])));}
  el.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();const start=axis==='x'?e.clientX:e.clientY,initial=state[prop];el.setPointerCapture(e.pointerId);root.classList.add('resizing-docks');const move=ev=>change(initial+direction*((axis==='x'?ev.clientX:ev.clientY)-start));const end=()=>{el.removeEventListener('pointermove',move);root.classList.remove('resizing-docks');apply();};el.addEventListener('pointermove',move);el.addEventListener('pointerup',end,{once:true});el.addEventListener('pointercancel',end,{once:true});});
  el.addEventListener('keydown',e=>{const sign=({ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1})[e.key];if(!sign)return;e.preventDefault();change(state[prop]+sign*direction*16);apply();});
 }
 resize('resize-shots','shotWidth','x',1);resize('resize-properties','propertyWidth','x',-1);resize('resize-tracks','trackHeight','y',-1);
 window.addEventListener('n2s-inspect',()=>{if(state.properties===false&&state.pinned){state.properties=true;apply();}});
 new ResizeObserver(dimensions).observe(editor);apply();
}

if($('workspace-menu-toggle')){
 const toggle=$('workspace-menu-toggle'),menu=$('workspace-menu');
 const close=()=>{menu.hidden=true;toggle.setAttribute('aria-expanded','false');};
 toggle.onclick=()=>{menu.hidden=!menu.hidden;toggle.setAttribute('aria-expanded',String(!menu.hidden));};
 document.addEventListener('click',e=>{if(!menu.contains(e.target)&&!toggle.contains(e.target))close();else if(e.target.closest('#workspace-menu button'))close();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
 const dialog=$('search-dialog'),query=$('search-query'),results=$('search-results');
 function renderSearch(){const term=query.value.trim().toLowerCase(),items=[['home','概览'],['script','剧本'],['boards','三维预演'],['cut','影片剪辑'],['resources','影片与资源'],['create','故事创作'],['plan','拍摄计划'],['tasks','拍摄清单'],['assets','素材登记']];const current=$('project-name').textContent.trim(),hasProject=!$('project-name').disabled;if(hasProject&&current)items.unshift(['home',current]);results.replaceChildren();for(const [stage,label] of items){if(term&&!label.toLowerCase().includes(term))continue;const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.stage=stage;b.disabled=!hasProject&&!['home','boards','cut'].includes(stage);b.onclick=()=>dialog.close();results.append(b);}if(!results.children.length){const p=document.createElement('p');p.textContent='没有匹配的项目或工具';results.append(p);}}
 function openSearch(){if(dialog.open)return;query.value='';renderSearch();dialog.showModal();query.focus();}
 $('project-search').onclick=openSearch;$('search-close').onclick=()=>dialog.close();query.oninput=renderSearch;document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!document.querySelector('dialog[open]:not(#search-dialog)')){e.preventDefault();openSearch();}});
}
