'use strict';
/*
  Multiplayer. The host's browser runs the game (host = seat 0); guests only send their choices.
  Messages travel through Firebase Realtime Database (anonymous auth). The room code is the room id.
  FbPeer/FbConn below imitate the small part of the PeerJS API that this file uses.
*/
const CODE_CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const PROTO=1;
/* ---------- Firebase transport ---------- */
const FB_CONFIG={
  apiKey:"AIzaSyB69-Zz4ZSvdWkj81DuD3YLMkVdqpIxRZ8",
  authDomain:"mahjong-7d714.firebaseapp.com",
  databaseURL:"https://mahjong-7d714-default-rtdb.firebaseio.com",
  projectId:"mahjong-7d714",
  appId:"1:228172357222:web:ae5ea71a965620d5f257a7"
};
const FB_VER='10.12.2';
let fbLoad=null,fbApp=null,fbUser=null;
function loadPeer(){
  if(window.firebase&&firebase.database)return Promise.resolve();
  return fbLoad||(fbLoad=(async()=>{
    for(const n of ['app','auth','database'])
      await new Promise((ok,ng)=>{
        const s=document.createElement('script');
        s.src='https://www.gstatic.com/firebasejs/'+FB_VER+'/firebase-'+n+'-compat.js';
        s.onload=ok;s.onerror=()=>ng({type:'script'});document.head.appendChild(s);
      });
  })().catch(e=>{fbLoad=null;throw e;}));
}
async function fbInit(){
  if(!fbApp)fbApp=firebase.apps.length?firebase.app():firebase.initializeApp(FB_CONFIG);
  if(!fbUser){
    try{fbUser=(await firebase.auth().signInAnonymously()).user;}
    catch(e){throw {type:'auth',code:e&&e.code};}
  }
  return firebase.database();
}
const fbErr=e=>e&&e.type?e:{type:e&&e.code==='PERMISSION_DENIED'?'perm':'network',code:e&&e.code,message:e&&e.message};
class Emitter{
  constructor(){this._h={};}
  on(n,f){(this._h[n]=this._h[n]||[]).push(f);return this;}
  emit(n,...a){(this._h[n]||[]).slice().forEach(f=>{try{f(...a);}catch(e){console.error(e);}});}
}
class FbConn extends Emitter{
  constructor(peer,remote,host){super();this.peer=peer;this.remote=remote;this.host=host;this.closed=false;}
  _push(obj){
    const p=this.peer,base='rooms/'+p.code;
    const r=this.host?p.db.ref(base+'/to/'+this.remote).push({m:JSON.stringify(obj)})
                     :p.db.ref(base+'/from').push({u:p.cid,m:JSON.stringify(obj)});
    r.catch(e=>this.emit('error',fbErr(e)));
  }
  send(obj){if(!this.closed)this._push(obj);}
  close(){
    if(this.closed)return;
    if(this.host)this._push({__fb:'close'});
    else this.peer._leaveRoom();
    this._closed();
  }
  _closed(){
    if(this.closed)return;this.closed=true;
    if(this.host)this.peer.conns.delete(this.remote);
    this.emit('close');
  }
}
class FbPeer extends Emitter{
  constructor(id){
    super();this.id=id;this.destroyed=false;this.owned=false;this.conns=new Map();this.offs=[];
    this.cid=null;this.code=null;this.db=null;
    this._boot(id);
  }
  _err(e){if(!this.destroyed)this.emit('error',fbErr(e));}
  _watch(ref,type,fn){const h=ref.on(type,fn,e=>this._err(e));this.offs.push(()=>ref.off(type,h));}
  async _boot(id){
    try{
      this.db=await fbInit();
      if(this.destroyed)return;
      this.cid=fbUser.uid+'_'+Math.random().toString(36).slice(2,8);
      if(!id){this.emit('open',this.cid);return;}
      this.code=id.replace(/^hjmj-/,'');
      const base='rooms/'+this.code;
      const r=await this.db.ref(base+'/host').transaction(cur=>cur===null?fbUser.uid:undefined);
      if(this.destroyed)return;
      if(!r.committed){this.emit('error',{type:'unavailable-id'});return;}
      this.owned=true;
      this.db.ref(base).onDisconnect().remove();
      this._watch(this.db.ref(base+'/from'),'child_added',s=>this._hostIn(s));
      this._watch(this.db.ref(base+'/pres'),'child_removed',s=>{const c=this.conns.get(s.key);if(c)c._closed();});
      this.emit('open',id);
    }catch(e){this._err(e);}
  }
  _hostIn(s){
    const v=s.val();s.ref.remove().catch(()=>{});
    if(!v||typeof v.m!=='string'||typeof v.u!=='string')return;
    let msg;try{msg=JSON.parse(v.m);}catch(e){return;}
    let c=this.conns.get(v.u);
    if(!c){
      if(!msg||msg.t!=='hello')return;
      c=new FbConn(this,v.u,true);this.conns.set(v.u,c);this.emit('connection',c);
    }
    if(!c.closed)c.emit('data',msg);
  }
  connect(id){
    const c=new FbConn(this,null,false);
    this._join(id,c);
    return c;
  }
  async _join(id,c){
    try{
      this.code=id.replace(/^hjmj-/,'');
      const base='rooms/'+this.code,db=this.db;
      const h=await db.ref(base+'/host').once('value');
      if(this.destroyed)return;
      if(!h.exists()){this.emit('error',{type:'peer-unavailable'});return;}
      const pres=db.ref(base+'/pres/'+this.cid);
      await pres.set(true);pres.onDisconnect().remove();
      const to=db.ref(base+'/to/'+this.cid);
      to.onDisconnect().remove();
      this._watch(to,'child_added',s=>{
        const v=s.val();s.ref.remove().catch(()=>{});
        if(!v||typeof v.m!=='string')return;
        let msg;try{msg=JSON.parse(v.m);}catch(e){return;}
        if(msg&&msg.__fb==='close'){c._closed();return;}
        c.emit('data',msg);
      });
      this._watch(db.ref(base+'/host'),'value',s=>{if(!s.exists())c._closed();});
      c.emit('open');
    }catch(e){this._err(e);}
  }
  _leaveRoom(){
    if(!this.db||!this.code||this.id)return;
    const base='rooms/'+this.code+'/';
    this.db.ref(base+'pres/'+this.cid).remove().catch(()=>{});
    this.db.ref(base+'to/'+this.cid).remove().catch(()=>{});
  }
  destroy(){
    if(this.destroyed)return;
    this.destroyed=true;
    this.offs.forEach(f=>{try{f();}catch(e){}});
    if(this.id){if(this.owned&&this.db)this.db.ref('rooms/'+this.code).remove().catch(()=>{});}
    else this._leaveRoom();
    this.conns.forEach(c=>c._closed());
  }
}
const newCode=()=>Array.from({length:5},()=>CODE_CH[Math.floor(Math.random()*CODE_CH.length)]).join('');
const cleanName=s=>String(s==null?'':s).replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,8);
const rot=(a,v)=>[0,1,2,3].map(i=>a[(i+v)%4]);   /* real-seat array -> view of seat v */
const vs=(s,v)=>(s-v+4)%4;                        /* real seat -> view seat */
const ROUNDS={1:tr('1局','Single round'),4:tr('東風戦','East-only'),8:tr('半荘戦','East-South')};

