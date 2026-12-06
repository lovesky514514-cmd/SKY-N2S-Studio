import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three/build/three.module.min.js';
import {buildEnvironments} from '../src/previs/environments.js';
import {composeCamera} from '../src/previs/camera-edit.js';
import {makeDemo} from '../src/previs/demo.js';
import {evaluateFrame,focalLengthToVerticalFov} from '../src/previs/timeline.js';
const distance=c=>Math.hypot(c.position[0]-c.target[0],c.position[2]-c.target[2]);
test('shot size changes projected vertical framing and respects subject depth',()=>{
 const p=[[2,0,-1.4]],wide=composeCamera(p,'全景'),close=composeCamera(p,'特写');
 const height=c=>2*distance(c)*Math.tan(focalLengthToVerticalFov(c.focalLength,36,16/9)*Math.PI/360);
 assert.ok(height(wide)>2&&height(close)<.65);assert.equal(close.target[0],2);assert.equal(close.target[2],-1.4);
});
test('three-person close shots select a subject instead of cropping the entire group',()=>{
 const pts=[[-2,0,0],[0,0,1],[2,0,0]],a=composeCamera(pts,'特写',2);
 assert.deepEqual(a.target,[2,1.55,0]);assert.ok(distance(a)<3);
});
test('gait phase is supplied by sampled physical path distance',()=>{
 const {sequence}=makeDemo(),a=evaluateFrame(sequence,0),b=evaluateFrame(sequence,48),c=evaluateFrame(sequence,95);
 assert.equal(a.motionDistance.lin,0);assert.ok(b.motionDistance.lin>0&&c.motionDistance.lin>b.motionDistance.lin);assert.equal(b.motionDistance.zhou,0);assert.equal(b.motionDistance.c1,undefined);
});
test('four campus environments contain actual 3D meshes with finite geometry',()=>{
 const g=buildEnvironments(T);assert.equal(g.size,4);for(const [id,scene] of g){let n=0;scene.traverse(o=>{if(o.isMesh){n++;o.geometry.computeBoundingBox();assert.ok(Number.isFinite(o.geometry.boundingBox.min.x));}});assert.ok(n>30,id+' has too few details');assert.equal(scene.visible,id==='classroom');}
});
