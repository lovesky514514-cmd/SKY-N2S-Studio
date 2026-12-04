import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {clone as cloneRig} from 'three/addons/utils/SkeletonUtils.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {focalLengthToVerticalFov} from './timeline.js';
import {ACTORS,spanAt} from './demo.js';
const base=new URL('../../assets/previs/human/',import.meta.url);
function box(scene,size,p,color){const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),new THREE.MeshStandardMaterial({color,roughness:.9}));mesh.position.set(...p);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return mesh;}
function classroom(s){
 box(s,[12,.15,10],[0,-.1,0],0xd0d4d7);box(s,[12,4,.15],[0,2,-3.7],0xe5e8e8);box(s,[.15,4,8],[-5.8,2,0],0xc4d0d8);box(s,[4.4,1.35,.08],[.9,2.25,-3.57],0x697f82);
 for(const x of [-3.9,-1.65]){box(s,[1.75,1.9,.07],[x,2.35,-3.55],0xb4d4e7);box(s,[.045,1.9,.09],[x,2.35,-3.49],0xf0f4f6);box(s,[1.75,.05,.09],[x,2.35,-3.49],0xf0f4f6);}
 box(s,[.9,2.15,.1],[-4.8,1.08,-3.53],0xadb7c2);
 for(const x of [-2.7,0,2.7]){const z=-2.25;box(s,[1.6,.09,.75],[x,.76,z],0xb6a58f);for(const dx of [-.65,.65])for(const dz of [-.25,.25])box(s,[.055,.72,.055],[x+dx,.36,z+dz],0x8d989e);}
}
function actorFrom(gltf,a){
 const model=cloneRig(gltf.scene);let bones=0;
 model.traverse(o=>{if(o.isSkinnedMesh){bones+=o.skeleton.bones.length;o.frustumCulled=false;}if(o.isMesh){o.material=new THREE.MeshStandardMaterial({color:a.color,roughness:.8});o.castShadow=true;o.receiveShadow=true;}});
 if(!bones)throw Error('Model has no skin');model.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(model,true),h=b.max.y-b.min.y;if(!Number.isFinite(h)||h<.01)throw Error('Invalid actor bounds');
 const scale=1.72/h;model.scale.setScalar(scale);model.position.set(-(b.min.x+b.max.x)*scale/2,-b.min.y*scale,-(b.min.z+b.max.z)*scale/2);
 const root=new THREE.Group();root.add(model);return {root,model,bones,mixer:new THREE.AnimationMixer(model),actions:new Map()};
}
function normalizeClip(source){const clip=source.clone();for(const t of clip.tracks)if(/^(root|pelvis)\.position$/.test(t.name)){const x=t.values[0],z=t.values[2];for(let i=0;i<t.values.length;i+=3){t.values[i]=x;t.values[i+2]=z;}}return clip;}
function pose(actor,state){
 for(const a of actor.actions.values())a.enabled=false;
 const entries=[[state.current,state.seconds,state.weight]];if(state.previous)entries.push([state.previous,state.previousSeconds,1-state.weight]);
 for(const [s,t,w] of entries){const action=actor.actions.get(s.clip),duration=action.getClip().duration;action.enabled=true;action.paused=true;action.setEffectiveWeight(w);action.time=s.loop?t%duration:Math.min(t,Math.max(0,duration-.00001));}
 actor.mixer.update(0);
}
export async function createPreview(canvas,ids,actorSpecs=ACTORS){
 const scene=new THREE.Scene();scene.background=new THREE.Color(0xc9d3da);scene.fog=new THREE.Fog(0xc9d3da,16,30);
 const r=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(Math.min(devicePixelRatio||1,1.5));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;
 scene.add(new THREE.HemisphereLight(0xffffff,0x9b9a93,2.1));const sun=new THREE.DirectionalLight(0xfff4df,3);sun.position.set(-4,7,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-7;sun.shadow.camera.right=7;sun.shadow.camera.top=7;sun.shadow.camera.bottom=-7;sun.shadow.normalBias=.02;scene.add(sun);classroom(scene);
 const camera=new THREE.PerspectiveCamera(45,16/9,.05,80),orbit=new THREE.PerspectiveCamera(45,16/9,.05,80);orbit.position.set(6,4,8);
 const controls=new OrbitControls(orbit,canvas);controls.target.set(0,1,0);controls.update();controls.enabled=false;
 await MeshoptDecoder.ready;const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const [gltf,...motion]=await Promise.all([loader.loadAsync(new URL('model.glb',base).href),...ids.map(id=>loader.loadAsync(new URL('animations/'+id+'.glb',base).href))]);
 const clips=new Map(ids.map((id,i)=>{if(motion[i].animations.length!==1)throw Error('Expected one clip '+id);return [id,normalizeClip(motion[i].animations[0])];}));
 const actors=new Map(actorSpecs.map(a=>[a.id,actorFrom(gltf,a)]));
 for(const a of actors.values()){scene.add(a.root);const names=new Set();a.model.traverse(o=>{if(o.isBone)names.add(o.name);});for(const [id,c] of clips){const missing=c.tracks.find(t=>!names.has(t.name.split('.')[0]));if(missing)throw Error('Rig mismatch '+id+': '+missing.name);const action=a.mixer.clipAction(c);action.play();action.paused=true;action.enabled=false;a.actions.set(id,action);}}
 let free=false,last=null;
 function resize(){const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);r.setSize(w,h,false);camera.aspect=w/h;orbit.aspect=w/h;orbit.updateProjectionMatrix();}
 function render(f,spans,fps,lens=null){last=[f,spans,fps,lens];for(const [id,a] of actors){const o=f.objects[id];a.root.position.set(...o.position);a.root.rotation.y=THREE.MathUtils.degToRad(o.yaw);const state=spanAt(spans[id],f.frame,fps);a.root.visible=state.current.visible!==false;if(a.root.visible)pose(a,state);}const c=f.objects[f.cameraId];camera.position.set(...c.position);camera.lookAt(...c.target);camera.fov=focalLengthToVerticalFov(lens??c.focalLength,36,camera.aspect);camera.updateProjectionMatrix();r.render(scene,free?orbit:camera);}
 const ro=new ResizeObserver(()=>{resize();if(last)render(...last);});ro.observe(canvas);resize();controls.addEventListener('change',()=>{if(free&&last)render(...last);});
 return {render,setFree(v){free=v;controls.enabled=v;if(last)render(...last);},capture(){return canvas.toDataURL('image/jpeg',.8);},diagnostics(){return {bones:[...actors.values()].map(a=>a.bones),clips:[...clips.keys()],triangles:r.info.render.triangles};},boneSnapshot(){return [...actors.values()].map(a=>a.model.getObjectByName('upperarm_l')?.quaternion.toArray());},dispose(){ro.disconnect();controls.dispose();r.dispose();}};
}
