import {THREE,RoundedBoxGeometry,$,clamp,rnd,V,V2,renderer,wob,fabTex} from './core.js';
import {brickTex,needleTex,tierGeo} from './room.js';
import {ac,A,muted,playMusic,SND} from './audio.js';
const show=(id,on)=>$(id).classList.toggle('hide',!on);
let hooks={};

/* ---------- santa cutscene (outside the house) ---------- */
const S2=new THREE.Scene();S2.background=new THREE.Color('#0c1236');S2.fog=new THREE.Fog('#0c1236',45,160);
const cam2=new THREE.PerspectiveCamera(60,1,.1,400);
S2.add(new THREE.HemisphereLight('#a9bcff','#2c3160',1.5));
{const ml=new THREE.DirectionalLight('#e4ecff',1.4);ml.position.set(-30,50,-40);S2.add(ml)}
const sm={};const SM=(c,o)=>sm[c+JSON.stringify(o||{})]||(sm[c+JSON.stringify(o||{})]=new THREE.MeshStandardMaterial({color:c,roughness:.85,...o}));
function o2(geo,c,x,y,z,p=S2){const m=new THREE.Mesh(geo,typeof c==='string'?SM(c):c);m.position.set(x,y,z);p.add(m);return m}
const B2=(w,h,d,c,x,y,z,p)=>{const mn=Math.min(w,h,d);return o2(new RoundedBoxGeometry(w,h,d,3,Math.min(.06,mn*.3)),c,x,y,z,p)};
function blob2(r,sx,sy,sz,c,x,y,z,p,a){const g=new THREE.SphereGeometry(r,28,20);g.scale(sx,sy,sz);wob(g,a??r*.05,1/r);return o2(g,c,x,y,z,p)}
const latheG=pts=>new THREE.LatheGeometry(pts.map(([r,y])=>V2(r,y)),32);
const tubeG=(pts,r)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a=>V(...a))),40,r,10);
const glowM=new THREE.MeshBasicMaterial({color:'#ffcf7a'});
{const g=o2(new THREE.PlaneGeometry(400,400),'#e9eef9',0,0,0);g.rotation.x=-Math.PI/2}
const roofShape=new THREE.Shape([new THREE.Vector2(-6.2,0),new THREE.Vector2(6.2,0),new THREE.Vector2(0,3.6)]);
const roofGeo=new THREE.ExtrudeGeometry(roofShape,{depth:13,bevelEnabled:false});roofGeo.rotateY(Math.PI/2);roofGeo.translate(-6.5,0,0);
function house(x,z,s,ry,main){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.scale.setScalar(s);S2.add(g);
 B2(12,4,10,main?'#e8d6b8':['#d9c2a6','#c9d4e0','#e2c7c7'][Math.floor(rnd()*3)],0,2,0,g);
 o2(roofGeo,main?'#f3f6fc':'#eef2fa',0,4,0,g);B2(12.6,.25,.3,'#7a2a2a',0,4,5.15,g);B2(12.6,.25,.3,'#7a2a2a',0,4,-5.15,g);
 [[-3.2,2,5.01],[3.2,2,5.01],[-3.2,2,-5.01],[3,2,-5.01]].forEach(([wx,wy,wz])=>{const w=o2(new THREE.PlaneGeometry(1.7,1.3),glowM,wx,wy,wz,g);if(wz<0)w.rotation.y=Math.PI});
 B2(1.1,2.1,.1,'#6b3f22',0,1.05,5.05,g);return g}
