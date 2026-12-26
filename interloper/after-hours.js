// An admission means the visitor entered a film. Completion and puzzle state are separate.
(()=>{
 const doors=['100-mirrors','super-hiro','primeate']
 const key=id=>'interloper.admission.v1.'+id
 const here=document.currentScript.dataset.door
 function render(){
  try{
   if(doors.includes(here)){
    localStorage.setItem(key(here),'1')
    const k='aeris-anomalies-recovered-v1'
    const known=JSON.parse(localStorage.getItem(k)||'[]')
    if(Array.isArray(known)&&!known.includes(here))localStorage.setItem(k,JSON.stringify([...known,here]))
   }
   for(const el of document.querySelectorAll('#after-hours [data-anomaly-id]')){
    el.querySelector('.punch').textContent=localStorage.getItem(key(el.dataset.anomalyId))==='1'?'ADMITTED':''
   }
  }catch{} // All entrances remain direct links with storage disabled.
 }
 render()
 if(!here){addEventListener('pageshow',render);addEventListener('storage',render)}
})()
