import {THREE,$,clamp,esc,rnd,V,renderer,scene,camera,ctex,M,wob,rcylGeo,solids} from './core.js';
import {containers,pose,COLORS,envTex,letterGeo,makeLetter,placeLetter,glow,cols,flames,fireL,treeLights,strand,snowG,snowN,WY} from './room.js';
import {ac,initAudio,playMusic,duck,SND,music,bellAt} from './audio.js';
import {startCine,cineFrame,cineView,cineState} from './cine.js';
import {openDraw,resetArt,getArt,renderArt} from './draw.js';
import * as api from './api.js';
import {ROOM_VER} from './config.js';

/* ---------- player ---------- */
const ROLE={kid:{stand:.95,low:.3,speed:2.1,r:.2,ct:.2,maxY:1.75},parent:{stand:1.6,low:.42,speed:1.7,r:.3,ct:.8,maxY:9}};
const P={x:1,z:-1.6,yaw:0,pitch:0,eye:.95,crouch:false,role:'kid',walk:0};
const REACH=3.2;
function applyCam(){camera.position.set(P.x,P.eye+Math.sin(P.walk)*.016,P.z);camera.rotation.set(P.pitch,P.yaw,0)}
function spawn(role){P.role=role;P.x=1.2;P.z=-1.5;P.yaw=.95;P.pitch=role==='kid'?-.12:-.3;P.crouch=false;P.eye=ROLE[role].stand;updCrouch();applyCam()}
function collide(r){
 for(let k=0;k<2;k++)for(const c of cols){if(c[4]<P.eye-1.9)continue;const nx=clamp(P.x,c[0],c[1]),nz=clamp(P.z,c[2],c[3]),dx=P.x-nx,dz=P.z-nz,d2=dx*dx+dz*dz;
  if(d2>=r*r)continue;if(d2>1e-8){const d=Math.sqrt(d2);P.x=nx+dx/d*r;P.z=nz+dz/d*r}
  else{const l=P.x-c[0],rr=c[1]-P.x,t=P.z-c[2],bb=c[3]-P.z,m=Math.min(l,rr,t,bb);if(m===l)P.x=c[0]-r;else if(m===rr)P.x=c[1]+r;else if(m===t)P.z=c[2]-r;else P.z=c[3]+r}}
 P.x=clamp(P.x,-5.95+r,5.95-r);P.z=clamp(P.z,-4.95+r,4.95-r)}
function canMove(){return !fly&&((S.phase==='hide'&&S.sub!=='write')||(S.phase==='search'&&!S.paused))}

/* ---------- hands ---------- */
const hands=new THREE.Group();hands.scale.setScalar(.6);camera.add(hands);
const hm=c=>new THREE.MeshStandardMaterial({color:c,roughness:.8,depthTest:false,depthWrite:false});
function hmesh(g,m,ro){const me=new THREE.Mesh(g,m);me.renderOrder=ro;hands.add(me);return me}
const mitt=hmesh(wob((()=>{const g=new THREE.SphereGeometry(.05,24,16);g.scale(1.05,.78,1.3);return g})(),.003,40),hm('#c4262e'),1001);mitt.rotation.set(-.3,.2,.15);const thumb=hmesh(new THREE.CapsuleGeometry(.016,.028,4,10),mitt.material,1001);thumb.position.set(-.042,.018,-.02);thumb.rotation.set(.5,0,.9);
const armDir=V(.42,-.62,.66).normalize(),cuff=hmesh(rcylGeo(.047,.05,.06,24),hm('#fbf7ee'),1001);cuff.quaternion.setFromUnitVectors(V(0,1,0),armDir);cuff.position.copy(armDir).multiplyScalar(.06);
const sleeve=hmesh(new THREE.CylinderGeometry(.058,.066,.2,20),hm('#c4262e'),1000);sleeve.quaternion.setFromUnitVectors(V(0,1,0),armDir);sleeve.position.copy(armDir).multiplyScalar(.15);
const heldSide=hm('#f4efe6'),heldFront=new THREE.MeshStandardMaterial({roughness:.7,depthTest:false,depthWrite:false});
const held=hmesh(letterGeo,[heldSide,heldSide,heldSide,heldSide,heldFront,heldSide],1000);held.position.set(-.04,.07,-.02);held.rotation.set(-.25,.35,.18);held.scale.setScalar(.8);
const glassG=new THREE.Group();hands.add(glassG);
{const ring=new THREE.Mesh(new THREE.TorusGeometry(.05,.009,8,24),hm('#c9a24a'));ring.renderOrder=1000;const lens=new THREE.Mesh(new THREE.CircleGeometry(.05,24),new THREE.MeshBasicMaterial({color:'#bfe3ff',transparent:true,opacity:.35,depthTest:false,depthWrite:false}));lens.renderOrder=999;
 const hd=new THREE.Mesh(new THREE.CylinderGeometry(.009,.011,.09,10),hm('#5a3a22'));hd.renderOrder=1000;hd.position.set(0,-.09,0);glassG.add(ring,lens,hd);glassG.position.set(-.05,.1,-.03);glassG.rotation.set(.1,.3,.2)}
function setHands(mode){hands.visible=!!mode;if(!mode)return;mitt.material.color.set(mode==='parent'?'#f4f1ea':'#c4262e');glassG.visible=sleeve.visible=mode==='parent';held.visible=mode==='kid'&&S.sub==='place';
 if(held.visible){heldSide.color.set(pickColor);heldFront.map=envTex[pickColor];heldFront.needsUpdate=true}}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.fov=w/h<1?78:66;camera.updateProjectionMatrix();
 const hh=Math.tan(camera.fov*Math.PI/360)*.5,hw=hh*camera.aspect;hands.position.set(hw*.56,-hh*.46,-.5)}
addEventListener('resize',resize);resize();

/* ---------- areas (for hints) ---------- */
const AREAS=[['ツリー',[-4.4,1,-3]],['だんろ',[-1.5,.9,-4.4]],['まど',[3,1.2,-4.6]],['ソファ',[0,.5,1.6]],['テーブル',[0,.4,.3]],['本だな',[-5.6,1.1,.4]],['ひじかけいす',[-3,.5,1]],['タンス',[5.4,.7,.4]],['ゴミばこ',[5.4,.4,-1.7]],['げんかん',[1.8,.6,4.4]],['おもちゃばこ',[-4,.4,4.3]],['ねこ',[-1.6,.2,3.9]]];
const wpos=L=>L.mesh.getWorldPosition(new THREE.Vector3());
function nearArea(p){let b=0,bd=1e9;AREAS.forEach((a,i)=>{const d=p.distanceTo(V(...a[1]));if(d<bd){bd=d;b=i}});return AREAS[b][0]}
let fly=null;const lookTmp=new THREE.Vector3();
function flyCam(pos,look,d=1){const dir=new THREE.Vector3();camera.getWorldDirection(dir);fly={p0:camera.position.clone(),p1:pos,l0:camera.position.clone().add(dir),l1:look.clone(),s:performance.now(),d:d*1000}}

document.addEventListener('pointerdown',e=>{const first=!ac;initAudio();if(ac&&ac.state==='suspended')ac.resume();if(first&&S.phase==='title')playMusic('wish',.26);if(e.target.closest&&e.target.closest('button'))SND.ui()},true);

/* ---------- game state ---------- */
const S={phase:'title',mode:'duo',cfg:{n:1,time:90,opens:5},letters:[],cur:null,sub:'',time:0,paused:false,hint:false,reveal:-1};
try{Object.assign(S.cfg,JSON.parse(localStorage.getItem('santaLetterCfg')||'{}'))}catch(e){}
const nL=()=>S.mode==='duo'?S.cfg.n:1;
document.querySelectorAll('.seg[data-k]').forEach(seg=>{const k=seg.dataset.k;const upd=()=>seg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===S.cfg[k]));upd();
 seg.onclick=e=>{const b=e.target.closest('button');if(!b)return;S.cfg[k]=+b.dataset.v;upd();try{localStorage.setItem('santaLetterCfg',JSON.stringify(S.cfg))}catch(err){}}});
