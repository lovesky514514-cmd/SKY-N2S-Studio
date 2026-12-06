// Deterministic distance-driven gait. Sample the actual bound skeleton, not an assumed clip speed.
export function estimateStride(samples){
 if(!Array.isArray(samples)||samples.length<8)return 1;
 const candidates=[];
 for(const side of ['l','r']){
  const feet=samples.map(s=>s[side]);if(feet.some(p=>!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)))continue;
  const low=Math.min(...feet.map(p=>p[1])),high=Math.max(...feet.map(p=>p[1])),threshold=low+Math.max(.025,(high-low)*.28);
  let length=0,count=0;
  for(let i=1;i<feet.length;i++)if(feet[i][1]<=threshold&&feet[i-1][1]<=threshold){length+=Math.hypot(feet[i][0]-feet[i-1][0],feet[i][2]-feet[i-1][2]);count++;}
  if(count>=3){const fraction=count/(feet.length-1);candidates.push(length/Math.max(.2,fraction));}
 }
 return candidates.length?Math.max(.3,Math.min(2.4,candidates.reduce((a,b)=>a+b,0)/candidates.length)):1;
}
export function gaitTime(distance,stride,duration){if(!Number.isFinite(distance)||distance<0||!Number.isFinite(stride)||stride<=0||!Number.isFinite(duration)||duration<=0)throw Error('Invalid gait parameters');return ((distance/stride)%1)*duration;}
export function pathDistance(track,start,end,sample){if(!track||end<=start)return 0;const n=Math.min(32,Math.max(1,Math.ceil(end-start)));let p=sample(track,start),distance=0;for(let i=1;i<=n;i++){const q=sample(track,start+(end-start)*i/n);distance+=Math.hypot(q[0]-p[0],q[2]-p[2]);p=q;}return distance;}
