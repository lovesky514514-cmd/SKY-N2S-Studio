const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
// 为角色与摄影机建立默认平面走位。
export function defaultBlocking(characters=[]){
 return [{id:'camera',type:'camera',label:'相机',x:50,y:82,angle:0},...characters.slice(0,8).map((c,i)=>({id:'actor-'+c.id,type:'actor',label:c.name,x:Math.min(85,25+i*18),y:35+(i%2)*12,angle:0}))];
}
export function validBlocking(items){return Array.isArray(items)&&items.length<=24&&new Set(items.map(x=>x?.id)).size===items.length&&items.every(x=>x&&typeof x.id==='string'&&typeof x.label==='string'&&['camera','actor','prop','light'].includes(x.type)&&Number.isFinite(x.x)&&x.x>=0&&x.x<=100&&Number.isFinite(x.y)&&x.y>=0&&x.y<=100&&Number.isFinite(x.angle)&&x.angle>=0&&x.angle<360);}
export function moveObject(items,id,x,y){if(!validBlocking(items)||!Number.isFinite(x)||!Number.isFinite(y))return items;return items.map(o=>o.id===id?{...o,x:Math.round(clamp(x,5,95)*10)/10,y:Math.round(clamp(y,5,95)*10)/10}:o);}
export function rotateObject(items,id,delta){return items.map(o=>o.id===id?{...o,angle:((o.angle+delta)%360+360)%360}:o);}