const show=(id,on)=>$(id).classList.toggle('hide',!on);
function screen(id){['#sTitle','#sPassKid','#sPassParent','#sResult','#sDraw','#sShare','#sSanta','#sMine'].forEach(s=>show(s,s===id))}
function hud({top=false,sheet=false,move=false,tools=false}={}){show('#top',top);show('#mute',top);show('#sheet',sheet);show('#joy',move);show('#crouch',move);show('#tools',tools);if(!top)showHeat(-1);layout()}
function layout(){const sh=$('#sheet'),b=sh.classList.contains('hide')?22:sh.offsetHeight+22;$('#joy').style.bottom=b+'px';$('#crouch').style.bottom=(b+20)+'px'}
let pickColor='#f4efe6';
let toastT=0;function toast(t,ms=3200){const e=$('#toast');e.textContent=t;show('#toast',true);e.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>{e.style.opacity=0;setTimeout(()=>show('#toast',false),400)},ms)}
function pop(x,y,t){const e=document.createElement('div');e.className='pop';e.textContent=t;e.style.left=x+'px';e.style.top=y+'px';document.body.appendChild(e);setTimeout(()=>e.remove(),950)}
function resetRound(){if(S.lensT>0)lensOff();clearPrints();S.letters.forEach(L=>L.mesh.removeFromParent());if(S.cur)S.cur.mesh.removeFromParent();S.letters=[];S.cur=null;S.toldClose=false;S.toldPrints=false;containers.forEach(c=>{c.p=0;c.goal=0;c.opened=false;c.letter=null;pose(c)});show('#mark',false);S.reveal=-1;fly=null}
const icoDown='<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="9" r="4.5" fill="currentColor"/><path d="M11 30l3-9-3-5 6-3 6 3-3 5 4 9" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',icoUp='<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="6" r="4" fill="currentColor"/><path d="M17 12v10M12 31l5-9 5 9M10 16l7-3 7 3" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function updCrouch(){const b=$('#crouch');b.innerHTML=(P.crouch?icoUp:icoDown)+(P.crouch?'たつ':'しゃがむ');b.setAttribute('aria-pressed',P.crouch)}
function toggleCrouch(){if(!canMove())return;P.crouch=!P.crouch;updCrouch();SND.crouch();if(P.crouch&&P.role==='parent')pop(innerWidth/2,innerHeight*.42,'よっこいしょ…')}
$('#crouch').onclick=toggleCrouch;

/* ---------- title ---------- */
function goTitle(){loadStats();if(location.search)history.replaceState(null,'',location.pathname);resetRound();S.phase='title';S.mode='duo';screen('#sTitle');show('#modePaper',true);show('#duoPaper',false);hud();setHands(null);playMusic('wish',.26)}
$('#bModeDuo').onclick=()=>{show('#modePaper',false);show('#duoPaper',true)};
$('#bDuoBack').onclick=()=>{show('#modePaper',true);show('#duoPaper',false)};
$('#bModeKid').onclick=()=>startKid();
$('#bModeSanta').onclick=()=>santaMenu();
$('#bMine').onclick=()=>mineScreen();
$('#bAbout').onclick=()=>show('#sAbout',true);$('#bAboutBack').onclick=()=>show('#sAbout',false);
$('#bStart').onclick=()=>{S.mode='duo';initAudio();playMusic('wish',.26);resetRound();S.phase='passKid';screen('#sPassKid');hud();setHands(null)};

/* ---------- kid mode (online): draw → hide → save → share ---------- */
function startKid(){
 if(!api.available){toast('今は保存できないよ（準備中）',3000);return}
 resetRound();resetArt();S.mode='kid';S.phase='draw';S.art=null;screen('#sDraw');hud();setHands(null);
 openDraw({onLimit:()=>toast('もういっぱいかいたよ！',2000)});
 api.ensureUser().catch(()=>{})}
$('#bDrawBack').onclick=goTitle;
$('#bDrawNext').onclick=()=>{S.art=getArt();S.phase='hide';screen(null);spawn('kid');startLetter()};
const r2=v=>Math.round(v*100)/100;
function letterData(){const L=S.letters[0];
 return {art:S.art,color:L.color,room_ver:ROOM_VER,
  spot:L.container?{c:containers.indexOf(L.container)}:L.spot,
  prints:prints.map(m=>[r2(m.position.x),r2(m.position.z),r2(m.rotation.z),m.userData.base<1?1:0]),
  opened:containers.map((c,i)=>c.goal===1?i:-1).filter(i=>i>=0)}}
async function saveKid(){const b=$('#bSave');b.disabled=true;b.textContent='保存中…';
 try{const d=letterData();d.official=!!($('#cOfficial')&&$('#cOfficial').checked);const code=await api.createLetter(d);showShare(code)}
 catch(e){console.warn(e);b.disabled=false;b.textContent='保存する';toast(e.code==='daily_limit'?'今日はもう5通かくしたよ。また明日ね！':'保存できなかった…もう一回試してね',4500)}}
