const {PeerServer}=require('peer')
const w=require('werift')
PeerServer({port:9000,path:'/room'})
global.location={hostname:'127.0.0.1',protocol:'http:'}
global.document={querySelector:()=>({content:'local'})}
global.window={location}
global.RTCPeerConnection=class extends w.RTCPeerConnection{constructor(){super({iceServers:[],iceAdditionalHostAddresses:['127.0.0.1'],iceUseIpv6:false,iceUseIpv4:true})}}
global.RTCSessionDescription=w.RTCSessionDescription
global.RTCIceCandidate=w.RTCIceCandidate
global.WebSocket=require('ws')
const esbuild=require('esbuild')
const js=esbuild.buildSync({entryPoints:['src/room.js'],bundle:true,format:'esm',write:false}).outputFiles[0].contents
;(async ()=>{
  const Network=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))
  let delay=ms=>new Promise(r=>setTimeout(r,ms)),members=[],errors=[];
  async function wait(fn){for(let i=0;i<185;i++){if(fn())return true;await delay(100)}throw Error(JSON.stringify([errors,members.length,members[0].s?.players.length]))}
  function add(i){
   let m={};members.push(m);m.room=new Network.Room((s,id)=>{m.s=s;m.id=id},e=>{errors.push([i,e]);console.error(i,e)})
   m.room.open(i?'join':'host','Student'+i,i%8,members[0].room.code);return m
  }
  const host=add(0)
  await wait(()=>host.s);console.log("Host created")
  let friend=add(1);await wait(()=>friend.s);console.log("Peer joined",friend.id,host.id)
  friend.room.send({type:'lock',locked:true})
  friend.room.send({type:'start'})
  await delay(240)
  if(host.s.locked||host.s.stage!=='lobby')throw Error('Guest overrode owner')
  host.room.send({type:'start'})
  if(host.s.stage!=='lobby')throw Error('Open room started')
  host.room.send({type:'lock',locked:true})
  await wait(()=>friend.s.locked)
  let refusal=''
  const late=new Network.Room(()=>{refusal='admitted'},err=>refusal=err)
  late.open('join','Late guest',0,host.room.code)
  await wait(()=>refusal)
  if(!refusal.includes('kilitli')||host.s.players.length!==2)throw Error('Locked join: '+refusal)
  console.log('Lock rejected late join',refusal)
  host.room.send({type:'lock',locked:false})
  await wait(()=>!friend.s.locked)
  for(let i=2;i<30;i++){add(i); await delay(60)}
  await wait(()=>members.every(m=>m.s?.players.length===30))
  const seats=new Set(members.map(m=>m.id)).size
  console.log("30 peers",seats)
  if(seats!==30)throw Error("Seat collision")
  host.room.send({type:'first'});host.room.send({type:'lock',locked:true});host.room.send({type:'start'})
  await wait(()=>members.every(m=>m.s.stage==='play'))
  friend.room.send({type:'act',a:1,msg:'hi!'})
  await wait(()=>host.s.events.some(e=>e.msg==='hi!'))
  await wait(()=>members.every(m=>m.s.exam))
  const privateOK=members.slice(2).every(m=>!m.s.events.some(e=>e.msg==='hi!'))
  console.log("Privacy",privateOK)
  let heard=new Set()
  for(const [i,m] of members.entries())m.room.listen=(sender,data)=>{if(sender===friend.id&&data==='a'.repeat(640))heard.add(i)}
  await wait(()=>host.s.t>2)
  friend.room.speak('a'.repeat(640))
  await wait(()=>heard.size===29)
  if(heard.has(1))throw Error('Mic loopback')
  console.log('Voice relayed to 29 players')
  friend.room.send({type:'micEnd'})
  const revisions=members.map(m=>m.s.t)
  members.at(-1).room.close()
  await wait(()=>host.s.players.some(p=>p.gone))
  const status={errors,privateOK,latest:Math.max(...revisions),oldest:Math.min(...revisions),live:host.s.players.filter(p=>p.alive).length}
  for(let i=members.length-1;i>=0;i--)members[i].room.close()
  if(errors.length||!privateOK||status.live!==29)throw Error(JSON.stringify(status))
  return status
 })().then(r=>{console.log(r);process.exit(0)}).catch(e=>{console.error(e);process.exit(1)})
