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
  else s=txt(30,57,44,t===32?C.g:t===33?C.r:C.k,NAMES[t].slice(0,1));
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
const FELTS=[['緑','radial-gradient(circle at 50% 45%,#1d8564,#0d4a39)'],['藍','radial-gradient(circle at 50% 45%,#2c5593,#122650)'],['紅','radial-gradient(circle at 50% 45%,#8e2c3c,#46101d)'],['墨','radial-gradient(circle at 50% 45%,#3b3847,#17151f)']];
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
const WHO=['あなた','右の人','向かい','左の人'];
const WHO0=WHO.slice();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function setWho(names){for(let i=0;i<4;i++)WHO[i]=i===0?'あなた':esc(names[i]||'CPU');}
function resetWho(){WHO.splice(0,4,...WHO0);}
let mp=null;/* multiplayer room (see net.js) */
const hintOn=()=>cfg.hint&&!(mp&&!mp.hints);
const LEVELS=[null,['やさしい','思いつきで打つことも多い相手'],['ふつう','手を素直に進め、リーチには少し警戒する'],['つよい','残り枚数や安全な牌まで考えて打つ']];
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
    if(n==='deal'){hideWait();logs=[];log(`<b>${g.roundName()}</b> 開始`);lastS=-1;Sound.music('game');Sound.play('deal');render();await sleep(g,700);}
    else if(n==='draw'){render();if(d.s===0){Sound.play('draw');if(g.p[0].riichi)await sleep(g,pace(450));}}
    else if(n==='discard'){lastS=d.s;log(`${WHO[d.s]}：${NAMES[d.t]} を捨てた`);Sound.play('discard');render();await sleep(g,pace(330));}
    else if(n==='call'){
      const r=d.kind==='リーチ';log(`<b style="color:var(--gold)">${WHO[d.s]}：${d.kind}！</b>`);Sound.play(r?'riichi':'pon');shout(d.s,d.kind,r);
      if(r)Sound.music('riichi');render();await sleep(g,r?1100:800);
    }
    else if(n==='stick'){Sound.play('coin');render();}
    else if(n==='dora'){render();}
    else if(n==='result'){await showResult(g,d.res,d.over);}
}
function showWait(){hideWait();const e=document.createElement('div');e.className='waitmsg';e.textContent='ほかのプレイヤーを待っています…';stage.appendChild(e);}
function hideWait(){document.querySelectorAll('.waitmsg').forEach(e=>e.remove());}

