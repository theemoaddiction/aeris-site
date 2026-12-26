// A stage has its own local coordinates. The passenger camera and light rig
// move into that space for a shot, then return to the continuous rail.
const stages=[],cinema={active:null,train:null};
function finishPhotography(){
 const pp=new B.DefaultRenderingPipeline('Pavilion optics',false,scene,[cam]);
 pp.bloomEnabled=true;pp.bloomThreshold=.77;pp.bloomWeight=.22;pp.bloomKernel=46;pp.fxaaEnabled=true;
 cinema.pp=pp;
 const grade=scene.imageProcessingConfiguration;
 grade.toneMappingEnabled=false;grade.exposure=.95;grade.contrast=1.07;
 scene.ambientColor=c('#090810');
 // PBR constant colors are linear, unlike the authored sRGB swatches.
 for(const m of scene.materials){
  if(!(m instanceof B.PBRMaterial))continue;
  if(!m.albedoTexture)m.albedoColor=m.albedoColor.toLinearSpace();
  if(m.emissiveColor)m.emissiveColor=m.emissiveColor.toLinearSpace();
  m.twoSidedLighting=true;
 }
 flame.albedoColor=C.Black();flame.emissiveColor=new C(1,.61,.23);flame.emissiveIntensity=1.12;
 lightMaterial.emissiveColor=new C(1,.47,.12);lightMaterial.emissiveIntensity=1;
 ice.emissiveColor=new C(.045,.77,.74);ruby.emissiveColor=new C(1,.035,.064);
 gold.roughness=.35;metal.roughness=.37;
 keyLight.radius=.44;rim.radius=.46;follow.radius=.34;
 cinema.fill=new B.PointLight('Cross light',V.Zero(),scene);cinema.fill.range=11;cinema.fill.radius=.55;
 follow.shadowMinZ=.34;follow.shadowMaxZ=12;
 shadowGen=new B.ShadowGenerator(innerWidth<760?512:1024,follow);
 shadowGen.usePercentageCloserFiltering=true;shadowGen.filteringQuality=B.ShadowGenerator.QUALITY_LOW;
 shadowGen.normalBias=.004;shadowGen.bias=.00055;shadowGen.setDarkness(.27);
 for(const q of [...stages.filter(Boolean),cinema.train]){
  // Direct children of the pavilion are baked scenery. Keep the shadow
  // pass on performers, moving mechanisms, and the chase vehicles only.
  q.casters=q.getChildMeshes().filter(m=>{
   if(!(m.material instanceof B.PBRMaterial)||m.hasThinInstances)return false;
   m.receiveShadows=true;
   return m.parent!==q&&!m.material.needAlphaBlending()&&m.getTotalVertices()>12
  })
 }
 for(const m of scene.meshes)m.isPickable=false;
}
function lightingPass(s,i,w,v,d,z,bass){
 const stage=s>=205?stages[20]:stages[i],room=beats[i][3],chasing=s>=DROP&&s<190;
 const q=chasing?cinema.train:stage;
 let selected=q&&(chasing||w>.04)?q:null;
 if(cinema.active!==selected){
  cinema.active=selected;shadowGen.getShadowMap().renderList=selected?selected.casters:[];
 }
 const fill=cinema.fill;
 ambient.intensity*=.84;keyLight.intensity*=.82;rim.intensity*=.82;follow.intensity*=.69;
 fill.intensity=0;
 if(!chasing){
  shadowGen.setDarkness(.27);cinema.pp.bloomWeight=.22;
  ruby.emissiveColor.set(1,.035,.064);
  cinema.teal.emissiveIntensity=cinema.pink.emissiveIntensity=1;
 }
 if(chasing){
  const {up,right}=frameAt(z),p=q.position;
  const quiet=ramp(s,163.4,165)*(1-ramp(s,167.45,169.03));
  const shock=reduced?0:beatArc(s,167.39,1.48);
  const power=1-.68*ramp(s,182.67,184.09);
  const sweep=reduced?0:Math.sin((s-DROP)*2.74);
  const kick=reduced?.4:Math.min(1,bass*.84+.24*(1+sweep));
  const answer=reduced?.4:Math.min(1,.72*band(1,s)+.26*(1-sweep)+shock);
  const sea=c('#00ffe0'),rose=c('#ff087e');
  cinema.teal.emissiveIntensity=(.63+kick*2.2)*power;
  cinema.pink.emissiveIntensity=(.58+answer*2.5)*power;
  ruby.emissiveColor.set(1,.008,.29);
  cinema.pp.bloomWeight=reduced?.22:.26+.09*kick;
  shadowGen.setDarkness(.065+.21*quiet);
  follow.position.copyFrom(p.add(up.scale(2.41+.44*sweep)).subtract(d.scale(3.51)).add(right.scale(-1.23+1.76*sweep)));
  follow.direction.copyFrom(p.subtract(follow.position).normalize());
  follow.diffuse=C.Lerp(c('#dfedff'),c('#ffddb1'),quiet);
  follow.intensity=(31+12*kick+24*quiet)*power;
  rim.position.copyFrom(p.add(up.scale(1.35)).add(right.scale(1.91)).add(d.scale(.41)));
  fill.position.copyFrom(p.subtract(right.scale(2.14)).add(up.scale(.32+.52*sweep)).subtract(d.scale(.94)));
  rim.diffuse=C.Lerp(sea,c('#ffbd60'),quiet);
  fill.diffuse=C.Lerp(rose,c('#ffecbb'),quiet);
  ambient.diffuse=C.Lerp(c('#654278'),c('#ffdebb'),quiet);
  fill.intensity=((1-quiet)*(14+39*answer)+6*quiet)*power;
  rim.intensity=((1-quiet)*(23+49*kick)+15*quiet)*power;
  keyLight.diffuse=C.Lerp(sea,c('#ffddb1'),quiet);
  keyLight.intensity=8*power;scene.fogDensity=.042+.046*quiet;
  scene.fogColor=C.Lerp(c('#140621'),c('#241526'),quiet);
  return
 }
 if(!stage||!w)return;
 const warm=s<53,late=room==='last',dream=room==='date'||room==='bird',cold=room==='return'||room==='copies';
 const local=(x,y,z)=>V.TransformCoordinates(vec(x,y,z),stage.getWorldMatrix());
 const mix=(a,b)=>a+(b-a)*w;
 const hit=local(room==='home'||late?-.65:0,1.58,-.53);
 follow.position.copyFrom(V.Lerp(follow.position,local(-1.15,3.78,-3.22),w));
 follow.direction.copyFrom(V.Lerp(follow.direction,hit.subtract(follow.position).normalize(),w).normalize());
 follow.intensity=mix(follow.intensity,late?8:room==='church'?53:24);
 follow.diffuse=C.Lerp(follow.diffuse,c(warm?'#ffddad':late?'#68ffd5':'#e1eafa'),w);
 keyLight.position.copyFrom(V.Lerp(keyLight.position,local(-2.5,3.45,-2.78),w));
 keyLight.diffuse=C.Lerp(keyLight.diffuse,c(warm?'#ff9d65':late?'#906e55':cold?'#2bdeed':'#4ab6ff'),w);
 keyLight.intensity=mix(keyLight.intensity,late?4:38);
 fill.position.copyFrom(local(2.88,2.85,-1.68));fill.diffuse=c(warm?'#638fff':late?'#44c8c0':cold?'#9d74ff':'#ff4653');fill.intensity=(late?6:24)*w;
 rim.position.copyFrom(V.Lerp(rim.position,local(0,3.3,1.15),w));
 rim.diffuse=C.Lerp(rim.diffuse,c(warm?'#ff6e24':late?'#62bec1':cold?'#37edff':'#ff234b'),w);
 rim.intensity=mix(rim.intensity,late?8:dream?20:25);
 ambient.intensity=mix(ambient.intensity,late?.27:.39);
 ambient.diffuse=C.Lerp(ambient.diffuse,c('#fff4ef'),w);
 scene.fogDensity=mix(scene.fogDensity,dream?.016:late?.031:.033);
}
// Center x, height, end distance, lens, total lateral travel.
const shots={
 evolution:[.12,1.54,6.06,.916,1.6],home:[-.72,1.24,4.79,.87,1.04],
 pc:[-.72,1.24,4.42,.87,1.04],bird:[0,1.71,4.93,.77,2.36],
 date:[0,1.76,2.98,.70,2.36],lift:[-.31,1.47,5.02,.87,.85],
 church:[0,2.21,6.51,1.03,2.21],bell:[0,1.73,4.37,.88,1.7],
 return:[0,1.76,3.45,.75,2.36],hands:[0,1.55,5.03,.91,1.67],
 copies:[0,1.67,5.7,1.04,2.36],vale:[0,1.98,4.83,1.01,1.43],
 control:[0,1.75,4.91,.96,1.46],last:[-.595,1.33,4.76,.819,1.13],
 final:[-.14,1.52,3.03,.73,.58]
};
function directShot(s,i,w,v){
 const q=stages[i],room=beats[i][3],shot=shots[room];
 if(!q||!shot||!w||mode!=='ride'||reduced)return;
 let [x,y,distEnd,lens,travel]=shot,start=beats[i][0],u=(s-start)/(beats[i+1][0]-start),e=smooth(u);
 const local=(x,y,z)=>V.TransformCoordinates(vec(x,y,z),q.getWorldMatrix());
 const side=beats[i][2],pair=room==='date'||room==='return',lift=room==='lift',final=room==='final';
 const lower=lift?.84*ramp(s,49.15,50.25)*(1-ramp(s,51,52.25)):0;
 const dz=final?ramp(s,205,207):e;
 if(room==='evolution'){let push=ramp(s,2.8,4.8)*(1-ramp(s,6.61,8.24));lens-=.297*push;y+=.24*push}
 if(room==='return'){const close=ramp(s,100.26,102.4);x+=.766*close;y+=.185*close;travel*=1-close;lens-=.342*close}
 if(room==='vale'){const close=ramp(s,130.63,132.45)*(1-ramp(s,133.83,135.43));lens-=.34*close;travel*=1-close;y-=.65*ramp(s,136.67,138.11)}
 if(room==='last'){let tv=ramp(s,198.54,201.89)*(1-ramp(s,203.32,204.28));lens-=.282*tv;x+=.48*tv;y+=.157*tv}
 if(room==='return'||room==='date')lens*=1-.22*e;
 if(room==='pc'||room==='home'){x=-.72+.41*ramp(s,17.3,22.8);y=1.38}
 const aim=local(x,y+(pair?.23*e:0)-lower,room==='last'?-1.055:-.56);
 const delta=aim.subtract(v),blend=w;
 const yawTo=Math.atan2(delta.x,delta.z),pitchTo=-Math.atan2(delta.y,Math.hypot(delta.x,delta.z));
 cam.rotation.y+=(yawTo+yaw-cam.rotation.y)*blend;
 cam.rotation.x+=(pitchTo+pitch-cam.rotation.x)*blend;
 const aspect=engine.getAspectRatio(cam);
 const fit=Math.max(lens,2*Math.atan(Math.tan(lens/2)*1.6/Math.max(.83,aspect)));
 cam.fov+=(fit-cam.fov)*blend
}
function scenicFinish(p,type){
 const night=['date','bird','return'].includes(type),home=['home','pc','last'].includes(type),late=type==='last',blue=type==='return';
 const tech=['copies','control','hands'].includes(type);
 const glow=night&&!blue?flame:tech||blue?ice:lightMaterial;
 for(let j=-15;j<=15;j++)box('polished floorboard',j*.288,-.014,0,.285,.023,4.89,wood,p);
 for(const k of [-1,1]){
  if(k===1)for(let j=0;j<3;j++)box('stage lip',0,-.07-j*.14,-2.465,9,.018,.03,j===0?glow:gold,p);
  if(night){
   for(let j=0;j<11;j++)cyl('scallop',k*(2.36+j*.153),2.53,1.53-j*.13,.335,5.1,velvet,p);
   cyl('side light rail',k*2.34,2.56,1.34,.08,5.12,gold,p);
   for(let j=0;j<26;j++)bulb('footlight',k*2.34,j*.19,1.28,.062,.062,.062,glow,p)
  }
  if(home){
   box('seat cushion',2.81+k*.445,.857,.58,.869,.21,1.02,velvet,p);
   for(let j=0;j<4;j++)sphere('tuft',2.81+k*(.126+j*.234),1.206,1.08,.057,.057,.051,gold,p);
   if(k===1)for(let j=0;j<3;j++)box('moulding',0,.157+j*.052,2.01,8.7,.027,.044,gold,p)
  }
  if(tech||type==='lift'){
   for(let j=0;j<4;j++){
    let x=k*(2.55+j*.139);
    rod('conduit',vec(x,.1,1.3),vec(x,4.3,1.3),.092,j===1?gold:metal,p);
    for(let n=0;n<4;n++)cyl('sleeve',x,.3+n*.98,1.3,.118,.076,black,p);
   }
   for(let j=0;j<6;j++){
    box('power bus',k*2.76,.24+j*.58,1.23,.65,.19,.1,black,p);
    for(let n=-2;n<=2;n++)bulb('fuse',k*2.76+n*.099,.24+j*.58,1.16,.052,.052,.052,(n+j)%3?glow:ruby,p)
   }
  }
 }
 if(home){
  // A second place setting is still waiting in the darkened apartment.
  cyl('pedestal',2.32,.29,-.89,.184,.58,gold,p);
  cyl('coffee table',2.32,.617,-.89,1.31,.079,wood,p);
  for(let j=0;j<(late?2:1);j++){
   let x=2.04+.56*j;
   cyl('saucer',x,.665,-.92,.37,.025,porcelain,p);
   cyl('coffee cup',x,.75,-.92,.195,.157,porcelain,p,.142);
   cyl('coffee',x,.83,-.92,.17,.005,black,p);
   ring(p,x+.104,.764,-.92,.046,.02,porcelain)
  }
  for(let j=0;j<4;j++)box('cornice',0,3.6+j*.078,1.96,8.8,.044,.147,wood,p)
 }
 if(night){
  ring(p,0,1.85,1.84,1.89,.023,glow);
  for(let j=0;j<122;j++)bulb('star',Math.sin(127.24*j)*3.6,2.54+Math.sin(j*1.47)*2.48,2.01,.008+(j%6)*.003,0,0,glow,p)
 }
}
function elevatorPanel(q,k){
 const panel=pivot('brass lift door',k*1.68,0,-1.06,q);
 box('door',0,1.55,0,1.68,3.1,.12,metal,panel);
 box('inlay',0,1.55,-.069,1.42,2.86,.028,black,panel);
 for(let j=-3;j<=3;j++)box('fluting',j*.196,1.55,-.093,.049,2.8,.028,gold,panel);
 for(let j=0;j<4;j++)tube("sunburst",Array.from({length:21},(_,i)=>{let r=.28+j*.092,a=PI*i/20;return vec(k*(r*Math.sin(a)-.84),1.53+r*Math.cos(a),-.12)}),.012,gold,panel);
 box('seam',-k*.82,1.55,-.096,.035,3.06,.039,flame,panel);
 combineNode(panel);return panel
}
function handMechanism(h,k){
 // Fingers are nested sleeves with separate ceramic tips and pin joints.
 for(let j=-2;j<=2;j++){
  const thumb=j===-2*k,base=vec(j*.171,thumb?1.18:1.5,0);
  const knuckle=vec(j*.256,thumb?1.55:2.03-j*j*.058,-.043);
  const mid=vec(j*.32,thumb?1.86:2.58-j*j*.094,-.086);
  const end=vec(j*.34,thumb?2.05:2.96-j*j*.117,-.219);
  rod('first phalanx',base,knuckle,.165,metal,h);
  rod('second phalanx',knuckle,mid,.142,gold,h);
  rod('terminal phalanx',mid,end,.131,porcelain,h);
  for(const point of [knuckle,mid]){
   sphere('bearing',point.x,point.y,point.z,.193,.193,.193,black,h);
   sphere('pin',point.x,point.y,point.z-.078,.111,.111,.058,gold,h)
  }
  sphere('tip',end.x,end.y,end.z,.131,.135,.132,porcelain,h);
  rod('tendon',vec(j*.068,1,-.225),vec(base.x,base.y,-.17),.022,gold,h)
 }
 cyl('piston',0,.15,0,.434,1.17,metal,h);
 for(let j=0;j<5;j++)cyl('compression ring',0,.3+.087*j,0,.55,.046,gold,h);
 ring(h,0,1.19,-.223,.212,.036,gold);
 sphere('recess',0,1.19,-.221,.393,.393,.073,black,h);
 sphere('sensor',0,1.19,-.252,.189,.189,.07,ruby,h)
}
function coachTrim(p){
 for(let k of [-1,1]){
  for(let j=0;j<3;j++)box('front stripe',k*.526,-.866-.11*j,1.028,.594,.022,.028,gold,p);
  let lens=pivot('reflector',k*.671,-.936,1.051,p);
  ring(lens,0,0,0,.124,.043,gold);
  sphere('headlamp',0,0,.008,.214,.214,.088,flame,lens);
  for(let m of lens.getChildMeshes())m.setParent(p);
  lens.dispose();
  rod('guard return',vec(k*.8,-.51,.91),vec(k*.8,-.97,.91),.067,gold,p);
  for(let j=0;j<5;j++)sphere('upholstery tack',.407*k,.049+j*.113,-.19,.034,.034,.03,gold,p)
 }
 box('bumper',0,-1.196,1.065,1.88,.105,.108,metal,p);
 box('bumper inlay',0,-1.185,1.126,1.76,.023,.016,gold,p);
 box('cladding',0,-.97,1.047,.674,.337,.071,black,p);
 for(let j=-4;j<=4;j++)box('chrome',j*.069,-.972,1.092,.036,.28,.041,gold,p)
}
// The lower web tracks pitch and roll independently at each end of a rail
// segment. Batch it with the track so it costs no per-frame animation work.
function trestle(p,z,a,b,right,up,next,fast){
 const low=a.subtract(up.scale(.58)),far=b.subtract(next.up.scale(.58));
 const lamp=z<74?flame:z<278?ice:ruby;
 for(const k of [-1,1]){
  const base=low.add(right.scale(.43*k)),end=far.add(next.right.scale(.43*k));
  rod('lower chord',base,end,.129,metal,p);
  rod('lattice',base,(z%2?a:b).add((z%2?right:next.right).scale(.74*k)),.072,gold,p);
  if(!fast)continue;
  const edge=a.add(right.scale(1.28*k)),nxt=b.add(next.right.scale(1.28*k));
  rod('outer girder',edge,nxt,.15,metal,p);
  rod('brace',base,edge,.074,metal,p);
  if(z%2===0){
   const post=edge.add(up.scale(fast?.61:.32));
   rod('stanchion',edge,post,.117,gold,p);
   rod('signal',post,post.add(up.scale(.14)),.128,lamp,p)
  }
 }
 if(z>=75&&z<110&&z%3===0){
  const L=low.subtract(right.scale(3.21)),R=low.add(right.scale(3.21));
  rod('crosshead',L,R,.21,metal,p);
  for(const k of [-1,1]){
   const anchor=k<0?L:R,top=anchor.add(up.scale(5.8));
   rod('cage',anchor,top,.167,metal,p);
   rod('gauge',anchor.add(up.scale(.36)),anchor.add(up.scale(2.12)),.186,ice,p);
   rod('pendant',top,top.subtract(right.scale(k*1.08)),.155,gold,p);
   rod('strip lamp',top.subtract(right.scale(k*.18)).subtract(up.scale(.13)),top.subtract(right.scale(k*1.02)).subtract(up.scale(.13)),.081,flame,p)
  }
 }
}

