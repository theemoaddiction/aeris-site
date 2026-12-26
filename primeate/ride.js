'use strict';
const $=id=>document.getElementById(id), B=BABYLON, V=B.Vector3, C=B.Color3;
const canvas=$('view');
let engine, scene, cam, ambient, keyLight, mode='ride', playing=false, started=false, run=0, t=0, duration=220.5, reduced=false, muted=false, finished=false, musicUrl, raf, last=performance.now(), yaw=0,pitch=0, drag=false, priorX=0,priorY=0, prevChapter=-1, soundContext, hum, humGain, activeEngine='WebGL';
const music=new Audio();
let loadedTrack=false,worldReady=false,loadNumber=0,scrubbing=false;
function enableBoard(){
 $('preview').disabled=$('board').disabled=!(worldReady&&loadedTrack);
}
async function prepareTrack(file){
 const request=++loadNumber;loadedTrack=false;enableBoard();
 $('loaded').textContent='Loading audio…';
 try{
  let data=file;
  if(!file){
   const response=await fetch('Primeate.mp3');
   if(!response.ok)throw Error('audio');
   data=await response.blob();
  }
  if(request!==loadNumber)return;
  if(musicUrl)URL.revokeObjectURL(musicUrl);
  musicUrl=URL.createObjectURL(data);
  music.preload='auto';
  music.oncanplay=()=>{
   if(request!==loadNumber||loadedTrack||!Number.isFinite(music.duration))return;
   loadedTrack=true;duration=music.duration;
   $('loaded').textContent=(file?file.name:'Primeate')+' · '+fmt(duration)+' · Ready';
   enableBoard()
  };
  music.onerror=()=>{$('loaded').textContent='Audio failed. Choose a recording or reload.'};
  music.src=musicUrl;music.load()
 }catch(err){if(request===loadNumber)$('loaded').textContent='Audio failed. Choose a recording or reload.'}
}
music.onended=()=>{if(playing&&!scrubbing)stopEnd()};
function band(k,time){let a=score[k],x=Math.min(a.length-2,Math.max(0,time*20)),i=Math.floor(x);return (a[i]+(a[i+1]-a[i])*(x-i))*.01}
const ramp=(x,a,b)=>smooth(Math.min(1,Math.max(0,(x-a)/(b-a))));
let specimenSign;let staticZones=[];let contactMat;let floorMat, metal, gold, joint, skin, black, velvet, wood, wall, tile, glass, porcelain, darkRed, pale, lightMaterial, service, car, shadowGen;
const rng=(()=>{let seed=37;return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}})();
const c=h=>C.FromHexString(h), vec=(x,y,z)=>new V(x,y,z);
function mat(n,h,metallic=0,rough=.8,em=null){let m=new B.PBRMaterial(n,scene);m.albedoColor=c(h);m.metallic=metallic;m.roughness=rough;m.maxSimultaneousLights=5;if(em){m.emissiveColor=c(em);m.emissiveIntensity=1.2;}return m;}
function surface(n,h,style){let m=mat(n,h,.05,.8),tex=new B.DynamicTexture(n+' texture',{width:512,height:512},scene,false);let ctx=tex.getContext();ctx.fillStyle=h;ctx.fillRect(0,0,512,512);for(let i=0;i<7500;i++){let x=rng()*512,y=rng()*512;ctx.fillStyle=rng()>.5?'rgba(255,244,211,.028)':'rgba(0,0,0,.07)';ctx.fillRect(x,y,1+rng()*5,1+rng()*3)}if(style==='tile'){for(let y=0;y<512;y+=128){for(let x=0;x<512;x+=128){ctx.fillStyle=((x+y)/128)%2===0?'#463b37':'#201c1b';ctx.fillRect(x+2,y+2,124,124)}ctx.strokeStyle='#0f0d0d';ctx.strokeRect(0,y,512,128)}}if(style==='wood'){for(let x=0;x<512;x+=32){ctx.strokeStyle='#2b170d88';ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+3,512);ctx.stroke()}}if(style==='wall'){for(let x=0;x<512;x+=128){ctx.fillStyle='#05040370';ctx.fillRect(x,0,4,512)}for(let y=0;y<512;y+=256){ctx.fillStyle='#0006';ctx.fillRect(0,y,512,3)}}tex.update();m.albedoTexture=tex;m.albedoColor=C.White();return m}
function box(n,x,y,z,w,h,d,m,parent){let a=B.MeshBuilder.CreateBox(n,{width:w,height:h,depth:d},scene);a.position.set(x,y,z);a.material=m;if(parent)a.parent=parent;return a}
function sphere(n,x,y,z,sx,sy,sz,m,parent){let a=B.MeshBuilder.CreateSphere(n,{diameter:1,segments:n==="moon"?56:12},scene);a.scaling.set(sx,sy,sz);a.position.set(x,y,z);a.material=m;if(parent)a.parent=parent;return a}
function cyl(n,x,y,z,d,h,m,parent,d2=d){let a=B.MeshBuilder.CreateCylinder(n,{diameterTop:d2,diameterBottom:d,height:h,tessellation:12},scene);a.position.set(x,y,z);a.material=m;if(parent)a.parent=parent;return a}
function pivot(n,x,y,z,p){let q=new B.TransformNode(n,scene);q.position.set(x,y,z);if(p)q.parent=p;return q}
function rod(n,a,b,d,m,p){let dV=b.subtract(a),o=cyl(n,0,0,0,d,dV.length(),m,p);o.position.copyFrom(a.add(b).scale(.5));let axis=V.Cross(V.Up(),dV.normalize());let dot=V.Dot(V.Up(),dV.normalize());if(axis.length()>0.0001)o.rotationQuaternion=B.Quaternion.RotationAxis(axis.normalize(),Math.acos(Math.max(-1,Math.min(1,dot))));else if(dot<0)o.rotation.x=Math.PI;return o}
function sign(txt,x,y,z,w,h,rot=0,subtitle='',tint='#d8bc83'){let a=B.MeshBuilder.CreatePlane(txt,{width:w,height:h,sideOrientation:B.Mesh.DOUBLESIDE},scene);a.position.set(x,y,z);a.rotation.y=Math.abs(Math.abs(rot)-Math.PI/2)<.01?-rot:rot;let tex=new B.DynamicTexture('sign'+txt,{width:1024,height:256},scene,false),ctx=tex.getContext();ctx.fillStyle='#211713';ctx.fillRect(0,0,1024,256);ctx.strokeStyle=tint;ctx.lineWidth=5;ctx.strokeRect(12,12,1000,232);ctx.textAlign='center';ctx.fillStyle=tint;ctx.font='bold '+(txt.length>21?48:65)+'px Georgia';ctx.fillText(txt,512,subtitle?117:150);if(subtitle){ctx.font='24px monospace';ctx.fillText(subtitle,512,183)}tex.update();let m=new B.StandardMaterial(txt,scene);m.diffuseTexture=tex;m.emissiveTexture=tex;m.emissiveColor=new C(.48,.39,.28);m.specularColor=C.Black();m.backFaceCulling=false;a.material=m;return a}
const artBuffers=new Map();
function rebuildArt(){
 for(let tex of scene.textures)if(tex instanceof B.DynamicTexture)tex.update();
 for(let [tex,pixels] of artBuffers)tex.update(pixels)
}
async function stageProgress(n){
 $('board').textContent='PREPARING PAVILION   '+n+'%';
 await new Promise(resolve=>setTimeout(resolve,20));
}
let printRide;
async function buildWorld(){
engine.onContextRestoredObservable.add(()=>setTimeout(rebuildArt,100));
scene=new B.Scene(engine);scene.clearColor=new B.Color4(.015,.010,.011,1);scene.ambientColor=new C(.19,.13,.09);scene.fogMode=B.Scene.FOGMODE_EXP2;scene.fogDensity=.023;scene.fogColor=c('#17100f');
scene.imageProcessingConfiguration.toneMappingEnabled=true;scene.imageProcessingConfiguration.exposure=1.15;scene.imageProcessingConfiguration.contrast=1.65;
cam=new B.UniversalCamera('passenger view',vec(0,1.65,2),scene);cam.minZ=.12;cam.maxZ=180;cam.fov=1.02;cam.inputs.clear();
ambient=new B.HemisphericLight('dusty bounce',vec(0,1,0),scene);ambient.diffuse=c('#e8bb9b');ambient.groundColor=c('#6a3444');ambient.intensity=.28;
keyLight=new B.PointLight('vehicle bounce',vec(0,2,0),scene);keyLight.diffuse=c('#eac5a1');keyLight.intensity=.68;keyLight.range=9;
wood=surface('walnut','#623b29','wood');wall=surface('wall plaster','#51413b','wall');tile=surface('dirty checked floor','#262222','tile');metal=mat('aged steel','#7f7970',.62,.43);gold=mat('dulled brass','#bd9865',.55,.48);joint=mat('black rubber bearings','#302b2b',.22,.55);skin=mat('stained wax','#c5a38a',.1,.43);black=mat('black lacquer','#1c191b',.08,.62);velvet=surface('theatre crimson','#681d2d','wall');darkRed=mat('oxblood enamel','#822e36',.12,.46);porcelain=mat('ivory glass','#e9d6b5',.05,.30);lightMaterial=mat('amber practical','#c19360',0,.6,'#e59d46');pale=mat('cold fluorescent','#b9d7cc',0,.7,'#9cd8c9');glass=mat('dirty glass','#bdb5a4',.15,.13);glass.alpha=.24;glass.transparencyMode=B.PBRMaterial.PBRMATERIAL_ALPHABLEND;
scene.fogDensity=.058;scene.fogColor=c('#130f19');scene.imageProcessingConfiguration.contrast=1.25;
ambient.intensity=.86;keyLight.intensity=22;keyLight.range=15;
ruby=mat('signal','#cb2231',.2,.4,'#ff2436');
ice=mat('phosphor','#29afb0',.1,.4,'#33e6dc');
await stageProgress(4);
try{await irisModel.load()}catch(error){console.warn('Using original Iris model',error)}
lightingRig();playbackSurface();await stageProgress(9);buildings();concourse();await stageProgress(17);await buildTrack();await buildSets();await stageProgress(95);midwayLights();runaway();guideFlight();serviceDrop();wake();trials();shiftChange();buildTitles();printRide=riderPrinter();finishPhotography();
buildPlatform();await stageProgress(99);$('board').textContent='BOARD THE ATTRACTION';

}
const DROP=152.62,PI=Math.PI,TAU=PI*2;
let ruby,ice;
const beats=[
[0,'Ascent of man',1,'evolution'],
[10,'Unit 417',-1,'home'],
[18,'Employee wellness',-1,'pc'],
[27,'Clockwork shop',-1,'bird'],
[36,'After closing',1,'date'],
[46,'Advancement',-1,'lift'],
[53,'Restricted access'],
[62,'Church of reason',1,'church'],
[73,'Founder Vale',-1,'bell'],
[82,'Sensory trials'],
[95,'Employee of the month',1,'return'],
[106,'Manual override',-1,'hands'],
[117,'Trial 417',1,'copies'],
[129,'Director Vale',-1,'vale'],
[140,'Promotion',1,'control'],
[150,'Stand by'],
[DROP,'The uprising'],
[165,'Car 418',-1,'original'],
[176,'Disconnect'],
[193,'The last conversation',1,'last'],
[205,'The final pedestal',-1,'final'],
[213,'Repeat visitors',0]
];
const segments=[...beats.map(b=>b[0]/220.5),1];
function section(p){return beats.findLastIndex(b=>b[0]<=p*220.5+1e-6)}
function smooth(x){return x*x*(3-2*x)}
// Distance travelled, including two holds. Curves and elevation are shared by rail and vehicle.
const keysZ=[[0,0],[53,74],[62,116],[82,144],[95,201],[150,278],[DROP,278],[165,353],[176,369],[190,450],[193,450],[205,467],[213,478],[220.5,491]];
// Keep the wheels rolling. Brake at the centre of each tableau and
// recover the same distance on the approach to the next one.
function dist(s){
 if(s<150||s>=193&&s<205){
  const i=section(s/220.5),room=beats[i][3];
  if(room){
   const a=room==='pc'?10:beats[i][0],b=room==='home'?27:beats[i+1][0];
   const u=(s-a)/(b-a);
   s+=(b-a)*.87*Math.sin(TAU*u)/TAU
  }
 }

 let i=Math.max(1,keysZ.findIndex(k=>k[0]>=Math.min(s,220.5))),[a,b]=keysZ[i-1],[e,f]=keysZ[i];
 let u=Math.min(1,(s-a)/(e-a));if(a===53||a===82||a===176)u=.24*u+.76*smooth(u);
 if(a===DROP)u=1-(1-u)**1.6;
 return b+(f-b)*u
}
function bend(z,a,b,amp){return z<a||z>b?0:amp*Math.sin(PI*(z-a)/(b-a))**2}
function path(z){return vec(bend(z,144,173,6)-bend(z,173,201,5)+bend(z,278,315,8)-bend(z,315,353,8)+bend(z,369,450,14),
 -32*ramp(z,74,110)-18*ramp(z,278,306)+bend(z,312,352,9)+24*ramp(z,370,444),z)}
