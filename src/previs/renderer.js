import * as THREE from '../vendor/three/build/three.module.min.js';
import {GLTFLoader} from '../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../vendor/three/examples/jsm/libs/meshopt_decoder.module.js';
import {clone as cloneRig} from '../vendor/three/examples/jsm/utils/SkeletonUtils.js';
import {focalLengthToVerticalFov} from './timeline.js';
import {ACTORS,spanAt} from './demo.js';
import {buildEnvironments} from './environments.js';
import {createContactProps,applyContacts} from './contacts.js';
import {estimateStride,gaitTime} from './locomotion.js';
const base=new URL('../../assets/previs/human/',import.meta.url);
function actorFrom(gltf,a){
 const model=cloneRig(gltf.scene);let bones=0;
 model.traverse(o=>{if(o.isSkinnedMesh){bones+=o.skeleton.bones.length;o.frustumCulled=false;}if(o.isMesh){o.material=new THREE.MeshStandardMaterial({color:a.color,roughness:.63});o.castShadow=true;o.receiveShadow=true;}});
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
// Rendering adapter: the caller supplies a compatible WebGL canvas and dimensions.
export async function createPreview(canvas,ids,actorSpecs=ACTORS,{width=canvas.width||640,height=canvas.height||360,pixelRatio=1,assetLoader=null}={}){
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xd5dce0);scene.fog=new THREE.Fog(0xd5dce0,16,30);
 const r=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(Math.max(1,Math.min(Number(pixelRatio)||1,1.5)));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
 scene.add(new THREE.HemisphereLight(0xffffff,0x8c969e,1.3));const fill=new THREE.DirectionalLight(0xc9e2ff,1.35);fill.position.set(5,3,-2);scene.add(fill);const sun=new THREE.DirectionalLight(0xfff4df,2.65);sun.position.set(-4,7,4);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.camera.left=-7;sun.shadow.camera.right=7;sun.shadow.camera.top=7;sun.shadow.camera.bottom=-7;sun.shadow.normalBias=.025;scene.add(sun);const rim=new THREE.DirectionalLight(0xffe1ba,.85);rim.position.set(0,3,-5);scene.add(rim);const environments=buildEnvironments(THREE);for(const group of environments.values())scene.add(group);
 const camera=new THREE.PerspectiveCamera(45,16/9,.05,80);
 await MeshoptDecoder.ready;const loader=assetLoader||new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const [gltf,...motion]=await Promise.all([loader.loadAsync(new URL('model.glb',base).href),...ids.map(id=>loader.loadAsync(new URL('animations/'+id+'.glb',base).href))]);
 const clips=new Map(ids.map((id,i)=>{if(motion[i].animations.length!==1)throw Error('Expected one clip '+id);return [id,normalizeClip(motion[i].animations[0])];}));
 const actors=new Map(actorSpecs.map(a=>[a.id,actorFrom(gltf,a)]));
 for(const a of actors.values()){scene.add(a.root);a.props=createContactProps(THREE,scene);const names=new Set();a.model.traverse(o=>{if(o.isBone)names.add(o.name);});for(const [id,c] of clips){const missing=c.tracks.find(t=>!names.has(t.name.split('.')[0]));if(missing)throw Error('Rig mismatch '+id+': '+missing.name);const action=a.mixer.clipAction(c);action.play();action.paused=true;action.enabled=false;a.actions.set(id,action);}calibrateWalk(a);}
 let last=null;
 function resize(w=width,h=height){if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)throw Error('Invalid render dimensions');r.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(last)render(...last);}
 function render(f,spans,fps,lens=null,environment='classroom'){last=[f,spans,fps,lens,environment];const outdoor=environment==='outdoor';scene.background.setHex(outdoor?0xbdd3df:0xd5dce0);scene.fog.color.copy(scene.background);sun.intensity=outdoor?3.1:2.65;fill.intensity=outdoor?.95:1.35;for(const [id,group] of environments)group.visible=id===environment;for(const [id,a] of actors){const o=f.objects[id];a.root.position.set(...o.position);a.root.rotation.y=THREE.MathUtils.degToRad(o.yaw);const state=spanAt(spans[id],f.frame,fps);a.root.visible=state.current.visible!==false;a.props.chair.visible=false;a.props.prop.visible=false;a.props.desk.visible=false;if(a.root.visible){pose(a,state,f.motionDistance?.[id]??null);if(state.current.clip==='walk'&&state.weight===1&&Number.isFinite(a.walkFloor)){a.root.updateMatrixWorld(true);const floor=Math.min(...['l','r'].map(side=>a.model.getObjectByName('foot_'+side).getWorldPosition(new THREE.Vector3()).y));a.root.position.y+=THREE.MathUtils.clamp(a.walkFloor-floor,-.08,.08);}applyContacts(THREE,a,state,a.props);}}const c=f.objects[f.cameraId];camera.position.set(...c.position);camera.lookAt(...c.target);camera.fov=focalLengthToVerticalFov(lens??c.focalLength,36,camera.aspect);camera.updateProjectionMatrix();r.render(scene,camera);}
 resize();
 return {render,resize,capture(){if(typeof canvas.toDataURL!=='function')throw Error('Canvas does not support synchronous image capture');return canvas.toDataURL('image/jpeg',.75);},diagnostics(){return {bones:[...actors.values()].map(a=>a.bones),clips:[...clips.keys()],triangles:r.info.render.triangles,strides:[...actors.values()].map(a=>a.stride),contacts:[...actors.values()].map(a=>({chair:a.props.chair.visible,prop:a.props.prop.visible}))};},boneSnapshot(){return [...actors.values()].map(a=>a.model.getObjectByName('upperarm_l')?.quaternion.toArray());},dispose(){const geometries=new Set(),materials=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)for(const m of [].concat(o.material))materials.add(m);});for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const a of actors.values()){a.mixer.stopAllAction();a.mixer.uncacheRoot(a.model);}r.dispose();}};
}
