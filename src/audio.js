/* =====================================================================
   AudioManager
   - Música: si existe /public/assets/audio/music/theme.mp3 (o el archivo
     que pongas en MUSIC_TRACK) se reproduce en bucle. Si no, se usa el
     motor de MÚSICA GENERATIVA (pads + bajo + melodía + reverb).
   - SFX y capa de vapor de las máquinas: siempre sintetizados.
   Para música con licencia: exporta a .mp3/.ogg y ponlo en esa carpeta.
   ===================================================================== */
const MUSIC_TRACK = '/assets/audio/music/theme.mp3'; // '' = solo música generativa
let useTrack=false, trackEl=null;
function tryTrack(){
  if(!MUSIC_TRACK) return;
  try{
    trackEl=new Audio(MUSIC_TRACK); trackEl.loop=true; trackEl.volume=0.6; trackEl.muted=muted;
    trackEl.addEventListener('canplaythrough',()=>{ useTrack=true; trackEl.play().catch(()=>{useTrack=false;}); },{once:true});
    trackEl.addEventListener('error',()=>{ useTrack=false; }); // no existe -> generativo
    trackEl.load();
  }catch(e){ useTrack=false; }
}

/* =========================== AUDIO (generativo + reverb) =========================== */
let AC,master,busRev,machineOsc,machineGain,muted=false,audioReady=false;
const mus={timer:0,beat:0};
let birdTimer=4;
const SCALE=[0,2,4,5,7,9,11], PENTA=[0,2,4,7,9], PROG=[0,4,5,3];
const BPM=70;
function initAudio(){if(audioReady)return;try{
  AC=new (window.AudioContext||window.webkitAudioContext)();
  master=AC.createGain();master.gain.value=muted?0:0.85;
  const comp=AC.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=3;master.connect(comp);comp.connect(AC.destination);
  busRev=AC.createConvolver();busRev.buffer=makeIR(2.8,2.4);
  const rs=AC.createGain();rs.gain.value=0.9;busRev.connect(rs);rs.connect(master);
  machineGain=AC.createGain();machineGain.gain.value=0;machineGain.connect(master);
  machineOsc=AC.createOscillator();machineOsc.type='sawtooth';machineOsc.frequency.value=46;
  const mf=AC.createBiquadFilter();mf.type='lowpass';mf.frequency.value=150;const lfo=AC.createOscillator();lfo.frequency.value=5.2;const lg=AC.createGain();lg.gain.value=0.5;
  lfo.connect(lg);lg.connect(machineGain.gain);machineOsc.connect(mf);mf.connect(machineGain);machineOsc.start();lfo.start();
  audioReady=true;tryTrack();}catch(e){audioReady=false;}}
function makeIR(dur,decay){const len=Math.floor(AC.sampleRate*dur),buf=AC.createBuffer(2,len,AC.sampleRate);
  for(let ch=0;ch<2;ch++){const d=buf.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,decay);}return buf;}
function fq(semi){return 220*Math.pow(2,semi/12);}
function voice(freq,dur,type,gain,att,rev,cut){if(!audioReady||muted)return;const t=AC.currentTime;
  const o=AC.createOscillator();o.type=type;o.frequency.value=freq;
  const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=cut||2400;
  const g=AC.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+att);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(lp);lp.connect(g);g.connect(master);if(rev){const s=AC.createGain();s.gain.value=rev;g.connect(s);s.connect(busRev);}
  o.start(t);o.stop(t+dur+0.05);}
function updateAudio(dt){if(!audioReady||muted)return;if(useTrack)return;const spb=60/BPM;mus.timer-=dt;
  if(mus.timer<=0){mus.timer+=spb;onBeat(mus.beat++);}
  birdTimer-=dt;if(birdTimer<=0){if(Math.random()<0.5)bird();birdTimer=3+Math.random()*5;}}
