import test from 'node:test';
import assert from 'node:assert/strict';
import {defaultBlocking,validBlocking,moveObject,rotateObject} from '../src/blocking.js';
import {createPreview} from '../src/previs/renderer.js';
import {importFountain} from '../src/fountain-import.js';
test('blocking model is independent of DOM and edits preserve source',()=>{
 const points=defaultBlocking([{id:'a',name:'演员'}]);assert.ok(validBlocking(points));
 const moved=moveObject(points,'actor-a',200,-4);
 assert.deepEqual([moved[1].x,moved[1].y],[95,5]);
 assert.notEqual(points[1].x,moved[1].x);
 assert.equal(rotateObject(moved,'actor-a',-15)[1].angle,345);
});
test('technical renderer and script parser are importable without browser globals',()=>{
 assert.equal(typeof createPreview,'function');
 assert.equal(typeof importFountain,'function');
});