function openPeer(id){
  return new Promise((ok,ng)=>{
    let done=false;
    const p=new FbPeer(id);
    const to=setTimeout(()=>{if(done)return;done=true;try{p.destroy();}catch(e){}ng({type:'timeout'});},30000);
    p.on('open',()=>{if(done)return;done=true;clearTimeout(to);ok(p);});
    p.on('error',e=>{if(done)return;done=true;clearTimeout(to);try{p.destroy();}catch(_){}ng(e);});
  });
}
function errText(e){
  const t=e&&e.type;
  if(t==='script')return tr('通信用ライブラリ（Firebase）を読み込めませんでした。インターネットにつながっているか確認してください。','Could not load the networking library (Firebase). Please check your internet connection.');
  if(t==='p2p')return tr('部屋に入れませんでした。ホストの画面（ロビー）が開いたままか確認してください。','Could not join the room. Make sure the host still has the lobby open.');
  if(t==='auth')return tr('Firebaseの「匿名ログイン」が有効になっていません。設定を確認してください。','Firebase Anonymous sign-in is not enabled. Please check the settings.');
  if(t==='perm')return tr('Firebaseのルールで拒否されました。データベースのルール設定を確認してください。','Denied by the Firebase rules. Please check the database rules.');
  if(t==='timeout')return tr('サーバーからの返事がありません。ネットワークを確認して、もう一度試してください。','No response from the server. Check your network and try again.');
  if(t==='peer-unavailable')return tr('この部屋コードの部屋が見つかりません。コードを確認してください。','No room found for this code. Please check the code.');
  if(t==='full')return e.why;
  if(t==='unavailable-id')return tr('部屋コードを作れませんでした。もう一度試してください。','Could not create a room code. Please try again.');
  return tr('接続できませんでした。（'+(t||(e&&e.message)||'不明')+'）','Could not connect. ('+(t||(e&&e.message)||'unknown')+')');
}

