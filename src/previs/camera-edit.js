import {sampleTrack,validateTrack} from './timeline.js';
const vec=v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=40);
const clone=v=>JSON.parse(JSON.stringify(v));
// Keep the camera on one side of the dialogue axis and frame real subject height.
export function composeCamera(positions,size,index=0){
 const pts=positions.length?positions:[[0,0,0]];
 const center=[0,0,0];for(const p of pts){center[0]+=p[0]/pts.length;center[2]+=p[2]/pts.length;}
 const kind=size==='双人中景'?'中景':size;
 const lens=({'远景':24,'全景':28,'中景':40,'近景':55,'特写':70})[kind]||35;
 const height=({'远景':3.7,'全景':2.35,'中景':1.28,'近景':.86,'特写':.50})[kind]||2;
 const targetY=({'远景':.98,'全景':.96,'中景':1.23,'近景':1.45,'特写':1.55})[kind]||1.05;
 const solo=pts.length===1||lens>=55;
 const subject=solo?pts[index%pts.length]:center;
 const target=[subject[0],targetY,subject[2]];
 const span=Math.max(0,...pts.map(p=>Math.hypot(p[0]-center[0],p[2]-center[2])))*2;
 const distance=Math.max(1.1,height*lens*16/9/36,solo?0:(span+.95)*lens/36);
 let nx=.12,nz=1;
 if(pts.length===2){const dx=pts[1][0]-pts[0][0],dz=pts[1][2]-pts[0][2],norm=Math.hypot(dx,dz);if(norm>.01){const sign=dx<0?-1:1;nx=-dz/norm*sign;nz=dx/norm*sign;if(solo){const other=pts[1-index%2];nx+=(other[0]-subject[0])/norm*.18;nz+=(other[2]-subject[2])/norm*.18;}}}
 const norm=Math.hypot(nx,nz)||1;
 return {position:[target[0]+nx/norm*distance,targetY+(lens>=55?.08:.25),target[2]+nz/norm*distance],target,focalLength:lens,style:pts.length===2&&solo?(index%2?'反打':'正打'):'主镜头'};
}
export function cameraKeys(shot,map){return map.get(shot.id)||shot.tracks.filter(t=>t.objectId===shot.cameraId).map(clone);}
export function setCameraKey(shot,map,frame,property,value){
 if(shot.locked||!Number.isInteger(frame)||frame<0||frame>=shot.frames)throw Error('镜头受保护或帧无效');
 if(!['position','target','focalLength'].includes(property)||(property==='focalLength'?(!Number.isFinite(value)||value<22||value>85):!vec(value)))throw Error('摄影机参数无效');
 const tracks=clone(cameraKeys(shot,map)),t=tracks.find(x=>x.property===property);if(!t)throw Error('无此轨道');
 t.keys=t.keys.filter(k=>k.frame!==frame);t.keys.push({frame,value:clone(value),interpolation:'smooth'});t.keys.sort((a,b)=>a.frame-b.frame);
 if(!validateTrack(t,shot.frames))throw Error('关键帧无效');map.set(shot.id,tracks);
}
export function moveCameraKey(shot,map,property,from,to){
 if(shot.locked||!Number.isInteger(to)||to<0||to>=shot.frames)throw Error('关键帧受保护或超界');
 const tracks=clone(cameraKeys(shot,map)),t=tracks.find(x=>x.property===property),k=t?.keys.find(k=>k.frame===from);if(!k||t.keys.some(k=>k.frame===to)||from===0||from===shot.frames)throw Error('不能移动端点或覆盖关键帧');
 k.frame=to;t.keys.sort((a,b)=>a.frame-b.frame);if(!validateTrack(t,shot.frames))throw Error('关键帧无效');map.set(shot.id,tracks);
}
export function cameraFrame(frame,shot,map){
 if(!map.has(shot.id))return frame;
 const objects={...frame.objects,[frame.cameraId]:{...frame.objects[frame.cameraId]}};
 for(const t of map.get(shot.id))objects[frame.cameraId][t.property]=sampleTrack(t,frame.localFrame);
 return {...frame,objects};
}
export function restoreCamera(saved,seq,map){
 if(!Array.isArray(saved)||saved.length>seq.clips.length)return false;const next=new Map();
 for(const pair of saved){if(!Array.isArray(pair)||pair.length!==2)return false;const [id,tracks]=pair,shot=seq.clips.find(c=>c.id===id);if(!shot||shot.locked||next.has(id)||!Array.isArray(tracks)||tracks.length!==3||new Set(tracks.map(t=>t?.property)).size!==3)return false;
 for(const t of tracks){if(!t||t.objectId!==shot.cameraId||!['position','target','focalLength'].includes(t.property)||!Array.isArray(t.keys)||t.keys.length>300||!validateTrack(t,shot.frames)||!t.keys.every(k=>t.property==='focalLength'?k.value>=22&&k.value<=85:vec(k.value)))return false;}next.set(id,clone(tracks));}
 for(const [id,t] of next)map.set(id,t);return true;
}
