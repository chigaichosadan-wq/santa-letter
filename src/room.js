import {THREE,clamp,rnd,V,V2,scene,ctex,fabTex,M,nz,wob,rcylGeo,solids,add,box,cyl,sph,blob,grp} from './core.js';

const floorTex=ctex(512,512,(g,w,h)=>{const rows=8;for(let r=0;r<rows;r++){let x=-rnd()*200;while(x<w){const len=180+rnd()*160,l=46+rnd()*10;g.fillStyle=`hsl(28,${42+rnd()*10}%,${l-8}%)`;g.fillRect(x,r*h/rows,len,h/rows);g.fillStyle='rgba(60,30,10,.55)';g.fillRect(x,r*h/rows,3,h/rows);x+=len}g.fillStyle='rgba(50,25,8,.6)';g.fillRect(0,r*h/rows,w,3)}for(let i=0;i<900;i++){g.fillStyle=`rgba(80,40,10,${rnd()*.12})`;g.fillRect(rnd()*w,rnd()*h,20+rnd()*60,1.5)}},[3,2.5]);
const wallTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#2f5e4e';g.fillRect(0,0,w,h);g.fillStyle='#386b5a';g.fillRect(0,0,w/2,h);g.fillStyle='#e3c27a';for(let y=16;y<h;y+=32)for(let x=0;x<w;x+=64){g.beginPath();g.arc(x+32,y+(x%128?16:0),3,0,7);g.fill()}},[10,2]);
const brickTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#e9dccb';g.fillRect(0,0,w,h);const bh=32,bw=64;for(let r=0;r<h/bh;r++)for(let c=-1;c<w/bw+1;c++){const x=c*bw+(r%2?bw/2:0);g.fillStyle=`hsl(${8+rnd()*8},${45+rnd()*15}%,${36+rnd()*10}%)`;g.fillRect(x+3,r*bh+3,bw-6,bh-6)}},[2,2]);
const rugTex=ctex(512,384,(g,w,h)=>{g.fillStyle='#a8262d';g.fillRect(0,0,w,h);g.strokeStyle='#f3e3c3';g.lineWidth=14;g.strokeRect(26,26,w-52,h-52);g.lineWidth=4;g.strokeRect(50,50,w-100,h-100);g.fillStyle='#1f5c46';for(let x=90;x<w-60;x+=66)for(let y=90;y<h-60;y+=66){g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillRect(-12,-12,24,24);g.restore()}g.fillStyle='#f0c058';for(let x=123;x<w-80;x+=66)for(let y=123;y<h-80;y+=66){g.beginPath();g.arc(x,y,5,0,7);g.fill()}});
const skyTex=ctex(512,400,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#0e1640');gr.addColorStop(1,'#3a4a8a');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#fff8d8';g.beginPath();g.arc(w*.78,h*.2,34,0,7);g.fill();g.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<60;i++)g.fillRect(rnd()*w,rnd()*h*.6,2,2);g.fillStyle='#1b2350';for(let i=0;i<6;i++){const x=i*95-20,hh=90+rnd()*70;g.fillRect(x,h-hh,80,hh);g.beginPath();g.moveTo(x-8,h-hh);g.lineTo(x+40,h-hh-40);g.lineTo(x+88,h-hh);g.fill();g.fillStyle='#ffd27a';g.fillRect(x+18,h-hh+24,14,16);g.fillRect(x+48,h-hh+24,14,16);g.fillStyle='#1b2350'}g.fillStyle='#eef3ff';g.beginPath();g.moveTo(0,h-36);for(let x=0;x<=w;x+=32)g.lineTo(x,h-36-Math.sin(x/60)*10);g.lineTo(w,h);g.lineTo(0,h);g.fill()});
const curtainTex=ctex(128,64,(g,w,h)=>{for(let x=0;x<w;x++){const s=.75+.25*Math.sin(x/w*Math.PI*8);g.fillStyle=`rgb(${Math.round(190*s)},${Math.round(36*s)},${Math.round(44*s)})`;g.fillRect(x,0,1,h)}});

/* ---------- room ---------- */
const floor=add(new THREE.PlaneGeometry(12,10),new THREE.MeshStandardMaterial({map:floorTex,roughness:.6}),0,0,0,scene,{cast:false});floor.rotation.x=-Math.PI/2;
const ceil=add(new THREE.PlaneGeometry(12,10),'#cfc2ad',0,3.2,0,scene,{cast:false});ceil.rotation.x=Math.PI/2;ceil.userData.ceiling=true;
const wallM=new THREE.MeshStandardMaterial({map:wallTex,roughness:.9});
[[0,-5,0,12],[0,5,Math.PI,12],[-6,0,Math.PI/2,10],[6,0,-Math.PI/2,10]].forEach(([x,z,r,w])=>{const m=add(new THREE.PlaneGeometry(w,3.2),wallM,x,1.6,z,scene,{cast:false});m.rotation.y=r});
const wain='#eadcc4';
box(12,.9,.04,wain,0,.45,-4.98);box(12,.9,.04,wain,0,.45,4.98);box(.04,.9,10,wain,-5.98,.45,0);box(.04,.9,10,wain,5.98,.45,0);
box(12,.06,.08,'#fff6e8',0,.92,-4.96);box(12,.06,.08,'#fff6e8',0,.92,4.96);box(.08,.06,10,'#fff6e8',-5.96,.92,0);box(.08,.06,10,'#fff6e8',5.96,.92,0);
box(12,.12,.06,'#5a3a26',0,.06,-4.95);box(12,.12,.06,'#5a3a26',0,.06,4.95);box(.06,.12,10,'#5a3a26',-5.95,.06,0);box(.06,.12,10,'#5a3a26',5.95,.06,0);
const rug=add(new THREE.PlaneGeometry(4.4,3.2),new THREE.MeshStandardMaterial({map:rugTex,roughness:.95}),0,.006,.9,scene,{cast:false});rug.rotation.x=-Math.PI/2;

/* ---------- lights ---------- */
scene.add(new THREE.HemisphereLight('#ffe6c4','#4a3020',1.1));
const sun=new THREE.DirectionalLight('#ffe0b8',1.3);sun.position.set(2.5,7,3.5);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:16});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;scene.add(sun);
const lamp=new THREE.PointLight('#ffcf8a',11,11,1.6);lamp.position.set(0,2.4,.4);scene.add(lamp);
const fireL=new THREE.PointLight('#ff7a2a',5,6,2);fireL.position.set(-1.5,.55,-4.05);scene.add(fireL);
const treeL=new THREE.PointLight('#ffd27a',2.5,5,2);treeL.position.set(-3,1.7,-1.6);scene.add(treeL);
const flL=new THREE.PointLight('#ffc070',4,5,2);flL.position.set(4.7,1.55,3.1);scene.add(flL);

