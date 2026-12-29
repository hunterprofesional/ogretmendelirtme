export function makeLook(canvas,read,choose,world){
 const look={x:0,y:0,reading:false},held=new Set()
 let drag=null,last=0,lastMouseX=null
 const bound=(v,l,h)=>Math.max(l,Math.min(h,v))
 function move(dx,dy){
  look.x=bound(look.x+dx,-1.91,1.91);look.y=bound(look.y+dy,-.81,1.03)
 }
 function clear(){held.clear();drag=null}
 function forward(){look.x=look.y=0;clear();lastMouseX=null}
 const keys={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d'}
 window.addEventListener('keydown',e=>{
  if(!read()||e.target.tagName==='INPUT'||!keys[e.code])return
  e.preventDefault()
  if(!e.repeat&&!look.reading)move(keys[e.code]==='l'?-.1:keys[e.code]==='r'?.1:0,keys[e.code]==='u'?-.055:keys[e.code]==='d'?.055:0)
  held.add(e.code)
 })
 window.addEventListener('keyup',e=>held.delete(e.code))
 window.addEventListener('blur',clear)
 for(const b of document.querySelectorAll('[data-lookdir]')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(b.dataset.lookdir);move(b.dataset.lookdir==='ArrowLeft'?-.16:.16,0)}
  b.onlostpointercapture=()=>held.delete(b.dataset.lookdir)
 }
 canvas.onpointerdown=e=>{
  if(!read()||e.button!==0||!e.isPrimary)return
  canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,0]
 }
 canvas.onpointermove=e=>{
  if(!read())return
  if(look.reading){
   canvas.style.cursor=world()?.sheet.over(e.clientX,e.clientY)>=0?'pointer':'default'
  }else if(e.pointerType==='mouse'){
   // The middle of the canvas faces the board. A horizontal sweep looks to either side.
   if(e.clientX!==lastMouseX){
    lastMouseX=e.clientX
    const fraction=e.clientX/innerWidth*2-1
    const x=Math.max(0,(Math.abs(fraction)-.065)/.935)
    look.x=Math.sign(fraction)*1.91*x*(.7+.3*x)
   }
   if(drag){move(0,(e.clientY-drag[1])*2.1/innerHeight);drag[1]=e.clientY}
   canvas.style.cursor='default'
  }else if(drag&&e.isPrimary){
   const dx=e.clientX-drag[0],dy=e.clientY-drag[1]
   drag=[e.clientX,e.clientY,drag[2]+Math.abs(dx)+Math.abs(dy)]
   move(dx*3.85/Math.min(1120,innerWidth),dy*2.36/Math.min(900,innerHeight))
   canvas.style.cursor='grabbing'
  }else canvas.style.cursor='grab'
 }
 canvas.onpointerup=e=>{
  if(read()&&drag&&look.reading&&e.isPrimary){
   const j=world()?.sheet.hit(e.clientX,e.clientY)
   if(j>=0)choose(j)
  }
  drag=null
 }
 canvas.onpointercancel=()=>drag=null
 look.tick=now=>{
  const dt=last?Math.min((now-last)/1000,.1):0;last=now
  if(look.reading||!read())return
  for(let key of held){
   let k=keys[key];move((k==='l'?-1:k==='r'?1:0)*dt*1.96,(k==='d'?1:k==='u'?-1:0)*dt*1.44)
  }
 }
 look.forward=forward
 return look
}