/* ---------- dialogs ---------- */
function formDialog(title,body,okLabel,onOk){
  const d=overlay(`<h2>${title}</h2>${body}<p class="msg" id="mp-msg"></p><div class="row-btns"><button class="btn" data-c="0">${tr('やめる','Cancel')}</button><button class="btn gold" data-c="1">${okLabel}</button></div>`,'form');
  const msg=t=>{d.querySelector('#mp-msg').textContent=t;};
  const ok=d.querySelector('[data-c="1"]');
  d.querySelector('[data-c="0"]').onclick=()=>{Sound.play('click');d.remove();};
  const go=async()=>{
    ok.disabled=true;msg('');
    try{if(await onOk(d,msg)){d.remove();return;}}catch(e){msg(errText(e));}
    ok.disabled=false;
  };
  ok.onclick=()=>{Sound.play('click');go();};
  d.querySelectorAll('input').forEach(i=>i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go();}});
  d.onkeydown=e=>{if(e.key==='Escape')d.remove();};
  return d;
}
function hostRoom(){
  Sound.init();
  const d=formDialog(tr('部屋をつくる','Create a room'),tr(`<div class="set"><label for="mp-name">なまえ</label><input id="mp-name" class="txt" maxlength="8" value="${esc(cfg.name||'')}" placeholder="ホスト"></div><p style="color:var(--mute);font-size:13px">部屋コードができます。友だちに伝えて、入ってもらいましょう。<br>あなたのブラウザが対局を進めるので、対局中はこのページを閉じないでください。</p>`,`<div class="set"><label for="mp-name">Name</label><input id="mp-name" class="txt" maxlength="8" value="${esc(cfg.name||'')}" placeholder="Host"></div><p style="color:var(--mute);font-size:13px">You'll get a room code. Share it with your friends so they can join.<br>Your browser runs the game, so keep this page open while playing.</p>`),tr('作成','Create'),async(d,msg)=>{
    const name=cleanName(d.querySelector('#mp-name').value)||tr('ホスト','Host');cfg.name=name;save();
    msg(tr('接続中…','Connecting…'));await createRoom(name);renderLobby();return true;
  });
  d.querySelector('#mp-name').focus();
}
function joinRoom(pre){
  Sound.init();
  const d=formDialog(tr('部屋に入る','Join a room'),`<div class="set"><label for="mp-name">${tr('なまえ','Name')}</label><input id="mp-name" class="txt" maxlength="8" value="${esc(cfg.name||'')}" placeholder="${tr('プレイヤー','Player')}"><label for="mp-code">${tr('部屋コード','Room code')}</label><input id="mp-code" class="txt" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(pre||'')}" style="letter-spacing:.2em;font-weight:700"></div>`,tr('参加','Join'),async(d,msg)=>{
    const code=d.querySelector('#mp-code').value.toUpperCase().replace(/[^A-Z0-9]/g,'');
    if(code.length!==5){msg(tr('部屋コードは5文字です。','The room code is 5 characters.'));return false;}
    const name=cleanName(d.querySelector('#mp-name').value)||tr('プレイヤー','Player');cfg.name=name;save();
    msg(tr('接続中…','Connecting…'));await joinNet(code,name);return true;
  });
  d.querySelector(pre?'#mp-name':'#mp-code').focus();
}