/* ---------- containers ---------- */
const containers=[];
function hollow(w,h,d,col,x,y,z,p,t=.025){const g=grp(x,y,z,p),inC=M(col,{color:new THREE.Color(col).multiplyScalar(.72)});
 box(w,t,d,inC,0,-h/2+t/2,0,g);box(w,h,t,col,0,0,d/2-t/2,g);box(w,h,t,col,0,0,-d/2+t/2,g);box(t,h,d-2*t,col,w/2-t/2,0,0,g);box(t,h,d-2*t,col,-w/2+t/2,0,0,g);return g}
function container(name,part,type,reveal,lnorm,hits,dir,inside){
 const c={name,part,type,reveal,lnorm:lnorm.normalize(),p:0,goal:0,opened:false,letter:null,dir,p0:part.position.clone(),r0:part.rotation.clone()};
 c.inside=inside?{parent:inside[0],pos:inside[1],norm:inside[2].normalize()}:{parent:scene,pos:reveal,norm:c.lnorm};
 (hits||[part]).forEach(h=>h.traverse(o=>{if(o.isMesh)o.userData.container=c}));
 containers.push(c);return c}
function pose(c){const p=c.p,e=p<.5?2*p*p:1-(-2*p+2)**2/2,P=c.part;
 if(c.type==='lid'){P.position.y=c.p0.y+.3*e;P.rotation.x=c.r0.x-.45*e}
 else if(c.type==='drawer'){P.position.copy(c.p0).addScaledVector(c.dir,.4*e)}
 else if(c.type==='lift'){P.position.y=c.p0.y+.34*e;P.rotation.z=c.r0.z+.35*e}
 else if(c.type==='sock'){P.rotation.x=c.r0.x-.8*e}}

