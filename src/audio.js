// Decode the three local sound banks once, during the first user gesture.
let ctx,master,active=true,lastStudent=-100,lastTeacher=-100,studentUntil=0
const banks={},pending={},talking={}
const delays={hoca:[0,.14,.31,.23,.37,.33,.31,.57,.44,.38],ogrenci:[.24,.33,.43,.88,.92,.86,.36,.28,.89,.85]}
function load(key){
 const tag=document.getElementById(key)
 return pending[key]=fetch(tag.src).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(buf=>{
  if(delays[key]){
   const samples=buf.getChannelData(0)
   for(let j=0;j<10;j++){
    let a=Math.floor(j*buf.sampleRate*3),b=Math.min(a+buf.sampleRate*3,samples.length),peak=.025
    for(let k=a;k<b;k++)peak=Math.max(peak,Math.abs(samples[k]))
    let mul=Math.min(10,.94/peak)
    for(let k=a;k<b;k++)samples[k]*=mul
   }
  }
  banks[key]=buf
 }).catch(()=>{})
}
export function initSound(){
 const Audio=window.AudioContext||window.webkitAudioContext
 if(!Audio)return
 if(!ctx){
  ctx=new Audio()
  master=ctx.createGain();master.gain.value=active?1:0
  const limiter=ctx.createDynamicsCompressor()
  limiter.threshold.value=-9;limiter.knee.value=8;limiter.ratio.value=5
  master.connect(limiter).connect(ctx.destination)
  for(const key of ['effects','hoca','ogrenci'])load(key)
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
export function toggleSound(on){
 active=on
 if(master)master.gain.value=on?1:0
}
function clip(key,i,level=1,rate=1,wait=0,unique=false){
 if(!active||!ctx||i===undefined||i<0)return
 if(!banks[key]){
  if(pending[key])pending[key].then(()=>{if(banks[key])clip(key,i,level,rate,wait,unique)})
  return
 }
 const talk=key!=='effects',start=ctx.currentTime+wait
 const offset=talk?3*i+delays[key][i]:i*2+(i===1?.17:0),duration=talk?2.84-delays[key][i]:i===1?1.7:1.94
 const src=ctx.createBufferSource(),gain=ctx.createGain()
 src.buffer=banks[key];src.playbackRate.value=rate
 src.connect(gain).connect(master)
 gain.gain.setValueAtTime(level,start)
 gain.gain.setValueAtTime(level,start+duration/rate-.07)
 gain.gain.linearRampToValueAtTime(0,start+duration/rate)
 if(unique){
  const previous=talking[key]
  if(previous)try{previous.stop(start)}catch{}
  talking[key]=src
 }
 src.start(start,offset,duration)
}
export function audio(i,level=1,rate=1){clip('effects',i,level*.66,rate)}
export function shout(i){
 if(!ctx||!active)return
 const index=[8,-1,-1,8,-1,-1,1,7,2,0,3,1,5,4,2,6,7,9][i]
 if(index<0)return
 const wait=Math.max(0,Math.min(1.25,studentUntil-ctx.currentTime))
 clip('hoca',index,.98,1,wait,true)
 lastTeacher=ctx.currentTime+wait
}
export function studentSound(a,self,near){
 if(!active||!ctx)return
 if(a===11){
  for(let i=0;i<4;i++)clip('effects',1,self?.88:.35,[.7,.62,.74,.67][i],i*.23)
  return
 }
 const n=({1:2,2:0,3:4,9:5,10:7,12:8})[a]
 if(n===undefined)return
 const time=ctx.currentTime
 if(!self&&(time-lastStudent<1.75||time-lastTeacher<1.38))return
 lastStudent=time
 studentUntil=time+(a===2?1.45:1.05)
 clip('ogrenci',n,self?.95:near?.68:.34,self?1:1.055,0,true)
}
export function preview(who){initSound();clip(who,0,.95,1,0,true)}
