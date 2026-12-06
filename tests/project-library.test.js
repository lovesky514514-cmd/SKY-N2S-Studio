import test from 'node:test';
import assert from 'node:assert/strict';
import {example,blank} from '../src/core.js';
import {loadLibrary,putProject,selectProject,saveLibrary} from '../src/project-library.js';
test('example is separate and opening it preserves a personal project',()=>{const m=new Map(),s={getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)};const p=blank('个人影片','',0,180,['2026-12-06']);let l=loadLibrary(s,p);l=putProject(l,'example',example(),'example');saveLibrary(s,l);const result=selectProject(l,'legacy');assert.equal(result.document.title,'个人影片');assert.equal(l.entries.length,2);assert.equal(result.library.entries.find(x=>x.id==='example').kind,'example');result.document.title='修改';assert.equal(l.entries.find(x=>x.id==='legacy').document.title,'个人影片');});