/* ---------- fireplace ---------- */
const FX=-1.5;
box(2.3,1.3,.6,new THREE.MeshStandardMaterial({map:brickTex,roughness:.9}),FX,.65,-4.7);
box(1.2,.85,.04,'#1b1210',FX,.47,-4.39);
box(2.6,.12,.8,'#5a3a26',FX,1.36,-4.62);box(2.44,.06,.7,'#5a3a26',FX,1.28,-4.64);[-1,1].forEach(s=>box(.16,1.2,.66,'#e3d5c2',FX+s*1.07,.62,-4.66));
box(2.6,.06,.9,'#857668',FX,.03,-4.38);
[[-.12,.13],[.14,.11]].forEach(([dx,y],i)=>{const l=cyl(.06,.06,.7,'#6b3f22',FX+dx*.3,y,-4.52+i*.08);l.rotation.z=Math.PI/2});
function flameGeo(h,w){const pts=[];for(let i=0;i<=12;i++){const t=i/12;pts.push(V2(Math.sin(t*Math.PI)**.7*(1-t)**.8*w+.0005,t*h))}return new THREE.LatheGeometry(pts,18)}
const flames=[];[[-.18,.32,'#ff6a1a',.12],[.05,.42,'#ff9a2a',.13],[.2,.3,'#ff7a1a',.1],[0,.24,'#ffe06a',.08]].forEach(([dx,h,c,w])=>{const f=add(flameGeo(h,w),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.92}),FX+dx,.16,-4.5,scene,{cast:false,solid:false});flames.push(f)});
cyl(.17,.17,.07,'#e8d6a8',FX,1.62,-4.8).rotation.x=Math.PI/2;
add(new THREE.CircleGeometry(.14,24),'#fffaf0',FX,1.62,-4.76,scene,{cast:false});
const hand=box(.015,.1,.01,'#2a1a14',FX,1.65,-4.75);hand.rotation.z=.6;
[-.95,-.75,.85].forEach((dx,i)=>{cyl(.035,.035,.22-i*.04,'#fff6e8',FX+dx,1.53-i*.02,-4.7);sph(.025,new THREE.MeshBasicMaterial({color:'#ffd060'}),FX+dx,1.67-i*.04,-4.7,scene,{solid:false,cast:false})});
const needleTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#2f6e45';g.fillRect(0,0,w,h);for(let i=0;i<3200;i++){const x=rnd()*w,y=rnd()*h,l=5+rnd()*9,a=Math.PI/2+(rnd()-.5)*1.1;g.strokeStyle=`hsl(${128+rnd()*22},${38+rnd()*22}%,${14+rnd()*24}%)`;g.lineWidth=.8+rnd()*1.2;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}},[5,2]);
const needleM=new THREE.MeshStandardMaterial({map:needleTex,roughness:.95,side:THREE.DoubleSide});
const gy=t=>1.31-Math.sin(t*Math.PI*3)**2*.08;
{const pts=[];for(let i=0;i<=24;i++){const t=i/24;pts.push(V(FX-1.25+t*2.5,gy(t),-4.2))}const tube=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),90,.05,10);wob(tube,.014,34);add(tube,needleM,0,0,0,scene,{cast:false})}
const garland=[];for(let i=0;i<15;i++){const t=i/14,x=FX-1.25+t*2.5;if(i%2){const b=sph(.022,new THREE.MeshStandardMaterial({color:'#ff4040',emissive:'#ff2020',emissiveIntensity:.8}),x,gy(t)-.035,-4.15,scene,{solid:false,cast:false});garland.push(b)}}
const sockShape=new THREE.Shape();sockShape.moveTo(-.085,0);sockShape.lineTo(.085,0);sockShape.lineTo(.085,-.3);sockShape.quadraticCurveTo(.09,-.37,.18,-.39);sockShape.quadraticCurveTo(.26,-.41,.25,-.47);sockShape.quadraticCurveTo(.24,-.54,.12,-.53);sockShape.lineTo(-.01,-.52);sockShape.quadraticCurveTo(-.09,-.5,-.085,-.4);sockShape.lineTo(-.085,0);
const sockGeo=new THREE.ExtrudeGeometry(sockShape,{depth:.04,bevelEnabled:true,bevelThickness:.018,bevelSize:.016,bevelSegments:4,curveSegments:12});sockGeo.translate(0,-.06,-.02);
[-2.25,-1.5,-.75].forEach((x,i)=>{
 const g=grp(x,1.3,-4.24),col=i===1?'#2f7a4a':'#c4262e';
 add(sockGeo,new THREE.MeshStandardMaterial({color:col,map:fabTex,roughness:.97}),0,0,0,g);box(.24,.11,.1,new THREE.MeshStandardMaterial({color:'#fbf7ee',map:fabTex,roughness:1}),0,-.05,0,g,{r:.04,seg:4});
 container('くつした',g,'sock',V(x,1.43,-4.18),V(0,.25,1),null,null,[g,V(0,.03,0),V(0,0,1)]);
});

/* ---------- tree ---------- */
const TX=-4.5,TZ=-3.6;
cyl(.36,.3,.4,'#b32b2b',TX,.2,TZ);cyl(.1,.1,.3,'#5b3a22',TX,.5,TZ);
const treeLights=[],ornC=['#d4282f','#f0c058','#dfe6ee','#3a6fd0','#d4282f'];
function tierGeo(r,h,sd){const geo=new THREE.ConeGeometry(r,h,64,10,true),p=geo.attributes.position,v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const t=clamp((v.y+h/2)/h,0,1),a=Math.atan2(v.z,v.x),b=Math.max(0,Math.sin(a*9+sd))**2;
  const k=1+(.15*b+.04*Math.sin(a*23+sd*2)+.04*nz(v.x*5,v.y*5,v.z*5))*(1-t)**.7;v.x*=k;v.z*=k;v.y-=(1-t)**2*(.07+.1*b);p.setXYZ(i,v.x,v.y,v.z)}
 geo.computeVertexNormals();return geo}
