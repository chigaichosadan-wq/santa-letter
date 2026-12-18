import {THREE,$,camera} from './core.js';
const tmpF=new THREE.Vector3();

/* ---------- sound engine ---------- */
let ac=null,muted=false;const A={};
const mtof=m=>440*2**((m-69)/12);
const NN={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const nm=s=>{const r=s.match(/^([A-G])(#|b)?(\d)$/);return 12*(+r[3]+1)+NN[r[1]]+(r[2]==='#'?1:r[2]==='b'?-1:0)};
function initAudio(){if(ac)return;try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=3;comp.connect(ac.destination);
 A.master=ac.createGain();A.master.gain.value=muted?0:1;A.master.connect(comp);
 const len=ac.sampleRate*2.4,ir=ac.createBuffer(2,len,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len)**3.2}
 A.rev=ac.createConvolver();A.rev.buffer=ir;const rg=ac.createGain();rg.gain.value=.28;A.rev.connect(rg).connect(A.master);
 A.sfx=ac.createGain();A.sfx.gain.value=.9;A.sfx.connect(A.master);const ss=ac.createGain();ss.gain.value=.35;A.sfx.connect(ss).connect(A.rev);
 A.mus=ac.createGain();A.mus.gain.value=0;A.mus.connect(A.master);const ms=ac.createGain();ms.gain.value=.55;A.mus.connect(ms).connect(A.rev);
 const nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;A.noise=nb;
 setInterval(scheduler,25)}
function env(g,t,a,peak,dec,hold=0){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);if(hold)g.gain.setValueAtTime(peak,t+a+hold);g.gain.setTargetAtTime(0,t+a+hold,dec/4)}
function osc(type,f,t,dur,out){const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(out);o.start(t);o.stop(t+dur);return o}
function noise(t,dur,out,rate=1){const s=ac.createBufferSource();s.buffer=A.noise;s.playbackRate.value=rate;s.connect(out);s.start(t,Math.random()*.5);s.stop(t+dur);return s}
function filt(type,f,q=1){const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b}
/* instruments */
function bell(m,t,v=.2,out=A.mus,dec=1.4){const f=mtof(m),g=ac.createGain();g.connect(out);env(g,t,.002,v,dec);
 const mg=ac.createGain();mg.gain.setValueAtTime(f*2.2,t);mg.gain.setTargetAtTime(f*.15,t,.12);const mo=osc('sine',f*3.5,t,dec+.5,mg);mg.connect(osc('sine',f,t,dec+.5,g).frequency);
 const g2=ac.createGain();g2.connect(out);env(g2,t,.002,v*.25,dec*.35);osc('sine',f*2.76,t,dec,g2)}
function mbox(m,t,v=.16,out=A.mus){const f=mtof(m),g=ac.createGain();g.connect(out);env(g,t,.003,v,1.1);osc('sine',f,t,1.6,g);const g2=ac.createGain();g2.connect(out);env(g2,t,.001,v*.35,.25);osc('sine',f*4.02,t,.5,g2);const g3=ac.createGain();g3.connect(out);env(g3,t,.001,v*.12,.12);osc('triangle',f*8,t,.3,g3)}
function pluck(m,t,v=.22,out=A.mus,dec=.32){const f=mtof(m),lp=filt('lowpass',f*6,2),g=ac.createGain();lp.connect(g).connect(out);lp.frequency.setTargetAtTime(f*1.5,t,.06);env(g,t,.004,v,dec);osc('triangle',f,t,dec*2,lp);osc('sawtooth',f*1.003,t,dec*2,lp)}
function stab(ms,t,v=.06,out=A.mus,dec=.2){const lp=filt('lowpass',2200,.7),g=ac.createGain();lp.connect(g).connect(out);lp.frequency.setTargetAtTime(700,t,.05);env(g,t,.006,v,dec);ms.forEach(m=>{const f=mtof(m);osc('sawtooth',f*.997,t,dec*2.5,lp);osc('sawtooth',f*1.004,t,dec*2.5,lp)})}
function pad(ms,t,dur,v=.035,out=A.mus){const lp=filt('lowpass',1200,.5),g=ac.createGain();lp.connect(g).connect(out);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.25);g.gain.setValueAtTime(v,t+dur*.7);g.gain.linearRampToValueAtTime(0,t+dur);ms.forEach(m=>{const f=mtof(m);osc('triangle',f,t,dur+.1,lp);osc('sine',f*2.001,t,dur+.1,lp)})}
function kick(t,v=.5,out=A.mus){const g=ac.createGain();g.connect(out);env(g,t,.002,v,.22);const o=osc('sine',140,t,.35,g);o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(42,t+.12)}
function shake(t,v=.12,out=A.mus){for(let k=0;k<3;k++){const bp=filt('bandpass',5200+Math.random()*3800,6),g=ac.createGain();bp.connect(g).connect(out);const tt=t+k*.008+Math.random()*.006;env(g,tt,.001,v*(1-k*.25),.09);noise(tt,.2,bp)}}
function woodHit(t,f=900,v=.3,out=A.sfx,dec=.06){const bp=filt('bandpass',f,9),g=ac.createGain();bp.connect(g).connect(out);env(g,t,.001,v,dec);noise(t,dec*3,bp);const g2=ac.createGain();g2.connect(out);env(g2,t,.001,v*.5,dec*.8);osc('sine',f*.5,t,dec*2,g2)}
/* music */
function parseMel(s){let b=0;const out=[];s.trim().split(/\s+/).forEach(tok=>{const [n,d]=tok.split(':');if(n!=='R')out.push([b,nm(n),+d]);b+=+d});return out}
const CHD={C:[60,64,67],F:[60,65,69],G:[59,62,67],D:[57,62,66],G7:[59,62,65],Am:[57,60,64],Dm:[57,62,65],A:[57,61,64],B:[59,63,66],Em:[55,59,64],Cg:[60,64,67]};
const ROOT={C:48,F:41,G:43,D:50,G7:43,Am:45,Dm:50,A:45,B:47,Em:40};
function buildJingle(){const verse=`G4:1 E5:1 D5:1 C5:1 G4:3 G4:.5 G4:.5 G4:1 E5:1 D5:1 C5:1 A4:4 A4:1 F5:1 E5:1 D5:1 B4:4 G5:1 G5:1 F5:1 D5:1 E5:4
 G4:1 E5:1 D5:1 C5:1 G4:4 G4:1 E5:1 D5:1 C5:1 A4:3 A4:1 A4:1 F5:1 E5:1 D5:1 G5:1 G5:1 G5:1 G5:1 A5:1 G5:1 F5:1 D5:1 C5:2 R:2`;
 const ch1=`E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5`;
 const chorus=`${ch1} E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 ${ch1} G5:1 G5:1 F5:1 D5:1 C5:4`;
 const chords=['C','C','C','F','F','G','G','C','C','C','C','F','Dm','G','G7','C','C','C','C','C','F','C','D','G','C','C','C','C','F','C','G7','C'];
 const mel=parseMel(verse+' '+chorus),ev=[],bars=32;
 mel.forEach(([b,m,d])=>ev.push({b,f:'m',m,d}));
 chords.forEach((c,i)=>{const b=i*4,r=ROOT[c];ev.push({b,f:'bass',m:r},{b:b+2,f:'bass',m:r+7},{b:b+1,f:'stab',c:CHD[c]},{b:b+3,f:'stab',c:CHD[c]},{b,f:'kick'},{b:b+2,f:'kick',v:.35})});
 for(let i=0;i<bars*8;i++)ev.push({b:i/2,f:'sl',v:i%2?.06:.11});
 return {bpm:152,len:bars*4,ev:ev.sort((a,b)=>a.b-b.b)}}
function buildWish(){const mel=parseMel(`D5:1 G5:1 G5:.5 A5:.5 G5:.5 F#5:.5 E5:1 E5:1 E5:1 A5:1 A5:.5 B5:.5 A5:.5 G5:.5 F#5:1 D5:1 D5:1 B5:1 B5:.5 C6:.5 B5:.5 A5:.5 G5:1 E5:1 D5:.5 D5:.5 E5:1 A5:1 F#5:1 G5:2`);
 const chords=['G','C','A','D','B','Em','D','G'],ev=[];mel.forEach(([b,m,d])=>ev.push({b,f:'mb',m,d}));
 chords.forEach((c,i)=>{const b=1+i*3;if(b<24){ev.push({b,f:'pad',c:CHD[c].map(x=>x-12),d:3},{b,f:'bass2',m:ROOT[c]+12});ev.push({b:b+1,f:'mb2',m:CHD[c][1]},{b:b+2,f:'mb2',m:CHD[c][2]})}});
 return {bpm:128,len:24,ev:ev.sort((a,b)=>a.b-b.b)}}
const TRACKS={};const music={tr:null,name:'',i:0,next:0,tempo:1};
function playEv(e,t){switch(e.f){case'm':bell(e.m,t,.13,A.mus,1.1);break;case'bass':pluck(e.m,t,.2);break;case'stab':stab(e.c,t,.045);break;case'kick':kick(t,e.v||.45);break;case'sl':shake(t,e.v);break;
 case'mb':mbox(e.m,t,.22);break;case'mb2':mbox(e.m,t,.07);break;case'pad':pad(e.c,t,e.d*60/(music.tr.bpm*music.tempo),.04);break;case'bass2':pluck(e.m,t,.12,A.mus,.5);break}}
function scheduler(){const tr=music.tr;if(!tr||!ac)return;let guard=0;
 while(music.next<ac.currentTime+.18&&guard++<64){const e=tr.ev[music.i];playEv(e,music.next);const spb=60/(tr.bpm*music.tempo);music.i++;let gap;if(music.i>=tr.ev.length){music.i=0;gap=tr.len-e.b+tr.ev[0].b}else gap=tr.ev[music.i].b-e.b;music.next+=gap*spb}}
function playMusic(name,vol=.32){if(!ac)return;const t=ac.currentTime;
 if(!name){A.mus.gain.cancelScheduledValues(t);A.mus.gain.setTargetAtTime(0,t,.25);setTimeout(()=>{if(!music.want)music.tr=null},900);music.want='';music.name='';return}
 music.want=name;A.mus.gain.cancelScheduledValues(t);A.mus.gain.setTargetAtTime(vol,t,.3);if(music.name===name)return;
 TRACKS[name]=TRACKS[name]||(name==='jingle'?buildJingle():buildWish());music.name=name;music.tr=TRACKS[name];music.i=0;music.tempo=1;music.next=t+.12}
function duck(on){if(!ac||!music.name)return;const t=ac.currentTime;A.mus.gain.cancelScheduledValues(t);A.mus.gain.setTargetAtTime(on?.08:.32,t,.15)}
/* sound effects */
const SND={
 step:()=>{if(!ac)return;const t=ac.currentTime,lp=filt('lowpass',380+Math.random()*160,1.2),g=ac.createGain();lp.connect(g).connect(A.sfx);env(g,t,.003,.22,.05);noise(t,.12,lp,.7);const g2=ac.createGain();g2.connect(A.sfx);env(g2,t,.002,.12,.05);osc('sine',70+Math.random()*20,t,.12,g2)},
 open:()=>{if(!ac)return;const t=ac.currentTime,bp=filt('bandpass',350,3),g=ac.createGain();bp.connect(g).connect(A.sfx);bp.frequency.linearRampToValueAtTime(1100,t+.22);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.05);g.gain.linearRampToValueAtTime(0,t+.26);noise(t,.3,bp);woodHit(t+.25,620,.28)},
 close:()=>{if(!ac)return;const t=ac.currentTime,bp=filt('bandpass',900,3),g=ac.createGain();bp.connect(g).connect(A.sfx);bp.frequency.linearRampToValueAtTime(380,t+.18);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.14,t+.04);g.gain.linearRampToValueAtTime(0,t+.2);noise(t,.25,bp);woodHit(t+.19,420,.4,A.sfx,.08)},
 miss:()=>{if(!ac)return;const t=ac.currentTime,g=ac.createGain();g.connect(A.sfx);env(g,t,.004,.16,.12);const o=osc('triangle',330,t,.25,g);o.frequency.exponentialRampToValueAtTime(190,t+.14);woodHit(t,260,.12)},
 place:()=>{if(!ac)return;const t=ac.currentTime,hp=filt('highpass',2500,.7),g=ac.createGain();hp.connect(g).connect(A.sfx);g.gain.setValueAtTime(0,t);for(let i=0;i<5;i++)g.gain.linearRampToValueAtTime(i%2?.03:.14,t+.03+i*.03);g.gain.linearRampToValueAtTime(0,t+.2);noise(t,.25,hp);bell(nm('G6'),t+.12,.08,A.sfx,.8)},
 found:()=>{if(!ac)return;const t=ac.currentTime;['C6','E6','G6','C7'].forEach((n,i)=>bell(nm(n),t+i*.075,.16,A.sfx,1.6));for(let i=0;i<9;i++)bell(84+Math.floor(Math.random()*14),t+.3+i*.045,.04,A.sfx,.5);for(let i=0;i<6;i++)shake(t+i*.06,.1,A.sfx)},
 tick:()=>{if(ac)woodHit(ac.currentTime,1900,.22,A.sfx,.03)},
 count:()=>{if(!ac)return;const t=ac.currentTime,g=ac.createGain();g.connect(A.sfx);env(g,t,.003,.5,.35);const o=osc('sine',110,t,.6,g);o.frequency.exponentialRampToValueAtTime(80,t+.4);const lp=filt('lowpass',400),g2=ac.createGain();lp.connect(g2).connect(A.sfx);env(g2,t,.002,.25,.12);noise(t,.3,lp)},
 go:()=>{if(!ac)return;const t=ac.currentTime;[nm('C5'),nm('E5'),nm('G5'),nm('C6')].forEach(m=>bell(m,t,.12,A.sfx,1.8));for(let i=0;i<10;i++)shake(t+i*.05,.12,A.sfx);kick(t,.5,A.sfx)},
 win:()=>{if(!ac)return;const t=ac.currentTime,seq=[['G4',0,.18],['C5',.18,.18],['E5',.36,.18],['G5',.54,.5],['E5',1.06,.16],['G5',1.22,.9]];
  seq.forEach(([n,w,d])=>{const f=mtof(nm(n)),lp=filt('lowpass',800,1),g=ac.createGain();lp.connect(g).connect(A.sfx);lp.frequency.setValueAtTime(800,t+w);lp.frequency.linearRampToValueAtTime(3200,t+w+.06);g.gain.setValueAtTime(0,t+w);g.gain.linearRampToValueAtTime(.12,t+w+.03);g.gain.setValueAtTime(.12,t+w+d*.8);g.gain.linearRampToValueAtTime(0,t+w+d+.12);
   [1,1.005,.995].forEach(k=>osc('sawtooth',f*k,t+w,d+.2,lp));bell(nm(n)+12,t+w,.06,A.sfx,1)});kick(t+.54,.4,A.sfx);kick(t+1.22,.5,A.sfx);for(let i=0;i<16;i++)shake(t+1.22+i*.06,.09,A.sfx)},
 lose:()=>{if(!ac)return;const t=ac.currentTime;[['G3',0],['F#3',.42],['F3',.84],['E3',1.26]].forEach(([n,w],i)=>{const f=mtof(nm(n)),lp=filt('lowpass',600,4),g=ac.createGain();lp.connect(g).connect(A.sfx);const d=i<3?.38:1.1;
   lp.frequency.setValueAtTime(300,t+w);lp.frequency.linearRampToValueAtTime(1400,t+w+.12);lp.frequency.linearRampToValueAtTime(400,t+w+d);g.gain.setValueAtTime(0,t+w);g.gain.linearRampToValueAtTime(.15,t+w+.04);g.gain.linearRampToValueAtTime(0,t+w+d);
   const o=osc('sawtooth',f,t+w,d+.1,lp);if(i===3){const lfo=osc('sine',6,t+w,d,(()=>{const lg=ac.createGain();lg.gain.value=6;lg.connect(o.frequency);return lg})())}})},
 crouch:()=>{if(!ac)return;const t=ac.currentTime,bp=filt('bandpass',1800,.8),g=ac.createGain();bp.connect(g).connect(A.sfx);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.06,t+.06);g.gain.linearRampToValueAtTime(0,t+.22);noise(t,.25,bp)},
 ui:()=>{if(!ac)return;const t=ac.currentTime,g=ac.createGain();g.connect(A.sfx);env(g,t,.002,.12,.06);const o=osc('sine',520,t,.15,g);o.frequency.exponentialRampToValueAtTime(880,t+.05)},
 hint:()=>{if(!ac)return;const t=ac.currentTime;for(let i=0;i<8;i++)bell(nm('E6')+[0,3,7,12,15,19,24,27][i],t+i*.05,.06,A.sfx,.9)},
 bells:()=>{if(!ac)return;const t=ac.currentTime;for(let i=0;i<24;i++)shake(t+i*.11+Math.random()*.02,.09-i*.002,A.sfx)},
 whoosh:(dur=3.6)=>{if(!ac)return;const t=ac.currentTime,bp=filt('bandpass',300,.9),g=ac.createGain();bp.connect(g).connect(A.sfx);bp.frequency.exponentialRampToValueAtTime(1400,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3,t+dur*.7);g.gain.linearRampToValueAtTime(0,t+dur);for(let k=0;k<Math.ceil(dur);k++)noise(t+k,1.02,bp,1)},
 wind:(dur=7)=>{if(!ac)return;const t=ac.currentTime,lp=filt('lowpass',500,2),g=ac.createGain();lp.connect(g).connect(A.sfx);const l=osc('sine',.25,t,dur,(()=>{const lg=ac.createGain();lg.gain.value=220;lg.connect(lp.frequency);return lg})());g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+1);g.gain.setValueAtTime(.16,t+dur-1);g.gain.linearRampToValueAtTime(0,t+dur);for(let k=0;k<Math.ceil(dur);k++)noise(t+k,1.02,lp,.5)},
 puff:()=>{if(!ac)return;const t=ac.currentTime,lp=filt('lowpass',900,.7),g=ac.createGain();lp.connect(g).connect(A.sfx);lp.frequency.exponentialRampToValueAtTime(200,t+.5);env(g,t,.01,.4,.35);noise(t,.7,lp,.6)},
 thud:()=>{if(!ac)return;const t=ac.currentTime;kick(t,.8,A.sfx);const lp=filt('lowpass',300,.7),g=ac.createGain();lp.connect(g).connect(A.sfx);env(g,t,.005,.5,.3);noise(t,.5,lp,.5)},
 hop:()=>{if(!ac)return;const t=ac.currentTime,g=ac.createGain();g.connect(A.sfx);env(g,t,.004,.12,.12);const o=osc('triangle',300,t,.25,g);o.frequency.exponentialRampToValueAtTime(700,t+.12)}};