/* ---------- host ---------- */
async function createRoom(name){
  await loadPeer();
  let peer=null,code='';
  for(let i=0;i<5&&!peer;i++){code=newCode();try{peer=await openPeer('hjmj-'+code);}catch(e){if(!e||e.type!=='unavailable-id')throw e;}}
  if(!peer)throw {type:'unavailable-id'};
  const m={role:'host',peer,code,seats:[{name,conn:null},null,null,null],rounds:[1,4,8].includes(cfg.rounds)?cfg.rounds:4,level:cfg.level||2,hints:true,playing:false,askId:0,pend:{},acks:{},
    names(){return this.seats.map((x,s)=>x?x.name:'CPU-'+(s+1));}};
  mp=m;
  peer.on('connection',conn=>{
    conn.on('data',msg=>hostMsg(m,conn,msg));
    conn.on('close',()=>hostGone(m,conn));
    conn.on('error',()=>hostGone(m,conn));
  });
}
const isRemote=s=>!!(mp&&mp.role==='host'&&mp.seats[s]&&mp.seats[s].conn);
function sendLobby(){
  const m=mp;if(!m||m.role!=='host')return;
  const names=m.names(),hum=m.seats.map(Boolean);
  m.seats.forEach((st,s)=>{if(st&&st.conn)st.conn.send({t:'lobby',seat:s,names,hum,rounds:m.rounds,level:m.level,hints:m.hints});});
}
function hostMsg(m,conn,msg){
  if(mp!==m||!msg||typeof msg!=='object')return;
  if(msg.t==='hello'){
    if(conn._seat!=null)return;
    const free=[1,2,3].find(i=>!m.seats[i]);
    if(msg.v!==PROTO||m.playing||free==null){
      conn.send({t:'full',w:msg.v!==PROTO?'ver':m.playing?'playing':'full',why:msg.v!==PROTO?'ゲームのバージョンが違います。ページを再読み込みしてください。':m.playing?'この部屋は対局中です。':'この部屋は満員です。'});
      setTimeout(()=>{try{conn.close();}catch(e){}},400);return;
    }
    conn._seat=free;m.seats[free]={name:cleanName(msg.name)||tr('プレイヤー','Player')+(free+1),conn};
    Sound.play('coin');sendLobby();renderLobby();
  }else if(conn._seat!=null&&m.seats[conn._seat]&&m.seats[conn._seat].conn===conn){
    const s=conn._seat;
    if(msg.t==='act'){const p=m.pend[s];if(p&&p.id===msg.id)p.resolve(cleanAct(p.kind,msg.a,p.o));}
    else if(msg.t==='ack'){const f=m.acks[s];if(f){delete m.acks[s];f();}}
    else if(msg.t==='leave')hostGone(m,conn);
  }
}
function hostGone(m,conn){
  if(mp!==m)return;
  const s=conn._seat;if(s==null||!m.seats[s]||m.seats[s].conn!==conn)return;
  const name=m.seats[s].name;m.seats[s]=null;conn._seat=null;
  const f=m.acks[s];if(f){delete m.acks[s];f();}
  if(m.playing){
    setWho(m.names());
    const p=m.pend[s];
    if(p){const a=p.kind==='turn'?AI.turn(G,s,p.o,level):AI.call(G,s,p.o,level);p.resolve(cleanAct(p.kind,a,p.o));}
    log(tr(`<b>${esc(name)}</b> がぬけました（CPUが交代）`,`<b>${esc(name)}</b> left (a CPU took over)`));render();
  }else{sendLobby();renderLobby();}
  try{conn.close();}catch(e){}
}
/* never trust a guest's answer: only accept what the engine offered */
function cleanAct(kind,a,o){
  a=a&&typeof a==='object'?a:{};
  const t=Number.isInteger(a.tile)?a.tile:null;
  if(kind==='turn'){
    if(a.type==='tsumo'&&o.tsumo)return {type:'tsumo'};
    if(a.type==='riichi'&&o.riichi.includes(t))return {type:'riichi',tile:t};
    if(a.type==='ankan'&&o.ankan.includes(t))return {type:'ankan',tile:t};
    if(a.type==='kakan'&&o.kakan.includes(t))return {type:'kakan',tile:t};
    if(a.type==='discard'&&o.discards.includes(t))return {type:'discard',tile:t};
    return {type:'discard',tile:o.drawn!=null&&o.discards.includes(o.drawn)?o.drawn:o.discards[0]};
  }
  if(a.type==='ron'&&o.ron)return {type:'ron'};
  if(a.type==='pon'&&o.pon)return {type:'pon'};
  if(a.type==='kan'&&o.kan)return {type:'kan'};
  if(a.type==='chi'&&Number.isInteger(a.index)&&o.chi[a.index])return {type:'chi',index:a.index};
  return {type:'pass'};
}
/* what a player may see: their own seat at the bottom, other hands hidden */
function snap(g,v){
  const R=i=>(i+v)%4;
  const p=[0,1,2,3].map(i=>{
    const q=g.p[R(i)],me=i===0;
    return {hand:me?q.hand.slice():q.hand.map(()=>0),drawn:me?q.drawn:(q.drawn!=null?0:null),
      melds:q.melds.map(m=>({type:m.type,tiles:m.tiles.slice(),from:vs(m.from,v)})),
      river:q.river.map(r=>({t:r.t,riichi:r.riichi,tsumogiri:r.tsumogiri,called:r.called})),
      discarded:[...q.discarded],riichi:q.riichi,double:q.double,ippatsu:q.ippatsu,temp:q.temp,rfuri:q.rfuri};
  });
  return {p,scores:rot(g.scores,v),wall:g.wall.length,dora:g.dora.slice(),kyoku:g.kyoku,dealer:vs(g.dealer,v),honba:g.honba,sticks:g.sticks,
    turnSeat:vs(g.turnSeat,v),last:g.lastDiscard?{s:vs(g.lastDiscard.s,v),t:g.lastDiscard.t}:null,names:rot(mp.names(),v)};
}
function viewRes(res,v){
  const o=JSON.parse(JSON.stringify(res));
  o.delta=rot(o.delta,v);
  if(o.type==='win'){o.s=vs(o.s,v);if(o.from!=null)o.from=vs(o.from,v);o.melds.forEach(m=>{m.from=vs(m.from,v);});}
  else{o.ten=rot(o.ten,v);o.hands=rot(o.hands,v).map((h,i)=>o.ten[i]?h:null);}
  return o;
}
function viewOpts(kind,o,v){const c=JSON.parse(JSON.stringify(o));if(kind==='call')c.from=vs(c.from,v);return c;}
function netAsk(kind,s,o,g){
  const m=mp,st=m.seats[s];
  return new Promise(ok=>{
    const id=++m.askId;
    m.pend[s]={id,kind,o,resolve:a=>{delete m.pend[s];ok(a);}};
    st.conn.send({t:'ask',id,kind,o:viewOpts(kind,o,s),snap:snap(g,s)});
  });
}
function netHostEvent(n,d,g){
  const m=mp,acks=[];
  m.seats.forEach((st,s)=>{
    if(!st||!st.conn)return;
    const dd=n==='result'?{res:viewRes(d.res,s),over:d.over}:Object.assign({},d);
    if(d.s!=null)dd.s=vs(d.s,s);
    if(n==='draw'&&d.s!==s)dd.t=null;
    st.conn.send({t:'ev',n,d:dd,snap:snap(g,s)});
    if(n==='result')acks.push(new Promise(ok=>{m.acks[s]=ok;}));
  });
  return Promise.all(acks);
}
async function netEvent(n,d,g){
  if(mp&&mp.role==='host'&&g===G){
    const acks=netHostEvent(n,d,g);
    await uiEvent(n,d,g);
    if(n==='result'){await acks;if(d.over)mpToLobby();}
    return;
  }
  return uiEvent(n,d,g);
}
function mpStart(){
  const m=mp;if(!m||m.role!=='host'||m.seats.filter(Boolean).length<2)return;
  m.playing=true;level=m.level;
  quit();showGame();setWho(m.names());
  m.seats.forEach(st=>{if(st&&st.conn)st.conn.send({t:'start',hints:m.hints});});
  G=new Game(io,{rounds:m.rounds});G.play().catch(swallow);
}

