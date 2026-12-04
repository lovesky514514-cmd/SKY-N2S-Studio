import fountain from './vendor/fountain.js';
// Use token text only, never upstream HTML. Resource associations remain explicit.
export function importFountain(text){
 if(typeof text!=='string'||text.length>500000)throw Error('剧本文本无效或过大');
 const parsed=fountain.parse(text,true),scenes=[];let scene=null,speaker='';
 for(const t of parsed.tokens||[]){
  if(t.type==='scene_heading'){scene={title:t.text,action:'',dialogue:'',speakers:[]};scenes.push(scene);speaker='';continue;}
  if(!scene)continue;
  if(t.type==='character'){speaker=t.text;if(!scene.speakers.includes(speaker))scene.speakers.push(speaker);}
  if(t.type==='dialogue')scene.dialogue+=(scene.dialogue?'\n':'')+speaker+'：'+t.text;
  if(t.type==='action')scene.action+=(scene.action?'\n':'')+t.text;
 }
 return scenes;
}
