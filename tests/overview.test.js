import test from 'node:test';
import assert from 'node:assert/strict';
import { example, blank } from '../src/core.js';
import { overviewState, renderFilmOverview } from '../src/overview.js';

test('blank film leads with script, not zero-stat cards',()=>{
 const p=blank('未命名影片','一封信',200,180,['2026-12-06']);
 const state=overviewState(p);
 assert.equal(state.next.stage,'script');
 assert.equal(state.selected,undefined);
 const html=renderFilmOverview(p);
 assert.match(html,/让故事变成第一个镜头/);
 assert.doesNotMatch(html,/0 \/ 0|NaN|dashboard-grid/);
});
test('example derives actual shot selection, scenes and schedule',()=>{
 const p=example();
 const state=overviewState(p,'sh3');
 assert.equal(state.selected.sh.id,'sh3');
 assert.equal(state.shotCount,4);
 assert.equal(state.plan.status,'feasible');
 const html=renderFilmOverview(p,'sh3');
 assert.match(html,/告别 · 中景/);
 assert.match(html,/默认走位/);
 assert.match(html,/data-id="sh3" aria-pressed="true"/);
 assert.match(html,/校园长椅/);
});
test('saved blocking and completion remain read-only and escaped',()=>{
 const p=example();
 p.title='<script>bad</script>';
 p.scenes[0].shots[0].blocking=[{id:'camera',type:'camera',label:'相机',x:50,y:80,angle:0}];
 p.completed=['sh1'];
 p.assets=[{name:'<video>.mp4',type:'video/mp4',size:1024}];
 const original=JSON.stringify(p);
 const html=renderFilmOverview(p,'sh1');
 assert.match(html,/已保存走位/);
 assert.match(html,/1 \/ 4 镜头/);
 assert.match(html,/&lt;video&gt;.mp4/);
 assert.doesNotMatch(html,/<script>bad/);
 assert.equal(JSON.stringify(p),original);
});
