// All blocking is a function of song time. Pausing or seeking cannot advance a gesture.
const blocking=[];
function beatArc(t,start,length){let u=(t-start)/length;return u<=0||u>=1?0:Math.sin(Math.PI*u)**2}
function beckon(t){return beatArc(t,0,.39)+beatArc(t,.48,.39)}
function cycle(t){return (t%4+4)%4}
function call(t){return ramp(t,-.38,0)*(1-ramp(t,.95,1.53))}
function gesture(f,amount,flick){
 const ar=f.arms.find(a=>a.s===(f.kind==='iris'?1:-1));
 ar.shoulder.rotation.x=-.15-1.21*amount;
 ar.elbow.rotation.x=-.24-.76*amount-.85*flick;
 ar.hand.rotation.x=-.36*flick;
 ar.digits.forEach((d,j)=>{
   let curl=Math.min(1,flick*(1.45-.14*j));
   d.rotation.x=-.12+.19*amount-(.74+.14*j)*curl;
   d.rotation.z=(j-1.5)*(.077+.112*amount*(1-curl));
 });
 f.head.rotation.z=.08*amount+.14*flick
}
function enamelBird(parent,copy=false){
 const red=actorMat('replacement feather','#eb2e22',.3,.13);
 let p=pivot('The swallow',0,0,0,parent);
 sphere('brass breast',0,0,0,.46,.22,.22,gold,p);
 sphere('crown',.17,.078,0,.207,.206,.207,flame,p);
 let beak=cyl('beak',.32,.07,0,.074,.154,porcelain,p,.002);beak.rotation.z=-PI/2;
 let wings=[];
 for(let k of [-1,1]){
  sphere("brass eye surround",.21,.107,k*.09,.066,.066,.022,gold,p);
  sphere("glint",.218,.116,k*.107,.014,.014,.011,flame,p);
  sphere("clockwork hub",0,0,.104*k,.132,.132,.025,black,p);
  for(let j=0;j<8;j++){let a=j*PI/4;box("cog tooth",.054*Math.cos(a),.054*Math.sin(a),k*.121,.035,.02,.017,gold,p).rotation.z=a}
  sphere("mainspring",0,0,k*.123,.092,.092,.027,gold,p);
  sphere("pivot",0,0,k*.139,.04,.04,.021,ruby,p);
  sphere('obsidian',.21,.107,k*.092,.042,.045,.026,black,p);
  if(!copy)rod('scarlet streamer',vec(-.154,.009,.01*k),vec(-.49,.012,k*.082),.032,red,p);
  rod('fork',vec(-.15,0,0),vec(-.43,.066,k*.105),.05,gold,p);
  let hinge=pivot('hinge',0,.03,k*.064,p);wings.push([hinge,k]);
  for(let i=0;i<4;i++){
   let feather=sphere('patched wing',-.055*i,0,k*(.2-.02*i),.108,.046,.54-i*.068,i===0?flame:i<3&&!copy?red:porcelain,hinge);feather.rotation.y=-.4*k
   let r=.405-.055*i;rod("quill",vec(-.055*i+.048,.021,k*.075),vec(-.055*i-.08,.021,k*r),.011,gold,hinge)
  }
  combineNode(hinge)
 }
 combineNode(p);p.flap=(s,energy)=>{for(let [wing,k] of wings)wing.rotation.x=-k*(.18+energy*(.48+.76*Math.sin(s*22)))};
 return p
}
// Resolve the perch from the articulated palm in either a stage or a car.
function perchAt(parent,ar){
 parent.computeWorldMatrix(true);ar.hand.computeWorldMatrix(true);
 const transform=ar.hand.getWorldMatrix().multiply(parent.getWorldMatrix().clone().invert());
 return V.TransformCoordinates(vec(0,-.098,.015),transform).add(vec(0,.136,0))
}
function openPalm(actor,amount,flick){
 const arm=actor.arms.find(a=>a.s===(actor.kind==='iris'?-1:1));
 arm.shoulder.rotation.x=-.17-.87*amount;
 arm.elbow.rotation.x=-.22-.98*amount-.77*flick;
 arm.hand.rotation.x=.67*amount-.66*flick;
 arm.digits.forEach((d,j)=>{
  d.rotation.x=-.07-.93*flick;d.rotation.z=(j-1.5)*.09*amount
 });
 return arm
}
function pairScene(q,type,start,len,iris){
 const bird=enamelBird(q);bird.scaling.setAll(type==='date'?.636:.83);
 if(type==='return'){showcase(q,len,iris,bird);return}
 if(type==='bird')clockShop(q);
 blocking.push(s=>{
  if(!q.isEnabled())return;
  const u=s-start,date=type==='date',lean=date?ramp(u,6.21,7.62):0;
  const touch=date?ramp(u,7.12,7.85):0;
  len.root.position.x=-.99+.71*lean+.182*touch;iris.root.position.x=.96-.71*lean-.182*touch;
  len.root.position.z=-.56-.069*touch;iris.root.position.z=-.56+.069*touch;
  len.root.rotation.y=PI-1.12;iris.root.rotation.y=PI+1.12;
  len.torso.rotation.z=-.085*lean;iris.torso.rotation.z=.085*lean;
  for(const f of [iris,len]){
   const arm=f.arms.find(a=>a.s===(f===iris?1:-1));
   arm.shoulder.rotation.x=-.12-.23*lean;arm.elbow.rotation.x=-.17-.28*lean
  }
  iris.head.rotation.y=-.44+.641*lean;len.head.rotation.y=.44-.622*lean;
  if(!date){
   bird.position.set(0,1.416,-.985);bird.rotation.y=PI;bird.flap(s,.025);
   iris.head.rotation.x=.34;len.head.rotation.x=.275;openPalm(iris,.57,0);openPalm(len,.2,0);
   return
  }
  const toLen=ramp(u,2.14,3.36),back=ramp(u,4.92,6.07),fly=toLen-back;
  const gesture=beckon(u-3.94);
  const hers=openPalm(iris,1-lean,gesture),his=openPalm(len,1-lean,0);
  const launch=ramp(u,7.6,9.26),beat=Math.sin(PI*fly);
  const pos=V.Lerp(perchAt(q,hers),perchAt(q,his),fly);
  pos.y+=.35*beat;pos.x*=1-lean;pos.y+=(2.51-pos.y)*lean+1.8*launch;
  pos.z-=.18*beat+.48*lean;bird.position.copyFrom(pos);
  bird.rotation.y=PI*(1-ramp(u,3.48,4.44));bird.setEnabled(u<9.27);
  bird.flap(s,.072+.83*beat+.71*lean);
  len.head.rotation.z=-.124*lean;iris.head.rotation.z=.124*lean;
  iris.head.rotation.x=.21-.38*beat-.23*lean;
  len.head.rotation.x=.19-.39*beat-.21*lean
 })
}
let recording,recordingTexture,lastFrame=-1;
function playbackSurface(){
 recordingTexture=new B.DynamicTexture('Trial 417',{width:512,height:352},scene,false);
 recording=new B.StandardMaterial('Closed circuit',scene);recording.disableLighting=true;
 recordingTexture.update();recording.emissiveTexture=recordingTexture;recording.emissiveColor=C.Black();
 blocking.push(s=>{
  if(!(s>109&&s<135||s>158&&s<176||s>191))return;
  let frame=Math.floor(cycle(s-(s>=193?205.6:s>158?165:118))*20);
  let stamp=Math.floor(s*20);if(stamp===lastFrame)return;lastFrame=stamp;
  let t=frame/20,g=recordingTexture.getContext(),ink='#120f22';
  let gradient=g.createLinearGradient(0,0,0,352);gradient.addColorStop(0,'#092b3c');gradient.addColorStop(1,'#b95958');g.fillStyle=gradient;g.fillRect(0,0,512,352);
  disk(g,256,173,143,'#ffcd7a');
  for(let j=0;j<58;j++)disk(g,(j*173)%512,(j*57)%250,1.5,'#ffefd2');
  function line(x,y,a,b,w,color){
   g.strokeStyle=color;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()
  }
  for(let side of [-1,1]){if(side<0&&s>158&&s<176)continue;
   let x=256+side*109,h=side===1?t:t-1.02;
   let f=0,lift=side>0?ramp(s,119.97,121.59):0;
   disk(g,x,159,36,ink);disk(g,x-side*31,165,9,ink);
   if(side>0){disk(g,x+30,143,22,ink);line(x-17,132,x+22,126,11,'#be3328');
   line(x,130,x-12,111,10,'#be3328');line(x,130,x+14,109,11,'#be3328')}
   line(x,185,x,239,27,ink);line(x,244,x,330,101,ink);
   let ex=x-side*67,ey=270-33*lift;
   line(x,228,ex,ey,23,ink);line(ex,ey,ex-side*(29-35*f),ey+53-101*lift-26*f,17,ink)
  }
  const reach=ramp(s,120.33,121.64);
  if(reach>0)disk(g,275-19*reach,158,12+319*reach**4,ink);
  g.fillStyle='#070b2470';for(let y=0;y<352;y+=5)g.fillRect(0,y,512,1);
  recordingTexture.update()
 })
}
function screen417(pc){return flat(pc,-.14,.73,-.652,1.55,1.045,recording)}
// In the demonstration the mechanism responds late. During the takeover Len does.
function puppetry(q,actor,hands,start,control){
 const tethers=[];
 for(let k of [-1,1]){
  const line=cyl('marionette',0,0,0,.022,1,ruby,q);
  line.dynamicPart=true;tethers.push(line)
 }
 blocking.push(s=>{
  if(!q.isEnabled())return;
  let u=s-start;
  function signal(t){return .61*beatArc(t,1.51,1.44)+.61*beatArc(t,3.51,1.44)+ramp(t,5.52,6.48)*(control?1:1-ramp(t,7,7.79))}
  let human=signal(u-(control?.52:2.14)),machine=control?signal(u):signal(u-2.66)+.58*beatArc(u,8.31,1.16)+.34*beatArc(u,9.5,.88);
  actor.arms.forEach((arm,j)=>{
   arm.shoulder.rotation.x=-.14-2.72*human;
   arm.shoulder.rotation.z=arm.s*.19;
   arm.elbow.rotation.x=-.12;
   let h=hands[j],k=j?1:-1;
   h.rotation.z=k*(.49-.59*machine);
   h.position.y=-.87+1.01*machine;
   let line=tethers[j];line.setEnabled(control&&u>1.22);
   if(control){
    actor.root.computeWorldMatrix(true);arm.hand.computeWorldMatrix(true);
    let v=V.TransformCoordinates(arm.hand.getAbsolutePosition(),q.getWorldMatrix().clone().invert());
    line.position.set(v.x,(v.y+5.5)/2,v.z);line.scaling.y=5.5-v.y
   }
  });
  actor.head.rotation.y=.65*Math.sin(1.65*u);actor.head.rotation.x=control?-.57*human:.09*human
 })
}
