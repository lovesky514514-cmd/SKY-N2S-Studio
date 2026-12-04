import assert from 'node:assert/strict';
import {test} from 'node:test';
import {draftBeat} from '../src/story-drafts.js';
test('offline story actions name the actor and map to concrete motion',()=>{for(const id of ['choice','mystery','reverse','deadline','parallel','absence','exchange','loop'])for(let i=0;i<3;i++){const d=draftBeat(id,i,'小林','毕业');assert.ok(d.note.startsWith('小林'));assert.ok(d.action.includes('小林'));assert.ok(d.dialogue.startsWith('小林：'));}});
