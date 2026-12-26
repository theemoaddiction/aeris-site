// Short pieces of business tied to the song, so every cut survives a seek.
function wipeHands(q,f,begin){
 const rag=pivot('shop rag',0,0,0,q);
 for(let i=0;i<6;i++){
  const x=i*.048-.12;
  box('fold',x,0,.018*(i%2),.056,.276+.056*Math.sin(i),.04,darkRed,rag).rotation.z=.089;
  box('woven stripe',x,-.086,-.024,.056,.012,.013,porcelain,rag)
 }
 combineNode(rag);
 blocking.push(s=>{
  if(!q.isEnabled())return;
  const u=s-begin,w=ramp(u,-.24,.33)*(1-ramp(u,1.38,1.88));
  rag.setEnabled(w>.005);
  const scrub=Math.sin(11*u)*w;
  for(const a of f.arms){
   if(a===f.arms[0]||f.type!=='evolution'||u<2.15){
    a.shoulder.rotationQuaternion=null;a.elbow.rotationQuaternion=null
   }
   if(w>.002)twoBone(a,vec(a.s*.115+.06*scrub,.21+a.s*.048*scrub,.451),w)
  }
  if(w>.002){
   const palm=perchAt(q,f.arms[0]),other=perchAt(q,f.arms[1]);
   rag.position.copyFrom(V.Lerp(palm,other,.5));rag.position.y-=.124;
   rag.rotation.y=f.root.rotation.y-PI;rag.rotation.z=.17*scrub;rag.scaling.setAll(w)
  }
 })
}
function observationCamera(q,iris){
 const hanger=pivot('observation boom',1.59,2.16,-.87,q);
 cyl('rod',0,1.19,0,.038,2.38,gold,hanger);
 const camera=pivot('camera on swivel',0,0,0,hanger);
 box('box camera',0,0,0,.475,.247,.412,joint,camera);
 for(let k of [-1,1])box('end cap',k*.238,0,0,.022,.236,.434,metal,camera);
 cyl('lens barrel',-.059,0,-.245,.189,.139,gold,camera).rotation.x=PI/2;
 cyl('lens',-.059,0,-.321,.153,.022,black,camera).rotation.x=PI/2;
 sphere('glass',-.059,.02,-.333,.07,.069,.02,ice,camera);
 const light=sphere('record',.139,0,-.216,.077,.077,.044,ruby,camera);
 for(let i=0;i<6;i++)box('rear vent',-.15+i*.06,0,.211,.024,.15,.014,metal,camera);
 combineNode(camera);
 blocking.push(s=>{
  if(!q.isEnabled())return;
  const check=ramp(s,36.18,36.84)*(1-ramp(s,37.86,38.54));
  const twist=ramp(s,37.12,37.92);
  iris.head.rotation.y+=(-1.52-iris.head.rotation.y)*check;
  camera.rotation.y=.61-3.79*twist;
  hanger.position.y=2.16+1.46*ramp(s,38.74,40.24);
  light.setEnabled(s<37.56);
  const ar=iris.arms[1];ar.shoulder.rotationQuaternion=null;ar.elbow.rotationQuaternion=null;
  const target=V.TransformCoordinates(vec(1.42,2.108,-.946),q.getWorldMatrix().multiply(iris.torso.computeWorldMatrix(true).clone().invert()));
  if(check>0)twoBone(ar,target,check)
 })
}
function showcase(q,len,iris,bird){
 const table=pivot('employee showcase',.95,0,-.56,q);
 for(let j=0;j<3;j++)cyl('turntable',0,.055+j*.064,0,1.44-.049*j,.069,[black,gold,ice][j],table);
 for(let y of [.22,2.49]){
  ring(table,0,y,0,.674,.047,gold).rotation.x=0;
  ring(table,0,y+.034,0,.672,.016,flame).rotation.x=0
 }
 const panels=[];
 for(const k of [-1,1]){
  const pivotDoor=pivot('display case',0,.19,0,table);panels.push([pivotDoor,k]);
  for(let i=0;i<7;i++){
   let a=k*(i+.5)*PI/14;
   box('sliding glass',.668*Math.sin(a),1.14,-.668*Math.cos(a),.153,2.274,.008,glass,pivotDoor).rotation.y=-a
  }
  cyl('edge',0,1.14,-.668,.034,2.28,gold,pivotDoor);
  cyl('crank',k*.659,1.14,0,.059,2.28,metal,table);
  combineNode(pivotDoor)
 }
 combineNode(table);
 const pocket=pivot('breast pocket',.134,.372,.212,len.torso);
 box('edge',0,-.034,.012,.187,.082,.037,actorMat('service cotton','#75b3d3'),pocket);
 const peep=pivot('hiding bird',0,0,.007,pocket);
 sphere('crown',0,.033,0,.127,.125,.13,flame,peep);
 sphere('eye',.034,.055,.056,.023,.023,.018,black,peep);
 rod('beak',vec(.05,.027,.047),vec(.12,.025,.08),.023,gold,peep);
 blocking.push(s=>{
  if(!q.isEnabled())return;
  bird.scaling.setAll(.67);
  const u=s-95,open=ramp(u,.94,2.53),turn=ramp(u,.35,2.84);
  const panic=ramp(u,3,7.72),hide=ramp(u,4.76,5.86);
  for(let [d,k] of panels)d.rotation.y=-k*1.88*open;
  iris.root.position.set(.95,.186,-.56);
  iris.root.rotation.y=PI*(-.03+turn)+.37*open;
  iris.head.rotation.y=.61*(1-turn)-.21*turn-.21*panic;
  iris.head.rotation.z=-.087*open-.702*panic;
  iris.head.rotation.x=.105-.107*panic;
  iris.torso.rotation.x=.14*panic;
  const wave=u*3.52+u*u*.76;
  const ar=iris.arms[0];ar.shoulder.rotation.z=-.74*open;
  ar.shoulder.rotation.x=-.4-1.19*open;
  ar.elbow.rotation.x=-.15-1.53*open;
  ar.elbow.rotation.z=.51*Math.sin(wave)*open;
  ar.hand.rotation.z=.52*Math.cos(wave)*open;ar.hand.rotation.x=-.2;
  const {mask,gears}=iris.upgrade;
  mask.scaling.set(1.04+.24*panic,1.06+.28*panic,1);
  mask.position.y=.25-.006*panic;
  for(let [j,wheel] of gears.entries())wheel.rotation.z=(j?1:-1)*wave*.63;
  iris.jaw.rotation.x=(.13+.5*panic)*Math.max(0,Math.sin(wave*.62));
  iris.eyeballs.forEach((e,j)=>{
   e.position.z=.178;e.position.x=(j?1:-1)*.078+.014*Math.sin(u*(j?2:7));
   e.position.y=.409+.011*Math.cos(u*(j?6:4));e.scaling.setAll(1.67)
  });
  len.root.rotation.y=PI-.96+.71*hide;
  len.head.rotation.y=.15-.52*hide;len.head.rotation.x=.4*beatArc(u,5.3,1.48);
  const hand=openPalm(len,1-hide,0);
  const palm=perchAt(q,hand);
  const opening=V.TransformCoordinates(vec(0,.023,.06),pocket.computeWorldMatrix(true).multiply(q.getWorldMatrix().clone().invert()));
  bird.position.copyFrom(V.Lerp(palm,opening,hide));
  bird.position.y+=.169*Math.sin(hide*PI);
  bird.rotation.y=PI*hide;bird.scaling.setAll(.84-.69*hide);
  bird.setEnabled(hide<.95);bird.flap(s,.13+.75*Math.sin(PI*hide));
  peep.setEnabled(hide>=.95);peep.position.y=-.031*ramp(u,5.96,6.63)
 })
}
function lesson(q,f,hands){
 const desk=pivot('manual override',-.65,0,-1.02,q);
 box('plinth',0,.536,0,.419,1.072,.31,metal,desk);
 box('case',0,1.131,0,.598,.426,.531,tiles,desk);
 ring(desk,0,1.114,-.28,.125,.031,gold);sphere('keyhole',0,1.114,-.28,.179,.18,.046,black,desk);
 const key=serviceKey(desk,0,1.114,-.454,1.78);
 const keyLight=live(sphere('release',.221,1.264,-.272,.084,.084,.036,ruby,desk));
 const flats=[];
 for(const k of [-1,1]){
  const panel=pivot('familiar sky',k*1.747,2.1,.66,q);
  flat(panel,0,0,0,3.5,4.18,sceneDrops.sky);
  box('gilt edge',-k*1.725,0,-.035,.045,4.18,.075,gold,panel);
  const half=art('half moon '+k,512,512,(g,w,h)=>{
   g.fillStyle='#14192d';g.fillRect(0,0,w,h);
   disk(g,k===1?0:512,246,205,'#f2d292');
   for(let j=0;j<52;j++)disk(g,j*53%512,j*41%512,1.2,'#fff5b4')
  });
  flat(panel,0,0,-.022,3.48,4.12,half);
  flats.push([k,panel])
 }
 flat(q,0,2.22,1.47,7.53,5.06,memories);
 combineNode(desk);
 blocking.push(s=>{
  if(!q.isEnabled())return;
  const unlock=ramp(s,107.18,108.92),turn=ramp(s,108.91,109.61);
  const reach=ramp(s,106.69,108.66)*(1-ramp(s,109.62,110.35));
  key.position.set(.389*(1-unlock),1.114-.12*(1-unlock),-.473+.091*unlock);
  key.rotation.x=-PI*.49*unlock;const reject=ramp(s,109.64,109.96);
  key.rotation.z=(turn-reject)*1.62;key.position.z-=.18*reject;
  keyLight.setEnabled(turn>.8);
  for(const ar of f.arms){
   ar.shoulder.rotationQuaternion=null;ar.elbow.rotationQuaternion=null;
   if(ar.s===1&&reach){
    const pt=V.TransformCoordinates(vec(-.612,1.14,-1.355),q.getWorldMatrix().multiply(f.torso.computeWorldMatrix(true).clone().invert()));
    twoBone(ar,pt,reach)
   }
  }
  const tear=ramp(s,113.1,115.55);
  f.head.rotation.x+=.49*reach;
  for(const [k,panel] of flats){
   panel.position.x=k*(1.747+3.41*tear);panel.rotation.z=-k*.245*tear;
   const hand=hands[k>0?1:0];
   hand.position.x=k*(1.8-1.08*ramp(s,111.7,113)+2.67*tear);
   hand.rotation.z+=k*.44*tear;
   hand.position.y+=.53*tear
  }
 })
}
function missingFootage(q){
 const screen=terminal(q,0,.416,-.805);screen.scaling.setAll(1.58);
 const paper=art('wall',512,352,(g,w,h)=>{
  g.fillStyle='#321f2a';g.fillRect(0,0,w,h);
  for(let j=0;j<32;j++)inkLine(g,j*17,0,j*17,h,3,'#7c5f46');
  raster(g,w,h)
 });
 const reel=pivot('film',-.14,.73,-.654,screen);
 const tape=flat(reel,0,0,0,1.55,1.045,recording);
 const blind=flat(reel,0,0,-.001,1.55,1.045,paper);
 const blackFrame=flat(reel,0,0,-.002,1.555,1.045,art('missing tape',512,352,(g,w,h)=>{
  g.fillStyle='#041016';g.fillRect(0,0,w,h);raster(g,w,h);
  printOn(g,'TRIAL 417',256,94,34,'#75d8bd');
  printOn(g,'00:00:43',256,226,85,'#ffb194')
 }));
 blocking.push(s=>{
  if(!q.isEnabled())return;
  screen.position.y=-3.2+3.69*ramp(s,118.28,119.64);
  tape.setEnabled(s<121.63);blind.setEnabled(s>=121.63&&s<122.13);
  blackFrame.setEnabled(s>=122.13)
 })
}
function familyShow(q,f){
 const t=pivot('demonstration family',0,.18,-1.67,q);
 box('miniature stage',0,0,0,2.59,.152,1.16,wood,t);
 box('table',0,.48,-.18,1.94,.074,.465,wood,t);
 const family=[];
 for(let i=-1;i<=1;i++){
  const m=dummy(t,.61*i,.016,.175,i===0?.461:.595,i<0?tiles:i===0?darkRed:velvet);
  const grin=smilePiece(m);grin.position.set(0,1.561,-.206);
  family.push([m,grin]);cyl('bowl',i*.612,.559,-.18,.227,.092,porcelain,t);
  for(const k of [-1,1])cyl('leg',.8*k,.246,-.178,.068,.492,metal,t)
 }
 combineNode(t);
 blocking.push(s=>{
  if(!q.isEnabled())return;
  const stop=ramp(s,74.8,75.27)*(1-ramp(s,76.21,76.49)),laugh=(1-stop)*(.5+.5*Math.sin(16*s));
  f.arms[0].shoulder.rotation.x=-.38-2.37*stop;
  f.arms[1].shoulder.rotation.x=-.36;
  for(let [person,grin] of family){person.rotation.x=.17*laugh;grin.scaling.y=.71+1.43*laugh}
  t.position.y=.282-1.78*ramp(s,77.52,78.37);
  t.setEnabled(s<78.37)
 })
}
// Scenery has an audience side and a working side.
function practicalSet(q,i,type){
 const low=['home','pc','last'].includes(type);
 const p=pivot('apron fixtures',0,0,-2.485,q);
 for(const k of [-1,1]){
  for(let j=0;j<5;j++){
   const x=k*(1.97+j*.51);
   box('footlight shield',x,-.054,0,.31,.152,.209,black,p);
   castBall('filament',x,.033,.015,.186,.141,.12,low?gold:flame,p)
  }
  for(let j=0;j<2;j++)cyl('lift',k*(1.88+j*1.68),-.73,.32,.152,1.31,metal,p);
  rod('lift brace',vec(k*1.88,-1.29,.32),vec(k*3.56,-.22,.32),.091,gold,p);
  rod('lift brace',vec(k*1.88,-.22,.32),vec(k*3.56,-1.29,.32),.091,gold,p)
 }
 const plaque=sign('EXHIBIT  '+String(i+1).padStart(2,'0'),0,-.257,-.014,1.46,.351);
 plaque.parent=p;
 combineNode(p)
}
function backstage(p){
 box('gallery walk',0,2.71,.45,8.8,.174,1.19,metal,p);
 for(let k of [-1,1]){
  for(let j=0;j<4;j++)cyl('post',k*(.49+j),3.08,.013,.042,.692,gold,p);
  box('raw flat',k*4.21,.47,.81,3.54,4.43,.076,wood,p);
  for(const sign of [-1,1]){
   rod('batten',vec(k*2.45,2.61*sign,.717),vec(k*5.96,-2.62*sign,.717),.123,gold,p);
   box('stud',k*4.21+sign*1.671,0,.74,.128,5.47,.16,metal,p)
  }
  const op=dummy(p,k*2.09,2.76,.23,.731,black);op.rotation.x=-.31
 }
 rod('handrail',vec(-4.35,3.41,0),vec(4.35,3.41,0),.052,gold,p)
}
function wake(){
 const gate=railStation(350.8),petals=[];
 ring(gate,0,0,0,4.47,.29,metal);ring(gate,0,0,-.124,4.23,.083,ruby);
 for(let j=0;j<18;j++){
  const t=j*TAU/18,arm=pivot('aperture',0,0,0,gate);arm.rotation.z=t;
  const jaw=pivot('intake',0,0,0,arm);petals.push(jaw);
  box('intake plunger',0,1.46,.28*(j%2),.97,2.88,.219,metal,jaw);
  cyl('fang',0,0,.28*(j%2),.88,1.16,porcelain,jaw,.18);
  castBall('warning lamp',0,.917,-.156,.263,.263,.29,ruby,jaw);combineNode(jaw)
 }
 const warning=sign('ASSIMILATION',0,2.81,-.6,4.1,.812,0,'','\x23ffc496');warning.parent=gate;
 actions.push(s=>{
  if(!gate.isEnabled())return;
  const open=ramp(dist(s),336.1,344.97);
  warning.position.y=2.81+2.26*open;
  petals.forEach((jaw,j)=>{jaw.position.y=1.27+2.03*open+.126*Math.sin(j+6*s);jaw.rotation.z=.28*(1-open)})
 });
 for(const [j,z] of [385,400,412,426,438,446].entries()){
  const station=railStation(z);
  for(const k of [-1,1]){
   const t=pivot('scene wagon',k*4,0,.2,station);
   box('back of flat',0,0,.3,3.14,5.05,.176,wood,t);
   for(const r of [-1,1])rod('cross bracing',vec(-1.42,2.42*r,.17),vec(1.42,-2.42*r,.17),.13,metal,t);
   const hinge=gear(t,0,0,0,1.06);
   for(const r of [-1,1])shell(t,r*.72,r*1.34,-.21,2.33).rotation.z=r*.25;
   combineNode(t);
   actions.push(s=>{
    if(!station.isEnabled())return;
    const pass=ramp(dist(s),z-17,z-4);
    t.position.x=k*(4.6-1.15*pass);t.rotation.z=k*(.7-pass*.84);
    hinge.rotation.z=pass*5.2+k*j
   })
  }
 }
}