[[1.08,.75,.95],[.95,.72,1.35],[.8,.68,1.72],[.62,.62,2.07],[.42,.52,2.4],[.22,.4,2.68]].forEach(([r,h,y],ti)=>{
 add(tierGeo(r,h,ti*1.7),needleM,TX,y,TZ);
 for(let i=0;i<Math.round(r*7);i++){const a=rnd()*7,t=.15+rnd()*.6,rr=r*(1-t)+.02,hh=y-h/2+t*h-.03,ox=TX+Math.cos(a)*rr,oz=TZ+Math.sin(a)*rr;sph(.042,M(ornC[i%5],{roughness:.25,metalness:.5}),ox,hh,oz,scene,{cast:false});cyl(.012,.012,.02,M('#c9a24a',{metalness:.6,roughness:.3}),ox,hh+.045,oz,scene,{cast:false,solid:false})}
 for(let i=0;i<Math.round(r*12);i++){const a=rnd()*7,t=.05+rnd()*.85,rr=r*(1-t)+.025,hh=y-h/2+t*h-.02;treeLights.push(sph(.02,new THREE.MeshBasicMaterial({color:['#ffd86a','#ff8a5a','#9ad0ff'][i%3]}),TX+Math.cos(a)*rr,hh,TZ+Math.sin(a)*rr,scene,{cast:false,solid:false}))}
});
const star=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.07:.17,a=i/10*Math.PI*2+Math.PI/2;i?star.lineTo(Math.cos(a)*r,Math.sin(a)*r):star.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
const starM=add(new THREE.ExtrudeGeometry(star,{depth:.04,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:3}),new THREE.MeshStandardMaterial({color:'#ffcc44',emissive:'#ffb020',emissiveIntensity:1.2}),TX,2.98,TZ+.05);starM.rotation.y=.5;
[[-3.55,-2.75,.46,'#c4262e','#f0c058',.3],[-4.3,-2.35,.36,'#2a7a8c','#fff6e8',-.4],[-5.1,-2.65,.5,'#e8b64a','#c4262e',.15]].forEach(([x,z,s,c,rb,ry])=>{
 const g=grp(x,0,z);g.rotation.y=ry;
 const body=hollow(s,s*.75,s,c,0,s*.375,0,g),r1=box(s*.18,s*.75+.004,.006,rb,0,s*.375,s/2+.003,g),r2=box(s*.18,s*.75+.004,.006,rb,0,s*.375,-s/2-.003,g);
 const lid=grp(0,s*.82,0,g);box(s*1.06,s*.14,s*1.06,c,0,0,0,lid);box(s*.18,s*.15,s*1.07,rb,0,0,0,lid);
 [-1,1].forEach(k=>{const lp=add(new THREE.TorusGeometry(.045,.014,10,20),rb,k*.05,s*.07+.04,0,lid);lp.rotation.set(Math.PI/2*.15,k*.35,k*.5);lp.scale.set(1.1,.75,1)});sph(.022,rb,0,s*.07+.02,0,lid);
 container('プレゼント',lid,'lid',V(x,s*.75+.02,z),V(.2,1,.3),[body,r1,r2,lid],null,[g,V(0,.035,0),V(.15,1,.1)]);
});

/* ---------- bookshelf ---------- */
const BX=-5.72,BZ=.4,wood='#7a5233';
box(.04,2.1,1.5,wood,-5.94,1.05,BZ);box(.5,2.1,.05,wood,BX,1.05,BZ-.73);box(.5,2.1,.05,wood,BX,1.05,BZ+.73);
[.03,.56,1.07,1.58,2.09].forEach(y=>box(.5,.04,1.5,wood,BX,y,BZ));
const bookC=['#c4262e','#1f5c46','#e8b64a','#2a5a8c','#efe0cb','#7a3a6a','#3d6e5c','#d9703a'];
[.05,.58,1.09].forEach((y,s)=>{let z=BZ-.68;while(z<BZ+.66){const w=.05+rnd()*.05,h=.3+rnd()*.13;if(s===1&&z>BZ-.2&&z<BZ+.25){z+=.45;continue}box(.3,h,w,bookC[Math.floor(rnd()*8)],BX+.04,y+h/2,z+w/2,scene,{cast:false});z+=w+.004}});
{const g=grp(BX+.02,0,BZ+.02);hollow(.32,.18,.32,'#8a5a3c',0,.7,0,g,.02);const lid=grp(0,.82,0,g);box(.34,.06,.34,'#5a3a26',0,0,0,lid);
 container('小箱',lid,'lid',V(BX+.02,.8,BZ+.02),V(.3,1,0),[g],null,[g,V(0,.63,0),V(.1,1,0)])}
sph(.16,'#3a6fd0',BX,2.35,BZ-.3);cyl(.03,.08,.12,'#c9a24a',BX,2.15,BZ-.3);
{const fr=box(.04,.7,.9,'#c9a24a',-5.97,1.85,2.9);const pic=add(new THREE.PlaneGeometry(.78,.58),new THREE.MeshStandardMaterial({map:ctex(256,192,(g,w,h)=>{g.fillStyle='#8fb7d8';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.beginPath();g.moveTo(0,h);g.lineTo(80,60);g.lineTo(150,h);g.fill();g.fillStyle='#e9f0f8';g.beginPath();g.moveTo(90,h);g.lineTo(180,40);g.lineTo(w,h);g.fill();g.fillStyle='#2e7a4a';for(let i=0;i<7;i++){g.beginPath();g.moveTo(20+i*34,h-10);g.lineTo(34+i*34,h-50);g.lineTo(48+i*34,h-10);g.fill()}})}),-5.945,1.85,2.9,scene,{cast:false});pic.rotation.y=Math.PI/2;}