function showShare(code){const url=api.letterUrl(code),text='ひみつのサンタレターに手紙をかくしたよ🎅 この手紙、見つけられる？';
 try{const a=JSON.parse(localStorage.getItem('myCodes')||'[]');a.unshift(code);localStorage.setItem('myCodes',JSON.stringify(a.slice(0,100)))}catch(e){}
 S.phase='share';hud();setHands(null);show('#toast',false);screen('#sShare');SND.win();confetti();setTimeout(()=>{if(S.phase==='share')playMusic('wish',.22)},2600);
 $('#shareCard').innerHTML=`<div class="tab g">かくしたよ！</div><h2><span class="gt" data-t="保存したよ！"><i>保存したよ！</i></span></h2>
  <span class="artbox"><canvas id="shareArt"></canvas></span><p>あなたの手紙のコード</p><div class="code">${esc(code)}</div>
  <div class="linkbox"><input id="shareUrl" readonly value="${esc(url)}"><button id="bCopy" class="sub">コピー</button></div>
  <div class="sharebtns">${navigator.share?'<button id="bShare" class="grn">シェア</button>':''}<button id="bX" class="x">Xにポスト</button></div>
  <p class="lead">${santaOpen()?'このリンクを開いた人がサンタになってさがしに来るよ。':'12月21日から、みんなのサンタがさがしに来るよ。リンクを送った人は今すぐさがせるよ。'}だれかに見つかったら「わたしの手紙」でわかるよ</p>
  <div class="row"><button id="bMore">もう1通かく</button><button id="bHome2" class="sub">タイトルへ</button></div>`;
 renderArt($('#shareArt'),S.art,120);
 $('#bCopy').onclick=()=>{const done=()=>toast('コピーしたよ！',1800);(navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(done).catch(()=>{const i=$('#shareUrl');i.select();try{document.execCommand('copy');done()}catch(e){}})};
 if(navigator.share)$('#bShare').onclick=()=>navigator.share({title:'ひみつのサンタレター',text,url}).catch(()=>{});
 $('#bX').onclick=()=>open('https://twitter.com/intent/tweet?text='+encodeURIComponent(text)+'&url='+encodeURIComponent(url),'_blank','noopener');
 $('#bMore').onclick=startKid;$('#bHome2').onclick=goTitle}

/* ---------- share helpers ---------- */
function copyText(t){const done=()=>toast('コピーしたよ！',1800);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(done).catch(()=>{const i=document.createElement('textarea');i.value=t;document.body.appendChild(i);i.select();try{document.execCommand('copy');done()}catch(e){}i.remove()})}
function shareHtml(){return `<div class="sharebtns">${navigator.share?'<button class="grn" data-sh="share">シェア</button>':''}<button class="sub" data-sh="copy">リンクをコピー</button><button class="x" data-sh="x">Xにポスト</button></div>`}
function bindShare(root,text,url){root.querySelectorAll('[data-sh]').forEach(b=>b.onclick=()=>{const k=b.dataset.sh;
 if(k==='share')navigator.share({title:'ひみつのサンタレター',text,url}).catch(()=>{});
 else if(k==='x')open('https://twitter.com/intent/tweet?text='+encodeURIComponent(text)+'&url='+encodeURIComponent(url),'_blank','noopener');
 else copyText(url)})}
const fmtSec=ms=>(ms/1000).toFixed(1);

/* ---------- my letters & news ---------- */
const pickOne=a=>a[Math.floor(Math.random()*a.length)];
function loadSnap(){try{return JSON.parse(localStorage.getItem('letterSnap')||'{}')}catch(e){return {}}}
function saveSnap(list){const s={};list.forEach(l=>s[l.id]={p:l.play_count,f:l.found_count});try{localStorage.setItem('letterSnap',JSON.stringify(s))}catch(e){}}
function newsText(list){const snap=loadSnap();let newF=0,newP=0;
 list.forEach(l=>{const o=snap[l.id]||{p:0,f:0};newF+=Math.max(0,l.found_count-o.f);newP+=Math.max(0,l.play_count-o.p)});
 const esc_=list.reduce((a,l)=>a+(l.status==='public'?l.play_count-l.found_count:0),0);
 if(newF>0)return pickOne([`だれかのサンタに、あなたの手紙が見つかったよ！`,
  `○○さん……ではなく、だれかのサンタに見つかったよ！絵も見てもらえたね`,
  `${newF}人のサンタが、あなたの手紙を見つけたよ！とどけてくれるかな？`,
  `シャンシャン！あなたの手紙を見つけたサンタが${newF}人いたよ`]);
 if(newP>0&&esc_>0)return pickOne([`あなたの手紙は、まだ${esc_}人のサンタからにげきってるよ！`,
  `${esc_}人のサンタがさがしたけど、まだ見つかってないよ！かくし方がじょうず！`,
  `サンタたちがこまってる！あなたの手紙は${esc_}人からにげきり中`,
  `だれも見つけられない…！${esc_}人のサンタからにげきってるよ`]);
 return ''}
async function checkNews(){try{if(!api.available||!(await api.hasSession()))return;const list=await api.myLetters();if(!list||!list.length)return;
 const t=newsText(list);saveSnap(list);if(!t||S.phase!=='title')return;
 const n=$('#notice');n.innerHTML=`<b>おしらせ</b><span></span><button class="sub small" id="bNews">わたしの手紙を見る</button>`;n.querySelector('span').textContent=t;show('#notice',true);
 $('#bNews').onclick=mineScreen}catch(e){console.warn(e)}}
async function mineScreen(){resetRound();S.mode='mine';S.phase='mine';hud();setHands(null);screen('#sMine');show('#notice',false);
 const card=$('#mineCard');card.innerHTML=`<div class="tab">わたしの手紙</div><p class="busy">読みこみ中…</p>`;
 let list=[];
 try{if(api.available&&await api.hasSession())list=await api.myLetters()||[]}catch(e){console.warn(e);card.innerHTML=`<div class="tab">わたしの手紙</div><p class="busy">読みこめなかった…</p><div class="row"><button id="bMineBack" class="sub">もどる</button></div>`;$('#bMineBack').onclick=goTitle;return}
 saveSnap(list);
 const items=list.map(l=>`<div class="mi" data-id="${l.id}"><span class="artbox"><canvas></canvas></span><div class="mt"><div class="mc">${envSvg(l.color)}<b>${esc(l.code)}</b>${l.status==='public'?'':'<em class="off">おやすみ中</em>'}${l.official?'<em class="of">運営</em>':''}</div>
  <div class="ms"><span>挑戦<b>${l.play_count}</b>人</span><span>発見<b>${l.found_count}</b>人</span><span>最速<b>${l.best_ms!=null?fmtSec(l.best_ms)+'秒':'—'}</b></span></div>
  <div class="mb"><button class="sub small" data-act="share">シェア</button><button class="sub small" data-act="play">自分でさがす</button></div></div></div>`).join('');
 const esc_=list.reduce((a,l)=>a+(l.status==='public'?l.play_count-l.found_count:0),0);
 card.innerHTML=`<div class="tab">わたしの手紙</div>${list.length?`<p class="mhead">${list.length}通かくしたよ${esc_?`。今<b>${esc_}人</b>のサンタからにげきり中！`:''}</p><div class="mlist">${items}</div>`
  :'<p class="busy">まだ手紙がないよ</p><p>手紙をかいてかくしてみよう！</p>'}
  <p class="note2">この記録はこのブラウザにひもづいています。ブラウザのデータを消すと見られなくなるよ</p>
  <div class="row">${list.length?'':'<button id="bMineKid" class="grn">手紙をかく</button>'}<button id="bMineBack" class="sub">タイトルへ</button></div>`;
 card.querySelectorAll('.mi').forEach(el=>{const l=list.find(x=>x.id===el.dataset.id);renderArt(el.querySelector('canvas'),l.art,72);
  el.querySelector('[data-act=share]').onclick=()=>{const url=api.letterUrl(l.code),text='ひみつのサンタレターに手紙をかくしたよ🎅 この手紙、見つけられる？';
   if(navigator.share)navigator.share({title:'ひみつのサンタレター',text,url}).catch(()=>{});else copyText(url)};
  el.querySelector('[data-act=play]').onclick=()=>{S.mode='santa';screen('#sSanta');santaIntro(l)}});
 $('#bMineBack').onclick=goTitle;if($('#bMineKid'))$('#bMineKid').onclick=startKid}

/* ---------- santa mode (online): choose → cine → 90s → result ---------- */
S.seen=[];
const diceSvg='<svg viewBox="0 0 32 32"><rect x="4" y="4" width="24" height="24" rx="6" fill="#fff" stroke="#2a160e" stroke-width="2.6"/><circle cx="11" cy="11" r="2.6" fill="#e0322c"/><circle cx="21" cy="21" r="2.6" fill="#e0322c"/><circle cx="16" cy="16" r="2.6" fill="#2a160e"/><circle cx="21" cy="11" r="2.6" fill="#2a160e"/><circle cx="11" cy="21" r="2.6" fill="#2a160e"/></svg>';
function santaMenu(){resetRound();S.mode='santa';S.phase='santaMenu';hud();setHands(null);screen('#sSanta');
 if(!api.available){goTitle();toast('今はさがせないよ（準備中）',3000);return}
 const open=santaOpen(),b5=taBest(5),b10=taBest(10);
 $('#santaCard').innerHTML=`<div class="tab r">サンタになる</div><h2><span class="gt" data-t="どの手紙をさがす？"><i>どの手紙をさがす？</i></span></h2>
  ${open?'':`<div class="lockbox">サンタの出発は<b>12月21日（月）</b>あと${daysLeft()}日！<br><small>それまでは手紙をかくして待とう。友だちから届いたリンクやコードの手紙は、今すぐさがせるよ</small></div>
  <div class="row"><button id="bLockKid" class="grn">手紙をかくす</button></div>`}
  <div class="modes${open?'':' locked'}"><button id="bPickR" class="mode"><b>${diceSvg}</b><span>おまかせ<small>新しい手紙や、まだ見つかってない手紙が出やすいよ</small></span>${open?'':'<em class="lock">🔒12/21解禁</em>'}</button>
  <button id="bPickU" class="mode grn"><b>${envSvg('#c4262e')}</b><span>まだだれにも見つかってない手紙<small>最初の発見者になれるかも！</small></span>${open?'':'<em class="lock">🔒12/21解禁</em>'}</button></div>
  <p class="tahead"><b>⏱ タイムアタック</b><br><small>ランダムな手紙をつづけてさがして、合計タイムで勝負！</small></p>
  <div class="tamodes${open?'':' locked'}"><button id="bTA5" class="grn">5通<small>${b5!=null?`ベスト${fmtSec(b5)}秒`:'1通60秒'}</small>${open?'':'<em class="lock">🔒12/21解禁</em>'}</button><button id="bTA10">10通<small>${b10!=null?`ベスト${fmtSec(b10)}秒`:'1通60秒'}</small>${open?'':'<em class="lock">🔒12/21解禁</em>'}</button></div>
  <div class="linkbox"><input id="codeIn" maxlength="6" placeholder="手紙のコード（6文字）" autocapitalize="characters" autocomplete="off" spellcheck="false"><button id="bCode" class="sub">さがす</button></div>
  <div class="row"><button id="bSantaBack" class="sub small">もどる</button></div>`;
 const gate=fn=>()=>{if(santaOpen())return fn();SND.miss();toast(`12月21日にサンタ出発！あと${daysLeft()}日まってね`,2600)};
 $('#bPickR').onclick=gate(()=>pickAndLoad('random'));$('#bPickU').onclick=gate(()=>pickAndLoad('unfound'));$('#bTA5').onclick=gate(()=>taPrepare(5));$('#bTA10').onclick=gate(()=>taPrepare(10));
 if(!open)$('#bLockKid').onclick=startKid;
 $('#bCode').onclick=()=>{const c=$('#codeIn').value.trim().toUpperCase();if(c.length<6){toast('6文字のコードを入れてね',2200);return}loadByCode(c)};
 $('#bSantaBack').onclick=goTitle}
function santaBusy(t){S.mode='santa';screen('#sSanta');hud();setHands(null);$('#santaCard').innerHTML=`<div class="tab r">サンタになる</div><p class="busy">${esc(t)}</p>`}
async function pickAndLoad(mode){santaBusy('手紙をさがしています…');
 try{let l=await api.pickLetter(mode,S.seen);
  if(!l&&mode==='unfound'){toast('まだ見つかってない手紙は今はないみたい！おまかせでさがすよ',3500);l=await api.pickLetter('random',S.seen)}
  if(!l&&S.seen.length){S.seen=[];l=await api.pickLetter('random',[])}
  if(!l){santaMenu();toast('まだ手紙がないみたい…最初の手紙をかくしてみよう！',4000);return}
  santaIntro(l)}catch(e){console.warn(e);santaMenu();toast('読みこめなかった…もう一回試してね',3500)}}
async function loadByCode(code){santaBusy('手紙を読みこんでいます…');
 try{const l=await api.getLetter(code);if(!l){santaMenu();toast('その手紙は見つからなかったよ（コードがちがうか、おやすみ中）',4500);return}santaIntro(l)}
 catch(e){console.warn(e);santaMenu();toast('読みこめなかった…もう一回試してね',3500)}}
function santaIntro(l){S.letter=l;S.phase='santaIntro';
 if(l.room_ver>ROOM_VER){santaMenu();toast('この手紙は新しい部屋でかくされたよ。ページを読みこみなおしてね',4500);return}
 const st=l.play_count?`これまで<b>${l.play_count}人</b>が挑戦、<b>${l.found_count}人</b>が発見${l.best_ms!=null?`<br>最速は${fmtSec(l.best_ms)}秒`:''}`:'まだだれも挑戦していない手紙！';
 $('#santaCard').innerHTML=`<div class="tab r">サンタの仕事</div><h2><span class="gt" data-t="この手紙をさがせ！"><i>この手紙をさがせ！</i></span></h2>
  <div class="bigenv">${envSvg(l.color)}</div><div class="code">${esc(l.code)}</div>${l.official?'<p class="badge">運営の手紙</p>':''}
  <p>${st}</p>${l.mine?'<p class="note2">自分の手紙だよ（記録にはのこらないよ）</p>':l.played?'<p class="note2">一度遊んだ手紙だよ（記録は最初の1回だけ）</p>':''}
  <p class="lead">90秒でさがそう。20秒ごとに手紙の鈴が鳴るよ。粉砂糖の足あとや開けっぱなしの物も手がかり！虫めがねは1回だけ使えて、残り30秒になると「あったかメーター」がつくよ</p>
  <button id="bSantaGo" class="big">サンタ、出発！</button><div class="row"><button id="bOther" class="sub small">別の手紙</button><button id="bSantaBack2" class="sub small">タイトルへ</button></div>`;
 $('#bSantaGo').onclick=()=>{initAudio();try{loadLetter(l)}catch(e){console.warn(e);toast('この手紙は読みこめなかった…',3000);return}screen(null);hud();setHands(null);goCine()};
 $('#bOther').onclick=()=>{if(!S.seen.includes(l.id))S.seen.push(l.id);santaOpen()?pickAndLoad('random'):santaMenu()};$('#bSantaBack2').onclick=goTitle}
function loadLetter(l){resetRound();S.art=l.art;const L=makeLetter(l.color,''),sp=l.spot;
 if(sp.c!=null){const c=containers[sp.c];if(!c)throw new Error('bad container');L.container=c;const I=c.inside;I.parent.add(L.mesh);L.mesh.position.copy(I.pos);L.mesh.quaternion.setFromUnitVectors(V(0,0,1),I.norm);L.normal.copy(c.lnorm);c.letter=L;L.mesh.visible=false}
 else placeLetter(L,V(...sp.p),V(...sp.n),sp.r);
 S.letters=[L];
 (l.prints||[]).forEach(p=>addPrint(p[0],p[1],p[2],p[3]?.45:1));
 (l.opened||[]).forEach(i=>{const c=containers[i];if(c){c.goal=c.p=1;pose(c)}});
 if(!S.seen.includes(l.id))S.seen.push(l.id)}
async function santaResult(found){const l=S.letter,ms=found?S.foundMs:S.limit*1000,url=api.letterUrl(l.code);
 const wt=found?'みつけた！':'ざんねん…';
 const text=found?`ひみつのサンタレターで、${fmtSec(ms)}秒で手紙を見つけた！🎅 あなたは見つけられる？`:'ひみつのサンタレターの手紙、見つけられなかった…🎅 あなたは見つけられる？';
 $('#resCard').innerHTML=`<div class="banner"><span class="gt" data-t="${wt}"><i>${wt}</i></span></div>
  <p class="score">${found?`${fmtSec(ms)}秒で見つけた！`:'見つけられなかった…'}</p><div id="rankBox" class="rank">記録中…</div>
  ${found?'<div class="artwrap"><span class="artbox"><canvas id="rArt"></canvas></span></div>':`<div class="bigenv">${envSvg(l.color)}</div><p class="note2">手紙の中身は見つけた人だけのひみつ</p>`}
  <div class="row"><button id="bReveal" class="grn">かくし場所を見る</button></div>
  ${shareHtml()}
  <div class="row"><button id="bNextL">次の手紙</button><button id="bHome" class="sub">タイトルへ</button></div>
  ${found&&!l.mine?'<div id="repBox" class="rep"><button id="bReport" class="linkbtn">この手紙を通報する</button></div>':''}`;
 screen('#sResult');if(found)confetti();
 if(found)renderArt($('#rArt'),l.art,Math.min(180,innerWidth-120));
 bindShare($('#resCard'),text,url);
 $('#bReveal').onclick=()=>{screen(null);S.reveal=-1;nextReveal()};
 $('#bNextL').onclick=()=>santaOpen()?pickAndLoad('random'):santaMenu();$('#bHome').onclick=goTitle;
 if($('#bReport'))$('#bReport').onclick=()=>{const box=$('#repBox');
  box.innerHTML=`<p>どうして通報する？</p><div class="sharebtns"><button class="sub small" data-r="personal">名前・住所などがかいてある</button><button class="sub small" data-r="bad">いやな絵・ことば</button><button class="sub small" data-r="other">そのほか</button></div>`;
  box.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{box.innerHTML='<p>送っています…</p>';api.reportLetter(l.id,b.dataset.r).then(()=>{box.innerHTML='<p>おしらせありがとう。運営が確認するよ</p>'}).catch(()=>{box.innerHTML='<p>送れなかった…またあとで試してね</p>'})})};
 const rb=$('#rankBox');
 if(l.mine){rb.innerHTML='自分の手紙だよ（記録にはのこらないよ）';return}
 try{const r=await api.recordPlay(l.id,found,ms);
  const head=!r.counted?'前にも遊んだ手紙なので、記録は最初の1回だけ':found?`あなたは<b>${r.rank}人目</b>の発見者！`:`この手紙は<b>${r.play_count-r.found_count}人</b>のサンタからにげきってるよ`;
  rb.innerHTML=`${head}<small>これまで${r.play_count}人が挑戦・${r.found_count}人が発見${r.best_ms!=null?`・最速${fmtSec(r.best_ms)}秒`:''}</small>`}
 catch(e){console.warn(e);rb.textContent='記録できなかった…（通信を確かめてね）'}}