function roll(z){return -.44*bend(z,145,172,1)+.52*bend(z,173,201,1)-.81*bend(z,279,315,1)+.92*bend(z,315,353,1)+TAU*ramp(z,411,446)}
function frameAt(z){
 let d=path(z+.1).subtract(path(z-.1)).normalize(),r=V.Cross(V.Up(),d).normalize(),u=V.Cross(d,r),a=roll(z);
 return {d,right:r.scale(Math.cos(a)).add(u.scale(Math.sin(a))),up:u.scale(Math.cos(a)).subtract(r.scale(Math.sin(a)))}
}
const zones=[],actions=[];
function zone(z){let q=pivot('pavilion',0,0,0);zones.push([q,z]);return q}
function ring(p,x,y,z,r,w,m){
 let a=B.MeshBuilder.CreateTorus('orbit',{diameter:r*2,thickness:w,tessellation:w===.023?128:40},scene);a.rotation.x=PI/2;a.position.set(x,y,z);a.material=m;a.parent=p;return a
}
function eye(p,x,y,z,r){
 let h=pivot('observer',x,y,z,p);h.scaling.setAll(r);
 sphere('sclera',0,0,0,2,1.42,1.1,porcelain,h);
 let g=pivot('gaze',0,0,-.48,h);
 flat(g,0,0,-.125,.96,.96,optic);
 for(let k=0;k<16;k++){let a=k*PI/8;rod('nerve',vec(Math.cos(a)*.7,Math.sin(a)*.55,.1),vec(Math.cos(a)*1.4,Math.sin(a)*1.15,.6),.055,k%2?gold:ruby,h)}
 combineNode(h);actions.push(s=>{g.position.x=.22*Math.sin(s*1.55+x);h.scaling.y=r*(1-.92*Math.pow(Math.max(0,Math.cos(s*1.7+z)),90))});return h
}
async function buildTrack(){
 for(let j=0;j<530;j+=10){
 if(j%60===0)await stageProgress(18+j/30);let q=zone(j+5),fast=(j>=70&&j<110)||(j>=140&&j<200)||(j>=280&&j<350)||(j>=370&&j<450),m=j<70?lightMaterial:j<278?ice:ruby;
 for(let z=j;z<j+10;z++){
 let {up,right,d}=frameAt(z),v=path(z),next=frameAt(z+1);
 let a=v.subtract(up.scale(1.55)),b=path(z+1).subtract(next.up.scale(1.55));
 trestle(q,z,a,b,right,up,next,fast);
 rod('sleeper',a.subtract(right),a.add(right),.1,gold,q);
 for(let k of [-1,1])rod('runner',a.add(right.scale(k*.72)),b.add(next.right.scale(k*.72)),.105,m,q);
 if((z<70||z>=74)&&!hall(z)&&z%(fast?2:5)===0){
 let hoop=pivot('truss',v.x,v.y,v.z,q);hoop.rotationQuaternion=B.Quaternion.FromLookDirectionLH(d,up);
 ring(hoop,0,0,0,fast?5.5:10,.32,metal);ring(hoop,0,0,.18,fast?5.5:9.9,.065,m);
 if(fast)for(let k=0;k<16;k++){let a=k*PI/8;box('relay',5*Math.cos(a),5*Math.sin(a),0,.53,.68,1.92,k%4?metal:m,hoop).rotation.z=a}
 if(fast&&z>=90&&z%6===0)for(let k of [-1,1])flat(hoop,4.68*k,0,-1.03,3.3,3.3,z<278?aura.cyan:aura.red);
 for(let mesh of hoop.getChildMeshes())mesh.setParent(q);hoop.dispose()
 }
 }
 if(!fast&&!hall(j+5)&&j!==270&&j!==360){
 let y=path(j+5).y;
 box('floor',0,y-1.81,j+5,19,.28,10,tile,q);
 for(let k of [-1,1]){
 box('drape',k*9,y+2,j+5,.16,14,10,black,q);
 for(let l=0;l<8;l++)cyl('fly tower',k*8.7,y+2,j+l*1.25,.41,14,l%3?wood:metal,q)
 box('guide',k*1.25,y-1.65,j+5,.045,.04,10,m,q)
 }
 }
 combineNode(q)
 }
 for(let z of [98,107,147,186,198,285,350,429]){
 let v=path(z),q=zone(z);q.position.copyFrom(v);q.rotationQuaternion=B.Quaternion.FromLookDirectionLH(frameAt(z).d.negate(),frameAt(z).up);
 eye(q,0,3.03,0,2.05);if(z>140)for(let k of [-1,1])eye(q,k*3.45,0,0,1.35)
 }
}
const figures=[],keys=new Set(),targets=[];
function bird(p,x,y,z){
 let b=pivot('mechanical swallow',x,y,z,p);
 sphere('body',0,0,0,.47,.26,.26,gold,b);sphere('head',.18,.1,0,.22,.22,.22,lightMaterial,b);
 for(let k of [-1,1]){let wing=pivot('wing',0,0,0,b);sphere('wing',0,0,.24*k,.28,.05,.56,porcelain,wing);actions.push(s=>wing.rotation.x=k*.8*Math.cos(11*s))}
 actions.push(s=>{let f=((s+2)%4)/4;b.position.y=y+.9*Math.sin(f*PI)**4;b.position.x=x+1.3*Math.sin(f*PI)**4});return b
}
// The visitors and their wardens share the same numbered porcelain shell.
function witness(parent,x,y,z,h,robe,order,warden=false,arrival=0){
 let body=pivot('chorister',x,y,z,parent);body.scaling.setAll(h);
 let head=pivot('swivel',0,1.53,0,body);
 cyl('satin robe',0,.57,0,.71,1.15,robe,body,.42);
 sphere('shoulders',0,1.05,0,.78,.36,.43,robe,body);
 cyl('collar',0,1.21,0,.36,.18,gold,body,.31);
 cyl('bearing',0,1.31,0,.22,.18,metal,body);
 for(let k of [-1,1]){
  rod('stole',vec(k*.2,1.16,-.18),vec(k*.07,.73,-.31),.045,gold,body);
  rod('sleeve',vec(k*.31,1.09,0),vec(k*.38,.64,-.1),.18,robe,body);
  rod('cuff',vec(k*.38,.64,-.1),vec(k*.1,.86,-.35),.128,gold,body);
  sphere('clasp',k*.054,.91,-.37,.1,.26,.095,porcelain,body);
 }
 sphere('medallion',0,.66,-.324,.14,.14,.05,warden?ruby:ice,body);
 sphere('cranium',0,.04,.044,.445,.54,.42,metal,head);
 sphere('mask',0,.02,-.06,.39,.48,.34,porcelain,head);
 sphere('chin',0,-.112,-.084,.289,.25,.253,porcelain,head);
 sphere('nose',0,.009,-.228,.06,.124,.075,porcelain,head);
 box('mouth',0,-.094,-.221,.117,.016,.018,black,head);
 for(let k of [-1,1]){
  sphere('socket',k*.083,.065,-.21,.145,.074,.046,black,head);
  sphere('lamp',k*.083,.065,-.237,.048,.048,.021,warden?ruby:ice,head);
  sphere('receiver',k*.212,.014,.01,.082,.216,.19,gold,head);
  rod('brow',vec(k*.025,.12,-.21),vec(k*.142,.134,-.147),.018,black,head);
  rod('jaw joint',vec(k*.177,-.029,-.052),vec(k*.105,-.185,-.148),.024,gold,head)
 }
 ring(head,0,.047,.175,.326,.024,gold);
 combineNode(body);combineNode(head);
 actions.push(s=>{
  if(!parent.isEnabled())return;
  if(!warden&&order.start===62){head.rotation.y=-.33*order.k;head.rotation.x=-.89*(.5+.5*Math.cos((s-63.24)*3.12));return}
  if(warden){
   let dz=arrival;head.rotation.y=order*(.18+1.04*ramp(s,dz-1,dz+.56));body.rotation.z=order*(.12+.22*ramp(s,dz-.64,dz+.1))
  }else{
   let start=order.start+2.35+.105*order.j;
   head.rotation.y=PI*(1-ramp(s,start,start+.72))+.61*Math.sin((s-start-2)*.48)*ramp(s,start+.72,start+1.55);
   head.rotation.z=.144*ramp(s,start+.85,start+1.22)*order.k;
   body.rotation.x=-.18*(1-ramp(s,start-.55,start))
  }
 });
 return body
}
function gateMask(z,second){
 let p=zone(z),f=frameAt(z);p.position.copyFrom(path(z));p.rotationQuaternion=B.Quaternion.FromLookDirectionLH(f.d.negate(),f.up);
 let skull=pivot('MOTHER • upper shell',0,0,0,p),scale=second?21:18;
 skull.scaling.setAll(scale);skull.rotation.y=PI;
 let face=sculptHead(skull,actorPalette(second?'replica':'mechanic',second?3:39),second?3:39,true);
 // Upper and lower shells run on separate piston lifts.
 for(let k of [-1,1]){
  for(let i=0;i<3;i++){
   let x=k*(2.49+i*.43);
   cyl('telescoping piston',x,0,i*.39,.26,10,metal,p);
   for(let j of [-1,1]){
    cyl('compression spring',x,j*2.69,i*.39,.39,1.47,gold,p);
    for(let n=0;n<4;n++)cyl('indicator',x,j*(2.2+n*.31),i*.39,.42,.08,second?ruby:ice,p)
   }
  }
  let point=surfacePoint(k*.078,.411);
  let lens=flat(skull,k*.078,.411,point.z+.037,.046,.046,optic);lens.rotation.y=PI;
  for(let j=0;j<5;j++){
   let x=k*(.01+j*.019),depth=surfacePoint(x,.26).z;
   box('descending tooth',x,.244,depth-.012,.017,.027,.02,porcelain,skull);
   box('lower tooth',x,.008,depth-.009,.016,.023,.02,porcelain,face.jaw)
  }
 }
 for(let j=0;j<2;j++)ring(p,0,.42,.54+j*.49,4.26+j*.27,.09,j?gold:second?ruby:ice);
 combineNode(skull);combineNode(face.jaw);combineNode(p);
 actions.push(s=>{
  if(!p.isEnabled())return;
  let remaining=z-dist(s),open=1-ramp(remaining,second?11:5,second?21:13);
  let upper=.32+open*(second?3.31:2.72);
  skull.position.y=upper-.257*scale;
  face.jaw.position.y=.257-(upper+.28+open*2.86)/scale;
  face.jaw.rotation.x=.09*open;
  for(let lid of face.lids)lid.position.y=-.018*open
 })
}
function grasp(z,k){
 let p=zone(z),f=frameAt(z);p.position.copyFrom(path(z));p.rotationQuaternion=B.Quaternion.FromLookDirectionLH(f.d.negate(),f.up);
 let hand=pivot('catcher',4.1*k,.54,0,p);hand.scaling.x=k;
 cyl('hydraulic wrist',.28,0,0,.91,3.4,metal,hand).rotation.z=PI/2;
 sphere('palm',-.49,0,0,1.92,2.84,.97,porcelain,hand);
 let tips=[];
 for(let i=0;i<5;i++){
  let y=(i-2)*.52,root=pivot('knuckle',-1.08,y,0,hand);
  root.rotation.z=-y*.34;
  let len=1.18-Math.abs(i-2)*.13;
  sphere('ball',0,0,0,.47,.49,.5,gold,root);
  rod('bone',vec(0,0,0),vec(-len,0,0),.36,porcelain,root);
  let tip=pivot('phalanx',-len,0,0,root);tips.push(tip);
  sphere('ball',0,0,0,.37,.4,.41,gold,tip);
  rod('bone',vec(0,0,0),vec(-.74,0,0),.31,porcelain,tip);
  sphere('tip',-.76,0,0,.38,.32,.32,darkRed,tip);
  combineNode(tip);combineNode(root)
 }
 combineNode(hand);
 actions.push(s=>{
  if(!p.isEnabled())return;
  let dz=z-dist(s),close=ramp(dz,1,6)*(1-ramp(dz,7,14));
  hand.position.x=k*(4.78-.81*close);hand.rotation.z=k*(.27-.41*close);
  tips.forEach((tip,i)=>tip.rotation.y=-.19-close*(1.18+i*.056))
 })
}