/* ---------- window ---------- */
const WX=3,WY=1.7;
{const sky=add(new THREE.PlaneGeometry(1.9,1.5),new THREE.MeshBasicMaterial({map:skyTex}),WX,WY,-4.97,scene,{cast:false});sky.userData.noPlace=true;
 const fm='#fff6e8';box(2.06,.08,.1,fm,WX,WY+.79,-4.93);box(2.06,.08,.1,fm,WX,WY-.79,-4.93);box(.08,1.66,.1,fm,WX-.99,WY,-4.93);box(.08,1.66,.1,fm,WX+.99,WY,-4.93);box(.05,1.5,.06,fm,WX,WY,-4.94);box(1.9,.05,.06,fm,WX,WY,-4.94);
 box(2.3,.06,.28,fm,WX,WY-.84,-4.86);
 cyl(.025,.025,3,'#c9a24a',WX,WY+1,-4.85).rotation.z=Math.PI/2;
 [-1.3,1.3].forEach(dx=>{const geo=new THREE.PlaneGeometry(.58,2.5,36,6),p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),pinch=1-.35*Math.exp(-((y+.15)**2)*18);p.setX(i,x*pinch);p.setZ(i,Math.sin(x*44+y*.6)*.035)}geo.computeVertexNormals();add(geo,new THREE.MeshStandardMaterial({color:'#b8242c',map:fabTex,roughness:.95,side:THREE.DoubleSide}),WX+dx,WY-.2,-4.85)});
 const pot=cyl(.1,.08,.14,'#c4262e',WX+.6,WY-.74,-4.86);{const pg=grp(WX+.6,WY-.66,-4.86);for(let i=0;i<9;i++){const pv=grp(0,0,0,pg);pv.rotation.set(0,i*2.39,.35+(i%3)*.25);const l=add(new THREE.SphereGeometry(1,12,8),i%4===3?'#2f7a44':'#d42b2b',.07,0,0,pv,{cast:false});l.scale.set(.07,.008,.03)}sph(.015,'#f0c058',0,.01,0,pg)}}
const snowN=140,snowG=new THREE.BufferGeometry(),snowP=new Float32Array(snowN*3);
for(let i=0;i<snowN;i++){snowP[i*3]=WX-.94+rnd()*1.88;snowP[i*3+1]=WY-.74+rnd()*1.48;snowP[i*3+2]=-4.96}
snowG.setAttribute('position',new THREE.BufferAttribute(snowP,3));
scene.add(new THREE.Points(snowG,new THREE.PointsMaterial({color:'#fff',size:.025})));

/* ---------- sofa / table / armchair ---------- */
const SZ=1.85,sofaC='#36597a';
[[-1.02,-.38],[1.02,-.38],[-1.02,.38],[1.02,.38]].forEach(([x,z])=>cyl(.04,.03,.22,'#3b2a1e',x,.11,SZ+z));
box(2.3,.24,.95,sofaC,0,.34,SZ,scene,{r:.07,seg:4});box(2.3,.64,.26,sofaC,0,.8,SZ+.35,scene,{r:.1,seg:5});box(.24,.44,.95,sofaC,-1.04,.64,SZ,scene,{r:.1,seg:5});box(.24,.44,.95,sofaC,1.04,.64,SZ,scene,{r:.1,seg:5});
[-.47,.47].forEach(x=>{const cu=box(.9,.15,.68,'#40688e',x,.53,SZ-.08,scene,{r:.06,seg:4});container('クッション',cu,'lift',V(x,.47,SZ-.1),V(0,1,-.15),null)});
{const pm=c=>new THREE.MeshStandardMaterial({color:c,map:fabTex,roughness:.97});const p1=blob(.2,1.05,.9,.32,pm('#c4262e'),-.68,.82,SZ+.16,scene,{a:.012,f:9});p1.rotation.set(-.2,.15,.1);const p2=blob(.2,1.05,.9,.32,pm('#e8b64a'),.7,.82,SZ+.16,scene,{a:.012,f:9});p2.rotation.set(-.2,-.15,-.1)}
const TZb=.3;box(1.3,.07,.66,'#6b4428',0,.46,TZb,scene,{r:.03});[[-.58,-.26],[.58,-.26],[-.58,.26],[.58,.26]].forEach(([x,z])=>box(.06,.42,.06,'#5a3a22',x,.21,TZb+z));box(1.2,.03,.56,'#6b4428',0,.13,TZb);
cyl(.15,.12,.02,'#fffaf0',.28,.505,TZb);[[.22,.0],[.32,.04],[.27,-.06]].forEach(([x,z])=>cyl(.045,.045,.02,'#b9773a',x,.525,TZb+z,scene,{cast:false}));
cyl(.04,.035,.14,'#f8f6f0',-.02,.565,TZb+.05);box(.3,.012,.22,'#d9c27a',-.38,.5,TZb-.04).rotation.y=.3;
{const g=grp(-3,0,.95);g.rotation.y=-.3;const ac='#8c2f39';[[-.38,-.34],[.38,-.34],[-.38,.34],[.38,.34]].forEach(([x,z])=>cyl(.035,.03,.18,'#3b2a1e',x,.09,z,g));
 box(.92,.28,.86,ac,0,.32,0,g,{r:.07,seg:4});box(.92,.64,.22,ac,0,.78,.32,g,{r:.1,seg:5});box(.2,.38,.86,ac,-.45,.6,0,g,{r:.09,seg:5});box(.2,.38,.86,ac,.45,.6,0,g,{r:.09,seg:5});box(.62,.12,.6,'#a63a46',0,.51,-.05,g,{r:.05,seg:4})}

