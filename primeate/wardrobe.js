// The puppets share joints, but each principal needs a readable outline in profile.
function workshopUniform(head,body,hip,p){
 const scarf=actorMat('poppy cotton','#e5372c',.64),thread=actorMat('linen thread','#d1af7f',.83);
 const leather=actorMat('saddle leather','#924321',.72),denim=p.costume;
 if(!irisModel.ready){
 if(!p.improved)sphere('pinned hair',0,.408,-.198,.31,.236,.196,p.hair,head);
 for(let i=0;i<4;i++){
  const t=i*.015;
  tube('rolled fringe',[vec(-.158,.43+t,-.079),vec(-.151,.512+t,.032),vec(-.08,.533+t,.111),vec(.037,.512+t,.136),vec(.106,.526+t,.085),vec(.153,.48+t,-.026)],.016,i===2?p.hairHighlight:p.hair,head);
 }
 // Kerchief, two tied ends, and a pencil through the bun.
 const arc=[];
 for(let i=0;i<=24;i++){
  let a=i*PI/24;
  arc.push(vec(.178*Math.cos(a),.433+.202*Math.sin(a),.006+.052*Math.sin(a)));
 }
 tube('kerchief',arc,.036,scarf,head,10);
 for(let i=1;i<24;i+=2){const q=arc[i];sphere('printed dot',q.x,q.y,q.z+.035,.014,.014,.009,p.ivory,head)}
 sphere('knot',-.076,.63,.066,.093,.078,.073,scarf,head);
 for(const k of [-1,1]){
  sphere('scarf tail',-.078+k*.056,.681,.049,.06,.144,.045,scarf,head).rotation.z=-k*.89;
  sphere('dot',-.078+k*.068,.692,.072,.014,.014,.01,p.ivory,head)
 }
 }
 if(p.improved)return;
 rod('pencil',vec(-.189,.32,-.207),vec(.192,.509,-.197),.021,thread,head);
 rod('eraser',vec(.178,.502,-.197),vec(.209,.518,-.197),.023,scarf,head);
 // Full coverage work shirt, bib and metal buckles.
 wrapMesh('shop shirt',body,p.ivory,[[.32,.21,.149,.016],[.42,.241,.15,.014],[.516,.264,.117,-.009],[.572,.205,.095,-.012],[.62,.091,.076,0]],.32,.62,30,14);
 wrapMesh('bib',body,denim,[[.035,.198,.136,0],[.25,.185,.136,.01],[.32,.218,.157,.014],[.427,.25,.161,.015]],.035,.427,28,14);
 for(let k of [-1,1]){
  const xx=k*.125;
  strip('shirt collar',[[0,.58,.092],[k*.088,.604,.076],[k*.147,.552,.104],[k*.069,.473,.153]],p.ivory,body);
  tube('strap',[vec(xx,.407,.159),vec(k*.144,.508,.112),vec(k*.146,.567,.064),vec(k*.15,.568,-.066),vec(k*.125,.409,-.13)],.028,denim,body);
  box('buckle',xx,.427,.162,.062,.042,.021,gold,body);
  sphere('stud',xx,.416,.18,.027,.027,.012,gold,body);
  tube('outside seam',[vec(k*.092,.097,.126),vec(k*.088,.25,.139),vec(k*.099,.42,.169)],.003,thread,body);
 }
 box('chest pocket',0,.339,.176,.167,.117,.019,denim,body);
 box('stitching',0,.39,.188,.157,.006,.005,thread,body);
 box('name badge',0,.355,.192,.119,.037,.006,p.ivory,body);
 cyl('tool belt',0,.158,0,.454,.082,leather,hip).scaling.z=.69;
 for(let k of [-1,1]){
  box('leather tool pouch',k*.221,.088,.033,.107,.172,.173,leather,hip);
  box('pocket flap',k*.232,.122,.115,.104,.063,.022,leather,hip);
  sphere('snap',k*.232,.119,.131,.019,.019,.012,gold,hip);
  rod('spanner',vec(k*.241,.138,.059),vec(k*.299,.328,.049),.028,metal,hip);
  ring(hip,k*.302,.344,.049,.035,.016,metal);
 }
}
function bellDetails(head,body){
 const white=actorMat('horsehair','#e0d8c5',.83);
 head.scaling.set(.91,.979,.88);
 for(const k of [-1,1]){
  for(let j=0;j<4;j++)sphere('fringe',k*(.143+j*.006),.448+.035*Math.sin(j*1.2),-.091+j*.038,.127,.13+j*.013,.126,white,head);
  ring(head,.081*k,.407,.203,.062,.011,gold);
  rod('temple',vec(.14*k,.41,.207),vec(.172*k,.38,-.033),.009,gold,head);
  tube('bushy brow',[vec(k*.031,.471,.165),vec(k*.078,.489,.157),vec(k*.139,.481,.115)],.014,white,head);
  sphere('whisker',k*.043,.29,.184,.112,.047,.058,white,head).rotation.z=-k*.27;
  sphere('side whisker',k*.112,.223,.091,.078,.161,.08,white,head).rotation.z=-k*.22;
  rod('coat yoke',vec(k*.073,.58,.08),vec(k*.24,.515,0),.066,white,body);
 }
 rod('bridge',vec(-.024,.41,.209),vec(.024,.41,.209),.012,gold,head);
 sphere('chin beard',0,.159,.135,.18,.159,.103,white,head)
}
function valeDetails(head,body,root,p){
 const silver=actorMat('silver pomade','#86807a',.4),lapel=p.trim;
 root.scaling.x*=1.23;head.scaling.set(.96,.84,.96);
 for(let j=-4;j<=4;j++){
  let x=j*.031;
  tube('swept wave',[vec(x,.495+Math.abs(x)*.24,.132-Math.abs(x)*.31),vec(x,.60,.097),vec(x*.9,.65,-.022),vec(x*.77,.586,-.133)],.024,j%3?lapel:silver,head,8);
 }
 for(let k of [-1,1]){
  sphere('silver temple',k*.147,.449,-.003,.053,.147,.147,silver,head).rotation.z=-k*.17;
  tube('waxed moustache',[vec(k*.009,.291,.204),vec(k*.056,.283,.181),vec(k*.087,.281,.159),vec(k*.105,.304,.148)],.018,lapel,head,9);
  tube('imperial brow',[vec(k*.024,.448,.177),vec(k*.101,.476,.141),vec(k*.123,.471,.119)],.009,black,head);
 }
}
