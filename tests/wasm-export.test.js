import test from 'node:test';
import assert from 'node:assert/strict';
import {validateExport,segmentArgs,exportMp4} from '../studio/wasm-export.js';
const clips=[{assetId:'a',in:.1,out:1.1,start:0,end:1,caption:'你好'},{assetId:'b',in:0,out:1,start:1,end:2,caption:''}];
const files=new Map(clips.map(c=>[c.assetId,new Blob([new Uint8Array(12)])]));
function fake(){const calls=[],fs=new Map();let probe=0,closed=0;return {calls,fs,get closed(){return closed;},on(){},async load(x){calls.push(['load',x]);},async writeFile(p,b){fs.set(p,b);},async ffprobe(args){fs.set(args.at(-1),JSON.stringify({streams:[{codec_type:'video'},...(probe++?[{codec_type:'audio'}]:[])],format:{duration:2}}));return 0;},async readFile(p){return p==='output.mp4'?new Uint8Array([0,0,0,16,102,116,121,112,0,0,0,0,0,0,0,0]):fs.get(p);},async deleteFile(p){fs.delete(p);},async exec(a){calls.push(a);return 0;},terminate(){closed++;}}}
test('export limits reject missing files and invalid trim before allocating engine',()=>{assert.throws(()=>validateExport(clips,new Map()));assert.throws(()=>validateExport([{...clips[0],out:601}],files));assert.throws(()=>validateExport(clips,new Map([['a',{size:97*1024*1024}],['b',files.get('b')]])));});
test('normalizes silent and audio clips without dropping audio',()=>{const a=segmentArgs(clips[0],false,'part.mp4'),b=segmentArgs(clips[1],true,'part.mp4');assert.ok(a.includes('anullsrc=r=48000:cl=stereo'));assert.ok(a.includes('1:a:0'));assert.ok(b.includes('0:a:0'));assert.ok(!b.includes('1:a:0'));assert.ok(a.includes('libx264'));});
test('export stitches ordered segments, embeds selectable subtitles, releases engine',async()=>{const ff=fake(),progress=[];const out=await exportMp4(clips,files,{createEngine:async()=>ff,onProgress:p=>progress.push(p)});assert.equal(out.type,'video/mp4');assert.equal(ff.closed,1);assert.ok(ff.calls[1].includes('1:a:0'));assert.ok(ff.calls[2].includes('0:a:0'));assert.ok(ff.calls[3].includes('mov_text'));assert.match(new TextDecoder().decode(ff.fs.get('captions.srt')),/你好/);assert.equal(progress.at(-1),100);assert.equal(ff.fs.has('input.media'),false);});
test('cancelled job terminates worker and produces no output',async()=>{const ff=fake(),controller=new AbortController();await assert.rejects(exportMp4(clips,files,{createEngine:async()=>ff,signal:controller.signal,onProgress:p=>{if(p===5)controller.abort();}}),{name:'AbortError'});assert.ok(ff.closed>=1);assert.equal(ff.calls.length,1);});
test('failed encoding rejects and releases worker',async()=>{const ff=fake();ff.exec=async()=>1;await assert.rejects(exportMp4(clips,files,{createEngine:async()=>ff}),/视频处理失败/);assert.equal(ff.closed,1);});

test('core 0.12.10 false-negative -1 is accepted only with fresh valid probe JSON',async()=>{
 const ff=fake(),probe=ff.ffprobe.bind(ff);
 ff.ffprobe=async args=>{await probe(args);return -1;};
 const output=await exportMp4(clips,files,{createEngine:async()=>ff});
 assert.equal(output.type,'video/mp4');
 assert.equal(ff.fs.has('probe-0.json'),false);
 assert.equal(ff.fs.has('probe-1.json'),false);
});
test('missing, malformed or stale probe output must not be accepted',async()=>{
 for(const mode of ['missing','malformed','stale','nonzero']){
  const ff=fake(),probe=ff.ffprobe.bind(ff);
  ff.ffprobe=async args=>{
   if(mode==='missing')return -1;
   if(mode==='malformed'){ff.fs.set(args.at(-1),'{');return -1;}
   if(mode==='stale'){ff.fs.set('probe-previous.json',JSON.stringify({streams:[{codec_type:'video'}],format:{duration:2}}));return -1;}
   await probe(args);return 1;
  };
  await assert.rejects(exportMp4(clips,files,{createEngine:async()=>ff}),/无法读取视频轨道/);
  assert.equal(ff.closed,1);
  assert.equal(ff.calls.length,1);
 }
});
test('audio-only probe cannot produce an MP4 video',async()=>{
 const ff=fake();
 ff.ffprobe=async args=>{ff.fs.set(args.at(-1),JSON.stringify({streams:[{codec_type:'audio'}],format:{duration:2}}));return -1;};
 await assert.rejects(exportMp4(clips,files,{createEngine:async()=>ff}),/素材不含视频轨道/);
 assert.equal(ff.closed,1);
});
