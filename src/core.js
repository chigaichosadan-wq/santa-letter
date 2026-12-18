import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const V=(x,y,z)=>new THREE.Vector3(x,y,z);

/* ---------- renderer ---------- */
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
document.body.prepend(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#1a1410');
const camera=new THREE.PerspectiveCamera(70,1,0.03,60);camera.rotation.order='YXZ';scene.add(camera);

/* ---------- textures & helpers ---------- */
function ctex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
const woodTex=ctex(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){const y=rnd()*h;g.strokeStyle=`rgba(80,45,15,${.05+rnd()*.12})`;g.lineWidth=.6+rnd()*2;g.beginPath();g.moveTo(0,y);for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x/37+i)*3+(rnd()-.5)*1.4);g.stroke()}});
const fabTex=ctex(128,128,(g,w,h)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=Math.round(220+((x+y)%2)*10+rnd()*24);g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,1,1)}},[4,4]);
const WOOD=new Set(['#7a5233','#5a3a26','#6b4428','#9b6a43','#b07a4e','#5a3a22','#3b2a1e','#7a4a2c','#8a5a3c','#6b3f22','#5b3a22']),FAB=new Set(['#36597a','#40688e','#8c2f39','#a63a46','#7d4a6a','#e9c9d8']);
const mats={};
const M=(c,o)=>{if(typeof c!=='string')return c;const k=c+JSON.stringify(o||{});if(mats[k])return mats[k];const ex={};if(WOOD.has(c))ex.map=woodTex;if(FAB.has(c)){ex.map=fabTex;ex.roughness=.97}return mats[k]=new THREE.MeshStandardMaterial({color:c,roughness:.72,...ex,...o})};
const nz=(x,y,z)=>Math.sin(x*1.9+y*.7)*Math.cos(y*2.3-z*1.1)*.5+Math.sin(z*2.7+x*1.3)*.3+Math.sin((x+y+z)*4.1)*.2;
function wob(geo,amp,f=6){geo.computeVertexNormals();const p=geo.attributes.position,N=geo.attributes.normal,v=new THREE.Vector3(),n=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);n.fromBufferAttribute(N,i);v.addScaledVector(n,amp*nz(v.x*f,v.y*f,v.z*f));p.setXYZ(i,v.x,v.y,v.z)}geo.computeVertexNormals();return geo}
const V2=(x,y)=>new THREE.Vector2(x,y);
function rcylGeo(rt,rb,h,seg=28){const f=Math.min(.015,h*.25,Math.min(rt,rb)*.35),pts=[V2(0,-h/2)];
 for(let i=0;i<=3;i++){const a=-Math.PI/2+i/3*Math.PI/2;pts.push(V2(rb-f+Math.cos(a)*f,-h/2+f+Math.sin(a)*f))}
 for(let i=0;i<=3;i++){const a=i/3*Math.PI/2;pts.push(V2(rt-f+Math.cos(a)*f,h/2-f+Math.sin(a)*f))}
 pts.push(V2(0,h/2));return new THREE.LatheGeometry(pts,seg)}
const solids=[];
function add(geo,m,x,y,z,p=scene,o={}){const me=new THREE.Mesh(geo,M(m));me.position.set(x,y,z);me.castShadow=o.cast!==false;me.receiveShadow=true;if(o.solid!==false){me.userData.solid=true;solids.push(me)}p.add(me);return me}
const box=(w,h,d,m,x,y,z,p,o={})=>{const mn=Math.min(w,h,d),r=Math.min(o.r??.022,mn*.3*(o.r?1.6:1),mn*.49);return add(r>.003?new RoundedBoxGeometry(w,h,d,o.seg||3,r):new THREE.BoxGeometry(w,h,d),m,x,y,z,p,o)};
const cyl=(a,b,h,m,x,y,z,p,o)=>add(rcylGeo(a,b,h),m,x,y,z,p,o);
const sph=(r,m,x,y,z,p,o)=>add(new THREE.SphereGeometry(r,16,12),m,x,y,z,p,o);
function blob(r,sx,sy,sz,m,x,y,z,p,o={}){const g=new THREE.SphereGeometry(r,28,20);g.scale(sx,sy,sz);wob(g,o.a??r*.05,o.f??1/r);return add(g,m,x,y,z,p,o)}
const grp=(x,y,z,p=scene)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};

export {THREE,RoundedBoxGeometry,$,clamp,esc,rnd,V,V2,renderer,scene,camera,ctex,woodTex,fabTex,M,nz,wob,rcylGeo,solids,add,box,cyl,sph,blob,grp};
