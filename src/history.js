// Snapshot history is bounded; restores are explicit and do not delete external media.
export function createHistory(limit=30){
 let past=[],future=[];const clone=v=>JSON.parse(JSON.stringify(v));
 return {record(v){past.push(clone(v));if(past.length>limit)past.shift();future=[];},undo(v){if(!past.length)return null;future.push(clone(v));return past.pop();},redo(v){if(!future.length)return null;past.push(clone(v));return future.pop();},clear(){past=[];future=[];},get counts(){return {undo:past.length,redo:future.length};}};
}