house(0,0,1,0,true);
for(let i=0;i<9;i++){const a=i/9*Math.PI*2+.3,r=26+rnd()*14;house(Math.cos(a)*r,Math.sin(a)*r,.7+rnd()*.3,-a+Math.PI/2,false)}
{const snowTreeM=new THREE.MeshStandardMaterial({color:'#9fb5a6',map:needleTex,roughness:.95,side:THREE.DoubleSide});for(let i=0;i<40;i++){const a=rnd()*7,r=12+rnd()*45,x=Math.cos(a)*r,z=Math.sin(a)*r,h=2.5+rnd()*3;[[.42,.5,.25],[.32,.42,.55],[.2,.32,.82]].forEach(([rr,hh,yy],k)=>o2(tierGeo(h*rr,h*hh,i+k),snowTreeM,x,h*yy,z))}}
const CH=V(-1.5,8.35,-4);
B2(1.05,3.8,1.05,new THREE.MeshStandardMaterial({map:brickTex,roughness:.9}),CH.x,6.2,CH.z);B2(1.3,.22,1.3,'#5a4a44',CH.x,8.2,CH.z);B2(.8,.05,.8,'#120c0a',CH.x,8.32,CH.z);B2(1.3,.08,.3,'#f4f7fc',CH.x,8.35,CH.z+.5);
{const n=500,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=rnd()*7,e=.15+rnd()*1.3,r=180;p[i*3]=Math.cos(a)*Math.cos(e)*r;p[i*3+1]=Math.sin(e)*r;p[i*3+2]=Math.sin(a)*Math.cos(e)*r}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));S2.add(new THREE.Points(g,new THREE.PointsMaterial({color:'#fff',size:1.1,sizeAttenuation:true,fog:false})))}
o2(new THREE.SphereGeometry(9,24,16),new THREE.MeshBasicMaterial({color:'#fff6d8',fog:false}),-70,85,-150);
const fN=1600,fP=new Float32Array(fN*3);for(let i=0;i<fN;i++){fP[i*3]=-40+rnd()*80;fP[i*3+1]=rnd()*40;fP[i*3+2]=-35+rnd()*55}
const flakeG=new THREE.BufferGeometry();flakeG.setAttribute('position',new THREE.BufferAttribute(fP,3));S2.add(new THREE.Points(flakeG,new THREE.PointsMaterial({color:'#fff',size:.12})));
const smoke=[];for(let i=0;i<7;i++){const m=o2(new THREE.SphereGeometry(.35,10,8),new THREE.MeshStandardMaterial({color:'#9aa0b4',transparent:true,opacity:.5}),CH.x,8.6+i*.7,CH.z);m.userData.k=i/7;smoke.push(m)}
const soot=[];for(let i=0;i<14;i++){const m=o2(new THREE.SphereGeometry(.3,8,6),new THREE.MeshBasicMaterial({color:'#3a3438',transparent:true,opacity:0}),CH.x,8.4,CH.z);m.userData.v=V(rnd()-.5,1+rnd()*1.5,rnd()-.5);soot.push(m)}

function makeSanta(p){const g=new THREE.Group();p.add(g);const fur=new THREE.MeshStandardMaterial({color:'#f7f3ea',map:fabTex,roughness:1}),coat=new THREE.MeshStandardMaterial({color:'#b81f2a',map:fabTex,roughness:.9}),glove=new THREE.MeshStandardMaterial({color:'#f4f1ea',map:fabTex,roughness:1});
 o2(latheG([[0,.42],[.34,.45],[.47,.62],[.54,.85],[.53,1.05],[.46,1.25],[.34,1.4],[.2,1.5],[0,1.52]]),coat,0,0,0,g);
 o2(new THREE.TorusGeometry(.4,.07,12,40),fur,0,.47,0,g).rotation.x=Math.PI/2;
 o2(new THREE.TorusGeometry(.535,.045,10,44),'#1a1414',0,.86,0,g).rotation.x=Math.PI/2;
 B2(.2,.16,.06,'#e0b050',0,.86,.57,g);B2(.12,.42,.05,fur,0,1.12,.47,g).rotation.x=-.3;
 blob2(.25,1,1.08,.98,'#f1c09a',0,1.72,0,g,.006);
 blob2(.25,1.1,1.25,.72,fur,0,1.55,.1,g,.02);
 [-1,1].forEach(s=>{const mu=blob2(.075,1.4,.6,.8,fur,s*.085,1.67,.24,g,.006);mu.rotation.z=s*.35;blob2(.022,1,1.2,.6,'#1a1414',s*.09,1.8,.225,g,0);blob2(.05,1.6,.45,.8,fur,s*.09,1.87,.21,g,.004);blob2(.04,1,.8,.5,'#e9a08c',s*.15,1.7,.2,g,0)});
 blob2(.055,1,.95,1,'#e79a86',0,1.74,.26,g,.002);
 const hg=new THREE.ConeGeometry(.25,.62,28,10);{const q=hg.attributes.position;for(let i=0;i<q.count;i++){const y=q.getY(i),t=(y+.31)/.62;q.setX(i,q.getX(i)-t*t*.24);q.setY(i,y-t*t*.08)}hg.computeVertexNormals()}
 o2(hg,coat,0,2.18,-.02,g);o2(new THREE.TorusGeometry(.25,.07,12,36),fur,0,1.9,0,g).rotation.x=Math.PI/2;blob2(.08,1,1,1,fur,-.24,2.42,-.02,g,.012);
 const arm=s=>{const a=new THREE.Group();a.position.set(s*.44,1.3,0);g.add(a);o2(new THREE.CapsuleGeometry(.11,.34,8,16),coat,0,-.24,0,a);o2(new THREE.TorusGeometry(.11,.045,10,22),fur,0,-.47,0,a).rotation.x=Math.PI/2;blob2(.095,1,1.15,.85,glove,0,-.58,0,a,.004);return a};
 const leg=s=>{const a=new THREE.Group();a.position.set(s*.19,.5,0);g.add(a);o2(new THREE.CapsuleGeometry(.13,.2,8,16),coat,0,-.15,0,a);blob2(.14,1.05,.85,1.55,'#1a1414',0,-.42,.07,a,.004);o2(new THREE.TorusGeometry(.13,.04,8,20),fur,0,-.3,0,a).rotation.x=Math.PI/2;return a};
 return {g,armL:arm(-1),armR:arm(1),legL:leg(-1),legR:leg(1)}}
