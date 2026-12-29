// Ordered data channels allow a small delta between two full snapshots.
// Each client only needs its own score, timer, and answers while playing.
const snap=(state,id)=>({id,state})
export function encode(game,slot){
 const s=game.state,id=slot.id
 const full=s.stage!=='play'||slot.round!==s.round||slot.stage!==s.stage||s.t-slot.fullTime>=4
 let packet
 if(full){
  packet=snap(game.view(id),id)
  slot.fullTime=s.t
 }else{
  packet={tick:[s.t,s.since,s.until,s.phase,s.target,s.heat,s.exam,s.examAt,s.qs],self:game.find(id),
   actions:s.players.map(p=>p.alive?p.a:-2),
   events:s.events.filter(e=>e.k>(slot.seq||0)).map(e=>e.msg&&e.id!==id&&(e.id^1)!==id?{...e,msg:''}:e)}
 }
 slot.seq=game.seq;slot.round=s.round;slot.stage=s.stage
 return JSON.stringify(packet,(_,v)=>typeof v==='number'&&!Number.isInteger(v)?Math.round(v*100)/100:v)
}
export function decode(data,prev){
 const packet=JSON.parse(data)
 if(packet.state&&Number.isInteger(packet.id)&&Array.isArray(packet.state.players))return packet
 if(!prev||!packet.tick||!packet.actions||!packet.self)return
 const {state:s,id}=prev
 ;[s.t,s.since,s.until,s.phase,s.target,s.heat,s.exam,s.examAt,s.qs]=packet.tick
 s.events=s.events.filter(e=>s.t-e.t<5).concat(packet.events)
 s.players=s.players.map((p,j)=>{
  if(p.id===id)return packet.self
  const a=packet.actions[j],e=packet.events.slice().reverse().find(e=>e.kind==='act'&&e.id===p.id)
  return {...p,alive:a!==-2,a:Math.max(-1,a),swear:e?.swear??p.swear,start:e?.t??p.start}
 })
 return prev
}