/* ---------- guest ---------- */
class Mirror{
  constructor(){this.dead=false;this.rnd=Math.random;this.p=[];this.scores=[0,0,0,0];this.wall=[];this.dora=[];this.turnSeat=0;this.lastDiscard=null;this.honba=0;this.sticks=0;this.kyoku=0;this._dealer=0;}
  apply(s){
    this.p=s.p.map(x=>Object.assign({},x,{discarded:new Set(x.discarded)}));
    this.scores=s.scores;this.wall=new Array(s.wall).fill(0);this.dora=s.dora;this.kyoku=s.kyoku;this._dealer=s.dealer;
    this.honba=s.honba;this.sticks=s.sticks;this.turnSeat=s.turnSeat;this.lastDiscard=s.last;
  }
  get dealer(){return this._dealer;}
  get roundWind(){return 27+Math.floor(this.kyoku/4);}
  seatWind(s){return 27+(s-this._dealer+4)%4;}
  roundName(){return tr(['東','南'][Math.floor(this.kyoku/4)]+(this.kyoku%4+1)+'局',['East ','South '][Math.floor(this.kyoku/4)]+(this.kyoku%4+1));}
}
Mirror.prototype.waits=Game.prototype.waits;
Mirror.prototype.furiten=Game.prototype.furiten;