const sleigh=new THREE.Group();S2.add(sleigh);
{const sh=new THREE.Shape();sh.moveTo(-1.05,.35);sh.lineTo(.85,.35);sh.quadraticCurveTo(1.3,.38,1.22,.82);sh.quadraticCurveTo(1.12,.98,.88,.86);sh.lineTo(-.55,.86);sh.quadraticCurveTo(-.82,1.45,-1.12,1.5);sh.quadraticCurveTo(-1.32,1.15,-1.05,.35);
 const bg=new THREE.ExtrudeGeometry(sh,{depth:1.1,bevelEnabled:true,bevelThickness:.06,bevelSize:.05,bevelSegments:4,curveSegments:16});bg.translate(0,0,-.55);
 o2(bg,new THREE.MeshStandardMaterial({color:'#b81f28',roughness:.35,metalness:.1}),0,0,0,sleigh);
 const gold=new THREE.MeshStandardMaterial({color:'#e0b050',roughness:.3,metalness:.7});
 [-.62,.62].forEach(z=>{o2(tubeG([[-1.25,.06,z],[.6,.05,z],[1.35,.12,z],[1.55,.42,z],[1.38,.62,z],[1.22,.5,z]],.035),gold,0,0,0,sleigh);[-.7,.45].forEach(x=>o2(new THREE.CapsuleGeometry(.03,.22,4,8),gold,x,.2,z,sleigh));o2(tubeG([[-1.1,1.5,z],[-.85,1.3,z],[-.55,.9,z],[.85,.9,z],[1.2,.84,z]],.025),gold,0,0,0,sleigh)});
 B2(1.1,.14,1.05,new THREE.MeshStandardMaterial({color:'#1f5c46',map:fabTex,roughness:1}),-.2,.9,0,sleigh);
 const sk=blob2(.55,1,1.05,.95,new THREE.MeshStandardMaterial({color:'#8a5a3c',map:fabTex,roughness:1}),-.6,1.35,0,sleigh,.06);o2(new THREE.ConeGeometry(.15,.3,14),sk.material,-.62,1.95,0,sleigh);o2(new THREE.TorusGeometry(.1,.025,8,16),'#c4262e',-.62,1.86,0,sleigh).rotation.x=Math.PI/2}
const deer=[];[[3.4,-.5],[3.4,.5],[5,-.5],[5,.5]].forEach(([x,z])=>{const g=new THREE.Group();g.position.set(x,.5,z);sleigh.add(g);const br=new THREE.MeshStandardMaterial({color:'#8a5a36',map:fabTex,roughness:1}),lt=new THREE.MeshStandardMaterial({color:'#e2c9a0',map:fabTex,roughness:1}),ant=new THREE.MeshStandardMaterial({color:'#d8c08a',roughness:.8});
 const bd=o2(new THREE.CapsuleGeometry(.21,.6,8,18),br,0,.78,0,g);bd.rotation.z=Math.PI/2;bd.scale.set(1,1,.85);
 const nk=o2(new THREE.CapsuleGeometry(.1,.3,6,14),br,.42,1.02,0,g);nk.rotation.z=-.65;
 const hd=o2(new THREE.CapsuleGeometry(.1,.16,6,14),br,.62,1.22,0,g);hd.rotation.z=Math.PI/2-.35;
 blob2(.065,1,.85,.9,'#3a2a22',.78,1.17,0,g,0);blob2(.07,1.3,.7,1,lt,.32,.92,0,g,0);
 [-1,1].forEach(s=>{blob2(.018,1,1,1,'#1a1414',.66,1.28,s*.08,g,0);const ear=blob2(.05,.5,1.3,.6,br,.54,1.34,s*.1,g,0);ear.rotation.x=s*.7;
  o2(tubeG([[.56,1.32,s*.06],[.52,1.5,s*.13],[.44,1.66,s*.2],[.5,1.8,s*.27]],.02),ant,0,0,0,g);o2(tubeG([[.52,1.52,s*.14],[.62,1.62,s*.16],[.66,1.72,s*.15]],.015),ant,0,0,0,g)});
 const legs=[[-.36,-.12],[-.36,.12],[.36,-.12],[.36,.12]].map(([lx,lz])=>{const l=new THREE.Group();l.position.set(lx,.68,lz);g.add(l);o2(new THREE.CapsuleGeometry(.05,.42,4,10),br,0,-.28,0,l);blob2(.05,1,.7,1.2,'#2a1e18',0,-.55,.0,l,0);return l});
 blob2(.06,1,1,1,lt,-.5,.9,0,g,0);o2(new THREE.TorusGeometry(.2,.035,8,24),'#c4262e',.15,.78,0,g).rotation.y=Math.PI/2;
 o2(tubeG([[.1,.8,0],[-.6,.78,0],[-1.2,.72,0]],.012),'#7a2a2a',0,0,0,g);deer.push({g,legs})});
