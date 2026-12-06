import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {spawn,execFileSync} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
const port=5197,url='http://127.0.0.1:'+port+'/boords.html',out='test-results/boords';
await mkdir(out,{recursive:true});
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{stdio:'ignore'});
let browser;const errors=[],checks=[];
async function layout(page,columns){
 const geo=await page.locator('.frame').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}}));
 assert.ok(geo.length>=columns);assert.ok(geo.every(r=>Math.abs(r.w-geo[0].w)<2));
 assert.ok(geo.slice(0,columns).every(r=>Math.abs(r.y-geo[0].y)<2&&Math.abs(r.h-geo[0].h)<2));
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
}
try{
 for(let i=0;i<30;i++){try{if((await fetch(url)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
 page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(url);await page.locator('#creation-form').waitFor();await page.screenshot({path:out+'/questionnaire.png'});
 await page.locator('[name=title]').fill('集成验收');await page.locator('[name=theme]').fill('毕业告别');await page.locator('[name=duration]').fill('90');await page.locator('#wizard-next').click();
 await page.locator('[name=count]').fill('3');await page.locator('[name=locations]').fill('教室 | 0\n走廊 | 0\n操场 | 0');await page.locator('[name=devices]').fill('手机 | 0');await page.locator('#wizard-next').click();await page.locator('[name=zeroActors]').check();await page.locator('[name=confirmed]').check();await page.locator('#wizard-generate').click();
 await page.locator('.frame').first().waitFor();assert.equal(await page.locator('.frame').count(),8);
 await page.waitForFunction(()=>document.querySelectorAll('.frame img.rendered-3d').length===8,{}, {timeout:100000});
 await layout(page,4);await page.screenshot({path:out+'/real-3d-storyboard.png',fullPage:true});checks.push('questionnaire to eight real skeletal 3D storyboard images');
 const data=await page.evaluate(()=>JSON.parse(localStorage.getItem('sky-n2s-boords:v1')));const doc=data.projects.find(p=>p.id===data.active).document;assert.equal(doc.characters.length,3);assert.equal(doc.scenes.flatMap(s=>s.shots).reduce((n,s)=>n+s.seconds,0),90);assert.equal(doc.generation.engine,'local-conditional-clauses-v1');
 await page.locator('.project-tools summary').click();await page.locator('[data-act="3d"]').click();const pre=page.frameLocator('.engine-frame');await pre.locator('body[data-ready=true]').waitFor({timeout:90000});const pf=await (await page.locator('.engine-frame').elementHandle()).contentFrame();assert.ok((await pf.evaluate(()=>window.__n2sPrevis.diagnostics())).triangles>0);const bones=await pf.evaluate(()=>window.__n2sPrevis.boneSnapshot());await pf.evaluate(()=>window.__n2sPrevis.seek(15));assert.notDeepEqual(bones,await pf.evaluate(()=>window.__n2sPrevis.boneSnapshot()));await page.screenshot({path:out+'/previs.png'});await page.locator('#dialog .modal-footer [data-act=close]').click();await page.locator('#dialog:not([open])').waitFor();
 await page.locator('.project-tools summary').click();await page.locator('[data-act=cut]').click();const cut=page.frameLocator('.engine-frame');await cut.locator('#segments .cut-empty').waitFor();execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-f','lavfi','-i','color=c=blue:s=160x90:r=12:d=2','-c:v','libvpx','-b:v','40k','-an','-f','webm','-y',out+'/synthetic.webm']);await cut.locator('#files').setInputFiles(out+'/synthetic.webm');await cut.locator('#assets .media-row').waitFor();await cut.locator('#empty-action').click();await cut.locator('#segments form').waitFor();await cut.locator('#segments input[aria-label="入点（秒） 1"]').fill('0.25');await cut.locator('#segments input[aria-label="出点（秒） 1"]').fill('1.5');await cut.getByRole('button',{name:'应用修改',exact:true}).click();assert.equal(await cut.locator('#duration').textContent(),'1.25 秒');await page.screenshot({path:out+'/cut.png'});await page.locator('#dialog .modal-footer [data-act=close]').click();await page.locator('#dialog:not([open])').waitFor();checks.push('embedded production previs and original cut engine');
 await page.locator('.shot-image').first().dblclick();await page.locator('#et').fill('已修改镜头');await page.locator('[data-act=save-frame]').click();await page.reload();assert.equal(await page.locator('.frame-title strong').first().textContent(),'已修改镜头');await page.waitForFunction(()=>document.querySelectorAll('.frame img.rendered-3d').length===8,{}, {timeout:100000});await layout(page,4);checks.push('real thumbnail restoration after reload');
 await page.locator('.project-tools summary').click();await page.locator('[data-act=plan]').click();assert.equal(await page.locator('.plan-table tbody tr').count(),8);await page.locator('#dialog .modal-footer [data-act=close]').click();await page.locator('#dialog:not([open])').waitFor();
 await page.locator('.rail [data-act=home]').last().click();assert.equal(await page.locator('.project-card').count(),2);await page.locator('.project-card').filter({hasText:'最后一封信'}).click();await page.locator('.project-card[data-act=board]').click();assert.equal(await page.locator('.frame').count(),6);await layout(page,4);
 await page.setViewportSize({width:1024,height:768});await layout(page,4);await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:out+'/mobile.png',fullPage:true});checks.push('local persistence, project isolation, resource scheduling and geometry');
 assert.deepEqual(errors,[]);
}finally{await writeFile(out+'/report.json',JSON.stringify({checks,errors},null,2));await browser?.close();server.kill();}
