import * as T from 'three'
import {quiz} from './game.js'
const W=1120,H=940
export function examDesk(scene,cam){
 const cv=document.createElement('canvas');cv.width=W;cv.height=H
 const g=cv.getContext('2d'),tex=new T.CanvasTexture(cv)
 tex.anisotropy=8;tex.colorSpace=T.SRGBColorSpace
 const page=new T.Mesh(new T.PlaneGeometry(.68,.57),new T.MeshBasicMaterial({map:tex}))
 page.rotation.x=-Math.PI/2;page.visible=false;scene.add(page)
 const ray=new T.Raycaster(),mouse=new T.Vector2()
 const navy='#182d47',blue='#21498d',red='#c93235'
 function text(t,x,y,px,c=navy,font='Nunito',align='left'){
  g.fillStyle=c;g.textAlign=align;g.font=px+'px '+font;g.fillText(t,x,y)
 }
 function stroke(x,y,u,v,c,w=3){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 function ring(x,y,r,c,w=4){g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 let cache='',hover=-1,question=-1
 function draw(s,p,x,z,active){
  page.visible=active
  if(!active){cache='';hover=-1;return}
  page.position.set(x,1.045,z-.486)
  const q=question=p.answers.indexOf(-1),row=quiz[s.qs[q]],checking=p.a===9
  const key=[p.id,p.name,s.qs,p.answers,checking,hover].join('|')
  if(cache===key)return
  cache=key
  const grad=g.createLinearGradient(0,0,W,H)
  grad.addColorStop(0,'#fffef5');grad.addColorStop(.66,'#fffbed');grad.addColorStop(1,'#f5e9cb')
  g.fillStyle=grad;g.fillRect(0,0,W,H)
  for(let j=0;j<6500;j++){g.fillStyle='#937f5510';g.fillRect(Math.random()*W,Math.random()*H,2,2)}
  g.strokeStyle='#35465566';g.lineWidth=3;g.strokeRect(21,22,W-42,H-44)
  text('10-B   /   KİMYA YAZILISI',67,104,56)
  text('Adı  '+p.name,70,186,48,blue,'Chalk')
  text('No. '+(p.id+1),720,181,41,blue,'Chalk')
  ring(984,116,69,red,5);text(q<0?'Bitti':(q+1)+'/3',984,137,57,red,'Chalk','center')
  stroke(64,228,1056,228,navy,5)
  if(q<0){
   let n=p.answers.filter((a,i)=>quiz[s.qs[i]][4]===a).length
   text('Sınav tamamlandı',560,395,74,navy,'Nunito','center')
   text(n+' doğru    +'+n*15+' puan',560,554,86,red,'Chalk','center')
   text('Tahtaya bakmak için C tuşuna bas.',560,709,46,blue,'Chalk','center')
  }else{
   let size=62
   while(size>37){g.font=size+'px Nunito';if(g.measureText(row[0]).width<990)break;size--}
   text(row[0],66,339,size)
   row.slice(1,4).forEach((a,j)=>{
    let y=446+j*143
    if(hover===j&&!checking){g.fillStyle='#ffe47890';g.fillRect(57,y-55,1000,115)}
    ring(132,y,39,hover===j?blue:navy,4);text('ABC'[j],132,y+18,48,navy,'Nunito','center')
    text(a,222,y+20,54);stroke(203,y+54,1047,y+54,'#95a4ac',2)
   })
   text(checking?'Bir göz atayım…':'Doğru şıkkı işaretle.',63,876,45,checking?red:blue,'Chalk')
  }
  p.answers.forEach((a,i)=>{
   const x=824+i*84,y=850
   ring(x,y,30,'#20385480',3)
   if(a>=0)text('ABC'[a],x,y+16,47,blue,'Chalk','center')
   else text(i+1,x,y+13,33,'#8791a1','Nunito','center')
  })
  tex.needsUpdate=true
 }
 function hit(x,y){
  if(!page.visible||question<0)return -1
  mouse.set(x/innerWidth*2-1,1-2*y/innerHeight);ray.setFromCamera(mouse,cam)
  const uv=ray.intersectObject(page,false)[0]?.uv
  if(!uv||uv.x<.039||uv.x>.96)return -1
  let j=Math.floor(((1-uv.y)*H-375)/143);return j>=0&&j<3?j:-1
 }
 return {draw,hit,over:(x,y)=>hover=hit(x,y)}
}
