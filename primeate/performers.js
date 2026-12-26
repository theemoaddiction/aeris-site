/* Original articulated performer models for Please Remain Civilized, v0.2.
   Coordinates: local +Z is forward, Y is vertical. Separate moving assemblies
   are retained; fixed parts are combined into material batches. */
const actorMaterials={};
function actorMat(key,color,rough=.65,metallic=0){
  if(!actorMaterials[key])actorMaterials[key]=mat(key,color,metallic,rough);
  return actorMaterials[key];
}
function actorPalette(kind,index){
  const improved=kind==='replica',work=kind==='suit'||kind==='shirt'||kind==='vale',show=kind==='iris'||improved,dress=kind==='dress',female=show||dress;
  const aged=kind==='mechanic'||index===39||index>=40;
  const color=aged?'#b9b1a0':female?'#e0bbab':'#c6a48b';
  const tone=aged?'old':female?'painted':'warm';
  if(improved)return {...actorPalette('iris',3),improved:true,hair:porcelain,hairHighlight:metal,skin:porcelain,costume:actorMat('gloss uniform','#fff4df',.29),ivory:porcelain};
  return {female,work,aged,show,dress,skin:actorMat('wax shell '+tone,color,.48,.02),
    lips:actorMat('painted mouth '+tone,aged?'#51443c':female?'#7d303b':'#785750',.52),
    eyeliner:actorMat('socket shadow '+tone,aged?'#4e4642':female?'#493333':'#775c51',.79),
    hair:actorMat('lacquered wig '+(female&&index%3===0?'auburn':'dark'),female&&index%3===0?'#543024':'#221b1a',.48),
    hairHighlight:actorMat('wig comb '+(female&&index%3===0?'auburn':'dark'),female&&index%3===0?'#754832':'#3d2e27',.57),
    costume:work?actorMat('service cotton','#75b3d3',.82):show?actorMat('oilcloth','#18736e',.74):dress?actorMat('old plum wool','#482e43',.84):kind==='vale'?actorMat('ivory dinner jacket','#eee0bb',.53):kind==='bare'?actorMat('museum linen','#9a8266',.92):aged?metal:actorMat('charcoal wool','#292b31',.89),
    trim:actorMat('black binding','#1a1718',.65),
    stockings:actorMat('smoke stockings','#4f4544',.9),
    ivory:actorMat('old collar linen','#cfc1a7',.83),
    crack:actorMat('old porcelain hairline','#685b51',.9)
  };
}
function profileAt(p,y){
  let i=0;while(i<p.length-2&&p[i+1][0]<y)i++;
  let a=p[i],b=p[i+1],u=Math.max(0,Math.min(1,(y-a[0])/(b[0]-a[0])));
  // Cubic interpolation keeps the surface continuous across adjoining rings.
  let out=[];
  for(let j=1;j<a.length;j++){
    let q0=p[Math.max(0,i-1)][j],q1=a[j],q2=b[j],q3=p[Math.min(p.length-1,i+2)][j];
    let y0=p[Math.max(0,i-1)][0],y1=a[0],y2=b[0],y3=p[Math.min(p.length-1,i+2)][0];
    let m1=(q2-q0)/Math.max(.00001,y2-y0)*(y2-y1),m2=(q3-q1)/Math.max(.00001,y3-y1)*(y2-y1);
    out.push((2*u*u*u-3*u*u+1)*q1+(u*u*u-2*u*u+u)*m1+(-2*u*u*u+3*u*u)*q2+(u*u*u-u*u)*m2);
  }
  return out;
}
function wrapMesh(name,parent,material,p,minY,maxY,sides=24,rows=22,modifier=null){
  let positions=[],indices=[],uvs=[],normals=[];
  for(let j=0;j<=rows;j++){
    let y=minY+(maxY-minY)*j/rows, [rx,rz,cz]=profileAt(p,y);rx=Math.max(.0003,rx);rz=Math.max(.0003,rz);
    for(let i=0;i<=sides;i++){
      let a=-Math.PI+i*2*Math.PI/sides,x=Math.sin(a)*rx,z=Math.cos(a)*rz+cz;
      if(modifier){let v=modifier(x,y,z,a);x=v[0];z=v[1];}
      positions.push(x,y,z);uvs.push(i/sides,(y-minY)/(maxY-minY));
      if(i<sides&&j<rows){let q=j*(sides+1)+i;indices.push(q,q+sides+1,q+1,q+1,q+sides+1,q+sides+2);}
    }
  }
  B.VertexData.ComputeNormals(positions,indices,normals);
  let mesh=new B.Mesh(name,scene),data=new B.VertexData();data.positions=positions;data.indices=indices;data.normals=normals;data.uvs=uvs;data.applyToMesh(mesh);mesh.material=material;mesh.parent=parent;return mesh;
}
const gauss=(x,y,sx,sy,cx,cy)=>Math.exp(-(((x-cx)/sx)**2)-(((y-cy)/sy)**2));
function facePosition(p,x,y,z,a){
  if(Math.cos(a)<0)return [x,z];
  let f=Math.pow(Math.cos(a),.75), ax=Math.abs(x);
  let d=.023*gauss(ax,y,.067,.042,.092,.377) // cheekbones
    -.034*gauss(ax,y,.047,.031,.078,.411) // recessed orbit
    +.019*gauss(ax,y,.060,.022,.080,.450) // brow bone
    +.043*gauss(x,y,.026,.088,0,.386) // nose bridge
    +.058*gauss(x,y,.034,.034,0,.345) // tip
    +.018*gauss(ax,y,.026,.023,.037,.327) // nostril wings
    -.010*gauss(ax,y,.018,.017,.035,.312)
    +.017*gauss(x,y,.073,.025,0,.279) // mouth ridge
    -.012*gauss(ax,y,.024,.062,.095,.298)
    +.016*gauss(x,y,.06,.034,0,.183);
  return [x,z+d*f];
}
const headProfile=[[.118,.018,.025,.015],[.137,.073,.067,.012],[.17,.110,.102,.003],[.221,.132,.122,-.002],[.267,.143,.129,-.004],[.333,.157,.138,-.006],[.393,.162,.138,-.015],[.445,.163,.139,-.027],[.497,.155,.136,-.034],[.552,.127,.111,-.035],[.591,.075,.071,-.037],[.609,.002,.002,-.037]];
function surfacePoint(x,y){
  let [rx,rz,cz]=profileAt(headProfile,y),a=Math.asin(Math.max(-.985,Math.min(.985,x/rx)));
  return vec(x,y,facePosition(headProfile,x,y,Math.cos(a)*rz+cz,a)[1]);
}
function tube(name,points,r,material,parent,tess=7){
  let m=B.MeshBuilder.CreateTube(name,{path:points,radius:r,tessellation:tess,cap:B.Mesh.CAP_ALL},scene);m.material=material;m.parent=parent;return m;
}
function seam(name,coords,r,material,parent,offset=.0015){
  return tube(name,coords.map(([x,y])=>{let p=surfacePoint(x,y);p.z+=offset;return p}),r,material,parent,5);
}
function strip(name,p,matl,parent){
  // Thin custom two-sided fabric or enamel piece from a polygon fan.
  let a=new B.Mesh(name,scene),d=new B.VertexData(),pos=[],ind=[],norm=[],uv=[];
  for(let i=0;i<p.length;i++){pos.push(...p[i]);uv.push(i%2,Math.floor(i/2)%2);if(i>=2)ind.push(0,i-1,i,0,i,i-1);}
  for(let j=0;j<p.length;j++)norm.push(0,0,1);d.positions=pos;d.indices=ind;d.normals=norm;d.uvs=uv;d.applyToMesh(a);a.material=matl;a.parent=parent;return a;
}
function faceTexture(pal,variant){
  const key='ceramic glaze '+(pal.aged?'damaged':pal.female?'rouge':'wax')+' '+variant;
  if(actorMaterials[key])return actorMaterials[key];
  let m=mat(key,'#ffffff',.035,.44),tex=new B.DynamicTexture(key,{width:512,height:512},scene,false),g=tex.getContext();
  g.fillStyle=pal.aged?'#b9b0a0':pal.female?'#dcb6a8':'#c6aa96';g.fillRect(0,0,512,512);
  let rand=(()=>{let s=41+variant*872;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}})();
  function stain(x,y,r,col){const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,col);grad.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);}
  // Babylon dynamic textures use a vertically inverted image source; both sides
  // receive surface wear regardless of camera direction.
  for(let k=0;k<28;k++)stain(rand()*512,rand()*512,8+rand()*34,pal.aged?'rgba(61,46,30,.19)':'rgba(89,56,40,.075)');
  for(let k=0;k<9000;k++){g.fillStyle=rand()>.55?'rgba(255,239,218,.045)':'rgba(42,29,26,.049)';g.fillRect(rand()*512,rand()*512,.55+rand()*1.6,.55+rand()*1.6)}
  for(let k=0;k<(pal.aged?23:8);k++){
    let x=rand()*512,y=rand()*512;g.strokeStyle=pal.aged?'rgba(45,38,31,.4)':'rgba(65,47,41,.23)';g.lineWidth=.6+rand()*.8;g.beginPath();g.moveTo(x,y);
    for(let j=0;j<5;j++){x+=(rand()-.5)*19;y+=(rand()-.22)*14;g.lineTo(x,y);}g.stroke();
  }
  if(!pal.aged)for(let k of [-1,1]){
    // Split UV charts on the chin and mask. Keep the blush on the cheek.
    let x=256+k*55;
    let rouge=g.createRadialGradient(x,348,1,x,348,33);
    rouge.addColorStop(0,pal.female?'#ae243478':'#aa504533');rouge.addColorStop(1,'#b0434200');
    g.fillStyle=rouge;g.fillRect(x-34,314,68,68);
  }
  tex.update();m.albedoTexture=tex;actorMaterials[key]=m;return m;
}
function sculptHead(head,pal,index,detached=false){
  let glaze=pal.improved?pal.skin:faceTexture(pal,index%3);
  const jawy=.257;
  let skull=wrapMesh('sculpted upper ceramic shell',head,glaze,headProfile,jawy,.609,48,34,(x,y,z,a)=>facePosition(headProfile,x,y,z,a));
  let jaw=pivot('separate porcelain jaw',0,jawy,-.006,head);
  let lower=wrapMesh('fitted chin and lower lip',jaw,glaze,headProfile,.118,jawy-.004,48,14,(x,y,z,a)=>facePosition(headProfile,x,y,z,a));lower.position.y=-jawy;lower.position.z=.006;
  // An actual mechanical cavity behind the mask gap, rather than a painted smile.
  let mouth=surfacePoint(0,jawy);let dark=actorMat('dark mouth cavity','#231718',.91);
  sphere('recessed mouth cavity',0,jawy-.004,mouth.z-.014,.133,.027,.038,dark,head);
  let lipUpper=[[-.055,.261],[-.029,.267],[0,.264],[.029,.267],[.055,.261]];
  seam('upper painted lip',lipUpper,.005,pal.lips,head,.004);
  let lipPts=[[-.052,.249],[-.024,.245],[0,.244],[.024,.245],[.052,.249]].map(([x,y])=>{let q=surfacePoint(x,y);return vec(q.x,q.y-jawy,q.z+.011);});
  tube('lower painted lip',lipPts,.005,pal.lips,jaw,7);
  for(let x of [-.043,-.026,-.009,.009,.026,.043]){let tooth=box('individual porcelain tooth',x,.252,mouth.z+.002,.014,.011,.009,porcelain,head);tooth.rotation.z=x*.5;}
  for(let x of [-.029,.029]){let n=surfacePoint(x,.317);sphere('nostril',n.x,n.y,n.z+.002,.018,.010,.004,dark,head);}
  const eyeballs=[],lids=[];
  for(let s of [-1,1]){
    let x=s*.078,y=.411, p=surfacePoint(x,y);
    let shadow=pal.eyeliner;
    sphere('inset almond socket',x,y,p.z+.004,.099,.047,.028,shadow,head);
    let eyeWhite=actorMat('aged enamel sclera','#cabfa7',.25);
    sphere('enamel eye',x,y,p.z+.011,.077,.033,.030,eyeWhite,head);
    let eye=pivot('servo eye axis',x,y,p.z+.026,head);
    let iris=actorMat('iris '+(index%3),['#424b43','#6c5a3a','#4b5458'][index%3],.36);
    sphere('colored iris',0,0,0,.031,.031,.009,iris,eye);
    sphere('dark pupil',0,0,.005,.013,.014,.006,black,eye);
    sphere('glass catchlight',-.004,.006,.009,.007,.007,.004,flame,eye);eyeballs.push(eye);
    // Profile follows the almond eye, with separate movable eyelid.
    let outer=x+s*.047,inner=x-s*.039;
    let pts=[[inner,y+.001],[x-s*.018,y+.016],[x+s*.018,y+.018],[outer,y+.004]];
    let lid=pivot('eyelid',0,0,0,head);
    tube('upper lid',pts.map(([xx,yy])=>vec(xx,yy,p.z+.025-.010*Math.abs(xx-x)/.048)),pal.female?.006:.004,shadow,lid,7);
    tube('lower lid',[[inner,y-.002],[x-s*.018,y-.017],[x+s*.019,y-.015],[outer,y+.004]].map(([xx,yy])=>vec(xx,yy,p.z+.023-.01*Math.abs(xx-x)/.05)),.004,pal.skin,head,6);
    lids.push(lid);
    seam('arched painted brow',[[inner-.004*s,.454],[x-s*.012,.465],[x+s*.019,.462],[outer,.448]],pal.female?.005:.008,pal.hair,head,.0035);
    let ear=sphere('shaped ceramic ear',s*.154,.339,-.013,.043,.095,.057,pal.skin,head);ear.rotation.z=s*.12;
    sphere('ear inner',s*.168,.34,.011,.021,.048,.022,pal.eyeliner,head);
    if(pal.female){sphere('brass earring stud',s*.167,.300,.001,.020,.020,.020,gold,head);}
  }
  if(!pal.aged){
    // Fitted wig cap; raised curls or comb lines give it a sculpted 1950s surface.
    let hairP=[[.385,.153,.142,-.047],[.445,.167,.155,-.036],[.495,.172,.159,-.040],[.551,.151,.139,-.043],[.600,.103,.105,-.045],[.632,.009,.01,-.040]];
    wrapMesh('sculpted lacquer wig',head,pal.hair,hairP,.385,.632,36,18,(x,y,z,a)=>{
      let front=Math.max(0,Math.cos(a));let lift=front*front*(pal.work?.115:.055);return [x,z-lift];
    });
    // The cap's low front edge is intentionally swept back behind the eye area.
    if(pal.female){
      for(let j=0;j<6;j++){let a=j*Math.PI*2/6;let roll=sphere('finger wave',Math.sin(a)*.105,.577+Math.cos(a)*.021,-.025+Math.cos(a)*.072,.108,.096,.16,pal.hair,head);roll.rotation.y=a}
      for(let s of [-1,1]){let curl=sphere('side wave',s*.143,.443,-.033,.065,.164,.115,pal.hair,head);curl.rotation.z=s*.19}
    }else if(!pal.work){for(let j=0;j<6;j++){let xx=(j-2.5)*.044;tube('combed hair ridge',[vec(xx,.524,.069),vec(xx*.9+.018,.574,.032),vec(xx*.6+.024,.601,-.029),vec(xx*.8,.570,-.112)],.008,pal.hairHighlight,head,5);}}
  }else{
    // The maintenance model has an uncovered rear chassis.
    let panel=sphere('exposed rear cranial plate',0,.421,-.105,.254,.32,.20,metal,head);
    for(let s of [-1,1]){rod('cranial actuator',vec(s*.12,.20,-.067),vec(s*.12,.46,-.163),.022,gold,head);for(let i=0;i<3;i++){let yy=.29+i*.065;sphere('temple screw',s*.147,yy,-.037,.020,.019,.020,metal,head)}}
    tube('red actuator cable',[vec(-.09,.21,-.12),vec(-.12,.37,-.18),vec(.03,.48,-.19),vec(.10,.52,-.14)],.008,pal.lips,head,6);
  }
  // Distinct deliberate fractures, small enough to read as ceramic rather than wounds.
  if(index%3===0||pal.aged){
    seam('temple glaze fracture',[[.116,.486],[.099,.471],[.115,.452],[.102,.433],[.125,.416]],.0015,pal.crack,head);
    seam('temple branch',[[.115,.452],[.138,.458],[.145,.445]],.001,pal.crack,head);
    seam('cheek hairline',[[-.130,.354],[-.107,.342],[-.115,.319],[-.096,.306]],.0014,pal.crack,head);
  }
  if(pal.aged)seam('nose shell hairline',[[.012,.501],[-.007,.486],[.003,.456],[-.009,.433],[.004,.415]],.0018,pal.crack,head);
  return {jaw,eyeballs,lids};
}
function combineNode(node){
  // Bake each non-moving component into one mesh per material, preserving the
  // local coordinate system of the animated parent.
  let groups=new Map();
  for(let mesh of node.getChildMeshes(true)){
    if(mesh.dynamicPart||mesh.parent!==node||mesh.material===contactMat||!mesh.material||!mesh.getIndices())continue;
    let a=groups.get(mesh.material)||[];a.push(mesh);groups.set(mesh.material,a);
  }
  let inv=node.computeWorldMatrix(true).clone().invert();
  for(let [material,meshes] of groups){
    if(meshes.length<2)continue;
    let positions=[],normals=[],uvs=[],indices=[];
    for(let m of meshes){
      let v=m.getVerticesData(B.VertexBuffer.PositionKind),n=m.getVerticesData(B.VertexBuffer.NormalKind),uv=m.getVerticesData(B.VertexBuffer.UVKind),ind=m.getIndices();
      if(!v||!n||!ind)continue;
      let tf=m.computeWorldMatrix(true).multiply(inv),nt=tf.clone().invert().transpose(),base=positions.length/3;
      for(let i=0;i<v.length;i+=3){
        let q=V.TransformCoordinates(vec(v[i],v[i+1],v[i+2]),tf),r=V.TransformNormal(vec(n[i],n[i+1],n[i+2]),nt).normalize();
        positions.push(q.x,q.y,q.z);normals.push(r.x,r.y,r.z);uvs.push(uv?uv[i/3*2]:0,uv?uv[i/3*2+1]:0);
      }
      for(let i of ind)indices.push(i+base);
      m.dispose(false,false);
    }
    if(!positions.length)continue;
    let m=new B.Mesh(node.name+' · '+material.name,scene),d=new B.VertexData();d.positions=positions;d.normals=normals;d.uvs=uvs;d.indices=indices;d.applyToMesh(m);m.material=material;m.parent=node;
  }
}
function fixtureBolt(x,y,z,parent,scale=1){
  let s=sphere('slotted fastener',x,y,z,.030*scale,.030*scale,.013*scale,metal,parent);
  box('slot',x,y,z+.007*scale,.017*scale,.004*scale,.004*scale,black,parent);
}
function mechanicalJoint(n,root,r){
  sphere(n+' bearing',0,0,0,r*2,r*2,r*2,joint,root);
  for(let s of [-1,1]){let q=cyl(n+' hinge cap',s*r*.80,0,0,r*1.22,r*.38,metal,root);q.rotation.z=Math.PI/2;}
  fixtureBolt(0,0,r*.92,root,.75);
}
function contactShadow(root){
  if(!contactMat){let tx=new B.DynamicTexture('contact shade',{width:128,height:128},scene,false);let ctx=tx.getContext(),g=ctx.createRadialGradient(64,64,2,64,64,62);g.addColorStop(0,'rgba(0,0,0,.7)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,128,128);tx.update();tx.hasAlpha=true;contactMat=new B.StandardMaterial('contact shadows',scene);contactMat.diffuseTexture=tx;contactMat.useAlphaFromDiffuseTexture=true;contactMat.disableLighting=true;contactMat.backFaceCulling=false;}
  let sh=B.MeshBuilder.CreateGround('contact shade',{width:.98,height:.8},scene);sh.material=contactMat;sh.position.set(0,.018,0);sh.parent=root;
}
function makePerformer(x,y,z,ry,kind='suit',scale=1,index=0){
  let pal=actorPalette(kind,index),root=pivot('PERFORMER '+String(index).padStart(2,'0'),x,y,z);
  root.rotation.y=ry;root.scaling.setAll(scale*.91);
  if(index<24)contactShadow(root);
  let hip=pivot('pelvic assembly',0,1.09,0,root);
  let torso=pivot('spinal bearing',0,.11,0,hip);
  let pelvisP=[[-.18,.095,.083,0],[-.12,.218,.128,0],[0,.243,.145,-.005],[.13,.205,.119,-.009],[.17,.13,.09,-.008]];
  if(pal.aged){
    // Exposed pelvis carriage, machined parts and articulated wiring.
    box('pelvic carriage',0,0,0,.32,.16,.19,metal,hip);for(let s of [-1,1])rod('pelvic coupling',vec(s*.1,.02,0),vec(s*.18,-.13,0),.075,gold,hip);
  }else wrapMesh('fitted pelvis shell',hip,pal.work?pal.trim:pal.costume,pelvisP,-.18,.17,24,16);
  const fem=pal.female;
  let torsoP=fem?[[.02,.180,.115,0],[.14,.164,.112,0],[.25,.151,.119,0],[.35,.207,.147,.014],[.43,.235,.143,.012],[.51,.259,.11,-.01],[.57,.198,.083,-.015],[.61,.105,.065,-.01]]:[[.0,.20,.125,0],[.13,.222,.123,0],[.29,.246,.132,0],[.43,.294,.143,0],[.51,.278,.12,-.01],[.57,.20,.098,-.014],[.61,.105,.071,-.012]];
  if(pal.aged){
    rod('central steel spine',vec(0,0,-.035),vec(0,.60,-.045),.092,metal,torso);
    for(let j=0;j<5;j++){let yy=.14+j*.081;let w=.145+j*.015;let q=B.MeshBuilder.CreateTorus('rib cage assembly',{diameter:1,thickness:.075,tessellation:24},scene);q.scaling.set(w*2,.035,.25);q.position.set(0,yy,0);q.parent=torso;q.material=metal;}
    for(let s of [-1,1]){rod('hydraulic control rod',vec(s*.11,.04,.03),vec(s*.188,.5,.02),.032,gold,torso);tube('bundled electrical loom',[vec(s*.078,.03,.056),vec(s*.19,.2,.106),vec(s*.14,.38,.099),vec(s*.24,.51,-.03)],.012,pal.lips,torso,7);}
    box('serial plate',0,.28,.132,.18,.10,.019,gold,torso);for(let s of [-1,1])fixtureBolt(s*.066,.28,.145,torso);
  }else{
    if(pal.show&&irisModel.ready)irisModel.attach(torso,pal.improved,'torso');
    else wrapMesh('tailored torso shell',torso,pal.costume,torsoP,torsoP[0][0],.61,32,25);
    // Collar and neckline cutouts are made as shaped enamel insets, not spheres.
    if(pal.dress){
      strip('porcelain decolletage',[[0,.60,.070],[-.105,.57,.10],[-.17,.49,.092],[0,.40,.169],[.17,.49,.092],[.105,.57,.10]],pal.skin,torso);
      tube('costume neckline',[vec(-.17,.493,.104),vec(-.105,.445,.145),vec(0,.405,.171),vec(.105,.445,.145),vec(.17,.493,.104)],.009,pal.trim,torso,7);
      for(let s of [-1,1]){
        tube('fitted bodice piping',[vec(s*.115,.41,.149),vec(s*.10,.32,.149),vec(s*.075,.20,.125),vec(s*.10,.055,.114)],.0045,pal.show?gold:pal.trim,torso,5);
        tube('costume shoulder strap',[vec(s*.16,.48,.105),vec(s*.17,.545,.062),vec(s*.14,.58,-.05),vec(s*.15,.5,-.102)],.014,pal.show?gold:pal.costume,torso,6);
      }
      for(let j=0;j<5;j++)sphere('costume fastener',0,.095+j*.061,.13+(j*.007),.018,.018,.01,pal.show?gold:porcelain,torso);
    }else if(!pal.show){
      for(let s of [-1,1])tube('museum garment edge',[vec(s*.21,.39,.09),vec(s*.16,.45,.12),vec(s*.09,.50,.12)],.009,pal.ivory,torso,5);
    }
    let belt=wrapMesh('waist binding',torso,pal.trim,[[.045,.185,.128,0],[.075,.185,.128,0]],.045,.075,28,2);
    box('belt clasp',0,.060,.136,.068,.038,.021,gold,torso);
  }
  let head=pivot('gimbaled neck',0,.61,0,torso);head.scaling.setAll(.89);
  cyl('neck gimbal',0,.059,0,.121,.15,metal,head,.095);
  cyl('neck skin collar',0,.084,0,.141,.093,pal.skin,head,.13);
  const custom=pal.show&&irisModel.ready;
  let sculpt=custom?irisModel.face(head,pal.improved):sculptHead(head,pal,index);
  if(custom)head.scaling.setAll(.96);
  if(pal.show)workshopUniform(head,torso,hip,pal);
  const upgrade=pal.improved?enamelIris(head,torso,pal):null;
  if(pal.work)maintainer(head,torso,hip,pal,kind);
  if(kind==='vale')valeDetails(head,torso,root,pal);
  if(kind==='mechanic')bellDetails(head,torso);
  let arms=[],legs=[];
  for(let s of [-1,1]){
    let shoulder=pivot('shoulder servo',s*(fem?.257:.30),.51,-.012,torso);mechanicalJoint('shoulder',shoulder,.073);
    let upperP=[[-.418,.047,.048,0],[-.32,.074,.075,0],[-.19,.091,.089,0],[-.085,.087,.084,0],[-.015,.061,.064,0]];
    if(pal.aged){rod('upper arm piston',vec(0,-.035,0),vec(0,-.38,0),.06,metal,shoulder);tube('arm wiring',[vec(s*.027,-.02,.02),vec(s*.056,-.16,.015),vec(s*.04,-.37,.021)],.008,pal.lips,shoulder);}
    else if(custom)irisModel.attach(shoulder,pal.improved,'sleeve');
    else{wrapMesh('sleeve or ceramic upper arm',shoulder,(pal.show?pal.ivory:pal.costume),upperP,-.418,-.015,20,15);if(pal.work||pal.show)cyl('rolled cuff',0,-.329,0,.181,.098,pal.work?actorMat('rolled cotton','#aacddd'):pal.ivory,shoulder);else wrapMesh('sleeve cuff',shoulder,pal.trim,[[-.409,.052,.052,0],[-.374,.054,.054,0]],-.409,-.374,20,2);}
    let elbow=pivot('elbow lever',0,-.445,0,shoulder);mechanicalJoint('elbow',elbow,.053);
    let foreP=[[-.375,.039,.031,0],[-.29,.046,.041,0],[-.16,.069,.057,.005],[-.065,.064,.054,.004],[-.013,.044,.041,0]];
    if(pal.aged){rod('forearm housing',vec(0,-.02,0),vec(0,-.35,0),.055,metal,elbow);rod('secondary piston',vec(s*.027,-.06,-.018),vec(s*.027,-.34,-.018),.022,gold,elbow);}
    else wrapMesh('forearm shell',elbow,pal.work||pal.show||pal.dress||kind==='bare'?pal.skin:pal.costume,foreP,-.375,-.013,20,15);
    wrapMesh('wrist ring',elbow,pal.aged?gold:pal.show?pal.trim:pal.ivory,[[-.38,.044,.035,0],[-.35,.047,.038,0]],-.38,-.35,20,2);
    let hand=pivot('wrist',0,-.389,.004,elbow);
    sphere('narrow articulated palm',0,-.052,0,.105,.126,.053,pal.aged?metal:pal.skin,hand);
    if(!pal.aged){
      cyl('fluted cuff',0,-.348,0,.102,.019,gold,elbow);
      sphere('cuff jewel',0,-.349,.045,.03,.03,.02,pal.show?darkRed:pal.trim,elbow);
    }
    let digits=[];
    for(let j=0;j<4;j++){
      let xx=(j-1.5)*.025, len=[.082,.096,.092,.074][j];
      let finger=pivot('knuckle',xx,-.098,.007,hand);
      let fm=pal.aged?metal:pal.skin;
      rod('proximal finger',vec(0,0,0),vec(0,-len*.55,.003),.021,fm,finger);
      sphere('finger hinge',0,-len*.52,.003,.023,.022,.023,joint,finger);
      rod('distal finger',vec(0,-len*.55,.004),vec(0,-len,.017),.018,fm,finger);sphere('finger tip',0,-len,.017,.019,.023,.019,fm,finger);
      finger.rotation.z=(j-1.5)*.077;
      finger.rotation.x=-.12;
      digits.push(finger);
    }
    let thumb=pivot('opposed thumb',s*.045,-.036,.004,hand);thumb.rotation.z=s*.43;rod('thumb',vec(0,0,0),vec(0,-.074,.017),.025,pal.aged?metal:pal.skin,thumb);
    arms.push({shoulder,elbow,s,hand,digits});
    let thigh=pivot('hip bearing',s*.15,-.13,0,hip);mechanicalJoint('hip',thigh,.073);
    let legMat=pal.work?pal.trim:pal.dress?pal.skin:pal.costume;
    let thighP=[[-.452,.067,.066,0],[-.34,.092,.090,0],[-.18,.119,.109,0],[-.06,.116,.105,0],[-.01,.072,.074,0]];
    if(pal.aged){rod('femur piston',vec(0,0,0),vec(0,-.43,0),.08,metal,thigh);rod('exposed leg brace',vec(s*.053,-.10,.03),vec(s*.053,-.43,.03),.027,gold,thigh);}
    else wrapMesh('thigh costume',thigh,legMat,thighP,-.452,-.01,20,15);
    let knee=pivot('knee servo',0,-.477,0,thigh);mechanicalJoint('knee',knee,.067);
    let shinP=[[-.432,.046,.042,-.005],[-.34,.059,.057,-.006],[-.21,.080,.079,-.013],[-.085,.069,.068,0],[-.012,.055,.055,0]];
    if(pal.aged){rod('shin piston',vec(0,-.01,0),vec(0,-.42,0),.064,metal,knee);rod('lower brace',vec(s*.039,-.034,.02),vec(s*.035,-.40,.02),.023,gold,knee);}
    else wrapMesh('calf costume',knee,legMat,shinP,-.432,-.012,20,15);
    sphere('ankle bearing',0,-.426,-.005,.095,.091,.10,joint,knee);
    sphere('shoe upper',0,-.465,.052,.12,.104,.25,pal.trim,knee);
    box('heel',0,-.497,-.035,.075,.074,.069,pal.trim,knee);sphere('toe cap',0,-.480,.132,.118,.068,.134,pal.trim,knee);
    if(pal.work){
      cyl('boot',0,-.391,.004,.189,.18,joint,knee);
      sphere('steel toe',0,-.467,.082,.21,.132,.334,joint,knee);
      box('sole',0,-.522,.066,.213,.059,.354,black,knee)
    }
    legs.push({thigh,knee,s});
  }
  if(pal.work||kind==='vale'||pal.show){
    const coat=[[-.174,.284,.179,-.01],[-.12,.273,.17,-.008],[.03,.239,.155,0],[.17,.205,.138,0],[.26,.207,.131,0]];
    if(!pal.show&&!pal.work)wrapMesh('double vent jacket',hip,pal.costume,coat,-.174,.26,36,13);
    for(let k of [-1,1]){
      if(!pal.show)tube('pocket welt',[vec(k*.09,-.017,.15),vec(k*.167,-.028,.12),vec(k*.222,-.047,.08)],.012,pal.trim,hip);
      let leg=legs.find(a=>a.s===k);
      wrapMesh('pressed trouser',leg.thigh,pal.work?actorMat('work trousers','#203245',.81):pal.costume,[[-.475,.097,.096,0],[-.36,.107,.113,0],[-.09,.131,.132,0],[.031,.124,.129,0]],-.475,.031,20,9);
      wrapMesh('straight trouser',leg.knee,pal.work?actorMat('work trousers','#203245',.81):pal.costume,[[-.427,.097,.111,.017],[-.385,.103,.112,.012],[-.35,.088,.093,0],[-.17,.091,.094,0],[.01,.097,.097,0]],-.427,.01,20,9);
      cyl('turned cuff',0,-.404,.016,.211,.04,pal.trim,leg.knee);
    }
  }
  if(pal.dress){
    // Full, age-appropriate 1950s skirt, scalloped hem and fabric folds.
    let pr=[[-.42,.278,.205,0],[-.32,.264,.182,0],[-.16,.235,.157,0],[.0,.203,.129,0],[.10,.185,.116,0]];
    wrapMesh('pleated wool skirt',hip,pal.costume,pr,-.42,.10,48,20,(x,y,z,a)=>{let f=1+Math.sin(a*12)*.041*(1-(y+.42)/.52);return [x*f,z*f]});
    wrapMesh('skirt hem',hip,pal.trim,[[-.423,.279,.206,0],[-.410,.279,.206,0]],-.423,-.41,48,2);
  }
  if(![2,3,5,8,9,10,11,18,19,20,21,22,23,39].includes(index)){
    for(let ar of arms){
      for(let digit of ar.digits){digit.rotation.x=-.12;digit.computeWorldMatrix(true);for(let mesh of digit.getChildMeshes(true))mesh.setParent(ar.hand);digit.dispose();}
      ar.digits=[];
    }
  }
  const nodes=[root,hip,torso,head,sculpt.jaw,...arms.flatMap(a=>[a.shoulder,a.elbow,a.hand,...a.digits]),...legs.flatMap(a=>[a.thigh,a.knee])];
  for(let n of nodes)combineNode(n);
  figures.push({upgrade,root,hip,torso,head,jaw:sculpt.jaw,eyeballs:sculpt.eyeballs,lids:sculpt.lids,arms,legs,z,index,kind,ry,headYaw:0,headPitch:0});
  return root;
}
function spareMask(x,y,z,index){
  let r=pivot('retired mask '+index,x,y,z);r.scaling.setAll(.66);r.rotation.y=-Math.PI/2+(index%3-.9)*.4;let p=actorPalette('mechanic',index);let parts=sculptHead(r,p,index,true);combineNode(r);combineNode(parts.jaw);return r;
}
