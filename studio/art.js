// Original scene plates. A seeded palette and shared coastline keep adjacent shots continuous.
function plate(variant=0){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=480;
 const c=canvas.getContext('2d'),w=1024,h=480;let seed=345+variant;
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 const poly=(points,color)=>{c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
 const sky=c.createLinearGradient(0,0,0,320);sky.addColorStop(0,'#638da3');sky.addColorStop(.7,'#c4ced0');sky.addColorStop(1,'#ecd7ae');c.fillStyle=sky;c.fillRect(0,0,w,h);
 c.fillStyle='#f6deb1';c.beginPath();c.arc(628-variant*18,159,36,0,7);c.fill();
 for(let i=0;i<65;i++){let x=rand()*w,y=rand()*200;c.fillStyle='rgba(248,237,214,.14)';c.fillRect(x,y,rand()*160+4,1+rand()*3)}
 poly([[0,250],[125,220],[170,222],[260,192],[420,226],[540,210],[740,249],[1024,222],[1024,290],[0,290]],'#899fa5');
 c.fillStyle='#8eafb4';c.fillRect(0,250,w,230);
 for(let i=0;i<1150;i++){let x=rand()*w,y=250+rand()*230;c.fillStyle=rand()>.4?'#b8caca':'#72949e';c.fillRect(x,y,3+rand()*32,(y-240)/150)}
 c.save();c.translate((variant%3)*-85,0);c.translate(785,277);let z=1+(variant%3)*.4;c.scale(z,z);
 poly([[-250,80],[-119,23],[-57,14],[-30,-5],[12,-11],[69,1],[135,38],[300,39],[450,132],[-300,132]],'#455f62');
 poly([[-250,80],[-58,16],[14,-11],[69,1],[107,22],[23,10],[-63,32]],'#809083');
 poly([[-15,-8],[-9,-91],[8,-91],[16,-8]],'#e4dbbf');poly([[1,-90],[8,-91],[16,-8],[3,-8]],'#a5a99b');c.fillStyle='#32484d';c.fillRect(-13,-94,26,4);c.fillRect(-9,-107,18,13);c.fillStyle='#f7d88e';c.fillRect(-6,-104,12,8);poly([[-14,-107],[0,-118],[14,-107]],'#3e4f52');
 poly([[23,-9],[24,-30],[47,-31],[50,-5]],'#c3c4ac');poly([[19,-31],[33,-42],[52,-32]],'#595e58');c.restore();
 poly([[0,280],[63,299],[142,298],[256,349],[348,359],[432,394],[541,412],[628,480],[0,480]],'#344e53');
 poly([[0,332],[65,337],[149,363],[232,361],[301,402],[401,414],[482,480],[0,480]],'#203944');
 for(let i=0;i<550;i++){let x=rand()*490,y=345+x*.28+rand()*100;poly([[x,y],[x+2,y-3-rand()*12],[x+4,y]],rand()>.6?'#6c8079':'#31494c')}
 let x=180+variant*18,y=317+variant*5;c.fillStyle='#203239';c.beginPath();c.arc(x,y-35,5,0,7);c.fill();poly([[x-4,y-31],[x+4,y-31],[x+9,y-8],[x+5,y-8],[x+5,y+4],[x+2,y+4],[x,y-8],[x-4,y+4],[x-7,y+4],[x-5,y-8],[x-9,y-8]],'#263944');
 for(let i=0;i<6;i++){let x=350+rand()*190,y=80+rand()*50;c.strokeStyle='#52636b';c.beginPath();c.moveTo(x-6,y-2);c.lineTo(x,y);c.lineTo(x+5,y-4);c.stroke()}
 if(variant===1||variant===4){
  const figure=(x,y,k,coat)=>{c.save();c.translate(x,y);c.scale(k,k);poly([[-60,130],[-50,45],[-32,12],[11,0],[36,23],[50,130]],coat);poly([[-25,9],[-20,-22],[5,-31],[12,6]],'#a58f78');poly([[-24,-22],[-30,-55],[-13,-75],[14,-72],[24,-53],[22,-42],[32,-34],[22,-31],[16,-16],[-3,-11]],'#c0a78d');poly([[-30,-43],[-36,-62],[-24,-80],[6,-85],[26,-73],[27,-58],[-1,-58],[-15,-36]],'#33464a');c.restore()};
  figure(340,276,2.4,'#364b55');if(variant===4)figure(640,296,2.1,'#776c5e')
 }
 if(variant===2||variant===3){
  c.save();c.translate(variant===2?480:552,275);c.rotate(-.16);let scale=variant===2?1:1.55;c.scale(scale,scale);
  poly([[-222,-103],[211,-102],[217,111],[-221,107]],'#d6c6a4');
  poly([[-216,-98],[1,41],[207,-96],[0,24]],'#b3a284');
  c.strokeStyle='#937e6c';c.lineWidth=3;c.beginPath();c.arc(142,-42,29,0,7);c.stroke();for(let i=0;i<4;i++){c.fillStyle='#a79580';c.fillRect(96,-57+i*7,74,2)}
  poly([[-650,257],[-314,103],[-229,57],[-193,24],[-166,23],[-163,36],[-191,77],[-180,96],[-167,66],[-154,68],[-155,103],[-199,143],[-335,249]],'#ad9781');poly([[-600,200],[-310,87],[-242,156],[-366,258],[-600,260]],'#334b57');c.restore()
 }
 let pixels=c.getImageData(0,0,w,h);for(let i=0;i<pixels.data.length;i+=4){let n=(rand()-.5)*11;for(let j=0;j<3;j++)pixels.data[i+j]+=n}c.putImageData(pixels,0,0);
 return canvas.toDataURL('image/jpeg',.9)
}
const plates=Array.from({length:6},(_,i)=>plate(i));

// Neutral blocking plates belong to newly created projects.
const blockingPlates=Array.from({length:4},(_,i)=>{
 const canvas=document.createElement('canvas');canvas.width=640;canvas.height=300;
 const c=canvas.getContext('2d');c.fillStyle='#dae4e9';c.fillRect(0,0,640,300);
 c.fillStyle='#afc0c7';c.fillRect(0,184,640,116);c.strokeStyle='#92a6af';
 for(let x=-600;x<1300;x+=125){c.beginPath();c.moveTo(350,135);c.lineTo(x,310);c.stroke()}
 c.fillStyle='#edf3f4';c.fillRect(44,35,145,111);c.fillStyle='#b0bfc8';c.fillRect(112,35,6,111);
 c.save();c.translate([380,290,325,460][i],225);let z=[.85,2.2,1.45,.7][i];c.scale(z,z);
 c.fillStyle='#536d80';c.beginPath();c.ellipse(0,-99,13,16,0,0,7);c.fill();
 c.fillRect(-15,-83,30,49);c.fillRect(-14,-36,10,36);c.fillRect(4,-36,10,36);
 c.restore();return canvas.toDataURL('image/png')
});