/* ---------- drawers, trash, plant ---------- */
const CX=5.68,CZ=.4;
box(.55,1.15,1.25,'#9b6a43',CX,.62,CZ);box(.62,.045,1.32,'#7a5233',CX-.03,1.215,CZ);
[.3,.64,.98].forEach((y,i)=>{const g=grp(CX-.04,y,CZ);hollow(.5,.3,1.15,'#b07a4e',0,0,0,g);box(.03,.3,1.19,'#b07a4e',-.25,0,0,g);sph(.03,'#e0b050',-.28,0,-.3,g);sph(.03,'#e0b050',-.28,0,.3,g);
 if(i===0){box(.18,.05,.14,'#e9e2d2',.08,-.11,-.35,g);box(.18,.05,.14,'#c4262e',.08,-.11,.38,g)}
 container('引き出し',g,'drawer',V(CX-.47,y+.17,CZ),V(-.1,1,0),null,V(-1,0,0),[g,V(-.1,-.126,.05),V(0,1,0)])});
cyl(.09,.12,.06,'#c9a24a',CX,1.23,CZ-.35);cyl(.015,.015,.3,'#c9a24a',CX,1.4,CZ-.35);add(new THREE.CylinderGeometry(.1,.18,.2,16,1,true),new THREE.MeshStandardMaterial({color:'#fff1d0',emissive:'#ffcc80',emissiveIntensity:.7,side:THREE.DoubleSide}),CX,1.6,CZ-.35);
{const sw=M('#f7f8fc',{roughness:.95});blob(.12,1,.92,1,sw,CX,1.33,CZ+.3,scene,{a:.008});blob(.085,1,.95,1,sw,CX,1.5,CZ+.3,scene,{a:.006});cyl(.055,.06,.08,'#222',CX,1.61,CZ+.3);cyl(.08,.08,.012,'#222',CX,1.575,CZ+.3);const nose=add(new THREE.ConeGeometry(.014,.07,10),'#ff7a1a',CX-.11,1.5,CZ+.3);nose.rotation.z=Math.PI/2;const sc=add(new THREE.TorusGeometry(.07,.02,8,20),M('#c4262e',{map:fabTex}),CX,1.43,CZ+.3);sc.rotation.x=Math.PI/2;[-.03,.03].forEach(d=>sph(.011,'#222',CX-.075,1.53,CZ+.3+d,scene,{cast:false}))}
{const g=grp(5.45,0,-1.7);add(new THREE.CylinderGeometry(.2,.16,.45,20,1,true),new THREE.MeshStandardMaterial({color:'#6d7b80',roughness:.6,side:THREE.DoubleSide}),0,.225,0,g);cyl(.16,.16,.02,'#3f484d',0,.01,0,g);sph(.05,'#efe9dc',.08,.06,.06,g);const lid=grp(0,.47,0,g);cyl(.22,.22,.05,'#55626a',0,0,0,lid);
 container('ゴミばこ',lid,'lid',V(5.45,.5,-1.7),V(0,1,0),[g],null,[g,V(-.03,.035,-.02),V(.2,1,.1)])}
cyl(.25,.2,.42,'#b5653a',5.3,.21,-4.3);add(new THREE.TorusGeometry(.25,.025,8,28),'#a85a32',5.3,.42,-4.3).rotation.x=Math.PI/2;{const pg=grp(5.3,.42,-4.3),lm=['#3c8a52','#2f7a44','#4a9a5e'];for(let i=0;i<22;i++){const pv=grp(0,0,0,pg),len=.25+rnd()*.18;pv.rotation.set(0,i*2.4,.5+(i%4)*.22);const st=cyl(.006,.006,len*.6,'#3a6a3a',len*.3,0,0,pv,{cast:false});st.rotation.z=Math.PI/2;const lf=add(new THREE.SphereGeometry(1,14,8),lm[i%3],len*.75,.01,0,pv);lf.scale.set(len*.45,.012,len*.2)}}
{const ac=box(.6,.8,.04,'#fff6e8',5.97,1.9,-3);ac.rotation.y=0;for(let i=0;i<12;i++){box(.02,.13,.12,['#c4262e','#1f5c46','#e8b64a'][i%3],5.94,1.68+Math.floor(i/4)*.17,-3.19+(i%4)*.13,scene,{cast:false})}}

