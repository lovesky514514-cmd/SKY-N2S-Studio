import {pathDistance} from './locomotion.js';
// Independent frame-based previs experiment. See docs/previs-redesign.md.
const clone=x=>JSON.parse(JSON.stringify(x));
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const finite=Number.isFinite;
const isFrame=n=>Number.isSafeInteger(n)&&n>=0;
const vector=v=>Array.isArray(v)&&v.length===3&&v.every(finite);
const positive=n=>finite(n)&&n>0;
export function validateTrack(t,duration){
 if(!t||typeof t.objectId!=='string'||!t.objectId||!['position','target','yaw','focalLength'].includes(t.property)||!Array.isArray(t.keys)||!t.keys.length)return false;
 return t.keys.every((k,i)=>k&&isFrame(k.frame)&&k.frame<=duration&&(!i||k.frame>t.keys[i-1].frame)&&['linear','smooth','hold'].includes(k.interpolation??'linear')&&(['position','target'].includes(t.property)?vector(k.value):t.property==='focalLength'?positive(k.value):finite(k.value)));
}
export function sampleTrack(t,frame){
 if(!finite(frame))throw Error('Invalid time');
 const keys=t.keys;
 if(frame<=keys[0].frame)return clone(keys[0].value);
 if(frame>=keys.at(-1).frame)return clone(keys.at(-1).value);
 let lo=0,hi=keys.length-1;
 while(hi-lo>1){const m=(hi+lo)>>1;if(keys[m].frame<=frame)lo=m;else hi=m;}
 const a=keys[lo],b=keys[hi];let x=(frame-a.frame)/(b.frame-a.frame);
 if(a.interpolation==='hold')x=0;if(a.interpolation==='smooth')x=x*x*(3-2*x);
 if(Array.isArray(a.value))return a.value.map((v,i)=>v+(b.value[i]-v)*x);
 if(t.property==='yaw')return a.value+(((b.value-a.value+180)%360+360)%360-180)*x;
 return a.value+(b.value-a.value)*x;
}
export function compileSequence(seq){
 if(!seq||!Number.isInteger(seq.fps)||seq.fps<1||seq.fps>120||!Array.isArray(seq.shots)||!seq.shots.length||seq.shots.length>500)throw Error('Invalid sequence');
 let cursor=0;const ids=new Set();
 const clips=seq.shots.map(sh=>{
  if(!sh||typeof sh.id!=='string'||!sh.id||ids.has(sh.id)||!isFrame(sh.frames)||sh.frames<1||sh.frames>seq.fps*3600||typeof sh.cameraId!=='string'||!sh.cameraId||!Array.isArray(sh.tracks)||sh.tracks.length>200)throw Error('Invalid shot');
  ids.add(sh.id);const targets=new Set();
  for(const t of sh.tracks){if(!validateTrack(t,sh.frames))throw Error('Invalid track');const k=JSON.stringify([t.objectId,t.property]);if(targets.has(k))throw Error('Duplicate track');targets.add(k);}
  const clip={...clone(sh),start:cursor,end:cursor+sh.frames};cursor=clip.end;return clip;
 });
 return {fps:seq.fps,totalFrames:cursor,clips};
}
export function evaluateFrame(seq,frame){
 if(!finite(frame))throw Error('Invalid time');
 const f=clamp(Math.floor(frame),0,seq.totalFrames-1);
 const clip=seq.clips.find(c=>f>=c.start&&f<c.end),localFrame=f-clip.start;
 const objects=Object.create(null),motionDistance=Object.create(null);
 for(const tr of clip.tracks){objects[tr.objectId]??=Object.create(null);objects[tr.objectId][tr.property]=sampleTrack(tr,localFrame);if(tr.property==='position'&&tr.objectId!==clip.cameraId)motionDistance[tr.objectId]=pathDistance(tr,0,localFrame,sampleTrack);}
 return {frame:f,seconds:f/seq.fps,shotId:clip.id,cameraId:clip.cameraId,localFrame,objects,motionDistance};
}
export function createClock(seq,{now=()=>performance.now()}={}){
 let playing=false,baseFrame=0,baseTime=0;
 const read=()=>playing?Math.min(seq.totalFrames-1,baseFrame+Math.floor(Math.max(0,now()-baseTime)*seq.fps/1000)):baseFrame;
 return {seek(f){if(!finite(f))throw Error('Invalid time');baseFrame=clamp(Math.floor(f),0,seq.totalFrames-1);baseTime=now();return evaluateFrame(seq,baseFrame);},play(){if(!playing){baseTime=now();playing=true;}},pause(){baseFrame=read();playing=false;return evaluateFrame(seq,baseFrame);},tick(){const f=read();if(f===seq.totalFrames-1&&playing){baseFrame=f;playing=false;}return evaluateFrame(seq,f);},get playing(){return playing;}};
}
export function focalLengthToVerticalFov(focalLength,sensorWidth,aspect){
 if(!positive(focalLength)||!positive(sensorWidth)||!positive(aspect))throw Error('Invalid optics');
 return 2*Math.atan(sensorWidth/(2*aspect*focalLength))*180/Math.PI;
}
