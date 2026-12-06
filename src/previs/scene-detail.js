// Lightweight campus set dressing; preserve the clear central acting area.
export function dressEnvironment(T,group,id){
 const materials=new Map();
 function material(color,roughness=.85){const key=color+':'+roughness;if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness}));return materials.get(key);}
 function mesh(geometry,p,color,roughness){const m=new T.Mesh(geometry,material(color,roughness));m.position.set(...p);m.castShadow=true;m.receiveShadow=true;group.add(m);return m;}
 const box=(size,p,color,roughness)=>mesh(new T.BoxGeometry(...size),p,color,roughness);
 const book=(x,y,z,color)=>{box([.23,.038,.32],[x,y,z],color);box([.20,.024,.30],[x,y,z+.006],0xe5dfd2);};
 if(id!=='outdoor'){
  for(let x=-6;x<=6;x++)box([.012,.002,10],[x,-.015,0],0x9ca6ac);
  for(let z=-5;z<=5;z++)box([13,.002,.012],[0,-.015,z],0x9ca6ac);
  box([13.6,.13,.07],[0,.065,-3.59],0x7b8790);
  box([.07,.13,8.7],[-6.69,.065,0],0x7b8790);
  box([13.6,.06,.075],[0,3.25,-3.57],0xb2b8b8);
 }
 if(id==='classroom'){
  for(const x of [-4,-2]){
   for(const dx of [-.87,.87])box([.09,1.62,.11],[x+dx,2.2,-3.49],0xf2eee5);
   for(const dy of [-.79,.79])box([1.82,.08,.11],[x,2.2+dy,-3.49],0xf2eee5);
   box([1.94,.08,.29],[x,1.39,-3.48],0xc8c4b8);
  }
  box([4.24,.08,.14],[1.6,1.50,-3.47],0xb4a78e);
  for(const x of [-2.5,0,2.5]){book(x-.22,.82,-2.2,0x56787e);book(x-.22,.86,-2.2,0xb87958);box([.11,.13,.11],[x+.48,.86,-2.35],0xc2a878);}
  const clock=mesh(new T.CylinderGeometry(.23,.23,.045,32),[4.8,2.75,-3.55],0xf3f0df);clock.rotation.x=Math.PI/2;
  box([.025,.15,.014],[4.8,2.80,-3.51],0x34434a);box([.11,.018,.014],[4.85,2.75,-3.51],0x34434a);
 }
 if(id==='corridor'){
  for(const x of [-4.7,-1.5,1.7,4.9]){
   for(const dx of [-.53,.53])box([.10,2.23,.15],[x+dx,1.115,-3.43],0x515f6b);
   box([1.16,.10,.15],[x,2.24,-3.43],0x515f6b);
   box([.32,.14,.015],[x,1.86,-3.45],0xd8c7a6);
   box([.75,.028,.025],[x,1.15,-3.47],0x667985);
  }
  box([13.1,.18,.04],[0,1.05,-3.62],0xa8b9b8);
  for(const x of [-4.4,0,4.4])box([1.45,.06,.38],[x,3.4,-.6],0xf5f0d8);
 }
 if(id==='dorm'){
  for(const x of [-4,3.9]){
   box([1.21,.035,1.19],[x,.66,-1.89],0x8c9ea4);
   for(const dx of [-.57,.57])box([.055,.57,.055],[x+dx,.29,-1.10],0x69767b);
   box([1.26,.07,.07],[x,.28,-1.06],0x69767b);
  }
  book(-.2,.82,-2.4,0x6b7d93);book(.10,.82,-2.45,0xb28c68);
  box([.7,1.65,.46],[2.3,.825,-3.30],0xadb8ba);
  box([.025,1.52,.025],[2.3,.85,-3.05],0x74818a);
 }
 if(id==='outdoor'){
  for(const z of [-5.75,1.65])box([15,.06,.12],[0,.04,z],0xd1cbb8);
  for(let x=-7;x<=7;x++)box([.025,.006,2.5],[x,.015,-4.3],0xe1c9ac);
  for(const x of [-5,-2.5,2.5,5]){
   box([1.6,.07,1.55],[x,.03,-3],0x899a78);
   for(const [dx,dy,dz] of [[-.34,.2,0],[.36,.35,.12],[0,.64,-.14]])mesh(new T.IcosahedronGeometry(.61,1),[x+dx,2.35+dy,-3+dz],0x789276);
  }
  for(const x of [-6,6]){mesh(new T.CylinderGeometry(.05,.075,2.8,12),[x,1.4,-2.0],0x53636b);box([.34,.12,.25],[x,2.85,-2],0xe6d7ae);}
 }
 return group;
}
