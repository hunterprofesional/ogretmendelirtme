import {makeLook} from './controls.js'
import {microphone,stopMicrophone,playSpeech,initSound,audio,shout,studentSound,toggleSound,preview} from './audio.js'
import {moves,swears,acts,quiz,names,zone,clean} from './game.js'
import {Room} from './room.js'
import {createWorld} from './world.js'
import {icon} from './icons.js'
import {polite,lines} from './lines.js'
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const set=(e,h)=>{if(e._html!==h){e.innerHTML=h;e._html=h}}
const store=(key,value)=>{try{if(value===undefined)return localStorage.getItem('son.'+key);localStorage.setItem('son.'+key,value)}catch{}}
const modal=$('#modal'),home=$('#home'),lobby=$('#lobby'),play=$('#play'),toast=$('#toast')
const choice=a=>a[Math.floor(Math.random()*a.length)]
let look=+(store('look')||0),name=store('name')||'',sound=store('sound')!=='no',quality=Number(store('quality')??1),room,s,id,stage,world,labels=new Map(),lastT=0,seq=0,mode=0,chat=[],paperOpen=true
let voice,profile=window.voices||{},toastTimer,actTimer,lastRender=0
const rnd=['#36ad9f','#d7644e','#e6ac36','#719de6','#c45e85','#6764b6','#76a346','#4883a1']
const hair=['#372239','#673b26','#332231','#d56623','#753529','#191829','#a05027','#f9bf5b']
const people=()=>s.players.filter(p=>p.alive)
const find=i=>s.players.find(p=>p.id===i)
const me=()=>find(id)
const send=(type,props={})=>room?.send({type,...props})
let liveTalk=false,holding=false,broadcasting=false,filtered=store('polite')==='yes',quietTimer
const isOnline=()=>!!room?.code
function caption(i){return filtered&&polite[i]?polite[i]:lines[i]}
function micStatus(message){
 const el=$('#talking')
 el.hidden=!message
 el.textContent=message
}
function hear(sender,packet){
 if(!isOnline()||stage!=='play'||sender===id||!find(sender)?.alive)return
 playSpeech(sender,packet)
 if(holding||!sound)return
 clearTimeout(quietTimer);micStatus('🎙 '+find(sender).name+' konuşuyor')
 quietTimer=setTimeout(()=>{if(!holding)micStatus('')},360)
}
function release(){
 if(!holding)return
 holding=false
 stopMicrophone()
 micStatus('')
 if(broadcasting){broadcasting=false;send('micEnd')}
}
function pushTalk(){
 if(holding||stage!=='play'||!me()?.alive||s.target===id||modal.open)return
 if(!liveTalk||!isOnline()){doAct(1);return}
 if(me().a>=0||me().cool>s.t){notice('Önce hareketini bitir.',850);return}
 const current=room
 holding=true
 micStatus('Mikrofon açılıyor…')
 microphone(packet=>{
  if(holding&&room===current&&stage==='play'&&me()?.alive&&s.target!==id&&!modal.open)current.speak(packet)
  else release()
 },()=>{
  if(holding&&room===current){broadcasting=true;micStatus('● Canlı · Sınıf seni duyuyor')}
 }).catch(()=>{
  if(!holding||room!==current)return
  release();liveTalk=false
  doAct(1)
  notice('Mikrofon açılamadı. Hazır ses etkin. HTTPS bağlantısını ve izni kontrol et.',3800)
 })
}
window.addEventListener('keyup',e=>{if(e.code==='KeyC')release()})
window.addEventListener('blur',release)
window.addEventListener('pagehide',release)
document.addEventListener('visibilitychange',()=>{if(document.hidden)release()})
function notice(message,duration=2300){
 clearTimeout(toastTimer);toast.hidden=false;toast.textContent=message
 toastTimer=setTimeout(()=>toast.hidden=true,duration)
}
function say(i){
 if(voice)voice.pause()
 if(!sound)return
 if(!profile[i]||(filtered&&polite[i])){shout(filtered&&polite[i]?16:i);return}
 voice=new Audio(profile[i]);voice.play().catch(()=>{})
}
function setSound(){toggleSound(sound);$('#sound').innerHTML=icon(sound?'on':'off');store('sound',sound?'yes':'no');if(!sound&&voice)voice.pause()}
function closeModal(){modal.close();modal.innerHTML='';modal.oncancel=null}
function showModal(title,content,onclose=closeModal){
 release()
 modal.innerHTML='<header><h2>'+title+'</h2><button class="round" id="dismiss" aria-label="Kapat">'+icon('close')+'</button></header>'+content
 $('#dismiss').onclick=onclose;modal.oncancel=e=>{e.preventDefault();onclose()};if(!modal.open)modal.showModal()
}
function help(){
 showModal('Nasıl oynanır?',`
 <p><b>Son kalan kazanır.</b> Sıranı seç, hoca tahtaya bakarken yaramazlık yap. Dönmeye başladığında boşluk tuşuna bas ya da etkin harekete tekrar dokun. Gözü sınıftayken yakalanırsan elenirsin.</p>
 <p><b>Cesaretini göster.</b> Tamamladığın her hareket süreyi 18 saniyeye sıfırlar. Süren biterse hocanın önünde kıkırdayabilirsin. Gürültü arttıkça hoca erken döner.</p>
 <p><b>Sınavda</b> doğru şık 15 puan getirir. Kopya çekersen arkadaşının cevabını, boşsa sıradaki ipucunu alırsın. O da yanılabilir!</p>
 <p>Çevrim içi odada sadece katılanlar görünür. Kurucu herkesi bekleyip <b>Odayı kilitle</b> ve ardından <b>Dersi başlat</b> düğmesine basar.</p>
 <p>Fareyi hareket ettir veya telefonda ekranı kaydır. <b>C</b> ile konuş. Canlı mikrofonu Ayarlar’dan açarsan C’ye basılı tuttuğun sürece sınıf seni duyar.</p><p> <b>R</b> ile tahtaya dön. <b>E</b> sınav kâğıdına bak. Şıklara doğrudan dokun. <b>1–5</b> hareketler · <b>Boşluk</b> sus · <b>T</b> sıra arkadaşına yaz · <b>K</b> kopya. 170 saniyeden sonra en düşük puanlılar kıkırdar.</p>
 <button id="ok" class="btn gold">Anladım</button>`)
 $('#ok').onclick=closeModal
}
function settings(){
 showModal('Ayarlar',`
 <label>Grafik kalitesi<select id="quality"><option>Akıcı</option><option>Otomatik</option><option>Yüksek</option></select></label>
 <p>Telefonunda görüntü takılırsa Akıcı'yı seç. Yatay ekranda tüm sınıfı daha rahat görürsün.</p>
 <label class="switch"><input id="polite" type="checkbox" ${filtered?'checked':''}>Küfürleri filtrele</label>
 <label class="switch"><input id="microphone" type="checkbox" ${liveTalk?'checked':''}>C ile canlı mikrofon</label>
 <p>Çevrim içi maçta C’ye ya da Konuş düğmesine basılı tutarken sesin odadaki herkese gider. Bırakınca mikrofon kapanır. Kapalıyken karakterin hazır sesi çalar.</p>
 <div class="samples"><button data-play="hoca">Hoca sesini dinle</button><button data-play="ogrenci">Öğrenci sesini dinle</button></div>
 <p>Hoca bağırınca masaya vurur. Ağır küfürler yazıyla görünür. Filtre yalnızca oyunun hazır repliklerini etkiler. İstersen hocanın replikleri için kendi kayıtlarını yükle.</p>
 <label>Ek öğretmen kayıtları <input id="voices" type="file" multiple accept="audio/*"></label>
 <p id="voiceInfo">${Object.keys(profile).length} / 18 ek kayıt yüklü. Kendi ses dosyalarını 01.mp3 ile 18.mp3 arasında adlandırıp seçebilirsin. Kayıtlar yalnızca bu sekmede çalar.</p>
 <details><summary>Replik sırası</summary><ol>${lines.map((x,i)=>'<li>'+caption(i)+'</li>').join('')}</ol></details>
 <p>Oyun ayarları açıkken çevrim içi maç devam eder.</p>
 <button id="ok" class="btn gold">Tamam</button>`)
 $('#microphone').onchange=e=>{liveTalk=e.target.checked}
 $('#polite').onchange=e=>{
  filtered=e.target.checked;store('polite',filtered?'yes':'no')
  if(filtered&&voice)voice.pause()
  $$('#modal details li').forEach((el,i)=>el.textContent=caption(i))
 }
 $$('[data-play]').forEach(btn=>btn.onclick=()=>{sound=true;setSound();if(filtered&&btn.dataset.play==='ogrenci')studentSound(1,true,false);else preview(btn.dataset.play)})
 const select=$('#quality');select.value=select.options[quality].value
 select.onchange=()=>{quality=select.selectedIndex;store('quality',quality)}
 $('#voices').onchange=e=>{
  for(const file of e.target.files){
   const n=parseInt(file.name)-1
   if(n>=0&&n<lines.length&&file.type.startsWith('audio/')){
    if(profile[n]?.startsWith('blob:'))URL.revokeObjectURL(profile[n])
    profile[n]=URL.createObjectURL(file)
   }
  }
  $('#voiceInfo').textContent=Object.keys(profile).length+' / 18 ek kayıt bu sekmeye eklendi.'
 }
 $('#ok').onclick=closeModal
}
function avatar(i){
 return `<button type="button" class="face ${i===look?'selected':''}" style="--c:${rnd[i]}" aria-label="Karakter ${i+1}" data-look="${i}"><svg viewBox="0 0 40 40"><path fill="${hair[i]}" d="M6 28Q1 2 20 3Q39 1 34 32H6"/><rect x="7" y="10" width="26" height="25" rx="11" fill="${['#ffbe8a','#f4ad7f','#d89369','#f5bf95'][i%4]}"/><path d="${i%2?'M5 21Q6 0 25 5L35 12L34 20 18 12Q14 19 5 21':'M6 19V9L10 12 9 4 17 6 22 2 32 7 36 19 23 14 12 17 13 14Z'}" fill="${hair[i]}"/><g fill="#261d27"><ellipse cx="14" cy="22" rx="1.7" ry="2.3"/><ellipse cx="26" cy="22" rx="1.7" ry="2.3"/></g><path d="M17 28q3 3 7-1" fill="none" stroke="#843d32" stroke-width="1.8" stroke-linecap="round"/></svg></button>`
}
function entry(type,code=''){
 if(!code)initSound()
 const joining=type==='join',solo=type==='solo'
 showModal(solo?'Botlarla oyna':joining?'Odaya katıl':'Oda oluştur',`
 <p>${solo?'29 botla aynı sınıftasın. Sıranı seç ve son kalan sen ol.':joining?'Arkadaşının verdiği 6 karakterli oda kodunu gir.':'Arkadaşlarına oda kodunu gönder. Herkes gelince odayı kilitle, ardından dersi başlat. Oyun boyunca sekmeni açık tut.'}</p>
 <form id="entry">
 <label>Takma adın<input id="name" maxlength="14" placeholder="Öğrenci" autocomplete="nickname" value="${escape(name)}"></label>
 <label>Karakterin<div class="avatars">${rnd.map((_,i)=>avatar(i)).join('')}</div></label>
 ${joining?'<label>Oda kodu<input id="code" maxlength="6" placeholder="ABC123" value="'+escape(code)+'" autocomplete="off" required minlength="6"></label>':''}
 <button class="btn gold" type="submit">${icon(solo?'bot':joining?'enter':'add')}${solo?'Sıranı seç':joining?'Katıl':'Odayı aç'}</button>
 </form>`)
 $$('.face').forEach(e=>e.onclick=()=>{look=+e.dataset.look;$$('.face').forEach(el=>el.classList.toggle('selected',el===e))})
 $('#entry').onsubmit=e=>{
  e.preventDefault();initSound()
  name=clean($('#name').value)||choice(names);store('name',name);store('look',look)
  const c=joining?$('#code').value.trim().toUpperCase():''
  if(joining&&!/^[A-Z0-9]{6}$/.test(c)){$('#code').value='';$('#code').focus();return}
  closeModal()
  if(!solo)showModal('Bağlanıyor…','<p>Çevrim içi sınıf hazırlanıyor.</p>',reset)
  room=new Room(receive,msg=>{reset();notice(msg,4000)});room.listen=hear
  try{room.open(type,name,look,c)}catch{reset();notice('Bağlantı kurulamadı.')}
 }
 if(!name)$('#name').focus();else if(joining&&!code)$('#code').focus()
}
function reset(){
 release();liveTalk=false;micStatus('')
 room?.close();room=null;s=null;stage=null;seq=0;mode=0;world?.renderer.setAnimationLoop(null);if(voice)voice.pause()
 home.hidden=false;lobby.hidden=play.hidden=true;document.body.classList.remove('playing')
 $('#end').hidden=true;$('#deskChat').hidden=true;closeModal();$('#background').hidden=false
 if(location.hash)try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
}
function confirmExit(){
 showModal('Sınıftan çık?',`<p>${room.host&&room.code?'Odayı sen açtın. Çıkarsan herkesin bağlantısı kesilir.':'Ana menüye döneceksin.'}</p><button id="leave" class="btn gold">Çık</button>`)
 $('#leave').onclick=reset
}
function refreshLobby(){
 $('#count').innerHTML=icon('people')+' '+s.players.length+' / 30'
 const code=room.code
 const owner=find(s.owner)
 $('#lockInfo').hidden=!code
 set($('#lockInfo'),'<span class="'+(s.locked?'closed':'open')+'">'+icon(s.locked?'lock':'unlock')+(s.locked?'Oda kilitli':'Katılıma açık')+'</span><span>Kurucu · '+escape(owner?.name)+'</span>')
 set($('#invite'),code?`Oda kodu<button id="copy">${code}${icon('copy')}</button><button class="link" id="link">Davet linki</button>`:'')
 let html=zone.map((z,i)=>'<strong>'+['Pencere','Orta','Duvar / Kapı'][i]+'</strong>').join('')
 for(let n=0;n<30;n+=2){
  html+='<div class="pair">'
  for(let i=n;i<n+2;i++){let p=find(i);html+='<button data-seat="'+i+'" class="'+(i===id?'mine':'')+'" '+(p&&i!==id?'disabled':'')+' title="'+escape(p?.name??'Koltuk '+(i+1))+'">'+(p?i===id?'Sen':escape(p.name):'Boş')+'</button>'}
  html+='</div>'
 }
 set($('#seats'),html)
 set($('#seatinfo'),zone[id%6>>1]+' · '+(Math.floor(id/6)+1)+'. sıra &nbsp; / &nbsp; Sıra arkadaşın &nbsp; <b>'+escape(find(id^1)?.name??(s.bots?names[id^1]+' (bot)':'Boş'))+'</b>')
 const tick=(t,k,locked)=>`<label><input type="checkbox" id="${k}" ${s[k]?'checked':''} ${locked?'disabled':''}>${t}</label>`
 set($('#modes'),tick('Sınavla başla','first',!room.host))
 const enough=s.bots||s.players.length>=2
 const ready=s.bots||s.locked&&enough
 const lock=code?'<button id="roomLock" class="btn '+(s.locked?'night':'gold')+'">'+icon(s.locked?'unlock':'lock')+(s.locked?'Kilidi aç':'Odayı kilitle')+'</button>':''
 const start='<button id="start" class="btn '+(ready?'gold':'night')+'" '+(ready?'':'disabled')+'>'+icon('play')+'Dersi başlat</button>'
 const tip=!code?'':!enough?'En az 2 oyuncu gerekli.'+(s.locked?' Davet için kilidi aç.':''):s.locked?'Hazırsanız dersi başlat.':'Herkes gelince odayı kilitle.'
 set($('#startWrap'),room.host?'<div class="launch">'+lock+start+'</div>'+(tip?'<div class="lobbyTip">'+tip+'</div>':''):'<div class="waiting">'+(s.locked?'Oda kilitlendi. Kurucu dersi başlatacak.':'Arkadaşların katılıyor. Sıranı seçebilirsin.')+'</div>')
}
async function copy(t){
 try{await navigator.clipboard.writeText(t);notice('Kopyalandı!')}catch{prompt('Kopyalamak için seç',t)}
}
lobby.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.hasAttribute('data-seat'))send('seat',{id:+b.dataset.seat})
 if(b.id==='copy')copy(room.code)
 if(b.id==='link'){
  if(location.protocol==='file:'){copy(room.code);notice('Yerel dosyada davet için oda kodunu paylaş.');return}
  copy(location.href.split('#')[0]+'#'+room.code)
 }
 if(b.id==='roomLock'&&room.host)send('lock',{locked:!s.locked})
 if(b.id==='start'&&room.host)send('start')
})
lobby.addEventListener('change',e=>{if(e.target.id==='first')send(e.target.id)})
function chatWindow(){
 const other=find(id^1)
 if(!me()?.alive)return
 if(!other?.alive){notice('Sıra arkadaşın yok.');return}
 const box=$('#deskChat')
 box.hidden=false;box.innerHTML=`<header>${icon('talk')} ${escape(other.name)}${other.bot?' · Bot':''}<button id="closechat">${icon('close')}</button></header><div id="history"></div>
 <div id="phrases"><button>Psst!</button><button>Cevap ne?</button><button>Hoca dönüyor!</button></div>
 <form><input autocomplete="off" placeholder="Bir şey fısılda…" maxlength="48" id="msg" required><button title="Gönder">${icon('plane')}</button></form>`
 $('#closechat').onclick=()=>box.hidden=true
 $('#deskChat form').onsubmit=e=>{
  e.preventDefault()
  if(me().a>=0||me().cool>s.t){notice('Önce hareketini bitir.');return}
  let msg=clean($('#msg').value,48)
  if(msg){send('act',{a:1,msg});$('#msg').value='';$('#msg').blur()}
 }
 $$('#phrases button').forEach(b=>b.onclick=()=>{$('#msg').value=b.textContent;$('#deskChat form').requestSubmit()})
 updateHistory();if(innerWidth>800)$('#msg').focus()
}
function updateHistory(){if(!$('#deskChat').hidden)set($('#history'),chat.slice(-4).map(x=>'<div>'+escape(x)+'</div>').join(''))}
function doAct(a){
 if(stage!=='play'||!me()?.alive||modal.open)return
 if(a===-1||a===me().a&&a!==9){release();send('stop');$('#deskChat').hidden=true;return}
 if(a===9){
  const q=me().answers.indexOf(-1)
  if(s.exam&&q>=0)send('act',{a,q})
  return
 }
 send('act',{a})
}
function choose(v){
 const p=me(),q=p.answers.indexOf(-1)
 if(!p.alive||!s.exam||p.a===9||q<0)return
 send('answer',{q,v});audio(6,.58,1.12)
}
const gaze=makeLook($('#scene'),()=>stage==='play'&&!modal.open&&me()?.alive,choose,()=>world)
function desk(on){paperOpen=!!on;gaze.forward();hud()}
function changeCam(){
 if(stage!=='play')return
 if(!me()?.alive){mode=mode===2?0:2;return}
 desk(false)
}
$('#cam').onclick=changeCam
$('#cmd').onclick=e=>{
 const b=e.target.closest('button')
 if(!b||b.dataset.a==='1'&&liveTalk&&isOnline())return
 doAct(+b.dataset.a)
}
$('#cmd').onpointerdown=e=>{
 const b=e.target.closest('button')
 if(b?.dataset.a==='1'&&liveTalk&&isOnline()){
  e.preventDefault();$('#cmd').setPointerCapture(e.pointerId);pushTalk()
 }
}
$('#cmd').onlostpointercapture=release
$('#cmd').onpointerup=release
$('#cmd').onpointercancel=release
$('#bars').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='note')desk(true);else if(b.id==='chatBtn')chatWindow()}
$('#copyAct').onclick=()=>doAct(9)
$('#fold').onclick=changeCam
$('#hush').onclick=()=>doAct(-1)
window.addEventListener('keydown',e=>{
 if(e.repeat||modal.open||stage!=='play')return
 if(e.key==='Escape'){release();$('#deskChat').hidden=true;changeCam();return}
 if(e.target.tagName==='INPUT')return
 if(e.code==='Space'){e.preventDefault();doAct(-1)}
 if(e.code==='KeyC'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();pushTalk();return}
 if(e.code==='KeyR')changeCam()
 if(e.key==='k'||e.key==='K')doAct(9)
 if(e.key==='t'||e.key==='T')chatWindow()
 if(e.code==='KeyE'&&s.exam)desk(!paperOpen)
 if(gaze.reading&&/^[123]$/.test(e.key))choose(+e.key-1)
 else if(!gaze.reading&&/^[1-5]$/.test(e.key))doAct(moves[+e.key-1])
})
function begin(){
 seq=0;chat=[];mode=0;paperOpen=true;delete $('#bars').dataset.finale;labels.clear();$('#labels').replaceChildren()
 $('#deskChat').hidden=true;$('#event').hidden=true;$('#end').hidden=true;document.body.classList.add('playing')
 for(const p of s.players){const d=document.createElement('div');d.className='label';$('#labels').append(d);labels.set(p.id,d)}
 if(!world)world=createWorld($('#scene'))
 gaze.forward();world.reset();gaze.reading=false
 world.renderer.setAnimationLoop(animate)
}
function receive(state,seat){
 s=state;id=seat;lastT=performance.now()
 if(holding&&(s.stage!=='play'||!me()?.alive||s.target===id))release()
 if(stage!==s.stage){
  micStatus('')
  stage=s.stage;home.hidden=true;lobby.hidden=stage!=='lobby';play.hidden=stage==='lobby';$('#background').hidden=!play.hidden
  closeModal()
  if(stage==='lobby'){
   world?.renderer.setAnimationLoop(null);$('#end').hidden=true;document.body.classList.remove('playing')
  }else if(stage==='play'){
   try{begin()}catch(err){console.error(err);reset();notice('3B görüntü açılamadı. WebGL 2 destekli tarayıcı kullan.',6000);return}
  }
 }
 if(stage==='lobby'){refreshLobby();return}
 for(const e of s.events)if(e.k>seq){seq=e.k;event(e)}
 if(stage==='end'&&$('#end').hidden)end()
 hud()
}
function event(e){
 const p=find(e.id),a=e.a
 if(e.kind==='line')say(e.i)
 if(['start','exam','bell'].includes(e.kind)){audio(5,.77);paperOpen=true;gaze.forward();$('#deskChat').hidden=true}
 if(e.kind==='act'){
  if(!e.mic)studentSound(a,e.id===id,e.id===(id^1),filtered)
  if(a===0)audio(0,e.id===id?1:.42)
  if(a===2&&e.id===id)notice(filtered?'#@!%':swears[e.swear]||acts[2][5],1550)
  if(a===1&&e.id===id&&!e.msg&&!e.mic)notice('Pişt! Baksana.',950)
  if(e.msg&&(e.id===id||e.id===(id^1))){
   chat.push((e.id===id?'Sen':p.name)+': '+e.msg)
   if(e.id!==id)notice(p.name+' fısıldadı: '+e.msg,3300)
   if(e.id===id&&find(id^1)?.bot)chat.push(find(id^1).name+': '+choice(['Hoca dönüyor!','Teneffüste anlat.','Kopya versene.','Sus, bizi atacak!']))
   updateHistory()
  }
 }
 if(e.kind==='catch'&&e.id===id){paperOpen=false;gaze.forward();$('#deskChat').hidden=true}
 if(e.kind==='bang')audio(1,.98,.87)
 if(e.kind==='alert')audio(6,.9,1.65)
 if(e.kind==='answer'&&e.id===id)notice(e.ok?'Doğru! +15 puan':'Yanlış cevap',1050)
 if(e.kind==='copied'&&e.id===id)notice(e.source+' → '+('ABC'[e.v])+' • '+(quiz[s.qs[p.q]][4]===e.v?'Doğru! +15':'Yanlış!'),1600)
 if(e.kind==='out'){
  if(e.smack){audio(3,1.37,1.12);studentSound(12,e.id===id,false)}
  if((e.id===id||e.id===(id^1)))$('#deskChat').hidden=true
  const el=$('#event');el.textContent=(e.smack?'ŞAK! ':'')+(e.id===id?'ELENDİN':p.name+' dışarı!')
  el.hidden=false;clearTimeout(actTimer);actTimer=setTimeout(()=>el.hidden=true,1170)
 }
 if(e.kind==='win')audio(5)
}
const statusMap={board:['board','TAHTAYA BAKIYOR','#54f9c6'],turn:['alert','DÖNÜYOR · SUS!','#ffde62'],watch:['eye','SİZE BAKIYOR','#ff8984'],walk:['alert','YAKALANDI','#ff9684'],slap:['alert','YAKALANDI','#ff9684'],back:['board','GERİ DÖNÜYOR','#8ad9f2']}
function hud(){
 const p=me(),live=people().length
 if(!p)return
 const [i,label,c]=statusMap[s.phase],watch=$('#watch')
 const target=s.target>=0?find(s.target):null
 watch.style.setProperty('--state',c)
 set(watch,icon(i)+(s.phase==='walk'||s.phase==='slap'?(s.target===id?'YAKALANDIN!':escape(target?.name)+' yakalandı'):label)+'<u></u>')
 const line=s.events.slice().reverse().find(e=>e.kind==='line'&&s.t-e.t<(e.i>=9?2.45:3.35))
 set($('#speech'),line?caption(line.i):'')
 const meter=(v,col)=>'<span class="meter"><i style="--fill:'+col+';width:'+Math.ceil(Math.min(1,v)*100)+'%"></i></span>'
 const cmd=$('#cmd'),bars=$('#bars')
 gaze.reading=Boolean(s.exam&&paperOpen&&p.alive&&s.stage==='play'&&s.target!==id)
 play.classList.toggle('reading',gaze.reading)
 $('#examTools').hidden=!gaze.reading
 $('#directions').hidden=gaze.reading||!p.alive
 $('#hint').hidden=gaze.reading||s.t>4||!p.alive
 $('#hint').textContent=matchMedia('(pointer:coarse)').matches?'Ekranı kaydırarak etrafına bak':'Fareyle bak · C ile '+(isOnline()&&liveTalk?'bas-konuş':'konuş')+' · R ile ortala'
 $('#copyAct').disabled=p.answers.indexOf(-1)<0||p.a===9
 $('#cam').hidden=gaze.reading
 $('#bottom').hidden=gaze.reading
 $('#speech').hidden=gaze.reading
 const counter=gaze.reading?icon('pen')+Math.ceil(s.examAt-s.t)+' sn':icon('people')+live+' / '+s.players.length
 set($('#stats'),'<span>'+counter+'</span><span>'+icon('star')+p.score+'</span>')
 if(p.alive&&s.stage==='play'&&s.t>170&&s.t<170.85&&!bars.dataset.finale){bars.dataset.finale=1;notice('Final! Puanı en düşük olan kıkırdar.',3800)}
 if(!p.alive||s.stage==='end'){
  cmd.hidden=true;set(bars,'Elendin · '+p.rank+'. oldun &nbsp; | &nbsp; Sınıfı izliyorsun')
 }else{
  cmd.hidden=gaze.reading
  set(cmd,moves.map((a,k)=>{
   const [n,ic]=acts[a],talk=a===1,hot=talk?'C':k+1
   const title=talk&&liveTalk&&isOnline()?'Basılı tut · Canlı mikrofon':n+' · '+acts[a][2]+' sn · +'+acts[a][3]+' puan'
   return '<button data-a="'+a+'" title="'+title+'"><kbd>'+hot+'</kbd>'+icon(talk&&liveTalk&&isOnline()?'mic':a===11?'rhythm':ic)+n+'</button>'
  }).join(''))
  for(const b of cmd.children)b.classList.toggle('active',Number(b.dataset.a)===p.a)
  const action=p.a>=0?acts[p.a][0]+' '+meter(1-(p.done-s.t)/acts[p.a][2],'#7effeb'):(p.rest<5?'Hareket et! ':'Sıkıntı ')+meter(1-p.rest/18,p.rest<5?'#ff6743':'#ffc549')+' '+Math.ceil(p.rest)+'s'
  set(bars,'<span>'+action+'</span><span>Öfke '+meter(s.heat/100,'#fa7051')+'</span>'+(s.exam?'<button id="note">Kâğıda bak · '+Math.ceil(s.examAt-s.t)+'s</button>':find(id^1)?.alive?'<button id="chatBtn">'+icon('talk')+escape(find(id^1).name)+'</button>':'<span>Yan sıra boş</span>'))
 }
 for(let other of s.players){
  const d=labels.get(other.id);if(!d)continue
  const self=id===other.id,caught=s.target===other.id,active=other.a>=0
  d._show=other.alive&&(self||(!other.bot&&innerWidth>860)||active||caught||other.id===(id^1))
  d.style.zIndex=self?'4':caught?'3':active?'2':'1';d.className='label'+(self?' self':'')+(active?' act':'')+(caught?' bad':'')
  const reaction=other.a===2?(filtered?'#@!%':swears[other.swear]||acts[2][5]):acts[other.a]?.[5]
  d.textContent=(self?'SEN':other.name)+(active?' · '+reaction:'')
 }
}
function animate(now){
 if(!s||stage==='lobby'||document.hidden)return
 if(now-lastRender<(quality===0?32:15))return
 lastRender=now
 const t=s.t+Math.max(0,Math.min(.18,(now-lastT)/1000))
 gaze.tick(now);world.draw(s,id,t,mode,quality,gaze)
 const u=$('#watch u');if(u)u.style.width=Math.max(0,(s.until-t)/(s.until-s.since||1)*100)+'%'
 for(const [i,d] of labels){
  const [x,y,ok]=world.seat(i)
  d.hidden=gaze.reading||me().a===11||!d._show||!ok||mode===2||i===id&&me().alive||x<0||x>innerWidth||y<55||y>innerHeight-30
  if(!d.hidden)d.style.transform='translate(-50%,-100%) translate('+Math.round(Math.max(40,Math.min(innerWidth-40,x)))+'px,'+Math.round(y)+'px)'
 }
}
function end(){
 const el=$('#end'),won=s.winner===id
 el.hidden=false;el.innerHTML=`<div class="card">${icon('trophy')}<small>DERS BİTTİ</small>
 <h2>${won?'Kazandın!':escape(find(s.winner)?.name??'')+' kazandı!'}</h2>
 <p>${me().rank}. oldun · ${me().score} puan · ${Math.floor(s.t)} saniye</p>
 ${room.host?'<button id="again" class="btn gold">Yeniden oyna</button>':'<p>Yeni turu oda sahibi açabilir.</p>'}
 <button id="main" class="btn night">Ana menü</button></div>`
 if(room.host)$('#again').onclick=()=>send('again')
 $('#main').onclick=reset
}
$$('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon))
$$('[data-entry]').forEach(e=>e.onclick=()=>entry(e.dataset.entry))
$$('.leave').forEach(e=>e.onclick=confirmExit)
$('[data-help]').onclick=help;$('#settings').onclick=settings
$('#sound').onclick=()=>{initSound();sound=!sound;setSound();if(sound)audio(6)}
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notice('Tarayıcın tam ekranı desteklemiyor.')}};setSound()
window.addEventListener('pointerdown',initSound)
window.addEventListener('pagehide',()=>room?.close())
document.fonts.load('60px Chalk');document.fonts.load('60px Nunito')
if(/^#[A-Z0-9]{6}$/.test(location.hash))entry('join',location.hash.slice(1))
