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
 const offset=talk?3*i+delays[key][i]:i*2+(i===1?.085:0),duration=talk?2.84-delays[key][i]:i===1?.34:1.94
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
 if(i===9||i===10){
  clip('effects',1,.71,.81,wait+.05)
  clip('effects',5,.41,2.05,wait+.8)
 }
 lastTeacher=ctx.currentTime+wait
}
export function studentSound(a,self,near,censored=false){
 if(!active||!ctx)return
 if(a===2&&censored){clip('effects',5,self?.68:.21,1.77);return}
 if(a===11){
  for(let i=0;i<4;i++)clip('effects',1,self?.88:.35,[.7,.62,.74,.67][i],i*.23)
  return
 }
 const n=({1:2,2:0,3:4,9:5,10:7,12:8})[a]
 if(n===undefined)return
 const time=ctx.currentTime
 if(!self&&(time-lastStudent<(a===2?1.15:1.75)||a!==2&&time-lastTeacher<1.38))return
 lastStudent=time
 studentUntil=time+(a===2?1.45:1.05)
 clip('ogrenci',n,self?.95:near?.68:.34,self?1:1.055,0,true)
}
export function preview(who){initSound();clip(who,0,.95,1,0,true)}

// Hold-to-talk is opt-in. No audio goes to local storage or a recording service.
// Each 60ms packet holds 480 companded audio samples.
let worklet,stream,input,node,nonce=0
const voicesAt=new Map()
const processor=`
class PushMic extends AudioWorkletProcessor{
 constructor(){super();this.frame=new Uint8Array(480);this.i=this.n=this.sum=this.timer=0}
 process(inputs){
  const samples=inputs[0]?.[0]
  if(!samples)return true
  for(let v of samples){
   this.timer+=8000;this.sum+=v;this.n++
   if(this.timer<sampleRate)continue
   this.timer-=sampleRate
   let x=Math.max(-1,Math.min(1,this.sum/this.n))
   this.frame[this.i++]=128+Math.round(127*Math.sign(x)*Math.sqrt(Math.abs(x)))
   this.sum=this.n=0
   if(this.i===480){this.port.postMessage(this.frame);this.i=0}
  }
  return true
 }
}
registerProcessor('son-sira-talk',PushMic)`
export function stopMicrophone(){
 nonce++
 if(node){node.port.onmessage=null;node.disconnect();node=null}
 if(input){input.disconnect();input=null}
 if(stream){for(const t of stream.getTracks())t.stop();stream=null}
}
export async function microphone(send,ready){
 stopMicrophone()
 const current=nonce
 initSound()
 if(!navigator.mediaDevices?.getUserMedia||!ctx?.audioWorklet)throw Error('unsupported')
 if(!worklet){
  const url=URL.createObjectURL(new Blob([processor],{type:'text/javascript'}))
  worklet=ctx.audioWorklet.addModule(url).finally(()=>URL.revokeObjectURL(url))
 }
 await worklet
 if(nonce!==current)return
 const media=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false})
 if(nonce!==current){media.getTracks().forEach(t=>t.stop());return}
 stream=media
 input=ctx.createMediaStreamSource(stream)
 node=new AudioWorkletNode(ctx,'son-sira-talk',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]})
 node.port.onmessage=({data})=>{if(nonce===current)send(btoa(String.fromCharCode(...data)))}
 // The processor never writes the input into the output, preventing self-monitoring.
 input.connect(node);node.connect(ctx.destination);ready()
}
export function playSpeech(id,frame){
 if(!active||!ctx||ctx.state!=='running')return
 const time=ctx.currentTime
 let at=voicesAt.get(id)||0
 if(at>time+.34)return
 if(at<time)at=time+.08
 const bytes=atob(frame),buf=ctx.createBuffer(1,480,8000),a=buf.getChannelData(0)
 for(let j=0;j<480;j++){
  const x=(bytes.charCodeAt(j)-128)/127
  a[j]=x*Math.abs(x)
 }
 const src=ctx.createBufferSource()
 src.buffer=buf;src.connect(master);src.start(at);voicesAt.set(id,at+.06)
}
