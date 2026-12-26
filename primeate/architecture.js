// Scenic construction. Each wing is batched by material and culled with its track segment.
let memories,windows,tiles;
function hall(z){
 return (z>=74&&z<140)||(z>=230&&z<270)||(z>=284&&z<349)||(z>=373&&z<395)||(z>=424&&z<448)
}
function buildings(){
 memories=painted('Memory library',1024,1024,g=>{
  g.fillStyle='#080b14';g.fillRect(0,0,1024,1024);
  for(let j=0;j<8;j++)for(let i=0;i<6;i++){
   let n=j*6+i;
   g.save();g.translate(i*170+3,j*128+2);
   g.fillStyle='#39414a';g.fillRect(0,0,166,123);g.fillStyle='#151d29';g.fillRect(2,2,162,119);
   g.fillStyle=['#164459','#493045','#223345','#225058'][n%4];g.fillRect(8,7,150,92);
   if(n%11!==0){
    disk(g,83,48,36,n%4===1?'#ed946a':'#83daca');
    for(let k of [-1,1]){
     let x=83+k*(12+n%6);
     disk(g,x,53,11,'#0b1322');g.fillStyle='#0b1322';g.fillRect(x-12,63,24,36)
    }
    g.strokeStyle='#f9d592';g.lineWidth=2;g.beginPath();g.moveTo(47,27);g.lineTo(57,33);g.lineTo(65,26);g.stroke()
   }
   g.fillStyle='#00102144';for(let y=8;y<100;y+=4)g.fillRect(8,y,150,2);
   g.fillStyle='#acc3cb';g.font='11px monospace';g.fillText('PAIR  /  '+(393+n),10,115);disk(g,147,110,3,n%11?'#70ffcc':'#ff4121');g.restore()
  }
 });
 windows=painted('Night shift',512,1024,g=>{
  g.fillStyle='#0d121c';g.fillRect(0,0,512,1024);
  for(let i=0;i<12;i++)for(let j=0;j<36;j++){
   let n=(i*71+j*33+i*j*13)%29;g.fillStyle=n<12?'#192432':n<18?'#735153':n<25?'#ca673a':'#ffe39b';
   g.fillRect(i*42+5,j*28+5,32,13)
  }
 });
 tiles=mat('oxidized copper','#254543',.46,.44);
 // The elevator opens above an entire building of tape drives.
 for(let z=78;z<110;z+=8){
  let p=zone(z);p.position.copyFrom(path(z));
  for(let k of [-1,1]){
   box('tape vault',k*8,0,0,1,49,8,black,p);
   flat(p,k*7.45,0,0,8,40,sceneDrops.machine).rotation.y=k*PI/2;
   for(let j of [-1,0,1]){
    let spool=pivot('tape spool',k*6.2,j*8,0,p);spool.rotation.y=k*PI/2;
    let wheel=pivot('wind',0,0,0,spool);
    ring(wheel,0,0,0,3.15,.22,metal);ring(wheel,0,0,0,2.82,.055,ice);
    sphere('hub',0,0,0,1,1,.62,gold,wheel);
    for(let n=0;n<3;n++)box('spoke',0,0,0,.34,6.22,.17,tiles,wheel).rotation.z=n*PI/3;
    combineNode(wheel);actions.push(s=>{if(p.isEnabled())wheel.rotation.z=s*.69*k*(j===0?-1:1)})
   }
   for(let x of [3.8,4.45])cyl('lift cable',k*x,0,3.3,.088,53,x===3.8?gold:metal,p)
  }
  combineNode(p)
 }
 // Ribbed nave, with the rails carried over the undercroft.
 for(let z=112;z<=136;z+=6){
  let q=zone(z);q.position.set(0,-32,z);
  box('viaduct',0,-1.95,0,3.1,.65,6,tiles,q);
  for(let k of [-1,1]){
   let x=k*10;
   flat(q,x,3.4,0,6,15,sceneDrops.rose).rotation.y=k*PI/2;
   cyl('cluster pier',x,-1,3,.87,21,tiles,q);
   for(let d of [-1,1])cyl('gilded shaft',x+d*.42,-1,3,.11,21,gold,q);
   for(let h of [6.7,7,7.5])cyl('capital',x,h,3,1.3,.17,gold,q);
   for(let n=0;n<8;n++){
    let pt=t=>vec(k*10*Math.cos(t*PI/2),7+8*Math.sin(t*PI/2),3);
    rod('rib vault',pt(n/8),pt((n+1)/8),.31,gold,q)
   }
  }
  combineNode(q)
 }
 // A continuous canyon of repeated recordings, with service lifts behind the displays.
 for(let z=235;z<270;z+=10){
  let p=zone(z);p.position.set(0,-32,z);
  for(let k of [-1,1]){
   for(let y of [-14,0,14])flat(p,k*10,y,0,10,14,memories).rotation.y=k*PI/2;
   for(let y=-17;y<21;y+=7){
    box('gallery',k*9,y,0,2,.24,10,metal,p);
    box('gallery light',k*7.97,y,0,.06,.065,10,ice,p);
    box('rail',k*8,y+.79,0,.06,.06,10,gold,p);
    for(let dz of [-4,-2,0,2,4])box('upright',k*8,y+.4,dz,.05,.8,.05,gold,p)
   }
   let liftZ=z===235&&k===1?-4:4;for(let d of [-1,1])cyl('hoist',k*6.65,0,liftZ+d*.67,.065,44,metal,p);
   let cab=pivot('archive lift',k*6.65,0,liftZ,p);
   box('cage',0,0,0,1.42,2.12,1.5,metal,cab);box('light',0,.45,-.77,1.2,.65,.05,flame,cab);
   actions.push(s=>{if(p.isEnabled())cab.position.y=13*Math.sin(.27*s+z+k)})
  }
  combineNode(p)
 }
 for(let z=288;z<=448;z+=8){
  if(!hall(z))continue;
  let p=zone(z);p.position.copyFrom(path(z));
  for(let k of [-1,1]){
   let x=k*10;
   for(let y of [-13,13])flat(p,x,y,0,8.08,26,windows).rotation.y=k*PI/2;
   for(let dx of [0,.65,1.15])cyl('riser',k*(7.6+dx),0,3,.36,56,dx===0?gold:metal,p);
   for(let y of [-14,-6,2,10,18]){
    box('gantry',k*8.7,y,0,2.5,.27,8,metal,p);
    box('warning',k*7.35,y,0,.08,.105,8,ruby,p);
    rod('brace',vec(k*7.65,y,3.8),vec(k*7.65,y+8,-3.8),.19,metal,p)
   }
   for(let y of [-8,8]){
    box('crosswalk',0,y,0,19,.49,1.5,metal,p);
    box('crosswalk lighting',0,y,-.8,18,.055,.06,flame,p)
   }
   let beam=pivot('searchlight',k*6.8,4.8,-1,p);
   flat(beam,0,-5,0,3.9,10,shaft);
   actions.push(s=>{if(p.isEnabled())beam.rotation.z=-k*(.77+(reduced?0:.31*Math.sin(s*1.52+z)))})
  }
  combineNode(p)
 }
}
function sanctuary(p){
 flat(p,0,3.15,3.39,12,11,sceneDrops.rose);
 for(let j=0;j<3;j++)ring(p,0,2.25,1.72,2.3+j*.36,.062,j===1?ice:gold);
 for(let k of [-1,1]){
  for(let j=0;j<8;j++){
   let h=4.5+j*.82;
   cyl('organ pipe',k*(3.02+.32*j),h/2,1.2,.29,h,j%2?metal:gold,p);
   cyl('pipe mouth',k*(3.02+.32*j),h-.34,1.2,.3,.085,flame,p)
  }
  for(let j=0;j<11;j++){
   let x=k*(1.48+j*.207),h=.24+.25*Math.sin(j*3)**2;
   cyl('votive',x,h/2,-1.99,.092,h,porcelain,p);
   sphere('flame',x,h+.08,-1.99,.062,.148,.062,flame,p)
  }
  if(k===1)for(let j=0;j<4;j++)box('choir step',0,-.16-j*.22,-2.47-j*.22,7,.23,.33,tiles,p)
 }
}
function apartment(p,late){
 box('plaster',0,1.93,2.19,9,4,.22,wall,p);
 box('ceiling',0,3.96,0,9,.14,4.5,wood,p);
 for(let k of [-1,1])box('side wall',k*4.34,1.92,0,.2,4,4.4,wall,p);
 for(let j=-7;j<=7;j++)box('panel',j*.58,1.9,2.05,.033,3.8,.07,wood,p);
 flat(p,-1.69,2,1.95,3,2.42,windows);
 for(let j=0;j<13;j++)box('venetian blind',-1.69,.85+j*.2,1.88,3.08,.06,.12,wood,p);
 box('window sill',-1.69,.73,1.74,3.22,.13,.51,porcelain,p);
 box('rug',0,.025,-.2,5.3,.03,2.91,velvet,p);
 for(let k of [-1,1])box('rug border',k*2.48,.05,-.2,.062,.01,2.8,gold,p);
 cyl('hanging cable',-.42,3.52,.45,.035,1,black,p);
 cyl('pendant',-.42,2.92,.45,.91,.43,late?black:flame,p,.32);
 box('sofa',2.81,.51,.76,2.28,.67,1.34,darkRed,p);
 box('sofa back',2.81,1.05,1.28,2.28,1.06,.38,velvet,p);
 for(let k of [-1,1])box('arm rest',2.81+k,.74,.65,.28,.61,1.39,velvet,p)
}
