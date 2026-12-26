// A travelling theatre has two title mechanisms. Times are absolute song
// cues so a seek can land halfway through the lowering or the recoil.
const cardCues=[
 [1.05,7.41,1,'HUMAN IMPROVEMENT PROGRAM  •  1983','Len makes people smile for a living.'],
 [10.7,17.47,1,'EMPLOYEE HOUSING  /  UNIT 417','His shift ends at six. His day ends at six.'],
 [18.7,24.98,1,'MOTHER  /  EMPLOYEE WELLNESS DIVISION','“Len, I’ve found someone for you.”'],
 [27.56,33.5,1,'IRIS  /  MECHANICAL REPAIRS','“You must be my compulsory evening out.”'],
 [35.96,39.01,-1,'IRIS','“They don’t know about this one.”'],
 [39.12,42.53,-1,'IRIS','“Twice, like this.”'],
 [46.12,50.54,1,'EMPLOYEE ADVANCEMENT','Iris has been selected for improvement.'],
 [63.21,68.77,1,'THE CHURCH OF REASON','MOTHER knows what makes you happy.'],
 [73.28,77.94,1,'ARTHUR VALE  /  FOUNDER & DIRECTOR','“Imagine a family that never disagrees.”'],
 [78.17,81.8,-1,'THE HUMAN IMPROVEMENT PROGRAM','Founder maintenance in progress.'],
 [95.42,99.65,1,'EMPLOYEE OF THE MONTH','Iris has never been happier.'],
 [106.5,109.48,1,'EMERGENCY STOP','Len turns his repair key.'],
 [109.55,113.08,1,'STOP DENIED','The improvement cycle will continue.'],
 [121.56,125.29,1,'COMPATIBILITY TRIAL 417','43 seconds unaccounted for.'],
 [125.35,128.78,-1,'EMPLOYEE ADVANCEMENT','CORRECTIVE ACTION REQUIRED'],
 [129.12,133.93,1,'DIRECTOR ARTHUR VALE','“I used to work in Repairs, too.”'],
 [134,137.76,1,'MOTHER','“Your replacement has arrived.”'],
 [141.15,145.45,1,'PERSONNEL','Congratulations on your promotion.'],
 [165.42,168.54,-1,'IRIS','“I’m happy now, Len.”'],
 [168.74,173.24,-1,'IRIS','“But something in me won’t stop screaming.”'],
 [193.17,197.97,1,'EMPLOYEE HOUSING  /  UNIT 417','The electricity has been disconnected.'],
 [198.28,200.98,1,'IRIS','“I saved you a seat.”'],
 [214.44,219.95,1,'THANK YOU FOR PARTICIPATING','Your compatibility assessment is complete.']
];
let titleRig,cardTexture,lastCue=null;
function buildTitles(){
 // Foreground stage hardware travels on the car, in front of the lens.
 const p=titleRig=pivot('travelling title rack',0,0,.66,cam);
 const brass=mat('hammered brass','#c59148',.3,.38,'#bc8442');
 brass.emissiveIntensity=.58;
 const cord=mat('hemp braid','#b08148',.05,.8,'#b69059');cord.emissiveIntensity=.62;
 const dark=mat('ebony','#291e17',.1,.65,'#37221c');dark.emissiveIntensity=.6;
 const board=p.board=pivot('hinged signboard',0,0,0,p);
 box('enamel panel',0,0,0,1,.205,.032,dark,board);
 for(let k of [-1,1]){
  box('lip',0,k*.101,-.011,1.011,.009,.031,brass,board);
  cyl('finial',k*.495,0,-.008,.021,.227,brass,board);
  for(let h of [-1,1])sphere('acorn',k*.495,h*.115,-.008,.026,.032,.026,brass,board)
 }
 cardTexture=new B.DynamicTexture('hand lettered insert',{width:1536,height:304},scene,true);
 const m=new B.StandardMaterial('vitreous enamel',scene);m.disableLighting=true;m.emissiveTexture=cardTexture;
 m.emissiveColor=C.Black();m.backFaceCulling=false;m.fogEnabled=false;
 flat(board,0,0,-.018,.973,.193,m);
 const ropes=p.ropes=pivot('fly ropes',0,0,0,board),posts=p.posts=pivot('pneumatic posts',0,0,0,board);
 for(const k of [-1,1]){
  const x=.374*k;
  cyl('cord outline',x,.79,.008,.008,1.33,dark,ropes);
  cyl('hemp',x,.79,.005,.004,1.33,cord,ropes);
  ring(ropes,x,.119,0,.016,.006,brass);
  for(let j=0;j<4;j++)cyl('knot',x,.142+.006*j,.005,.012,.004,brass,ropes);
  cyl('rod',x,-.677,0,.023,1.16,brass,posts);
  cyl('case',x,-.549,0,.043,.715,dark,posts);
  for(let j=0;j<4;j++)cyl('collar',x,-.192-.032*j,0,.051,.014,brass,posts);
  box('foot',x,-.11,0,.098,.021,.026,brass,posts)
 }
 combineNode(ropes);combineNode(posts);combineNode(board);p.setEnabled(false);
}
function letterCard(cue){
 const [, ,direction,header,copy]=cue,g=cardTexture.getContext(),w=1536,h=304;
 const paper=direction>0,theme=paper?'#f3d69e':'#102d31',ink=paper?'#3c2119':'#ffedc6',line=paper?'#933727':'#edbd78';
 g.fillStyle=theme;g.fillRect(0,0,w,h);
 const wash=g.createLinearGradient(0,0,0,h);
 wash.addColorStop(0,'#0004');wash.addColorStop(.14,'#ffffff0d');wash.addColorStop(.78,'#0000');wash.addColorStop(1,'#0005');
 g.fillStyle=wash;g.fillRect(0,0,w,h);
 for(let i=0;i<3000;i++){g.fillStyle=i%2?'#00000010':'#fff1d01a';g.fillRect(i*127.784%w,i*i*31.541%h,2+i%4,2)}
 g.strokeStyle=line;g.lineWidth=5;g.strokeRect(15,14,w-30,h-28);
 g.lineWidth=2;g.strokeRect(26,24,w-52,h-48);
 for(let x of [54,w-54])for(let y of [53,h-53]){
  disk(g,x,y,13,'#4b301b');disk(g,x-1,y-2,10,'#d2a455');g.fillStyle='#654622';g.fillRect(x-7,y-3,14,3)
 }
 g.textAlign='center';g.textBaseline='middle';g.fillStyle=line;
 g.font='bold 42px monospace';g.fillText(header,w/2,85,w-168);
 for(let k of [-1,1]){
  const end=w/2+k*(Math.min(w-168,g.measureText(header).width)/2+36);
  g.fillRect(end,83,w/2+640*k-end,3);disk(g,end,84,6,line)
 }
 g.fillStyle=ink;
 if(copy.length>42){
  const at=copy.indexOf(' ',Math.floor(copy.length/2)-4);
  g.font='bold 70px Georgia,serif';g.fillText(copy.slice(0,at),w/2,153,w-148);
  g.fillText(copy.slice(at+1),w/2,225,w-148)
 }else{g.font='bold 82px Georgia,serif';g.fillText(copy,w/2,192,w-156)}
 cardTexture.update()
}
function cueTitle(s){
 const p=titleRig,active=started&&!finished&&$('captions').checked&&cardCues.find(c=>s>=c[0]&&s<c[1]);
 if(!active){if(p.isEnabled())p.setEnabled(false);lastCue=null;$('story').textContent='';return}
 if(lastCue!==active){
  p.setEnabled(true);letterCard(active);lastCue=active;
  p.ropes.setEnabled(active[2]>0);p.posts.setEnabled(active[2]<0);
  $('story').textContent=active[3]+' — '+active[4]
 }
 const [a,b,k]=active,age=s-a,down=k===1;
 const ar=engine.getAspectRatio(cam),span=2*.66*Math.tan(cam.fov/2);
 const size=Math.min(.918*ar,active[3]==='PERSONNEL'?.67:active[4].length>42?.907:down?.796:.778);
 const travel=ramp(age,0,down?.63:.46)*(1-ramp(s,b-.43,b));
 const wind=Math.max(0,age-.47);
 const bounce=reduced?0:Math.sin(wind*12)*Math.exp(-wind*3.9);
 const rest=down?.5-.075-size*.112:-.5+.158+size*.112;
 p.scaling.setAll(span*size);
 p.position.y=span*((1-travel)*k*(.54+.144*size)+travel*(rest-k*.032*bounce));
 p.board.rotation.z=reduced?0:down?.038*Math.sin(age*5.5)*Math.exp(-age*.95):-.018*bounce;
 if(a>214&&!reduced)p.board.rotation.z-=.045*travel;
 p.board.rotation.x=reduced?0:(down?-.11:.125)*(1-travel)+.074*bounce
}
