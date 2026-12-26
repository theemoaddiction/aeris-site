// The service division. Patches face +Z in an actor's coordinate system.
function patchName(node,name,x,y,z,width){
 const face=art('embroidered '+name,384,144,(g,w,h)=>{
  g.fillStyle='#0c2634';g.fillRect(0,0,w,h);
  g.strokeStyle='#d4b988';g.lineWidth=6;g.setLineDash([9,5]);g.strokeRect(10,10,w-20,h-20);
  printOn(g,name,w/2,108,102,'#fff3c6',w-54)
 });
 const tag=flat(node,x,y,z,width,width*.375,face);tag.rotation.y=PI;return tag
}
function serviceKey(p,x,y,z,size){
 const key=pivot('square maintenance key',x,y,z,p);key.scaling.setAll(size);
 ring(key,0,0,0,.033,.012,gold);
 box('shaft',0,-.089,0,.017,.123,.014,gold,key);
 for(let j=0;j<2;j++)box('ward',.011,-.143+j*.029,0,.041,.015,.016,gold,key);
 combineNode(key);return key
}
function maintainer(head,torso,hip,p,kind){
 const denim=p.costume,oil=actorMat('machine oil','#47626b',.8);
 // More weight below the belt and creased shirt fronts.
 wrapMesh('shirt tails',torso,denim,[[0,.233,.144,0],[.072,.259,.182,.022],[.16,.266,.195,.027],[.29,.255,.171,.018],[.401,.282,.153,.005],[.53,.268,.11,0]],0,.53,26,17);
 strip('undershirt',[[-.099,.567,.098],[0,.394,.179],[.099,.567,.098]],porcelain,torso);
 for(const k of [-1,1]){
  strip('open collar',[[k*.076,.57,.102],[k*.18,.522,.124],[k*.135,.426,.171],[k*.057,.492,.168]],denim,torso);
  rod('collar seam',vec(k*.076,.57,.112),vec(k*.057,.492,.176),.009,oil,torso);
  box('patch pocket',k*.138,.304,.171,.157,.119,.012,denim,torso);
  box('flap',k*.138,.349,.182,.157,.044,.009,denim,torso);
  sphere('snap',k*.138,.343,.19,.017,.015,.009,gold,torso);
  seam('tired eyes',[[k*.047,.378],[k*.083,.37],[k*.118,.378]],.003,actorMat('sleep debt','#865f58',.78),head,.004);
  tube('temple',[vec(.148*k,.49,.027),vec(.154*k,.405,.011),vec(.145*k,.376,.022)],.012,p.hair,head);
  for(let n=0;n<2;n++)tube('grey streak',[vec(.154*k,.481,.021+n*.009),vec(.157*k,.411,.019+n*.009)],.003,metal,head);
 }
 for(let i=0;i<5;i++)sphere('button',0,.111+i*.065,.231-i*.016,.019,.019,.014,p.ivory,torso);
 for(let i=0;i<9;i++)sphere('finger marks',.095+.061*Math.sin(7*i),.141+.044*Math.cos(4*i),.212-.017*Math.sin(i*7),.013+.01*(i%3),.033,.012,oil,torso).rotation.z=-.6;
 if(kind!=='vale')patchName(torso,'LEN',-.134,.411,.175,.201);
 cyl('leather belt',0,.136,0,.527,.082,joint,hip).scaling.z=.719;
 box('buckle',0,.142,.202,.141,.073,.035,metal,hip);
 ring(hip,.21,.091,.144,.062,.016,metal);
 for(let i=0;i<3;i++)serviceKey(hip,.21+.032*(i-1),.044,.164+i*.008,1+.135*i).rotation.z=.49*(i-1);
 // A faded shop cloth, half stuffed into the belt.
 for(let j=0;j<4;j++)box('rag fold',-.248+.02*j,.001,.132+.011*(j%2),.033,.254-.031*(j%3),.023,darkRed,hip).rotation.z=-.14;
}
function enamelIris(head,body,p){
 const caps=[],enamel=p.costume,brass=actorMat('gilt piping','#b58b43',.32,.55);
 for(let k of [-1,1]){
  if(!irisModel.ready){
  seam('face plate split',[[.044*k,.532],[.047*k,.471],[.121*k,.438],[.121*k,.376],[.087*k,.337],[.122*k,.297],[.111*k,.237]],.0037,joint,head,.005);
  for(const [xx,y] of [[.116,.347],[.107,.477]]){
   const a=surfacePoint(k*xx,y);sphere('pin',a.x,y,a.z+.008,.016,.016,.015,brass,head)
  }
  const pt=surfacePoint(k*.078,.411);
  sphere('recessed lens',pt.x,.411,pt.z+.026,.113,.115,.056,black,head);
  ring(head,pt.x,.411,pt.z+.049,.054,.008,brass);
  }
  tube('princess seam',[vec(.152*k,.05,.107),vec(.108*k,.27,.121),vec(.174*k,.413,.145),vec(.177*k,.534,.102)],.008,brass,body);
  caps.push(live(sphere('epaulette',.227*k,.532,0,.179,.078,.225,brass,body)));
  if(!irisModel.ready)tube('ceramic wave',[vec(.143*k,.479,.046),vec(.113*k,.556,.095),vec(.043*k,.59,.065),vec(0,.545,.115)],.024,enamel,head)
 }
 cyl('mandarin collar',0,.602,0,.201,.086,brass,body);
 for(let i=0;i<5;i++)sphere('snap',0,.178+i*.077,.137+.03*Math.sin(i*.69),.031,.031,.033,brass,body);
 const gears=[];
 for(const k of [-1,1]){
  const casing=pivot('temple drive',k*.143,.344,-.099,head);
  casing.rotation.y=k*1.94;ring(casing,0,0,0,.126,.022,metal);
  const wheel=gear(casing,0,0,.003,.113);gears.push(wheel)
 }
 const mask=irisModel.ready?pivot('Iris • bonded smile',0,0,0,head):smilePiece(head);
 if(irisModel.ready)irisModel.attach(mask,true,'mask');
 mask.rotation.y=PI;mask.position.set(0,.245,.179);
 const glue=actorMat('old amber adhesive','#e7a956',.24,.12);
 for(let j=-6;j<=6;j++){
  let a=j*.153;
  sphere('squeezed glue',.116*Math.sin(a),.119*(1-Math.cos(a))-.024,.01+.019*a*a,.032,.016+.008*(j%3===0),.021,glue,mask)
 }
 for(const k of [-1,1])sphere('drip',k*.091,.002,.018,.017,k>0?.063:.046,.021,glue,mask);
 combineNode(mask);
 return {gears,mask,caps}
}
// Coat panels and sleeves have separate carriage stops so arms can move once dressed.
function dressDirector(f,vale=false){
 const panels=[],coat=actorMat('ivory dinner jacket','#eee0bb',.53);
 for(const k of [-1,1]){
  const p=pivot('jacket half',0,0,0,f.torso);
  const shape=[[-.21,.301,.218],[.06,.293,.241],[.19,.302,.252],[.42,.327,.241],[.521,.303,.194],[.594,.127,.108]];
  for(let i=1;i<shape.length;i++)for(let j=0;j<12;j++){
   const v=([y,r,d],u)=>[k*(-.001+r*Math.sin(u*PI/12)),y,d*Math.cos(u*PI/12)+.008];
   strip('coat', [v(shape[i-1],j),v(shape[i],j),v(shape[i],j+1),v(shape[i-1],j+1)],coat,p)
  }
  strip('high lapel',[[.079*k,.591,.134],[.234*k,.491,.184],[.078*k,.266,.268],[.046*k,.345,.264]],black,p);
  box('shoulder board',k*.248,.549,.036,.186,.047,.243,gold,p);
  for(let j=0;j<6;j++)rod('bullion',vec(k*(.18+j*.026),.541,.15),vec(k*(.18+j*.026),.474,.164),.013,gold,p);
  sphere('bow',k*.05,.521,.209,.124,.067,.056,joint,p);
  box('welt',k*.188,.029,.193,.144,.022,.021,gold,p);
  combineNode(p);panels.push([p,k,0]);
  const ar=f.arms.find(a=>a.s===k);
  for(const [j,b] of [ar.shoulder,ar.elbow].entries()){
   const sleeve=pivot('ivory sleeve',0,0,0,b);
   cyl('uniform',0,-.211,0,j?.163:.211,j?.359:.417,coat,sleeve,j?.127:.178);
   cyl('braid',0,-.347,0,j?.151:.197,.035,gold,sleeve);
   combineNode(sleeve);panels.push([sleeve,k,j+1])
  }
 }
 const tag=vale?patchName(f.torso,'VALE',-.132,.421,.182,.221):null;
 return (w)=>{
  for(const [panel,k,j] of panels){
   panel.setEnabled(w>.001);
   panel.position.set(k*(1-w)*(j?.6:.95),(1-w)*(j?.63:1.07),.31*(1-w));
   panel.rotation.z=-k*.55*(1-w)
  }
  if(tag)tag.setEnabled(w<.88)
 }
}
