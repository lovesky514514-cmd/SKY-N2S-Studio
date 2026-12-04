import assert from 'node:assert/strict';
import {test} from 'node:test';
import {makeDemo} from '../src/previs/demo.js';
import {evaluateFrame} from '../src/previs/timeline.js';
import {composeCamera,setCameraKey,moveCameraKey,cameraFrame,restoreCamera} from '../src/previs/camera-edit.js';
test('reverse shots target different actors on the same side of action axis',()=>{const a=composeCamera([[-1,0,0],[1,0,0]],'近景',0),b=composeCamera([[-1,0,0],[1,0,0]],'近景',1);assert.notEqual(a.target[0],b.target[0]);assert.ok(a.position[2]>0&&b.position[2]>0);});
test('camera key edits affect actual frame and survive reload',()=>{const {sequence:s}=makeDemo(),shot=s.clips[0],m=new Map();setCameraKey(shot,m,24,'position',[1,2,6]);assert.deepEqual(cameraFrame(evaluateFrame(s,24),shot,m).objects[shot.cameraId].position,[1,2,6]);moveCameraKey(shot,m,'position',24,36);const saved=new Map();assert.ok(restoreCamera([...m],s,saved));assert.deepEqual(cameraFrame(evaluateFrame(s,36),shot,saved).objects[shot.cameraId].position,[1,2,6]);});
test('locked and out-of-range camera edits reject',()=>{const {sequence:s}=makeDemo(),shot={...s.clips[0],locked:true};assert.throws(()=>setCameraKey(shot,new Map(),12,'position',[1,2,3]));assert.throws(()=>setCameraKey(s.clips[0],new Map(),-1,'position',[1,2,3]));});
