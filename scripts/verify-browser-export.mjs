import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtemp,readFile,stat,rm} from 'node:fs/promises';
import {createServer} from 'node:http';
import {tmpdir} from 'node:os';
import {join,resolve,extname,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
const {chromium}=await import(pathToFileURL(join(process.env.N2S_RUNTIME,'node_modules/playwright/index.mjs')).href);
const dir=await mkdtemp(join(tmpdir(),'n2s-browser-export-')),root=resolve('_site');
const ffmpeg=(args)=>execFileSync('ffmpeg',['-v','error',...args],{stdio:'pipe'});
let browser,server;
try{
 const a=join(dir,'silent.webm'),b=join(dir,'audio.webm'),out=join(dir,'export.mp4');
 const video=['-t','1.5','-c:v','libvpx','-b:v','100k','-threads','1'];
 ffmpeg(['-f','lavfi','-i','color=c=blue:s=160x120:r=24',...video,a]);
 ffmpeg(['-f','lavfi','-i','color=c=red:s=160x120:r=24','-f','lavfi','-i','sine=frequency=440:sample_rate=48000',...video,'-c:a','libopus',b]);
 const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.wasm':'application/wasm','.json':'application/json','.glb':'model/gltf-binary'};
 server=createServer(async(req,res)=>{try{
  let file=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(file!==root&&!file.startsWith(root+sep))throw Error('invalid path');
  if((await stat(file)).isDirectory())file=join(file,'index.html');
  res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');res.end(await readFile(file));
 }catch{res.statusCode=404;res.end('Not found');}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({acceptDownloads:true});
 page.setDefaultTimeout(180000);
 page.on('pageerror',error=>console.error('Browser:',error.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/studio/');
 await page.getByRole('heading',{name:'我的项目'}).waitFor();
 await page.evaluate(()=>openProject(0,5));
 await page.locator('input[aria-label="导入视频"]').setInputFiles([a,b]);
 await page.getByRole('button',{name:'audio.webm',exact:true}).waitFor();
 await page.getByLabel('出点（秒）').fill('1');
 await page.getByLabel('出点（秒）').press('Tab');
 await page.getByLabel('字幕',{exact:true}).fill('你好，N2S');
 await page.getByLabel('字幕',{exact:true}).press('Tab');
 await page.getByRole('button',{name:'导出 MP4',exact:true}).click();
 // Fail immediately on a terminal export error, rather than waiting for the download link.
 try{
  await page.waitForFunction(()=>{
   const status=document.querySelector('#cutstatus')?.textContent||'';
   const link=document.querySelector('#cut-download');
   return status.startsWith('导出失败')||status==='已取消导出'||(link&&!link.hidden&&link.hasAttribute('href'));
  },null,{timeout:180000});
 }catch(e){throw Error('Browser export timed out: '+await page.locator('#cutstatus').textContent(),{cause:e});}
 const status=await page.locator('#cutstatus').textContent();
 assert.ok(status.startsWith('导出完成'),'Browser export failed: '+status);
 await page.getByRole('link',{name:'下载 MP4',exact:true}).waitFor({timeout:5000});
 const downloadPromise=page.waitForEvent('download');
 await page.getByRole('link',{name:'下载 MP4',exact:true}).click();
 await (await downloadPromise).saveAs(out);
 const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',out],{encoding:'utf8'}));
 const v=probe.streams.find(x=>x.codec_type==='video');
 assert.equal(v.codec_name,'h264');assert.equal(v.width,1280);assert.equal(v.height,720);
 assert.ok(probe.streams.some(x=>x.codec_type==='audio'&&x.codec_name==='aac'));
 assert.ok(probe.streams.some(x=>x.codec_type==='subtitle'&&x.codec_name==='mov_text'));
 assert.ok(Math.abs(Number(probe.format.duration)-2.5)<.25,'Unexpected output duration '+probe.format.duration);
 assert.match(ffmpeg(['-i',out,'-map','0:s:0','-f','srt','-']).toString('utf8'),/你好，N2S/);
 console.log('PASS: actual browser WASM export, two clips, 720p H.264, AAC, Chinese subtitle, duration, and MP4 download');
}finally{await browser?.close();if(server)await new Promise(r=>server.close(r));await rm(dir,{recursive:true,force:true});}
