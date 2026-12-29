import {examDesk} from './exam.js'
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const PI=Math.PI, sin=Math.sin,cos=Math.cos,clamp=x=>Math.max(0,Math.min(1,x))
const geom=new Map(),mats=new Map()
function geometry(key,fn){if(!geom.has(key))geom.set(key,fn());return geom.get(key)}
function mat(c){if(c?.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c)}
function insert(parent,o,x=0,y=0,z=0){parent.add(o);o.position.set(x,y,z);return o}
function group(p,...v){return insert(p,new T.Group(),...v)}
function make(p,g,c,...v){let m=insert(p,new T.Mesh(g,mat(c)),...v);m.receiveShadow=m.castShadow=true;return m}
function box(p,c,x,y,z,w,h,d,r=0){const m=make(p,geometry(r?[w,h,d,r].join():'box',()=>r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry()),c,x,y,z);if(!r)m.scale.set(w,h,d);return m}
function orb(p,c,x,y,z,w,h=w,d=w,n=12){const m=make(p,geometry('sphere'+n,()=>new T.SphereGeometry(1,n,Math.max(6,n*2/3|0))),c,x,y,z);m.scale.set(w,h,d);return m}
function cyl(p,c,x,y,z,r,h,b=r,n=12){const m=make(p,geometry('c'+[n,b/r],()=>new T.CylinderGeometry(1,b/r,1,n)),c,x,y,z);m.scale.set(r,h,r);return m}
function line(p,c,a,b,r=.025){const v=new T.Vector3(...a),u=new T.Vector3(...b).sub(v),m=cyl(p,c,...v.addScaledVector(u,.5).toArray(),r,u.length());m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.normalize());return m}
function ring(p,c,x,y,z,r,t=.012){return make(p,geometry('r'+[r,t],()=>new T.TorusGeometry(r,t,6,30)),c,x,y,z)}
function texture(w,h,fn){
 let cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');fn(g,w,h)
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function paint(tex,lit=true,opts={}){return new (lit?T.MeshLambertMaterial:T.MeshBasicMaterial)({map:tex,...opts})}
const vmat=new T.MeshLambertMaterial({vertexColors:true})
// Bake solid static parts to vertex colors, so a whole outfit or desk block is one draw.
function bake(p){
 const all=[]
 function gather(obj,matrix){
  const children=[...obj.children]
  for(const m of children){
   m.updateMatrix()
   const world=new T.Matrix4().multiplyMatrices(matrix,m.matrix)
   if(m.isGroup){gather(m,world);if(!m.children.length)obj.remove(m);continue}
   if(!m.isMesh||m.material.map||m.material.transparent||m.material===vmat||m.material.isMeshBasicMaterial)continue
   let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(world)
   const col=m.material.color,colors=new Float32Array(g.attributes.position.count*3)
   for(let j=0;j<colors.length;j+=3)col.toArray(colors,j)
   g.setAttribute('color',new T.BufferAttribute(colors,3));all.push(g);obj.remove(m)
  }
 }
 gather(p,new T.Matrix4())
 if(all.length){make(p,mergeGeometries(all),vmat);all.forEach(g=>g.dispose())}
 return p
}
function text(g,s,x,y,size,c='#fff',font='Chalk',align='left'){g.fillStyle=c;g.font=size+'px '+font;g.textAlign=align;g.fillText(s,x,y)}
function path(g,c,w,...points){g.beginPath();g.lineWidth=w;g.strokeStyle=c;for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);g.stroke()}
function grain(g,w,h,count,wide=2){for(let i=0;i<count;i++){g.fillStyle=Math.random()>.5?'#fff1':'#0001';g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*wide,Math.random()*2+.3)}}
function board(){
 return paint(texture(1536,512,(g,w,h)=>{
 const gr=g.createRadialGradient(500,260,50,500,260,990);gr.addColorStop(0,'#327568');gr.addColorStop(1,'#163e3d');g.fillStyle=gr;g.fillRect(0,0,w,h)
 grain(g,w,h,44000,3)
 text(g,'Kimyasal Bağlar',69,105,88,'#ffe08a')
 path(g,'#ffdd6c',4,65,125,435,121,577,127)
 text(g,'2 H₂ + O₂  →  2 H₂O',85,246,73)
 text(g,'Na⁺ + Cl⁻  →  NaCl',85,351,68,'#bbeffd')
 text(g,'İyonik bağ  /  Kovalent bağ',85,447,50)
 path(g,'#fff6',3,713,42,706,468)
 for(let i=0;i<3;i++){
  g.beginPath();g.ellipse(959,220,151,54,PI*i/3,0,PI*2);g.strokeStyle='#fff';g.lineWidth=4;g.stroke()
  g.fillStyle='#ffdc71';g.beginPath();g.arc(959+cos(i*PI/3)*151,220+sin(i*PI/3)*151,11,0,PI*2);g.fill()
 }
 g.beginPath();g.arc(959,220,23,0,PI*2);g.fill();text(g,'Atom',901,433,58)
 path(g,'#e2ffe6',6,1293,108,1291,202,1206,355,1216,368,1442,368,1457,355,1365,202,1365,108)
 path(g,'#fff',6,1276,108,1382,108)
 path(g,'#ffd969',7,1252,282,1293,267,1350,278,1406,273)
 text(g,'H₂O',1280,341,53,'#fcf797')
 for(let i=0;i<8;i++){g.beginPath();g.arc(1300+Math.random()*56,24+Math.random()*188,4+Math.random()*8,0,PI*2);g.strokeStyle='#b2f2ff';g.lineWidth=3;g.stroke()}
 }))
}
function book(p,x,y,z,c,angle=0,w=.41,d=.33){
 let a=group(p,x,y,z);a.rotation.y=angle
 box(a,c,0,.037,0,w,.073,d,.014);box(a,0xffefd2,.01,.037,.005,w-.01,.04,d+.002)
 box(a,0xfff0c8,.025,.075,-.04,w*.51,.005,d*.26);box(a,c,.025,.078,-.04,w*.37,.004,.009)
}
function paper(){
 return paint(texture(300,206,(g,w,h)=>{
 g.fillStyle='#fff9e7';g.fillRect(0,0,w,h);grain(g,w,h,1100)
 for(let x of [0,150]){
  for(let i=0;i<11;i++)path(g,'#92bbd8',1,x+5,32+i*15,x+146,32+i*15)
  path(g,'#f19998',2,x+26,0,x+26,206)
 }
 path(g,'#a18365',5,150,0,150,206)
 for(let i=0;i<5;i++)text(g,['Kimya','H₂O','Na + Cl','Bağlar','Oksijen'][i],35,32+i*15,17,'#233455')
 text(g,'A B C',184,63,25,'#c44537')
 for(let i=0;i<4;i++)path(g,'#5276bd',3,183,89+i*15,206,86+i*15,233,90+i*15,261,87+i*15)
 }))
}
function tile(){
 let m=texture(1024,1024,(g,w,h)=>{
 for(let i=0;i<10;i++)for(let j=-1;j<6;j++){
  const x=(j+(i%2)*.5)*204.8,y=i*102.4
  g.fillStyle=['#bf8d68','#ca9a75','#c4936c','#d1a27b','#cc9871'][Math.floor(Math.random()*5)];g.fillRect(x,y,205,103)
  g.strokeStyle='#764b394f';g.lineWidth=2;g.strokeRect(x,y,204.8,102.4)
  for(let l=0;l<34;l++){const v=Math.random()*99;path(g,'#63342213',Math.random()*3,x+9,y+v,x+92,y+v+Math.random()*4,x+194,y+v)}
 }
 grain(g,w,h,18000,7)
 });m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(2,2.4);return paint(m)
}
const metal=0x34526a,wood=0xbf673a,skin=0xf4ad7b,cream=0xfff2d4
const colors=[0x1a9c94,0xe25439,0xffac28,0x6487ec,0xbd446a,0x5e61bc,0x4ea158,0x3a678e]
const hair=[0x382439,0x512d25,0x2b2335,0xd67c37,0x703729,0x171d34,0x894836,0xf8bb5e]
function scenery(){
 return paint(texture(1024,512,(g,w,h)=>{
 const grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#78cdec');grad.addColorStop(.65,'#fff7ce');grad.addColorStop(1,'#ffefbb');g.fillStyle=grad;g.fillRect(0,0,w,h)
 for(let i=0;i<24;i++){
  let x=Math.random()*w,y=230+Math.random()*140;g.fillStyle='#c6d1ba';g.fillRect(x,y,130,340);g.fillStyle='#92afb4'
  for(let k=0;k<3;k++)for(let j=0;j<4;j++)g.fillRect(x+10+k*43,y+10+j*48,25,32)
 }
 for(let i=0;i<50;i++){
  let x=Math.random()*w,y=290+Math.random()*250
  for(let k=0;k<36;k++){g.fillStyle=['#90b965','#bcd970','#5fa989','#d2db78'][Math.floor(Math.random()*4)];g.beginPath();g.arc(x+Math.random()*100,y+Math.random()*80,Math.random()*38,0,PI*2);g.fill()}
 }
 }),false)
}
function classroom(scene){
 let room=group(scene),white=0xffedc6,base=0x5da8a0
 const smudge=paint(texture(128,128,g=>{const v=g.createRadialGradient(64,64,1,64,64,64);v.addColorStop(0,'#25102082');v.addColorStop(1,'#25102000');g.fillStyle=v;g.fillRect(0,0,128,128)}),false,{transparent:true,depthWrite:false})
 function shade(p,x,z,w,d,y=.011){let m=make(p,geometry('plane',()=>new T.PlaneGeometry()),smudge,x,y,z);m.rotation.x=-PI/2;m.scale.set(w,d,1);m.castShadow=false;return m}
 box(room,tile(),0,-.11,.85,12.8,.22,14.2)
 const far=group(room,0,0,7.86);far.rotation.y=PI
 box(far,white,0,2.49,0,12.86,5.25,.22)
 box(far,base,0,.8,.13,12.8,1.6,.1)
 box(far,0x317576,0,1.6,.19,12.8,.09,.11)
 for(let i=-5;i<=5;i++){
  box(far,wood,i,2.1,.17,1,.14,.18)
  line(far,metal,[i,2.1,.17],[i,2.22,.36],.035)
  if(i%3){
   box(far,colors[(i+6)%8],i,1.53,.29,.65,1.12,.24,.16)
   for(const d of [-1,1])line(far,colors[(i+6)%8],[i+.24*d,1.91,.32],[i+.41*d,1.16,.4],.102)
  }
 }
 box(room,white,0,2.58,-6.04,12.8,5.16,.22);box(room,base,0,.82,-5.91,12.8,1.64,.1)
 box(room,0x317576,0,1.61,-5.83,12.8,.085,.08);box(room,0x30525a,0,.12,-5.8,12.8,.24,.16)
 box(room,white,6.41,2.58,1,.24,5.16,14);box(room,base,6.25,.82,1,.12,1.64,14)
 box(room,0x317576,6.17,1.61,1,.09,.085,14);box(room,0x30525a,6.15,.12,1,.16,.24,14)
 // Windows, sill, trees and hot water radiators
 const sky=scenery()
 box(room,white,-6.39,.57,1,.2,1.14,14)
 box(room,white,-6.39,4.95,1,.2,.49,14)
 for(let i=0;i<4;i++){
  let a=group(room,-6.23,0,-4.22+3.49*i);a.rotation.y=PI/2
  box(a,sky,0,2.9,-.21,3.5,3.68,.05).castShadow=false
  for(let k of [-1.72,0,1.72])box(a,white,k,2.91,0,k===0?.09:.21,3.78,.19)
  for(let k of [1.09,3.77,4.73])box(a,white,0,k,0,3.55,.115,.18)
  box(a,0xf8dcb4,0,1.04,.06,3.5,.11,.43)
  for(let j=-6;j<=6;j++)box(a,0xe8d9bd,.202*j,.56,.09,.17,.68,.19,.035)
  for(let j=0;j<5;j++)box(a,[0x238383,0x40b0ac][j%2],-1.62+j*.12,3.08,.18+sin(j*2)*.09,.16,3.7-.04*j,.16,.05)
  line(a,0xd3944c,[-1.77,4.9,.26],[1.77,4.9,.26],.045)
 }
 const frame=0x854124
 box(room,frame,0,2.44,-5.78,7.76,2.69,.22,.05)
 box(room,0xe3ab61,0,2.44,-5.65,7.59,2.56,.07)
 box(room,board(),0,2.44,-5.6,7.45,2.44,.04)
 box(room,wood,0,1.1,-5.46,7.88,.1,.32)
 box(room,0x24323e,2,1.22,-5.4,.49,.13,.17,.025)
 for(let i=0;i<5;i++)box(room,[0xfffdee,0xf8cc61][i%2],-2+i*.27,1.19,-5.43,.17,.055,.054).rotation.y=sin(i)*.36
 // Portrait, anthem and address panels
 const tex=new T.TextureLoader().load(document.querySelector('#photo').src);tex.colorSpace=T.SRGBColorSpace
 for(let i=-1;i<=1;i++){
  let p=group(room,i*1.26,4.4,-5.795)
  box(p,frame,0,0,0,1.04,1.08,.15,.035);box(p,0xe7c381,0,0,.08,.97,1.01,.06)
  const poster=i===0?paint(tex,false):paint(texture(300,314,(g,w,h)=>{
   g.fillStyle='#fff5e1';g.fillRect(0,0,w,h)
   text(g,i<0?'İSTİKLÂL MARŞI':'GENÇLİĞE HİTABE',150,32,23,'#af1926','sans-serif','center')
   for(let n=0;n<22;n++)for(let j of [15,155])path(g,'#665447',3,j,49+n*11,j+95+Math.random()*34,49+n*11)
  }))
  box(p,poster,0,0,.127,.9,.94,.032)
 }
 const clock=group(room,4.78,3.98,-5.74)
 cyl(clock,0x492f2d,0,0,0,.54,.14,.54,48).rotation.x=PI/2
 cyl(clock,paint(texture(360,360,g=>{
  g.fillStyle='#fff7d9';g.fillRect(0,0,360,360)
  for(let i=1;i<=12;i++)text(g,i,180+sin(i*PI/6)*141,193-cos(i*PI/6)*141,39,'#29263a','Nunito','center')
 })),0,0,.081,.486,.03,.486,60).rotation.x=PI/2
 const hands=[0,1,2].map(i=>{const h=group(scene,4.78,3.98,-5.61+i*.012);box(h,i===2?0xde4533:0x342335,0,.114+.041*i,0,.039-i*.011,.25+i*.08,.012);return h})
 orb(room,0xae3626,4.78,3.98,-5.56,.052)
 // Flag and chemistry wall charts
 function plaque(a,w,h,draw){box(a,frame,0,0,0,w+.12,h+.12,.095);box(a,paint(texture(512,640,draw)),0,0,.062,w,h,.04)}
 plaque(group(room,-4.97,3.32,-5.72),1.37,2.07,(g,w,h)=>{
  g.fillStyle='#eb1731';g.fillRect(0,0,w,h);g.translate(256,300);g.rotate(PI/2)
  for(let i=0;i<2;i++){g.fillStyle=i?'#eb1731':'white';g.beginPath();g.arc(-50+37*i,0,124-i*24,0,PI*2);g.fill()}
  g.beginPath();for(let j=0;j<10;j++){let a=j*PI/5+PI,r=j%2?27:66;g.lineTo(110+r*cos(a),r*sin(a))}g.fillStyle='#fff';g.fill()
 })
 plaque(group(room,4.97,2.1,-5.72),1.5,1.84,(g,w,h)=>{
  g.fillStyle='#fffaec';g.fillRect(0,0,w,h);text(g,'ELEMENTLER',256,76,57,'#124561','Nunito','center')
  ;['H','He','Li','Be','B','C','N','O','F','Ne','Na','Mg'].forEach((v,i)=>{
   let x=24+(i%3)*158,y=110+Math.floor(i/3)*128
   g.fillStyle=['#da6754','#236e93','#d09934','#32897d'][i%4];g.fillRect(x,y,146,115);text(g,i+1,x+12,y+29,22,'white','Nunito');text(g,v,x+74,y+87,61,'white','Nunito','center')
  })
 })
 let door=group(room,6.105,0,-3.8);door.rotation.y=-PI/2
 box(door,0x723f2c,0,1.72,0,1.97,3.44,.22);box(door,wood,0,1.62,.115,1.72,3.24,.075)
 box(door,0x57352e,0,2.29,.19,.94,1.15,.09);box(door,0x8cbbca,0,2.29,.24,.84,1.04,.04)
 box(door,0xdbaf65,-.64,1.32,.26,.12,.3,.11);box(door,cream,-.52,1.37,.36,.31,.07,.1)
 box(door,paint(texture(360,120,g=>{g.fillStyle='#173651';g.fillRect(0,0,360,120);text(g,'10 - B',180,91,81,'#fff','Nunito','center')})),0,3.78,.16,1.12,.38,.09)
 let cork=group(room,6.14,2.99,.66);cork.rotation.y=-PI/2
 box(cork,wood,0,0,0,4.68,2.4,.135);box(cork,0xb6805a,0,0,.08,4.54,2.26,.08)
 for(let i=0;i<10;i++){let p=group(cork,(i%5-2)*.86,.46-(i/5|0)*.98,.16);p.rotation.z=sin(i*12)*.17;box(p,[0xfaf0ce,0x7edfc8,0xffb65d,0xfb897b][i%4],0,0,0,.69,.85,.02);orb(p,0xd74633,0,.34,.02,.04);for(let k=0;k<5;k++)box(p,0x93584a,0,.16-k*.09,.014,.4-sin(k*i)*.08,.015,.01)}
 for(let i=0;i<4;i++){const a=group(room,5.95,2.25,3.5+i*.91);a.rotation.y=-PI/2;box(a,wood,0,0,0,1,.18,.14);line(a,metal,[0,0,0],[0,.1,.22],.04);orb(a,colors[i],0,-.54,.25,.34,.62,.22)}
 // Chemistry teacher's desk and laboratory glass
 const desk=group(room,-3.55,0,-4.16)
 box(desk,0x8d4a32,0,.6,0,2.64,1.17,1.13,.04)
 box(desk,0xb96436,0,.64,.56,2.41,.91,.063)
 box(desk,0xe59a4e,0,1.25,0,2.95,.17,1.34,.05)
 for(let i=0;i<4;i++)book(desk,-.92,1.339+i*.075,.12,colors[i],sin(i)*.16,.71,.52)
 for(let i=0;i<3;i++){
  const p=group(desk,.25+i*.38,1.34,.22*sin(4*i))
  const c=[0x00c589,0xf08435,0x4f9de2][i]
  cyl(p,c,0,.17,0,.095,.34,.195);cyl(p,0xc2f5eb,0,.4,0,.064,.24,.063);cyl(p,0xf9ffff,0,.51,0,.087,.033)
  line(p,0xeafff5,[-.08,.04,.15],[-.052,.27,.105],.017)
 }
 shade(desk,0,0,4.1,2)
 const lectern=group(room,-1.32,0,-4.59)
 box(lectern,wood,0,.572,0,.88,1.11,.72,.04)
 box(lectern,0x985134,0,.61,.372,.72,.83,.038)
 box(lectern,0xf1a352,0,1.16,0,1.21,.146,.95,.05)
 book(lectern,-.316,1.24,-.16,colors[0],.07,.41,.34)
 shade(lectern,0,0,1.96,1.57)
 const books=group(room,5.72,0,5.26);books.rotation.y=-PI/2
 for(let i=-1;i<=1;i+=2)box(books,frame,1.72*i,1.11,0,.12,2.16,.63)
 for(let i=0;i<4;i++){box(books,wood,0,.12+i*.66,0,3.42,.12,.62);if(i<3)for(let j=0;j<17;j++)box(books,colors[(i*7+j)%8],-1.52+j*.19,.43+i*.66,0,.165,.48+sin(j)*.06,.41)}
 // Two-seat desks, chairs, books and school bags.
 const notebook=paper(),surface=paint(texture(512,190,(g,w,h)=>{
  g.fillStyle='#eca45d';g.fillRect(0,0,w,h);grain(g,w,h,3800,13)
  for(let k=0;k<25;k++){let j=Math.random()*h;path(g,'#8141201c',1.5,0,j,154,j+4,410,j,512,j+3)}
  text(g,'10/B',30,57,25,'#75351c9c');text(g,'☆',455,167,21,'#90542c')
 }))
 let desks=group(room),belongings=[]
 for(let row=0;row<5;row++)for(let col=0;col<3;col++){
  const a=group(desks,(col-1)*3.7,0,-2.14+row*1.86)
  shade(a,0,-.26,4.15,2.9)
  box(a,0x83462e,0,.902,-.56,2.57,.129,.86,.045)
  box(a,0xefac64,0,.957,-.56,2.59,.088,.88,.03)
  box(a,surface,0,1.003,-.56,2.54,.009,.84)
  box(a,wood,0,.64,-.92,2.4,.33,.093)
  box(a,metal,0,.65,-.38,2.32,.068,.41)
  for(let d of [-1,1]){
   for(let z of [-.87,-.24]){box(a,metal,d*1.14,.47,z,.077,.86,.077);box(a,0x1b2b32,d*1.14,.047,z,.124,.094,.122)}
   box(a,metal,d*1.14,.13,-.55,.091,.09,.72)
   const b=group(a,.61*d,0,0),k=row*6+col*2+(d===1?1:0)
   box(b,wood,0,.511,.091,.794,.122,.63,.045)
   box(b,0xc37542,0,1.016,.428,.858,.315,.108,.059)
   for(let l of [-1,1]){
    box(b,metal,.313*l,.605,.38,.062,1.156,.069)
    box(b,metal,.313*l,.257,-.139,.063,.507,.072)
    orb(b,0xd8cead,.318*l,1.02,.489,.024)
   }
   const things=belongings[k]=group(b)
   let note=box(things,notebook,0,1.02,-.51,.602,.013,.415);note.rotation.y=sin(k)*.13
   const pen=group(things,d*.429,1.035,-.47);pen.rotation.y=sin(k)*.22
   box(pen,colors[k%8],0,0,0,.035,.035,.292);box(pen,0xffde93,0,0,.158,.026,.027,.042)
   if(k%3!==0)book(things,d*.493,1.015,-.797,colors[(k+4)%8],cos(k)*.08,.267,.244)
   const bag=group(things,d*.449,.552,.21);bag.rotation.y=d*.48
   box(bag,colors[(k+3)%8],0,0,0,.379,.61,.339,.111)
   box(bag,0x293c53,0,-.069,.16,.31,.263,.111,.042);box(bag,cream,0,-.005,.22,.184,.037,.01)
   ring(bag,0x2d3244,0,.277,0,.082,.025)
   bake(things)
  }
 }
 bake(desks);bake(room)
 return {hands,shade,belongings}
}
const X=i=>((i%6>>1)-1)*3.7+(i%2?.61:-.61), Z=i=>-2.14+Math.floor(i/6)*1.86
function student(scene,id,look){
 const base=group(scene,X(id),0,Z(id)),body=group(base,0,.64,.072),head=group(body,0,.835,0)
 const ink=0x291e2a,shirt=colors[look],h=hair[look],face=[0xffbc8b,0xf1aa79,0xd2875f,0xffc998][id%4]
 const fixed=group(body)
 box(fixed,shirt,0,.283,0,.625,.61,.423,.139)
 orb(fixed,shirt,0,.49,-.012,.33,.16,.228)
 orb(fixed,0xffeed9,0,.558,0,.24,.125,.19)
 for(let d of [-1,1]){
  line(fixed,0x26374a,[d*.177,-.01,0],[d*.181,-.056,-.44],.142)
  line(fixed,0x2e3850,[d*.181,-.056,-.44],[d*.181,-.52,-.39],.098)
  box(fixed,0xf0ead3,d*.181,-.514,-.47,.223,.178,.325,.069)
  line(fixed,shirt,[d*.255,.46,0],[d*.33,.41,-.351],.107)
  orb(fixed,face,d*.288,.42,-.443,.091)
  if(id%3===2)box(fixed,cream,d*.22,.34,.2,.052,.39,.024)
  orb(head,face,d*.33,-.01,0,.083,.108,.058)
  orb(head,ink,d*.129,-.044,-.299,.033,.047,.027)
  orb(head,0xffffff,d*.125,-.03,-.32,.012)
 }
 orb(head,face,0,0,0,.355,.369,.328,16)
 orb(head,h,0,.144,.019,.384,.3,.365)
 orb(head,h,0,.033,.114,.368,.311,.28)
 orb(head,face,0,-.101,-.302,.046)
 line(head,ink,[-.07,-.188,-.287],[.06,-.178,-.287],.014)
 if(look===0||look===3||look===6){
  for(let k=-2;k<=2;k++)orb(head,h,k*.119,.318-Math.abs(k)*.035,-.144,.152,.173,.16).rotation.z=-.4
 }else if(look===1||look===4){
  orb(head,h,0,-.111,.242,.372,.439,.174)
  orb(head,0xf3cc64,0,.122,.4,.104,.089,.09)
  orb(head,h,0,.178,.469,.149,.225,.144)
 }else if(look===2){
  for(let k=0;k<9;k++)orb(head,h,.278*cos(k*.698),.202+sin(k*2)*.038,.273*sin(k*.698),.146)
 }else if(look===5){
  for(let d of [-1,1])orb(head,0xf5ce4e,.373*d,-.007,0,.075,.154,.162)
  ring(head,0x252647,0,.076,0,.39,.04)
 }else{
  orb(head,h,0,.429,.12,.19,.18,.189)
  ring(head,0xaf302f,0,.344,.14,.126,.022).rotation.x=PI/2
 }
 bake(head);bake(fixed)
 return {base,body,head,look}
}
function teacher(scene,shade){
 const root=group(scene),body=group(root,0,1.01,0),head=group(body,0,1.09,.05)
 const navy=0x202b46,wool=[navy,0x777478,0x877161,cream,navy,0x777478,0x857063,cream,navy],frame=0x241d25
 const torso=group(body)
 for(let i=0;i<9;i++)cyl(torso,wool[i],0,.763-i*.089,0,.318+sin(i*.62)*.03,.091,.318+sin((i+1)*.62)*.03,20).scale.z*=.75
 cyl(torso,0x1b263a,0,.837,0,.246,.112,.302,20)
 const arms=[],legs=[]
 for(let d of [-1,1]){
  let leg=group(root,d*.16,1,0);legs.push(leg)
  cyl(leg,0x273549,0,-.412,0,.153,.85,.123)
  box(leg,0x2f252d,0,-.886,.052,.261,.211,.424,.073)
  box(leg,0x1e1722,0,-.963,.06,.28,.073,.46,.033)
  bake(leg)
  let arm=group(body,d*.356,.694,0);arms.push(arm)
  orb(arm,navy,0,0,0,.145)
  for(let i=0;i<8;i++)cyl(arm,wool[i],0,-.081-i*.091,0,.149-.004*i,.096,.143-.004*i)
  orb(arm,skin,0,-.844,0,.129,.171,.123)
  orb(arm,skin,-d*.077,-.829,.079,.078)
  if(d===-1){
   line(arm,0x8e4e24,[0,-.739,-.16],[0,-1.19,1.22],.04)
   orb(arm,0x4a2119,0,-1.19,1.22,.05)
  }
  bake(arm)
 }
 bake(torso)
 const face=group(head)
 orb(face,skin,0,.01,0,.435,.505,.438,24)
 orb(face,0xe99e70,0,-.22,.036,.357,.312,.365,18)
 orb(face,0xe3e1d9,0,.193,-.062,.461,.386,.445,24)
 orb(face,0xc3c4c5,0,.024,-.164,.447,.394,.326)
 for(let j=-3;j<=3;j++){
  orb(face,j%2?0xeee9dc:0xdededa,j*.092,.483-j*j*.015,.049,.162,.113,.249,16).rotation.z=.31
 }
 for(let d of [-1,1]){
  orb(face,skin,d*.432,-.022,-.026,.092,.151,.091)
  orb(face,0xcf775b,d*.461,-.024,.043,.045,.084,.018)
  orb(face,0xcac7c2,d*.404,.133,-.003,.058,.209,.245)
  const ex=d*.18
  orb(face,0xffffee,ex,.021,.388,.123,.099,.055,18)
  orb(face,0x653821,d*.157,.007,.435,.047,.058,.021)
  orb(face,0x1d1d28,d*.157,.003,.45,.028,.034,.013)
  orb(face,0xffffff,d*.16,.02,.462,.012)
  const glasses=group(face,ex,0,.466);glasses.rotation.y=d*.21
  for(let k of [-1,1]){
   box(glasses,frame,0,.119*k,0,.316,.027,.027,.012)
   box(glasses,frame,.151*k,0,0,.028,.249,.028,.013)
  }
  line(face,frame,[d*.338,.086,.422],[d*.447,.025,-.061],.018)
  orb(face,0x635754,ex,.148,.418,.176,.047,.049).rotation.z=d*.343
  line(face,0xb36751,[d*.22,-.194,.333],[d*.253,-.24,.304],.009)
 }
 box(face,frame,0,0,.49,.102,.029,.031)
 orb(face,0xeea173,0,-.057,.475,.091,.17,.135)
 orb(face,0xf0a279,0,-.129,.544,.112,.096,.104)
 for(let j=0;j<2;j++)line(face,0xd38b69,[-.149,.254+j*.057,.359-j*.04],[.149,.254+j*.057,.359-j*.04],.01)
 const mouth=orb(head,0x5e2731,0,-.305,.378,.145,.073,.035)
 box(face,0xffefcf,0,-.255,.402,.178,.032,.021,.008)
 bake(face)
 const shadow=shade(root,0,0,1.68,1.26)
 return {root,head,mouth,body,arms,legs,shadow}
}
function pathTo(id,f){
 const side=id%2?1:-1,x=X(id)+side*1.14,z=Z(id)
 const t1=.14,t2=.39
 if(f<t1)return [0,-4.84+1.36*f/t1]
 if(f<t2)return [x*(f-t1)/(t2-t1),-3.48]
 return [x,-3.48+(z+3.48)*(f-t2)/(1-t2)]
}
function updateTeacher(h,s,t){
 const f=clamp((t-s.since)/(s.until-s.since||1)),walk=s.phase==='walk',back=s.phase==='back',slap=s.phase==='slap',board=s.phase==='board'
 const moving=walk||back,writing=board||s.phase==='turn',d=s.target%2?1:-1
 let pos=[0,-4.84],yaw=board?PI:s.phase==='turn'?PI*(1-f):.22*sin(t*2.8)
 if(s.target>=0&&(moving||slap)){
  const w=back?1-f:slap?1:f;pos=pathTo(s.target,w)
  yaw=w>.86?-d*PI/2*(back?1:clamp((w-.86)/.14)):w>=.14&&w<.39?Math.sign(pos[0])*PI*.5:0
  if(back)yaw+=PI
 }
 const bang=s.events.slice().reverse().find(e=>e.kind==='bang'),b=bang?(t-bang.t):10
 const hit=slap?sin(f*PI*.85):0
 h.root.position.set(pos[0],0,pos[1]);h.root.rotation.y=yaw
 h.body.position.y=1.01+(moving?.054*Math.abs(sin(t*12)):.017*sin(t*3))
 h.body.rotation.x=.047+hit*.37+(b<.45?.13*sin(b*7):0)
 h.head.rotation.y=sin(t*2.65)*.17;h.head.rotation.x=.06+hit*.46+.05*sin(t*5)
 h.legs[0].rotation.x=moving?.51*sin(t*12):.042;h.legs[1].rotation.x=-h.legs[0].rotation.x
 h.arms[0].rotation.x=writing?-.93-.16*sin(t*5):moving?.21*sin(t*12):-.52
 h.arms[0].rotation.z=-.2
 if(b>=0&&b<.59&&!moving&&!slap){
  const u=sin(b*PI/.59)
  h.root.rotation.y=yaw+((board?PI*1.51:-PI*.49)-yaw)*Math.min(1,u*1.82)
  h.arms[0].rotation.x=-1.12+.67*u
  h.arms[0].rotation.z=.1
 }
 h.arms[1].rotation.x=slap?-1.12-hit*.43:moving?-.57*sin(t*12):-.13
 h.arms[1].rotation.z=slap?1.13-1.62*f:.16
 h.mouth.scale.y=s.events.some(e=>e.kind==='line'&&t-e.t<2.9)?.083+.04*sin(t*23):.023
}
function debris(scene){
 const v=new Float32Array([-1,0,.7,0,0,-1.6,-.1,.1,.6, 0,0,-1.6,-.1,.1,.6,0,-.36,.6, 1,0,.7,0,0,-1.6,.1,.1,.6, 0,0,-1.6,.1,.1,.6,0,-.36,.6])
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(v,3));geo.computeVertexNormals()
 const plane=new T.MeshLambertMaterial({color:0xfff8e7,side:T.DoubleSide})
 return Array.from({length:12},()=>{const p=make(scene,geo,plane);p.scale.setScalar(.288);const ball=make(scene,geometry('ball',()=>new T.DodecahedronGeometry(.124)),0xffffe4);return [p,ball]})
}
export function createWorld(canvas){
 const render=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.08,85)
 scene.background=texture(4,512,(g,w,h)=>{const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#193b4b');sky.addColorStop(.45,'#559598');sky.addColorStop(1,'#0f2f41');g.fillStyle=sky;g.fillRect(0,0,w,h)})
 scene.fog=new T.FogExp2(0xffecc5,.011)
 const hemi=new T.HemisphereLight(0xfffaf3,0xffdab7,1.72);scene.add(hemi)
 const light=new T.DirectionalLight(0xffefd6,2.04);light.position.set(-8,6.3,3.4);light.target.position.set(0,0,0)
 scene.add(light,light.target)
 const fill=new T.DirectionalLight(0xb5dcff,.75);fill.position.set(4,6,5);scene.add(fill)
 light.castShadow=true;light.shadow.mapSize.set(2048,2048)
 Object.assign(light.shadow.camera,{left:-11,right:11,top:10,bottom:-10,near:.1,far:32});light.shadow.camera.updateProjectionMatrix()
 light.shadow.normalBias=.026;light.shadow.bias=-.00028
 render.shadowMap.enabled=true;render.shadowMap.type=T.PCFShadowMap
 const roof=group(scene)
 box(roof,0xfff4db,0,5.31,1.1,13,.26,14)
 for(let k=0;k<4;k++)for(let j of [-1,1]){
  const a=group(roof,j*3,5.07,-4.35+k*3.1)
  box(a,0x95afaa,0,0,0,2.62,.175,.53,.04)
  for(let d of [-1,1])box(a,new T.MeshBasicMaterial({color:0xfffede}),0,-.134,d*.11,2.42,.059,.14)
 }
 roof.traverse(m=>m.castShadow=false)
 const sheet=examDesk(scene,cam)
 const hand=group(scene)
 // Four taps on the edge of the desktop.
 const fist=group(hand)
 box(fist,skin,0,0,0,.151,.094,.15,.041)
 for(let i=0;i<4;i++)box(fist,skin,(i-1.5)*.036,-.012,-.094,.035,.057,.093-(i===3?.026:0),.016)
 orb(fist,skin,-.071,-.012,-.039,.039,.035,.063)
 line(fist,0x203965,[.036,-.017,.121],[.201,-.158,.82],.081)
 line(fist,cream,[.021,-.003,.05],[.036,-.017,.123],.077)
 bake(fist)
 const {shade,hands,belongings}=classroom(scene),h=teacher(scene,shade),players=[],fx=debris(scene)
 const dust=new Float32Array(600);for(let i=0;i<dust.length;i+=3){dust[i]=Math.random()*11-6;dust[i+1]=Math.random()*4.7;dust[i+2]=Math.random()*12-6}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(dust,3))
 const motes=insert(scene,new T.Points(geo,new T.PointsMaterial({color:0xffed91,transparent:true,opacity:.64,size:.033,depthWrite:false})))
 let down=0,turn=0,tilt=0,lean=0,lastView=0
 let W,H,quality,view,ratio=1,frames=0,lastFPS=performance.now(),auto=1
 const v=new T.Vector3()
 function project(x,y,z){v.set(x,y,z).project(cam);return [(v.x+1)*.5*W,(1-v.y)*.5*H,v.z<1&&v.z>0]}
 function draw(s,id,t,mode,q,look){
  if(W!==innerWidth||H!==innerHeight||q!==quality||auto!==ratio){
   W=innerWidth;H=innerHeight;quality=q;ratio=auto
   render.setPixelRatio(q===2?Math.min(2,devicePixelRatio):q===1?Math.min(1.5,devicePixelRatio)*ratio:.75)
   render.shadowMap.enabled=q!==0;render.setSize(W,H,false);cam.aspect=W/H
  }
  const me=s.players.find(p=>p.id===id)
  for(let i=0;i<30;i++){belongings[i].visible=false;if(players[i])players[i].base.visible=false}
  for(const p of s.players){
   belongings[p.id].visible=p.alive
   let item=players[p.id]
   if(!item||item.look!==p.look){
    if(item){scene.remove(item.base);item.base.traverse(m=>{if(m.material===vmat)m.geometry.dispose()})}
    players[p.id]=item=student(scene,p.id,p.look)
   }
   const {base,body,head}=item
   const leave=p.alive?null:s.events.find(e=>e.kind==='out'&&e.id===p.id&&e.smack)
   const step=leave?clamp((t-leave.t)/.54):1
   base.visible=p.alive||step<1;if(!base.visible)continue
   base.scale.setScalar(p.alive?1:Math.max(0,1-step*step))
   base.position.y=p.alive?0:1.38*sin(step*PI)
   base.rotation.z=p.alive?0:(p.id%2?-1:1)*step*1.8
   const a=p.a,dir=p.id%2?1:-1,turn=a===1||a===9,sway=a>=0?sin(t*19)*.064:0
   body.rotation.x=.058+sin(t*2.1+p.id)*.027+(a===9?.3:a===0?-.19:sway)
   body.rotation.z=turn?-dir*.25:a===8?sin(t*20)*.22:0
   head.rotation.y=turn?-dir*1.07:sin(t*1.35+p.id*3)*.11
   head.rotation.x=a===9?-.39:a===10?.43:sin(t*2.4+p.id)*.046
   base.position.z=Z(p.id)+(a===8?sin(t*18)*.167:0)
  }
  updateTeacher(h,s,t)
  for(let pair of fx)for(let bit of pair)bit.visible=false
  let j=0
  for(const ev of s.events){
   if(ev.kind!=='act'||![3,5].includes(ev.a)||j>=fx.length)continue
   const f=(t-ev.t-.1)/(ev.a===3?1.49:.97);if(f<0||f>1)continue
   const m=fx[j++][ev.a===3?0:1];m.visible=true
   const x=X(ev.id),z=Z(ev.id)
   m.position.set(x*(1-f)+.42*sin(f*PI*2),1.62+sin(f*PI)*1.64+.25*f,z-(z+5.45)*f)
   m.rotation.set(.42*cos(f*PI),Math.atan2(x,z+5.45),sin(f*10)*.54)
  }
  motes.position.set(sin(t*.52)*.28,sin(t*.33)*.21,cos(t*.2)*.19)
  const now=new Date();hands[0].rotation.z=-(now.getHours()+now.getMinutes()/60)*PI/6;hands[1].rotation.z=-now.getMinutes()*PI/30;hands[2].rotation.z=-now.getSeconds()*PI/30
  const eye=me?.alive,close=!eye&&mode===2
 const drumming=eye&&me.a===11&&!look.reading
 hand.visible=!!drumming
 let drum=0
 if(drumming){
  const elapsed=Math.max(0,t-me.start)
  const phase=(elapsed-.13)/.23,beat=Math.sin(phase*PI)
  drum=clamp(elapsed/.17)*clamp((1.24-elapsed)/.19)
  hand.position.set(X(id)+.19,1.084+.112*beat*beat,Z(id)-.433)
  hand.rotation.x=.084+.15*beat*beat
 }
 const reading=eye&&look.reading&&s.exam
 const nowMs=performance.now(),dt=Math.max(0,Math.min(.08,(nowMs-lastView)/1000));lastView=nowMs
 const k=1-Math.exp(-dt*14)
 down+=((reading?1:0)-down)*k
 turn+=(look.x-turn)*k;tilt+=(look.y-tilt)*k
 lean+=((me?.a===9?1:0)-lean)*k
 sheet.draw(s,me,X(id),Z(id),!!eye&&s.exam)
  view=eye?1:close?2:0;roof.visible=view!==0
  if(eye){
   const x=X(id),z=Z(id),sign=id%2?-1:1,f=down
   players[id].base.visible=false
   const toBoard=Math.atan2(-x,z+5.01)
   const yaw=(toBoard+turn)*(1-f)*(1-drum)+lean*sign*.55
   const idle=Math.sin(t*2.6)*.005
   const baseTilt=Math.atan2(.57,z+5.02)+.074
   const pitch=T.MathUtils.lerp(T.MathUtils.lerp(baseTilt+tilt,1.21,drum),1.195,f)-lean*.19
   cam.position.set(x+sign*lean*.26,2.23+idle-(.42+idle)*f-.25*drum,z+.086-.257*f)
   cam.rotation.order='YXZ';cam.rotation.set(-pitch,-yaw,0,'YXZ')
   const readFov=Math.max(50,Math.atan(.51/cam.aspect)*360/PI)
   cam.fov=T.MathUtils.lerp(cam.aspect<1?85:cam.aspect>2?61:67,readFov,f)
  }else if(close){
   const x=h.root.position.x,z=h.root.position.z
   cam.position.set(x*.55,3.26,z+4.65);cam.lookAt(x,1.86,z);cam.fov=cam.aspect<1?64:45
  }else{
   if(cam.aspect<1){
    cam.position.set(0,14.2,10.52);cam.lookAt(0,1.03,.6);cam.fov=Math.atan(.451/cam.aspect)*360/PI
   }else{
    cam.position.set(0,9.26,12.76);cam.lookAt(0,.81,-.15)
    cam.fov=Math.max(46,Math.atan(.633/cam.aspect)*360/PI)
   }
  }
  cam.updateProjectionMatrix();render.render(scene,cam)
  frames++;if(performance.now()-lastFPS>2500){
   const fps=frames*1000/(performance.now()-lastFPS);lastFPS=performance.now();frames=0
   if(fps<28&&q===1)auto=Math.max(.82,auto-.09)
  }
 }
 return {draw,sheet,reset(){down=turn=tilt=lean=0},seat:i=>project(X(i),2.12,Z(i)),teacher:()=>project(h.root.position.x,2.94,h.root.position.z),renderer:render}
}
