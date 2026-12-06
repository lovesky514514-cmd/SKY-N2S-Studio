import assert from 'node:assert/strict';
import {test} from 'node:test';
import {compileEdit,subtitles,editManifest,locateClip} from '../src/cut/model.js';
const assets=[{id:'a',name:'first.webm',duration:5},{id:'b',name:'second.webm',duration:7}];
const segments=[{id:'1',assetId:'a',in:1,out:3,caption:'你好'},{id:'2',assetId:'b',in:2,out:5,caption:'再见'}];
test('trim timeline and subtitle offset',()=>{const c=compileEdit(segments,assets);assert.equal(c[1].start,2);assert.equal(c[1].end,5);assert.ok(subtitles(c).includes('00:00:02,000 --> 00:00:05,000'));assert.equal(locateClip(c,2).id,'2');});
test('invalid trim and missing media fail closed',()=>{assert.throws(()=>compileEdit([{...segments[0],out:9}],assets));assert.throws(()=>compileEdit(segments,[]));});
test('manifest keeps relative names and source cuts',()=>{const m=editManifest('示例',compileEdit(segments,assets));assert.equal(m.segments[0].name,'first.webm');assert.equal(m.segments[0].in,1);assert.equal(m.duration,5);});
