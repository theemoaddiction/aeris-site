// The same starburst is hoisted off each director before it lands on the next.
function officeSeal(parent){
 const badge=pivot('director seal',0,.292,.218,parent);
 const enamel=actorMat('signal lacquer','#be1b2d',.26,.1);
 for(let j=0;j<16;j++){
  const a=j*PI/8;
  const ray=box('ray',.109*Math.sin(a),.109*Math.cos(a),0,.023,j%2?.079:.123,.033,gold,badge);
  ray.rotation.z=-a
 }
 sphere('enamel',0,0,.013,.207,.207,.049,enamel,badge);
 ring(badge,0,0,.038,.104,.016,flame);
 sphere('eye',0,0,.04,.17,.103,.032,porcelain,badge);
 sphere('iris',0,0,.057,.078,.078,.032,black,badge);
 sphere('lamp',0,0,.076,.037,.037,.012,ice,badge);
 combineNode(badge);return badge
}
function stringBetween(p,label,width,material){
 const m=cyl(label,0,0,0,width,1,material,p);
 m.dynamicPart=true;
 const up=V.Up();
 return (a,b)=>{
  const v=b.subtract(a);
  const length=v.length();
  m.setEnabled(length>.001);
  if(length<=.001)return;
  m.position.copyFrom(a.add(b).scale(.5));m.scaling.y=length;
  const axis=V.Cross(up,v.normalize());
  m.rotationQuaternion=axis.lengthSquared()<1e-10?B.Quaternion.Identity():B.Quaternion.RotationAxis(axis.normalize(),Math.acos(Math.min(1,Math.max(-1,v.y))))
 }
}
function succession(stage,actor,role){
 const isBell=role==='bell',isVale=role==='vale',isLen=role==='control';
 const badge=officeSeal(actor.torso);
 if(role==='chase'){badge.scaling.setAll(.91);badge.position.z=.274;return}
 const wires=[-1,1].map(k=>stringBetween(stage,'control filament',.019,ruby));
 const cable=stringBetween(stage,'insignia line',.012,gold);
 const master=isVale?eye(stage,0,3.6,.78,.925):null;
 if(!isLen){
  // Matching sides of the same office, even decades apart.
  for(const k of [-1,1]){
   box('lectern standard',1.26*k,1.81,.48,.063,3.62,.071,gold,stage);
   box('pennant',1.26*k,2.53,.47,.66,2.07,.073,darkRed,stage);
   for(let j of [-1,1])box('braid',1.26*k+j*.308,2.53,.42,.024,2.07,.018,gold,stage);
   const shield=officeSeal(stage);shield.rotation.y=PI;shield.position.set(k*1.26,2.64,.37);shield.scaling.setAll(1.59);
   sphere('standard cap',1.26*k,3.66,.48,.131,.131,.131,gold,stage)
  }
 }
 // The audience can see the signal arrive before either arm moves.
 blocking.push(s=>{
  if(!stage.isEnabled())return;
  const fall=isBell?ramp(s,78,79.48):isVale?ramp(s,137.32,138.63):0;
  const rise=isBell?0:isVale?1-ramp(s,130.02,131.68):1-ramp(s,140.63,142.4);
  const hoist=isBell?ramp(s,77.14,78.35):isVale?rise+ramp(s,136.84,138.19):rise;
  if(master){
   const appear=ramp(s,133.32,134.84);
   master.position.y=5.5-2.25*appear;
   master.setEnabled(appear>.001)
  }
  if(!isLen){
   actor.head.rotation.x=.76*fall-.31*(isVale?beatArc(s,132.55,2.4):0);
   actor.torso.rotation.x=.47*fall;
   actor.head.rotation.y=.47*Math.sin(2.28*s)*(1-fall);
   actor.jaw.rotation.x*=1-fall;
   actor.arms.forEach((ar,j)=>{
    const power=isBell?.55*beatArc(s,74.15+j*.53,2.92):ramp(s,135.52+j*.24,136.43+j*.24);
    ar.shoulder.rotation.z=ar.s*(.13+power*.6)*(1-fall);
    ar.shoulder.rotation.x=-.12-power*2.78*(1-fall);
    ar.elbow.rotation.x=-.23-.48*power*(1-fall)
   })
  }
  badge.setEnabled(hoist<.998);
  badge.position.set(0,.267+hoist*4.3,.273+Math.sin(PI*hoist)*.37);
  badge.rotation.z=.48*Math.sin(hoist*PI*2);
  // The hoist keeps the disc facing the audience as the wearer goes limp.
  const inv=stage.getWorldMatrix().clone().invert();
  function local(node){node.computeWorldMatrix(true);return V.TransformCoordinates(node.getAbsolutePosition(),inv)}
  const bp=local(badge);
  const pin=bp.add(vec(0,.122,0));
  cable(pin,vec(pin.x,pin.y+6*ramp(hoist,0,.045),pin.z));
  actor.arms.forEach((ar,j)=>{
   const a=local(ar.hand),high=vec(ar.s*(isVale?.39:1.03),isVale?3.28:5.8,isVale?.26:-.55);
   const u=isBell?1-fall:isVale?ramp(s,134.53,135.57)*(1-fall):0;
   wires[j](a,V.Lerp(a,high,u))
  })
 })
}
function clockShop(q){
 const bench=pivot('bird repair bench',0,0,-.985,q);
 box('table',0,1.02,0,1.36,.106,.53,wood,bench);
 for(let k of [-1,1]){
  cyl('turned leg',.53*k,.5,0,.12,1,metal,bench);
  cyl('ferrule',.53*k,.92,0,.15,.091,gold,bench);
  sphere('nut',k*.43,1.111,-.117,.059,.059,.059,gold,bench)
 }
 cyl('vise',0,1.164,0,.185,.21,black,bench);
 box('bracket',0,1.278,0,.293,.041,.079,gold,bench);
 for(let i=0;i<3;i++){
  const x=.386+i*.083;
  cyl('shaft',x,1.238,.128,.019,.292,metal,bench);
  cyl('grip',x,1.36,.128,.054,.139,i%2?gold:darkRed,bench)
 }
 ring(bench,-.389,1.219,.058,.125,.021,gold);
 for(let i=0;i<9;i++){
  let a=i*TAU/9;box('cog',-.389+.128*Math.cos(a),1.219+.128*Math.sin(a),.058,.049,.042,.04,metal,bench).rotation.z=a
 }
 combineNode(bench)
}
function guideFlight(){
 const leader=enamelBird(null);
 actions.push(s=>{
  const active=s>=52.64&&s<62.74;leader.setEnabled(active);if(!active)return;
  const z=dist(s),{up,right,d}=frameAt(z);
  const start=ramp(s,52.64,54.13),exit=ramp(s,60.42,62.74);
  const pos=path(z).add(d.scale(2.54+start*.88+exit*4.6))
   .add(right.scale(-3.9*(1-start)+.61*Math.sin(s*2.45)+exit*5.4))
   .add(up.scale(.18+.31*Math.cos(s*2.2)+exit*1.55));
  leader.position.copyFrom(pos);leader.rotation.y=-PI/2+.37*Math.cos(s*2.45);
  leader.rotation.z=Math.asin(d.y)+.13*Math.sin(s*4);leader.flap(s,1)
 })
}
