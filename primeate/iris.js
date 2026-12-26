// Blender exports rigid parts in the local coordinates of the original puppet.
// Each vertex stores position (3 x int16), normal (3 x int8), and linear RGB.
const irisModel=(()=>{
 const parts=[];
 const finishes={glaze:[.04,.35],wave:[.10,.44],metal:[.62,.31],glass:[.12,.16],cotton:[.02,.78]};
 async function load(){
  const response=await fetch('iris.bin?v=201');
  if(!response.ok)throw Error('Iris model unavailable');
  const data=new DataView(await response.arrayBuffer());
  const size=data.getUint32(0,true);
  const catalog=JSON.parse(new TextDecoder().decode(new Uint8Array(data.buffer,4,size)));
  const templates=[];
  for(const [edition,bone,finish,offset,count,length] of catalog){
   let cursor=4+size+offset;
   const vertex=new B.VertexData();
   vertex.positions=new Float32Array(count*3);
   vertex.normals=new Float32Array(count*3);
   vertex.colors=new Float32Array(count*4);
   for(let i=0;i<count;i++,cursor+=12){
    for(let k=0;k<3;k++){
     vertex.positions[3*i+k]=data.getInt16(cursor+k*2,true)/32000;
     vertex.normals[3*i+k]=data.getInt8(cursor+6+k)/127;
     vertex.colors[4*i+k]=data.getUint8(cursor+9+k)/255;
    }
    vertex.colors[4*i+3]=1;
   }
   vertex.indices=new Uint16Array(length);
   for(let i=0;i<length;i++)vertex.indices[i]=data.getUint16(cursor+i*2,true);
   const name='Iris • '+edition+' '+bone+' '+finish;
   const mesh=new B.Mesh(name,scene);
   vertex.applyToMesh(mesh);
   const [metal,roughness]=finishes[finish];
   mesh.material=mat(name,'#d7cfc8',metal,roughness);
   mesh.material.backFaceCulling=false;
   mesh.material.twoSidedLighting=true;
   mesh.isPickable=false;
   mesh.setEnabled(false);
   templates.push({edition,bone,mesh});
  }
  parts.push(...templates);
 }
 function attach(parent,improved,bone){
  const version=improved?'enamel':'repair';
  for(const part of parts){
   if(part.bone!==bone||(part.edition!==version&&part.edition!=='both'))continue;
   const mesh=part.mesh.clone(part.mesh.name,parent,true);
   mesh.dynamicPart=true;
   mesh.setEnabled(true);
   if(bone==='jaw')mesh.position.set(0,-.257,.006);
  }
 }
 function face(head,improved){
  const jaw=pivot('Iris • hinged jaw',0,.257,-.006,head);
  attach(head,improved,'head');
  attach(jaw,improved,'jaw');
  const eyeballs=[-1,1].map(side=>{
   const eye=pivot('Iris • glass iris',side*.078,.411,improved?.178:.14,head);
   attach(eye,improved,'eye');
   sphere('pin light',-.005,.006,.009,.006,.006,.004,flame,eye);
   return eye;
  });
  return {jaw,eyeballs,lids:[]};
 }
 return {load,attach,face,get ready(){return parts.length>0}};
})();
