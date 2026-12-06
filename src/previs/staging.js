// Deterministic swept separation for actor roots, in metres on the acting plane.
export const MIN_GAP=1.55;
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]);
export const seated=clip=>clip.startsWith('sitting-');
export function defaultPositions(actors){
 return new Map(actors.map((a,i)=>[a.id,[(i%3-(Math.min(actors.length,3)-1)/2)*1.8,0,actors.length>3?(i<3?-.9:.9):0]]));
}
export function sweptDistance(a,b,c,d){
 const x=a[0]-c[0],z=a[2]-c[2],u=b[0]-d[0]-x,v=b[2]-d[2]-z;
 const t=Math.max(0,Math.min(1,-(x*u+z*v)/(u*u+v*v||1)));
 return Math.hypot(x+t*u,z+t*v);
}
export function stageActors(entries,seconds){
 const placed=[];
 for(const e of entries){
  const desired=e.start.slice();const candidates=[desired];
  for(let x=-3.6;x<=3.61;x+=.6)for(let z=-1.5;z<=1.51;z+=.5)candidates.push([x,0,z]);
  candidates.sort((a,b)=>distance(a,desired)-distance(b,desired));
  const start=candidates.find(p=>placed.every(q=>distance(p,q.start)>=MIN_GAP))||desired;
  placed.push({...e,start,end:start.slice(),adjusted:distance(start,desired)>.01});
 }
 for(const e of placed){
  if(e.clip!=='walk')continue;
  const length=Math.min(1.4,seconds*.35);const directions=[[1,0],[-1,0],[0,1],[0,-1]];
  let found=false;
  for(const scale of [1,.75,.5,.25]){
   for(const [dx,dz] of directions){const end=[e.start[0]+dx*length*scale,0,e.start[2]+dz*length*scale];
    if(Math.abs(end[0])>3.8||Math.abs(end[2])>1.5)continue;
    if(placed.every(q=>q===e||sweptDistance(e.start,end,q.start,q.end)>=MIN_GAP-1e-8)){e.end=end;found=true;break;}
   }if(found)break;
  }
  e.blocked=!found;
 }
 return placed.map(e=>{const peers=placed.filter(q=>q!==e),mid=p=>p.start.map((v,i)=>(v+p.end[i])/2);const p=mid(e);const target=peers.length?peers.reduce((s,q)=>{const m=mid(q);return [s[0]+m[0]/peers.length,0,s[2]+m[2]/peers.length]},[0,0,0]):[p[0]+.3,0,p[2]+1];const dx=e.clip==='walk'&&!e.blocked?e.end[0]-e.start[0]:target[0]-p[0],dz=e.clip==='walk'&&!e.blocked?e.end[2]-e.start[2]:target[2]-p[2];return {...e,mid:p,yaw:Math.hypot(dx,dz)>.01?Math.atan2(dx,dz)*180/Math.PI:0};});
}