function onBeat(b){const ci=Math.floor(b/4)%PROG.length,root=SCALE[PROG[ci]];
  if(b%4===0){[0,2,4].forEach((iv)=>{const deg=(PROG[ci]+iv)%7,oct=Math.floor((PROG[ci]+iv)/7);voice(fq(SCALE[deg]+12*oct),3.8,'triangle',0.045,0.9,0.5,1600);});}
  voice(fq(root-12),0.7,'sine',0.10,0.02,0.12,900);
  if(b%2===0&&Math.random()<0.6){const n=PENTA[(Math.random()*PENTA.length)|0]+12;voice(fq(n),0.55,'triangle',0.05,0.01,0.45,3000);}
  noise(0.05,'highpass',5000,1,0.03);}
function bird(){if(!audioReady)return;const t=AC.currentTime;for(let k=0;k<3;k++){const o=AC.createOscillator();o.type='sine';const g=AC.createGain();
  const s=AC.createGain();s.gain.value=0.3;g.connect(s);s.connect(busRev);o.connect(g);g.connect(master);const f=1700+Math.random()*800;
  o.frequency.setValueAtTime(f,t+k*0.09);o.frequency.linearRampToValueAtTime(f*1.3,t+k*0.09+0.06);
  g.gain.setValueAtTime(0,t+k*0.09);g.gain.linearRampToValueAtTime(0.045,t+k*0.09+0.01);g.gain.linearRampToValueAtTime(0,t+k*0.09+0.08);o.start(t+k*0.09);o.stop(t+k*0.09+0.1);}}
function setMachineSound(on){if(!audioReady)return;machineGain.gain.setTargetAtTime(on&&!muted?0.09:0,AC.currentTime,0.4);}
function stopMachineSound(){if(audioReady)machineGain.gain.setTargetAtTime(0,AC.currentTime,0.3);}
function noise(dur,type,f,q,vol,slideTo,rev){if(!audioReady||muted)return;const t=AC.currentTime,buf=AC.createBuffer(1,Math.floor(AC.sampleRate*dur),AC.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const src=AC.createBufferSource();src.buffer=buf;const filt=AC.createBiquadFilter();filt.type=type;filt.frequency.value=f;filt.Q.value=q||1;
  const g=AC.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);if(slideTo)filt.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
  src.connect(filt);filt.connect(g);g.connect(master);if(rev){const s=AC.createGain();s.gain.value=rev;g.connect(s);s.connect(busRev);}src.start(t);src.stop(t+dur);}
function tone(f,dur,type,vol,slideTo,rev){if(!audioReady||muted)return;const t=AC.currentTime,o=AC.createOscillator();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
  const g=AC.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);o.connect(g);g.connect(master);if(rev){const s=AC.createGain();s.gain.value=rev;g.connect(s);s.connect(busRev);}o.start(t);o.stop(t+dur+0.02);}
function sfx(name){if(!audioReady)return;switch(name){
  case 'reap':noise(0.24,'bandpass',2400,1.4,0.5,700,0.25);break;
  case 'till':noise(0.3,'lowpass',380,1,0.6,null,0.2);tone(85,0.18,'sine',0.24,55);break;
  case 'plant':noise(0.14,'highpass',1900,1,0.22,null,0.2);break;
  case 'coin':tone(988,0.1,'triangle',0.16,null,0.35);setTimeout(()=>tone(1319,0.12,'triangle',0.14,null,0.4),70);break;
  case 'build':noise(0.32,'lowpass',560,1,0.5,null,0.2);tone(150,0.22,'square',0.14,110);break;
  case 'open':tone(523,0.16,'sine',0.13,784,0.3);break;
  case 'click':tone(440,0.06,'square',0.11);break;
  case 'hover':tone(660,0.04,'sine',0.045);break;
  case 'letter':tone(294,0.28,'sine',0.15,247,0.4);noise(0.22,'bandpass',1100,1,0.14);break;
  case 'fanfare':[523,659,784,1046,1319].forEach((f,i)=>setTimeout(()=>tone(f,0.3,'triangle',0.16,null,0.4),i*120));break;
  case 'low':tone(131,0.34,'sine',0.2,88,0.3);break;}}
function toggleMute(){muted=!muted;document.getElementById('muteBtn').textContent=muted?'MUT':'MUS';if(trackEl)trackEl.muted=muted;if(audioReady)master.gain.setTargetAtTime(muted?0:0.85,AC.currentTime,0.1);}

export { initAudio, updateAudio, setMachineSound, stopMachineSound, sfx, toggleMute };
