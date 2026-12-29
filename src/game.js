// All authoritative rules run on the room owner's machine. Times are in game seconds.
export const acts=[
 ['Islık','whistle',1.15,12,17,'Fiyüüt!'],['Konuş','talk',1.35,14,9,'Psst!'],['Küfür','swear',1.6,23,32,'Hassiktir!'],
 ['Uçak fırlat','plane',1.75,26,28,'Uç bakalım!'],['Kalem','pen',.8,8,6,'Çıt çıt!'],['Kâğıt at','ball',1.1,13,13,'Hop!'],
 ['Sakız','gum',.95,10,10,'Pat!'],['Sıra vur','knock',1.45,19,23,'Tak tak!'],['Sandalye','chair',1.35,17,20,'Gıııc!'],
 ['Kopya çek','eye',1.15,20,4,'Şuna bir bakayım…'],['Kıkırda','laugh',2.5,0,25,'Puhaha!'],['Ritim tut','knock',1.24,18,26,'Tak tak tak tak!']
]
export const swears=['Hassiktir!','Ananı avradını sikeyim!','Hay amına koyayım!','Ananı bacını sikeyim!','Sikeyim böyle işi!','Siktir lan!']
export const moves=[0,1,2,11,3]
export const quiz=[
 ['Suyun formülü hangisi?','H₂O','O₂','CO₂',0],['Sofra tuzu hangisi?','HCl','NaCl','H₂',1],['Elektronun yükü nedir?','Artı','Nötr','Eksi',2],
 ['Altının simgesi hangisi?','Au','Ag','Al',0],['Oksijenin simgesi nedir?','K','O','N',1],['Protonun yükü nedir?','Eksi','Nötr','Artı',2],
 ['Karbondioksit hangisi?','CO₂','CH₄','NH₃',0],['Demirin simgesi nedir?','Cu','Fe','F',1],['Hangi madde bir elementtir?','Su','Tuz','Helyum',2],
 ['Atomun merkezinde ne var?','Elektron','Çekirdek','Bağ',1],['Helyumun simgesi nedir?','H','Hg','He',2],['Saf suyun 25 °C’de pH değeri?','7','2','12',0]
]
export const names='Efe İrem Can Deniz Ayaz Ela Arda Asya Mert Ceren Yiğit Elif Kerem Lina Umut Yağmur Berk Sude Emir Ada Kaan Eylül Ege Naz Merve Onur Tuna Alper Zeynep Ömer'.split(' ')
export const zone=['Pencere','Orta','Kapı']
export const clean=(s,n=14)=>typeof s==='string'?s.replace(/[\x00-\x1f\u202a-\u202e\u2066-\u2069<>]/g,'').trim().slice(0,n):''
const botStyle=[1,5,0,3,4,2,0,6,7,1,2,5,4,3,5,2,0,7,2,1,6,0,3,4,5,4,2,6,7,1]
const pick=a=>a[Math.floor(Math.random()*a.length)]
const blank=()=>({t:0,stage:'lobby',players:[],bots:false,locked:false,first:false,phase:'board',since:0,until:0,heat:0,exam:false,examAt:0,qs:[],target:-1,round:0,events:[]})
const seat=(id,name,look,bot=false)=>({id,name,look,bot,alive:true,a:-1,done:0,cool:0,score:0,rest:18,answers:[-1,-1,-1],rank:0})
export class Game {
 constructor(name,look,solo=false){
  this.seq=0;this.state=blank();this.state.bots=solo;this.state.players.push(seat(26,clean(name)||'Öğrenci',look));this.state.owner=26
 }
 find(id){return this.state.players.find(p=>p.id===id)}
 get live(){return this.state.players.filter(p=>p.alive)}
 add(n,l){
  const s=this.state, name=clean(n)
  if(s.stage!=='lobby'||s.locked||s.bots||!name||s.players.length>=30)return -1
  let id=s.owner^1
  if(this.find(id)){id=0;while(this.find(id))id++}
  s.players.push(seat(id,name,Number.isInteger(l)&&l>=0&&l<8?l:0));return id
 }
 drop(id){
  const s=this.state,p=this.find(id);if(!p)return
  if(s.stage==='lobby')s.players.splice(s.players.indexOf(p),1)
  else {p.gone=true;if(s.stage==='play'&&p.alive)this.out(p,false)}
 }
 emit(kind,data={}){const s=this.state;s.events.push({k:++this.seq,t:s.t,kind,...data});if(s.events.length>36)s.events.shift()}
 say(i){this.lastLine=this.state.t;this.emit('line',{i})}
 move(phase,dur){const s=this.state;s.phase=phase;s.since=s.t;s.until=s.t+dur}
 start(){
  let s=this.state
  if(s.stage!=='lobby'||(!s.bots&&(!s.locked||s.players.length<2)))return
  s.stage='play';s.round++;s.t=0;s.heat=0;s.target=-1;s.exam=false;s.examAt=s.first?1.3:31;s.events=[]
  s.players=s.players.map(p=>seat(p.id,p.name,p.look))
  if(s.bots)for(let i=0;i<30;i++)if(!this.find(i))s.players.push(seat(i,names[i],botStyle[i],true))
  this.nextBot=2.4;this.noiseAt=0;this.lastOut=0;this.pass=0;this.dare=0;this.lastBang=-5;this.lastScold=-5;this.move('board',6.8);this.emit('start');if(!s.first)this.say(0)
 }
 command(id,m){
  let s=this.state,p=this.find(id)
  if(!p||!m||typeof m!=='object'||p.gone)return id
  if(s.stage==='lobby'){
   if(m.type==='seat'&&Number.isInteger(m.id)&&m.id>=0&&m.id<30&&!this.find(m.id)){
    if(id===s.owner)s.owner=m.id;p.id=m.id;return p.id
   }
   if(id===s.owner){
    if(m.type==='lock'&&!s.bots&&typeof m.locked==='boolean')s.locked=m.locked
    if(m.type==='first')s.first=!s.first
    if(m.type==='start')this.start()
   }
  }else if(s.stage==='end'){
   if(id===s.owner&&m.type==='again'){
    s.stage='lobby';s.locked=false;s.players=s.players.filter(p=>!p.bot&&!p.gone).map(p=>seat(p.id,p.name,p.look));s.events=[];s.qs=[];s.exam=false
   }
  }else if(p.alive&&s.target!==id){
   if(m.type==='stop'&&p.a!==10){p.a=-1;p.cool=s.t+.18;p.liveMic=false}
   if(m.type==='act')this.action(p,m.a,m.q,m.msg)
   if(m.type==='micEnd'&&p.liveMic){p.liveMic=false;if(p.a===1){if(s.t-p.start>=1.35)this.finishAction(p);else{p.a=-1;p.cool=s.t+.18}}}
   if(m.type==='answer'&&s.exam&&Number.isInteger(m.q)&&m.q>=0&&m.q<3&&Number.isInteger(m.v)&&m.v>=0&&m.v<=2&&p.answers[m.q]===-1&&p.a!==9)this.answer(p,m.q,m.v)
  }
  return id
 }
 answer(p,q,v){
  const s=this.state;p.answers[q]=v
  const ok=quiz[s.qs[q]][4]===v
  if(ok){p.score+=15;p.rest=18}
  this.emit('answer',{id:p.id,ok,q})
 }
 action(p,a,q=0,msg='',mic=false){
  const s=this.state,t=s.t
  if((!moves.includes(a)&&a!==9)||p.a>=0||p.cool>t)return
  if(a===9&&(!s.exam||!Number.isInteger(q)||q<0||q>2||p.answers[q]!==-1))return
  p.a=a;p.done=t+acts[a][2];p.q=a===9?q:0;p.start=t;p.liveMic=mic
  if(a===2)p.swear=((p.swear??Math.floor(Math.random()*swears.length))+1)%swears.length
  this.emit('act',{id:p.id,a,mic,swear:a===2?p.swear:undefined,msg:a===1?clean(msg,48):''})
  if(a===1&&t-this.lastBang>.3){this.emit('bang',{id:p.id});this.lastBang=t}
  s.heat=Math.min(100,s.heat+acts[a][4]*(p.bot?.32:1))
  if(s.heat>=98&&s.phase==='board'&&s.until>t+1.35)s.until=t+1.35
  if(a===2&&!p.bot&&t-this.lastScold>3.4&&s.target<0){
   this.lastScold=t;this.say(pick([9,10]))
  }else if(t-this.lastLine>3.7&&a!==9&&(a===1||a===3||a===0||a===2||s.heat>70)){
   this.say(a===0?11:a===3?17:pick([9,10,12,13,16]))
  }
 }
 // Audio packets are authenticated by their room connection, never by a supplied seat number.
 micFrame(id){
  const s=this.state,p=this.find(id)
  if(s.stage!=='play'||s.bots||!p?.alive||p.gone||s.target===id)return false
  if(p.a===-1)this.action(p,1,0,'',true)
  if(p.a!==1||!p.liveMic)return false
  p.done=s.t+.45
  return true
 }
 finishAction(p){
  const s=this.state,a=p.a
  p.a=-1;p.liveMic=false;p.cool=s.t+.35
  if(a===9){
   if(!s.exam||p.answers[p.q]!==-1)return
   const friend=this.find(p.id^1),ans=friend?.answers[p.q]
   const v=ans>=0?ans:quiz[s.qs[p.q]][4]
   this.answer(p,p.q,v)
   this.emit('copied',{id:p.id,source:ans>=0?friend.name:'Sıra notu',v})
  }else{
   p.score+=acts[a][3];if(a!==10)p.rest=18
   this.emit('score',{id:p.id,a})
  }
 }
 out(p,smack){
  const s=this.state
  p.rank=this.live.length;p.alive=false;p.liveMic=false;p.a=-1;this.lastOut=s.t
  this.emit('out',{id:p.id,smack})
  if(this.live.length<=1){
   s.stage='end';s.winner=this.live[0]?.id??-1;if(this.live[0])this.live[0].rank=1
   s.target=-1;s.exam=false;this.emit('win')
  }else if(p.id===s.target){this.move('back',1.45)}
 }
 catch(p){
  const s=this.state
  s.target=p.id;this.move('walk',1.18+Math.floor(p.id/6)*.19);this.say(p.a===9?15:pick([9,10,14,12,13]));this.emit('catch',{id:p.id})
 }
 beginExam(){
  const s=this.state;s.exam=true;s.examAt=s.t+24;s.qs=[]
  while(s.qs.length<3){const i=Math.floor(Math.random()*quiz.length);if(!s.qs.includes(i))s.qs.push(i)}
  for(let p of s.players){p.answers=[-1,-1,-1];p.nextAnswer=s.t+1.3+Math.random()*2.1}
  this.say(6);this.emit('exam')
 }
 tick(dt){
  const s=this.state;if(s.stage!=='play')return
  s.t+=dt;const t=s.t,live=this.live,free=['board','turn','watch'].includes(s.phase)
  s.events=s.events.filter(e=>t-e.t<5)
  s.heat=Math.max(0,s.heat-dt*2.4)
  if(t>=s.examAt){
   if(s.exam){s.exam=false;s.examAt=t+46;this.say(8);this.emit('bell')}
   else if(free)this.beginExam()
  }
  if(t>=s.until){
   switch(s.phase){
    case 'board':this.move('turn',1.18);this.emit('alert');break
    case 'turn':this.move('watch',2.55+Math.random()*.8);s.heat=0;break
    case 'watch':this.move('board',3.9+Math.random()*1.9);break
    case 'walk':this.move('slap',.46);break
    case 'slap':{const target=this.find(s.target);if(target?.alive)this.out(target,true);if(s.stage==='end')return;break}
    case 'back':s.target=-1;s.heat=0;this.move('board',3.4+Math.random()*2);if(t-this.lastLine>3.5)this.say(s.exam?7:3);break
   }
  }
  if(s.phase==='board'&&t-this.lastLine>7.6)this.say(s.exam?7:pick([1,2,3,4,5]))
  const bots=live.filter(p=>p.bot&&p.a<0)
  if(t>=this.nextBot&&bots.length&&free){
   this.nextBot=t+.7+Math.random()*1.25
   const b=pick(bots)
   if(s.phase==='board'||Math.random()<(s.phase==='turn'?.55:.21))this.action(b,pick(moves))
  }
  for(const p of live){
   if(s.target===p.id)continue
   if(p.bot&&s.exam&&p.nextAnswer<t&&p.answers.includes(-1)&&p.a<0){
    const q=p.answers.indexOf(-1);p.nextAnswer=t+4+Math.random()*2
    if(Math.random()<.23)this.action(p,9,q)
    else this.answer(p,q,Math.random()<.86?quiz[s.qs[q]][4]:Math.floor(Math.random()*3))
   }
   p.rest=Math.max(0,p.rest-dt)
   if(p.a>=0&&p.done<=t)this.finishAction(p)
  }
  if(s.phase==='watch'){
   // Waiting forever leads to an involuntary laugh. Later, the lowest scorer has to take a risk.
   const sudden=t>170&&t-this.lastOut>6
   const exposed=live.filter(p=>p.rest<=0&&p.a<0)
   if(t-s.since<.24&&!live.some(p=>p.a===10)&&(sudden||exposed.length)){
    const worst=sudden?Math.min(...live.map(p=>p.score)):0
    const b=pick(sudden?live.filter(p=>p.score===worst):exposed)
    b.a=10;b.start=t;b.done=t+2.5;this.emit('act',{a:10,id:b.id});this.emit('forced',{id:b.id})
   }
   const seen=live.filter(p=>p.a>=0&&t-Math.max(s.since,p.start)>(p.a===9?.61:p.a===10?.26:.34))
   if(seen.length)this.catch(pick(seen))
  }
 }
 // Only the seatmate receives a whisper. Hide other students' choices.
 view(id){
  const s=this.state
  return {...s,players:s.players.map(p=>p.id===id?p:{...p,answers:p.answers.map(x=>x<0?-1:3)}),events:s.events.map(e=>e.msg&&e.id!==id&&(e.id^1)!==id?{...e,msg:''}:e)}
 }
}