const santa=makeSanta(S2);santa.g.scale.setScalar(.62);
let cine=null;
function noiseBurst(dur,freq,v,w=0){if(!ac||muted)return;const n=ac.createBuffer(1,ac.sampleRate*dur,ac.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+w;s.buffer=n;f.type='bandpass';f.frequency.setValueAtTime(freq,t);f.frequency.linearRampToValueAtTime(freq*2.2,t+dur);f.Q.value=.8;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+dur*.6);g.gain.linearRampToValueAtTime(0,t+dur);s.connect(f).connect(g).connect(A.sfx);s.start(t)}
const LINES=[[.3,2.3,'――今年も、この夜が来たか。'],[2.35,3.6,'あとは頼む。ここからは、俺ひとりだ。'],[3.7,5.3,'願いは、見つけてやるまでが仕事さ。'],[5.4,6.35,'……煙突ってのは、いつも狭い。'],[6.5,7.5,'メリークリスマス。さあ、探しものの時間だ。']];
let subNow='';function sub(text){if(text===subNow)return;subNow=text;const e=$('#sub');if(text){e.textContent=text;e.classList.add('on')}else e.classList.remove('on')}
const grainC=$('#grain'),grainX=grainC.getContext('2d'),grainI=grainX.createImageData(128,128);let grainF=0;
function grain(){if(grainF++%2)return;const d=grainI.data;for(let i=0;i<d.length;i+=4){const v=Math.random()*255|0;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}grainX.putImageData(grainI,0,0)}
function cineBars(){const w=innerWidth,h=innerHeight,ar=w/h,bar=ar>1?Math.max(h*.1,(h-w/2.39)/2):h*.14;const c=$('#cine');c.style.setProperty('--bar',bar+'px');c.style.setProperty('--subb',(bar>=64?bar/2-18:bar+10)+'px')}
addEventListener('resize',cineBars);
const TS=1.35;
function startCine(h){hooks=h||{};hooks.onStart&&hooks.onStart();cine={s:performance.now(),last:-1,jump:null,flags:{}};cineBars();show('#cine',true);sub('');requestAnimationFrame(()=>requestAnimationFrame(()=>$('#cine').classList.add('in')));renderer.domElement.style.filter='contrast(1.12) saturate(.78) sepia(.22) brightness(.94)';$('#fade').style.opacity=0;
 santa.g.parent!==sleigh&&sleigh.add(santa.g);santa.g.position.set(.1,.75,0);santa.g.rotation.set(0,Math.PI/2,0);santa.armL.rotation.set(0,0,0);santa.armR.rotation.set(0,0,0);santa.g.visible=true;
 soot.forEach(m=>{m.material.opacity=0;m.position.copy(CH)});playMusic(null);SND.bells();SND.wind(10)}
