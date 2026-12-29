import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,quiz} from '../src/game.js'
import {encode,decode} from '../src/protocol.js'
function advance(g,sec){for(let i=0;i<Math.round(sec/.04);i++)g.tick(.04)}
function pair(){
 const g=new Game('Deniz',1)
 g.add('Can',2);g.command(26,{type:'lock',locked:true});g.command(26,{type:'start'})
 return g
}
test('30 unique places, owner and seat selection',()=>{
 const g=new Game('A',0)
 assert.equal(g.command(26,{type:'seat',id:0}),0)
 assert.equal(g.state.owner,0)
 const other=g.add('Efe',2)
 assert.equal(other,1)
 assert.equal(g.command(1,{type:'seat',id:0}),1)
 g.command(1,{type:'start'});assert.equal(g.state.stage,'lobby')
 for(let i=2;i<30;i++)assert.equal(g.add('B'+i,1),i)
 assert.equal(g.add('Extra',1),-1)
 g.command(0,{type:'lock',locked:true});g.command(0,{type:'start'})
 assert.equal(g.live.length,30)
 assert.equal(g.live.filter(p=>p.bot).length,0)
})
test('board safe, turn can cancel, looking catches, last wins and rematch',()=>{
 const g=pair(),s=g.state
 g.command(26,{type:'act',a:3});advance(g,2);assert.equal(g.find(26).score,26)
 advance(g,5);assert.equal(s.phase,'turn');g.command(26,{type:'act',a:3});advance(g,.9)
 g.command(26,{type:'stop'});advance(g,.55);assert.equal(s.phase,'watch')
 g.command(27,{type:'act',a:0});advance(g,.4);assert.equal(s.phase,'walk');assert.equal(s.target,27)
 advance(g,3);assert.equal(s.stage,'end');assert.equal(s.winner,26)
 assert.equal(g.find(27).rank,2)
 assert.ok(s.events.find(e=>e.kind==='out'&&e.smack))
 g.command(27,{type:'again'});assert.equal(s.stage,'end')
 g.command(26,{type:'again'});assert.equal(s.stage,'lobby');assert.equal(g.live.length,2)
})
test('exam copies a desk partner, hears desk bang and protects whispers',()=>{
 const g=pair(),s=g.state
 g.beginExam()
 const key=quiz[s.qs[0]][4]
 g.command(27,{type:'answer',q:0,v:key})
 g.command(26,{type:'act',a:9,q:0});advance(g,1.7)
 assert.equal(g.find(26).answers[0],key);assert.equal(g.find(26).score,15)
 g.command(26,{type:'act',a:1,msg:'Merhaba'})
 assert.ok(s.events.some(e=>e.kind==='bang'))
 assert.ok(g.view(27).events.some(e=>e.msg==='Merhaba'))
 assert.ok(!g.view(3).events.some(e=>e.msg))
 advance(g,7);g.command(26,{type:'act',a:9,q:1});advance(g,.7)
 assert.equal(s.target,26)
})
test('disconnect removes a player and releases their seat',()=>{
 const g=new Game('A',0);let n=g.add('B',2);g.drop(n);assert.equal(g.add('C',1),n)
 const a=pair();a.drop(27);assert.equal(a.state.stage,'end');assert.equal(a.state.winner,26)
 a.command(26,{type:'again'});assert.equal(a.live.length,1)
})
test('full game reaches one survivor, deltas match the owner',()=>{
 let g=new Game('Test',0,true);g.start()
 let slot={id:27},cli,max=0,len=0,n=0
 for(let i=0;i<5000;i++){
  const data=encode(g,slot)
  max=Math.max(max,Buffer.byteLength(data));len+=Buffer.byteLength(data);n++
  cli=decode(data,cli)
  const s=cli.state
  assert.equal(s.phase,g.state.phase)
  assert.equal(s.players.filter(p=>p.alive).length,g.live.length)
  assert.equal(s.players.find(p=>p.id===27).score,g.find(27).score)
  assert.equal(s.exam,g.state.exam)
  if(s.stage==='end')break
  advance(g,.16)
 }
 assert.ok(max<15000)
 assert.equal(g.state.stage,'end');assert.equal(g.live.length,1)
 assert.ok(g.state.winner>=0)
 console.log({messages:n,avgBytes:Math.round(len/n),max,seconds:Math.round(g.state.t)})
})
test('four beat desk rhythm earns points, can be stopped and can be caught',()=>{
 const g=pair()
 g.command(26,{type:'act',a:11});advance(g,1.7)
 assert.equal(g.find(26).score,18)
 g.command(26,{type:'act',a:11});advance(g,.18);g.command(26,{type:'stop'})
 assert.equal(g.find(26).a,-1)
 advance(g,6.45)
 assert.equal(g.state.phase,'watch')
 g.command(26,{type:'act',a:11});advance(g,.44)
 assert.equal(g.state.target,26)
})
test('only the owner can close admission, reopen it and start with real players',()=>{
 const g=new Game('boss',0),s=g.state
 const guest=g.add('friend',4)
 g.command(guest,{type:'lock',locked:true});assert.equal(s.locked,false)
 g.command(26,{type:'bots'});assert.equal(s.bots,false)
 g.command(26,{type:'start'});assert.equal(s.stage,'lobby')
 g.command(26,{type:'lock',locked:true})
 assert.equal(g.add('late',3),-1)
 g.command(guest,{type:'start'});assert.equal(s.stage,'lobby')
 g.command(26,{type:'lock',locked:false})
 assert.equal(g.add('another',0),0)
 g.command(26,{type:'lock',locked:true})
 g.command(26,{type:'start'})
 assert.equal(s.stage,'play')
 assert.equal(s.players.length,3);assert.equal(g.live.some(p=>p.bot),false)
 assert.equal(g.add('late',2),-1)
 g.command(26,{type:'lock',locked:false});assert.equal(s.locked,true)
 g.drop(guest);g.drop(0);assert.equal(s.stage,'end')
 g.command(26,{type:'again'});assert.equal(s.locked,false)
})
test('mic requires a live participant and carries the risk of being seen',()=>{
 const g=pair()
 assert.equal(g.micFrame(4),false)
 advance(g,8.2)
 for(let i=0;i<10;i++){g.micFrame(27);advance(g,.08)}
 assert.equal(g.state.target,27)
 assert.equal(g.micFrame(27),false)
})
test('only five regular actions and exam copying are allowed',()=>{
 const g=pair()
 for(let a of [4,5,6,7,8,9,10,12])g.command(26,{type:'act',a})
 assert.equal(g.find(26).a,-1)
 g.command(26,{type:'act',a:2});let first=g.find(26).swear
 assert.ok([9,10].includes(g.state.events.at(-1).i))
 advance(g,2.1);g.command(26,{type:'act',a:2})
 assert.notEqual(g.find(26).swear,first)
})
