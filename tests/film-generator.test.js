import test from 'node:test';
import assert from 'node:assert/strict';
import { generateFilm,sampleBeats } from '../src/film-generator.js';
import { isProjectDocument } from '../src/document.js';
import { validate,schedule } from '../src/core.js';
const input={theme:'毕业告别',genre:'warm',count:3,names:'小林 | 0\n小周 | 0\n小许 | 0',locations:'教室 | 0\n操场 | 0',devices:'手机 | 0',props:'',budget:0,duration:180,dates:'2026-12-07',start:'13:00',end:'17:00',confirmed:true,variant:1};
test('questionnaire produces valid script and eight shots, respects cast, place, duration',()=>{
 const p=generateFilm(input);
 assert.ok(isProjectDocument(p));assert.equal(p.characters.length,3);assert.equal(p.scenes.length,4);assert.equal(p.scenes.flatMap(s=>s.shots).length,8);
 assert.equal(validate(p).seconds,180);assert.equal(validate(p).errors.length,0);assert.equal(schedule(p).status,'feasible');
 assert.ok(p.scenes.every(s=>p.resources.some(r=>r.id===s.locationId)));
 assert.ok(p.characters.every(c=>p.scenes.some(s=>s.characterIds.includes(c.id))));
});
test('unconfirmed resources do not block creative draft or fabricate feasibility',()=>{
 const p=generateFilm({...input,count:1,names:'',confirmed:false,locations:'教室',devices:'手机'});
 assert.ok(isProjectDocument(p));assert.equal(p.characters.length,1);assert.ok(p.scenes.every(s=>s.characterIds.length===1));assert.equal(schedule(p).status,'invalid');assert.ok(p.resources.every(r=>r.permission==='pending'));
});
test('learned transitions deterministic for same key and genre-dependent',()=>{
 assert.deepEqual(sampleBeats('warm','x'),sampleBeats('warm','x'));
 assert.notDeepEqual(sampleBeats('warm','x'),sampleBeats('suspense','x'));
});
test('invalid resource answers rejected',()=>{assert.throws(()=>generateFilm({...input,count:0}));assert.throws(()=>generateFilm({...input,locations:''}));assert.throws(()=>generateFilm({...input,dates:'2026-02-30'}));});