$('#bSkip').onclick=()=>{if(cine&&cine.t<6.3)cine.s=performance.now()-6300*TS};
const sleighA=V(-48,25,-16),sleighB=V(40,23,4),sleighPos=t=>V().lerpVectors(sleighA,sleighB,t/7.5).add(V(0,Math.sin(t*2.4)*.5,0));
const ease=u=>u<.5?2*u*u:1-(-2*u+2)**2/2;
function cineFrame(dt){if(!cine)return;const t=(performance.now()-cine.s)/1000/TS;dt/=TS;grain();const ln=LINES.find(l=>t>=l[0]&&t<l[1]);sub(ln?ln[2]:'');cine.t=t;const F=cine.flags;
 const sp=sleighPos(t);sleigh.position.copy(sp);sleigh.rotation.z=Math.sin(t*2.4)*.05;
 deer.forEach((d,i)=>d.legs.forEach((l,j)=>l.rotation.z=Math.sin(t*9+i+j*(j%2?3:0))*.6));
 const fp=flakeG.attributes.position;for(let i=0;i<fN;i++){let y=fp.getY(i)-dt*1.2;if(y<0)y=40;fp.setY(i,y)}fp.needsUpdate=true;
 smoke.forEach(m=>{m.userData.k=(m.userData.k+dt*.12)%1;const k=m.userData.k;m.position.set(CH.x+Math.sin(k*6)*.3,8.5+k*5,CH.z-k*1.5);m.scale.setScalar(.6+k*1.6);m.material.opacity=.45*(1-k)});
 if(t>=2.4&&!F.jump){F.jump=1;const w=V();santa.g.getWorldPosition(w);S2.add(santa.g);santa.g.position.copy(w);cine.jump=w.clone();SND.whoosh(4.8);SND.hop()}
 let s=santa.g;
 if(t>=2.4){const u=clamp((t-2.4)/3.5,0,1),J=cine.jump,tgt=V(CH.x,CH.y+1.4,CH.z);
  if(t<5.9){s.position.set(J.x+(tgt.x-J.x)*ease(u),J.y+(tgt.y-J.y)*u**1.5+Math.sin(u*Math.PI)*1.6*(1-u),J.z+(tgt.z-J.z)*ease(u));
   const flip=clamp(u/.12,0,1),up=clamp((u-.82)/.18,0,1);s.rotation.set(Math.PI/2*flip*(1-up)+Math.sin(t*5)*.06,Math.PI/2*(1-flip)+Math.sin(t*1.7)*.15,0);
   const spread=flip*(1-up);santa.armL.rotation.z=-1.3*spread-2.8*up;santa.armR.rotation.z=1.3*spread+2.8*up;santa.legL.rotation.x=.4*spread;santa.legR.rotation.x=-.3*spread;
   }
  else{const k=clamp((t-5.9)/.45,0,1);s.rotation.set(0,0,0);santa.armL.rotation.z=-2.8;santa.armR.rotation.z=2.8;s.position.set(CH.x,CH.y+1.4-k*4,CH.z);if(k>.4)s.visible=false;
   if(!F.in){F.in=1}}}
 if(t>6.05){if(!F.puff){F.puff=1;SND.puff()}const k=clamp((t-6.05)/.8,0,1);soot.forEach(m=>{m.position.copy(CH).addScaledVector(m.userData.v,k*1.8);m.scale.setScalar(.5+k*2);m.material.opacity=.85*(1-k)})}
 // camera shots
 if(t<2.4){cam2.position.copy(sp).add(V(-2.5,1.2,9.5));cam2.lookAt(sp.x+1.5,sp.y+.5,sp.z)}
 else if(t<3.1){const J=cine.jump;cam2.position.set(J.x+2.8,J.y+1.4,J.z+4.5);cam2.lookAt(s.position)}
 else if(t<5.2){cam2.position.copy(s.position).add(V(.6,2.6,-2.3));cam2.lookAt(s.position.x,s.position.y-.5,s.position.z)}
 else{cam2.position.set(CH.x+3.2,CH.y+2.4,CH.z+3.4);cam2.lookAt(CH.x,CH.y+.6,CH.z)}
 const fd=$('#fade');if(t>6.4&&t<7.6){fd.style.opacity=clamp((t-6.4)/.3,0,1);if(!F.thud&&t>6.6){F.thud=1;SND.thud()}}
 if(t>=7.6&&!F.inside){F.inside=1;sub('');show('#cine',false);$('#cine').classList.remove('in');renderer.domElement.style.filter='';hooks.onInside&&hooks.onInside()}
 if(t>=7.6){fd.style.opacity=clamp(1-(t-7.6)/.4,0,1);if(t>8.05){fd.style.opacity=0;cine=null}}}
function resize2(){cam2.aspect=innerWidth/innerHeight;cam2.fov=innerWidth/innerHeight<1?72:55;cam2.updateProjectionMatrix()}addEventListener('resize',resize2);resize2();

function cineView(){return cine&&!cine.flags.inside?[S2,cam2]:null}
function cineState(){return cine}
export {startCine,cineFrame,cineView,cineState};