const icoOn='<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#2a160e"/><path d="M16 8q3 4 0 8M18.5 5.5q5 6.5 0 13" stroke="#2a160e" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',icoOff='<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#2a160e"/><path d="M16 9l6 6M22 9l-6 6" stroke="#e0322c" stroke-width="2.4" stroke-linecap="round"/></svg>';
$('#mute').innerHTML=icoOn;$('#mute').onclick=()=>{muted=!muted;if(A.master)A.master.gain.setTargetAtTime(muted?0:1,ac.currentTime,.05);$('#mute').innerHTML=muted?icoOff:icoOn;$('#mute').setAttribute('aria-label',muted?'音を出す':'音を切る')};
function setXYZ(n,k,x,y,z){if(n[k+'X']){n[k+'X'].value=x;n[k+'Y'].value=y;n[k+'Z'].value=z}else if(k==='position')n.setPosition(x,y,z)}
function updListener(){if(!ac)return;const L=ac.listener,p=camera.position;camera.getWorldDirection(tmpF);if(L.positionX){setXYZ(L,'position',p.x,p.y,p.z);setXYZ(L,'forward',tmpF.x,tmpF.y,tmpF.z);setXYZ(L,'up',0,1,0)}else{L.setPosition(p.x,p.y,p.z);L.setOrientation(tmpF.x,tmpF.y,tmpF.z,0,1,0)}}
function bellAt(p,muffled){if(!ac)return;updListener();const t=ac.currentTime+.03,pn=ac.createPanner();pn.panningModel='HRTF';pn.distanceModel='inverse';pn.refDistance=1.2;pn.rolloffFactor=1.3;pn.maxDistance=25;setXYZ(pn,'position',p.x,p.y,p.z);
 const g=ac.createGain();g.gain.value=muffled?2.4:1.5;g.connect(pn);pn.connect(A.sfx);let inp=g;if(muffled){const lp=filt('lowpass',1100,.7);lp.connect(g);inp=lp}
 for(let r=0;r<2;r++)for(let i=0;i<7;i++)shake(t+r*.75+i*.085+Math.random()*.015,.17,inp);bell(nm('E6'),t,.05,inp,.8);bell(nm('B6'),t+.75,.04,inp,.8)}

export {ac,A,muted,initAudio,playMusic,duck,SND,music,bell,shake,filt,nm,bellAt};