/* ---------- entrance ---------- */
const DX=2.6;
box(1.2,2.25,.06,'#f1e8d8',DX,1.12,4.96);box(1,2.1,.06,'#7a4a2c',DX,1.05,4.92);[[-.22,1.5],[.22,1.5],[-.22,.55],[.22,.55]].forEach(([dx,y])=>box(.34,y>1?.72:.7,.02,'#6b3f22',DX+dx,y,4.885,scene,{r:.008}));sph(.04,'#e0b050',DX-.38,1,4.87);
{const w=add(new THREE.TorusGeometry(.2,.06,8,20),'#2f7a4a',DX,1.65,4.86);for(let i=0;i<8;i++)sph(.025,'#d4282f',DX+Math.cos(i*.785)*.2,1.65+Math.sin(i*.785)*.2,4.83,scene,{cast:false,solid:false});box(.14,.08,.04,'#c4262e',DX,1.45,4.84)}
add(new THREE.PlaneGeometry(1,.6),'#6b4a30',DX,.008,4.5,scene,{cast:false}).rotation.x=-Math.PI/2;
[[1.55,4.55,0],[1.3,4.6,1]].forEach(([x,z,i])=>{const g=grp(x,0,z);box(.15,.1,.28,'#4a2e1c',0,.05,-.05,g);cyl(.085,.085,.36,'#5b3a22',0,.28,.04,g);cyl(.095,.095,.06,'#fff6e8',0,.47,.04,g);
 if(!i)container('ながぐつ',g,'lift',V(x,.013,z),V(0,1,-.1),null)});
{cyl(.03,.03,1.8,'#5a3a22',3.75,.9,4.6);cyl(.2,.24,.04,'#5a3a22',3.75,.02,4.6);const sc=box(.14,.7,.06,'#c4262e',3.75,1.35,4.5);sc.rotation.x=.1;box(.4,.5,.2,'#2a5a8c',3.85,1.45,4.65)}
{cyl(.18,.2,.04,'#3b2a1e',4.7,.02,3.1);cyl(.02,.02,1.5,'#3b2a1e',4.7,.76,3.1);add(new THREE.CylinderGeometry(.14,.24,.3,16,1,true),new THREE.MeshStandardMaterial({color:'#fff1d0',emissive:'#ffcc80',emissiveIntensity:.8,side:THREE.DoubleSide}),4.7,1.58,3.1)}
{const g=grp(-4.3,0,4.35);hollow(1,.5,.6,'#e2b13c',0,.25,0,g,.03);box(1.01,.08,.012,'#c94c3a',0,.12,.302,g);box(.12,.12,.12,'#3a6fd0',-.36,.09,-.16,g);box(.12,.12,.12,'#2f7a4a',-.36,.09,.0,g);sph(.07,'#c4262e',.38,.1,.15,g);const lid=grp(0,.54,0,g);box(1.04,.08,.64,'#c94c3a',0,0,0,lid);
 container('おもちゃばこ',lid,'lid',V(-4.3,.52,4.35),V(0,1,-.3),[g],null,[g,V(.05,.04,0),V(0,1,0)])}
{const b=new THREE.MeshStandardMaterial({color:'#a06b3c',map:fabTex,roughness:1});blob(.16,1,1.05,.9,b,-3.45,.17,4.5,scene,{a:.01});blob(.11,1.05,.95,.95,b,-3.45,.41,4.48,scene,{a:.006});[-1,1].forEach(s=>{blob(.04,1,1,.6,b,-3.45+s*.08,.5,4.49,scene,{a:0});blob(.05,.8,1.3,.8,b,-3.45+s*.15,.2,4.43,scene,{a:.004});blob(.055,.9,.8,1.3,b,-3.45+s*.08,.06,4.38,scene,{a:.004});sph(.012,'#1a1414',-3.45+s*.035,.43,4.385,scene,{cast:false})});blob(.045,1.1,.8,.9,'#e8c9a0',-3.45,.39,4.38,scene,{a:0});sph(.014,'#1a1414',-3.45,.4,4.34,scene,{cast:false});sph(.12,'#3a6fd0',-2.9,.12,4.2)}
{cyl(.42,.44,.12,'#7d4a6a',-1.6,.06,3.95);cyl(.33,.33,.02,'#e9c9d8',-1.6,.125,3.95,scene,{cast:false});
 const g=grp(-1.6,0,3.95),cat=new THREE.MeshStandardMaterial({color:'#e0954a',map:fabTex,roughness:1});blob(.15,1.6,.78,1.15,cat,0,.21,0,g,{a:.008});blob(.1,1.05,.9,1,cat,.2,.25,-.08,g,{a:.004});blob(.04,1,.7,.9,'#f6e3c8',.28,.23,-.1,g,{a:0});
 [[.15,-.13],[.25,-.02]].forEach(([x,z])=>{const e=add(new THREE.ConeGeometry(.035,.07,12),cat,x,.34,z-.06,g);e.rotation.set(-.2,0,-.25)});[[.27,-.13],[.3,-.06]].forEach(([x,z])=>{const e=box(.022,.006,.006,'#3a2618',x,.27,z,g,{cast:false});e.rotation.y=.5});
 {const tl=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.2,.17,.05),V(-.3,.12,.12),V(-.25,.09,.25),V(-.05,.08,.28),V(.08,.09,.22)]),30,.026,10);add(tl,cat,0,0,0,g)}
 container('ねこ',g,'lift',V(-1.6,.15,3.95),V(0,1,-.2),null)}
