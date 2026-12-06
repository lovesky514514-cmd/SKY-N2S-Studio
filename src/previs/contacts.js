// Contact helpers for the verified Mesh2Motion 66-joint rig. All operations are per-frame.
export function aimBone(T,bone,child,target,strength=1){
 if(!bone||!child||!bone.parent)return;
 bone.updateWorldMatrix(true,true);
 const origin=bone.getWorldPosition(new T.Vector3());
 const from=child.getWorldPosition(new T.Vector3()).sub(origin),to=target.clone().sub(origin);
 if(from.lengthSq()<1e-8||to.lengthSq()<1e-8)return;
 const delta=new T.Quaternion().setFromUnitVectors(from.normalize(),to.normalize());
 const world=bone.getWorldQuaternion(new T.Quaternion());
 const parentInv=bone.parent.getWorldQuaternion(new T.Quaternion()).invert();
 const goal=parentInv.multiply(delta.multiply(world));bone.quaternion.slerp(goal,strength);bone.updateWorldMatrix(true,true);
}
export function reachHand(T,model,target,side='r',strength=.7){
 const upper=model.getObjectByName('upperarm_'+side),lower=model.getObjectByName('lowerarm_'+side),hand=model.getObjectByName('hand_'+side);
 if(!upper||!lower||!hand)return false;
 // CCD with bounded iterations, retains the original animated pose as its initial condition.
 for(let i=0;i<5;i++){aimBone(T,lower,hand,target,strength);aimBone(T,upper,hand,target,strength);}
 return true;
}
export function createContactProps(T,scene){
 const mat=new T.MeshStandardMaterial({color:0xd6c4a9,roughness:.85});
 const chair=new T.Group();
 const part=(size,p)=>{const m=new T.Mesh(new T.BoxGeometry(...size),mat);m.position.set(...p);m.castShadow=true;m.receiveShadow=true;chair.add(m);};
 part([.46,.06,.48],[0,.43,0]);part([.46,.42,.06],[0,.68,-.22]);for(const x of [-.18,.18])for(const z of [-.18,.18])part([.045,.4,.045],[x,.2,z]);
 const desk=new T.Group();
 const tabletop=new T.Mesh(new T.BoxGeometry(.78,.06,.46),mat);tabletop.position.set(0,.75,0);tabletop.castShadow=true;tabletop.receiveShadow=true;desk.add(tabletop);
 for(const x of [-.34,.34])for(const z of [-.19,.19]){const leg=new T.Mesh(new T.BoxGeometry(.045,.72,.045),mat);leg.position.set(x,.36,z);leg.castShadow=true;desk.add(leg);}
 const paper=new T.Mesh(new T.BoxGeometry(.29,.008,.20),new T.MeshStandardMaterial({color:0xf7f5e9}));paper.position.set(.08,.787,0);desk.add(paper);scene.add(desk);desk.visible=false;
 const prop=new T.Mesh(new T.BoxGeometry(.16,.025,.11),new T.MeshStandardMaterial({color:0x8aadc4,roughness:.7}));prop.castShadow=true;scene.add(chair,prop);chair.visible=prop.visible=false;
 return {chair,prop,desk};
}
export function applyContacts(T,actor,state,props){
 const name=state.current.clip,phase=Math.min(1,state.seconds/Math.max(.001,actor.actions.get(name).getClip().duration));
 const seated=['sitting-enter','sitting-idle','sitting-exit','sitting-writing'].includes(name);
 const pickup=['pick-up','pickup-table'].includes(name);
 props.chair.visible=seated;props.prop.visible=pickup;props.desk.visible=false;
 actor.root.updateMatrixWorld(true);
 if(seated){
  const hip=actor.model.getObjectByName('pelvis');
  if(hip){const p=hip.getWorldPosition(new T.Vector3());props.chair.position.set(p.x,0,p.z);props.chair.rotation.y=actor.root.rotation.y;
   // Align pelvis height during the settled portion only; not a collision solver.
   const weight=name==='sitting-enter'?Math.max(0,(phase-.55)/.45):name==='sitting-exit'?Math.max(0,1-phase*2):1;
   actor.root.position.y+=Math.max(-.3,Math.min(.3,.49-p.y))*weight;
   if(name==='sitting-writing'){
    const yaw=actor.root.rotation.y,forward=new T.Vector3(Math.sin(yaw),0,Math.cos(yaw));
    const center=new T.Vector3(p.x,0,p.z).addScaledVector(forward,.63);
    props.desk.position.copy(center);props.desk.rotation.y=yaw;props.desk.visible=true;props.desk.updateMatrixWorld(true);
    const target=props.desk.localToWorld(new T.Vector3(.12+.04*Math.sin(state.seconds*5),.804,0));
    actor.root.updateMatrixWorld(true);reachHand(T,actor.model,target,'r',.45);
   }
  }
 }
 if(pickup){
  const hand=actor.model.getObjectByName('hand_r');if(!hand)return;
  const target=actor.root.localToWorld(new T.Vector3(.18,name==='pickup-table'?.76:.12,.45));
  if(phase>.15&&phase<.55)reachHand(T,actor.model,target,'r',.35);
  if(phase>=.48){hand.updateWorldMatrix(true,false);props.prop.position.copy(hand.getWorldPosition(new T.Vector3()));props.prop.quaternion.copy(hand.getWorldQuaternion(new T.Quaternion()));}
  else{props.prop.position.copy(target);props.prop.quaternion.identity();}
 }
}
