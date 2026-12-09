'use strict';
const $=s=>document.querySelector(s);
const stage=$('#stage');
function fit(){const w=$('#wrap'),k=Math.min(w.clientWidth/1280,w.clientHeight/720);stage.style.transform=`scale(${k}) translate(-640px,-360px)`;}
addEventListener('resize',fit);

/* ---- tile drawing ---- */
const KAN='一二三四五六七八九';
const C={r:'#c22f2a',g:'#14794f',b:'#1f4488',k:'#17151f'};
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r*.58}" fill="#f7f2e4"/><circle cx="${x}" cy="${y}" r="${r*.3}" fill="${c}"/>`;
const bar=(x,y,h,c)=>`<rect x="${x-3.5}" y="${y-h/2}" width="7" height="${h}" rx="3" fill="${c}"/><rect x="${x-5}" y="${y-1.5}" width="10" height="3" rx="1.5" fill="${c}"/>`;
const PIN=[[[30,42,19,'r']],[[30,22,12,'g'],[30,62,12,'b']],[[15,18,10,'b'],[30,42,10,'r'],[45,66,10,'g']],[[18,22,11,'b'],[42,22,11,'g'],[18,62,11,'g'],[42,62,11,'b']],
[[16,19,10,'b'],[44,19,10,'g'],[30,42,10,'r'],[16,65,10,'g'],[44,65,10,'b']],[[18,17,9,'g'],[42,17,9,'g'],[18,45,9,'r'],[42,45,9,'r'],[18,67,9,'r'],[42,67,9,'r']],
[[13,12,8,'g'],[30,20,8,'g'],[47,28,8,'g'],[19,50,8,'r'],[41,50,8,'r'],[19,70,8,'r'],[41,70,8,'r']],[[19,13,8.5,'b'],[41,13,8.5,'b'],[19,32,8.5,'b'],[41,32,8.5,'b'],[19,52,8.5,'b'],[41,52,8.5,'b'],[19,71,8.5,'b'],[41,71,8.5,'b']],
[[13,17,8,'b'],[30,17,8,'b'],[47,17,8,'b'],[13,42,8,'r'],[30,42,8,'r'],[47,42,8,'r'],[13,67,8,'g'],[30,67,8,'g'],[47,67,8,'g']]];
const SOU=[null,[[30,23,30,'g'],[30,61,30,'g']],[[30,23,30,'b'],[18,61,30,'g'],[42,61,30,'g']],[[18,23,30,'g'],[42,23,30,'b'],[18,61,30,'b'],[42,61,30,'g']],
[[14,23,30,'g'],[46,23,30,'b'],[30,42,30,'r'],[14,61,30,'b'],[46,61,30,'g']],[[14,23,30,'g'],[30,23,30,'g'],[46,23,30,'g'],[14,61,30,'b'],[30,61,30,'b'],[46,61,30,'b']],
[[30,15,20,'r'],[14,41,22,'g'],[30,41,22,'g'],[46,41,22,'g'],[14,67,22,'g'],[30,67,22,'g'],[46,67,22,'g']],
[[11,23,28,'g'],[23,23,22,'g'],[37,23,22,'g'],[49,23,28,'g'],[11,61,28,'b'],[23,61,22,'b'],[37,61,22,'b'],[49,61,28,'b']],
[[14,17,20,'r'],[30,17,20,'b'],[46,17,20,'g'],[14,42,20,'r'],[30,42,20,'b'],[46,42,20,'g'],[14,67,20,'r'],[30,67,20,'b'],[46,67,20,'g']]];
const txt=(x,y,s,c,ch)=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="800" text-anchor="middle" fill="${c}" style="font-family:var(--serif)">${ch}</text>`;
const FACE=Array.from({length:34},(_,t)=>{
  let s='';const n=t%9;
  if(t<9)s=txt(30,36,32,C.k,KAN[n])+txt(30,74,34,C.r,'萬');
  else if(t<18)s=PIN[n].map(d=>dot(d[0],d[1],d[2],C[d[3]])).join('');
  else if(t<27)s=n===0?`<path d="M30 74V30" stroke="${C.g}" stroke-width="8" stroke-linecap="round"/><path d="M30 52C10 52 8 34 8 26c16 0 23 11 22 26zM30 42c20 0 22-18 22-26-16 0-23 11-22 26z" fill="${C.g}"/><circle cx="30" cy="19" r="9" fill="${C.r}"/>`:SOU[n].map(d=>bar(d[0],d[1],d[2],C[d[3]])).join('');
  else if(t===31)s=`<rect x="11" y="15" width="38" height="54" rx="5" fill="none" stroke="${C.b}" stroke-width="4"/>`;
  else s=txt(30,57,44,t===32?C.g:t===33?C.r:C.k,NAMES_JA[t].slice(0,1));
  const guide=t<27?`<g class="num"><rect x="0" y="0" width="15" height="17" rx="4" fill="#ffe08a"/><text x="7.5" y="13" font-size="14" font-weight="700" text-anchor="middle" fill="#3a2600">${n+1}</text></g>`:'';
  return `<svg viewBox="0 0 60 84" aria-hidden="true">${s}${guide}</svg>`;
});
const tile=(t,cls='',attr='')=>`<span class="tile ${cls}" ${attr} role="img" aria-label="${NAMES[t]}" title="${NAMES[t]}">${FACE[t]}</span>`;
const back=(cls='')=>`<span class="tile back ${cls}"></span>`;
const T=s=>{const o=[];let n=[];for(const ch of s){if(/\d/.test(ch))n.push(+ch);else if(ch===' '){o.push(-1);}else{const b={m:0,p:9,s:18,z:27}[ch];n.forEach(v=>o.push(b+v-1));n=[];}}return o;};
const tl=s=>`<span class="tiles">${T(s).map(t=>t<0?'<span style="width:10px"></span>':tile(t)).join('')}</span>`;
function meldHtml(m,s){
  if(m.type==='ankan')return `<span class="meld">${back()}${tile(m.tiles[1])}${tile(m.tiles[2])}${back()}</span>`;
  const rel=(m.from-s+4)%4;const rest=m.tiles.slice(1).map(t=>tile(t));
  const taken=tile(m.tiles[0],'side');
  rest.splice(rel===3?0:rel===2?1:rest.length,0,taken);
  return `<span class="meld">${rest.join('')}</span>`;
}

/* ---- settings and storage ---- */
const DEF={bgm:.4,se:.8,speed:1,guide:true,twice:false,hint:true,nocall:false,felt:0,dim:.15,level:2,rounds:4};
let cfg=Object.assign({},DEF),texture=null;
try{Object.assign(cfg,JSON.parse(localStorage.getItem('mj-cfg')||'{}'));}catch(e){}
const save=()=>{try{localStorage.setItem('mj-cfg',JSON.stringify(cfg));}catch(e){}};
function idb(mode,fn){
  return new Promise((ok,ng)=>{
    try{
      const r=indexedDB.open('mj',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onerror=()=>ng(r.error);
      r.onsuccess=()=>{const tx=r.result.transaction('f',mode),q=fn(tx.objectStore('f'));tx.oncomplete=()=>ok(q&&q.result);tx.onerror=()=>ng(tx.error);};
    }catch(e){ng(e);}
  });
}
/* texture is a data URL (still image) or a blob URL (GIF, kept as is so it stays animated) */
function setTexture(url){if(texture&&texture.startsWith('blob:'))URL.revokeObjectURL(texture);texture=url;}
const put=(k,v)=>idb('readwrite',s=>v?s.put(v,k):s.delete(k)).then(()=>true,()=>false);
const get=k=>idb('readonly',s=>s.get(k)).catch(()=>null);
const FELTS=[[tr('緑','Green'),'radial-gradient(circle at 50% 45%,#1d8564,#0d4a39)'],[tr('藍','Blue'),'radial-gradient(circle at 50% 45%,#2c5593,#122650)'],[tr('紅','Red'),'radial-gradient(circle at 50% 45%,#8e2c3c,#46101d)'],[tr('墨','Black'),'radial-gradient(circle at 50% 45%,#3b3847,#17151f)']];
function applyCfg(){
  Sound.setVol({bgm:cfg.bgm,se:cfg.se});
  stage.classList.toggle('guide',cfg.guide);
  const img=cfg.felt==='img'&&texture;
  const bg=img?`linear-gradient(rgba(0,0,0,${cfg.dim}),rgba(0,0,0,${cfg.dim})),url("${texture}")`:FELTS[typeof cfg.felt==='number'?cfg.felt:0][1];
  document.querySelectorAll('.tex').forEach(e=>{e.style.backgroundImage=bg;});
}

/* ---- effects ---- */
const fxc=$('#fx'),fx=fxc.getContext('2d');let parts=[],raf=0;
function burst(x,y,n,power){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const cols=['#ffe08a','#ffb02e','#ff5a3c','#ffffff','#8fd8ff'];
  for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(.3+Math.random())*power;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,l:1,c:cols[i%5],r:2+Math.random()*4});}
  if(!raf)raf=requestAnimationFrame(tick);
}
function tick(){
  fx.clearRect(0,0,1280,720);
  parts=parts.filter(p=>p.l>0);
  for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.vx*=.96;p.vy=p.vy*.96+.22;p.l-=.018;fx.globalAlpha=Math.max(0,p.l);fx.strokeStyle=p.c;fx.lineWidth=p.r;fx.lineCap='round';fx.beginPath();fx.moveTo(p.x,p.y);fx.lineTo(p.x-p.vx*2,p.y-p.vy*2);fx.stroke();}
  raf=parts.length?requestAnimationFrame(tick):0;
}
const SEATPOS=[[640,530],[840,360],[640,190],[440,360]];
function temp(cls,html,ms,style){const e=document.createElement('div');e.className=cls;e.innerHTML=html;if(style)Object.assign(e.style,style);stage.appendChild(e);setTimeout(()=>e.remove(),ms);}
function shout(s,word,big){
  const [x,y]=SEATPOS[s];temp('call',word,1000,{left:x+'px',top:y+'px'});burst(x,y,big?150:55,big?17:10);
  if(big){temp('flash','',420);const t=$('#field');t.classList.remove('shake');void t.offsetWidth;t.classList.add('shake');}
}

/* ---- state ---- */
const WHO=[tr('あなた','You'),tr('右の人','Right'),tr('向かい','Across'),tr('左の人','Left')];
const CALLW={'リーチ':tr('リーチ','Riichi'),'ポン':tr('ポン','Pon'),'チー':tr('チー','Chi'),'カン':tr('カン','Kan'),'ツモ':tr('ツモ','Tsumo'),'ロン':tr('ロン','Ron')};
const callw=k=>CALLW[k]||k;
const WHO0=WHO.slice();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function setWho(names){for(let i=0;i<4;i++)WHO[i]=i===0?tr('あなた','You'):esc(names[i]||'CPU');}
function resetWho(){WHO.splice(0,4,...WHO0);}
let mp=null;/* multiplayer room (see net.js) */
const hintOn=()=>cfg.hint&&!(mp&&!mp.hints);
const LEVELS=[null,[tr('やさしい','Easy'),tr('思いつきで打つことも多い相手','Often plays on a whim')],[tr('ふつう','Normal'),tr('手を素直に進め、リーチには少し警戒する','Plays plainly; wary of riichi')],[tr('つよい','Hard'),tr('残り枚数や安全な牌まで考えて打つ','Counts tiles left and plays safe discards')]];
let G=null,pending=null,paused=false,logs=[],level=2,tut=null,riichiMode=false,selected=-1,lastS=-1;
const gameAlive=g=>g===G&&!g.dead;
function sleep(g,ms){
  return new Promise((ok,ng)=>{let left=ms;const step=()=>{if(!gameAlive(g))return ng(new Abort());if(!paused&&(mp||!$('.over')))left-=50;if(left<=0)return ok();setTimeout(step,50);};step();});
}
const pace=ms=>ms*[1.7,1,.45][cfg.speed];
function ask(kind,g,s,o){return new Promise((ok,ng)=>{riichiMode=false;selected=-1;pending={kind,o,g,ok:a=>{pending=null;riichiMode=false;render();ok(a);},ng};render();});}
function log(m){logs.unshift(m);logs=logs.slice(0,16);}

const io={
  async turn(g,s,o){
    if(s===0)return ask('turn',g,s,o);
    if(isRemote(s))return netAsk('turn',s,o,g);
    await sleep(g,pace(520));
    if(tut)return {type:'discard',tile:g.p[s].drawn??o.discards[0]};
    return AI.turn(g,s,o,level);
  },
  async call(g,s,o){
    if(s===0){
      if(!o.ron&&(!(o.pon||o.kan||o.chi.length)||(cfg.nocall&&!tut)))return {type:'pass'};
      if(tut){const st=tut.steps[0];if(!st||st.type!==(o.ron?'ron':'pon'))return {type:'pass'};}
      Sound.play('ok');return ask('call',g,s,o);
    }
    if(tut)return {type:'pass'};
    if(isRemote(s)){if(!(o.ron||o.pon||o.kan||o.chi.length))return {type:'pass'};return netAsk('call',s,o,g);}
    return AI.call(g,s,o,level);
  },
  event:(n,d,g)=>netEvent(n,d,g)
};
async function uiEvent(n,d,g){
    if(n==='deal'){hideWait();logs=[];log(tr(`<b>${g.roundName()}</b> 開始`,`<b>${g.roundName()}</b> begins`));lastS=-1;Sound.music('game');Sound.play('deal');render();await sleep(g,700);}
    else if(n==='draw'){render();if(d.s===0){Sound.play('draw');if(g.p[0].riichi)await sleep(g,pace(450));}}
    else if(n==='discard'){lastS=d.s;log(tr(`${WHO[d.s]}：${NAMES[d.t]} を捨てた`,`${WHO[d.s]}: discarded ${NAMES[d.t]}`));Sound.play('discard');render();await sleep(g,pace(330));}
    else if(n==='call'){
      const r=/^(リーチ|riichi)$/i.test(d.kind);log(`<b style="color:var(--gold)">${WHO[d.s]}${tr('：',': ')}${callw(d.kind)}${tr('！','!')}</b>`);Sound.play(r?'riichi':'pon');shout(d.s,callw(d.kind),r);
      if(r)Sound.music('riichi');render();await sleep(g,r?1100:800);
    }
    else if(n==='stick'){Sound.play('coin');render();}
    else if(n==='dora'){render();}
    else if(n==='result'){await showResult(g,d.res,d.over);}
}
function showWait(){hideWait();const e=document.createElement('div');e.className='waitmsg';e.textContent=tr('ほかのプレイヤーを待っています…','Waiting for other players…');stage.appendChild(e);}
function hideWait(){document.querySelectorAll('.waitmsg').forEach(e=>e.remove());}

/* ---- rendering ---- */
function waitText(g,waits){
  const vis=visibleCounts(g,0);
  return waits.map(t=>`${tile(t)}<small>${tr('残り'+Math.max(0,4-vis[t]),Math.max(0,4-vis[t])+' left')}</small>`).join(' ');
}
function render(){
  const g=G;if(!g||!g.p)return;
  const me=g.p[0],pd=pending;
  /* seats */
  let html='';
  for(let s=0;s<4;s++){
    const p=g.p[s],rows=[[],[],[]];
    let ri=false;
    p.river.forEach((r,i)=>{
      if(r.riichi)ri=true;
      if(r.called)return;
      const side=ri;ri=false;
      const last=g.lastDiscard&&g.lastDiscard.s===s&&i===p.river.length-1&&lastS===s;
      rows[Math.min(2,Math.floor(i/6))].push(tile(r.t,`${side?'side':''} ${r.tsumogiri?'tg':''} ${last?'last':''}`));
    });
    let inner=`<div class="river">${rows.map(r=>`<div class="row">${r.join('')}</div>`).join('')}</div>`;
    if(s)inner+=`<div class="opp"><span class="meld">${p.hand.map((_,i)=>back(p.drawn!=null&&i===p.hand.length-1?'drawn':'')).join('')}</span>${p.melds.map(m=>meldHtml(m,s)).join('')}</div>`;
    html+=`<div class="seat" style="transform:rotate(${-90*s}deg)">${inner}</div>`;
  }
  html+=`<div id="center">${[0,1,2,3].map(s=>`<div class="pl p${s} ${g.turnSeat===s?'turn':''} ${g.p[s].riichi?'rch':''}"><b>${tr(NAMES[g.seatWind(s)],NAMES[g.seatWind(s)][0])}</b> ${s===0?tr('あなた','You'):WHO[s].replace('の人','')}<br>${g.scores[s]}</div>`).join('')}<div class="mid">${g.roundName()}<small>${tr(`残り ${g.wall.length} 枚`,`${g.wall.length} left`)}</small><small>${tr(`${g.honba}本場・供託${g.sticks}`,`Honba ${g.honba} · Sticks ${g.sticks}`)}</small></div></div>`;
  /* my hand */
  const hand=me.hand.slice();let drawn=null;
  if(me.drawn!=null&&hand.length%3===2){hand.splice(hand.lastIndexOf(me.drawn),1);drawn=me.drawn;}
  let legal=null,rec=null,must=null,advice='';
  const step=tut&&tut.steps[0];
  if(pd&&pd.kind==='turn'){
    legal=riichiMode?pd.o.riichi:pd.o.discards;
    if(tut&&step){if(step.type==='discard'||(step.type==='riichi'&&riichiMode)){legal=[step.tile];must=step.tile;}else legal=[];}
    else if(hintOn()&&!me.riichi){
      const b=bestDiscard(g,0,pd.o,3);rec=b.best.t;
      if(pd.o.tsumo)advice=tr('<b>ツモ</b>できます！ ボタンを押してあがりましょう。','You can <b>Tsumo</b>! Press the button to win.');
      else if(b.fold)advice=tr(`相手がリーチ中です。あがりより守りを優先して、安全度の高い ${tile(rec)} がおすすめ。`,`An opponent is in riichi. Play defensively: ${tile(rec)} is the safest discard.`);
      else if(b.best.sh===0)advice=tr(`おすすめは ${tile(rec)}。捨てるとテンパイ（あと1枚）です。<br>待ち：${waitText(g,b.best.acc)}${pd.o.riichi.includes(rec)?'<br><b>リーチ</b>がおすすめ。':'<br>鳴いた手は、役がないとあがれないので注意。'}`,`Suggested: ${tile(rec)}. Discarding it makes you Tenpai (1 tile away).<br>Waits: ${waitText(g,b.best.acc)}${pd.o.riichi.includes(rec)?'<br><b>Riichi</b> is recommended.':'<br>Note: an open hand needs a yaku to win.'}`);
      else advice=tr(`おすすめは ${tile(rec)}。テンパイまで、あと${b.best.sh}回の有効な入れ替え。手が進む牌は残り約${b.best.uke}枚。`,`Suggested: ${tile(rec)}. ${b.best.sh} more useful swap(s) to Tenpai. About ${b.best.uke} tiles left would improve your hand.`);
    }
  }
  const threat=hintOn()&&!tut&&g.p.some((p,q)=>q&&p.riichi);
  const tcls=(t,isDrawn)=>{
    let c=isDrawn?'drawn ':'';
    if(legal){c+=legal.includes(t)?'can ':'no ';}
    if(must===t)c+='must ';else if(rec===t&&!tut)c+='hint ';
    if(threat&&g.p.every((p,q)=>!q||!p.riichi||p.discarded.has(t)))c+='safe ';
    return c;
  };
  let idx=0,usedHint=false;
  const mk=(t,isDrawn)=>{let c=tcls(t,isDrawn);if(c.includes('hint ')||c.includes('must ')){if(usedHint&&!isDrawn)c=c.replace(/hint |must /,'');usedHint=true;}const i=idx++;return tile(t,c+(selected===i?'sel':''),`data-i="${i}" data-t="${t}" ${legal&&legal.includes(t)?'tabindex="0"':''}`);};
  html+=`<div id="hand"><span class="conc">${hand.map(t=>mk(t,false)).join('')}${drawn!=null?mk(drawn,true):''}</span>${me.melds.map(m=>meldHtml(m,0)).join('')}</div>`;
  /* buttons */
  let btns=[];
  if(pd){
    const o=pd.o,m=t=>tut&&step&&step.type===t?'must':'';
    if(pd.kind==='turn'){
      if(o.tsumo&&(!tut||m('tsumo')))btns.push([tr('ツモ','Tsumo'),'red '+m('tsumo'),{type:'tsumo'}]);
      if(o.riichi.length&&(!tut||m('riichi')))btns.push([riichiMode?tr('やめる','Cancel'):tr('リーチ','Riichi'),'gold '+(riichiMode?'':m('riichi')),'riichi']);
      if(!tut){
        o.ankan.forEach(t=>btns.push([tr(`カン ${tile(t)}`,`Kan ${tile(t)}`),'blue',{type:'ankan',tile:t}]));
        o.kakan.forEach(t=>btns.push([tr(`カン ${tile(t)}`,`Kan ${tile(t)}`),'blue',{type:'kakan',tile:t}]));
        if(me.riichi&&(o.tsumo||o.ankan.length))btns.push([tr('捨てる','Discard'),'',{type:'discard',tile:o.drawn}]);
      }
    }else{
      if(o.ron)btns.push([tr('ロン','Ron'),'red '+m('ron'),{type:'ron'}]);
      if(o.pon)btns.push([tr(`ポン ${tile(o.tile)}`,`Pon ${tile(o.tile)}`),'blue '+m('pon'),{type:'pon'}]);
      if(o.kan&&!tut)btns.push([tr('カン','Kan'),'blue',{type:'kan'}]);
      if(!tut)o.chi.forEach((need,i)=>btns.push([tr(`チー ${need.map(t=>tile(t)).join('')}`,`Chi ${need.map(t=>tile(t)).join('')}`),'green',{type:'chi',index:i}]));
      if(!tut)btns.push([tr('スキップ','Pass'),'',{type:'pass'}]);
      if(hintOn()&&!tut){
        const a=AI.call(g,0,o,3);
        advice=tr(`${WHO[o.from]}の ${tile(o.tile)} を使えます。<br>おすすめ：<b>${a.type==='ron'?'ロン（あがり）':a.type==='pass'?'スキップ':a.type==='pon'?'ポン':'チー'}</b>${!o.ron&&a.type==='pass'?'<br><small>鳴くとリーチができなくなり、役がなくなることもあります。</small>':''}`,`You can use ${WHO[o.from]}'s ${tile(o.tile)}.<br>Suggested: <b>${a.type==='ron'?'Ron (win)':a.type==='pass'?'Pass':a.type==='pon'?'Pon':'Chi'}</b>${!o.ron&&a.type==='pass'?'<br><small>Calling rules out riichi and can leave you without a yaku.</small>':''}`);
      }
    }
  }
  html+=`<div id="actions">${btns.map((b,i)=>`<button class="btn ${b[1]}" data-a="${i}">${b[0]}</button>`).join('')}</div>`;
  $('#field').innerHTML=html;
  $('#field').querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>{
    const a=btns[+e.dataset.a][2];Sound.play('click');
    if(a==='riichi'){riichiMode=!riichiMode;render();return;}
    if(tut)tut.advance();
    pending.ok(a);
  });
  $('#hand').querySelectorAll('.tile.can').forEach(e=>{
    const act=ev=>{
      if(!pending)return;
      const i=+e.dataset.i,t=+e.dataset.t;
      if((cfg.twice||ev.pointerType==='touch')&&selected!==i){selected=i;$('#hand').querySelectorAll('.tile').forEach(x=>x.classList.toggle('sel',x===e));return;}
      const a={type:riichiMode?'riichi':'discard',tile:t};
      if(tut)tut.advance();
      pending.ok(a);
    };
    e.onclick=act;e.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();act(ev);}};
  });
  /* info */
  $('#info').innerHTML=`<h3>${tut?tr('チュートリアル','Tutorial'):mp?tr('ルーム ','Room ')+mp.code:tr('CPU：','CPU: ')+LEVELS[level][0]}</h3><div>${tr('ドラ表示牌','Dora indicator')} <span class="tiles">${g.dora.map(t=>tile(t)).join('')}</span></div><div>${tr('ドラ（持つと得点アップ）','Dora (bonus tiles)')} <span class="tiles">${g.dora.map(t=>tile(doraFrom(t))).join('')}</span></div>`;
  /* coach */
  const co=$('#coach');
  if(tut){co.className='panel talk';co.innerHTML=`<h3>${tr('コーチ','Coach')}</h3>${step&&pd?step.say:tut.idle}`;}
  else{
    co.className='panel';
    const h13=me.hand.length%3===1;let st='';
    if(h13){
      const sh=shanten(me.hand,me.melds.length);
      if(sh===0){const w=waitsOf(me.hand,me.melds);st=`<p><b style="color:var(--jade)">${tr('テンパイ！','Tenpai!')}</b> ${tr('待ち：','Waits: ')}${waitText(g,w)}</p>${g.furiten(0)?`<p style="color:#ff9b8a">${tr('<b>フリテン</b>：今はロンできません（ツモならOK）。','<b>Furiten</b>: you cannot Ron right now (Tsumo is fine).')}</p>`:''}`;}
      else st=tr(`<p>テンパイまで あと<b>${sh}</b>歩</p>`,`<p><b>${sh}</b> step(s) from Tenpai</p>`);
    }
    co.innerHTML=`<h3>${tr('あなたの手','Your Hand')}</h3><p>${tr('自分の風：','Your wind: ')}<b>${NAMES[g.seatWind(0)]}</b>${g.dealer===0?tr('（親：点数1.5倍）',' (Dealer: 1.5x points)'):''}</p>${st}${me.riichi?tr('<p>リーチ中。あがり牌が来るまで自動で捨てます。</p>','<p>In riichi. Tiles are discarded automatically until you win.</p>'):''}${hintOn()&&advice?`<hr style="border-color:var(--line)"><h3>${tr('ヒント','Hint')}</h3><p>${advice}</p>`:''}${riichiMode?tr('<p><b>光っている牌</b>から、捨てる牌を選んでリーチ。</p>','<p>Pick a <b>glowing tile</b> to discard and declare riichi.</p>'):''}`;
  }
  $('#log').innerHTML='<h3>'+tr('できごと','Log')+'</h3>'+logs.map(l=>`<div>${l}</div>`).join('');
}