async function joinNet(code,name){
  await loadPeer();
  const peer=await openPeer(null);
  return new Promise((ok,ng)=>{
    let joined=false,failed=false;
    const fail=e=>{if(joined||failed)return;failed=true;clearTimeout(to);try{peer.destroy();}catch(_){}ng(e);};
    const to=setTimeout(()=>fail({type:'p2p'}),25000);
    const conn=peer.connect('hjmj-'+code,{serialization:'json',reliable:true});
    const m={role:'guest',peer,conn,code,seat:-1,names:[],hum:[],rounds:4,level:2,hints:true,playing:false,q:Promise.resolve()};
    peer.on('error',e=>{if(!joined)fail(e);});
    conn.on('open',()=>conn.send({t:'hello',v:PROTO,name}));
    conn.on('data',msg=>{
      if(!msg||typeof msg!=='object')return;
      if(!joined){
        if(msg.t==='full'){fail({type:'full',why:msg.w==='ver'?tr('ゲームのバージョンが違います。ページを再読み込みしてください。','Game version mismatch. Please reload the page.'):msg.w==='playing'?tr('この部屋は対局中です。','This room is already in a game.'):msg.w==='full'?tr('この部屋は満員です。','This room is full.'):String(msg.why||tr('入れませんでした。','Could not join.'))});return;}
        if(msg.t!=='lobby'||failed)return;
        joined=true;clearTimeout(to);mp=m;ok();
      }
      if(mp===m)guestMsg(m,msg);
    });
    conn.on('close',()=>{if(!joined)fail({type:'peer-unavailable'});else if(mp===m)netLost(tr('ホストとの接続が切れました。','Lost connection to the host.'));});
    conn.on('error',()=>{if(joined&&mp===m)netLost(tr('ホストとの接続が切れました。','Lost connection to the host.'));});
  });
}
function enqueue(m,fn){m.q=m.q.then(fn).catch(e=>{if(!(e instanceof Abort))console.error(e);});}
function guestMsg(m,msg){
  switch(msg.t){
    case 'lobby':
      m.seat=msg.seat;m.names=msg.names;m.hum=msg.hum;m.rounds=msg.rounds;m.level=msg.level;m.hints=msg.hints;renderLobby();break;
    case 'start':
      m.playing=true;m.hints=msg.hints;m.q=Promise.resolve();quit();G=new Mirror();showGame();break;
    case 'ev':enqueue(m,()=>guestEv(m,msg));break;
    case 'ask':enqueue(m,()=>guestAsk(m,msg));break;
    case 'bye':netLost(tr('ホストが部屋をとじました。','The host closed the room.'));break;
  }
}
async function guestEv(m,msg){
  const g=G;if(mp!==m||!(g instanceof Mirror)||g.dead)return;
  g.apply(msg.snap);setWho(msg.snap.names);
  await uiEvent(msg.n,msg.d,g);
  if(msg.n==='result'&&mp===m&&G===g){m.conn.send({t:'ack'});if(msg.d.over)mpToLobby();}
}
async function guestAsk(m,msg){
  const g=G;if(mp!==m||!(g instanceof Mirror)||g.dead)return;
  g.apply(msg.snap);setWho(msg.snap.names);
  let a;
  if(msg.kind==='call'&&cfg.nocall&&!msg.o.ron)a={type:'pass'};
  else{if(msg.kind==='call')Sound.play('ok');a=await ask(msg.kind,g,0,msg.o);}
  if(mp===m&&G===g)m.conn.send({t:'act',id:msg.id,a});
}
function netLost(text){toTitle();choose(`<h2>${text}</h2>`,[['OK','gold']]);}

