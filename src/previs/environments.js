import {dressEnvironment} from './scene-detail.js';
export const SCENES={classroom:'教室',corridor:'走廊',dorm:'宿舍',outdoor:'室外'};
export function sceneKind(name){const s=String(name??'');return /宿舍|寝室/.test(s)?'dorm':/走廊|楼道|过道/.test(s)?'corridor':/操场|室外|校园|长椅|花园|广场/.test(s)?'outdoor':'classroom';}
export function buildEnvironments(T){
 const groups=new Map();
 const box=(g,size,p,color)=>{const m=new T.Mesh(new T.BoxGeometry(...size),new T.MeshStandardMaterial({color,roughness:.85}));m.position.set(...p);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
 const room=(g)=>{box(g,[14,.12,12],[0,-.08,0],0xc8ccd0);box(g,[14,3.6,.14],[0,1.8,-3.7],0xe5e6e5);box(g,[.14,3.6,9],[-6.8,1.8,0],0xc2ccd4);};
 const table=(g,x,z)=>{box(g,[1.5,.075,.72],[x,.76,z],0xb4a28c);for(const dx of [-.65,.65])for(const dz of [-.26,.26])box(g,[.055,.72,.055],[x+dx,.36,z+dz],0x74828b);};
 const chair=(g,x,z)=>{box(g,[.48,.06,.47],[x,.45,z],0xb6a28a);box(g,[.48,.43,.06],[x,.69,z-.21],0xb6a28a);for(const dx of [-.19,.19])for(const dz of [-.18,.18])box(g,[.04,.43,.04],[x+dx,.215,z+dz],0x78868f);};
 const window=(g,x)=>{box(g,[1.7,1.5,.08],[x,2.2,-3.6],0x9fbed1);box(g,[.06,1.5,.10],[x,2.2,-3.53],0xf3f5f6);box(g,[1.7,.06,.10],[x,2.2,-3.53],0xf3f5f6);};
 for(const id of Object.keys(SCENES)){const g=new T.Group();g.name=id;groups.set(id,g);
 if(id==='classroom'){room(g);for(const x of [-4,-2])window(g,x);box(g,[4.1,1.3,.08],[1.6,2.2,-3.58],0x365675);for(const x of [-2.5,0,2.5]){table(g,x,-2.2);chair(g,x,-1.55);}}
 if(id==='corridor'){room(g);for(const x of [-4.7,-1.5,1.7,4.9]){box(g,[.96,2.12,.12],[x,1.06,-3.55],0x8193a2);box(g,[.07,.075,.06],[x+.34,.96,-3.45],0xced0d2);box(g,[1.1,.1,.22],[x,2.2,-3.52],0x596b7d);}}
 if(id==='dorm'){room(g);window(g,0);for(const x of [-4,3.9]){box(g,[1.25,.35,2.15],[x,.28,-2.1],0x939da3);box(g,[1.22,.18,2.1],[x,.54,-2.1],0xe7e8e8);box(g,[1.05,.14,.45],[x,.69,-2.86],0xb1beca);}table(g,0,-2.4);chair(g,0,-1.65);}
 if(id==='outdoor'){box(g,[18,.12,15],[0,-.08,0],0xabb7c1);box(g,[12,.025,3],[0,.001,0],0xc3c6c0);box(g,[15,.025,2.6],[0,.003,-4.3],0xb88d7d);for(const x of [-5,-2.5,2.5,5]){box(g,[.2,2,.2],[x,1,-3],0x827d69);const tree=new T.Mesh(new T.IcosahedronGeometry(.85,1),new T.MeshStandardMaterial({color:0x789276}));tree.position.set(x,2.35,-3);tree.castShadow=true;g.add(tree);}box(g,[2.2,.10,.56],[0,.48,-2.1],0xb29b80);box(g,[2.2,.44,.09],[0,.76,-2.36],0xb29b80);for(const x of [-.85,.85])box(g,[.12,.48,.4],[x,.24,-2.1],0x6e7c84);}
 dressEnvironment(T,g,id);g.visible=id==='classroom';
 }return groups;
}