/* ---- dialogs ---- */
function overlay(html,cls=''){
  const d=document.createElement('div');d.className='over '+cls;d.innerHTML=`<div class="card" role="dialog" aria-modal="true">${html}</div>`;stage.appendChild(d);return d;
}
function choose(html,buttons){
  return new Promise(ok=>{
    const d=overlay(html+`<div class="row-btns">${buttons.map((b,i)=>`<button class="btn ${b[1]||''}" data-c="${i}">${b[0]}</button>`).join('')}</div>`,'flow');
    d.querySelectorAll('[data-c]').forEach(e=>e.onclick=()=>{Sound.play('click');d.remove();ok(+e.dataset.c);});
  });
}
const YDESC={'立直':tr('テンパイで「リーチ」と宣言','Declare "Riichi" when Tenpai'),'ダブル立直':tr('最初の番でリーチ','Riichi on your very first turn'),'一発':tr('リーチ後1巡以内にあがる','Win within one turn after riichi'),'門前清自摸和':tr('鳴かずに自分で引いてあがる','Win by self-draw with a closed hand'),'平和':tr('順子4つ＋役牌でない頭＋両面待ち','4 sequences, a non-value pair, two-sided wait'),'断幺九':tr('2〜8の数牌だけ','Only tiles 2 to 8'),'一盃口':tr('同じ順子が2組','Two identical sequences'),'二盃口':tr('一盃口が2つ','Two sets of iipeikou'),'七対子':tr('ペアを7組','Seven pairs'),'三色同順':tr('3種類で同じ数の順子','Same sequence in all 3 suits'),'三色同刻':tr('3種類で同じ数の刻子','Same triplet in all 3 suits'),'一気通貫':tr('同じ種類で123・456・789','123, 456 and 789 in one suit'),'混全帯幺九':tr('全部の組に1・9か字牌','Every set has a 1, 9 or honor'),'純全帯幺九':tr('全部の組に1か9','Every set has a 1 or 9'),'対々和':tr('刻子が4つ','Four triplets'),'三暗刻':tr('自力で集めた刻子が3つ','Three self-made (concealed) triplets'),'三槓子':tr('カンが3つ','Three kans'),'小三元':tr('白發中のうち刻子2つと頭1つ','2 dragon triplets + a dragon pair'),'混老頭':tr('1・9と字牌だけ','Only 1s, 9s and honors'),'混一色':tr('1種類の数牌と字牌だけ','One suit plus honors only'),'清一色':tr('1種類の数牌だけ','One suit only'),'ドラ':tr('ボーナス牌','Bonus tiles'),'裏ドラ':tr('リーチした人だけのボーナス牌','Bonus tiles for riichi winners only'),'海底摸月':tr('最後の牌でツモ','Tsumo on the last tile of the wall'),'河底撈魚':tr('最後の捨て牌でロン','Ron on the last discard'),'嶺上開花':tr('カンで引いた牌でツモ','Tsumo on the tile drawn after a kan'),'槍槓':tr('他人のカンの牌でロン','Ron on a tile another player adds to a kan')};
const YALIAS={'riichi':'立直','ready hand':'立直','double riichi':'ダブル立直','ippatsu':'一発','one shot':'一発','menzen tsumo':'門前清自摸和','menzen tsumo (self-draw)':'門前清自摸和','tsumo':'門前清自摸和','self-draw':'門前清自摸和','closed self-draw':'門前清自摸和','pinfu':'平和','all sequences':'平和','tanyao':'断幺九','all simples':'断幺九','iipeikou':'一盃口','iipeiko':'一盃口','pure double sequence':'一盃口','ryanpeikou':'二盃口','ryanpeiko':'二盃口','twice pure double sequence':'二盃口','chiitoitsu':'七対子','chiitoi':'七対子','seven pairs':'七対子','sanshoku doujun':'三色同順','sanshoku':'三色同順','mixed triple sequence':'三色同順','sanshoku doukou':'三色同刻','triple triplets':'三色同刻','ittsu':'一気通貫','ittsuu':'一気通貫','ikkitsuukan':'一気通貫','pure straight':'一気通貫','chanta':'混全帯幺九','half outside hand':'混全帯幺九','mixed outside hand':'混全帯幺九','junchan':'純全帯幺九','fully outside hand':'純全帯幺九','pure outside hand':'純全帯幺九','toitoi':'対々和','all triplets':'対々和','sanankou':'三暗刻','three concealed triplets':'三暗刻','sankantsu':'三槓子','three kans':'三槓子','shousangen':'小三元','little three dragons':'小三元','honroutou':'混老頭','all terminals and honors':'混老頭','honitsu':'混一色','half flush':'混一色','chinitsu':'清一色','full flush':'清一色','dora':'ドラ','ura-dora':'裏ドラ','ura dora':'裏ドラ','uradora':'裏ドラ','haitei':'海底摸月','haitei raoyue':'海底摸月','under the sea':'海底摸月','houtei':'河底撈魚','houtei raoyui':'河底撈魚','under the river':'河底撈魚','rinshan kaihou':'嶺上開花','rinshan':'嶺上開花','after a kan':'嶺上開花','chankan':'槍槓','robbing a kan':'槍槓'};
const ORD=['','1st','2nd','3rd','4th'];
const ydesc=n=>{n=String(n);const base=n.split(/\s*[（(]/)[0].toLowerCase(),gl=(n.match(/[（(]([^）)]*)[）)]/)||[])[1];
  const yk=yakuKey(n),k=YDESC[yk]!==undefined?yk:(YALIAS[base]||(gl&&YALIAS[gl.toLowerCase()]));if(k)return YDESC[k];
  return yk.startsWith('役牌')||yk.startsWith('自風')||yk.startsWith('場風')||/^(yakuhai|seat wind|round wind|prevailing wind|own wind|value tile)/i.test(n)?tr('この字牌を3枚そろえる','A triplet of this honor tile'):tr('めったに出ない最高クラスの役','A rare, top-class hand');};
