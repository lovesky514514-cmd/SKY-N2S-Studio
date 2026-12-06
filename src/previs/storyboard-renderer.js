import {evaluateFrame} from './timeline.js';
import {spanAt,ACTIONS} from './demo.js';

// A selected frame is local to its shot, not its position in the film.
export function storyboardPlan(data,lenses=new Map(),preferred=new Map()){
 const {sequence,spans,actors}=data;
 return sequence.clips.map(clip=>{
  const chosen=preferred.get(clip.id);
  const local=Number.isInteger(chosen)?Math.max(0,Math.min(clip.frames-1,chosen)):Math.floor((clip.frames-1)*.5);
  const frame=evaluateFrame(sequence,clip.start+local);
  const lens=lenses.get(clip.id)??frame.objects[frame.cameraId].focalLength;
  const states=actors.map(a=>spanAt(spans[a.id],frame.frame,sequence.fps));
  // Include the actual sampled camera, character transforms and blend state.
  const key=JSON.stringify(['storyboard-v2',actors,frame.objects,frame.motionDistance,lens,clip.environment,states,sequence.fps]);
  return {id:clip.id,frame,lens,environment:clip.environment,key};
 });
}

// One renderer per batch, never one WebGL context per card.
export async function renderStoryboard(data,items,{canvas,create,onImage=()=>{},shouldContinue=()=>true,yieldFrame=()=>Promise.resolve()}={}){
 if(!items.length||!shouldContinue())return;
 const factory=create??(await import('./renderer.js')).createPreview;
 if(!shouldContinue())return;
 const viewer=await factory(canvas,Object.keys(ACTIONS),data.actors,{width:768,height:432,pixelRatio:1});
 try{
  for(const item of items){
   if(!shouldContinue())break;
   viewer.render(item.frame,data.spans,data.sequence.fps,item.lens,item.environment);
   const image=viewer.capture();
   if(!image.startsWith('data:image/jpeg')||image.length<100)throw Error('分镜渲染未输出有效图像');
   onImage(item,image,viewer.diagnostics?.());
   await yieldFrame();
  }
 }finally{viewer.dispose();}
}