$('#bKidGo').onclick=()=>{S.phase='hide';screen(null);spawn('kid');startLetter()};

/* ---------- time attack: n random letters, 60s each, total time ---------- */
const TA_SEC=60;
function taBest(n){try{const v=JSON.parse(localStorage.getItem('taBest')||'{}')[n];return v==null?null:v}catch(e){return null}}
function setTaBest(n,ms){try{const b=JSON.parse(localStorage.getItem('taBest')||'{}');b[n]=ms;localStorage.setItem('taBest',JSON.stringify(b))}catch(e){}}
async function taPrepare(want){santaBusy('手紙をあつめています…');
 try{const list=[],ids=[];
  for(let k=0;k<want*2&&list.length<want;k++){const l=await api.pickLetter('random',ids);if(!l)break;ids.push(l.id);if(l.room_ver<=ROOM_VER)list.push(l)}
  if(list.length<3){santaMenu();toast('手紙がまだ少ないみたい…もう少し待ってね',3500);return}
  S.ta={want,n:list.length,list,i:0,total:0,res:[]};taIntro()}
 catch(e){console.warn(e);santaMenu();toast('読みこめなかった…もう一回試してね',3500)}}
function taIntro(){const T_=S.ta,b=taBest(T_.n);S.mode='ta';S.phase='santaIntro';screen('#sSanta');
 $('#santaCard').innerHTML=`<div class="tab r">タイムアタック</div><h2><span class="gt" data-t="${T_.n}通さがせ！"><i>${T_.n}通さがせ！</i></span></h2>
  <div class="envrow">${T_.list.map(l=>envSvg(l.color)).join('')}</div>
  <p class="lead">1通${TA_SEC}秒。見つからなかったら${TA_SEC}秒たして次の手紙へ。合計タイムが短いほどすごい！虫めがねは1通に1回。残り20秒で「あったかメーター」がつくよ</p>
  ${b!=null?`<p class="best">自己ベスト${fmtSec(b)}秒</p>`:''}${T_.n<T_.want?`<p class="note2">手紙がまだ少ないので、今回は${T_.n}通だよ</p>`:''}
  <button id="bTAGo" class="big">スタート！</button><div class="row"><button id="bTABack" class="sub small">もどる</button></div>`;
 $('#bTAGo').onclick=()=>{initAudio();try{loadLetter(T_.list[0])}catch(e){console.warn(e);toast('読みこめなかった…',3000);return}screen(null);hud();setHands(null);goCine()};
 $('#bTABack').onclick=santaMenu}
