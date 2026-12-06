import test from 'node:test';
import assert from 'node:assert/strict';
import {generateFilm} from '../src/film-generator.js';
import {compileProject} from '../src/previs/project-adapter.js';
import {isProjectDocument} from '../src/document.js';
const input={theme:'毕业告别',genre:'warm',count:3,names:'小林 | 0\n小周 | 0\n小许 | 0',locations:'教室 | 0\n走廊 | 0\n宿舍 | 0\n操场 | 0',devices:'手机 | 0',budget:0,duration:180,dates:'2026-12-07',start:'13:00',end:'17:00',confirmed:true,variant:1};
test('generated film compiles into real actor action tracks and four environment types',()=>{
 const p=generateFilm(input),d=compileProject(p);
 assert.ok(isProjectDocument(p));assert.equal(d.actors.length,3);assert.equal(d.sequence.totalFrames,180*24);
 assert.deepEqual([...new Set(d.sequence.clips.map(c=>c.environment))],['classroom','corridor','dorm','outdoor']);
 assert.ok(d.spans['actor-0'].some(s=>s.clip!=='idle-a'));
 assert.ok(d.spans['actor-1'].some(s=>s.visible&&s.clip==='idle-talking'));
 assert.equal(d.warnings.length,0);
 assert.throws(()=>generateFilm({...input,count:7}));
});
test('import rejects unknown animation names',()=>{const p=generateFilm(input);p.scenes[0].shots[0].motions[0].clip='invalid';assert.equal(isProjectDocument(p),false);});