const ceilLamp=sph(.18,new THREE.MeshStandardMaterial({color:'#fff3d6',emissive:'#ffd896',emissiveIntensity:1}),0,2.92,.4,scene,{cast:false});cyl(.008,.008,.3,'#333',0,3.07,.4,scene,{cast:false,solid:false});
const strand=[];[[-5.9,-4.9,5.9,-4.9],[-5.9,-4.9,-5.9,4.9]].forEach(([x1,z1,x2,z2])=>{for(let i=0;i<=40;i++){const t=i/40,x=x1+(x2-x1)*t,z=z1+(z2-z1)*t,y=3.05-Math.abs(Math.sin(t*Math.PI*6))*.18;strand.push(sph(.03,new THREE.MeshBasicMaterial({color:['#ff5a5a','#ffd86a','#6ad07a','#7ab8ff'][i%4]}),x,y,z,scene,{cast:false,solid:false}))}});

/* ---------- letters ---------- */
const COLORS=[['白','#f4efe6'],['赤','#c4262e'],['緑','#2f6b4f'],['金','#d9a93a'],['茶','#7a5233']];
const envTex={},envMat={};
COLORS.forEach(([n,c])=>{envTex[c]=ctex(256,170,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=5;g.beginPath();g.moveTo(6,6);g.lineTo(w/2,h*.58);g.lineTo(w-6,6);g.stroke();g.strokeRect(3,3,w-6,h-6);g.fillStyle=c==='#c4262e'?'#f0c058':'#c4262e';g.beginPath();g.arc(w/2,h*.58,13,0,7);g.fill()})});
const letterGeo=new THREE.BoxGeometry(.24,.16,.012),hitGeo=new THREE.BoxGeometry(.36,.27,.09),hitMat=new THREE.MeshBasicMaterial({visible:false});
function makeLetter(color,wish){
 const side=new THREE.MeshStandardMaterial({color,roughness:.7,emissive:'#ffcc33',emissiveIntensity:0});
 const front=new THREE.MeshStandardMaterial({map:envTex[color],roughness:.7,emissive:'#ffcc33',emissiveIntensity:0});
 const m=new THREE.Mesh(letterGeo,[side,side,side,side,front,side]);m.castShadow=true;m.receiveShadow=true;
 const hit=new THREE.Mesh(hitGeo,hitMat);m.add(hit);scene.add(m);
 const L={color,wish,mesh:m,hit,mats:[side,front],container:null,normal:V(0,1,0),found:false};hit.userData.letterHit=L;return L}
const r3=v=>Math.round(v*1000)/1000;
function placeLetter(L,pos,n,rot){if(rot==null)rot=r3((rnd()-.5)*1.2);L.mesh.position.copy(pos).addScaledVector(n,.008);L.normal.copy(n);
 L.mesh.quaternion.setFromUnitVectors(V(0,0,1),n);L.mesh.rotateZ(rot);L.mesh.updateMatrixWorld();
 L.spot={p:[r3(pos.x),r3(pos.y),r3(pos.z)],n:[r3(n.x),r3(n.y),r3(n.z)],r:rot}}
function glow(L,v){L.mats.forEach(m=>m.emissiveIntensity=v)}

/* ---------- colliders ---------- */
scene.updateMatrixWorld(true);
const cols=[];{const b=new THREE.Box3();solids.forEach(m=>{if(m.geometry.type==='PlaneGeometry')return;b.setFromObject(m);if(b.min.y>.9||b.max.y<.15)return;if((b.max.x-b.min.x)*(b.max.z-b.min.z)>8)return;cols.push([b.min.x,b.max.x,b.min.z,b.max.z,b.max.y])})}

export {brickTex,needleTex,needleM,tierGeo,containers,pose,COLORS,envTex,letterGeo,makeLetter,placeLetter,glow,cols,flames,fireL,treeLights,strand,snowG,snowN,WX,WY};