function taStep(found){const T_=S.ta,l=T_.list[T_.i],ms=found?S.foundMs:TA_SEC*1000;
 S.phase='taNext';hud();setHands(null);show('#toast',false);if(S.lensT>0)lensOff();
 T_.total+=ms;T_.res.push({l,found,ms});if(!l.mine)api.recordPlay(l.id,found,ms).catch(e=>console.warn(e));
 T_.i++;const el=$('#count'),gt=s=>`<span class="gt" data-t="${s}"><i>${s}</i></span>`;el.className='word';el.innerHTML=gt(found?`${fmtSec(ms)}秒！`:'時間切れ！');if(!found)SND.miss();
 setTimeout(()=>{show('#count',false);if(T_.i>=T_.n)return taResult();
  try{loadLetter(T_.list[T_.i])}catch(e){console.warn(e);T_.res.push({l:T_.list[T_.i],found:false,ms:TA_SEC*1000});T_.total+=TA_SEC*1000;T_.i++;if(T_.i>=T_.n)return taResult();loadLetter(T_.list[T_.i])}
  toast(`${T_.i+1}通目！`,1500);startCount()},1400)}
function taResult(){const T_=S.ta,nf=T_.res.filter(r=>r.found).length,prev=taBest(T_.n),isBest=nf>0&&(prev==null||T_.total<prev);if(isBest)setTaBest(T_.n,T_.total);
 S.phase='result';hud();setHands(null);playMusic(null);SND.win();setTimeout(()=>{if(S.phase==='result')playMusic('wish',.2)},2800);
 const url=location.origin+location.pathname,text=`ひみつのサンタレターのタイムアタック（${T_.n}通）で、合計${fmtSec(T_.total)}秒！（${nf}通発見）🎅 あなたは何秒？`;
 $('#resCard').innerHTML=`<div class="banner"><span class="gt" data-t="タイムアタック"><i>タイムアタック</i></span></div>
  <p class="score">合計${fmtSec(T_.total)}秒</p>${isBest?'<p class="best new">自己ベスト更新！</p>':prev!=null?`<p class="best">自己ベスト${fmtSec(prev)}秒</p>`:''}
  <p>${T_.n}通のうち<b>${nf}通</b>見つけた！</p>
  <ul class="talist">${T_.res.map(r=>`<li class="${r.found?'':'no'}">${envSvg(r.l.color)}<span>${esc(r.l.code)}</span><b>${r.found?fmtSec(r.ms)+'秒':'時間切れ'}</b></li>`).join('')}</ul>
  ${shareHtml()}<div class="row"><button id="bTAAgain">もう一回</button><button id="bHome" class="sub">タイトルへ</button></div>`;
 screen('#sResult');confetti();bindShare($('#resCard'),text,url);
 $('#bTAAgain').onclick=()=>taPrepare(T_.want);$('#bHome').onclick=goTitle}

/* ---------- site totals on the title ---------- */
let statsT=0;
async function loadStats(){const now=Date.now();if(now-statsT<20000)return;statsT=now;
 let s=null;try{s=await api.siteStats()}catch(e){}
 if(!s||!s.letters)return;const el=$('#stats');
 el.innerHTML=`<span class="si">🎁</span><span>これまでに<b data-n="${s.letters}">0</b>通の願いごとがかくされたよ<small>サンタが見つけたのは<b data-n="${s.found}">0</b>回</small></span>`;show('#stats',true);
 const bs=el.querySelectorAll('b[data-n]'),t0=performance.now(),dur=1200;
 const step=()=>{const k=Math.min(1,(performance.now()-t0)/dur),e=1-(1-k)**3;bs.forEach(b=>b.textContent=Math.round(+b.dataset.n*e).toLocaleString());if(k<1)requestAnimationFrame(step)};step();setTimeout(()=>bs.forEach(b=>b.textContent=(+b.dataset.n).toLocaleString()),dur+300)}

/* ---------- unlock date ---------- */
const OPEN_AT=Date.parse('2026-12-21T00:00:00+09:00');
function santaOpen(){return Date.now()>=OPEN_AT||!!S.isAdmin}
const daysLeft=()=>Math.max(1,Math.ceil((OPEN_AT-Date.now())/864e5));
function updSantaSub(){const e=$('#santaSub'),o=santaOpen();if(e)e.textContent=o?'サンタになって、だれかがかくした手紙を90秒でさがそう。5通・10通のタイムアタックも！':'リンクやコードで届いた手紙を、サンタになって90秒でさがそう';
 const fresh=Date.now()>=OPEN_AT&&Date.now()<NEW_UNTIL,sb=$('#bModeSanta');sb.classList.toggle('newopen',fresh);
 if(fresh&&!sb.querySelector('.newb'))sb.insertAdjacentHTML('beforeend','<em class="newb">解禁！</em>');
 if(o&&fresh&&!localStorage.getItem('giftOpened')){if(!unwrapDone){unwrapDone=true;unwrapGift()}return}
 show('#bGift',!o)}
const NEW_UNTIL=Date.parse('2026-12-26T00:00:00+09:00');let unwrapDone=false;
function unwrapGift(){const b=$('#bGift');show('#bGift',true);b.onclick=null;
 setTimeout(()=>{b.classList.add('unwrap');SND.found();confetti();toast('🎉 サンタモード解禁！「手紙をさがす」から遊べるよ',3500)},900);
 setTimeout(()=>{show('#bGift',false);b.classList.remove('unwrap');try{localStorage.setItem('giftOpened','1')}catch(e){}},2400)}
$('#bGift').onclick=()=>{const b=$('#bGift');b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');SND.miss();toast(`サンタモードは12月21日に解禁！あと${daysLeft()}日まってね`,2800)};

/* ---------- heat meter (auto, last seconds) & magnifier ---------- */
const HEAT=['❄さむい…','♨あったかい','🔥あつい！'];
function showHeat(l){const h=$('#heat');if(l<0){h.className='hide';return}h.className='h'+l;h.innerHTML=`<span>${HEAT[l]}</span>`}
function updHeat(){let lvl=-1;
 if(S.time<=S.heatAt){let d=1e9;S.letters.forEach(L=>{if(L.found)return;const p=wpos(L);d=Math.min(d,Math.hypot(p.x-P.x,p.z-P.z))});if(d<1e9)lvl=d<1.8?2:d<3.8?1:0}
 if(lvl===S.heat)return;if(S.heat<0&&lvl>=0)toast('あったかメーターON！手紙に近いほど赤くなるよ',2600);S.heat=lvl;showHeat(lvl)}
function lensOff(){S.lensT=0;prints.forEach(p=>{p.scale.setScalar(1);p.material.color.set('#fffaf0');if(p.userData.o!=null)p.material.opacity=p.userData.o});const b=$('#bLens');b.classList.remove('on');if(S.lensUsed)b.classList.add('used')}
$('#bLens').onclick=()=>{if(S.phase!=='search'||S.paused)return;if(S.lensUsed){pop(innerWidth/2,innerHeight*.4,'虫めがねはもう使ったよ');return}
 S.lensUsed=true;const b=$('#bLens');
 if(!prints.length){b.classList.add('used');pop(innerWidth/2,innerHeight*.4,'足あとはないみたい…');return}
 b.classList.add('on');S.lensT=5;prints.forEach(p=>{p.userData.o=p.material.opacity;p.material.color.set('#ffd23f');p.material.opacity=1});toast('虫めがね！5秒だけ足あとが光るよ',2200)};

/* ---------- hide phase ---------- */
const envSvg=c=>`<svg viewBox="0 0 46 32" aria-hidden="true"><rect x="2" y="2" width="42" height="28" rx="3" fill="${c}" stroke="#2b1810" stroke-width="2.5"/><path d="M3.5 4l19.5 14.5L42.5 4" fill="none" stroke="#2b1810" stroke-width="2.2" stroke-linejoin="round"/><circle cx="23" cy="18.5" r="3.4" fill="${c==='#c8202c'||c==='#c4262e'?'#f2c14e':'#c8202c'}" stroke="#2b1810" stroke-width="1.4"/></svg>`;
function topHide(){$('#top').innerHTML=`<div class="hud big">かくす番</div><div class="hud">${envSvg(pickColor)}${Math.min(S.letters.length+1,nL())} / ${nL()}</div>`}
function startLetter(){S.sub='write';S.cur=null;topHide();const kid=S.mode==='kid';
 $('#sheet').className='paper';
 $('#sheet').innerHTML=`${kid?`<div class="thumbrow"><span class="artbox"><canvas id="thumbC"></canvas></span><p>封筒の色を選んで<br>かくしに行こう！</p></div>`:`<p>サンタさんに手紙を書こう</p><div class="pad"><p class="dear">サンタさんへ</p><input id="wish" maxlength="20" placeholder="ほしいもの（例：じてんしゃ）" autocomplete="off"></div>`}<div class="colors">${COLORS.map(([n,c])=>`<button data-c="${c}" aria-label="${n}" aria-pressed="${c===pickColor}">${envSvg(c)}</button>`).join('')}</div><p class="note">封筒の色。まわりと同じ色だと見つかりにくい！</p><div class="row">${kid?'<button id="bReDraw" class="sub">絵をなおす</button>':''}<button id="bGoHide" class="grn">かくしに行く</button></div>`;
 hud({top:true,sheet:true});setHands(null);
 if(kid){renderArt($('#thumbC'),S.art,64);$('#bReDraw').onclick=()=>{S.phase='draw';hud();screen('#sDraw');openDraw()}}
 $('#sheet .colors').onclick=e=>{const b=e.target.closest('button');if(!b)return;pickColor=b.dataset.c;$('#sheet .colors').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));topHide()};
 $('#bGoHide').onclick=()=>{S.wish=kid?'':$('#wish').value.trim();S.sub='place';sheetPlace();if(S.letters.length===0&&!S.toldPrints){S.toldPrints=true;toast('くつしたに粉砂糖がついてる！歩くと足あとが残るよ。しゃがむと目立ちにくい。開けた物も開けっぱなしにできる',6000)}}}
