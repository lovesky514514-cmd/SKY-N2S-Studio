// Local editing decisions, independent of browser decoding and file handles.
export function validSegment(s){return !!s&&typeof s.id==='string'&&typeof s.assetId==='string'&&Number.isFinite(s.in)&&Number.isFinite(s.out)&&s.in>=0&&s.out>s.in&&s.out<=86400&&typeof s.caption==='string'&&s.caption.length<=2000;}
export function compileEdit(segments,assets){
 if(!Array.isArray(segments)||segments.length>200||!Array.isArray(assets))throw Error('剪辑数据无效');
 const byId=new Map(assets.map(a=>[a.id,a])),ids=new Set();let cursor=0;
 return segments.map(s=>{if(!validSegment(s)||ids.has(s.id))throw Error('片段无效或重复');ids.add(s.id);const a=byId.get(s.assetId);if(!a||!Number.isFinite(a.duration)||s.out>a.duration+.0001)throw Error('素材缺失或剪切点超出时长');const end=cursor+s.out-s.in;const clip={...s,start:cursor,end,name:a.name,checksum:a.checksum??null};cursor=end;return clip;});
}
function timecode(seconds,separator=','){const ms=Math.round(seconds*1000),h=Math.floor(ms/3600000),m=Math.floor(ms/60000)%60,s=Math.floor(ms/1000)%60;return [h,m,s].map(n=>String(n).padStart(2,'0')).join(':')+separator+String(ms%1000).padStart(3,'0');}
export function subtitles(clips,vtt=false){const body=clips.filter(c=>c.caption.trim()).map((c,i)=>(vtt?'':(i+1)+'\n')+timecode(c.start,vtt?'.':',')+' --> '+timecode(c.end,vtt?'.':',')+'\n'+c.caption.replace(/\r/g,'').replace(/\n{2,}/g,'\n').replace(/-->/g,'→')).join('\n\n');return (vtt?'WEBVTT\n\n':'')+body+'\n';}
export function editManifest(title,clips){return {version:1,title,segments:clips.map(({assetId,name,checksum,in:start,out:end,caption})=>({assetId,name,checksum,in:start,out:end,caption})),duration:clips.at(-1)?.end??0};}
export function locateClip(clips,t){return clips.find(c=>c.start<=t&&t<c.end)??null;}