/* ---------- leaving / lobby ---------- */
function netLeave(){
  const m=mp;mp=null;
  if(!m)return;
  try{
    if(m.role==='host')m.seats.forEach(st=>{if(st&&st.conn){try{st.conn.send({t:'bye'});}catch(e){}setTimeout(()=>{try{st.conn.close();}catch(e){}},200);}});
    else{try{m.conn.send({t:'leave'});}catch(e){}}
  }catch(e){}
  setTimeout(()=>{try{m.peer.destroy();}catch(e){}},500);
  document.querySelectorAll('.over.room,.over.form').forEach(e=>e.remove());
  hideWait();resetWho();
}
function mpToLobby(){
  const m=mp;if(!m)return;
  quit();m.playing=false;
  $('#game').hidden=true;$('#sheetBtn').hidden=true;$('#title').hidden=false;mainMenu();Sound.music('title');
  if(m.role==='host')sendLobby();
  renderLobby();
}
function renderLobby(){
  document.querySelectorAll('.over.room').forEach(e=>e.remove());
  const m=mp;if(!m||!$('#game').hidden)return;
  const host=m.role==='host',names=host?m.names():m.names,hum=host?m.seats.map(Boolean):m.hum;
  const n=hum.filter(Boolean).length;
  const rows=[0,1,2,3].map(i=>`<tr><td>${tr('席','Seat ')}${i+1}</td><td><b>${hum[i]?esc(names[i]):'<span style="color:var(--mute)">CPU</span>'}</b>${i===0?' <small>'+tr('（ホスト）','(host)')+'</small>':''}${!host&&i===m.seat?' <small>'+tr('（あなた）','(you)')+'</small>':''}</td><td>${hum[i]?tr('参加中','Joined'):'CPU'+tr('（','(')+LEVELS[m.level][0]+tr('）',')')}</td></tr>`).join('');
  const opt=(items,cur,k)=>items.map(([v,l])=>`<button class="btn ${cur===v?'on':''}" data-${k}="${v}" style="padding:6px 12px;font-size:13px">${l}</button>`).join(' ');
  const settings=host
    ?`<div class="set" style="margin-top:10px"><span>${tr('対局の長さ','Round length')}</span><span>${opt([[1,ROUNDS[1]],[4,ROUNDS[4]],[8,ROUNDS[8]]],m.rounds,'rr')}</span><span>${tr('CPUの強さ','CPU strength')}</span><span>${opt([[1,LEVELS[1][0]],[2,LEVELS[2][0]],[3,LEVELS[3][0]]],m.level,'lv')} <small style="color:var(--mute)">${tr('人数が足りない席を埋めます','Fills empty seats')}</small></span><span>${tr('ヒント','Hints')}</span><span>${opt([[true,tr('あり','On')],[false,tr('なし','Off')]],m.hints,'hn')}</span></div>`
    :`<p style="color:var(--mute)">${tr('対局の長さ','Round length')}${tr('：',': ')}${ROUNDS[m.rounds]||m.rounds}${tr('　','  ')}${tr('CPUの強さ','CPU strength')}${tr('：',': ')}${LEVELS[m.level][0]}${tr('　','  ')}${tr('ヒント','Hints')}${tr('：',': ')}${m.hints?tr('あり','On'):tr('なし','Off')}</p>`;
  const d=overlay(`<h2>${host?tr('部屋','Room'):tr('部屋に参加中','In room')}</h2>
    <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap"><div style="color:var(--mute)">${tr('部屋コード','Room code')}</div><div class="code" id="r-code">${m.code}</div>${host?'<button class="btn" id="r-copy">'+tr('コードをコピー','Copy code')+'</button><button class="btn" id="r-link">'+tr('リンクをコピー','Copy link')+'</button>':''}</div>
    <p style="color:var(--mute);font-size:13px">${host?tr('友だちは「遊ぶ」→「部屋に入る」でこのコードを入力します。2人以上そろったら始められます。','Friends enter this code under Play → Join a room. You can start once 2 or more players are in.'):tr('ホストが始めるのを待っています。','Waiting for the host to start.')}</p>
    <table>${rows}</table>${settings}
    <div class="row-btns"><span style="margin-right:auto;color:var(--mute)">${tr('参加者','Players')} ${n}/4</span><button class="btn" id="r-leave">${host?tr('部屋をとじる','Close room'):tr('ぬける','Leave')}</button>${host?`<button class="btn gold" id="r-start" ${n<2?'disabled':''}>${n<2?tr('もう1人待っています','Waiting for 1 more'):tr('対局を始める','Start game')}</button>`:''}</div>`,'room');
  d.querySelector('#r-leave').onclick=()=>{Sound.play('click');toTitle();};
  if(!host)return;
  const copy=(btn,text)=>{
    const done=()=>{const o=btn.textContent;btn.textContent=tr('コピーしました','Copied!');setTimeout(()=>{if(btn.isConnected)btn.textContent=o;},1500);};
    try{navigator.clipboard.writeText(text).then(done,()=>{});}catch(e){}
  };
  d.querySelector('#r-copy').onclick=e=>copy(e.currentTarget,m.code);
  d.querySelector('#r-link').onclick=e=>copy(e.currentTarget,location.origin+location.pathname+'?room='+m.code);
  d.querySelectorAll('[data-rr]').forEach(b=>b.onclick=()=>{m.rounds=+b.dataset.rr;cfg.rounds=m.rounds;save();sendLobby();renderLobby();});
  d.querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{m.level=+b.dataset.lv;cfg.level=m.level;save();sendLobby();renderLobby();});
  d.querySelectorAll('[data-hn]').forEach(b=>b.onclick=()=>{m.hints=b.dataset.hn==='true';sendLobby();renderLobby();});
  d.querySelector('#r-start').onclick=()=>{Sound.play('pon');mpStart();};
}
/* a shared link opens the join dialog with the code filled in */
{
  const r=(new URLSearchParams(location.search).get('room')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
  if(r.length===5)setTimeout(()=>joinRoom(r),500);
}