function sheetPlace(){topHide();$('#sheet').className='paper slim';$('#sheet').innerHTML=`<div class="row"><p>かくす場所をタップ</p><button id="bRewrite" class="sub">書きなおす</button></div>`;
 hud({top:true,sheet:true,move:true});setHands('kid');$('#bRewrite').onclick=startLetter}
function sheetConfirm(){const C=S.cur.container;$('#sheet').className='paper';$('#sheet').innerHTML=`<p>${C?`「${esc(C.name)}」の中にかくす？`:'ここにかくす？'}</p><div class="row"><button id="bNo" class="sub">${C?'やめる':'選びなおす'}</button>${C?`<button id="bOpen" class="sub">${S.prevGoal?'しめる':'あけるだけ'}</button>`:''}<button id="bYes" class="grn">${C?'かくす':'ここにかくす'}</button></div>`;
 hud({top:true,sheet:true,move:true});held.visible=false;
 $('#bNo').onclick=()=>{const L=S.cur;if(L.container)L.container.goal=S.prevGoal;L.mesh.removeFromParent();S.cur=null;S.sub='place';sheetPlace()};
 if(C)$('#bOpen').onclick=()=>{const L=S.cur;C.goal=S.prevGoal?0:1;(C.goal?SND.open:SND.close)();L.mesh.removeFromParent();S.cur=null;S.sub='place';sheetPlace();if(C.goal)toast('開けっぱなしにした。サンタへのひっかけになるかも',2400)};
 $('#bYes').onclick=()=>{const L=S.cur;if(L.container){L.container.letter=L;L.container.goal=0;SND.close()}S.letters.push(L);S.cur=null;SND.place();
  if(S.letters.length<nL()){toast(`かくした！次は${S.letters.length+1}通目`,2000);startLetter()}else{S.sub='done';$('#sheet').className='paper';
   $('#sheet').innerHTML=S.mode==='kid'?`<p>ここにかくして保存する？</p><p class="note">足あとと開けっぱなしの物もそのままのこるよ</p>${S.isAdmin?'<label class="offc"><input type="checkbox" id="cOfficial" checked> 運営の手紙として保存（管理者）</label>':''}<div class="row"><button id="bUndo" class="sub">やり直す</button><button id="bSave" class="grn">保存する</button></div>`
    :`<p>ぜんぶかくしたよ！</p><div class="row"><button id="bUndo" class="sub">やり直す</button><button id="bDone">サンタにわたす</button></div>`;topHide();hud({top:true,sheet:true});setHands(null);
   $('#bUndo').onclick=()=>{const L=S.letters.pop();if(L.container)L.container.letter=null;L.mesh.removeFromParent();S.sub='place';sheetPlace()};
   if(S.mode==='kid')$('#bSave').onclick=saveKid;else $('#bDone').onclick=toParent}}}
function tryHide(hit,cx,cy){
 if(!hit){pop(cx,cy,'そこはだめ');return}
 const o=hit.object;
 if(hit.distance>REACH){pop(cx,cy,'もっと近づいて');SND.miss();return}
 if(o.userData.letterHit){pop(cx,cy,'もう手紙があるよ');SND.miss();return}
 if(o.userData.ceiling||hit.point.y>ROLE.kid.maxY){pop(cx,cy,'とどかない！');SND.miss();return}
 const c=o.userData.container;
 if(c){if(c.letter){c.goal=c.goal?0:1;(c.goal?SND.open:SND.close)();pop(cx,cy,c.goal?'あけた':'しめた');return}
  S.prevGoal=c.goal;const L=makeLetter(pickColor,S.wish);L.container=c;const I=c.inside;I.parent.add(L.mesh);L.mesh.position.copy(I.pos);L.mesh.quaternion.setFromUnitVectors(V(0,0,1),I.norm);L.normal.copy(c.lnorm);L.mesh.visible=false;
  if(!c.goal)SND.open();c.goal=1;S.cur=L;S.sub='confirm';sheetConfirm();return}
 if(o.userData.noPlace){pop(cx,cy,'外にはおけないよ');SND.miss();return}
 const n=hit.face.normal.clone().transformDirection(o.matrixWorld).normalize();
 const L=makeLetter(pickColor,S.wish);placeLetter(L,hit.point,n);S.cur=L;S.sub='confirm';SND.place();sheetConfirm()}
function toParent(){
 S.phase='passParent';screen('#sPassParent');hud();setHands(null)}

/* ---------- search phase ---------- */
function goCine(){startCine({onStart(){S.phase='cine';show('#toast',false)},onInside(){startCount();ashPuff();setTimeout(()=>pop(innerWidth/2,innerHeight*.35,'アチチッ！'),350)}})}
$('#bParentGo').onclick=()=>{screen(null);hud();setHands(null);goCine()};
function startCount(){spawn('parent');P.x=-1.5;P.z=-3.35;P.yaw=Math.PI;P.pitch=-.15;applyCam();S.phase='count';hud();setHands('parent');let n=3;const el=$('#count'),gt=s=>`<span class="gt" data-t="${s}"><i>${s}</i></span>`;el.className='';el.innerHTML=gt(n);SND.count();
 const iv=setInterval(()=>{n--;if(n>0){el.innerHTML=gt(n);SND.count()}else if(n===0){el.className='word';el.innerHTML=gt('さがせ！');SND.go()}else{clearInterval(iv);show('#count',false);startSearch()}},800)};
function startSearch(){S.phase='search';S.limit=S.mode==='santa'?90:S.mode==='ta'?TA_SEC:S.cfg.time;S.time=S.limit;S.hint=false;S.paused=false;
S.nextBell=15;S.heat=-1;S.heatAt=S.mode==='ta'?20:30;S.lensUsed=false;S.lensT=0;$('#bLens').classList.remove('on','used');showHeat(-1);
 hud({top:true,move:true,tools:true});topSearch();playMusic('jingle',.3);if(S.mode!=='ta'||S.ta.i===0)toast('20秒ごとに手紙の鈴が鳴るよ。音のする方へ！粉砂糖の足あとと、開いてる物も手がかり',5000)}
$('#bGive').onclick=()=>end(false);
function topSearch(){const s=Math.ceil(S.time),f=S.letters.filter(l=>l.found).length;
 const nb=Math.ceil(S.nextBell-(S.limit-S.time));
 const cnt=S.mode==='ta'?`${S.ta.i+1} / ${S.ta.n}`:`${f} / ${S.letters.length}`;
 $('#top').innerHTML=`<div class="hud tm${s<=10?' warn':''}">${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}</div><div class="hud">${envSvg('#fbf4e4')}${cnt}</div>${S.nextBell<S.limit&&nb>0?`<div class="hud bellh${nb<=3?' soon':''}">${bellSvg}${nb}</div>`:''}`}
function trySearch(hit,cx,cy){
 if(!hit){pop(cx,cy,'ないよ');SND.miss();return}
 const o=hit.object;
 if(hit.distance>REACH){pop(cx,cy,'もっと近づいて');return}
 if(o.userData.letterHit){const L=o.userData.letterHit;if(!L.found)found(L);return}
 const c=o.userData.container;
 if(c&&c.goal===1){c.goal=0;SND.close();const L=c.letter;if(L&&L.found)setTimeout(()=>{if(c.goal===0)L.mesh.visible=false},260);return}
 if(c&&!c.opened){c.opened=true;c.goal=1;SND.open();
  if(!S.toldClose){S.toldClose=true;setTimeout(()=>toast('開けたものは、もう一回タップでしめられるよ',3000),900)}
  setTimeout(()=>{if(S.phase!=='search')return;const L=c.letter;if(L&&!L.found){L.mesh.visible=true;found(L)}else pop(cx,cy,'からっぽ…')},480);return}
 if(c&&c.opened){c.goal=1;SND.open();const L=c.letter;if(L&&L.found)setTimeout(()=>{L.mesh.visible=true},300);return}
 pop(cx,cy,'ないよ');SND.miss()}
