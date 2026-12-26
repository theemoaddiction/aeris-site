// In the service passages everything is fixed to the rolling frame of the rail.
function railStation(z){
 const q=zone(z),f=frameAt(z);
 q.position.copyFrom(path(z));q.rotationQuaternion=B.Quaternion.FromLookDirectionLH(f.d.negate(),f.up);
 return q
}
function gear(p,x,y,z,r,m=gold){
 const hub=pivot('cog',x,y,z,p);hub.scaling.setAll(r);
 cyl('wheel',0,0,0,1.68,.126,m,hub).rotation.x=PI/2;
 ring(hub,0,0,-.08,.574,.07,joint);
 sphere('axle',0,0,-.074,.413,.413,.183,metal,hub);
 for(let i=0;i<14;i++){
  const a=i*TAU/14;
  box('tooth',.877*Math.sin(a),.877*Math.cos(a),0,.206,.248,.132,m,hub).rotation.z=-a
 }
 combineNode(hub);return hub
}
function shell(p,x,y,z,r){
 const a=pivot('porcelain reject',x,y,z,p);a.scaling.setAll(r);
 sphere('glaze',0,0,0,.464,.573,.244,porcelain,a);
 sphere('nose',0,-.015,-.14,.065,.135,.091,porcelain,a);
 for(let k of [-1,1]){
  sphere('socket',k*.096,.044,-.112,.12,.07,.042,black,a);
  rod('brow',vec(k*.038,.135,-.093),vec(k*.157,.113,-.076),.021,joint,a)
 }
 sphere('mouth',0,-.134,-.114,.188,.031,.04,joint,a);combineNode(a);return a
}
function serviceDrop(){
 const board=railStation(79.5),halves=[];
 for(const k of [-1,1]){
  const h=pivot('breakaway sign',1.79*k,.04,0,board);halves.push([h,k]);
  box('oak',-k*.897,0,0,1.794,.55,.071,wood,h);
  const t=sign(k<0?'AUTHORIZED':'PERSONNEL ONLY',-k*.897,0,-.043,1.783,.53,0,'','#ffcd86');t.parent=h;
  rod('cable',vec(0,.2,0),vec(0,3,0),.03,gold,h)
 }
 actions.push(s=>{
  if(!board.isEnabled())return;
  const u=ramp(dist(s),77.54,79.37);
  for(const [h,k] of halves){h.rotation.z=k*1.33*u;h.rotation.y=k*1.01*u;h.position.x=k*(1.79+.67*u)}
 });
 for(const z of [86,93,101,108]){
  const p=railStation(z);backstage(p);
  for(const k of [-1,1]){
   box('wardrobe rail',k*3.44,1.94,0,3.23,.085,.107,gold,p);
   for(let j=0;j<5;j++){
    const x=k*(2.24+j*.594);
    rod('hook',vec(x,1.94,0),vec(x,1.61,0),.029,gold,p);
    for(const d of [-1,1]){
     rod('hanger',vec(x,1.67,0),vec(x+d*.244,1.47,0),.041,porcelain,p);
     rod('sleeve',vec(x+d*.21,1.44,0),vec(x+d*.268,.69,0),.105,j%2?darkRed:metal,p)
    }
    cyl('vacant uniform',x,1.08,0,.44,.83,j%2?darkRed:metal,p,.328);
    box('buttons',x,1.18,-.203,.044,.52,.026,gold,p)
   }
   for(let j=0;j<4;j++)shell(p,k*(1.91+j*.67),-.44-Math.sin(j*65)*.36,.089,1.4).rotation.z=.4*Math.sin(j+z);
  }
  combineNode(p)
 }
}
// Lower polygon count for the chorus and the distant copies of the couple.
function castBall(n,x,y,z,w,h,d,m,p){
 const a=B.MeshBuilder.CreateSphere(n,{diameter:1,segments:3},scene);
 a.parent=p;a.position.set(x,y,z);a.scaling.set(w,h,d);a.material=m;return a
}
function extras(q,places,signal,church=false){
 const base=pivot('assembly',0,0,0,q),head=pivot('synchronized heads',0,0,0,base);
 cyl('robe',0,.53,0,.74,1.06,black,base,.473);
 for(let k of [-1,1]){
  rod('sleeve',vec(k*.237,1,0),vec(k*.282,.51,-.076),.17,darkRed,base);
  rod('braid',vec(k*.134,1,-.17),vec(0,.6,-.296),.034,gold,base);
  castBall('socket',k*.08,.038,-.182,.123,.069,.073,black,head);
  castBall('glint',k*.08,.035,-.216,.053,.041,.016,church?ice:ruby,head)
 }
 castBall('glaze',0,0,0,.416,.49,.396,porcelain,head);
 castBall('mouth',0,-.103,-.178,.127,.027,.04,joint,head);
 cyl('collar',0,1.07,0,.277,.21,gold,base);
 combineNode(head);combineNode(base);
 const lower=[],upper=[],buf=new Float32Array(places.length*16);
 for(const m of base.getChildMeshes()){
  const moving=m.parent===head; const keep=m.parent;m.parent=null;m.bakeCurrentTransformIntoVertices();m.parent=keep;
  (moving?upper:lower).push(m)
 }
 const frames=places.map(([x,y,z,scale,angle])=>B.Matrix.Compose(vec(scale,scale,scale),B.Quaternion.RotationYawPitchRoll(angle,0,0),vec(x,y,z)));
 frames.forEach((m,i)=>m.copyToArray(buf,i*16));
 for(const m of lower)m.thinInstanceSetBuffer('matrix',buf,16,true);
 const dyn=buf.slice();
 const pose=(pitch,turn,collapse)=>{
  const nod=B.Matrix.RotationYawPitchRoll(turn,pitch,0).multiply(B.Matrix.Translation(0,1.37-.42*collapse,-.27*collapse));
  frames.forEach((frame,i)=>nod.multiplyToArray(frame,dyn,i*16))
 };
 pose(0,0,0);
 for(const m of upper)m.thinInstanceSetBuffer('matrix',dyn,16,false);
 actions.push(s=>{
  if(!q.isEnabled())return;
  const bow=church?.5+.5*Math.cos((s-63.24)*3.12):0;
  const down=church?0:ramp(s,182.7,183.82);
  pose(-.89*bow-1.25*down,church?0:PI*(1-ramp(s,signal,signal+.48)),down+.43*bow);
  for(const m of upper)m.thinInstanceBufferUpdated('matrix')
 })
}
function congregation(q){
 const list=[];
 for(const k of [-1,1])for(let row=0;row<7;row++)for(let j=0;j<12;j++)
  list.push([k*(1.44+j*.67),.34*row,-1.32+.55*row,.78,-k*.31]);
 extras(q,list,62,true);
 const pc=terminal(q,0,1.056,-.46);pc.scaling.setAll(1.27);
 flat(pc,-.14,.73,-.652,1.55,1.045,motherFace());
 box('altar',0,.452,-.44,3.01,.91,1.55,wood,q);
 for(let i=-3;i<=3;i++)cyl('votive',i*.39,.57,-1.26,.098,.86,gold,q);
 const god=eye(q,0,3.58,.24,1.17);
 blocking.push(s=>{if(q.isEnabled())god.position.y=5.8-2.41*ramp(s,66.74,69)})
}
function bellRepair(q,f){
 const tech=witness(q,1.54,0,-.53,1.01,metal,{start:72,j:0,k:1});
 const key=pivot('brass clock key',0,1.44,-.814,q);
 const doors=[];
 for(const k of [-1,1]){
  ring(key,k*.157,0,0,.16,.055,gold);box('bar',k*.088,0,0,.177,.048,.063,gold,key);
  const d=pivot('chest access',k*.28,1.5,-.757,q);doors.push([d,k]);
  box('hinge',-k*.137,0,0,.26,.56,.031,metal,d);
  for(let i=0;i<5;i++)box('grille',-k*.14,-.174+.08*i,-.025,.179,.024,.012,joint,d);
  combineNode(d)
 }
 cyl('post',0,0,.065,.08,.33,gold,key).rotation.x=PI/2;combineNode(key);
 const service=stringBetween(q,'technician arm',.103,metal);
 blocking.push(s=>{
  if(!q.isEnabled())return;
  const wind=ramp(s,78.12,78.99),turn=ramp(s,78.93,80.68);
  const angle=turn*TAU*1.92;
  tech.position.x=2.69-1.89*wind;tech.rotation.y=1.03;
  key.rotation.z=angle;key.position.z=-1.26+.32*wind;key.setEnabled(wind>.04);
  const base=vec(tech.position.x,1.28,-.61);
  service(base,V.Lerp(base,vec(.28*Math.cos(angle),1.44+.28*Math.sin(angle),key.position.z),wind));
  for(const [d,k] of doors)d.rotation.y=-k*1.4*wind;
  f.jaw.rotation.x+=.52*beatArc(s,76.68,.38)+.73*beatArc(s,77.14,.49)+.43*ramp(s,77.62,78.5)*(1-turn);
  f.head.rotation.x-=.78*turn;
  f.torso.rotation.x-=.46*turn
 })
}
function miniature(q,f){
 const model=pivot('the whole park',0,1,-1.201,q);
 box('base',0,0,0,2.37,.136,.846,wood,model);box('edging',0,.072,0,2.413,.036,.858,gold,model);
 for(const k of [-1,1])for(let j=0;j<4;j++)for(let l=0;l<2;l++){
  const x=k*(.317+.229*j),z=l*.35-.191;
  box('house',x,.178,z,.158,.174,.165,porcelain,model);
  for(const d of [-1,1])box('roof',x+d*.05,.287,z,.147,.032,.222,darkRed,model).rotation.z=-d*.74;
  box('window',x,.172,z-.09,.061,.054,.01,flame,model);
  rod('conduit',vec(x,.139,z),vec(0,.12,-.347),.017,ruby,model)
 }
 cyl('tower',0,.27,.015,.179,.37,metal,model);
 eye(model,0,.472,0,.176);combineNode(model);
 blocking.push(s=>{
  if(!q.isEnabled())return;
  model.position.y=.976-1.83*ramp(s,132.75,134.21);
  const show=beatArc(s,129.17,3.94);
  f.arms[1].shoulder.rotation.x-=1.32*show;
  f.head.rotation.x+=.32*show
 })
}
const trialStages=[];
function trials(){
 // Keep the centre open. The train weaves between opposite halves of the tests.
 for(const [z,k,test] of [[150,-1,1],[156,1,4],[164,-1,3],[181,1,0],[188,-1,2],[195,1,5]]){
  let q=railStation(z),p=pivot('experiment',k*2.36,0,0,q);
  p.rotation.y=.52*k;trialStages.push(p);
  box('teal surround',0,0,.66,3.25,3.81,.453,tiles,p);
  flat(p,0,0,.421,3.14,3.65,sceneDrops.machine);
  for(let t of [-1,1]){
   box('strip light',1.53*t,0,.2,.058,3.6,.12,ice,p);
   box('top rail',0,t*1.74,.2,3.09,.063,.15,gold,p)
  }
  const dial=gear(p,1,-1.21,-.43,.355);
  actions.push(s=>{if(q.isEnabled())dial.rotation.z=s*2.9});
  if(test===0){
   const mourner=dummy(p,0,-1.214,.012,1.46,black);
   cyl('hat',0,1.866,0,.779,.086,black,mourner);
   cyl('crown',0,1.991,0,.525,.233,black,mourner);
   for(let k of [-1,1]){
    tube('tear reclamation',[vec(k*.69,-.39,-.58),vec(k*1.12,-.21,-.46),vec(k*1.12,1.11,-.29),vec(k*.18,1.28,-.26)],.048,gold,p);
    for(let j=0;j<4;j++){
     const droplet=live(castBall('tear',k*.134,.9,-.329,.068,.129,.094,ice,p));
     actions.push(s=>{if(q.isEnabled())droplet.position.y=1.147-1.52*((s*1.3+j*.25)%1)})
    }
   }
   box('open coffin',0,-.721,-.59,2.31,.71,.672,wood,p);
   box('satin',0,-.362,-.59,2.34,.107,.683,velvet,p);
   for(let i of [-1,1])box('handle',i*.604,-.665,-.941,.447,.083,.092,gold,p);
   const smile=smilePiece(mourner);smile.position.set(0,1.516,-.204);
   actions.push(s=>{if(q.isEnabled())smile.scaling.setAll(.85+.33*Math.cos(13*s))})
  }else if(test===1){
   for(const t of [-1,1]){
    const a=dummy(p,0,-1.31,-.24,1.41,t===-1?velvet:metal);
    a.rotation.y=t*1.48;
    for(const r of [-1,1])rod('embrace',vec(r*.23,1.249,-.09),vec(r*.298,1.19,-.802),.117,porcelain,a);
    actions.push(s=>{if(q.isEnabled())a.position.x=t*(.689+.298*Math.cos(4*s))})
   }
  }else if(test===2){
   const tv=terminal(p,.734,-.424,-.127);tv.scaling.setAll(.59);
   flat(tv,-.14,.73,-.65,1.56,1.03,motherFace());
   box('desk',.73,-.704,0,1.46,.59,.773,wood,p);
   const loner=dummy(p,-.733,-1.01,-.278,1.08,actorMat('service cotton','#75b3d3',.82));
   loner.rotation.y=-.655;patchName(loner,'LEN',-.144,1.184,-.343,.265).rotation.y=0;
   castBall('hair',0,1.813,.043,.416,.194,.41,black,loner);
   box('tray',-.696,-.086,-.762,1.03,.067,.65,metal,p);
   cyl('plate',-.696,-.027,-.762,.462,.047,porcelain,p);
   castBall('dinner',-.703,.038,-.746,.259,.137,.182,darkRed,p);
   eye(p,.381,1.097,.033,.596);
   actions.push(s=>{if(q.isEnabled())loner.rotation.x=-.12+.191*Math.cos(5*s)})
  }else if(test===3){
   box('conveyor',0,-.535,0,3.14,.196,.783,joint,p);
   for(let i=0;i<5;i++){
    const b=pivot('automated romance',0,-.382,-.16,p);
    for(let j=-2;j<=2;j++){
     const y=.99-.067*Math.abs(j);
     rod('stem',vec(0,0,0),vec(j*.139,y,0),.029,tiles,b);
     castBall('rose',j*.139,y,.084*(j%2),.285,.28,.281,j%2?darkRed:ruby,b)
    }
    const valentine=shell(b,0,1.31,-.016,1.01);valentine.rotation.z=.19;
    const grin=smilePiece(valentine);grin.position.set(0,-.133,-.142);
    cyl('paper cone',0,.218,0,.355,.529,porcelain,b,.056);
    sphere('ribbon',0,.3,-.14,.19,.1,.09,gold,b);combineNode(b);
    actions.push(s=>{if(q.isEnabled())b.position.x=(s*1.29+.82*i)%4.1-2.05})
   }
  }else if(test===4){
   for(let j=-2;j<=2;j++){
    const body=witness(p,.583*j,-1.51,0,.81,metal,{start:81,j,k});
    const smile=smilePiece(body);smile.position.set(0,1.427,-.269);
    actions.push(s=>{if(q.isEnabled()){body.rotation.x=.31*Math.cos(10*s);smile.scaling.y=1.5+Math.sin(10*s)}})
   }
   const knob=gear(p,0,.939,-.123,.675);
   box('pointer',0,.37,-.135,.06,.55,.069,ruby,knob);
   actions.push(s=>{if(q.isEnabled())knob.rotation.z=Math.sin(4*s)})
  }else{
   const scenery=pivot('date on a winch',0,0,0,p);
   flat(scenery,0,0,.307,2.96,3.16,sceneDrops.sky);
   castBall('moon',0,.511,.232,1.997,1.997,.047,flame,scenery);
   for(let k of [-1,1]){
    rod('fly line',vec(k*1.169,-1.44,.221),vec(k*1.169,4,.221),.038,gold,scenery);
    dummy(p,k*.476,-1.19,-.412,1.115,k===1?tiles:actorMat('service cotton','#75b3d3')).rotation.y=k*1.05
   }
   dummy(p,1.14,-1.18,.048,.727,black);
   actions.push(s=>{if(q.isEnabled())scenery.position.y=-3.43*(1-ramp(s,92.48,93.61))})
  }
  combineNode(p)
 }
}
function brokenBird(q){
 const p=pivot('wreckage',0,0,0,q);
 sphere('dented breast',0,0,0,.404,.189,.221,gold,p).rotation.z=-.15;
 sphere('dead crown',-.185,-.02,-.04,.18,.18,.18,flame,p);
 sphere('black glass',-.193,-.035,-.132,.04,.04,.02,black,p);
 rod('beak',vec(-.2,-.02,-.04),vec(-.342,-.09,-.04),.026,porcelain,p);
 for(let k=0;k<3;k++)rod('feather',vec(.092,-.09,-.043),vec(.31+k*.068,-.105,-.151+.116*k),.048,k===2?porcelain:darkRed,p);
 gear(p,.056,-.047,-.106,.077);
 ring(p,.299,-.102,.122,.064,.02,gold).rotation.x=0;combineNode(p);return p
}
const strikeTimes=[153.44,154.89,157.47,160.72];
function shiftChange(){
 for(const [i,z] of [290,302,319,339,394,414,442,450].entries()){
  const q=railStation(z),places=[];
  for(let k of [-1,1]){
   for(let row=0;row<4;row++)for(let j=0;j<8;j++)
    places.push([k*(2.53+j*.74),row*1.58-2.43,1.5,.91,-k*.34]);
   const breach=pivot('switchboard',0,0,0,q);
   for(let r=0;r<4;r++){
    box('gallery',4.97*k,r*1.58-2.47,1.5,5.88,.084,1.04,metal,q);
    box('bank light',4.97*k,r*1.58-2.41,.93,5.88,.07,.053,ruby,breach)
   }
   combineNode(breach);
   actions.push(s=>breach.setEnabled(s>=(strikeTimes[i]||160.72)&&s<182.95))
  }
  extras(q,places,strikeTimes[i]||160.72);combineNode(q)
 }
}
// Two-link reach. Solve in Len's torso coordinates, keeping the wrist on
// the moving lever even as the car rolls. Reset the pose on every seek.
function reachForSwitch(f,ar,lever,weight){
 if(!weight)return;
 lever.computeWorldMatrix(true);f.torso.computeWorldMatrix(true);
 const grip=V.TransformCoordinates(vec(0,.79,0),lever.getWorldMatrix().multiply(f.torso.getWorldMatrix().clone().invert()));
 twoBone(ar,grip,weight,vec(ar.s*.58,-1,-.4))
}
function twoBone(ar,grip,weight,pole=null){
 const line=grip.subtract(ar.shoulder.position),unit=line.normalizeToNew();
 const d=Math.max(.11,Math.min(.895,line.length())),a=.445,b=.455,mid=(a*a+d*d-b*b)/(2*d);
 const side=(pole?pole.subtract(unit.scale(V.Dot(unit,pole))):V.Cross(unit,vec(.1,1,.051))).normalize();
 const elbow=unit.scale(mid).add(side.scale(Math.sqrt(Math.max(0,a*a-mid*mid))));
 const down=vec(0,-1,0),align=target=>B.Quaternion.FromUnitVectorsToRef(down,target.normalize(),new B.Quaternion());
 const shoulder=align(elbow.clone()),forearm=align(unit.scale(d).subtract(elbow));
 const blend=(m,quaternion)=>m.rotationQuaternion=B.Quaternion.Slerp(B.Quaternion.FromEulerVector(m.rotation),quaternion,weight);
 blend(ar.shoulder,shoulder);blend(ar.elbow,shoulder.conjugate().multiply(forearm))
}
function escapeMechanism(train,cab,len,switchArm){
 const strings=len.arms.map(a=>stringBetween(cab,'puppet wire',.023,ruby));
 const clutch=gear(cab,0,0,0,.213),spool=gear(cab,0,0,0,.137,metal);
 const wreck=brokenBird(cab),pieces=[];
 for(let i=0;i<12;i++){
  const m=i<5?sphere('loose feather',0,0,0,.086,.047,.34,i%2?darkRed:porcelain,cab):box('splinter',0,0,0,.048,.127,.044,gold,cab);
  pieces.push(m)
 }
 return (s,reach,pull,cut,quiet)=>{
  const jam=ramp(s,175.01,176.45),snap=ramp(s,177.87,178.27),grab=ramp(s,179.58,181.88);
  const strike=strikeTimes.reduce((n,t)=>n+beatArc(s,t-.43,.86),0);
  switchArm.rotation.x=.48-1.95*cut+.82*quiet;
  cab.computeWorldMatrix(true);
  for(let j=0;j<2;j++){
   let a=len.arms[j],right=j===1,force=right?snap:cut;
   a.shoulder.rotationQuaternion=null;a.elbow.rotationQuaternion=null;
   a.shoulder.rotation.x=-2.95+(right?1.36*reach+.68*jam:0)+2.03*strike+1.97*force;
   a.shoulder.rotation.z=a.s*(.17+.13*reach);a.elbow.rotation.x=-.13;
   if(right)reachForSwitch(len,a,switchArm,grab);
   a.hand.computeWorldMatrix(true);
   const hand=V.TransformCoordinates(a.hand.getAbsolutePosition(),cab.getWorldMatrix().clone().invert());
   const high=vec(a.s*(.62+.29*Math.sin(s*3)),5.44,.089);
   strings[j](V.Lerp(hand,high,force),high);
   if(right){
    clutch.position.copyFrom(hand);clutch.position.z-=.062;
    spool.position.copyFrom(clutch.position.add(vec(.235,.182,0)));
    clutch.rotation.z=4*Math.min(s,177.87)+jam*.17*Math.sin(46*s);
    spool.rotation.z=-clutch.rotation.z*1.54;
    clutch.setEnabled(s>171.01&&snap<.89);spool.setEnabled(clutch.isEnabled())
   }
  }
  const scatter=Math.max(0,s-177.91);
  const anchor=vec(.491,1.179,.489);
  wreck.setEnabled(s>=177.97&&s<186.38);
  const drop=ramp(s,178.03,179.06);
  wreck.position.copyFrom(V.Lerp(anchor,vec(.066,-.507,-.867),drop));
  wreck.rotation.z=.9*drop;wreck.rotation.x=1.53*drop;
  pieces.forEach((m,i)=>{
   m.setEnabled(scatter>0&&scatter<1.37);
   m.position.set(.491+scatter*1.58*Math.cos(i*41),1.18+scatter*(1.11*Math.sin(i*2)+.34)-scatter*scatter*2.21,.39-scatter*(i%4)*.68);
   m.rotation.x=scatter*(i-6)*2;m.rotation.y=9*scatter
  });
  return clutch.position
 }
}
// A moving inspection camera on each machine. Leave a continuous section
// on the rail between banks for the train to cross the founder's mouth.
const intervals=[[82.09,83.97],[83.97,85.61],[85.61,87.08],[89.26,90.86],[90.86,92.46],[92.46,94.6]];
function trialChoice(s){return intervals.findIndex(([a,b])=>s>=a&&s<b)}
function trialShot(s,i){
 const [a,b]=intervals[i],t=(s-a)/(b-a),p=trialStages[i];
 const mat=p.computeWorldMatrix(true);
 const local=(x,y,z)=>V.TransformCoordinates(vec(x,y,z),mat);
 // Look into each passing stall without leaving the moving rail.
 const focus=ramp(t,0,.39)*(1-ramp(t,.66,1));
 const axis=local(0,0,-.2).subtract(cam.position);
 const point=local(0,0,-.19);
 const angle=Math.atan2(axis.x,axis.z);
 const turn=Math.atan2(Math.sin(angle-cam.rotation.y+yaw),Math.cos(angle-cam.rotation.y+yaw));
 const strength=focus*(reduced?.23:.64)*ramp(axis.z,-.25,1.7);
 cam.rotation.y+=strength*turn;
 cam.rotation.x+=strength*(pitch-Math.atan2(axis.y,Math.hypot(axis.x,axis.z))-cam.rotation.x);
 follow.position.copyFrom(local(-1.4,1.96,-3.26));follow.direction.copyFrom(point.subtract(follow.position).normalize());
 follow.intensity=47;follow.diffuse=c('#ffd1a9');
 keyLight.position.copyFrom(local(1.41,.42,-2.26));keyLight.diffuse=c('#4bbbbf');keyLight.intensity=14;
 rim.position.copyFrom(local(1.59,-1.68,-.99));rim.diffuse=c('#fe465b');rim.intensity=12
}
