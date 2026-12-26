// Bakelite receiver, with one shared curved glass reflection over video and titles.
let crtLens;
function receiver(a){
 if(!crtLens)crtLens=painted('tube glass',512,352,(g,w,h)=>{
   g.fillStyle='#140f0d';g.fillRect(0,0,w,h);
   g.beginPath();g.moveTo(48,13);g.quadraticCurveTo(256,-3,464,13);
   g.quadraticCurveTo(505,16,504,65);g.quadraticCurveTo(513,176,504,287);
   g.quadraticCurveTo(502,334,464,339);g.quadraticCurveTo(256,355,48,339);
   g.quadraticCurveTo(10,334,8,287);g.quadraticCurveTo(-1,176,8,65);g.quadraticCurveTo(8,16,48,13);
   g.closePath();g.strokeStyle='#795f44';g.lineWidth=5;g.stroke();g.clip();g.clearRect(0,0,w,h);
   g.save();g.translate(256,176);g.scale(1.47,1);
   let v=g.createRadialGradient(0,0,90,0,0,216);
   v.addColorStop(0,'#00000000');v.addColorStop(.76,'#00132039');v.addColorStop(1,'#04030cc9');
   g.fillStyle=v;g.fillRect(-256,-176,w,h);g.restore();
   g.fillStyle='#e3ffff14';g.beginPath();g.ellipse(178,32,156,37,-.07,0,Math.PI*2);g.fill();
   g.strokeStyle='#eeffff6b';g.lineWidth=4;g.beginPath();g.moveTo(27,91);g.quadraticCurveTo(26,31,64,30);g.lineTo(143,23);g.stroke();
 },true);
 flat(a,-.14,.73,-.663,1.59,1.085,crtLens);
 box('recessed instrument panel',.929,.73,-.514,.377,1.399,.056,joint,a);
 for(let k of [-1,1]){
   box('edge band',0,.73+k*.73,-.508,2.3,.031,.055,gold,a);
   box('bezel rail',-.14,.73+k*.582,-.57,1.72,.037,.04,gold,a);
   box('bezel upright',-.14+k*.846,.73,-.57,.035,1.17,.04,gold,a);
   box('veneer stile',k*1.128,.73,-.507,.044,1.47,.057,wood,a);
   for(let j=0;j<2;j++)cyl('panel screw',.93+k*.147,.077+j*1.304,-.553,.03,.023,gold,a).rotation.x=1.571;
 }
 for(let j=0;j<2;j++){
   let y=1.209-.345*j;
   for(let [d,z,m] of [[.298,-.555,gold],[.255,-.582,black],[.174,-.622,gold]])cyl('tuning dial',.93,y,z,d,.052,m,a).rotation.x=1.571;
   for(let i=-4;i<=4;i++){
     let r=i*.53;
     box('tick',.93+.111*Math.sin(r),y+.111*Math.cos(r),-.61,.009,.018,.008,porcelain,a).rotation.z=-r
   }
   box('dial pointer',.93,y,-.657,.045,.198,.028,joint,a).rotation.z=j?-.85:.47
 }
 for(let i=0;i<8;i++)box('loudspeaker slot',.93,.313+i*.046,-.55,.294,.018,.029,gold,a);
 box('indicator',.93,.169,-.559,.245,.059,.032,black,a);
 box('standby',.93,.169,-.579,.167,.022,.02,ruby,a)
}
