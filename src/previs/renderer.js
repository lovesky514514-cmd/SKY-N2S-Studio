import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {clone as cloneRig} from 'three/addons/utils/SkeletonUtils.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {focalLengthToVerticalFov} from './timeline.js';
import {ACTORS,spanAt} from './demo.js';
import {buildEnvironments} from './environments.js';
import {createContactProps,applyContacts} from './contacts.js';
import {estimateStride,gaitTime} from './locomotion.js';
const base=new URL('../../assets/previs/human/',import.meta.url);
function actorFrom(gltf,a){
 const model=cloneRig(gltf.scene);let bones=0;
 model.traverse(o=>{if(o.isSkinnedMesh){bones+=o.skeleton.bones.length;o.frustumCulled=false;}if(o.isMesh){o.material=new THREE.MeshStandardMaterial({color:a.color,roughness:.8});o.castShadow=true;o.receiveShadow=true;}});
 if(!bones)throw Error('Model has no skin');model.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(model,true),h=b.max.y-b.min.y;if(!Number.isFinite(h)||h<.01)throw Error('Invalid actor bounds');
 const scale=1.72/h;model.scale.setScalar(scale);model.position.set(-(b.min.x+b.max.x)*scale/2,-b.min.y*scale,-(b.min.z+b.max.z)*scale/2);
 const root=new THREE.Group();root.add(model);return {root,model,bones,mixer:new THREE.AnimationMixer(model),actions:new Map()};
}
function normalizeClip(source){const clip=source.clone();for(const t of clip.tracks)if(/^(root|pelvis)\.position$/.test(t.name)){const x=t.values[0],z=t.values[2];for(let i=0;i<t.values.length;i+=3){t.values[i]=x;t.values[i+2]=z;}}return clip;}
function pose(actor,state,distance=null){
 for(const a of actor.actions.values())a.enabled=false;
 const entries=[[state.current,state.seconds,state.weight]];if(state.previous)entries.push([state.previous,state.previousSeconds,1-state.weight]);
 for(const [s,t,w] of entries){const action=actor.actions.get(s.clip),duration=action.getClip().duration;action.enabled=true;action.paused=true;action.setEffectiveWeight(w);action.time=s.clip==='walk'&&distance!==null&&s===state.current?gaitTime(distance,actor.stride||1,duration):s.loop?t%duration:Math.min(t,Math.max(0,duration-.00001));}
 actor.mixer.update(0);
}
function calibrateWalk(a){
 const walk=a.actions.get('walk');if(!walk)return;
 const duration=walk.getClip().duration,samples=[];
 for(const action of a.actions.values())action.enabled=false;
 walk.enabled=true;walk.setEffectiveWeight(1);a.root.position.set(0,0,0);a.root.rotation.set(0,0,0);
 for(let i=0;i<=48;i++){walk.time=Math.min(duration-.00001,duration*i/48);a.mixer.update(0);a.root.updateMatrixWorld(true);const sample={};for(const side of ['l','r'])sample[side]=a.model.getObjectByName('foot_'+side).getWorldPosition(new THREE.Vector3()).toArray();samples.push(sample);}
 a.stride=estimateStride(samples);a.walkFloor=Math.min(...samples.flatMap(s=>[s.l[1],s.r[1]]));walk.enabled=false;
}
export async function createPreview(canvas,ids,actorSpecs=ACTORS){
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xc9d3da);scene.fog=new THREE.Fog(0xc9d3da,16,30);
 const r=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(Math.min(devicePixelRatio||1,1.5));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;
 scene.add(new THREE.HemisphereLight(0xffffff,0x9b9a93,1.8));const fill=new THREE.DirectionalLight(0xc9e2ff,1.1);fill.position.set(5,3,-2);scene.add(fill);const sun=new THREE.DirectionalLight(0xfff4df,3);sun.position.set(-4,7,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-7;sun.shadow.camera.right=7;sun.shadow.camera.top=7;sun.shadow.camera.bottom=-7;sun.shadow.normalBias=.02;scene.add(sun);const environments=buildEnvironments(THREE);for(const group of environments.values())scene.add(group);
 const camera=new THREE.PerspectiveCamera(45,16/9,.05,80),orbit=new THREE.PerspectiveCamera(45,16/9,.05,80);orbit.position.set(6,4,8);
 const controls=new OrbitControls(orbit,canvas);controls.target.set(0,1,0);controls.update();controls.enabled=false;
 await MeshoptDecoder.ready;const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const [gltf,...motion]=await Promise.all([loader.loadAsync(new URL('model.glb',base).href),...ids.map(id=>loader.loadAsync(new URL('animations/'+id+'.glb',base).href))]);
 const clips=new Map(ids.map((id,i)=>{if(motion[i].animations.length!==1)throw Error('Expected one clip '+id);return [id,normalizeClip(motion[i].animations[0])];}));
 const actors=new Map(actorSpecs.map(a=>[a.id,actorFrom(gltf,a)]));
 for(const a of actors.values()){scene.add(a.root);a.props=createContactProps(THREE,scene);const names=new Set();a.model.traverse(o=>{if(o.isBone)names.add(o.name);});for(const [id,c] of clips){const missing=c.tracks.find(t=>!names.has(t.name.split('.')[0]));if(missing)throw Error('Rig mismatch '+id+': '+missing.name);const action=a.mixer.clipAction(c);action.play();action.paused=true;action.enabled=false;a.actions.set(id,action);}calibrateWalk(a);}
 let free=false,last=null;
 function resize(){const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);r.setSize(w,h,false);camera.aspect=w/h;orbit.aspect=w/h;orbit.updateProjectionMatrix();}
 function render(f,spans,fps,lens=null,environment='classroom'){last=[f,spans,fps,lens,environment];for(const [id,group] of environments)group.visible=id===environment;for(const [id,a] of actors){const o=f.objects[id];a.root.position.set(...o.position);a.root.rotation.y=THREE.MathUtils.degToRad(o.yaw);const state=spanAt(spans[id],f.frame,fps);a.root.visible=state.current.visible!==false;a.props.chair.visible=false;a.props.prop.visible=false;if(a.root.visible){pose(a,state,f.motionDistance?.[id]??null);if(state.current.clip==='walk'&&state.weight===1&&Number.isFinite(a.walkFloor)){a.root.updateMatrixWorld(true);const floor=Math.min(...['l','r'].map(side=>a.model.getObjectByName('foot_'+side).getWorldPosition(new THREE.Vector3()).y));a.root.position.y+=THREE.MathUtils.clamp(a.walkFloor-floor,-.08,.08);}applyContacts(THREE,a,state,a.props);}}const c=f.objects[f.cameraId];camera.position.set(...c.position);camera.lookAt(...c.target);camera.fov=focalLengthToVerticalFov(lens??c.focalLength,36,camera.aspect);camera.updateProjectionMatrix();r.render(scene,free?orbit:camera);}
 const ro=new ResizeObserver(()=>{resize();if(last)render(...last);});ro.observe(canvas);resize();controls.addEventListener('change',()=>{if(free&&last)render(...last);});
 return {render,pickActor(clientX,clientY){const rect=canvas.getBoundingClientRect(),ray=new THREE.Raycaster(),pointer=new THREE.Vector2((clientX-rect.left)/rect.width*2-1,-(clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,free?orbit:camera);const roots=[...actors.values()].filter(a=>a.root.visible).map(a=>a.root);const hit=ray.intersectObjects(roots,true)[0];if(!hit)return null;let node=hit.object;while(node){for(const [id,a] of actors)if(node===a.root)return id;node=node.parent;}return null;},setFree(v){free=v;controls.enabled=v;if(last)render(...last);},capture(){if(free){r.render(scene,camera);const image=canvas.toDataURL('image/jpeg',.75);r.render(scene,orbit);return image;}return canvas.toDataURL('image/jpeg',.75);},diagnostics(){return {bones:[...actors.values()].map(a=>a.bones),clips:[...clips.keys()],triangles:r.info.render.triangles,strides:[...actors.values()].map(a=>a.stride),contacts:[...actors.values()].map(a=>({chair:a.props.chair.visible,prop:a.props.prop.visible}))};},boneSnapshot(){return [...actors.values()].map(a=>a.model.getObjectByName('upperarm_l')?.quaternion.toArray());},dispose(){ro.disconnect();controls.dispose();r.dispose();}};
}