// One continuous push to their hands followed by a crane away from the stage.
function lastShot(s,w,v){
 const stage=stages[20],world=stage.getWorldMatrix();
 const tight=ramp(s,207.37,211.38),wide=ramp(s,212.9,216.65);
 const x=.06+1.96*tight-1.18*wide;
 const from=vec(x+.43*(1-tight),1.61+.36*tight+5.26*wide,-6.47+3.35*tight-10.26*wide);
 const to=vec(x,1.435+.412*tight+2.32*wide,wide*3);
 const dir=V.TransformNormal(to.subtract(from),world).normalize();
 cam.position.copyFrom(V.Lerp(v,V.TransformCoordinates(from,world),w));
 cam.rotation.set((-Math.asin(dir.y))*w+pitch,Math.atan2(dir.x,dir.z)*w+yaw,0);
 const lens=.866-.157*tight+.194*wide;
 cam.fov+=(Math.max(lens,2*Math.atan(Math.tan(lens/2)*1.57/Math.max(.81,engine.getAspectRatio(cam))))-cam.fov)*w;
 scene.fogDensity=.025;scene.fogColor=c('#130d1b');
 ambient.intensity=.68+.43*wide;ambient.diffuse=c('#fce3cd');
 follow.position.copyFrom(V.TransformCoordinates(vec(1,4.1,-2.78),world));
 follow.direction.copyFrom(V.TransformCoordinates(vec(2,1.76,0),world).subtract(follow.position).normalize());
 follow.diffuse=c('#ffd19a');follow.intensity=41;
 keyLight.position.copyFrom(V.TransformCoordinates(vec(-1.4,3.4,-2.73),world));
 keyLight.diffuse=c('#ffa67c');keyLight.intensity=28;
 rim.intensity=27;rim.diffuse=c('#6fd7ed')
}