/* ---- rendering ---- */
function waitText(g,waits){
  const vis=visibleCounts(g,0);
  return waits.map(t=>`${tile(t)}<small>残り${Math.max(0,4-vis[t])}</small>`).join(' ');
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
  html+=`<div id="center">${[0,1,2,3].map(s=>`<div class="pl p${s} ${g.turnSeat===s?'turn':''} ${g.p[s].riichi?'rch':''}"><b>${NAMES[g.seatWind(s)]}</b> ${s===0?'あなた':WHO[s].replace('の人','')}<br>${g.scores[s]}</div>`).join('')}<div class="mid">${g.roundName()}<small>残り ${g.wall.length} 枚</small><small>${g.honba}本場・供託${g.sticks}</small></div></div>`;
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
      if(pd.o.tsumo)advice='<b>ツモ</b>できます！ ボタンを押してあがりましょう。';
      else if(b.fold)advice=`相手がリーチ中です。あがりより守りを優先して、安全度の高い ${tile(rec)} がおすすめ。`;
      else if(b.best.sh===0)advice=`おすすめは ${tile(rec)}。捨てるとテンパイ（あと1枚）です。<br>待ち：${waitText(g,b.best.acc)}${pd.o.riichi.includes(rec)?'<br><b>リーチ</b>がおすすめ。':'<br>鳴いた手は、役がないとあがれないので注意。'}`;
      else advice=`おすすめは ${tile(rec)}。テンパイまで、あと${b.best.sh}回の有効な入れ替え。手が進む牌は残り約${b.best.uke}枚。`;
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
      if(o.tsumo&&(!tut||m('tsumo')))btns.push([`ツモ`,'red '+m('tsumo'),{type:'tsumo'}]);
      if(o.riichi.length&&(!tut||m('riichi')))btns.push([riichiMode?'やめる':'リーチ','gold '+(riichiMode?'':m('riichi')),'riichi']);
      if(!tut){
        o.ankan.forEach(t=>btns.push([`カン ${tile(t)}`,'blue',{type:'ankan',tile:t}]));
        o.kakan.forEach(t=>btns.push([`カン ${tile(t)}`,'blue',{type:'kakan',tile:t}]));
        if(me.riichi&&(o.tsumo||o.ankan.length))btns.push(['捨てる','',{type:'discard',tile:o.drawn}]);
      }
    }else{
      if(o.ron)btns.push(['ロン','red '+m('ron'),{type:'ron'}]);
      if(o.pon)btns.push([`ポン ${tile(o.tile)}`,'blue '+m('pon'),{type:'pon'}]);
      if(o.kan&&!tut)btns.push(['カン','blue',{type:'kan'}]);
      if(!tut)o.chi.forEach((need,i)=>btns.push([`チー ${need.map(t=>tile(t)).join('')}`,'green',{type:'chi',index:i}]));
      if(!tut)btns.push(['スキップ','',{type:'pass'}]);
      if(hintOn()&&!tut){
        const a=AI.call(g,0,o,3);
        advice=`${WHO[o.from]}の ${tile(o.tile)} を使えます。<br>おすすめ：<b>${a.type==='ron'?'ロン（あがり）':a.type==='pass'?'スキップ':a.type==='pon'?'ポン':'チー'}</b>${!o.ron&&a.type==='pass'?'<br><small>鳴くとリーチができなくなり、役がなくなることもあります。</small>':''}`;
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
  $('#info').innerHTML=`<h3>${tut?'チュートリアル':mp?'ルーム '+mp.code:'CPU：'+LEVELS[level][0]}</h3><div>ドラ表示牌 <span class="tiles">${g.dora.map(t=>tile(t)).join('')}</span></div><div>ドラ（持つと得点アップ） <span class="tiles">${g.dora.map(t=>tile(doraFrom(t))).join('')}</span></div>`;
  /* coach */
  const co=$('#coach');
  if(tut){co.className='panel talk';co.innerHTML=`<h3>コーチ</h3>${step&&pd?step.say:tut.idle}`;}
  else{
    co.className='panel';
    const h13=me.hand.length%3===1;let st='';
    if(h13){
      const sh=shanten(me.hand,me.melds.length);
      if(sh===0){const w=waitsOf(me.hand,me.melds);st=`<p><b style="color:var(--jade)">テンパイ！</b> 待ち：${waitText(g,w)}</p>${g.furiten(0)?'<p style="color:#ff9b8a"><b>フリテン</b>：今はロンできません（ツモならOK）。</p>':''}`;}
      else st=`<p>テンパイまで あと<b>${sh}</b>歩</p>`;
    }
    co.innerHTML=`<h3>あなたの手</h3><p>自分の風：<b>${NAMES[g.seatWind(0)]}</b>${g.dealer===0?'（親：点数1.5倍）':''}</p>${st}${me.riichi?'<p>リーチ中。あがり牌が来るまで自動で捨てます。</p>':''}${hintOn()&&advice?`<hr style="border-color:var(--line)"><h3>ヒント</h3><p>${advice}</p>`:''}${riichiMode?'<p><b>光っている牌</b>から、捨てる牌を選んでリーチ。</p>':''}`;
  }
  $('#log').innerHTML='<h3>できごと</h3>'+logs.map(l=>`<div>${l}</div>`).join('');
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
const YDESC={'立直':'テンパイで「リーチ」と宣言','ダブル立直':'最初の番でリーチ','一発':'リーチ後1巡以内にあがる','門前清自摸和':'鳴かずに自分で引いてあがる','平和':'順子4つ＋役牌でない頭＋両面待ち','断幺九':'2〜8の数牌だけ','一盃口':'同じ順子が2組','二盃口':'一盃口が2つ','七対子':'ペアを7組','三色同順':'3種類で同じ数の順子','三色同刻':'3種類で同じ数の刻子','一気通貫':'同じ種類で123・456・789','混全帯幺九':'全部の組に1・9か字牌','純全帯幺九':'全部の組に1か9','対々和':'刻子が4つ','三暗刻':'自力で集めた刻子が3つ','三槓子':'カンが3つ','小三元':'白發中のうち刻子2つと頭1つ','混老頭':'1・9と字牌だけ','混一色':'1種類の数牌と字牌だけ','清一色':'1種類の数牌だけ','ドラ':'ボーナス牌','裏ドラ':'リーチした人だけのボーナス牌','海底摸月':'最後の牌でツモ','河底撈魚':'最後の捨て牌でロン','嶺上開花':'カンで引いた牌でツモ','槍槓':'他人のカンの牌でロン'};
const ydesc=n=>YDESC[n]||(n.startsWith('役牌')||n.startsWith('自風')||n.startsWith('場風')?'この字牌を3枚そろえる':'めったに出ない最高クラスの役');
async function showResult(g,res,over){
  Sound.music('game');render();
  let html;
  if(res.type==='win'){
    const mine=res.s===0,big=res.r.limit;
    Sound.play('win');shout(res.s,res.from==null?'ツモ':'ロン',true);await sleep(g,1250);
    if(!mine&&res.from===0)Sound.play('lose');
    const r=res.r;
    html=`<h2>${WHO[res.s]}の${res.from==null?'ツモ':'ロン'}あがり！ ${big?`<span style="color:var(--gold)">${big}</span>`:''}</h2><p>${res.from==null?'自分で引いた牌であがりました。':`${WHO[res.from]}が捨てた牌であがりました。`}</p><p><span class="tiles">${res.hand.map(t=>tile(t)).join('')}<span style="width:12px"></span>${tile(res.tile)}<span style="width:12px"></span>${res.melds.map(m=>meldHtml(m,res.s)).join(' ')}</span></p><p>ドラ表示牌 ${res.dora.map(t=>tile(t)).join('')}${res.ura.length?` 裏 ${res.ura.map(t=>tile(t)).join('')}`:''}</p><table>${r.yaku.map((y,i)=>`<tr class="yk" style="animation-delay:${i*.13}s"><td><b>${y[0]}</b></td><td>${ydesc(y[0])}</td><td>${r.yakuman?'役満':y[1]+'翻'}</td></tr>`).join('')}</table><h2 style="margin-top:12px;color:var(--gold)">${r.yakuman?'':`${r.han}翻 ${r.fu}符　`}${res.pay.total}点</h2>`;
  }else{
    Sound.play('draw_end');
    html=`<h2>流局（引き分け）</h2><p>山の牌がなくなりました。テンパイの人は、そうでない人から点をもらえます。</p>${[0,1,2,3].map(s=>`<p>${WHO[s]}：<b>${res.ten[s]?'テンパイ':'ノーテン'}</b>${res.ten[s]?` <span class="tiles">${(res.hands?res.hands[s]:g.p[s].hand).map(t=>tile(t)).join('')}</span>`:''}</p>`).join('')}`;
  }
  html+=`<table>${[0,1,2,3].map(s=>`<tr><td>${WHO[s]}</td><td style="font-variant-numeric:tabular-nums">${g.scores[s]}点</td><td style="color:${res.delta[s]<0?'#ff9b8a':'var(--jade)'}">${res.delta[s]>0?'+':''}${res.delta[s]||'±0'}</td></tr>`).join('')}</table>`;
  if(tut){await choose(html,[['次へ','gold']]);if(!gameAlive(g))throw new Abort();return;}
  await choose(html,[[over?'最終結果を見る':'次の局へ','gold']]);
  if(mp&&!over&&gameAlive(g))showWait();
  if(!gameAlive(g))throw new Abort();
  if(over){
    const rank=[0,1,2,3].sort((a,b)=>g.scores[b]-g.scores[a]||a-b),my=rank.indexOf(0)+1;
    Sound.play(my===1?'win':'ok');if(my===1)burst(640,300,200,18);
    const c=await choose(`<h2>対局終了　あなたは ${my}位</h2><table>${rank.map((s,i)=>`<tr><td><b>${i+1}位</b></td><td>${WHO[s]}</td><td>${g.scores[s]}点</td></tr>`).join('')}</table>`,mp?[['ロビーへもどる','gold']]:[['タイトルへ'],['もう一度遊ぶ','gold']]);
    if(!gameAlive(g))throw new Abort();
    if(!mp)setTimeout(()=>c?startGame():toTitle(),0);
  }
}

/* ---- screens ---- */
function closeAll(){document.querySelectorAll('.over,.call,.flash').forEach(e=>e.remove());$('#drawer').hidden=true;paused=false;}
function quit(){if(G){G.dead=true;}if(pending){const p=pending;pending=null;p.ng(new Abort());}G=null;tut=null;closeAll();}
function toTitle(){netLeave();quit();$('#game').hidden=true;$('#sheetBtn').hidden=true;$('#title').hidden=false;mainMenu();Sound.music('title');}
function showGame(){$('#sheetBtn').hidden=false;$('#title').hidden=true;$('#game').hidden=false;$('#field').innerHTML='';$('#info').innerHTML='';$('#coach').innerHTML='';$('#log').innerHTML='';$('#side').hidden=!!tut;applyCfg();syncSide();}
const swallow=e=>{if(!(e instanceof Abort)){console.error(e);choose(`<h2>エラーが起きました</h2><p>タイトルに戻って、もう一度始めてください。</p><p><small>${String(e.message||e)}</small></p>`,[['タイトルへ','gold']]).then(toTitle);}};
function startGame(){
  quit();level=cfg.level;showGame();
  G=new Game(io,{rounds:cfg.rounds});G.play().catch(swallow);
}
function syncSide(){
  $('#side').innerHTML=`<h3>この対局</h3>${mp&&!mp.hints?'<div style="color:var(--mute);font-size:12px">この部屋はヒントなしです</div>':`<label class="chk"><input type="checkbox" id="cHint" ${cfg.hint?'checked':''}>ヒントを表示（コーチ）</label>`}<label class="chk"><input type="checkbox" id="cNo" ${cfg.nocall?'checked':''}>鳴かない（ポン・チーを聞かない）</label><div style="color:var(--mute);font-size:12px;margin-top:6px">牌をクリックして捨てます。<br>キーボード：←→で選び、Enter。<br>Esc：メニュー</div>`;
  if($('#cHint'))$('#cHint').onchange=e=>{cfg.hint=e.target.checked;save();render();};
  $('#cNo').onchange=e=>{cfg.nocall=e.target.checked;save();if(cfg.nocall&&pending&&pending.kind==='call'&&!pending.o.ron)pending.ok({type:'pass'});};
}
function mainMenu(){
  $('#menuList').innerHTML=`<button class="item" data-m="tut">チュートリアル<small>まずはここから・約10分</small></button><button class="item" data-m="play">遊ぶ<small>CPUと対局</small></button><button class="item" data-m="set">設定<small>音・雀卓・表示</small></button><button class="item" data-m="calc">点数計算機<small>おまけ・翻と符から点数を出す</small></button>`;
  bindMenu();
}
function playMenu(){
  $('#menuList').innerHTML=`<div style="color:var(--gold);font-size:13px;padding:0 14px">相手の強さを選んでください</div>${[1,2,3].map(l=>`<button class="item" data-l="${l}">${LEVELS[l][0]}<small>${LEVELS[l][1]}</small></button>`).join('')}<div style="display:flex;gap:8px;padding:8px 14px">${[[1,'1局だけ'],[4,'東風戦（4局〜）'],[8,'半荘戦（8局〜）']].map(r=>`<button class="btn ${cfg.rounds===r[0]?'on':''}" data-r="${r[0]}" style="font-size:12px;padding:6px 10px">${r[1]}</button>`).join('')}</div><div style="color:var(--gold);font-size:13px;padding:8px 14px 0">友だちと遊ぶ（2〜4人・CPUで穴埋め）</div><button class="item mid" data-m="host">部屋をつくる</button><button class="item mid" data-m="join">部屋に入る<small>部屋コードを入力</small></button><button class="item minor" data-m="back">← もどる</button>`;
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
  dr.innerHTML=`<div class="bar"><h2>${mp?'メニュー':'一時停止'}</h2><div id="menuList2" class="abs" style="left:56px;bottom:100px;width:380px;display:flex;flex-direction:column;gap:6px"><button class="item" data-x="resume">対局にもどる</button><button class="item" data-x="set">設定</button><button class="item" data-x="calc">点数計算機<small>おまけ</small></button><button class="item" data-x="sheet">早見表</button>${mp?'':`<button class="item" data-x="again">${tut?'チュートリアルを最初から':'最初からやり直す'}</button>`}<button class="item" data-x="quit">${mp?(mp.role==='host'?'部屋をとじる':'対局をぬける'):'ゲームをやめる'}<small>タイトルへ</small></button></div></div>`;
  dr.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{
    Sound.play('click');const x=b.dataset.x;
    if(x==='resume')closeMenu();else if(x==='set')openSettings();else if(x==='calc')openCalc();else if(x==='sheet')openSheet();else if(x==='again'){tut?startTutorial():startGame();}else toTitle();
  });
  dr.querySelector('button').focus();
}
function closeMenu(){$('#drawer').hidden=true;paused=false;}
function openCalc(){
  document.querySelectorAll('.over.sub').forEach(e=>e.remove());
  const HAN=[...Array(12)].map((_,i)=>[String(i+1),(i+1)+'翻']).concat([['13','13翻以上（数え役満）'],['y1','役満'],['y2','ダブル役満'],['y3','トリプル役満']]);
  const FU=[20,25,30,40,50,60,70,80,90,100,110];
  const st=Object.assign({dealer:false,tsumo:false,han:'3',fu:30,honba:0},cfg.calc||{});
  const d=overlay(`<h2>点数計算機<small style="font-size:13px;color:var(--gold);margin-left:10px">おまけ</small></h2>
  <div class="set"><span>あなたは</span><span><button class="btn" data-k="dealer" data-v="0">子</button> <button class="btn" data-k="dealer" data-v="1">親（東家）</button></span>
  <span>和了り方</span><span><button class="btn" data-k="tsumo" data-v="0">ロン</button> <button class="btn" data-k="tsumo" data-v="1">ツモ</button></span>
  <label for="c-han">翻（役とドラの合計）</label><select id="c-han" class="btn" style="width:230px;background:#140d2e">${HAN.map(h=>`<option value="${h[0]}">${h[1]}</option>`).join('')}</select>
  <label for="c-fu">符</label><select id="c-fu" class="btn" style="width:160px;background:#140d2e">${FU.map(f=>`<option value="${f}">${f}符</option>`).join('')}</select>
  <label for="c-honba">本場</label><select id="c-honba" class="btn" style="width:160px;background:#140d2e">${[...Array(10)].map((_,i)=>`<option value="${i}">${i}本場</option>`).join('')}</select></div>
  <div id="c-out" style="margin-top:14px;padding:12px 14px;border:1px solid var(--gold);border-radius:8px;line-height:1.8"></div>
  <h4>しくみ</h4><p style="font-size:13px;line-height:1.7;margin:4px 0">① 基本点 ＝ 符 × 2<sup>(翻＋2)</sup>　② 子は基本点×4、親は×6をロンで受け取る（100点単位に切り上げ）　③ ツモは全員で分けて払う（親はオール、子は親が2倍・子が1倍）　④ 基本点が2000以上、または5翻以上は<b>満貫</b>（基本点2000）。6〜7翻＝跳満(3000)、8〜10翻＝倍満(4000)、11〜12翻＝三倍満(6000)、13翻以上＝役満(8000)　⑤ 1本場ごとに、ロンは＋300点、ツモは1人あたり＋100点</p>
  <div class="row-btns"><button class="btn gold" id="c-close">閉じる</button></div>`,'sub');
  const q=s=>d.querySelector(s);
  const calc=()=>{
    const ym=String(st.han).startsWith('y')?+String(st.han)[1]:0,han=ym?0:+st.han,fu=+st.fu;
    const [base,name]=basePoints(han,fu,ym),p=payments(base,st.dealer,st.tsumo),n=+st.honba;
    const limit=ym||han>=5;q('#c-fu').disabled=!!limit;
    let t='';
    if(limit)t+=`基本点 ${base}（${name||'満貫'}）`;
    else{const raw=fu*Math.pow(2,han+2);t+=`基本点 ＝ ${fu} × 2<sup>${han+2}</sup> ＝ ${raw}${name?`　→ <b>${name}</b>（基本点${base}）`:''}`;}
    t+='<br>';
    if(!st.tsumo){const r=p.ron+300*n;t+=`<span style="font-size:22px;color:var(--gold)">${r.toLocaleString()}点</span>（ロン${n?`・${n}本場込み`:''}）`;}
    else if(st.dealer){const e=p.each+100*n;t+=`<span style="font-size:22px;color:var(--gold)">${e.toLocaleString()}点オール</span>（合計 ${(e*3).toLocaleString()}点）`;}
    else{const a=p.dealerPays+100*n,b=p.each+100*n;t+=`<span style="font-size:22px;color:var(--gold)">${b.toLocaleString()} ・ ${a.toLocaleString()}点</span>（子が ${b.toLocaleString()}点ずつ、親が ${a.toLocaleString()}点／合計 ${(a+b*2).toLocaleString()}点）`;}
    if(!limit){
      if(han===1&&(fu===20||fu===25))t+='<br><span style="font-size:12px;color:#f0a;">※1翻の20符・25符は実際には出ません</span>';
      else if(fu===20&&!st.tsumo)t+='<br><span style="font-size:12px;color:#f0a;">※20符はツモ和了り（平和）のときだけです</span>';
      else if(fu===25&&han<2)t+='<br><span style="font-size:12px;color:#f0a;">※25符は七対子（2翻以上）のときだけです</span>';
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
  const slot=(k,l)=>`<label for="m-${k}">${l}</label><span><input class="file" id="m-${k}" type="file" accept="audio/*"> <span id="ms-${k}" style="font-size:12px;color:var(--jade)">${Sound.has(k)?'読み込み済み':'内蔵曲'}</span> ${Sound.has(k)?`<button class="btn" data-del="${k}" style="padding:2px 10px;font-size:12px">内蔵曲に戻す</button>`:''}</span>`;
  const d=overlay(`<h2>設定</h2><div class="set">${range('bgm','音楽の音量')}${range('se','効果音の音量')}<label for="s-speed">CPUの速さ</label><select id="s-speed" class="btn" style="width:160px;background:#140d2e">${['ゆっくり','ふつう','はやい'].map((n,i)=>`<option value="${i}" ${cfg.speed===i?'selected':''}>${n}</option>`).join('')}</select>${chk('guide','数字ガイド','牌の左上に数字を表示')}${chk('twice','誤操作防止','2回クリックで捨てる')}</div>
  <h4>雀卓の見た目（背景はそのまま、卓の面だけ変わります）</h4><p>${FELTS.map((f,i)=>`<button class="sw ${cfg.felt===i?'on':''}" data-f="${i}" style="background:${f[1]}" aria-label="${f[0]}" title="${f[0]}"></button>`).join('')}${texture?`<button class="sw ${cfg.felt==='img'?'on':''}" data-f="img" style="background:url('${texture}') center/cover" aria-label="アップロード画像"></button>`:''}</p>
  <div class="set"><label for="s-tex">画像・GIFをアップロード</label><span><input class="file" id="s-tex" type="file" accept="image/*"> <span id="texmsg" style="font-size:12px"></span></span>${range('dim','画像の暗さ')}</div>
  <h4>音楽を差し替える（<a href="https://opentracks.com/" target="_blank" rel="noopener" style="color:var(--gold)">OpenTracks</a> などでダウンロードした mp3 を選択）</h4><div class="set">${slot('title','タイトル画面')}${slot('game','対局中')}${slot('riichi','リーチ中')}</div><div class="row-btns"><button class="btn gold" id="s-close">閉じる</button></div>`,'sub');
  for(const k of ['bgm','se','dim'])d.querySelector('#s-'+k).oninput=e=>{cfg[k]=+e.target.value;save();applyCfg();};
  d.querySelector('#s-se').onchange=()=>Sound.play('pon');
  d.querySelector('#s-speed').onchange=e=>{cfg.speed=+e.target.value;save();};
  for(const k of ['guide','twice'])d.querySelector('#s-'+k).onchange=e=>{cfg[k]=e.target.checked;save();applyCfg();};
  d.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{cfg.felt=b.dataset.f==='img'?'img':+b.dataset.f;save();applyCfg();openSettings();});
  d.querySelector('#s-tex').onchange=e=>{
    const f=e.target.files[0];if(!f)return;
    const fail=t=>{d.querySelector('#texmsg').textContent=t;};
    const use=(url,stored)=>{
      setTexture(url);cfg.felt='img';save();applyCfg();openSettings();
      put('texture',stored).then(ok=>{if(!ok)choose('<p>この画像は今回だけ使えます。ブラウザに保存できなかったため、次回は選び直してください。</p>',[['OK','gold']]);});
    };
    if(f.type==='image/gif'){
      if(f.size>15*1024*1024)return fail('GIFは15MBまでにしてください。');
      const url=URL.createObjectURL(f),im=new Image();
      im.onload=()=>use(url,f);im.onerror=()=>{URL.revokeObjectURL(url);fail('このGIFは読み込めませんでした。');};im.src=url;return;
    }
    const r=new FileReader();
    r.onload=()=>{const im=new Image();im.onload=()=>{
      const k=Math.min(1,1400/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,im.width*k);c.height=Math.max(1,im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      const url=c.toDataURL('image/jpeg',.88);use(url,url);
    };im.onerror=()=>fail('この画像は読み込めませんでした。JPG・PNG・GIFを選んでください。');im.src=r.result;};
    r.readAsDataURL(f);
  };
  for(const k of ['title','game','riichi'])d.querySelector('#m-'+k).onchange=async e=>{
    const f=e.target.files[0];if(!f)return;const m=d.querySelector('#ms-'+k);m.textContent='読み込み中…';
    try{await Sound.setFile(k,f);const ok=await put('bgm-'+k,f);openSettings();if(!ok)choose('<p>この曲は今回だけ使えます。ブラウザに保存できなかったため、次回は選び直してください。</p>',[['OK','gold']]);}
    catch(err){m.textContent='読み込めませんでした。mp3かwavを選んでください。';}
  };
  d.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{await Sound.setFile(b.dataset.del,null);await put('bgm-'+b.dataset.del,null);openSettings();});
  d.querySelector('#s-close').onclick=()=>{Sound.play('click');d.remove();};
}
const SHEET={
  '基本の形':()=>`<p><b>あがりの形は「3枚の組 × 4 ＋ ペア × 1」</b>の14枚です。さらに<b>役</b>が1つ以上必要です。</p><table><tr><th>順子（シュンツ）</th><td>${tl('234m')}</td><td>同じ種類の連続した数3枚。字牌ではできない。9-1-2はダメ。</td></tr><tr><th>刻子（コーツ）</th><td>${tl('777p')}</td><td>同じ牌3枚</td></tr><tr><th>雀頭（ジャントウ）</th><td>${tl('55s')}</td><td>同じ牌2枚（頭）</td></tr><tr><th>あがりの例</th><td colspan="2">${tl('234m 678m 345p 678s 55s')}</td></tr></table><h4>牌の種類</h4><table><tr><td>萬子（マンズ）</td><td>${tl('123456789m')}</td></tr><tr><td>筒子（ピンズ）</td><td>${tl('123456789p')}</td></tr><tr><td>索子（ソーズ）</td><td>${tl('123456789s')}</td></tr><tr><td>字牌（ジハイ）</td><td>${tl('1234z 567z')}</td></tr></table>`,
  'よく使う役':()=>`<table>${[['立直（リーチ）',1,'234m678m345p67s55p','鳴かずにテンパイして宣言（1000点を出す）'],['断幺九（タンヤオ）',1,'234m567m345p678s22p','2〜8だけ。鳴いてもOK'],['役牌',1,'555z','白・發・中、場の風、自分の風を3枚'],['門前清自摸和（ツモ）',1,'','鳴かずに自分で引いてあがる'],['平和（ピンフ）',1,'123m456p789s34m22p','順子4つ、頭は役牌以外、両側で待つ。鳴きNG'],['一盃口（イーペーコー）',1,'223344p','同じ順子2組。鳴きNG'],['三色同順',2,'234m234p234s','3種類で同じ並び（鳴くと1翻）'],['一気通貫',2,'123456789s','1〜9を同じ種類で（鳴くと1翻）'],['対々和（トイトイ）',2,'222m555p888s333z','刻子4つ'],['七対子（チートイツ）',2,'11m44m77p22s99s33z55z','ペア7組。鳴きNG'],['混一色（ホンイツ）',3,'123m456m789m111z22z','1種類＋字牌（鳴くと2翻）'],['清一色（チンイツ）',6,'123m234m456m789m99m','1種類だけ（鳴くと5翻）']].map(y=>`<tr><td><b>${y[0]}</b></td><td>${y[1]}翻</td><td>${y[2]?tl(y[2]):''}<div style="font-size:13px;color:var(--mute)">${y[3]}</div></td></tr>`).join('')}</table>`,
  '役満':()=>`<table>${[['国士無双','19m19p19s12345677z','1・9と字牌を全種類＋どれか1枚'],['四暗刻','222m555p888s333z66z','自力で集めた刻子4つ'],['大三元','555666777z23488m','白發中すべて刻子'],['字一色','111222333555z66z','字牌だけ'],['清老頭','111999m111999p11s','1と9だけ'],['緑一色','223344666s888s66z','緑だけの牌'],['九蓮宝燈','11123456789995m','同じ種類で1112345678999＋1枚'],['小四喜・大四喜','111222333z44z234m','風牌を集める']].map(y=>`<tr><td><b>${y[0]}</b></td><td>${tl(y[1])}<div style="font-size:13px;color:var(--mute)">${y[2]}</div></td></tr>`).join('')}</table><p>このほか、四槓子・天和・地和があります。</p>`,
  '点数と用語':()=>`<h4>点数の目安（子がロンした場合・30符）</h4><table><tr><td>1翻</td><td>1000点</td><td>2翻</td><td>2000点</td><td>3翻</td><td>3900点</td></tr><tr><td>4翻</td><td>7700点</td><td>満貫(5翻)</td><td>8000点</td><td>跳満(6-7)</td><td>12000点</td></tr><tr><td>倍満(8-10)</td><td>16000点</td><td>三倍満(11-12)</td><td>24000点</td><td>役満(13〜)</td><td>32000点</td></tr></table><p>親は約1.5倍。</p><h4>用語</h4><table>${[['ツモ','自分で引くこと。引いた牌であがるのもツモ'],['ロン','他の人の捨て牌であがること'],['テンパイ','あと1枚であがれる状態'],['ポン','同じ牌2枚があるとき、誰の捨て牌でももらって刻子にする'],['チー','左の人の捨て牌をもらって順子にする'],['カン','同じ牌4枚の組。ドラが増え、1枚多く引く'],['鳴き','ポン・チー・カン（他人の牌を使う）'],['フリテン','自分の待ち牌を自分で捨てていると、ロンできない'],['ドラ','表示牌の「次の牌」。1枚につき1翻。ドラだけでは役にならない'],['親','東の人。あがると点が多く、続けて親ができる'],['現物','リーチした人がすでに捨てた牌。その人には絶対に当たらない']].map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td></tr>`).join('')}</table><p style="font-size:12px;color:var(--mute)">このゲームのルール：赤ドラなし・喰いタンあり・同時ロンは捨てた人に近い順で1人・途中流局なし。</p>`
};
function openSheet(tab='基本の形'){
  document.querySelectorAll('.over.sub').forEach(e=>e.remove());
  const d=overlay(`<div class="tabs">${Object.keys(SHEET).map(k=>`<button class="btn ${k===tab?'on':''}" data-tab="${k}">${k}</button>`).join('')}<button class="btn" data-x style="margin-left:auto">閉じる ✕</button></div>${SHEET[tab]()}`,'sub');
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
