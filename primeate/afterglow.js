// Two independently driven lamp circuits. Both follow song time, including on seek.
function midwayLights(){
 const teal=cinema.teal=mat('mercury neon','#05222a',.2,.23,'#00ffeb');
 const pink=cinema.pink=mat('rose neon','#360525',.2,.23,'#ff108b');
 for(const [i,z] of [283,291,299,307,315,323,331,339,347,365,370,376,382,388,394,400,406,412,418,424,430,436,442].entries()){
  const gate=railStation(z);
  for(const k of [-1,1]){
   const lamp=(k<0)===(i%2===0)?pink:teal;
   const x=k*3.78;
   box('lamp trough',x,0,0,.46,4.86,.23,black,gate);
   for(const edge of [-1,1]){
    cyl('cold cathode',x+.118*edge,0,-.144,.08,4.52,lamp,gate);
    box('retaining strap',x,edge*2.21,-.15,.48,.135,.17,gold,gate);
    rod('wing',vec(x,edge*2.38,0),vec(k*1.65,edge*3.76,0),.165,metal,gate);
    rod('wing neon',vec(x,edge*2.38,-.11),vec(k*1.65,edge*3.76,-.11),.07,lamp,gate)
   }
   for(let j=-3;j<=3;j++)box('louvre',x,j*.53,-.247,.517,.068,.121,metal,gate).rotation.x=.37
  }
  combineNode(gate)
 }
}
// Hand-formed brass wings around the number plate and quilted seat backs.
function coachInlay(p,m){
 for(const k of [-1,1]){
  for(let j=0;j<3;j++){
   const y=-.897-.069*j;
   rod('wing trim',vec(k*.308,y,1.113),vec(k*(.536-.037*j),y+.055,1.113),.029,gold,p)
  }
  tube('edge lighting',[vec(k*.821,-.654,-.87),vec(k*.821,-.654,.83),vec(k*.794,-.7,1.032),vec(k*.329,-.758,1.077)],.032,m,p);
  ring(p,k*.671,-.936,1.098,.129,.019,m);
  for(let j=0;j<3;j++){
   const x=k*(.077+j*.142);
   cyl('pleat',x,.221,-.184,.15,.765,velvet,p).scaling.z=.58;
   for(let l=0;l<3;l++)castBall('button',x,.023+l*.21,-.14,.033,.033,.026,gold,p)
  }
 }
 box('chrome sill',0,-.722,1.016,1.68,.044,.064,gold,p)
}
function irisConfession(iris,s){
 const clutch=ramp(s,168.28,169.6),turn=ramp(s,168.23,170.19);
 const arm=iris.arms.find(a=>a.s===1);
 arm.shoulder.rotationQuaternion=arm.elbow.rotationQuaternion=null;
 arm.shoulder.rotation.x=-.21;arm.shoulder.rotation.z=.17;arm.elbow.rotation.x=-.18;
 if(clutch)twoBone(arm,vec(.065,.348,.274),clutch,vec(.57,-1,.06));
 // Carry the turn through the shoulders as Iris loses the bird.
 iris.torso.rotation.y=.48*turn;
 iris.head.rotation.y=.31+.76*turn;

 iris.head.rotation.z=-.19*turn;
 iris.head.rotation.x+=.18*clutch-.61*turn;
 const speaking=beatArc(s,165.96,2.31)+beatArc(s,169.1,3.81);
 iris.jaw.rotation.x=.04+speaking*(.15+.13*Math.sin(s*25));
 iris.eyeballs.forEach(e=>e.rotation.y=.11*turn)
}
