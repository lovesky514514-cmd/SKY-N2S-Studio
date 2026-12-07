import {isProjectDocument} from './document.js';
export const LIBRARY_KEY='sky-n2s-studio:projects:v1';
export const ACTIVE_KEY='sky-n2s-studio:active-project:v1';
const copy=x=>JSON.parse(JSON.stringify(x));
// 从存储恢复项目，并校验文档结构。
export function loadLibrary(storage,legacy){
 let entries=[],active='';
 try{const data=JSON.parse(storage.getItem(LIBRARY_KEY)||'[]');if(Array.isArray(data))entries=data.filter(x=>x&&typeof x.id==='string'&&isProjectDocument(x.document));active=storage.getItem(ACTIVE_KEY)||'';}catch{}
 if(isProjectDocument(legacy)){
  if(!entries.some(x=>x.id===active)){active='legacy';entries=entries.filter(x=>x.id!==active);entries.push({id:active,kind:'personal',document:copy(legacy)});}
  else entries=entries.map(x=>x.id===active?{...x,document:copy(legacy)}:x);
 }else active='';
 return {entries,active};
}
export function saveLibrary(storage,lib){storage.setItem(LIBRARY_KEY,JSON.stringify(lib.entries));storage.setItem(ACTIVE_KEY,lib.active);}
export function putProject(lib,id,doc,kind='personal'){
 if(!isProjectDocument(doc))throw Error('项目格式无效');
 const entry={id,kind,document:copy(doc)};
 return {active:id,entries:[...lib.entries.filter(x=>x.id!==id),entry]};
}
export function selectProject(lib,id){const entry=lib.entries.find(x=>x.id===id);return entry?{library:{...lib,active:id},document:copy(entry.document)}:null;}
