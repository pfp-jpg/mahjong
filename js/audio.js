'use strict';
/* all sound effects and the built-in music are synthesized; users may load their own music files */
const Sound=(()=>{
  let ac,master,seG,bgmG,verb,noise,timer=null,src=null,mode=null,step=0,next=0;
  const files={},buffers={};let vol={bgm:.5,se:.8};
  function init(){
    if(ac){if(ac.state==='suspended')ac.resume();return true;}
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;
    ac=new C();
    const comp=ac.createDynamicsCompressor();comp.threshold.value=-12;comp.ratio.value=6;comp.connect(ac.destination);
    master=ac.createGain();master.connect(comp);
    seG=ac.createGain();bgmG=ac.createGain();seG.connect(master);bgmG.connect(master);
    noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const ir=ac.createBuffer(2,ac.sampleRate*1.8,ac.sampleRate);
    for(let c=0;c<2;c++){const x=ir.getChannelData(c);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/x.length,3);}
    verb=ac.createConvolver();verb.buffer=ir;const vg=ac.createGain();vg.gain.value=.35;verb.connect(vg);vg.connect(master);
    setVol(vol);if(mode){const m=mode;mode=null;music(m);}
    return true;
  }
  function setVol(v){vol=v;if(!ac)return;seG.gain.value=v.se;bgmG.gain.value=v.bgm*.8;}
  function env(g,t,a,peak,dec){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+dec);}
  function tone(f,t,dec,peak,type='sine',to,out=seG,wet=0){
    const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
    if(to)o.frequency.exponentialRampToValueAtTime(to,t+dec);env(g,t,.004,peak,dec);o.connect(g);g.connect(out);
    if(wet){const w=ac.createGain();w.gain.value=wet;g.connect(w);w.connect(verb);}
    o.start(t);o.stop(t+dec+.05);
  }
  function hiss(t,dec,peak,freq,q=1,type='bandpass',to,wet=0,att=.002,out=seG){
    const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;f.type=type;f.frequency.setValueAtTime(freq,t);f.Q.value=q;
    if(to)f.frequency.exponentialRampToValueAtTime(to,t+att+dec);env(g,t,att,peak,dec);s.connect(f);f.connect(g);g.connect(out);
    if(wet){const w=ac.createGain();w.gain.value=wet;g.connect(w);w.connect(verb);}
    s.start(t,Math.random());s.stop(t+att+dec+.05);
  }
  const clack=(t,v=1)=>{hiss(t,.035,.9*v,3400,1.4,'bandpass',null,.25);tone(1900,t,.03,.25*v,'square',900);tone(190,t,.09,.7*v,'sine',90);};
  const boom=(t,v=1)=>{tone(130,t,.7,1.1*v,'sine',32,seG,.5);hiss(t,.25,.7*v,500,.7,'lowpass',80,.6);};
  const shing=(t,v=1)=>{[2093,3136,4186,5274].forEach((f,i)=>tone(f*(1+Math.random()*.004),t+i*.012,.9,.09*v,'triangle',null,seG,1));hiss(t,.5,.18*v,7000,.8,'highpass',null,.8);};
  const SE={
    click(t){tone(1200,t,.05,.15,'triangle',800);},
    draw(t){hiss(t,.05,.2,2200,2);tone(520,t,.04,.08,'triangle');},
    discard(t){clack(t);},
    deal(t){for(let i=0;i<12;i++)clack(t+i*.045,.35+Math.random()*.2);},
    pon(t){hiss(t,.16,.35,600,1,'bandpass',4000,.3,.05);clack(t+.07,1.3);clack(t+.15,1.3);boom(t+.15,.7);shing(t+.17,.6);},
    riichi(t){hiss(t,.15,.5,300,1.5,'bandpass',8000,.5,.35);tone(220,t,.4,.2,'sawtooth',880);boom(t+.42,1.2);clack(t+.42,1.5);shing(t+.43,1.3);},
    win(t){hiss(t,.1,.5,500,1,'bandpass',9000,.5,.25);boom(t+.28,1.4);hiss(t+.28,1.3,.55,5000,.5,'highpass',null,1);
      [523,659,784,1047,1319,1568,2093].forEach((f,i)=>{tone(f,t+.3+i*.065,.55,.2,'triangle',null,seG,.8);tone(f*2,t+.3+i*.065,.2,.05,'square');});
      boom(t+.82,1);[1047,1319,1568,2093].forEach(f=>tone(f,t+.82,1.4,.13,'sawtooth',null,seG,1));shing(t+.84,1.2);},
    coin(t){tone(1568,t,.09,.2,'square');tone(2093,t+.07,.35,.2,'square',null,seG,.5);},
    ok(t){tone(880,t,.12,.2,'triangle');tone(1319,t+.09,.3,.2,'triangle',null,seG,.5);},
    lose(t){tone(330,t,.5,.22,'triangle',165,seG,.5);boom(t,.5);},
    draw_end(t){tone(440,t,.4,.2,'triangle');tone(349,t+.2,.7,.2,'triangle',null,seG,.7);}
  };
  function play(n){if(!ac||!SE[n])return;SE[n](ac.currentTime+.01);}
  /* built-in music: pentatonic plucked strings over a soft bass, generated live */
  const SCALE=[0,2,5,7,9,12,14,17,19,21,24];
  const SONG={
    title:{bpm:76,root:220,mel:[7,-1,5,-1,4,3,-1,-1,5,-1,3,2,-1,-1,-1,-1,2,3,5,-1,7,-1,8,-1,7,-1,5,-1,-1,-1,-1,-1],bass:[0,-5,-7,-5],drum:0},
    game:{bpm:92,root:196,mel:[0,-1,2,3,-1,2,-1,-1,5,-1,3,-1,2,0,-1,-1,3,-1,5,7,-1,5,-1,3,2,-1,-1,0,-1,-1,-1,-1],bass:[0,0,-3,-5],drum:1},
    riichi:{bpm:132,root:220,mel:[5,5,-1,6,7,-1,5,-1,3,3,-1,5,2,-1,-1,-1,5,5,-1,6,7,-1,9,-1,8,7,5,3,5,-1,-1,-1],bass:[0,0,-4,-2],drum:2}
  };
  function schedule(){
    const s=SONG[mode];if(!s)return;const e=60/s.bpm/2;
    while(next<ac.currentTime+.3){
      const i=step%32,n=s.mel[i];
      if(n>=0){const f=s.root*2*Math.pow(2,SCALE[n]/12);tone(f,next,.9,.13,'triangle',null,bgmG,.6);tone(f*3.01,next,.12,.025,'sine',null,bgmG);}
      if(i%8===0){const f=s.root/2*Math.pow(2,s.bass[(i/8)|0]/12);tone(f,next,e*7,.2,'sine',null,bgmG);[1.5,2].forEach(m=>tone(f*2*m,next,e*7.5,.025,'sine',null,bgmG,.5));}
      if(s.drum&&i%4===0)tone(110,next,.18,s.drum>1?.35:.12,'sine',50,bgmG);
      if(s.drum&&i%4===2)hiss(next,.03,s.drum>1?.18:.07,2600,6,'bandpass',null,.3,.002,bgmG);
      if(s.drum>1&&i%2===1)hiss(next,.025,.09,8000,1,'highpass',null,0,.002,bgmG);
      next+=e;step++;
    }
  }
  function stop(){clearInterval(timer);timer=null;if(src){try{src.stop();}catch(e){}src=null;}}
  async function music(m,force){
    if(mode===m&&!force)return;mode=m;if(!ac)return;stop();
    let slot=m;if(slot==='riichi'&&!files.riichi&&files.game)slot='game';
    if(files[slot]){
      try{
        if(!buffers[slot])buffers[slot]=await ac.decodeAudioData(await files[slot].arrayBuffer());
        if(mode!==m)return;stop();
        src=ac.createBufferSource();src.buffer=buffers[slot];src.loop=true;src.connect(bgmG);src.start();return;
      }catch(e){delete files[slot];if(mode!==m)return;}
    }
    stop();step=0;next=ac.currentTime+.1;timer=setInterval(schedule,100);
  }
  async function setFile(slot,blob){
    delete buffers[slot];
    if(blob){if(init()){buffers[slot]=await ac.decodeAudioData(await blob.arrayBuffer());}files[slot]=blob;}else delete files[slot];
    if(mode)music(mode,true);
  }
  return {init,play,music,setVol,setFile,preload(slot,blob){files[slot]=blob;},has:s=>!!files[s]};
})();
