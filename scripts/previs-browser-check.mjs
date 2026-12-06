import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('.'), out=resolve('test-results/previs');
await mkdir(out,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.glb':'model/gltf-binary','.json':'application/json'};
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!p.startsWith(root+sep))throw Error('path');const bytes=await readFile(p);res.writeHead(200,{'Content-Type':mime[extname(p)]||'application/octet-stream'});res.end(bytes);}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port;
let browser, page;const report={checks:[],errors:[],status:'FAIL'};
try{
 browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl']});
 page=await browser.newPage({viewport:{width:1440,height:950},deviceScaleFactor:1});
 page.on('pageerror',e=>report.errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});
 await page.goto(url+'/previs.html');await page.waitForFunction(()=>['true','error'].includes(document.body.dataset.ready),{},{timeout:90000});
 assert.equal(await page.locator('body').getAttribute('data-ready'),'true',await page.locator('#loading').textContent());
 const diag=await page.evaluate(()=>window.__n2sPrevis.diagnostics());assert.deepEqual(diag.bones,[66,66]);assert.ok(diag.triangles>0);assert.ok(diag.clips.length>=15);assert.ok(diag.strides.every(s=>Number.isFinite(s)&&s>=.3&&s<=2.4));report.checks.push('real WebGL renderer, two 66-joint rigs and clips');
 await page.screenshot({path:out+'/desktop.png'});const a=await page.evaluate(()=>window.__n2sPrevis.boneSnapshot());await page.evaluate(()=>window.__n2sPrevis.seek(15));const b=await page.evaluate(()=>window.__n2sPrevis.boneSnapshot());assert.notDeepEqual(a,b);report.checks.push('bone quaternion changes with time');
 await page.evaluate(()=>window.__n2sPrevis.seek(96));assert.equal(await page.evaluate(()=>window.__n2sPrevis.state().cameraId),'c2');await page.screenshot({path:out+'/second-shot.png'});report.checks.push('camera cut');
 await page.locator('#play').click();await page.waitForFunction(()=>window.__n2sPrevis.state().frame>100);await page.locator('#play').click();report.checks.push('play/pause');
 await page.locator('#free-view').click();await page.locator('#camera-view').click();report.checks.push('free/camera toggle');
 await page.evaluate(()=>window.__n2sPrevis.seek(12));await page.locator('#motion-lin').selectOption('sitting-idle');assert.ok((await page.evaluate(()=>window.__n2sPrevis.diagnostics())).contacts[0].chair);await page.screenshot({path:out+'/seated.png'});await page.locator('#motion-lin').selectOption('pickup-table');assert.ok((await page.evaluate(()=>window.__n2sPrevis.diagnostics())).contacts[0].prop);report.checks.push('seat and hand-prop render');await page.locator('#cam-x').fill('2');await page.locator('#camera-key').click();assert.ok(await page.locator('#camera-keys button').count()>=3);report.checks.push('camera keyframe recorded');await page.locator('#split-motion').click();assert.ok(await page.locator('.trim-grip').count()>0);report.checks.push('motion split and trim handle');await page.screenshot({path:out+'/editor.png'});assert.ok(await page.locator('#seek').evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight));report.checks.push('desktop timeline visible');await page.reload();await page.waitForFunction(()=>document.body.dataset.ready==='true',{},{timeout:90000});await page.evaluate(()=>window.__n2sPrevis.seek(12));assert.equal(await page.locator('#motion-lin').inputValue(),'pickup-table');assert.ok(Math.abs((await page.evaluate(()=>window.__n2sPrevis.renderedState())).objects.c1.position[0]-2)<.01);report.checks.push('motion and camera survive reload');await page.setViewportSize({width:390,height:844});await page.waitForTimeout(250);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:out+'/mobile.png',fullPage:true});report.checks.push('mobile width');
 assert.deepEqual(report.errors,[]);report.status='PASS';
}catch(e){report.errors.push(String(e));if(page)await page.screenshot({path:out+'/failure.png',fullPage:true}).catch(()=>{});process.exitCode=1;}
finally{await writeFile(out+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));await browser?.close();server.close();}