async function showResult(g,res,over){
  Sound.music('game');render();
  let html;
  if(res.type==='win'){
    const mine=res.s===0,big=res.r.limit;
    Sound.play('win');shout(res.s,res.from==null?tr('ツモ','Tsumo'):tr('ロン','Ron'),true);await sleep(g,1250);
    if(!mine&&res.from===0)Sound.play('lose');
    const r=res.r;
    html=`<h2>${tr(`${WHO[res.s]}の${res.from==null?'ツモ':'ロン'}あがり！`,`${WHO[res.s]} won by ${res.from==null?'Tsumo':'Ron'}!`)} ${big?`<span style="color:var(--gold)">${big}</span>`:''}</h2><p>${res.from==null?tr('自分で引いた牌であがりました。','Won on a self-drawn tile.'):tr(`${WHO[res.from]}が捨てた牌であがりました。`,`Won on a tile discarded by ${WHO[res.from]}.`)}</p><p><span class="tiles">${res.hand.map(t=>tile(t)).join('')}<span style="width:12px"></span>${tile(res.tile)}<span style="width:12px"></span>${res.melds.map(m=>meldHtml(m,res.s)).join(' ')}</span></p><p>${tr('ドラ表示牌','Dora indicator')} ${res.dora.map(t=>tile(t)).join('')}${res.ura.length?` ${tr('裏','Ura')} ${res.ura.map(t=>tile(t)).join('')}`:''}</p><table>${r.yaku.map((y,i)=>`<tr class="yk" style="animation-delay:${i*.13}s"><td><b>${y[0]}</b></td><td>${ydesc(y[0])}</td><td>${r.yakuman?tr('役満','Yakuman'):tr(y[1]+'翻',y[1]+' han')}</td></tr>`).join('')}</table><h2 style="margin-top:12px;color:var(--gold)">${r.yakuman?'':tr(`${r.han}翻 ${r.fu}符　`,`${r.han} han ${r.fu} fu  `)}${tr(`${res.pay.total}点`,`${res.pay.total} pts`)}</h2>`;
  }else{
    Sound.play('draw_end');
    html=`<h2>${tr('流局（引き分け）','Exhaustive Draw')}</h2><p>${tr('山の牌がなくなりました。テンパイの人は、そうでない人から点をもらえます。','The wall is empty. Players in Tenpai collect points from those who are not.')}</p>${[0,1,2,3].map(s=>`<p>${WHO[s]}${tr('：',': ')}<b>${res.ten[s]?tr('テンパイ','Tenpai'):tr('ノーテン','Noten')}</b>${res.ten[s]?` <span class="tiles">${(res.hands?res.hands[s]:g.p[s].hand).map(t=>tile(t)).join('')}</span>`:''}</p>`).join('')}`;
  }
  html+=`<table>${[0,1,2,3].map(s=>`<tr><td>${WHO[s]}</td><td style="font-variant-numeric:tabular-nums">${tr(`${g.scores[s]}点`,`${g.scores[s]} pts`)}</td><td style="color:${res.delta[s]<0?'#ff9b8a':'var(--jade)'}">${res.delta[s]>0?'+':''}${res.delta[s]||'±0'}</td></tr>`).join('')}</table>`;
  if(tut){await choose(html,[[tr('次へ','Next'),'gold']]);if(!gameAlive(g))throw new Abort();return;}
  await choose(html,[[over?tr('最終結果を見る','See final results'):tr('次の局へ','Next round'),'gold']]);
  if(mp&&!over&&gameAlive(g))showWait();
  if(!gameAlive(g))throw new Abort();
  if(over){
    const rank=[0,1,2,3].sort((a,b)=>g.scores[b]-g.scores[a]||a-b),my=rank.indexOf(0)+1;
    Sound.play(my===1?'win':'ok');if(my===1)burst(640,300,200,18);
    const c=await choose(`<h2>${tr(`対局終了　あなたは ${my}位`,`Game Over — you placed ${ORD[my]}`)}</h2><table>${rank.map((s,i)=>`<tr><td><b>${tr(`${i+1}位`,ORD[i+1])}</b></td><td>${WHO[s]}</td><td>${tr(`${g.scores[s]}点`,`${g.scores[s]} pts`)}</td></tr>`).join('')}</table>`,mp?[[tr('ロビーへもどる','Back to lobby'),'gold']]:[[tr('タイトルへ','Title')],[tr('もう一度遊ぶ','Play again'),'gold']]);
    if(!gameAlive(g))throw new Abort();
    if(!mp)setTimeout(()=>c?startGame():toTitle(),0);
  }
}

