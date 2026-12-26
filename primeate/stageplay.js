// Unit 417. Every moving part takes the same absolute clock as the score.
const props={};
function art(key,w,h,paint){
 return props[key]||(props[key]=painted(key,w,h,paint))
}
function live(m){m.dynamicPart=true;return m}
function inkLine(g,x,y,a,b,w,col){
 g.lineCap='round';g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()
}
function raster(g,w,h){
 g.fillStyle='#020d2260';for(let y=0;y<h;y+=4)g.fillRect(0,y,w,1.6)
}
function printOn(g,str,x,y,size,col,limit=490){
 g.textAlign='center';g.fillStyle=col;g.font='bold '+size+'px monospace';g.fillText(str,x,y,limit)
}
function motherFace(){
 return art('wellness ident',512,352,(g,w,h)=>{
  g.fillStyle='#001923';g.fillRect(0,0,w,h);
  for(let i=0;i<30;i++)inkLine(g,i*18,0,i*18,h,1,'#0e3741');
  for(let i=0;i<20;i++)inkLine(g,0,i*18,w,i*18,1,'#0e3741');
  for(let i=0;i<24;i++){
   let a=i*PI/12,r=i%2?137:121;
   inkLine(g,256+Math.cos(a)*92,148+Math.sin(a)*92,256+Math.cos(a)*r,148+Math.sin(a)*r,8,'#f6a15c')
  }
  disk(g,256,148,102,'#011721');disk(g,256,148,96,'#9affdc');disk(g,256,148,89,'#002933');
  for(let k of [-1,1]){disk(g,256+35*k,126,14,'#a2ffda');disk(g,256+35*k,130,6,'#00242d')}
  g.strokeStyle='#9affe5';g.lineWidth=11;g.beginPath();g.arc(256,147,56,.15*PI,.85*PI);g.stroke();
  printOn(g,'M O T H E R',256,331,41,'#bbffe4');raster(g,w,h)
 })
}
// Painted profile photos are shared across the match reel, archive and last CRT.
function portrait(g,x,y,scale,woman,pose=0,damaged=false){
 const hair=damaged?'#aec0c0':woman?'#592030':'#18162a',skin=damaged?'#ece5ce':'#ffcb91',cloth=damaged?'#c4d2ce':woman?'#217779':'#6da5cc';
 g.save();g.translate(x,y);g.scale(scale,scale);
 g.fillStyle=cloth;g.beginPath();g.roundRect(-83,54,166,140,54);g.fill();
 inkLine(g,0,32,0,67,38,skin);inkLine(g,-34,65,0,87,19,'#fff5cf');inkLine(g,34,65,0,87,19,'#fff5cf');
 if(woman){disk(g,44,-36,36,hair);for(const k of [-1,1])inkLine(g,k*42,64,k*42,141,17,'#134451')}
 else{ g.fillStyle='#162d46';g.fillRect(-61,98,44,18);printOn(g,'LEN',-39,113,15,'#fff4d5') }
 g.rotate(pose);disk(g,0,-18,66,hair);
 g.fillStyle=skin;g.beginPath();g.ellipse(0,0,56,64,0,0,TAU);g.fill();
 for(const k of [-1,1]){
  disk(g,k*53,8,9,skin);disk(g,k*23,3,7,hair);disk(g,k*21,1,2,'white');
  inkLine(g,k*14,-11,k*32,-15,4,hair);disk(g,k*33,22,9,'#ec9275')
 }
 inkLine(g,-4,9,-7,21,4,'#b05849');
 g.strokeStyle='#b5353b';g.lineWidth=6;g.beginPath();g.arc(0,17,22,.23*PI,.77*PI);g.stroke();
 for(let i=-2;i<3;i++)disk(g,i*19,-54-4*i,21,hair);
 if(damaged){
  for(let k of [-1,1]){
   disk(g,k*23,3,18,'#b78340');disk(g,k*23,3,15,'#10252e');disk(g,k*23-3,0,4,'#98edea');
   inkLine(g,k*40,8,k*31,22,2,'#453934');inkLine(g,k*31,22,k*43,34,2,'#453934')
  }
  inkLine(g,-51,8,-71,57,4,'#64431e');disk(g,-71,57,18,'#b28b4d');disk(g,-71,57,10,'#263238');
  g.save();g.translate(-37,24);g.rotate(.96);
  for(let j=-5;j<=5;j++){
   let a=j*.18;
   disk(g,33+42*Math.sin(a),42*Math.cos(a)-26,9,'#a52531');
   disk(g,33+42*Math.sin(a),42*Math.cos(a)-26,3,'#fff1ba')
  }
  g.restore()
 }
 if(woman){
  g.strokeStyle='#eb3835';g.lineWidth=16;g.beginPath();g.arc(0,-9,66,PI,TAU);g.stroke();
  for(let j=0;j<8;j++)disk(g,66*Math.cos(PI+j*.42),-9+66*Math.sin(PI+j*.42),3,'#ffd6a5');
  for(let k of [-1,1])inkLine(g,-18,-72,-19+k*20,-91,15,'#f43437')
 }
 g.restore()
}
function irisFilm(end){
 return art(end?'synthetic iris':'employee match',512,352,(g,w,h)=>{
  g.fillStyle=end?'#201d39':'#062330';g.fillRect(0,0,w,h);
  for(let i=1;i<=64;i++)disk(g,i*71%w,i*131%300,1.7,'#f2e6b2');
  disk(g,end?256:145,172,134,'#fed184');
  portrait(g,end?256:146,166,end?1.48:1.15,true,-.14);
  if(!end){
   printOn(g,'MATCH',385,100,34,'#97ffcd');printOn(g,'IRIS',385,181,59,'#fff1cd');
   printOn(g,'REPAIRS',385,223,28,'#97ffcd');printOn(g,'18 • 00',385,278,28,'#efb876')
  }
  raster(g,w,h)
 })
}
function ticket(p,x,y,z,scale=1,number='417'){
 const t=pivot('complimentary ticket',x,y,z,p);t.scaling.setAll(scale);
 box('stock',0,0,0,.46,.215,.01,porcelain,t);
 const face=art('ticket print '+number,460,215,(g,w,h)=>{
  g.fillStyle='#ffcf7d';g.fillRect(0,0,w,h);g.fillStyle='#ab2727';g.fillRect(361,0,99,h);
  g.lineWidth=6;g.strokeStyle='#45212a';g.strokeRect(12,12,336,191);
  printOn(g,'ADMIT ONE',180,112,54,'#45212a');printOn(g,'COMPLIMENTARY',180,165,30,'#ad2e26');
  g.translate(409,107);g.rotate(-PI/2);printOn(g,number,0,25,67,'#ffdd98')
 });
 flat(t,0,0,-.008,.453,.212,face);flat(t,0,0,.008,.453,.212,face).rotation.y=PI;return t
}
function droppedJacket(p){
 const coat=pivot('discarded coat',0,0,0,p),cloth=actorMat('charcoal wool','#292b31',.89);
 sphere('fold',0,0,0,.61,.62,.19,cloth,coat);
 for(let k of [-1,1]){rod('sleeve',vec(k*.19,.23,0),vec(.24*k,-.45,-.04),.137,cloth,coat);rod('lapel',vec(k*.1,.25,-.071),vec(0,-.02,-.089),.036,black,coat)}
 sphere('rose',.13,.12,-.101,.086,.083,.065,darkRed,coat);combineNode(coat);return coat
}
function housing(q,type,pc,f){
 const late=type==='last';
 const coat=droppedJacket(q);
 const chair=pivot('single place',-1.83,0,-.51,q);chair.rotation.y=-1;
 box('seat',0,.54,0,.71,.14,.74,velvet,chair);
 box('back',0,.99,.31,.76,.95,.14,wood,chair);
 for(const k of [-1,1])for(const t of [-1,1])cyl('leg',k*.27,.27,t*.27,.065,.54,wood,chair);
 combineNode(chair);
 const table=pivot('tray',0,0,0,q);
 box('chrome',0,0,0,.894,.039,.47,metal,table);
 cyl('plate',0,.041,0,.397,.029,porcelain,table);
 for(let i=-1;i<=1;i++)sphere('supper',i*.097,.075,.014,.135,.069,.153,i?gold:darkRed,table);
 cyl('tumbler',-.325,.123,0,.114,.22,porcelain,table);
 box('napkin',.313,.029,0,.128,.016,.32,porcelain,table);
 rod('utensil',vec(.31,.04,-.105),vec(.31,.04,.11),.024,metal,table);combineNode(table);
 const server=pivot('meal conveyor',0,0,0,q);
 for(let k=0;k<3;k++)box('slide',-2.74-k*.536,.69,-1.374,1.3,.118+k*.025,.17+k*.066,k===1?gold:metal,server);
 cyl('swivel',-3.64,.69,-1.374,.43,1.33,metal,server);combineNode(server);
 const arm=stringBetween(q,'telescoping waiter',.084,gold);
 const off=live(flat(pc,-.14,.73,-.65,1.55,1.044,black));
 const hello=live(flat(pc,-.14,.73,-.653,1.55,1.044,motherFace()));
 const pic=late?null:live(flat(pc,-.14,.73,-.654,1.55,1.044,irisFilm(false)));
 const printer=pivot('ticket printer',.86,0,-.3,pc);
 box('chute',0,.139,-.358,.58,.164,.24,joint,printer);
 box('brass slot',0,.15,-.493,.529,.04,.04,gold,printer);
 const pair=[ticket(printer,0,.15,-.53),ticket(printer,0,.15,-.54,1,'418')];
 if(late){
  lastTransmission(q,pc,f)
 }
 blocking.push(s=>{
  if(!q.isEnabled())return;
  const home=!late&&s<18;
  const sit=home?ramp(s,11.17,13.28):1,hang=home?ramp(s,10.7,12.19):1;
  f.root.position.set(-1.96+.26*sit,-.393*sit,-.65);
  f.root.rotation.y=PI-.99;f.torso.rotation.x=.14*beatArc(s,11.36,2.16)+.12*sit;
  for(const leg of f.legs){leg.thigh.rotation.x=-1.48*sit;leg.knee.rotation.x=1.37*sit}
  coat.position.set(-1.95-.44*hang,1.33-.241*hang,-.81+.36*hang);
  coat.rotation.y=.3-.76*hang;coat.rotation.z=hang*.27;
  if(!late){
   f.head.rotation.x=.47*sit*(1-ramp(s,18,19.4))+.27*ramp(s,22.4,23.6);
   f.head.rotation.y=.37-.33*ramp(s,18.1,19.44);
   f.arms.forEach((a,j)=>{a.shoulder.rotation.x=-.2-.36*sit-(!j?.9*beatArc(s,10.65,1.7):0);a.elbow.rotation.x=-.29-.74*sit})
  }
  const served=home?ramp(s,12.75,15.74):1;
  table.position.set(-3.77+2.46*served,.793,-1.39);
  arm(vec(-2.68,.666,-1.39),vec(table.position.x,.742,-1.39));
  off.setEnabled(home||late&&s<198.22||!late&&s<18.58);
  hello.setEnabled(!late&&!home&&s>=18.58&&s<22.27);
  if(pic)pic.setEnabled(!home&&s>=22.27);
  pair.forEach((card,j)=>{
   const issue=ramp(s,22.5+j*1.03,23.53+j*1.03);
   card.setEnabled(!late&&issue>0);
   card.position.set(-issue*(j?.31:.006),.15+.064*issue,-.53-.34*issue);
   card.scaling.set(1.27,1.27*issue,1.27);card.rotation.z=(j?.32:-.16)*issue;
  })
 })
}
// A detachable grin is the only part Len ever repairs.
function smilePiece(parent){
 const p=pivot('replacement smile',0,0,0,parent);
 for(let j=-5;j<=5;j++){
  const a=j*.18,x=.117*Math.sin(a),y=.119*(1-Math.cos(a)),z=.023*a*a;
  box('gum',x,y,z,.028,.045,.026,darkRed,p).rotation.z=a;
  box('tooth',x,y,z-.013,.019,.025,.013,porcelain,p).rotation.z=a
 }
 for(let k of [-1,1])sphere('pin',k*.105,.052,.013,.025,.025,.026,gold,p);
 combineNode(p);return p
}
function dais(q,x,r){
 for(const [y,h,f,m] of [[.056,.112,1,black],[.13,.068,.97,gold],[.26,.21,.89,velvet],[.38,.045,.96,gold],[.423,.05,.975,flame],[.47,.049,1,metal]]){
  let a=cyl('exhibit',x,y,0,r*f,h,m,q);a.scaling.z=Math.min(1,1.36/r)
 }
}
function evolution(q){
 for(let j=0;j<4;j++){
  const x=-3.13+1.04*j,skinTone=[wood,gold,porcelain,metal][j],cloth=[joint,wood,black,metal][j];
  const slump=1-j/3,hips=.99-.32*slump;
  dais(q,x,.99);
  let e=pivot('exhibit '+j,x,.5,0,q);e.rotation.y=j===3?0:-1.23;
  if(j===3) e.scaling.setAll(.86);
  let torso=pivot('chest',0,hips,0,e);torso.rotation.x=-1.04*slump;
  for(let k of [-1,1]){
   const n=vec(k*.12,hips*.54,-.14*slump+k*.115);
   rod('thigh',vec(.12*k,hips,0),n,.175,cloth,e);rod('shin',n,vec(k*.12,.1,k*.17),.136,j===3?gold:cloth,e);
   sphere('shoe',k*.12,.076,k*.17-.067,.176,.15,.32,black,e);
   // Mount the shoulder on the hunched chest, hang the links under gravity.
   const tilt=1.04*slump;
   const shoulder=vec(k*.246,hips+.47*Math.cos(tilt),-.47*Math.sin(tilt));
   const elbow=shoulder.add(vec(.063*k,-.32,.094*k+.04).normalize().scale(.329));
   const wrist=elbow.add(vec(-.032*k,-.267,-.108-.078*slump).normalize().scale(.284));
   const hinge=j===3?gold:skinTone;
   for(const [v,d] of [[shoulder,.178],[elbow,.139],[wrist,.099]]){
    sphere('joint',v.x,v.y,v.z,d,d,d,hinge,e);
    if(j>0)cyl('rivet',v.x+k*d*.48,v.y,v.z,d*.4,.024,j===3?joint:gold,e).rotation.z=PI/2
   }
   rod('upper arm',shoulder,elbow,.142,cloth,e);
   rod('forearm',elbow,wrist,.111,skinTone,e);
   rod('cuff',V.Lerp(elbow,wrist,.71),V.Lerp(elbow,wrist,.89),.126,j>1?gold:cloth,e);
   sphere('hand',wrist.x,wrist.y-.052,wrist.z-.016,.089,.126,.125,skinTone,e);
   for(let n=-1;n<=1;n++)castBall('finger',wrist.x-k*.009,wrist.y-.108,wrist.z-.019+n*.034,.05,.079,.032,skinTone,e);
   castBall('thumb',wrist.x-k*.046,wrist.y-.047,wrist.z-.063,.046,.072,.048,skinTone,e)
  }
  cyl('body',0,.247,0,.56,.61,cloth,torso,.405);
  cyl('neck',0,.6,0,.159,.31,skinTone,torso);
  if(j<3){
   sphere('head',0,.81,0,.397,.491,.437,skinTone,torso);
   sphere('muzzle',0,.75,-.177,.23+.093*slump,.144+.041*slump,.152+.113*slump,skinTone,torso);
   sphere('hair',0,.954,.021,.428,.269,.454,cloth,torso);
   if(j===2){cyl('hat',0,1.093,0,.42,.26,black,torso);cyl('brim',0,1,0,.61,.037,black,torso)}
   for(const k of [-1,1])sphere('eye',k*.099,.838,-.188,.036,.035,.036,black,torso)
  }else{
   sphere('head',0,.838,0,.49,.56,.447,porcelain,torso);
   for(let k of [-1,1]){
    sphere('eye',k*.098,.887,-.211,.114,.141,.047,black,torso);
    sphere('glint',k*.095,.897,-.238,.035,.046,.021,ice,torso);
    cyl('ear',k*.245,.845,0,.195,.07,gold,torso).rotation.z=PI/2
   }
   sphere('mouth socket',0,.755,-.209,.247,.061,.051,black,torso);
   for(let k=0;k<5;k++)box('vent',0,.135+k*.064,-.273,.29,.02,.032,joint,torso)
  }
  combineNode(torso);combineNode(e)
 }
 dais(q,2.02,2.43);
 for(const x of [-.01,2.02]){
  ring(q,x,1.64,.52,x>1?1.42:1.06,.043,gold);
  for(let i=0;i<16;i++){let a=i*PI/8,r=x>1?1.42:1.06;bulb('pilot',x+r*Math.sin(a),1.64+r*Math.cos(a),.49,.075,0,0,flame,q)}
 }
}
function restoration(q,len){
 const plate=smilePiece(q),end=vec(-.01,1.973,-.244);
 plate.scaling.setAll(1.21);
 len.root.position.set(.75,0,-.54);len.root.rotation.y=PI+1.18;
 const hand=len.arms[1];
 blocking.push(s=>{
  if(!q.isEnabled())return;
  const lift=ramp(s,2.4,5.48),letGo=ramp(s,5.76,7.39);
  len.torso.rotation.x=.11-.21*lift+.19*letGo;
  len.head.rotation.x=.44-.64*lift+.11*letGo;
  len.head.rotation.y=-.22;
  hand.shoulder.rotationQuaternion=null;hand.elbow.rotationQuaternion=null;
  hand.shoulder.rotation.x=-.86-.54*lift+.98*letGo;
  hand.elbow.rotation.x=-.51;
  const aim=V.TransformCoordinates(end.add(vec(.1,-.036,-.109)),q.getWorldMatrix().multiply(len.torso.computeWorldMatrix(true).clone().invert()));
  twoBone(hand,aim,lift*(1-letGo));
  const held=perchAt(q,hand);held.y-=.074;
  plate.setEnabled(s>2.14);
  plate.position.copyFrom(V.Lerp(held,end,ramp(s,4.27,5.47)));
  plate.rotation.z=-.29*(1-lift);plate.scaling.setAll(1.21*ramp(s,2.14,2.41))
 })
}
function closingExhibit(q,len,iris){
 // The last wall opens onto rack after rack of the same pair.
 const stillBroken=looseFittings(iris,true);
 blocking.push(s=>{if(q.isEnabled())stillBroken(s)});
 const grin=smilePiece(len.head);grin.position.set(0,.242,.179);grin.rotation.y=PI;
 const clock=pivot('reset mechanism',2.02,.48,-.42,q);
 for(let k of [-1,1]){
  cyl('shaft',k*.78,.55,.527,.056,1.1,gold,clock);
  cyl('return spring',k*.78,.31,.527,.111,.38,metal,clock)
 }
 const a=len.arms[0],b=iris.arms[1];
 for(const [actor,k] of [[len,-1],[iris,1]]){
  actor.root.position.set(2.02+k*.532,.5,-.042);
  actor.root.rotation.y=PI+k*.152;
  actor.torso.rotation.x=0
 }
 const stock=pivot('wholesale happiness',0,0,0,q);
 box('warehouse floor',0,-.198,8,42,.31,36,tile,stock);
 const sample=pivot('serial production',0,0,0,stock);
 // One set of meshes, instanced across the warehouse.
 dais(sample,0,2.43);
 ring(sample,0,1.64,.52,1.42,.042,gold);
 for(let k of [-1,1]){
  const x=.532*k,m=k===1?porcelain:actorMat('shirt cloth','#6da5cc');
  for(let sign of [-1,1]){
   cyl('trouser',x+.119*sign,1.01,0,.196,1,k===1?m:black,sample);
   rod('sleeve',vec(x+.205*sign,2.03,0),vec(x+.369*sign,1.465,-.053),.133,m,sample);
   castBall('hand',x+.404*sign,1.38,-.09,.12,.18,.119,porcelain,sample)
  }
  cyl('torso',x,1.798,0,.555,.699,m,sample,.415);
  cyl('neck',x,2.173,0,.116,.23,gold,sample);
  castBall('face',x,2.404,0,.34,.43,.359,porcelain,sample);
  castBall('lacquer',x,2.551,.021,.381,.205,.394,k===1?darkRed:black,sample);
  if(k===1) castBall('bow',x,2.665,0,.31,.154,.135,ruby,sample);
  else castBall('seal',x,1.877,-.262,.196,.196,.07,flame,sample);
  for(let side of [-1,1])castBall('eye',x+.071*side,2.445,-.168,.055,.07,.025,black,sample);
  for(let j=-2;j<=2;j++){
   const y=2.318+j*j*.009;
   box('mass produced grin',x+j*.04,y,-.176,.048,.045,.03,darkRed,sample).rotation.z=j*.4;
   box('inlaid tooth',x+j*.04,y,-.195,.034,.027,.011,porcelain,sample).rotation.z=j*.4
  }
 }
 combineNode(sample);
 const places=[];
 for(let j=0;j<5;j++)for(let row=0;row<6;row++)for(let col=-5;col<=5;col++){
  if(!row&&Math.abs(col)<2)continue;
  places.push(B.Matrix.Translation(2.02+col*3.42,j*3.62+row*.13,row*3.28+.92))
 }
 for(const m of sample.getChildMeshes()){
  const keep=m.parent;m.parent=null;m.bakeCurrentTransformIntoVertices();m.parent=keep;
  const buffer=new Float32Array(places.length*16);
  places.forEach((mat,i)=>mat.copyToArray(buffer,i*16));
  m.thinInstanceSetBuffer('matrix',buffer,16,true)
 }
 for(let row=0;row<6;row++)for(let j=0;j<5;j++){
  let y=j*3.62+row*.13,z=row*3.28+1.02;
  if(!row)continue;
  box('shelf',0,y-.105,z,40,.183,2.18,metal,stock);
  box('lighting strip',0,y-.09,z-1.12,40,.041,.042,flame,stock)
 }
 for(let i=-5;i<=5;i++)box('support',.31+3.42*i,9,4.4,.117,18,.3,metal,stock);
 combineNode(stock);
 const drapes=[];
 for(let k of [-1,1]){
  const d=pivot('red curtains',0,0,1.799,q);drapes.push([d,k]);
  box('velvet',0,3.71,.21,8,8,.12,velvet,d);
  for(let j=0;j<25;j++)cyl('pleat',-3.84+.32*j,3.72,0,.342,8,velvet,d);
  cyl('braid',-3.96*k,3.74,-.101,.068,8,gold,d);
  combineNode(d)
 }
 blocking.push(s=>{
  if(!q.isEnabled())return;
  let u=(s-210.7+24)%2.4,repeat=s>210.7,reset=repeat?1-ramp(u,1.74,2.25):0;
  const flick=repeat?beckon(u):0,smile=repeat?ramp(u,.82,1.24)*reset:1;
  const lift=repeat?ramp(u,0,.2)*(1-ramp(u,1.04,1.72)):0;
  for(const [actor,k] of [[len,-1],[iris,1]]){
   actor.torso.rotation.x=.02;actor.head.rotation.y=k*.155;actor.head.rotation.z=0;
   actor.head.rotation.x=.05+(actor===len?-.143*smile:.114*flick);
   actor.jaw.rotation.x=0;
   for(let ar of actor.arms){ar.shoulder.rotation.z=ar.s*.054;ar.shoulder.rotation.x=-.06;ar.elbow.rotation.x=-.112}
  }
  a.shoulder.rotation.z=-.197;b.shoulder.rotation.z=.231;
  const ar=iris.arms[0];
  ar.shoulder.rotation.x=-.13-1.23*lift;
  ar.shoulder.rotation.z=-.49;
  ar.elbow.rotation.x=-.14-1.09*lift-.86*flick;ar.hand.rotation.x=-.72*flick;
  grin.scaling.set(.68+.23*smile,.33+.58*smile,.9);
  const pull=ramp(s,213.0,216.1);
  for(const [d,k] of drapes)d.position.x=k*(4+13*pull);
  stock.setEnabled(pull>0)
 })
}
function firstDate(q,type,len,iris){
 if(type==='bird'){
  const hers=ticket(iris.torso,.081,.409,.204,.61,'418');hers.rotation.z=-.28;
  const his=ticket(len.torso,-.129,.371,.162,.65);his.rotation.z=.21
 }

}
function liftScene(q,iris,len){
 const envelope=pivot('promotion',.04,.31,.226,iris.torso);
 box('envelope',0,0,0,.488,.265,.014,gold,envelope);
 for(const k of [-1,1])rod('fold',vec(k*.239,.13,.014),vec(0,-.046,.014),.014,wood,envelope);
 sphere('seal',0,-.04,.03,.092,.09,.018,darkRed,envelope);
 const bird=enamelBird(q);bird.scaling.setAll(.79);
 len.root.position.set(-1.087,0,-1.38);len.root.rotation.y=PI-1.35;
 iris.root.rotation.y=PI+.53;
 const staff=[];
 for(const k of [-1,1]){
  const body=witness(q,k*1.014,.01,.15,1.13,porcelain,{start:41,j:1,k});
  const grin=smilePiece(body);grin.position.set(0,1.416,-.257);staff.push(body)
 }
 blocking.push(s=>{
  if(!q.isEnabled())return;
  let drop=ramp(s,49.33,50.12),give=ramp(s,47.33,48.57),flee=ramp(s,50.81,52.86);
  for(const a of [iris.root,...staff]){a.position.y=-3.5*drop;a.setEnabled(s<49.98)}
  for(const figure of staff){
   const head=figure.getChildTransformNodes(true).find(n=>n.name==='swivel');
   if(head)head.rotation.set(0,0,0)
  }
  let ar=openPalm(iris,1-give,0),other=openPalm(len,ramp(s,46.54,47.43)*(1-ramp(s,49.21,50.43)),0);
  const pos=V.Lerp(perchAt(q,ar),perchAt(q,other),give);
  pos.y+=.37*Math.sin(give*PI);
  const flap=ramp(s,49.04,49.64);
  bird.position.copyFrom(V.Lerp(pos,vec(-.14+.21*Math.sin(s*13),1.72+.14*Math.sin(s*9),-1.44),flap));
  bird.position.x+=4.01*flee;bird.position.y-=1.15*flee;bird.position.z-=2*flee;
  bird.rotation.y=PI*(1-give)-1.24*flap*(1-flee);
  bird.flap(s,.05+.75*Math.sin(give*PI)+flap);len.head.rotation.x=.13+.54*drop
 })
}
function roomForTwo(q,pc,n){
 const variant=art('trial '+n,512,352,(g,w,h)=>{
  g.fillStyle=['#113654','#2c4354','#4e2c47','#501b31','#213643','#29264e'][n];g.fillRect(0,0,w,h);
  disk(g,258,168,133,n%2?'#e4a677':'#e6d7aa');
  const absent=n===3;
  if(!absent)portrait(g,127,161,1.07,false,n===2?.14:-.12);
  portrait(g,absent?252:379,n===0?141:163,1.04,true,[.39,-.48,-.44,.14,-.27,.08][n]);
  if(n===1)inkLine(g,326,248,266,114,26,'#efb486');
  if(n===0)disk(g,369,166,11,'#531f29');
  g.fillStyle='#04191c';g.fillRect(0,298,w,54);
  printOn(g,'417   /   TAKE 0'+(n+1),252,338,34,'#aeffe0');raster(g,w,h)
 });
 flat(pc,-.14,.73,-.652,1.55,1.045,variant)
}
function securityMonitor(p){
 const monitor=terminal(p,0,0,-1.22);monitor.scaling.setAll(.72);
 flat(monitor,-.14,.73,-.65,1.55,1.04,art('car surveillance',512,352,(g,w,h)=>{
  g.fillStyle='#152334';g.fillRect(0,0,w,h);
  for(let i=0;i<16;i++)inkLine(g,i*32,0,i*32,h,7,'#293447');
  g.fillStyle='#86303e';g.fillRect(123,51,257,297);
  portrait(g,258,145,1.19,true,-.67,true);
  for(const k of [-1,1])inkLine(g,256+k*105,168,256-k*99,298,22,'#20212c');
  g.fillStyle='#061628';g.fillRect(0,289,w,63);
  disk(g,38,38,13,'#ff5243');printOn(g,'CAR 418  /  LIVE',256,333,38,'#bbf9ef');raster(g,w,h)
 }));
 actions.push(s=>{
  monitor.position.y=-3.8+2.76*ramp(s,149.54,150.48)-3.94*ramp(s,DROP,DROP+.31)
 })
}
