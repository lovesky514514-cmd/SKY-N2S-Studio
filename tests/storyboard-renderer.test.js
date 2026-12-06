import test from 'node:test';
import assert from 'node:assert/strict';
import {makeDemo,ACTORS} from '../src/previs/demo.js';
import {storyboardPlan,renderStoryboard} from '../src/previs/storyboard-renderer.js';
const demo=()=>({...makeDemo(),actors:ACTORS});
test('representative frames remain within each shot and manual selection is clamped',()=>{
 const data=demo(),items=storyboardPlan(data,new Map(),new Map([['s02',99999]]));
 assert.deepEqual(items.map(i=>i.frame.frame),[47,215,275]);
 assert.equal(items[1].frame.shotId,'s02');
});
test('only affected image key changes with lens or manual frame selection',()=>{
 const data=demo(),a=storyboardPlan(data),b=storyboardPlan(data,new Map([['s02',75]])),c=storyboardPlan(data,new Map(),new Map([['s02',1]]));
 assert.deepEqual(a.map((x,i)=>x.key===b[i].key),[true,false,true]);
 assert.deepEqual(a.map((x,i)=>x.key===c[i].key),[true,false,true]);
 assert.equal(b[1].lens,75);
});
test('animation change invalidates affected thumbnail',()=>{
 const data=demo(),a=storyboardPlan(data);data.spans.lin[0].clip='idle-a';const b=storyboardPlan(data);
 assert.notEqual(a[0].key,b[0].key);assert.equal(a[2].key,b[2].key);
});
test('batch creates one viewer, captures actual requested frames and disposes on cancellation',async()=>{
 const data=demo(),items=storyboardPlan(data);let created=0,disposed=0,frames=[],images=[];
 await renderStoryboard(data,items,{canvas:{},create:async()=>{created++;return {render(f){frames.push(f.frame)},capture:()=> 'data:image/jpeg;base64,'+'A'.repeat(120),dispose(){disposed++}}},shouldContinue:()=>images.length<2,onImage(item,image){images.push(item.id)}});
 assert.equal(created,1);assert.equal(disposed,1);assert.deepEqual(frames,items.slice(0,2).map(x=>x.frame.frame));assert.deepEqual(images,['s01','s02']);
});
test('render errors dispose viewer and never masquerade as valid pictures',async()=>{
 const data=demo();let disposed=0;
 await assert.rejects(renderStoryboard(data,storyboardPlan(data),{canvas:{},create:async()=>({render(){},capture:()=> 'invalid',dispose(){disposed++}})}));assert.equal(disposed,1);
});