function found(L){L.found=true;L.mesh.visible=true;glow(L,.9);SND.found();duck(true);topSearch();S.paused=true;J.x=J.y=0;$('#knob').style.transform='';
 const all=S.letters.every(l=>l.found);
 if(S.mode==='santa'||S.mode==='ta'){S.foundMs=Math.max(0,(S.limit-S.time)*1000);showHeat(-1);if(S.lensT>0)lensOff();
  const bl=S.mode==='ta'?(S.ta.i+1<S.ta.n?'次の手紙へ':'結果を見る'):'結果を見る';
  $('#fcard').innerHTML=`<div class="fhead"><span class="gt" data-t="みつけた！"><i>みつけた！</i></span></div><div class="paper letter"><p class="dear">サンタさんへ</p><div class="artwrap"><span class="artbox"><canvas id="fArt"></canvas></span></div><div class="row"><button id="bF">${bl}</button></div></div>`;
  renderArt($('#fArt'),S.art,Math.min(300,innerWidth-90,innerHeight-300));show('#fcard',true);
  $('#bF').onclick=()=>{show('#fcard',false);S.paused=false;duck(false);end(true)};return}
 $('#fcard').innerHTML=`<div class="fhead"><span class="gt" data-t="みつけた！"><i>みつけた！</i></span></div><div class="paper letter"><p class="dear">サンタさんへ</p><p class="wish"></p><p class="sign">――こどもより</p><div class="row"><button id="bF">${all?'結果を見る':'つづける'}</button></div></div>`;
 $('#fcard .wish').textContent=L.wish?`${L.wish}がほしいです！`:'（なにも書いてなかった…）';show('#fcard',true);
 $('#bF').onclick=()=>{show('#fcard',false);S.paused=false;duck(false);if(all)end(true)}}
function end(parentWon){if(S.phase!=='search')return;if(S.mode==='ta')return taStep(parentWon);S.phase='result';hud();setHands(null);show('#toast',false);playMusic(null);(parentWon?SND.win:SND.lose)();setTimeout(()=>{if(S.phase==='result')playMusic('wish',.2)},2800);
 if(S.mode==='santa')return santaResult(parentWon);
 const nf=S.letters.filter(l=>!l.found).length;
 const wt=parentWon?'サンタの勝ち！':'子供の勝ち！';$('#resCard').innerHTML=`<div class="banner"><span class="gt" data-t="${wt}"><i>${wt}</i></span></div><p class="score">${parentWon?`のこり${Math.ceil(S.time)}秒でぜんぶ見つけた`:`${nf}通見つからなかった`}</p>
 <div class="res">${S.letters.map(L=>`<div>${envSvg(L.color)}<span>${L.wish?esc(L.wish):'（なにも書いてない）'}<small>${esc(L.container?L.container.name+'の中':nearArea(wpos(L))+'のあたり')}</small></span><em class="${L.found?'':'no'}">${L.found?'みつけた':'ひみつ'}</em></div>`).join('')}</div>
 <div class="row"><button id="bReveal" class="grn">かくし場所を見る</button></div><div class="row"><button id="bAgain">もう一回</button><button id="bHome" class="sub">タイトルへ</button></div>`;
 screen('#sResult');confetti();
 $('#bReveal').onclick=()=>{screen(null);S.reveal=-1;nextReveal()};
 $('#bAgain').onclick=()=>{resetRound();S.phase='passKid';screen('#sPassKid')};
 $('#bHome').onclick=goTitle}
function viewFor(p,skip,n){const base=n&&Math.hypot(n.x,n.z)>.5?Math.atan2(n.x,n.z):Math.atan2(-p.x,.5-p.z),list=solids.filter(o=>shown(o)&&!(skip&&skip.includes(o)));
 for(const dist of [1.1,.8,1.5])for(const h of [.55,.3,1.1])for(const k of [0,1,-1,2,-2,3,-3,4]){const a=base+k*Math.PI/4,c=V(p.x+Math.sin(a)*dist,clamp(p.y+h,.25,2.9),p.z+Math.cos(a)*dist);
  if(Math.abs(c.x)>5.8||Math.abs(c.z)>4.8)continue;if(cols.some(b=>c.x>b[0]&&c.x<b[1]&&c.z>b[2]&&c.z<b[3]&&c.y<b[4]+.05))continue;
  const d=p.clone().sub(c),len=d.length();ray.set(c,d.normalize());ray.far=len-.04;const blocked=ray.intersectObjects(list,false).length>0;ray.far=Infinity;if(!blocked)return c}
 return V(p.x,clamp(p.y+1.1,.3,2.9),clamp(p.z+.6,-4.8,4.8))}
function confetti(){const c=document.createElement('div');c.className='confetti';const cols=['#e0322c','#ffd23f','#22a24c','#2f6fe0','#fff'];c.innerHTML=Array.from({length:46},(_,i)=>`<i style="left:${(i*37)%100}%;background:${cols[i%5]};animation-duration:${2.2+(i%7)*.35}s;animation-delay:${(i%9)*.12}s;transform:rotate(${i*23}deg)"></i>`).join('');document.body.appendChild(c);setTimeout(()=>c.remove(),6000)}
function nextReveal(){S.reveal++;if(S.reveal>=S.letters.length){show('#mark',false);hud();S.reveal=-1;screen('#sResult');return}
 const L=S.letters[S.reveal];let skip=null;if(L.container){const c=L.container;c.goal=1;c.p=1;pose(c);c.part.updateMatrixWorld(true);L.mesh.visible=true;skip=[];c.part.traverse(o=>o.isMesh&&skip.push(o))}else L.mesh.visible=true;glow(L,.9);
 const p=wpos(L);flyCam(viewFor(p,skip,L.container?null:L.normal),p,1.1);
 $('#sheet').className='paper';$('#sheet').innerHTML=`<p>かくし場所${S.reveal+1} / ${S.letters.length}：${L.container?esc(L.container.name)+'の中':esc(nearArea(p))+'のあたり'}</p><div class="row"><button id="bNext" class="grn">${S.reveal+1<S.letters.length?'つぎへ':'もどる'}</button></div>`;
 hud({sheet:true});show('#mark',true);$('#bNext').onclick=nextReveal}


const ash=[];for(let i=0;i<16;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.12,8,6),new THREE.MeshBasicMaterial({color:'#4a4448',transparent:true,opacity:0}));m.userData.v=V(rnd()-.5,.3+rnd()*.8,.6+rnd()*1.2);scene.add(m);ash.push(m)}
let ashT=-1;function ashPuff(){ashT=0}
function ashFrame(dt){if(ashT<0)return;ashT+=dt;const k=clamp(ashT/1.3,0,1);ash.forEach(m=>{m.position.set(-1.5,.35,-4.3).addScaledVector(m.userData.v,k*1.6);m.scale.setScalar(.6+k*2.2);m.material.opacity=.8*(1-k)});if(k>=1)ashT=-1}

/* ---------- footprints & bells ---------- */
const fpTex=ctex(64,96,(g,w,h)=>{g.filter='blur(2.5px)';g.fillStyle='#fff';g.beginPath();g.ellipse(32,60,15,28,0,0,7);g.fill();[[19,19,6.5],[29,13,6.5],[39,13,6],[48,19,5.5]].forEach(([x,y,r])=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()})});
const fpGeo=new THREE.PlaneGeometry(.1,.155),prints=[];let fpDist=0,fpSide=1;
function dropPrint(dx,dz){const a=Math.atan2(-dx,-dz);addPrint(P.x+Math.cos(a)*.07*fpSide,P.z-Math.sin(a)*.07*fpSide,a,P.crouch?.45:1);fpSide*=-1}
function addPrint(x,z,a,base){const m=new THREE.Mesh(fpGeo,new THREE.MeshBasicMaterial({map:fpTex,color:'#fffaf0',transparent:true,depthWrite:false,opacity:.5}));
 m.rotation.set(-Math.PI/2,0,a);m.position.set(x,.014,z);m.userData.base=base;m.renderOrder=2;scene.add(m);prints.push(m);
 while(prints.length>90)prints.shift().removeFromParent();prints.forEach((p,i)=>p.material.opacity=p.userData.base*(.22+.68*(i+1)/prints.length))}
function clearPrints(){prints.forEach(p=>p.removeFromParent());prints.length=0;fpDist=0}
const bellSvg='<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M13 3c-4.5 0-7 3.4-7 8v5l-2.5 3h19L20 16v-5c0-4.6-2.5-8-7-8z" fill="#ffd23f" stroke="#2a160e" stroke-width="2.2" stroke-linejoin="round"/><circle cx="13" cy="21.5" r="2.6" fill="#ffd23f" stroke="#2a160e" stroke-width="2"/></svg>';
const tmpF=new THREE.Vector3();
function edgeCue(p){const v=p.clone().applyMatrix4(camera.matrixWorldInverse),a=Math.atan2(v.x,-v.z),d=p.distanceTo(camera.position),s=clamp(2.6/d,.75,1.6);
 let x=innerWidth/2,y=innerHeight*.3,txt='シャンシャン';if(Math.abs(a)>=2.4){y=innerHeight*.6;txt='うしろでシャンシャン'}else if(a>.55){x=innerWidth-84;txt='シャンシャン →'}else if(a<-.55){x=84;txt='← シャンシャン'}
 const e=document.createElement('div');e.className='cue';e.innerHTML=bellSvg+'<span></span>';e.lastChild.textContent=txt;e.style.left=x+'px';e.style.top=y+'px';e.style.setProperty('--s',s);document.body.appendChild(e);setTimeout(()=>e.remove(),2000)}
