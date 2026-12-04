import {compileSequence} from './timeline.js';
export const FPS=24;
export const ACTORS=[{id:'lin',name:'小林',color:0xe8e9e9},{id:'zhou',name:'小周',color:0xc9d5e2}];
export const ACTIONS={'walk':'行走','idle-a':'站立','greeting':'招手','idle-talking':'交谈','idle-listening':'倾听','head-nod':'点头','sitting-enter':'坐下','sitting-idle':'坐姿','sitting-exit':'起身','turn-left-90':'左转','turn-right-90':'右转','open-door':'开门','pick-up':'拾取','pickup-table':'桌面拾取','sitting-writing':'坐姿书写'};
const k=(frame,value,interpolation='linear')=>({frame,value,interpolation});
const tr=(objectId,property,keys)=>({objectId,property,keys});
const pos=(id,a,b,n)=>tr(id,'position',[k(0,a,'smooth'),k(n,b)]);
const yaw=(id,v)=>tr(id,'yaw',[k(0,v)]);
const cam=(id,a,b,t,f,n)=>[pos(id,a,b,n),tr(id,'target',[k(0,t)]),tr(id,'focalLength',[k(0,f)])];
export function makeDemo(){
 const n=96,m=120,l=120;
 const a=[-.9,0,0],b=[1.1,0,.1];
 const shots=[
 {id:'s01',title:'进入教室',size:'全景',frames:n,cameraId:'c1',tracks:[pos('lin',[-2.6,0,0],a,n),yaw('lin',90),pos('zhou',b,b,n),yaw('zhou',-90),...cam('c1',[4.5,2.9,7.5],[3.8,2.5,6.8],[-.5,1,0],32,n)]},
 {id:'s02',title:'彼此问候',size:'双人中景',frames:m,cameraId:'c2',tracks:[pos('lin',a,a,m),yaw('lin',90),pos('zhou',b,b,m),yaw('zhou',-90),...cam('c2',[.15,1.6,5.7],[.15,1.6,5.1],[.1,1.2,0],42,m)]},
 {id:'s03',title:'最后的告别',size:'近景',frames:l,cameraId:'c3',tracks:[pos('lin',a,a,l),yaw('lin',90),pos('zhou',b,b,l),yaw('zhou',-90),...cam('c3',[-2.8,1.65,4.1],[-2.4,1.65,3.8],[1.1,1.43,.1],58,l)]}
 ];
 const span=(start,end,clip,loop=false)=>({start,end,clip,loop});
 const spans={lin:[span(0,96,'walk',true),span(96,144,'greeting'),span(144,216,'idle-listening',true),span(216,336,'idle-talking',true)],zhou:[span(0,96,'idle-a',true),span(96,144,'idle-listening',true),span(144,216,'idle-talking',true),span(216,264,'head-nod'),span(264,336,'idle-listening',true)]};
 const sequence=compileSequence({fps:FPS,shots});
 validateSpans(spans,sequence);return {sequence,spans};
}
export function validateSpans(spans,seq){for(const a of ACTORS){let cursor=0;for(const s of spans[a.id]??[]){if(s.start!==cursor||!Number.isInteger(s.end)||s.end<=s.start||!Object.hasOwn(ACTIONS,s.clip))throw Error('Invalid action span');cursor=s.end;}if(cursor!==seq.totalFrames)throw Error('Incomplete action track');}}
export function spanAt(row,frame,fps=FPS){const i=row.findIndex(s=>s.start<=frame&&frame<s.end);if(i<0)throw Error('Action frame out of range');const current=row[i],prev=row[i-1],weight=prev&&prev.clip!==current.clip?Math.min(1,(frame-current.start+1)/Math.max(1,Math.min(Math.round(.2*fps),current.end-current.start))):1;return {current,previous:weight<1?prev:null,weight,seconds:(frame-current.start)/fps,previousSeconds:prev?(prev.end-prev.start-1)/fps:0};}