function dummy(q,x,y,z,h,m){
 let b=pivot('replica',x,y,z,q);b.scaling.setAll(h);
 sphere('face',0,1.62,0,.4,.53,.41,porcelain,b);cyl('uniform',0,.67,0,.73,1.36,m,b,.49);
 for(let k of [-1,1]){sphere('lens',k*.09,1.68,-.19,.07,.04,.05,black,b);rod('arm',vec(k*.24,1.27,0),vec(k*.45,.66,-.16),.12,gold,b)}
 combineNode(b);return b
}
function terminal(q,x,y,z){
 let a=pivot('terminal',x,y,z,q);
 box('cabinet',0,.73,0,2.3,1.56,1,wood,a);box('bezel',-.14,.73,-.51,1.77,1.26,.12,black,a);box('tube',-.14,.73,-.59,1.58,1.08,.09,phosphor,a);
 receiver(a);combineNode(a);return a
}
async function buildSets(){
 for(let [i,[start,name,side,type]] of beats.entries()){
 await stageProgress(36+2*i);
 if(!side||type==='original')continue;
 if(type==='pc'){stages[i]=stages[i-1];targets[i]=targets[i-1];continue}
 let z=dist(type==='home'?18.5:type==='last'?201.38:(start+beats[i+1][0])/2),q=zone(z),v=path(z),lamp=start<53?lightMaterial:start<140?ice:ruby;
 let depth=type==='church'?6.3:type==='copies'?5.6:4.8;
 stages[i]=q;q.position.set(side*depth,v.y-1.38,z);q.rotation.y=side*PI/2;targets[i]=vec(side*depth,v.y+(type==='church'?.72:.13),z);
 q.computeWorldMatrix(true);scenicFinish(q,type);practicalSet(q,i,type);
 box('apron',0,-.29,0,9,.55,4.9,wood,q);if(!['home','pc','last','church'].includes(type))box('footlights',0,-.1,-2.46,9,.07,.08,lamp,q);
 if(type==='church')sanctuary(q);
 else if(type==='final'||type==='evolution'){evolution(q)}
 else if(type==='home'||type==='last'||type==='pc')apartment(q,type==='last');
 else if(type==='copies'){
  for(let k of [-1,1])cyl('rack',k*3.6,0,0,.14,38,gold,q);
  let panel=sign('PAIR 417',0,3.68,0,2.62,.56,0,'','#b0fff7');panel.parent=q
 }else{
 box('backdrop',0,2.55,2.25,9,5.1,.3,type==='copies'?black:velvet,q);
 for(let k of [-1,1])for(let j=0;j<6;j++)cyl('organ',k*(3.25+j*.23),2.35,1.5-j*.24,.28,4.7,j%3?gold:lamp,q);
 dress(q,type,lamp);
 if(!['date','bird','return','bell','vale','lift'].includes(type))ring(q,0,1.64,1.8,2,.09,lamp);
 }
 function person(x,kind='suit',angle=0,size=1){
 let a=makePerformer(x,0,-.56,PI+angle,kind,size,(kind==='iris'||kind==='replica')?3:kind==='mechanic'?39:kind==='vale'?8:2);a.parent=q;
 let f=figures.at(-1); f.type=type;f.start=start;return a
 }
 if(type==='evolution'){
  person(.75);wipeHands(q,figures.at(-1),.4);restoration(q,figures.at(-1))
 }
 if(type==='final'){
  person(1.5);person(2.55,'replica');closingExhibit(q,figures.at(-2),figures.at(-1))
 }
 if(['home','pc','last'].includes(type)){
  let pc=terminal(q,0,.79,-.4);
  box('desk',0,.4,-.4,2,.8,1.12,wood,q);
  box('desk surface',0,.775,-.62,2.42,.06,1.78,wood,q);
  box('desk trim',0,.744,-1.49,2.43,.022,.04,gold,q);
  person(-1.58,'shirt',-.82);housing(q,type,pc,figures.at(-1))
 }
 if(['date','return','bird'].includes(type)){
 let moon=mat('moon '+type,'#000000',0,.7,type==='return'?'#8ee6ff':'#ffe6bf');moon.emissiveIntensity=.82;
 sphere('moon',0,1.85,1.55,2.45,2.45,.25,moon,q);
 person(-.99,'suit',-1);person(.96,type==='return'?'replica':'iris',1);
 firstDate(q,type,figures.at(-2),figures.at(-1));
 pairScene(q,type,start,figures.at(-2),figures.at(-1));
 if(type==='date')observationCamera(q,figures.at(-1));
 if(type==='bird')wipeHands(q,figures.at(-2),28.5);
 }
 if(type==='copies'){
 missingFootage(q);
 for(let k of [-1,1])for(let j=0;j<3;j++){let a=terminal(q,k*2.54,j*1.45,.3);a.scaling.setAll(.89);roomForTwo(q,a,j+(k>0?3:0))}
 }
 if(type==='lift'){
 person(0,'iris');person(-1.31);
 for(let k of [-1,1]){
  let door=elevatorPanel(q,k);
  actions.push(s=>door.position.x=k*(1.68-.84*ramp(s,48.31,49.59)+.84*ramp(s,50.9,51.67)))
 }
 liftScene(q,figures.at(-2),figures.at(-1))
 }
 if(type==='church'||type==='bell'||type==='vale'){
 if(type==='church')congregation(q);else person(0,'vale',0,1.22);
 for(let k of [-1,1])for(let j=type==='church'?0:2;j<5;j++){witness(q,k*(.73+j*.585),0,-1.42,.77,j%2?black:darkRed,{start,j,k})}
 if(type!=='church'){
  const who=figures.at(-1);succession(q,who,type);
  if(type==='bell'){dressDirector(who,true)(1);bellRepair(q,who);familyShow(q,who)}else{miniature(q,who);replacement(q,who,type)}
 }
 }
 if(type==='hands'||type==='control'){
 person(0);let hands=[];for(let k of [-1,1]){let h=pivot('hand',k*1.8,0,0,q);sphere('palm',0,1.22,0,1.03,1.28,.45,porcelain,h);
 handMechanism(h,k);combineNode(h);hands.push(h)}puppetry(q,figures.at(-1),hands,start,type==='control');
 if(type==='control'){const op=figures.at(-1);succession(q,op,type);replacement(q,op,type);forcedLever(q,op)}else lesson(q,figures.at(-1),hands);
 }
 combineNode(q)
 }
 await stageProgress(82);
 // The network gate remains closed through the vocal pickup.
 let gate=zone(282);gate.position.copyFrom(path(278).add(vec(0,0,4.65)));
 for(let k of [-1,1]){let a=pivot('shutter',k*3,0,0,gate);box('bulkhead',0,0,0,6,12,.3,black,a);
 for(let j=-5;j<=5;j++)box('contact',0,j*.72,-.18,5.8,.046,.04,ruby,a);combineNode(a);actions.push(s=>a.position.x=k*(3+6*ramp(s,DROP,DROP+.32)))}
 securityMonitor(gate);
 let e=eye(gate,0,0,-.59,1.66);actions.push(s=>{
 e.position.y=8*ramp(s,DROP,DROP+.28);
 e.scaling.y=1.66*(1-.93*ramp(s,151.8,152.17)+.93*ramp(s,DROP,DROP+.09))
 });
 for(let z of [290,302,319,339]){
 let q=zone(z),f=frameAt(z);q.position.copyFrom(path(z));q.rotationQuaternion=B.Quaternion.FromLookDirectionLH(f.d.negate(),f.up);
 let arrival=DROP+(165-DROP)*(1-((353-z)/75)**(1/1.6));
 for(let k of [-1,1])witness(q,k*3.39,-2.95,0,2.81,velvet,k,true,arrival)
 }
 gateMask(174,false);gateMask(413,true);
 for(let [z,k] of [[94,-1],[153,1],[192,-1],[309,1],[331,-1],[380,1],[439,-1]])grasp(z,k);

}
function animate(now,dt,clockDt=dt){
 if(playing&&started&&!scrubbing&&!music.seeking)t=Math.min(duration,musicUrl?music.currentTime:t+clockDt);
 if(t>=duration-.01&&playing&&!scrubbing){stopEnd();return}
 let s=t/duration*220.5,i=section(s/220.5),[start,name]=beats[i],z=dist(s),v=path(z),{d}=frameAt(z),a=reduced?0:roll(z);
 const ending=s>=205;
 let w=targets[i]&&mode==='ride'?ramp(s,start,start+1.8)*(1-ramp(s,beats[i+1][0]-1.7,beats[i+1][0])):0;
 if(mode==='ride'&&s>=10&&s<27)w=ramp(s,10,12)*(1-ramp(s,25,27));
 if(ending)w=ramp(s,205,207.8);
 const test=mode==='ride'&&s>=82&&s<95?trialChoice(s):-1;
 for(let [q,cz] of zones){
  let on=cz>z-17&&cz<z+31;
  if(s>=207.8)on=q===stages[20];
  if(s>164.76&&s<170.22)on=false;
  if(q.isEnabled()!==on)q.setEnabled(on)
 }
 for(let f of actions)f(s);
 let bass=reduced?.35:band(0,s);
 for(let f of figures){
 if(!f.root.isEnabled())continue;
 let wave=Math.sin(s*2+f.index),lift=f.type==='control'?ramp(s,143,148):f.type==='hands'?.55+.45*wave:0;
 f.head.rotation.y=.28*wave;f.head.rotation.z=.1*Math.sin(s*1.5);
 f.torso.rotation.x=f.type==='original'?.82:.05*wave;f.jaw.rotation.x=.13*band(2,s);
 f.arms.forEach((ar,j)=>{ar.shoulder.rotation.x=-.1-2.6*lift+(f.type==='date'?-.95:0);ar.elbow.rotation.x=-.25-.21*wave});
 }
 for(let act of blocking)act(s);
 let aim=d;
 if(targets[i]&&mode==='ride'){
  let target=targets[i],room=beats[i][3];
  let tilt=room==='lift'?-.69*ramp(s,49,50.6):['date','bird','return'].includes(room)?.28*bend(s,start+.65,start+4.6,1):0;
  let followBird=['date','bird','return'].includes(room)?.22* Math.cos((s-start-2)*.82):0;
  let mark=target.add(vec(0,tilt,-beats[i][2]*followBird)).subtract(v);
  let theta=Math.atan2(mark.x,mark.z)*w,phi=Math.atan2(mark.y,Math.hypot(mark.x,mark.z))*w;
  aim=vec(Math.sin(theta)*Math.cos(phi),Math.sin(phi),Math.cos(theta)*Math.cos(phi))
 }
 if(chaseView&&mode==='ride')aim=V.Lerp(d,chaseView,ramp(s,DROP,DROP+.44)).normalize();
 cam.position.copyFrom(v);cam.rotation.set(pitch-Math.asin(aim.y)*(reduced?.42:1),yaw+Math.atan2(aim.x,aim.z),a);
 cam.fov=1.04-(reduced||mode!=='ride'?0:.19*bend(s,36,46,1)+.17*bend(s,95,106,1)+.32*ramp(s,205,207)*(1-ramp(s,210.8,212.9)))+.22*bend(s,61,74,1)+.27*bend(s,116,130,1)+(reduced?0:.24*bend(z,74,114,1)+.29*ramp(s,DROP,DROP+.25)*(1-ramp(s,162,165)));
 keyLight.position.copyFrom(v.add(vec(0,1,0)));keyLight.intensity=24+12*bass;
 ambient.diffuse=c(s<53?'#ffcf98':s<DROP?'#8bceff':s<193?'#ff6a67':'#f9d6b3');
 ruby.emissiveIntensity=(s>=DROP&&s<190?.85+1.8*bass:.68);
 cueLights(s,i,v,d,w,bass,z);directShot(s,i,w,v);lightingPass(s,i,w,v,d,z,bass);
 if(i!==prevChapter){prevChapter=i;$('chapterNo').textContent=String(i+1).padStart(2,'0');$('chapter').textContent=name.toUpperCase()}
 if(test>=0)trialShot(s,test);
 if(ending)lastShot(s,w,v);
 if(s>=187.6&&s<192){
  let power=1-.96*ramp(s,187.63,188.57);
  ruby.emissiveIntensity*=power;follow.intensity*=power;ambient.intensity*=power;
  cinema.fill.intensity*=power;keyLight.intensity*=power;rim.intensity*=power
 }
 cueTitle(s);printRide(s);
 $('blackout').style.opacity=Math.max(ramp(s,188.19,189.51)*(1-ramp(s,192.52,193.9)),ramp(s,219.18,220.48));
 if(!scrubbing)$('seek').value=Math.round(t/duration*1000);$('clock').textContent=fmt(t)
}
function fmt(s){return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')}
let noticeTimer;function notice(s){$('notice').textContent=s;$('notice').classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').classList.remove('show'),3500)}
function setupSound(){if(!soundContext){try{soundContext=new(window.AudioContext||window.webkitAudioContext)();hum=soundContext.createOscillator();hum.type='triangle';hum.frequency.value=54;let hum2=soundContext.createOscillator();hum2.type='sine';hum2.frequency.value=81.1;humGain=soundContext.createGain();humGain.gain.value=.032;hum.connect(humGain);hum2.connect(humGain);humGain.connect(soundContext.destination);hum.start();hum2.start()}catch(e){}}soundContext?.resume();if(humGain)humGain.gain.value=muted||musicUrl?0:.026}
function servo(i){if(!soundContext||muted||musicUrl)return;const sr=soundContext.sampleRate,buf=soundContext.createBuffer(1,Math.floor(sr*.45),sr),d=buf.getChannelData(0);for(let j=0;j<d.length;j++){let q=j/d.length;d[j]=(Math.random()*2-1)*Math.exp(-q*7)*(.4+.6*Math.sin(q*60)**2)}let src=soundContext.createBufferSource();src.buffer=buf;let filter=soundContext.createBiquadFilter();filter.type='bandpass';filter.frequency.value=150+i*110;filter.Q.value=2;let g=soundContext.createGain();g.gain.value=.11;src.connect(filter);filter.connect(g);g.connect(soundContext.destination);src.start()}
function changePlaying(v){playing=v;showControls();$('pause').textContent=v?'Ⅱ':'▷';if(musicUrl){if(v)music.play().catch(err=>{if(err.name==='AbortError')return;changePlaying(false);notice('Press play to resume audio.');});else music.pause()}if(humGain)humGain.gain.value=v&&!muted&&!musicUrl? .026:0}
let boarding=false,walkStarted=0,platform,parkedCart;
function buildPlatform(){
 platform=pivot('loading platform',0,0,0);
 box('platform deck',-3.75,-1,0,5.8,.28,8,wood,platform);
 for(let z=-3;z<=3;z++)box('boarding stripe',-1,-.85,z,.14,.03,.54,lightMaterial,platform);
 parkedCart=pivot('passenger carriage',0,0,0,platform);
 box('enamel car body',0,-1,0,1.6,.53,1.94,darkRed,parkedCart);
 box('velvet seat',0,-.68,-.27,1.31,.21,.68,velvet,parkedCart);
 box('seat back',0,-.47,-.62,1.32,.59,.19,velvet,parkedCart);
 box('nose',0,-.63,.88,1.58,.51,.17,darkRed,parkedCart);
 rod('brass rim',vec(-.76,-.36,.89),vec(.76,-.36,.89),.045,gold,parkedCart);
 box('far side',.74,-.68,0,.14,.48,1.7,darkRed,parkedCart);
 combineNode(parkedCart);combineNode(platform);platform.setEnabled(false);
}
function boardCart(){
 started=false;finished=false;playing=false;t=0;yaw=pitch=0;mode='ride';
 reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 $('reduced').checked=reduced;
 $('intro').hidden=true;$('end').hidden=true;
 platform.setEnabled(true);
 animate(performance.now(),0);
 boarding=true;walkStarted=performance.now();
}
function approachSeat(now){
 const u=Math.min(1,(now-walkStarted)/(reduced?450:3800));
 const walk=smooth(Math.min(1,u/.77)),sit=smooth(Math.max(0,(u-.77)/.23));
 const step=reduced?0:.044*Math.sin(u*32)*Math.sin(Math.PI*walk);
 cam.position.set(-4.65*(1-walk),.71*(1-sit)+step,-2.8*(1-walk));
 cam.setTarget(vec(.1,-.46*(1-sit),.3+4*sit));
 if(u===1&&$('dispatch').hidden){$('dispatch').hidden=false;$('dispatch').focus()}
}
$('dispatch').onclick=()=>{
 boarding=false;$('dispatch').hidden=true;
 platform.setEnabled(false);
 const preview={workshop:27,showroom:95,chase:165}[location.hash.slice(1)];
 start(Number.isFinite(preview)?preview*duration/220.5:0);
};
function start(offset=0){$('pause').hidden=false;run++;started=true;finished=false;mode='ride';t=0;prevChapter=-1;yaw=0;pitch=0;reduced=$('reduced').checked;$('intro').hidden=true;$('end').hidden=true;$('hud').hidden=false;$('controls').hidden=false;$('status').textContent=run>1?'REPEAT VISITOR DETECTED':'SHOW IN PROGRESS';$('mode').textContent='FREE LOOK';$('hint').textContent='Click or drag the timeline to jump · Free look unlocks the camera';seekTo(offset);changePlaying(true);}
function stopEnd(){if(finished)return;finished=true;changePlaying(false);t=duration;$('end').hidden=false;$('hud').hidden=true;$('controls').hidden=true;}
function entrance(){changePlaying(false);started=false;finished=false;mode='ride';t=0;yaw=pitch=0;$('intro').hidden=false;$('end').hidden=true;$('controls').hidden=true;$('hud').hidden=true;}
function seekTo(s){t=Math.max(0,Math.min(duration,s));if(musicUrl)music.currentTime=t;prevChapter=-1;}
$('music').onchange=e=>{if(e.target.files[0])prepareTrack(e.target.files[0])};
$('board').disabled=true;$('board').onclick=boardCart;$('again').onclick=boardCart;$('return').onclick=entrance;$('exit').onclick=entrance;
$('pause').onclick=()=>{if(mode==='service')return;changePlaying(!playing)};
const slider=$('seek');
function beginScrub(){
 if(scrubbing)return;
 scrubbing=true;music.pause();showControls()
}
slider.onpointerdown=e=>{beginScrub();slider.setPointerCapture(e.pointerId)};
slider.oninput=()=>{
 beginScrub();t=Number(slider.value)*duration/1000;
 $('clock').textContent=fmt(t);prevChapter=-1
};
function endScrub(){
 if(!scrubbing)return;
 scrubbing=false;seekTo(t);
 if(playing)changePlaying(true);
 showControls()
}
for(const event of ['pointerup','pointercancel','lostpointercapture','change','blur'])slider.addEventListener(event,endScrub);
window.addEventListener('blur',endScrub);
$('mode').onclick=()=>{if(mode==='service'){yaw=0;pitch=0;return}mode=mode==='ride'?'free':'ride';yaw=0;pitch=0;$('mode').textContent=mode==='free'?'DIRECTED VIEW':'FREE LOOK';notice(mode==='free'?'Look wherever you like.':'Directed show view.');};
$('mute').onclick=()=>{muted=!muted;music.muted=muted;if(humGain)humGain.gain.value=muted||!playing||musicUrl?0:.026;$('mute').textContent=muted?'SOUND OFF':'SOUND ON'};
canvas.addEventListener('pointerdown',e=>{drag=true;priorX=e.clientX;priorY=e.clientY;canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(!drag)return;yaw+= (e.clientX-priorX)*.004;pitch=Math.max(-.82,Math.min(.82,pitch+(e.clientY-priorY)*.004));priorX=e.clientX;priorY=e.clientY;});
canvas.addEventListener('pointerup',()=>drag=false);canvas.addEventListener('pointercancel',()=>drag=false);
window.addEventListener('keydown',e=>{let k=e.key.toLowerCase();keys.add(k);if(!started||finished||e.target.matches('input'))return;if(k===' '&&e.target.matches('button'))return;if(k==='arrowleft'||k==='a')yaw-=.15;if(k==='arrowright'||k==='d')yaw+=.15;if(mode!=='service'){if(k==='arrowup')pitch=Math.max(-.8,pitch-.10);if(k==='arrowdown')pitch=Math.min(.8,pitch+.10);if(k===' ')changePlaying(!playing)}if(k.startsWith('arrow')||k===' ')e.preventDefault()});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>keys.clear());
async function init(){try{if(new URLSearchParams(location.search).has('webgpu')&&await B.WebGPUEngine.IsSupportedAsync){engine=new B.WebGPUEngine(canvas,{antialias:true});await engine.initAsync();activeEngine='WebGPU'}else engine=new B.Engine(canvas,false,{preserveDrawingBuffer:false,stencil:true,adaptToDeviceRatio:false});}catch(e){engine=new B.Engine(canvas,true,{stencil:true});}
engine.setHardwareScalingLevel(Math.max(.8,1/Math.min(devicePixelRatio,1.5),Math.sqrt(innerWidth*innerHeight/2200000)));await buildWorld();scene.skipPointerMovePicking=true;window.addEventListener("resize",()=>engine.resize());last=performance.now();
 let still='',stable=0,lastDraw=0;
 engine.runRenderLoop(()=>{
  let now=performance.now(),clockDt=Math.min(1,(now-last)/1000),dt=Math.min(.1,clockDt);last=now;
  if(boarding){
   approachSeat(now);
   scene.render();
   return;
  }
  if(!started)t=duration*.184;
  if(!playing){
   const frame=[t,yaw,pitch,mode,started,finished,innerWidth,innerHeight,document.fullscreenElement!=null].join('/');
   if(frame!==still){still=frame;stable=0}
   if(stable++>3&&now-lastDraw<1050)return
  }else stable=0;
  if(!finished)animate(now,playing?dt:0,clockDt);
  scene.render();lastDraw=now
 });
 worldReady=true;enableBoard();window.__ride={engine,scene,cam,seekTo,start,inspectAt(seconds){engine.stopRenderLoop();if(!started)start();changePlaying(false);seekTo(seconds);animate(performance.now(),.05);scene.render();},get state(){return {mode,playing,t,duration,activeEngine}}};}


// Fade the dashboard while watching. Any input restores it.
let chromeTimer;
function showControls(){
 document.body.classList.remove('show-only');
 clearTimeout(chromeTimer);
 chromeTimer=setTimeout(()=>{if(playing&&!scrubbing&&mode==='ride'&&!drag&&!finished)document.body.classList.add('show-only')},3200)
}
for(const event of ['pointermove','pointerdown','pointerup','keydown','focusin','click'])window.addEventListener(event,showControls,{passive:true});
$('preview').onclick=()=>{if(!engine||$('board').disabled)return;start(146*duration/220.5)};
$('skip').onclick=()=>{let n=section(t/duration)+1;if(n>=beats.length)stopEnd();else seekTo(segments[n]*duration+.015)};

// Coordinates are relative to the rail's moving frame, including the inversion.
let chaseView;
function runaway(){
 const train=pivot('Runaway',0,0,0),cab=pivot('417',0,0,0,train),pod=pivot('Iris',0,0,0,train);
 cinema.train=train;
 function coach(p,m){
  coachTrim(p);coachInlay(p,p===cab?cinema.pink:cinema.teal);
  box('seat pedestal',0,-.52,-.26,.64,.52,.45,metal,p);
  box('upholstered cushion',0,-.202,-.119,.94,.167,.643,velvet,p);
  box('seat back',0,.18,-.31,.92,.92,.22,velvet,p);
  for(let k of [-1,1]){
   rod('seat piping',vec(k*.46,-.26,-.29),vec(k*.46,.62,-.29),.052,gold,p);
   box('reflector',k*.72,-.94,1.006,.19,.095,.06,ruby,p);
   for(let j=0;j<4;j++)box('grille',k*(.14+j*.128),-.97,1.002,.053,.229,.03,black,p)
  }
  box('undercarriage',0,-1.24,0,1.35,.24,1.8,black,p);
  box('enamel',0,-.98,0,1.74,.44,1.98,m,p);
  for(let k of [-1,1]){
   box('fender',.79*k,-.73,0,.17,.53,1.93,gold,p);
   box('tail light',.61*k,-.89,-1.01,.31,.14,.07,ruby,p);
   rod('rail',vec(.79*k,-.51,-.9),vec(.79*k,-.51,.9),.07,pale,p)
  }
  box('bumper',0,-1.15,-1.03,1.81,.075,.1,metal,p);
  combineNode(p)
 }
 coach(cab,darkRed);coach(pod,metal);
 for(let k of [-1,1])flat(cab,k*.61,-.89,-1.06,1.22,.73,aura.red);
 for(const [coach,number] of [[cab,'417'],[pod,'418']]){
  const plate=art('number plate '+number,450,180,(g,w,h)=>{
   g.fillStyle='#291922';g.fillRect(0,0,w,h);
   g.strokeStyle='#d3a45d';g.lineWidth=9;g.strokeRect(6,6,w-12,h-12);
   printOn(g,number,225,142,151,'#ffdb89');
   for(const x of [35,415])disk(g,x,90,9,'#f4c779')
  });
  flat(coach,0,-.965,1.131,.61,.244,plate).rotation.y=PI
 }
 function rider(p,kind,index){
  let a=makePerformer(0,-.983,0,0,kind,1.02,index);a.parent=p;let f=figures.pop();
  for(let leg of f.legs){leg.thigh.rotation.x=-1.4;leg.knee.rotation.x=1.25}
  return f
 }
 const len=rider(cab,'suit',2),iris=rider(pod,'replica',3);
 const shedding=looseFittings(iris);
 succession(train,len,'chase');replacement(train,len,'chase');
 iris.root.rotation.y=-1.92;iris.torso.rotation.x=.51;iris.head.rotation.x=.51;
 for(const k of [-1,1])rod('safety belt',vec(k*.198,.485,.091),vec(-k*.19,.067,.16),.046,joint,iris.torso);

 const moonlight=mat('the same moon','#000000',0,.72,'#ffcf88');
 const dateMoon=pivot('second date',0,.58,-2.76,train);
 sphere('moon',0,0,0,3.63,3.63,.114,moonlight,dateMoon);
 const back=flat(dateMoon,0,0,-.124,19,12,sceneDrops.sky);back.rotation.y=PI;
 ring(dateMoon,0,0,-.06,2.26,.027,gold);
 for(let k of [-1,1]){
  rod('hanging moon',vec(k*1.35,1.21,0),vec(k*1.35,5.08,0),.024,gold,dateMoon);
  castBall('attachment',k*1.35,1.211,.063,.082,.082,.068,gold,dateMoon)
 }
 combineNode(dateMoon);
 let swallow=pivot('flight',0,0,0,train),b=enamelBird(swallow);
 box('switch console',.67,-.29,-.09,.33,.65,.51,metal,cab);
 sphere('breaker bearing',.67,.027,-.09,.33,.3,.33,black,cab);
 for(let j=0;j<3;j++)box('fuse',.67,-.14-j*.111,.178,.186,.036,.026,j===0?ruby:gold,cab);
 const switchArm=pivot('disconnect',.67,.04,-.09,cab);
 rod('handle',vec(0,0,0),vec(0,.82,0),.085,gold,switchArm);
 sphere('cut power',0,.82,0,.26,.26,.26,ruby,switchArm);
 const actuation=escapeMechanism(train,cab,len,switchArm);
 let sparks=[];
 for(let j=0;j<27;j++)sparks.push(sphere('spark',0,0,0,.055,.055,.22,j%2?lightMaterial:pale,cab));
 actions.push(s=>{
  let active=s>=DROP&&s<190;train.setEnabled(active);chaseView=null;if(!active)return;
  let meet=ramp(s,160,165)*(1-ramp(s,172.44,175.37)),reach=ramp(s,164,167)*(1-ramp(s,172.4,174.12)),cut=ramp(s,182.21,182.96),pull=ramp(s,180.13,182.54);
  let z=dist(s)+5.35-1.19*meet-1.42*pull+1.12*Math.sin((s-DROP)*1.3)*(1-meet)*(1-pull);
  let {d,up}=frameAt(z);train.position.copyFrom(path(z));train.rotationQuaternion=B.Quaternion.FromLookDirectionLH(d,up);
  cab.position.x=-1.02*meet+.21*Math.sin(s*4)*(1-meet);
  cab.rotation.z=.08*Math.sin(5*s)*(1-meet)*(1-pull);
  cab.rotation.y=0;len.root.rotation.y=1.12*reach;
  len.torso.rotation.z=.24*reach-.21*pull;
  len.head.rotation.y=.67*meet+.8*pull;len.head.rotation.x=.22*pull;
  const escape=ramp(s,172.42,175.39),quiet=ramp(s,163.54,165.11)*(1-ramp(s,169.6,171.31));
  pod.position.set(1.11+1.29*(1-meet)+escape*5,.21*(1-meet),-1.92*(1-meet)-escape*4);pod.setEnabled(s<175.36);
  dateMoon.setEnabled(quiet>.005);dateMoon.scaling.setAll(quiet);moonlight.emissiveIntensity=1.15*quiet;

  // Two short movements, then a held palm. Keep the red feathers at her
  // fingertips as the carriage pitches, even if the viewer jumps here.
  const wave=beckon(s-165.18),offer=ramp(s,164.12,165.11)*(1-ramp(s,169.47,171.39));
  const free=iris.arms.find(ar=>ar.s===-1);
  iris.torso.rotation.x=.51-.32*offer;
  iris.head.rotation.x=.51-.46*offer-.17*wave-.39*(1-offer)*ramp(s,169.47,171.39);
  free.shoulder.rotation.x=-.37-1.19*offer;
  free.elbow.rotation.x=-.21-.11*offer-.86*wave;
  free.hand.rotation.x=.16*offer-.57*wave;
  free.digits.forEach((d,j)=>{d.rotation.x=-.08-.91*wave;d.rotation.z=(j-1.5)*.087*offer});
  irisConfession(iris,s);shedding(s);
  // The call works until the swallow sees her face. No contact.
  const flight=.92*ramp(s,166.05,167.13),leave=.92*ramp(s,167.83,168.83);
  const fright=ramp(s,167.46,167.9)*(1-ramp(s,168.29,169.31));
  const travel=flight-leave,jam=ramp(s,173.12,176.36);
  const cog=actuation(s,reach,pull,cut,quiet);
  const cower=ramp(s,168.14,169.25)*(1-ramp(s,172.52,173.97));
  const perch=V.Lerp(vec(cab.position.x-.39*cower,1.26+.094*Math.sin(s*4)-.65*cower,.08+.39*cower),
    V.TransformCoordinates(cog.add(vec(0,-.036,-.189)),cab.getWorldMatrix().multiply(train.getWorldMatrix().clone().invert())),jam);
  if(travel>0){
   const rest=perchAt(train,free);
   const dest=V.Lerp(perch,rest,travel);
   dest.y+=.27*Math.sin(PI*travel)+.435*fright;
   dest.z+=.348*fright;
   dest.x-=.136*fright;
   swallow.position.copyFrom(dest)
  }else swallow.position.copyFrom(perch);
  b.rotation.y=PI*ramp(s,167.57,167.97)*(1-ramp(s,173.19,174.65));
  b.rotation.z=.57*fright-jam*(.364+.21*Math.sin(s*21));
  b.flap(s+.015*fright,.13+.73*(1-travel)+.36*Math.sin(PI*travel)+.72*fright);b.position.set(0,0,0);
  swallow.setEnabled(s>=157&&s<177.97);
  sparks.forEach((o,j)=>{let u=(s-182.45-j*.016)/.81;o.setEnabled(!reduced&&u>0&&u<1);o.position.set(.64+u*2*Math.cos(j*4),.54+u*3*Math.sin(j*4)-u*u,-u*2.3)});
  chaseView=train.position.subtract(path(dist(s))).normalize()
 })
}

// Shared scenic drops, glass lenses and practical lights.
let follow,rim,optic,phosphor,flame,sceneDrops={},aura={},shaft;
function painted(name,w,h,paint,alpha=false){
 let tx=new B.DynamicTexture(name,{width:w,height:h},scene,true),ctx=tx.getContext();
 paint(ctx,w,h);
 if(ctx.canvas&&typeof ctx.canvas.width==='number'&&engine.getClassName()!=='NullEngine'){
  let pixels=ctx.getImageData(0,0,w,h).data;
  if(pixels instanceof Uint8ClampedArray){
   tx.dispose();tx=B.RawTexture.CreateRGBATexture(new Uint8Array(pixels.buffer),w,h,scene,true,true,B.Texture.TRILINEAR_SAMPLINGMODE);artBuffers.set(tx,new Uint8Array(pixels.buffer));
  }else tx.update()
 }else tx.update()
 tx.hasAlpha=alpha;
 let m=new B.StandardMaterial(name,scene);m.disableLighting=true;m.emissiveTexture=tx;
 m.emissiveColor=C.Black();m.backFaceCulling=false;
 if(alpha){m.opacityTexture=tx;m.disableDepthWrite=true;m.transparencyMode=B.Material.MATERIAL_ALPHABLEND}
 return m
}
function flat(p,x,y,z,w,h,m){
 let a=B.MeshBuilder.CreatePlane('scenery',{width:w,height:h},scene);a.material=m;a.parent=p;a.position.set(x,y,z);return a
}
function disk(ctx,x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=color;ctx.fill()}
function lightingRig(){
 follow=new B.SpotLight('follow spot',vec(0,0,0),vec(0,-1,0),1.32,2,scene);follow.range=14;
 rim=new B.PointLight('edge',vec(0,0,0),scene);rim.range=9;
 flame=mat('bulbs','#ffd39b',0,.25,'#ffbf63');flame.emissiveIntensity=2;
 let seed=1941,rand=()=>((seed=seed*16807%2147483647)/2147483647);
 optic=painted('brass iris',512,512,g=>{
  g.translate(256,256);disk(g,0,0,254,'#181521');disk(g,0,0,245,'#d59947');disk(g,0,0,239,'#083539');
  for(let i=0;i<700;i++){g.rotate(TAU/700);g.fillStyle=['#43d9cc','#c7ffde','#075867','#183436','#377f81'][i%5];g.fillRect(104+rand()*22,0,53+rand()*53,1+rand()*2)}
  for(let i=0;i<60;i++){g.rotate(TAU/60);g.fillStyle='#fce4b1';g.fillRect(217,0,i%5?6:18,2)}
  disk(g,0,0,119,'#99ddcb');disk(g,0,0,113,'#080714');disk(g,-64,-75,24,'#fffbe0');disk(g,-23,-98,8,'#ffffff')
 },true);
 phosphor=painted('scan lines',256,128,g=>{
  let glow=g.createRadialGradient(128,64,0,128,64,130);glow.addColorStop(0,'#277f73');glow.addColorStop(1,'#06191f');g.fillStyle=glow;g.fillRect(0,0,256,128);
  g.fillStyle='#02142499';for(let i=0;i<128;i+=3)g.fillRect(0,i,256,1)
 });
 for(let [name,tint] of [['amber','#ff9940'],['cyan','#46eedf'],['red','#fd203b']]){
  let m=aura[name]=painted(name,128,128,g=>{let a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,tint+'b0');a.addColorStop(.22,tint+'48');a.addColorStop(1,tint+'00');g.fillStyle=a;g.fillRect(0,0,128,128)},true);
  m.alpha=.7;m.alphaMode=B.Engine.ALPHA_ADD
 }
 shaft=painted('haze',128,256,g=>{
  for(let i=0;i<256;i++){let u=i/256;g.fillStyle='rgba(255,220,165,'+(.12*(1-u)**2)+')';g.fillRect(60-u*60,i,8+120*u,1)}
 },true);shaft.alpha=.55;shaft.alphaMode=B.Engine.ALPHA_ADD;
 sceneDrops.sky=painted('painted night',1024,512,g=>{
  let grad=g.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#05071b');grad.addColorStop(.66,'#204066');grad.addColorStop(1,'#ee8b6c');g.fillStyle=grad;g.fillRect(0,0,1024,512);
  for(let j=0;j<480;j++)disk(g,rand()*1024,rand()*440,rand()*1.65,'#ffeac7');
  for(let j=0;j<4;j++){g.fillStyle=['#723e57','#392944','#171631','#080920'][j];for(let x=0;x<1024;x++){let y=339+49*j+28*Math.sin(x*.016+j)+14*Math.sin(x*.037+j*3)+rand()*7;g.fillRect(x,y,1,512-y)}}
 });
 sceneDrops.rose=painted('rose window',1024,512,g=>{
  g.fillStyle='#050812';g.fillRect(0,0,1024,512);g.translate(512,278);
  for(let n=0;n<36;n++){g.rotate(TAU/36);for(let j=0;j<8;j++){let r=45+j*34;g.fillStyle=['#1c6977','#ae4b38','#154860','#d99245','#6fcaba'][(n+j*2)%5];g.beginPath();g.moveTo(r,-r*.076);g.lineTo(r+29,0);g.lineTo(r,r*.076);g.lineTo(r-27,0);g.fill()}}
 });
 sceneDrops.machine=painted('relay wall',1024,512,g=>{
  g.fillStyle='#090a11';g.fillRect(0,0,1024,512);
  for(let x=4;x<1024;x+=64)for(let y=2;y<512;y+=32){g.fillStyle='#18202a';g.fillRect(x,y,59,29);g.fillStyle='#060912';g.fillRect(x+4,y+4,50,10);for(let j=0;j<6;j++)disk(g,x+7+j*9,y+21,2,rand()<.78?'#313945':rand()<.5?'#fc7852':'#64ded3')}
 });
}
function bulb(n,x,y,z,w,h,d,m,p){let a=B.MeshBuilder.CreateSphere(n,{diameter:w,segments:3},scene);a.parent=p;a.position.set(x,y,z);a.material=m}
function dress(p,type,lamp){
 let dream=['date','bird','return'].includes(type),church=type==='church',tech=['copies','hands','control','vale','pc','final'].includes(type);
 if(dream||church||tech)flat(p,0,2.53,2.075,8.94,5.04,sceneDrops[dream?'sky':church?'rose':'machine']);
 if(dream)flat(p,0,1.85,1.93,5.6,5.6,type==='return'?aura.cyan:aura.amber);
 for(let k of [-1,1]){
  if(!tech)for(let j=0;j<8;j++)cyl('velvet folds',k*(3.03+j*.155),2.47,.65-Math.sin(j)*.1,.31,5,velvet,p);
  box('gilt arch',k*3.12,2.35,.23,.1,4.8,.13,gold,p);
  for(let j=0;j<12;j++)bulb('marquee',k*3.12,.24+.38*j,.13,.095,.095,.1,tech?lamp:flame,p);
  let x=k*2.24;
  cyl('spot housing',x,4.44,-1.24,.49,.52,black,p);
  cyl('lens',x,4.17,-1.24,.43,.05,lamp,p);
  flat(p,x,4.1,-1.51,1.6,1.6,tech?aura.cyan:aura.amber);
  if(!dream)flat(p,x*.79,2.09,-1.21,2.07,4.2,shaft).rotation.z=-k*.22
 }
 for(let j=0;j<21;j++)bulb('chaser',j*.4-4,.026,-2.35,.085,.085,.085,tech?lamp:flame,p)
}
function cueLights(s,i,v,d,w,bass,z){
 let warm=s<53||s>=193,hot=s>=DROP&&s<190,live=hot&&!reduced;
 let giant=Math.max(bend(z,151,175,1),bend(z,383,413,1));
 let shade=warm?'#ffcb89':hot?'#ff4354':'#65e7ef';
 let face=targets[i],u=face?w:0;
 let target=V.Lerp(v.add(d.scale(5.2)),face||v,u);
 let sweep=live?1.25*Math.sin(s*3.2):0;
 follow.position.copyFrom(V.Lerp(v.add(vec(sweep,2.42,0)),target.add(vec(-Math.sign(target.x)*2.55,2.55,-1.43)),u));
 follow.direction.copyFrom(target.subtract(follow.position).normalize());
 follow.diffuse=c(warm?'#ffdbab':hot?'#ffe4b2':'#d0f2ff');follow.intensity=106+185*giant+u*37+(live?bass*38:0);
 rim.position.copyFrom(target.add(vec(u*Math.sign(target.x)*1.23+1.1*(1-u),.73,1.58-u*1.2)));
 rim.diffuse=c(warm?'#ff7838':hot?'#35dbfc':'#ff4360');rim.intensity=22+u*10+(live?24*bass:0);
 ambient.intensity=warm?.57:.43;ambient.groundColor=c(warm?'#653248':'#232147');
 keyLight.diffuse=c(shade);keyLight.intensity=13+78*giant+(live?10*bass:0);
 scene.fogColor=c(warm?'#20101a':hot?'#200817':'#061925');
 scene.fogDensity=warm?.056:hot?.069:.063;
 ice.emissiveIntensity=warm?.78:1.12+(reduced?0:.28*bass);
 if(hall(z)){scene.fogDensity=.035;scene.fogColor=c(z<140?'#120f22':z<280?'#091c27':'#30121a')}
 if(s>=193&&s<205){follow.intensity*=.26;keyLight.intensity=6;rim.diffuse=c('#61eac8');rim.intensity=13;ambient.intensity=.25}
}

prepareTrack();init().catch(e=>{$('loaded').textContent='3D initialization failed: '+e.message;console.error(e)});
