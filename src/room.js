import {encode,decode} from './protocol.js'
import Peer from 'peerjs'
import {Game} from './game.js'
const key='sonsira-tr-v3-'
const letters='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const generate=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>letters[x%32]).join('')
const options=document.querySelector('meta[name=signal]')?.content==='local'?{host:location.hostname,port:9000,path:'/room',secure:false,config:{iceServers:[]}}:{debug:0}
const isFrame=pcm=>typeof pcm==='string'&&pcm.length===640&&/^[A-Za-z0-9+/]+$/.test(pcm)
const issue={
 'unavailable-id':'Bu oda kodu kullanımda. Yeni oda açmayı dene.',
 'peer-unavailable':'Oda bulunamadı. Kodu kontrol et.',
 'browser-incompatible':'Bu tarayıcı WebRTC desteklemiyor.',
 'network':'Bağlantı kesildi. İnternetini kontrol et.'
}
export class Room {
 constructor(show,fail){this.show=show;this.fail=fail;this.all=new Map();this.closed=false}
 open(mode,name,look,code){
  this.mode=mode;this.host=mode!=='join';this.code=mode==='solo'?'':this.host?generate():code
  if(this.host)this.game=new Game(name,look,mode==='solo')
  if(mode==='solo'){this.run();return}
  this.timer=setTimeout(()=>this.error('Odaya bağlanılamadı. Ağını kontrol et veya tek kişilik oyna.'),16000)
  const peer=this.peer=new Peer(this.host?key+this.code:undefined,options)
  peer.on('open',()=>{
   if(this.closed||this.opened)return
   this.opened=true
   if(this.host){this.run();return}
   const c=this.conn=peer.connect(key+code,{reliable:true,serialization:'json'})
   c.on('open',()=>c.send({type:'hello',name,look}))
   c.on('data',data=>{
    if(this.closed)return
    if(data?.error)return this.error(data.error)
    if(data?.type==='voice'){
     if(isFrame(data.pcm)&&Number.isInteger(data.id))this.listen?.(data.id,data.pcm)
     return
    }
    if(typeof data!=='string'||data.length>60000)return
    try{
     const d=decode(data,this.prev);if(!d)return;this.prev=d
     this.lastIn=performance.now();clearTimeout(this.timer);this.show(d.state,d.id)
     if(!this.loop)this.loop=setInterval(()=>{if(performance.now()-this.lastIn>22000)this.error('Oda sahibiyle bağlantı kesildi.')},2000)
    }catch{}
   })
   c.on('error',()=>this.error('Odaya bağlantı kurulamadı.'))
   c.on('close',()=>this.error('Oda kapandı veya bağlantı kesildi.'))
  })
  peer.on('connection',c=>{
   if(!this.host||this.closed||this.all.size>=35){c.close();return}
   let slot={id:-1,rate:0,time:0}
   this.all.set(c,slot)
   const disconnect=()=>{if(this.all.delete(c)&&slot.id!==-1){this.game.drop(slot.id);this.broadcast()}}
   const timeout=setTimeout(()=>{if(slot.id===-1){disconnect();c.close()}},12000)
   c.on('error',disconnect);c.on('close',disconnect)
   c.on('data',m=>{
    if(!this.all.has(c)||!m||typeof m!=='object')return
    const now=performance.now()
    if(m.type==='voice'){
     if(slot.id>=0){
      if(!slot.voiceAt||now-slot.voiceAt>1000){slot.voiceAt=now;slot.frames=0}
      if(++slot.frames<=22)this.routeVoice(slot.id,m.pcm)
     }
     return
    }
    if(now-slot.time>1000){slot.time=now;slot.rate=0}
    if(++slot.rate>15)return
    if(slot.id<0){
     if(m.type!=='hello')return
     clearTimeout(timeout)
     slot.id=this.game.add(m.name,m.look)
     if(slot.id<0){c.send({error:this.game.state.stage!=='lobby'?'Maç başladı. Yeni turu bekle.':this.game.state.locked?'Oda kilitli. Kurucunun kilidi açmasını bekle.':'Oda dolu veya ismin geçersiz.'});setTimeout(()=>c.close(),450);return}
    }else slot.id=this.game.command(slot.id,m)
    this.dirty=true
   })
  })
  peer.on('error',e=>{
   if((e.type==='network'||e.type==='socket-error')&&this.opened)return
   if(e.type==='webrtc'&&this.host&&this.opened)return
   this.error(issue[e.type]||'Oda sunucusuna ulaşılamadı. Ağını kontrol et.')
  })
  peer.on('disconnected',()=>{if(this.opened&&!this.closed)setTimeout(()=>{if(!this.closed&&peer.disconnected&&!peer.destroyed)peer.reconnect()},1600)})
 }
 run(){
  clearTimeout(this.timer);this.broadcast()
  let last=performance.now(),acc=0
  this.loop=setInterval(()=>{
   const now=performance.now();acc+=Math.min(.5,(now-last)/1000);last=now
   const before=this.game.seq
   while(acc>=.04){this.game.tick(.04);acc-=.04}
   const playing=this.game.state.stage==='play'
   if(this.dirty||now-this.lastSend>(playing?160:1600)||before!==this.game.seq)this.broadcast()
   else if(playing)this.show(this.game.state,this.game.state.owner)
  },40)
 }
 broadcast(){
  if(this.closed)return
  this.dirty=false;this.lastSend=performance.now()
  this.show(this.game.state,this.game.state.owner)
  for(const [c,slot] of this.all)if(c.open&&slot.id>=0&&(c.dataChannel?.bufferedAmount||0)<60000){
   c.send(encode(this.game,slot))
  }
 }
 routeVoice(id,pcm){
  if(!isFrame(pcm)||!this.game.micFrame(id))return
  const s=this.game.state
  if(id!==s.owner)this.listen?.(id,pcm)
  for(const [c,slot] of this.all){
   if(slot.id>=0&&slot.id!==id&&c.open&&(c.dataChannel?.bufferedAmount||0)<24000)c.send({type:'voice',id,pcm})
  }
 }
 speak(pcm){
  if(this.closed||!this.code)return
  if(this.host)this.routeVoice(this.game.state.owner,pcm)
  else if(this.conn?.open&&(this.conn.dataChannel?.bufferedAmount||0)<24000)this.conn.send({type:'voice',pcm})
 }
 send(m){
  if(this.closed)return
  if(this.host){this.game.command(this.game.state.owner,m);this.broadcast()}
  else if(this.conn?.open)this.conn.send(m)
 }
 error(msg){if(this.closed)return;this.close();this.fail(msg)}
 close(){
  this.closed=true;clearInterval(this.loop);clearTimeout(this.timer)
  this.conn?.close();this.peer?.destroy();this.all.clear()
 }
}
