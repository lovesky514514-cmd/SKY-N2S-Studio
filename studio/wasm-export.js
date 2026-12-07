import {subtitles} from '../src/cut/model.js';

const MAX_BYTES=96*1024*1024, MAX_SECONDS=600, MAX_CLIPS=40;
const path=i=>'part-'+String(i).padStart(4,'0')+'.mp4';
// 分配 WASM 内存前校验素材和任务规模。
export function validateExport(clips,files){
 if(!Array.isArray(clips)||!clips.length||clips.length>MAX_CLIPS)throw Error('浏览器导出支持 1–40 个片段');
 let bytes=0,seconds=0;
 for(const c of clips){
  const file=files.get(c.assetId);
  if(!file||!Number.isFinite(file.size)||file.size<=0)throw Error('请重新导入所有原始视频');
  if(!Number.isFinite(c.in)||!Number.isFinite(c.out)||c.in<0||c.out<=c.in)throw Error('剪切点无效');
  bytes+=file.size;seconds+=c.out-c.in;
 }
 if(bytes>MAX_BYTES||seconds>MAX_SECONDS)throw Error('浏览器导出上限为 96 MB 素材、10 分钟成片；更大项目请使用原生 FFmpeg');
}
// 统一编码规格，无音轨片段补静音。
export function segmentArgs(clip,hasAudio,target){
 const args=['-ss',String(clip.in),'-i','input.media'];
 if(!hasAudio)args.push('-f','lavfi','-i','anullsrc=r=48000:cl=stereo');
 return [...args,'-t',String(clip.out-clip.in),'-map','0:v:0','-map',hasAudio?'0:a:0':'1:a:0','-filter_threads','1','-vf','scale=1280:720:force_original_aspect_ratio=decrease:force_divisible_by=2,pad=1280:720:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=24','-c:v','libx264','-threads','1','-pix_fmt','yuv420p','-preset','ultrafast','-crf','23','-c:a','aac','-ar','48000','-ac','2','-af','apad','-shortest',target];
}
// 首次导出时加载同源引擎。
async function defaultEngine(){
 const {FFmpeg}=await import('./vendor/ffmpeg/index.js');
 return new FFmpeg();
}
function stopped(signal){if(signal?.aborted)throw new DOMException('导出已取消','AbortError');}
// 每次导出使用独立 Worker，结束或取消时释放。
export async function exportMp4(clips,files,{signal,onProgress=()=>{},createEngine=defaultEngine}={}){
 validateExport(clips,files);stopped(signal);
 if(typeof WebAssembly==='undefined')throw Error('当前浏览器不支持 WebAssembly');
 onProgress(0,'加载浏览器视频引擎（首次需下载约 30 MB）');
 const ff=await createEngine();
 const cancel=()=>ff.terminate();
 signal?.addEventListener('abort',cancel,{once:true});
 let phase='',index=0,lastLog='';
 const report=(value,message)=>{stopped(signal);onProgress(value,message);};
 const onLog=({message})=>{lastLog=(lastLog+'\n'+String(message)).trim().slice(-900);};
 const onEncode=({time})=>{
  if(phase!=='encode'||signal?.aborted||!Number.isFinite(time))return;
  const duration=clips[index].out-clips[index].in;
  const ratio=Math.max(0,Math.min(.99,time/1e6/duration));
  onProgress(Math.floor(5+85*(index+ratio)/clips.length),'正在编码 '+(index+1)+' / '+clips.length);
 };
 const execute=async args=>{stopped(signal);lastLog='';const code=await ff.exec(args);stopped(signal);if(code!==0)throw Error('视频处理失败（'+code+'）'+(lastLog?'：'+lastLog:''));};
 try{
  stopped(signal);ff.on('log',onLog);ff.on('progress',onEncode);
  await ff.load({coreURL:new URL('./vendor/core/ffmpeg-core.js',import.meta.url).href,wasmURL:new URL('./vendor/core/ffmpeg-core.wasm',import.meta.url).href});
  stopped(signal);
  for(index=0;index<clips.length;index++){
   const c=clips[index];phase='probe';report(Math.floor(5+85*index/clips.length),'检查素材 '+(index+1)+' / '+clips.length);
   const bytes=new Uint8Array(await files.get(c.assetId).arrayBuffer());stopped(signal);
   await ff.writeFile('input.media',bytes);
   const probePath='probe-'+index+'.json';
   lastLog='';
   const result=await ff.ffprobe(['-v','error','-show_streams','-show_format','-of','json','input.media','-o',probePath]);
   stopped(signal);
   // core 0.12.10 may return -1 on success (upstream issue #817).
   // 仅接受本次生成且结构有效的探测结果，不忽略真实失败。
   const failure=()=>Error('无法读取视频轨道（FFprobe '+result+'）'+(lastLog?'：'+lastLog:''));
   if(result!==0&&result!==-1)throw failure();
   let probe;
   try{
    const raw=await ff.readFile(probePath,'utf8');
    probe=JSON.parse(typeof raw==='string'?raw:new TextDecoder().decode(raw));
   }catch{throw failure();}
   await ff.deleteFile(probePath);
   stopped(signal);
   if(!Array.isArray(probe?.streams)||!probe.format||probe.error)throw failure();
   if(!probe.streams.some(s=>s.codec_type==='video'&&s.disposition?.attached_pic!==1))throw Error('素材不含视频轨道');
   const duration=Number(probe.format?.duration);
   if(Number.isFinite(duration)&&c.out>duration+.1)throw Error('剪切点超出原始素材时长');
   phase='encode';await execute(segmentArgs(c,probe.streams.some(s=>s.codec_type==='audio'),path(index)));
   phase='';await ff.deleteFile('input.media');
  }
  report(91,'拼接视频与音频');
  await ff.writeFile('concat.txt',new TextEncoder().encode(clips.map((_,i)=>"file '"+path(i)+"'").join('\n')+'\n'));
  const captions=clips.some(c=>c.caption.trim());
  if(captions)await ff.writeFile('captions.srt',new TextEncoder().encode(subtitles(clips)));
  const args=['-f','concat','-safe','1','-i','concat.txt'];
  if(captions)args.push('-i','captions.srt');
  args.push('-map','0:v:0','-map','0:a:0','-c:v','copy','-c:a','copy');
  if(captions)args.push('-map','1:0','-c:s','mov_text','-metadata:s:s:0','language=zho');
  await execute([...args,'-movflags','+faststart','output.mp4']);
  report(98,'正在读取成片');
  const output=await ff.readFile('output.mp4');stopped(signal);
  if(!(output instanceof Uint8Array)||output.length<16||String.fromCharCode(...output.subarray(4,8))!=='ftyp')throw Error('输出不是有效 MP4 容器');
  const blob=new Blob([output],{type:'video/mp4'});report(100,'导出完成');return blob;
 }catch(e){stopped(signal);throw e;}
 finally{signal?.removeEventListener('abort',cancel);ff.terminate();}
}
