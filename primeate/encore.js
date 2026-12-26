// Both monitors are part of the attraction. Neither option is a UI control.
function lastTransmission(q,pc,len){
 const broken=brokenBird(q);broken.position.set(-.53,.926,-1.33);
 const ride=art('two seats',768,528,(g,w,h)=>{
  const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#051936');sky.addColorStop(1,'#b65254');g.fillStyle=sky;g.fillRect(0,0,w,h);
  for(let i=0;i<116;i++)disk(g,i*109%w,i*137%h,1+i%2,'#fff0cf');
  disk(g,390,226,201,'#ffdc9c');
  for(const x of [218,537]){
   g.fillStyle='#8d2b39';g.strokeStyle='#ecbf74';g.lineWidth=7;g.beginPath();g.roundRect(x-151,217,300,216,42);g.fill();g.stroke();
   for(let j=-2;j<3;j++)inkLine(g,x+j*46,236,x+j*46,357,5,'#4e1a2d');
   g.fillStyle='#bb4242';g.beginPath();g.roundRect(x-145,355,290,76,17);g.fill();
   inkLine(g,x-142,367,x+142,367,3,'#f1a95e')
  }
  portrait(g,527,205,1.32,true,-.125,true);
  g.fillStyle='#133a41';g.fillRect(0,427,768,101);
  inkLine(g,0,428,768,428,9,'#ffc46e');
  printOn(g,'4 1 8',384,497,53,'#ffdda1');raster(g,w,h)
 });
 const film=live(flat(pc,-.14,.73,-.654,1.55,1.044,ride));
 const wave=live(flat(pc,-.14,.73,-.656,1.55,1.044,art('invitation',768,528,(g,w,h)=>{
  g.fillStyle='#041a22';g.fillRect(0,0,w,h);
  printOn(g,'M O T H E R',384,102,46,'#79e9ce');
  printOn(g,'READY TO FULLY',384,219,64,'#fff3cd',702);
  printOn(g,'ASSIMILATE?',384,297,73,'#fff3cd',702);
  for(let x of [220,548]){
   g.strokeStyle='#71e0be';g.lineWidth=4;g.strokeRect(x-109,353,218,92);
   printOn(g,'YES',x,423,65,'#9afcce')
  }
  raster(g,w,h)
 })));
 const invite=pivot('pat the empty seat',.036,.628,-.659,pc);
 rod('sleeve',vec(0,0,0),vec(-.197,-.082,0),.066,tiles,invite);
 rod('forearm',vec(-.197,-.082,0),vec(-.405,-.091,0),.05,porcelain,invite);
 sphere('palm',-.444,-.088,0,.133,.057,.032,porcelain,invite);combineNode(invite);
 const wire=stringBetween(q,'last filament',.009,ruby);
 blocking.push(s=>{
  if(!q.isEnabled())return;
  const visible=s>=198.22&&s<201.43;
  broken.position.x=-.65-.41*ramp(s,197,198.28);
  film.setEnabled(visible);invite.setEnabled(visible);wave.setEnabled(s>=201.43);
  invite.rotation.z=-.48*(beatArc(s,198.61,.94)+beatArc(s,199.87,.94));
  const signal=call(s-196.19),flick=beckon(s-196.19),lift=ramp(s,202.13,204.66);
  const a=openPalm(len,signal,flick);
  a.shoulder.rotationQuaternion=null;a.elbow.rotationQuaternion=null;
  if(lift>0){
   const target=V.TransformCoordinates(vec(-.906,1.458,-1.135),q.getWorldMatrix().multiply(len.torso.computeWorldMatrix(true).clone().invert()));
   twoBone(a,target,lift)
  }
  const pos=perchAt(q,a);pos.y-=.152;
  pos.x=Math.min(pos.x,-1.12);
  wire(pos,vec(pos.x,pos.y+4*ramp(s,201.79,202.45),pos.z));
  len.head.rotation.x=.47*(1-ramp(s,198.24,199.26))+.28*beatArc(s,201.84,2.3);
  len.head.rotation.y=.38*(1-ramp(s,198.24,199.26))+.3*beatArc(s,201.84,2.3)
 })
}
function riderPrinter(){
 // The narrow rolled brass lip at the foot of the frame belongs to our car.
 const car=pivot('passenger dashboard',0,0,.582,cam);
 const blue=mat('car enamel','#14343a',.23,.32,'#14292f');
 const satin=mat('warm plated trim','#bb7741',.31,.43,'#875529');
 const housing=pivot('lifting ticket dispenser',0,0,0,car);
 box('coach rail',0,-.104,0,4,.203,.043,blue,car);
 box('piping',0,.001,0,4,.012,.046,satin,car);
 for(let k of [-1,1]){
  box('armrest',.543*k,-.057,0,.438,.153,.043,blue,car).rotation.z=k*.137;
  box('brass armrest',.543*k,.018,0,.436,.009,.049,satin,car).rotation.z=k*.137
 }
 box('ticket office',0,-.059,0,.576,.235,.056,blue,housing);
 for(let y of [-.117,.053])box('gold moulding',0,y,-.027,.582,.008,.021,satin,housing);
 box('brass mouth',0,.022,-.036,.491,.033,.013,satin,housing);
 box('slot',0,.024,-.044,.46,.021,.007,black,housing);
 for(let k of [-1,1]){
  sphere('fastener',k*.267,.016,-.035,.014,.014,.009,satin,housing);
  sphere('signal',k*.252,.016,-.035,.01,.01,.008,flame,housing)
 }
 const face=art('inspection plate',640,100,(g,w,h)=>{
  g.fillStyle='#0d2629';g.fillRect(0,0,w,h);
  printOn(g,'HUMAN IMPROVEMENT PROGRAM',320,66,34,'#f7c67e',607)
 });
 flat(housing,0,-.028,-.045,.411,.061,face);
 const pair=[ticket(housing,0,0,-.052,1,'419'),ticket(housing,0,0,-.055,1,'420')];
 combineNode(car);combineNode(housing);
 return s=>{
  car.setEnabled(started&&!finished);
  const span=1.164*Math.tan(cam.fov/2),r=engine.getAspectRatio(cam),w=Math.min(1,r*1.05);
  const rise=ramp(s,215.82,217.32);
  car.position.y=span*(-.436+.063*rise);
  car.scaling.setAll(span);
  housing.position.y=-.083+.184*rise;housing.scaling.setAll(w);
  pair.forEach((p,i)=>{
   const pop=ramp(s,216.64+i*.54,217.75+i*.54);
   p.setEnabled(pop>0);
   const k=i?1:-1;
   p.scaling.set(.745,.745*pop,.74);
   p.rotation.z=k*(.194*pop+(reduced?0:.035*Math.sin(pop*PI)));
   p.position.x=k*(.034+.168*pop);p.position.y=.021+(.128-i*.038)*pop
  })
 }
}
function replacement(stage,f,type){
 const vale=type==='vale',coat=dressDirector(f,vale);
 if(type==='chase'){coat(1);return}
 const limbs=[],cords=[];
 for(let k of [-1,1])cords.push(stringBetween(stage,'jacket hoist',.012,gold));
 if(vale){
  // The sleeves go up empty. The original performer comes apart below.
  for(let i=0;i<22;i++){
   const m=i%4===0?gear(stage,0,0,0,.165):live(cyl('coupling',0,0,0,.08+i%3*.043,.24+i%5*.067,i%3?metal:gold,stage));
   limbs.push(m)
  }
 }
 const tears=vale?[-1,1].map(k=>sphere('crystal tear',k*.083,.35,.166,.028,.063,.027,ice,f.head)):[];
 const collapsing=vale?[f.torso,...f.legs.map(a=>a.thigh),f.head,...f.arms.map(a=>a.shoulder)].map(n=>[n,n.position.clone()]):[];
 blocking.push(s=>{
  if(!stage.isEnabled())return;
  let suit=vale?1-ramp(s,132.02,133.14):ramp(s,140.79,143.08);
  coat(suit);
  cords.forEach((line,j)=>{
   const a=vec((j?1:-1)*(.28+(1-suit)*.95),1.73+1.08*(1-suit),-.739);
   line(a,vec(a.x,a.y+4*Math.sin(PI*suit),a.z))
  });
  if(vale){
   const down=ramp(s,136.88,138.34),laugh=beatArc(s,134.79,2.69);
   tears.forEach(t=>{t.setEnabled(s>=135.04&&down<.4);t.position.y=.391-.213*((s-135.04)%1.02);t.position.z=.164-.035*ramp(s,135.59,136.24)});
   f.jaw.rotation.x+=laugh*(.25+.22*Math.sin(22*s));
   f.head.rotation.z+=.16*laugh*Math.sin(14*s);
   f.root.position.y=-.91*down;
   collapsing.forEach(([node,rest],j)=>{
    node.position.copyFrom(rest);
    node.position.x+=Math.sin(7*j+1)*down*.711;
    node.position.y-=j===3?.59*down:0;
   });
   f.torso.rotation.z=down*.89;f.head.rotation.z+=1.53*down;
   limbs.forEach((m,j)=>{
    m.setEnabled(down>.02);
    m.position.set(Math.sin(j*27)*down*1.37,(1-down)*(1.28+.76*Math.sin(j))+.14+.43*Math.sin(PI*down),-.96+.37*Math.sin(j*1.8));
    m.rotation.z=j+down*(j%6+1)
   })
  }
 })
}
function forcedLever(q,actor){
 const lever=pivot('assembly line lever',.56,.787,-1.115,q);
 box('pedestal',.56,.34,-1.115,.36,.84,.38,tiles,q);
 box('escutcheon',.56,.776,-1.115,.43,.153,.438,gold,q);
 rod('control',vec(0,0,0),vec(0,.823,0),.056,gold,lever);
 sphere('switch',0,.823,0,.223,.223,.223,ruby,lever);combineNode(lever);
 blocking.push(s=>{
  if(!q.isEnabled())return;
  lever.rotation.x=.23-.54*ramp(s,148.46,149.76);
  const ar=actor.arms[0];ar.shoulder.rotationQuaternion=null;ar.elbow.rotationQuaternion=null;
  reachForSwitch(actor,ar,lever,ramp(s,146.91,148.69))
 })
}
