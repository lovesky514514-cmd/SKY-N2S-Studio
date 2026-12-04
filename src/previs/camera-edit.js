import {sampleTrack,validateTrack} from './timeline.js';
const vec=v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<=40);
const clone=v=>JSON.parse(JSON.stringify(v));
export function composeCamera(positions,size,index=0){
 const pts=positions.length?positions:[[0,0,0]],center=pts.reduce((n,p)=>n+p[0],0)/pts.length;
 const lens=({'远景':24,'全景':28,'中景':40,'近景':55,'特写':70})[size]||35;
 if(pts.length===2&&lens>=40){
  const subject=pts[index%2],other=pts[1-index%2],side=Math.sign(other[0]-subject[0])||1;
  return {position:[other[0]+side*.8,1.65,2.8],target:[subject[0],1.35,subject[2]],focalLength:lens,style:index%2?'反打':'正打'};
 }
 return {position:[center+.6,1.85,Math.max(pts.length*1.5,lens>=55?3.8:6)],target:[center,lens>=55?1.4:1,0],focalLength:lens,style:'主镜头'};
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
