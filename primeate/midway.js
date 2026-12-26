// The two broken fasteners keep their transforms in the head's local frame.
// The loose cheek plate is still suspended from its brass service cable.
function looseFittings(f,display=false){
 const {mask,gears,caps}=f.upgrade,head=f.head;
 const cord=stringBetween(head,'braided safety wire',.009,gold);
 const thread=stringBetween(head,'adhesive filament',.005,porcelain);
 const loop=stringBetween(f.torso,'epaulette lead',.012,joint);
 const cap=caps[1],drive=gears[1].parent;
 const copper=actorMat('copper contacts','#ba6742',.36,.6);
 for(let i=0;i<4;i++)rod('terminal',vec(.137,.323+i*.018,-.082),vec(.173,.329+i*.018,-.09),.011,copper,head);
 ring(head,.148,.345,-.086,.079,.019,joint).rotation.y=PI/2;
 tube('fracture',[vec(.138,.481,.066),vec(.113,.461,.111),vec(.129,.427,.092),vec(.142,.403,.074)],.004,joint,head);
 const torn=actorMat('exposed lining','#17746e',.7);
 strip('exposed bib',[[.073,.482,.159],[.183,.509,.12],[.222,.424,.098],[.197,.341,.122],[.151,.38,.148],[.127,.325,.165]],torn,f.torso);
 box('old buckle',.156,.423,.151,.068,.044,.014,gold,f.torso);
 return s=>{
  const peel=display?.84:.19+.26*ramp(s,155,161)+.55*ramp(s,167.21,168.06);
  const snag=display?.95:ramp(s,157.16,161.65);
  const drop=display?.84:ramp(s,167.56,169.36);
  const shake=reduced?0:display?.029*Math.sin(s*3):.063*Math.sin(s*7)+.126*beatArc(s,167.68,.66);
  const angle=-peel*(1.21+shake);
  // Rotate around the cheek rivet, leaving the mouth exposed as she speaks.
  mask.scaling.set(1.21,1.23,1);
  const pin=vec(.126,.297,.155);
  mask.rotation.set(.23*peel,PI+.41*peel,angle);
  const corner=V.TransformNormal(vec(-.125,.055,.017),B.Matrix.RotationYawPitchRoll(mask.rotation.y,mask.rotation.x,angle));
  mask.position.copyFrom(pin.subtract(corner));
  const low=V.TransformNormal(vec(.123,.055,.017),B.Matrix.RotationYawPitchRoll(mask.rotation.y,mask.rotation.x,angle)).add(mask.position);
  thread(vec(-.104,.279,.148),low);
  drive.position.set(.143+.081*snag,.344-snag*(.188+shake*.25),-.099+snag*(.022+.051*Math.sin(s*4)));
  drive.rotation.x=.39*snag;drive.rotation.z=snag*(.43+shake);
  cord(vec(.15,.367,-.078),drive.position);
  cap.position.set(.227+drop*.105,.532-drop*.223,drop*(.126+shake*.27));
  cap.rotation.z=-drop*(1.32+shake);
  loop(vec(.217,.538,.047),cap.position);
  gears.forEach((g,i)=>g.rotation.z=(i?1:-1)*(s*4+.24*Math.sin(s*12)));
  f.eyeballs.forEach((e,i)=>{e.position.set((i?1:-1)*.078,.409,.178);e.scaling.setAll(1.63)})
 }
}
// A shuttered shopping concourse outside the exhibits.
function concourse(){
 const jade=mat('mall green','#145154',.34,.43,'#062528');
 const peach=mat('salmon tile','#bd655b',.13,.53,'#452127');
 const fern=mat('vinyl palm','#11614f',.08,.6,'#093229');
 const roof=painted('skylight at closing time',512,512,(g,w,h)=>{
  const sky=g.createLinearGradient(0,0,0,h);
  sky.addColorStop(0,'#ea8969');sky.addColorStop(.36,'#673851');sky.addColorStop(1,'#11273d');g.fillStyle=sky;g.fillRect(0,0,w,h);
  for(let i=0;i<85;i++)disk(g,(i*147)%w,(i*89)%h,1,'#ffeabb');
  for(let i=0;i<=8;i++){inkLine(g,i*64,0,i*64,512,6,'#101b2b');inkLine(g,0,i*64,512,i*64,5,'#101b2b')}
 });
 const names=[['THE AUTOMATON','PERMANENT COLLECTION'],['HALL OF MOTION','WORKING MODELS'],['THE CENTRIFUGE','BOARDING PLATFORM'],['THE HUMAN FACE','PLASTER CASTS'],['CLOCKWORK BIRDS','MECHANICAL AVIARY'],['THE ORRERY','CELESTIAL THEATRE'],['THE MIDWAY','ADMIT ONE'],['AFTER HOURS','CURATOR ACCESS']];
 for(const [i,z] of [5,15,25,35,45,55,65,206,216,226,273,457,467].entries()){
  const q=zone(z);q.position.copyFrom(path(z));
  for(const k of [-1,1]){
   const a=pivot('shopfront',k*8.15,0,0,q);a.rotation.y=k*PI/2;
   const [shop,dept]=names[(i+(k>0?3:0))%names.length];
   const panel=art(shop,768,256,(g,w,h)=>{
    g.fillStyle='#081d29';g.fillRect(0,0,w,h);
    for(let n of [9,16]){g.strokeStyle='#ca8559';g.lineWidth=3;g.strokeRect(n,n,w-n*2,h-n*2)}
    g.fillStyle='#ffd295';g.font='italic bold 85px Georgia';g.textAlign='center';g.fillText(shop,384,134,693);
    printOn(g,dept,384,206,30,'#76e4cf',650)
   });
   flat(a,0,1.88,-.14,7.4,1.49,panel);
   box('exhibit recess',0,-.53,.24,8.7,2.82,.24,black,a);
   for(const bay of [-2.65,0,2.65]){
    cyl('display pedestal',bay,-1.38,-.21,.96,.84,wood,a);
    const wheel=gear(a,bay,-.4,-.24,.57,gold);
    wheel.rotation.z=bay;
    ring(a,bay,-.4,-.31,.85,.038,porcelain);
    box('collection label',bay,-1.29,-.74,.46,.17,.03,gold,a);
   }
   for(let h of [1,2.74,5.35]){
    box('fascia',0,h,0,10,.25,.68,peach,a);
    box('cove',0,h-.07,-.376,10,.036,.044,i<7?flame:ice,a)
   }
   for(let j=-4;j<=4;j++){
    cyl('baluster',j,3.38,-.33,.066,1.13,gold,a);
    box('mezzanine glazing',j,4.06,.19,.91,2.19,.12,j%3?jade:black,a);
    if((i+j)%3===0){
     castBall('after hours shopper',j,3.98,.023,.315,.415,.31,joint,a);
     cyl('silhouette',j,3.43,.052,.59,.76,joint,a,.26);
     for(let side of [-1,1])castBall('watching',j+side*.062,4,-.134,.034,.022,.024,flame,a)
    }
   }
   box('rail',0,3.92,-.33,10,.058,.09,gold,a);
   cyl('pier',4.7,1.88,0,.46,7.4,jade,a);
   for(let h of [-1.51,2.66,5.26])cyl('capital',4.7,h,0,.71,.24,gold,a);
   for(const post of [-3.9,0,3.9]){
    cyl('queue post',post,-1.22,-1.18,.085,1.32,gold,a);
    sphere('finial',post,-.55,-1.18,.16,.16,.16,gold,a);
   }
   for(const left of [-3.9,0])tube('velvet rope',[vec(left,-.64,-1.18),vec(left+1.95,-1.01,-1.18),vec(left+3.9,-.64,-1.18)],.05,darkRed,a);
   combineNode(a);
   const pane=flat(q,k*4,6.77,0,10,8.46,roof);pane.rotation.set(-PI/2,k*PI/2,0);pane.rotationQuaternion=B.Quaternion.RotationAxis(vec(0,0,1),-k*.315).multiply(B.Quaternion.RotationYawPitchRoll(k*PI/2,-PI/2,0));
   rod('skylight spar',vec(0,8.12,4.96),vec(k*8.24,5.41,4.96),.163,gold,q)
  }
  if(i%2===1){
   const clock=pivot('closing time',-5.45,4.18,0,q);
   cyl('chain',0,2.31,0,.052,4.62,gold,clock);
   ring(clock,0,0,0,1.08,.123,gold);ring(clock,0,0,-.076,.99,.038,flame);
   cyl('dial',0,0,0,2.1,.089,jade,clock).rotation.x=PI/2;
   for(let j=0;j<12;j++){let t=j*PI/6;box('index',Math.sin(t)*.837,Math.cos(t)*.837,-.078,.056,.193,.045,porcelain,clock).rotation.z=-t}
   box('hour',0,-.266,-.134,.084,.543,.044,gold,clock);
   const hand=pivot('minute',0,0,-.171,clock);box('minute hand',0,.393,0,.05,.84,.029,flame,hand);
   sphere('pin',0,0,-.211,.152,.152,.086,ruby,clock);
   combineNode(clock);actions.push(s=>{if(q.isEnabled())hand.rotation.z=i<7?0:(s-117)*.82})
  }
  combineNode(q)
 }
}