/* ---- screens ---- */
function closeAll(){document.querySelectorAll('.over,.call,.flash').forEach(e=>e.remove());$('#drawer').hidden=true;paused=false;}
function quit(){if(G){G.dead=true;}if(pending){const p=pending;pending=null;p.ng(new Abort());}G=null;tut=null;closeAll();}
function toTitle(){netLeave();quit();$('#game').hidden=true;$('#sheetBtn').hidden=true;$('#title').hidden=false;mainMenu();Sound.music('title');}
function showGame(){$('#sheetBtn').hidden=false;$('#title').hidden=true;$('#game').hidden=false;$('#field').innerHTML='';$('#info').innerHTML='';$('#coach').innerHTML='';$('#log').innerHTML='';$('#side').hidden=!!tut;applyCfg();syncSide();}
const swallow=e=>{if(!(e instanceof Abort)){console.error(e);choose(`<h2>${tr('エラーが起きました','Something went wrong')}</h2><p>${tr('タイトルに戻って、もう一度始めてください。','Please return to the title screen and start again.')}</p><p><small>${String(e.message||e)}</small></p>`,[[tr('タイトルへ','Title'),'gold']]).then(toTitle);}};
function startGame(){
  quit();level=cfg.level;showGame();
  G=new Game(io,{rounds:cfg.rounds});G.play().catch(swallow);
}
function syncSide(){
  $('#side').innerHTML=`<h3>${tr('この対局','This Game')}</h3>${mp&&!mp.hints?`<div style="color:var(--mute);font-size:12px">${tr('この部屋はヒントなしです','Hints are off in this room')}</div>`:`<label class="chk"><input type="checkbox" id="cHint" ${cfg.hint?'checked':''}>${tr('ヒントを表示（コーチ）','Show hints (coach)')}</label>`}<label class="chk"><input type="checkbox" id="cNo" ${cfg.nocall?'checked':''}>${tr('鳴かない（ポン・チーを聞かない）','No calls (skip Pon/Chi prompts)')}</label><div style="color:var(--mute);font-size:12px;margin-top:6px">${tr('牌をクリックして捨てます。<br>キーボード：←→で選び、Enter。<br>Esc：メニュー','Click a tile to discard.<br>Keyboard: arrows to select, Enter.<br>Esc: menu')}</div>`;
  if($('#cHint'))$('#cHint').onchange=e=>{cfg.hint=e.target.checked;save();render();};
  $('#cNo').onchange=e=>{cfg.nocall=e.target.checked;save();if(cfg.nocall&&pending&&pending.kind==='call'&&!pending.o.ron)pending.ok({type:'pass'});};
}
function mainMenu(){
  $('#menuList').innerHTML=`<button class="item" data-m="tut">${tr('チュートリアル','Tutorial')}<small>${tr('まずはここから・約10分','Start here · about 10 min')}</small></button><button class="item" data-m="play">${tr('遊ぶ','Play')}<small>${tr('CPUと対局','Play against the CPU')}</small></button><button class="item" data-m="set">${tr('設定','Settings')}<small>${tr('音・雀卓・表示','Sound · table · display')}</small></button><button class="item" data-m="calc">${tr('点数計算機','Score Calculator')}<small>${tr('おまけ・翻と符から点数を出す','Bonus · han & fu to points')}</small></button>`;
  bindMenu();
}
function playMenu(){
  $('#menuList').innerHTML=`<div style="color:var(--gold);font-size:13px;padding:0 14px">${tr('相手の強さを選んでください','Choose the CPU level')}</div>${[1,2,3].map(l=>`<button class="item" data-l="${l}">${LEVELS[l][0]}<small>${LEVELS[l][1]}</small></button>`).join('')}<div style="display:flex;gap:8px;padding:8px 14px">${[[1,tr('1局だけ','Single round')],[4,tr('東風戦（4局〜）','East-only')],[8,tr('半荘戦（8局〜）','East-South')]].map(r=>`<button class="btn ${cfg.rounds===r[0]?'on':''}" data-r="${r[0]}" style="font-size:12px;padding:6px 10px">${r[1]}</button>`).join('')}</div><div style="color:var(--gold);font-size:13px;padding:8px 14px 0">${tr('友だちと遊ぶ（2〜4人・CPUで穴埋め）','Play with friends (2-4 players, CPU fills empty seats)')}</div><button class="item mid" data-m="host">${tr('部屋をつくる','Create a room')}</button><button class="item mid" data-m="join">${tr('部屋に入る','Join a room')}<small>${tr('部屋コードを入力','Enter a room code')}</small></button><button class="item minor" data-m="back">${tr('← もどる','← Back')}</button>`;
  bindMenu();
}
function bindMenu(){
  $('#menuList').querySelectorAll('button').forEach(b=>b.onclick=()=>{
    Sound.init();Sound.play('click');
    const d=b.dataset;
    if(d.m==='tut')startTutorial();else if(d.m==='play')playMenu();else if(d.m==='set')openSettings();else if(d.m==='calc')openCalc();else if(d.m==='back')mainMenu();
    else if(d.m==='host')hostRoom();else if(d.m==='join')joinRoom();
    else if(d.r){cfg.rounds=+d.r;save();playMenu();}
    else if(d.l){cfg.level=+d.l;save();Sound.play('pon');startGame();}
  });
}
function openMenu(){
  if($('#game').hidden)return;
  const dr=$('#drawer');dr.hidden=false;paused=!mp;
  dr.innerHTML=`<div class="bar"><h2>${mp?tr('メニュー','Menu'):tr('一時停止','Paused')}</h2><div id="menuList2" class="abs" style="left:56px;bottom:100px;width:380px;display:flex;flex-direction:column;gap:6px"><button class="item" data-x="resume">${tr('対局にもどる','Resume')}</button><button class="item" data-x="set">${tr('設定','Settings')}</button><button class="item" data-x="calc">${tr('点数計算機','Score Calculator')}<small>${tr('おまけ','Bonus')}</small></button><button class="item" data-x="sheet">${tr('早見表','Yaku Cheat Sheet')}</button>${mp?'':`<button class="item" data-x="again">${tut?tr('チュートリアルを最初から','Restart tutorial'):tr('最初からやり直す','Start over')}</button>`}<button class="item" data-x="quit">${mp?(mp.role==='host'?tr('部屋をとじる','Close room'):tr('対局をぬける','Leave game')):tr('ゲームをやめる','Quit game')}<small>${tr('タイトルへ','To title')}</small></button></div></div>`;
  dr.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{
    Sound.play('click');const x=b.dataset.x;
    if(x==='resume')closeMenu();else if(x==='set')openSettings();else if(x==='calc')openCalc();else if(x==='sheet')openSheet();else if(x==='again'){tut?startTutorial():startGame();}else toTitle();
  });
  dr.querySelector('button').focus();
}
function closeMenu(){$('#drawer').hidden=true;paused=false;}
function openCalc(){
  document.querySelectorAll('.over.sub').forEach(e=>e.remove());
  const HAN=[...Array(12)].map((_,i)=>[String(i+1),tr((i+1)+'翻',(i+1)+' han')]).concat([['13',tr('13翻以上（数え役満）','13+ han (Kazoe Yakuman)')],['y1',tr('役満','Yakuman')],['y2',tr('ダブル役満','Double Yakuman')],['y3',tr('トリプル役満','Triple Yakuman')]]);
  const FU=[20,25,30,40,50,60,70,80,90,100,110];
  const st=Object.assign({dealer:false,tsumo:false,han:'3',fu:30,honba:0},cfg.calc||{});
  const d=overlay(`<h2>${tr('点数計算機','Score Calculator')}<small style="font-size:13px;color:var(--gold);margin-left:10px">${tr('おまけ','Bonus')}</small></h2>
  <div class="set"><span>${tr('あなたは','You are')}</span><span><button class="btn" data-k="dealer" data-v="0">${tr('子','Non-dealer')}</button> <button class="btn" data-k="dealer" data-v="1">${tr('親（東家）','Dealer (East)')}</button></span>
  <span>${tr('和了り方','Win by')}</span><span><button class="btn" data-k="tsumo" data-v="0">${tr('ロン','Ron')}</button> <button class="btn" data-k="tsumo" data-v="1">${tr('ツモ','Tsumo')}</button></span>
  <label for="c-han">${tr('翻（役とドラの合計）','Han (yaku + dora)')}</label><select id="c-han" class="btn" style="width:230px;background:#140d2e">${HAN.map(h=>`<option value="${h[0]}">${h[1]}</option>`).join('')}</select>
  <label for="c-fu">${tr('符','Fu')}</label><select id="c-fu" class="btn" style="width:160px;background:#140d2e">${FU.map(f=>`<option value="${f}">${tr(`${f}符`,`${f} fu`)}</option>`).join('')}</select>
  <label for="c-honba">${tr('本場','Honba')}</label><select id="c-honba" class="btn" style="width:160px;background:#140d2e">${[...Array(10)].map((_,i)=>`<option value="${i}">${tr(`${i}本場`,`${i} honba`)}</option>`).join('')}</select></div>
  <div id="c-out" style="margin-top:14px;padding:12px 14px;border:1px solid var(--gold);border-radius:8px;line-height:1.8"></div>
  <h4>${tr('しくみ','How it works')}</h4><p style="font-size:13px;line-height:1.7;margin:4px 0">${tr('① 基本点 ＝ 符 × 2<sup>(翻＋2)</sup>　② 子は基本点×4、親は×6をロンで受け取る（100点単位に切り上げ）　③ ツモは全員で分けて払う（親はオール、子は親が2倍・子が1倍）　④ 基本点が2000以上、または5翻以上は<b>満貫</b>（基本点2000）。6〜7翻＝跳満(3000)、8〜10翻＝倍満(4000)、11〜12翻＝三倍満(6000)、13翻以上＝役満(8000)　⑤ 1本場ごとに、ロンは＋300点、ツモは1人あたり＋100点','① Base points = fu × 2<sup>(han+2)</sup>  ② On a Ron, a non-dealer winner gets base × 4 and a dealer gets × 6 (rounded up to 100)  ③ On a Tsumo everyone shares the payment (dealer win: each pays the same; non-dealer win: the dealer pays double)  ④ Base points of 2000+ or 5+ han is a <b>Mangan</b> (base 2000). 6-7 han = Haneman (3000), 8-10 = Baiman (4000), 11-12 = Sanbaiman (6000), 13+ = Yakuman (8000)  ⑤ Each honba adds +300 on a Ron, or +100 per payer on a Tsumo')}</p>
  <div class="row-btns"><button class="btn gold" id="c-close">${tr('閉じる','Close')}</button></div>`,'sub');
  const q=s=>d.querySelector(s);
  const calc=()=>{
    const ym=String(st.han).startsWith('y')?+String(st.han)[1]:0,han=ym?0:+st.han,fu=+st.fu;
    const [base,name]=basePoints(han,fu,ym),p=payments(base,st.dealer,st.tsumo),n=+st.honba;
    const limit=ym||han>=5;q('#c-fu').disabled=!!limit;
    let t='';
    if(limit)t+=tr(`基本点 ${base}（${name||'満貫'}）`,`Base points ${base} (${name||'Mangan'})`);
    else{const raw=fu*Math.pow(2,han+2);t+=tr(`基本点 ＝ ${fu} × 2<sup>${han+2}</sup> ＝ ${raw}${name?`　→ <b>${name}</b>（基本点${base}）`:''}`,`Base points = ${fu} × 2<sup>${han+2}</sup> = ${raw}${name?`  → <b>${name}</b> (base ${base})`:''}`);}
    t+='<br>';
    if(!st.tsumo){const r=p.ron+300*n;t+=`<span style="font-size:22px;color:var(--gold)">${tr(`${r.toLocaleString()}点`,`${r.toLocaleString()} pts`)}</span>${tr(`（ロン${n?`・${n}本場込み`:''}）`,` (Ron${n?`, incl. ${n} honba`:''})`)}`;}
    else if(st.dealer){const e=p.each+100*n;t+=`<span style="font-size:22px;color:var(--gold)">${tr(`${e.toLocaleString()}点オール`,`${e.toLocaleString()} pts all`)}</span>${tr(`（合計 ${(e*3).toLocaleString()}点）`,` (total ${(e*3).toLocaleString()} pts)`)}`;}
    else{const a=p.dealerPays+100*n,b=p.each+100*n;t+=`<span style="font-size:22px;color:var(--gold)">${tr(`${b.toLocaleString()} ・ ${a.toLocaleString()}点`,`${b.toLocaleString()} / ${a.toLocaleString()} pts`)}</span>${tr(`（子が ${b.toLocaleString()}点ずつ、親が ${a.toLocaleString()}点／合計 ${(a+b*2).toLocaleString()}点）`,` (non-dealers pay ${b.toLocaleString()} each, dealer pays ${a.toLocaleString()} / total ${(a+b*2).toLocaleString()} pts)`)}`;}
    if(!limit){
      if(han===1&&(fu===20||fu===25))t+='<br><span style="font-size:12px;color:#f0a;">'+tr('※1翻の20符・25符は実際には出ません','Note: 20 fu / 25 fu never occur with 1 han')+'</span>';
      else if(fu===20&&!st.tsumo)t+='<br><span style="font-size:12px;color:#f0a;">'+tr('※20符はツモ和了り（平和）のときだけです','Note: 20 fu only occurs on a Pinfu Tsumo')+'</span>';
      else if(fu===25&&han<2)t+='<br><span style="font-size:12px;color:#f0a;">'+tr('※25符は七対子（2翻以上）のときだけです','Note: 25 fu only occurs with Chiitoitsu (2+ han)')+'</span>';
    }
    q('#c-out').innerHTML=t;
    d.querySelectorAll('[data-k]').forEach(b=>b.classList.toggle('on',(b.dataset.v==='1')===!!st[b.dataset.k]));
    cfg.calc={dealer:st.dealer,tsumo:st.tsumo,han:st.han,fu:st.fu,honba:st.honba};save();
  };
  q('#c-han').value=st.han;q('#c-fu').value=st.fu;q('#c-honba').value=st.honba;
  d.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{st[b.dataset.k]=b.dataset.v==='1';Sound.play('click');calc();});
  q('#c-han').onchange=e=>{st.han=e.target.value;calc();};
  q('#c-fu').onchange=e=>{st.fu=+e.target.value;calc();};
  q('#c-honba').onchange=e=>{st.honba=+e.target.value;calc();};
  q('#c-close').onclick=()=>{Sound.play('click');d.remove();};
  calc();
}
function openSettings(){
  document.querySelectorAll('.over.sub').forEach(e=>e.remove());
  const range=(k,l)=>`<label for="s-${k}">${l}</label><input id="s-${k}" type="range" min="0" max="1" step=".05" value="${cfg[k]}">`;
  const chk=(k,l,t)=>`<span>${l}</span><label class="chk"><input id="s-${k}" type="checkbox" ${cfg[k]?'checked':''}>${t}</label>`;
  const slot=(k,l)=>`<label for="m-${k}">${l}</label><span><input class="file" id="m-${k}" type="file" accept="audio/*"> <span id="ms-${k}" style="font-size:12px;color:var(--jade)">${Sound.has(k)?tr('読み込み済み','Loaded'):tr('内蔵曲','Built-in')}</span> ${Sound.has(k)?`<button class="btn" data-del="${k}" style="padding:2px 10px;font-size:12px">${tr('内蔵曲に戻す','Use built-in')}</button>`:''}</span>`;
  const inGame=!$('#game').hidden;
  const langRow=`<label for="s-lang">${tr('言語','Language')}</label><span><select id="s-lang" class="btn" style="width:160px;background:#140d2e" ${inGame?'disabled':''}><option value="ja" ${LANG==='ja'?'selected':''}>日本語</option><option value="en" ${LANG==='en'?'selected':''}>English</option></select>${inGame?` <span style="font-size:12px;color:var(--mute)">${tr('（タイトル画面で変更できます）','(change it from the title screen)')}</span>`:''}</span>`;
  const d=overlay(`<h2>${tr('設定','Settings')}</h2><div class="set">${langRow}${range('bgm',tr('音楽の音量','Music volume'))}${range('se',tr('効果音の音量','Sound effects volume'))}<label for="s-speed">${tr('CPUの速さ','CPU speed')}</label><select id="s-speed" class="btn" style="width:160px;background:#140d2e">${[tr('ゆっくり','Slow'),tr('ふつう','Normal'),tr('はやい','Fast')].map((n,i)=>`<option value="${i}" ${cfg.speed===i?'selected':''}>${n}</option>`).join('')}</select>${chk('guide',tr('数字ガイド','Number guide'),tr('牌の左上に数字を表示','Show numbers on tiles'))}${chk('twice',tr('誤操作防止','Prevent misclicks'),tr('2回クリックで捨てる','Click twice to discard'))}</div>
  <h4>${tr('雀卓の見た目（背景はそのまま、卓の面だけ変わります）','Table look (only the felt changes, not the background)')}</h4><p>${FELTS.map((f,i)=>`<button class="sw ${cfg.felt===i?'on':''}" data-f="${i}" style="background:${f[1]}" aria-label="${f[0]}" title="${f[0]}"></button>`).join('')}${texture?`<button class="sw ${cfg.felt==='img'?'on':''}" data-f="img" style="background:url('${texture}') center/cover" aria-label="${tr('アップロード画像','Uploaded image')}"></button>`:''}</p>
  <div class="set"><label for="s-tex">${tr('画像・GIFをアップロード','Upload an image or GIF')}</label><span><input class="file" id="s-tex" type="file" accept="image/*"> <span id="texmsg" style="font-size:12px"></span></span>${range('dim',tr('画像の暗さ','Image darkness'))}</div>
  <h4>${tr('音楽を差し替える（<a href="https://opentracks.com/" target="_blank" rel="noopener" style="color:var(--gold)">OpenTracks</a> などでダウンロードした mp3 を選択）','Replace the music (pick an mp3 downloaded from <a href="https://opentracks.com/" target="_blank" rel="noopener" style="color:var(--gold)">OpenTracks</a> or similar)')}</h4><div class="set">${slot('title',tr('タイトル画面','Title screen'))}${slot('game',tr('対局中','During a game'))}${slot('riichi',tr('リーチ中','During riichi'))}</div><div class="row-btns"><button class="btn gold" id="s-close">${tr('閉じる','Close')}</button></div>`,'sub');
  for(const k of ['bgm','se','dim'])d.querySelector('#s-'+k).oninput=e=>{cfg[k]=+e.target.value;save();applyCfg();};
  d.querySelector('#s-lang').onchange=e=>{cfg.lang=e.target.value;save();location.reload();};
  d.querySelector('#s-se').onchange=()=>Sound.play('pon');
  d.querySelector('#s-speed').onchange=e=>{cfg.speed=+e.target.value;save();};
  for(const k of ['guide','twice'])d.querySelector('#s-'+k).onchange=e=>{cfg[k]=e.target.checked;save();applyCfg();};
  d.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{cfg.felt=b.dataset.f==='img'?'img':+b.dataset.f;save();applyCfg();openSettings();});
  d.querySelector('#s-tex').onchange=e=>{
    const f=e.target.files[0];if(!f)return;
    const fail=t=>{d.querySelector('#texmsg').textContent=t;};
    const use=(url,stored)=>{
      setTexture(url);cfg.felt='img';save();applyCfg();openSettings();
      put('texture',stored).then(ok=>{if(!ok)choose('<p>'+tr('この画像は今回だけ使えます。ブラウザに保存できなかったため、次回は選び直してください。','This image works for now only. It could not be saved in your browser, so please choose it again next time.')+'</p>',[['OK','gold']]);});
    };
    if(f.type==='image/gif'){
      if(f.size>15*1024*1024)return fail(tr('GIFは15MBまでにしてください。','Please use a GIF of 15 MB or less.'));
      const url=URL.createObjectURL(f),im=new Image();
      im.onload=()=>use(url,f);im.onerror=()=>{URL.revokeObjectURL(url);fail(tr('このGIFは読み込めませんでした。','Could not load this GIF.'));};im.src=url;return;
    }
    const r=new FileReader();
    r.onload=()=>{const im=new Image();im.onload=()=>{
      const k=Math.min(1,1400/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,im.width*k);c.height=Math.max(1,im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      const url=c.toDataURL('image/jpeg',.88);use(url,url);
    };im.onerror=()=>fail(tr('この画像は読み込めませんでした。JPG・PNG・GIFを選んでください。','Could not load this image. Please choose a JPG, PNG or GIF.'));im.src=r.result;};
    r.readAsDataURL(f);
  };
  for(const k of ['title','game','riichi'])d.querySelector('#m-'+k).onchange=async e=>{
    const f=e.target.files[0];if(!f)return;const m=d.querySelector('#ms-'+k);m.textContent=tr('読み込み中…','Loading…');
    try{await Sound.setFile(k,f);const ok=await put('bgm-'+k,f);openSettings();if(!ok)choose('<p>'+tr('この曲は今回だけ使えます。ブラウザに保存できなかったため、次回は選び直してください。','This track works for now only. It could not be saved in your browser, so please choose it again next time.')+'</p>',[['OK','gold']]);}
    catch(err){m.textContent=tr('読み込めませんでした。mp3かwavを選んでください。','Could not load it. Please choose an mp3 or wav file.');}
  };
  d.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{await Sound.setFile(b.dataset.del,null);await put('bgm-'+b.dataset.del,null);openSettings();});
  d.querySelector('#s-close').onclick=()=>{Sound.play('click');d.remove();};
}
const SHEET={
  '基本の形':()=>tr(`<p><b>あがりの形は「3枚の組 × 4 ＋ ペア × 1」</b>の14枚です。さらに<b>役</b>が1つ以上必要です。</p><table><tr><th>順子（シュンツ）</th><td>${tl('234m')}</td><td>同じ種類の連続した数3枚。字牌ではできない。9-1-2はダメ。</td></tr><tr><th>刻子（コーツ）</th><td>${tl('777p')}</td><td>同じ牌3枚</td></tr><tr><th>雀頭（ジャントウ）</th><td>${tl('55s')}</td><td>同じ牌2枚（頭）</td></tr><tr><th>あがりの例</th><td colspan="2">${tl('234m 678m 345p 678s 55s')}</td></tr></table><h4>牌の種類</h4><table><tr><td>萬子（マンズ）</td><td>${tl('123456789m')}</td></tr><tr><td>筒子（ピンズ）</td><td>${tl('123456789p')}</td></tr><tr><td>索子（ソーズ）</td><td>${tl('123456789s')}</td></tr><tr><td>字牌（ジハイ）</td><td>${tl('1234z 567z')}</td></tr></table>`,
    `<p><b>A winning hand is 14 tiles: 4 sets of 3 + 1 pair.</b> You also need at least one <b>yaku</b> (scoring pattern).</p><table><tr><th>Sequence (Shuntsu)</th><td>${tl('234m')}</td><td>3 consecutive numbers in one suit. Not with honors. 9-1-2 does not count.</td></tr><tr><th>Triplet (Koutsu)</th><td>${tl('777p')}</td><td>3 identical tiles</td></tr><tr><th>Pair (Jantou)</th><td>${tl('55s')}</td><td>2 identical tiles (the head)</td></tr><tr><th>Winning example</th><td colspan="2">${tl('234m 678m 345p 678s 55s')}</td></tr></table><h4>Tile types</h4><table><tr><td>Characters (Manzu)</td><td>${tl('123456789m')}</td></tr><tr><td>Circles (Pinzu)</td><td>${tl('123456789p')}</td></tr><tr><td>Bamboo (Souzu)</td><td>${tl('123456789s')}</td></tr><tr><td>Honors (Jihai)</td><td>${tl('1234z 567z')}</td></tr></table>`),
  'よく使う役':()=>`<table>${[[tr('立直（リーチ）','Riichi'),1,'234m678m345p67s55p',tr('鳴かずにテンパイして宣言（1000点を出す）','Declare when Tenpai with a closed hand (pay 1000 pts)')],[tr('断幺九（タンヤオ）','Tanyao (All Simples)'),1,'234m567m345p678s22p',tr('2〜8だけ。鳴いてもOK','Only tiles 2 to 8. Open hands OK')],[tr('役牌','Yakuhai (Value Tiles)'),1,'555z',tr('白・發・中、場の風、自分の風を3枚','A triplet of a dragon, the round wind or your seat wind')],[tr('門前清自摸和（ツモ）','Menzen Tsumo (Self-Draw)'),1,'',tr('鳴かずに自分で引いてあがる','Win by self-draw with a closed hand')],[tr('平和（ピンフ）','Pinfu'),1,'123m456p789s34m22p',tr('順子4つ、頭は役牌以外、両側で待つ。鳴きNG','4 sequences, a non-value pair, two-sided wait. Closed only')],[tr('一盃口（イーペーコー）','Iipeikou (Pure Double Sequence)'),1,'223344p',tr('同じ順子2組。鳴きNG','Two identical sequences. Closed only')],[tr('三色同順','Sanshoku Doujun (Mixed Triple Sequence)'),2,'234m234p234s',tr('3種類で同じ並び（鳴くと1翻）','Same sequence in all 3 suits (1 han if open)')],[tr('一気通貫','Ittsuu (Pure Straight)'),2,'123456789s',tr('1〜9を同じ種類で（鳴くと1翻）','1 to 9 in one suit (1 han if open)')],[tr('対々和（トイトイ）','Toitoi (All Triplets)'),2,'222m555p888s333z',tr('刻子4つ','Four triplets')],[tr('七対子（チートイツ）','Chiitoitsu (Seven Pairs)'),2,'11m44m77p22s99s33z55z',tr('ペア7組。鳴きNG','Seven pairs. Closed only')],[tr('混一色（ホンイツ）','Honitsu (Half Flush)'),3,'123m456m789m111z22z',tr('1種類＋字牌（鳴くと2翻）','One suit + honors (2 han if open)')],[tr('清一色（チンイツ）','Chinitsu (Full Flush)'),6,'123m234m456m789m99m',tr('1種類だけ（鳴くと5翻）','One suit only (5 han if open)')]].map(y=>`<tr><td><b>${y[0]}</b></td><td style="white-space:nowrap">${tr(y[1]+'翻',y[1]+' han')}</td><td>${y[2]?tl(y[2]):''}<div style="font-size:13px;color:var(--mute)">${y[3]}</div></td></tr>`).join('')}</table>`,
  '役満':()=>`<table>${[[tr('国士無双','Kokushi Musou (Thirteen Orphans)'),'19m19p19s12345677z',tr('1・9と字牌を全種類＋どれか1枚','One of each terminal and honor + any one of them again')],[tr('四暗刻','Suuankou (Four Concealed Triplets)'),'222m555p888s333z66z',tr('自力で集めた刻子4つ','Four self-made (concealed) triplets')],[tr('大三元','Daisangen (Big Three Dragons)'),'555666777z23488m',tr('白發中すべて刻子','Triplets of all three dragons')],[tr('字一色','Tsuuiisou (All Honors)'),'111222333555z66z',tr('字牌だけ','Honor tiles only')],[tr('清老頭','Chinroutou (All Terminals)'),'111999m111999p11s',tr('1と9だけ','Only 1s and 9s')],[tr('緑一色','Ryuuiisou (All Green)'),'223344666s888s66z',tr('緑だけの牌','Green tiles only')],[tr('九蓮宝燈','Chuuren Poutou (Nine Gates)'),'11123456789995m',tr('同じ種類で1112345678999＋1枚','1112345678999 in one suit + any 1 tile')],[tr('小四喜・大四喜','Shousuushii / Daisuushii (Little / Big Four Winds)'),'111222333z44z234m',tr('風牌を集める','Collect the wind tiles')]].map(y=>`<tr><td><b>${y[0]}</b></td><td>${tl(y[1])}<div style="font-size:13px;color:var(--mute)">${y[2]}</div></td></tr>`).join('')}</table><p>${tr('このほか、四槓子・天和・地和があります。','There are also Suukantsu (Four Kans), Tenhou and Chiihou.')}</p>`,
  '点数と用語':()=>tr(`<h4>点数の目安（子がロンした場合・30符）</h4><table><tr><td>1翻</td><td>1000点</td><td>2翻</td><td>2000点</td><td>3翻</td><td>3900点</td></tr><tr><td>4翻</td><td>7700点</td><td>満貫(5翻)</td><td>8000点</td><td>跳満(6-7)</td><td>12000点</td></tr><tr><td>倍満(8-10)</td><td>16000点</td><td>三倍満(11-12)</td><td>24000点</td><td>役満(13〜)</td><td>32000点</td></tr></table><p>親は約1.5倍。</p><h4>用語</h4><table>${[['ツモ','自分で引くこと。引いた牌であがるのもツモ'],['ロン','他の人の捨て牌であがること'],['テンパイ','あと1枚であがれる状態'],['ポン','同じ牌2枚があるとき、誰の捨て牌でももらって刻子にする'],['チー','左の人の捨て牌をもらって順子にする'],['カン','同じ牌4枚の組。ドラが増え、1枚多く引く'],['鳴き','ポン・チー・カン（他人の牌を使う）'],['フリテン','自分の待ち牌を自分で捨てていると、ロンできない'],['ドラ','表示牌の「次の牌」。1枚につき1翻。ドラだけでは役にならない'],['親','東の人。あがると点が多く、続けて親ができる'],['現物','リーチした人がすでに捨てた牌。その人には絶対に当たらない']].map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td></tr>`).join('')}</table><p style="font-size:12px;color:var(--mute)">このゲームのルール：赤ドラなし・喰いタンあり・同時ロンは捨てた人に近い順で1人・途中流局なし。</p>`,
    `<h4>Typical scores (non-dealer Ron, 30 fu)</h4><table><tr><td>1 han</td><td>1000 pts</td><td>2 han</td><td>2000 pts</td><td>3 han</td><td>3900 pts</td></tr><tr><td>4 han</td><td>7700 pts</td><td>Mangan (5)</td><td>8000 pts</td><td>Haneman (6-7)</td><td>12000 pts</td></tr><tr><td>Baiman (8-10)</td><td>16000 pts</td><td>Sanbaiman (11-12)</td><td>24000 pts</td><td>Yakuman (13+)</td><td>32000 pts</td></tr></table><p>A dealer (親) wins about 1.5x as much.</p><h4>Terms</h4><table>${[['Tsumo','Drawing a tile yourself. Winning on your own draw is also Tsumo'],['Ron','Winning on another player\'s discard'],['Tenpai','One tile away from winning'],['Pon','With a pair in hand, take anyone\'s discard to make a triplet'],['Chi','Take the discard of the player on your left to make a sequence'],['Kan','A set of 4 identical tiles. Adds a Dora and you draw one extra tile'],['Meld (Naki)','Pon, Chi or Kan (using another player\'s tile)'],['Furiten','You cannot Ron if you have discarded one of your own winning tiles'],['Dora','The tile after the indicator. 1 han each, but Dora alone is not a yaku'],['Dealer (Oya)','The East player. Wins pay more, and the dealer can repeat'],['Genbutsu','A tile the riichi player has already discarded. It can never win against that player']].map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td></tr>`).join('')}</table><p style="font-size:12px;color:var(--mute)">Rules of this game: no red fives, open Tanyao is allowed, if several players Ron the one closest to the discarder wins, no mid-round draws.</p>`)
};
const SHEETN={'基本の形':tr('基本の形','Basics'),'よく使う役':tr('よく使う役','Common Yaku'),'役満':tr('役満','Yakuman'),'点数と用語':tr('点数と用語','Scores & Terms')};
function openSheet(tab='基本の形'){
  document.querySelectorAll('.over.sub').forEach(e=>e.remove());
  const d=overlay(`<div class="tabs">${Object.keys(SHEET).map(k=>`<button class="btn ${k===tab?'on':''}" data-tab="${k}">${SHEETN[k]}</button>`).join('')}<button class="btn" data-x style="margin-left:auto">${tr('閉じる','Close')} ✕</button></div>${SHEET[tab]()}`,'sub');
  d.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{Sound.play('click');openSheet(b.dataset.tab);});
  d.querySelector('[data-x]').onclick=()=>d.remove();
  d.onclick=e=>{if(e.target===d)d.remove();};
}
addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    e.preventDefault();
    const sub=[...document.querySelectorAll('.over.sub')].pop();
    if(sub)sub.remove();else if(!$('#drawer').hidden)closeMenu();else openMenu();
  }else if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&pending&&!$('.over')&&!paused&&!/INPUT|SELECT/.test(e.target.tagName)){
    const list=[...document.querySelectorAll('#hand .tile.can')];if(!list.length)return;
    e.preventDefault();const i=list.indexOf(document.activeElement),n=list.length;
    list[i<0?(e.key==='ArrowLeft'?n-1:0):(i+(e.key==='ArrowLeft'?n-1:1))%n].focus();
  }
});
