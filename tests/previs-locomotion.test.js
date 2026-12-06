import assert from 'node:assert/strict';
import {test} from 'node:test';
import {estimateStride,gaitTime,pathDistance} from '../src/previs/locomotion.js';
import {sampleTrack} from '../src/previs/timeline.js';
test('distance drives cyclic gait without wall clock drift',()=>{assert.equal(gaitTime(.5,1,2),1);assert.equal(gaitTime(1.5,1,2),1);assert.equal(gaitTime(0,1,2),0);});
test('sampled path integrates curve distance',()=>{const t={property:'position',keys:[{frame:0,value:[0,0,0]},{frame:10,value:[1,0,0]},{frame:20,value:[1,0,1]}]};assert.ok(Math.abs(pathDistance(t,0,20,sampleTrack)-2)<1e-8);});
test('measured gait calibration remains bounded and finite',()=>{const samples=Array.from({length:49},(_,i)=>({l:[i*.01,0,0],r:[i*.01,0,0]}));assert.ok(estimateStride(samples)>=.3&&estimateStride(samples)<=2.4);assert.equal(estimateStride([]),1);});