function ringBells(){const list=S.letters.filter(l=>!l.found);if(!list.length)return;duck(true);setTimeout(()=>{if(S.phase==='search'&&!S.paused)duck(false)},1900*list.length);
 list.forEach((L,k)=>setTimeout(()=>{if(S.phase!=='search')return;const p=wpos(L);bellAt(p,!!(L.container&&L.container.p<.3));edgeCue(p)},k*1600))}


/* ---------- input ---------- */
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
function shown(o){while(o){if(!o.visible)return false;o=o.parent}return true}
function pick(cx,cy){const r=renderer.domElement.getBoundingClientRect();ndc.set((cx-r.left)/r.width*2-1,-((cy-r.top)/r.height)*2+1);ray.setFromCamera(ndc,camera);ray.far=Infinity;
 const list=solids.filter(shown);S.letters.forEach(L=>{if(L.mesh.visible&&!L.found)list.push(L.hit)});
 return ray.intersectObjects(list,false)[0]}
const cv=renderer.domElement,looks=new Map();
cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(err){}looks.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now()})});
cv.addEventListener('pointermove',e=>{const l=looks.get(e.pointerId);if(!l)return;if(canMove()){const k=e.pointerType==='mouse'?.0045:.0065;P.yaw-=(e.clientX-l.x)*k;P.pitch=clamp(P.pitch-(e.clientY-l.y)*k,-1.45,1.45)}l.x=e.clientX;l.y=e.clientY});
cv.addEventListener('pointerup',e=>{const l=looks.get(e.pointerId);looks.delete(e.pointerId);if(!l||fly)return;
 if(Math.hypot(e.clientX-l.sx,e.clientY-l.sy)>10||performance.now()-l.t>450)return;
 if(S.phase==='hide'&&S.sub==='place')tryHide(pick(e.clientX,e.clientY),e.clientX,e.clientY);
 else if(S.phase==='search'&&!S.paused)trySearch(pick(e.clientX,e.clientY),e.clientX,e.clientY)});
cv.addEventListener('pointercancel',e=>looks.delete(e.pointerId));
const joy=$('#joy'),knob=$('#knob'),J={x:0,y:0};let joyId=null;
function joyMove(e){const r=joy.getBoundingClientRect(),R=r.width/2;let x=(e.clientX-r.left-R)/R,y=(e.clientY-r.top-R)/R;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}J.x=x;J.y=y;knob.style.transform=`translate(${x*R*.62}px,${y*R*.62}px)`}
joy.addEventListener('pointerdown',e=>{joyId=e.pointerId;try{joy.setPointerCapture(e.pointerId)}catch(err){}joyMove(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joyMove(e)});
const joyEnd=e=>{if(e.pointerId!==joyId)return;joyId=null;J.x=J.y=0;knob.style.transform=''};
joy.addEventListener('pointerup',joyEnd);joy.addEventListener('pointercancel',joyEnd);
const keys={};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;keys[e.code]=1;if(e.code==='KeyC'&&!e.repeat)toggleCrouch()});
addEventListener('keyup',e=>{keys[e.code]=0});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0});

/* ---------- loop ---------- */
const clock=new THREE.Clock();let T=0,stepT=0;const tmp=new THREE.Vector3();
function frame(){const dt=Math.min(clock.getDelta(),.05);T+=dt;cineFrame(dt);ashFrame(dt);
 if(fly){const k=clamp((performance.now()-fly.s)/fly.d,0,1),e=1-(1-k)**3;camera.position.lerpVectors(fly.p0,fly.p1,e);lookTmp.lerpVectors(fly.l0,fly.l1,e);camera.lookAt(lookTmp);if(k>=1)fly=null}
 else if(S.phase==='title'){camera.position.set(.4,1.5+Math.sin(T*.25)*.04,.9);camera.rotation.set(-.07+Math.sin(T*.17)*.06,.6+T*.055,0)}
 else if(canMove()){const R=ROLE[P.role];let fx=-J.y,sx=J.x;
  if(keys.KeyW||keys.ArrowUp)fx+=1;if(keys.KeyS||keys.ArrowDown)fx-=1;if(keys.KeyA)sx-=1;if(keys.KeyD)sx+=1;if(keys.ArrowLeft)P.yaw+=dt*2;if(keys.ArrowRight)P.yaw-=dt*2;
  const l=Math.hypot(fx,sx);if(l>1){fx/=l;sx/=l}
  const sp=R.speed*(P.crouch?.45:1)*dt,sn=Math.sin(P.yaw),cs=Math.cos(P.yaw);
  const ox=P.x,oz=P.z;P.x+=(-sn*fx+cs*sx)*sp;P.z+=(-cs*fx-sn*sx)*sp;collide(R.r);
  if(S.phase==='hide'){const mdx=P.x-ox,mdz=P.z-oz,md=Math.hypot(mdx,mdz);fpDist+=md;if(fpDist>(P.crouch?.9:.42)&&md>1e-4){fpDist=0;dropPrint(mdx,mdz)}}
  if(l>.15){P.walk+=dt*(P.crouch?6:10)*Math.min(l,1);stepT-=dt*Math.min(l,1);if(stepT<=0){SND.step();stepT=P.crouch?.6:.38}}
  const tg=P.crouch?R.low:R.stand,rate=dt*(R.stand-R.low)/R.ct;P.eye+=clamp(tg-P.eye,-rate,rate);applyCam()}
 hands.position.y=-Math.tan(camera.fov*Math.PI/360)*.5*.46+Math.abs(Math.sin(P.walk))*.008;
 containers.forEach(c=>{if(c.p!==c.goal){c.p=c.goal>c.p?Math.min(c.goal,c.p+dt*3):Math.max(c.goal,c.p-dt*3);pose(c)}});
 S.letters.concat(S.cur?[S.cur]:[]).forEach(L=>{if(L.container)L.mesh.visible=L.container.p>.3});
 flames.forEach((f,i)=>{f.scale.y=.8+.3*Math.sin(T*9+i*2)+.15*Math.sin(T*23+i)});fireL.intensity=4.5+Math.sin(T*11)*.8+Math.sin(T*27)*.5;
 treeLights.forEach((l,i)=>l.visible=Math.sin(T*2+i*1.7)>-.6);strand.forEach((l,i)=>l.visible=Math.sin(T*1.5+i*.9)>-.7);
 const sp=snowG.attributes.position;for(let i=0;i<snowN;i++){let y=sp.getY(i)-dt*(.12+(i%5)*.03);if(y<WY-.74)y=WY+.74;sp.setY(i,y);sp.setX(i,sp.getX(i)+Math.sin(T+i)*dt*.02)}sp.needsUpdate=true;
 if(S.phase==='search'&&!S.paused){const before=Math.ceil(S.time);S.time-=dt;const now=Math.ceil(S.time);if(now!==before){topSearch();if(now<=10&&now>0)SND.tick();if(now===15)music.tempo=1.18}if(S.phase==='search'&&S.limit-S.time>=S.nextBell){S.nextBell+=20;ringBells();topSearch()}if(S.time<=0){S.time=0;end(false)}else if(S.phase==='search')updHeat()}
 if(S.lensT>0){S.lensT-=dt;const s=1.3+.25*Math.sin(T*10);prints.forEach(p=>p.scale.setScalar(s));if(S.lensT<=0||S.phase!=='search')lensOff()}
 S.letters.forEach(L=>{if(L.found||S.reveal>=0&&S.letters[S.reveal]===L)glow(L,.5+.4*Math.sin(T*6))});
 if(S.reveal>=0){const L=S.letters[S.reveal];L.mesh.getWorldPosition(tmp).project(camera);const m=$('#mark');m.style.left=(tmp.x+1)/2*innerWidth+'px';m.style.top=((1-tmp.y)/2*innerHeight-14)+'px'}
 const cv2=cineView();renderer.render(cv2?cv2[0]:scene,cv2?cv2[1]:camera);requestAnimationFrame(frame)}
window.__S=S;window.__game={startCine:goCine,get cine(){return cineState()},camera,P,cols,containers,pick,applyCam,J,keys};
setHands(null);screen('#sTitle');show('#load',false);frame();
{const code=new URLSearchParams(location.search).get('l');if(code&&api.available)loadByCode(code);else checkNews()}
updSantaSub();loadStats();
api.hasSession().then(s=>s&&api.isAdmin()).then(a=>{S.isAdmin=!!a;updSantaSub()}).catch(()=>{});
