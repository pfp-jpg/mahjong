'use strict';
const _tr=typeof tr==='function'?tr:(ja,en)=>ja;
const NAMES_JA=(()=>{const n=[];for(const s of ['萬','筒','索'])for(let i=1;i<=9;i++)n.push(i+s);return n.concat(['東','南','西','北','白','發','中']);})();
const NAMES=(()=>{const n=[];for(const s of [_tr('萬','Characters'),_tr('筒','Circles'),_tr('索','Bamboo')])for(let i=1;i<=9;i++)n.push(_tr(i+s,i+' '+s));return n.concat([_tr('東','East'),_tr('南','South'),_tr('西','West'),_tr('北','North'),_tr('白','White Dragon'),_tr('發','Green Dragon'),_tr('中','Red Dragon')]);})();
/* yn(ja,en): yaku name for display; yakuKey(displayed) returns the stable Japanese key (e.g. for lookups/prefix checks) */
const _YK={};
function yn(ja,en){const d=_tr(ja,en);_YK[d]=ja;return d;}
const yakuKey=n=>_YK[n]||n;
const isHonor=t=>t>=27, isTerm=t=>t<27&&(t%9===0||t%9===8), isYao=t=>isHonor(t)||isTerm(t);
const countsOf=a=>{const c=new Array(34).fill(0);for(const t of a)c[t]++;return c;};
const doraFrom=i=>i<27?Math.floor(i/9)*9+(i%9+1)%9:i<31?27+(i-27+1)%4:31+(i-31+1)%3;

/* ---- shanten ---- */
const SUITMEMO=new Map();
/* for one suit: best[pair*5+sets] = most partial blocks (-1 = impossible) */
function suitOpts(c,from,len,seqOk){
  const k=c.slice(from,from+len),key=(seqOk?'s':'h')+k.join('');
  let r=SUITMEMO.get(key);if(r)return r;
  r=new Array(10).fill(-1);
  (function rec(i,sets,part,pair){
    while(i<len&&!k[i])i++;
    if(i>=len){const x=pair*5+Math.min(sets,4);if(part>r[x])r[x]=part;return;}
    const seq=seqOk&&i<len-2,nx=seqOk&&i<len-1;
    if(k[i]>=3){k[i]-=3;rec(i,sets+1,part,pair);k[i]+=3;}
    if(seq&&k[i+1]&&k[i+2]){k[i]--;k[i+1]--;k[i+2]--;rec(i,sets+1,part,pair);k[i]++;k[i+1]++;k[i+2]++;}
    if(k[i]>=2){k[i]-=2;if(!pair)rec(i,sets,part,1);rec(i,sets,part+1,pair);k[i]+=2;}
    if(nx&&k[i+1]){k[i]--;k[i+1]--;rec(i,sets,part+1,pair);k[i]++;k[i+1]++;}
    if(seq&&k[i+2]){k[i]--;k[i+2]--;rec(i,sets,part+1,pair);k[i]++;k[i+2]++;}
    const v=k[i];k[i]=0;rec(i+1,sets,part,pair);k[i]=v;
  })(0,0,0,0);
  SUITMEMO.set(key,r);return r;
}
function shStandard(c,melds){
  let acc=new Array(10).fill(-1);acc[0]=0;
  for(const [from,len,sq] of [[0,9,true],[9,9,true],[18,9,true],[27,7,false]]){
    const o=suitOpts(c,from,len,sq),nxt=new Array(10).fill(-1);
    for(let a=0;a<10;a++){if(acc[a]<0)continue;for(let b=0;b<10;b++){if(o[b]<0||(a>=5&&b>=5))continue;
      const pair=(a>=5||b>=5)?1:0,x=pair*5+Math.min(4,a%5+b%5);if(acc[a]+o[b]>nxt[x])nxt[x]=acc[a]+o[b];}}
    acc=nxt;
  }
  let best=8;
  for(let x=0;x<10;x++){if(acc[x]<0)continue;const sets=Math.min(4,melds+x%5),v=8-2*sets-Math.min(acc[x],4-sets)-(x>=5?1:0);if(v<best)best=v;}
  return best;
}
function shChiitoi(c){let p=0,k=0;for(let i=0;i<34;i++){if(c[i])k++;if(c[i]>=2)p++;}return 6-p+Math.max(0,7-k);}
function shKokushi(c){let k=0,p=0;for(let i=0;i<34;i++)if(isYao(i)&&c[i]){k++;if(c[i]>1)p=1;}return 13-k-p;}
function shanten(hand,nMelds){
  const c=countsOf(hand);let s=shStandard(c,nMelds);
  if(!nMelds)s=Math.min(s,shChiitoi(c),shKokushi(c));return s;
}
function waitsOf(hand,melds){
  const c=countsOf(hand),own=c.slice();
  for(const m of melds)for(const t of m.tiles)own[t]++;
  const w=[];
  for(let t=0;t<34;t++){if(own[t]>=4)continue;if(shanten([...hand,t],melds.length)===-1)w.push(t);}
  return w;
}

/* ---- decomposition / scoring ---- */
function decompose(c){
  const out=[];
  for(let p=0;p<34;p++){
    if(c[p]<2)continue;c[p]-=2;
    const g=[];
    (function rec(i){
      while(i<34&&!c[i])i++;
      if(i>=34){out.push({pair:p,groups:g.slice()});return;}
      if(c[i]>=3){c[i]-=3;g.push({k:'tri',t:i});rec(i);g.pop();c[i]+=3;}
      if(i<27&&i%9<7&&c[i+1]&&c[i+2]){c[i]--;c[i+1]--;c[i+2]--;g.push({k:'seq',t:i});rec(i);g.pop();c[i]++;c[i+1]++;c[i+2]++;}
    })(0);
    c[p]+=2;
  }
  return out;
}
function basePoints(han,fu,ym){
  if(ym)return [8000*ym,ym>1?_tr(ym+'倍役満',ym===2?'Double Yakuman':ym===3?'Triple Yakuman':ym+'x Yakuman'):_tr('役満','Yakuman')];
  if(han>=13)return [8000,_tr('数え役満','Kazoe Yakuman')];
  if(han>=11)return [6000,_tr('三倍満','Sanbaiman')];
  if(han>=8)return [4000,_tr('倍満','Baiman')];
  if(han>=6)return [3000,_tr('跳満','Haneman')];
  const b=fu*Math.pow(2,han+2);
  if(han>=5||b>=2000)return [2000,_tr('満貫','Mangan')];
  return [b,''];
}
const up100=x=>Math.ceil(x/100)*100;
function payments(base,dealer,tsumo){
  if(!tsumo){const r=up100(base*(dealer?6:4));return {ron:r,total:r};}
  if(dealer){const e=up100(base*2);return {each:e,total:e*3};}
  const d=up100(base*2),n=up100(base);return {dealerPays:d,each:n,total:d+n*2};
}
/* hand: concealed tiles INCLUDING win tile */
function evaluate(hand,melds,win,x){
  const c=countsOf(hand);
  const menzen=melds.every(m=>m.type==='ankan');
  const all=hand.concat(...melds.map(m=>m.tiles));
  const results=[];
  const common=[],ym=[];
  if(x.tenhou)ym.push([yn('天和','Tenhou (Heavenly Hand)'),1]);
  if(x.chiihou)ym.push([yn('地和','Chiihou (Earthly Hand)'),1]);
  if(x.double)common.push([yn('ダブル立直','Double Riichi'),2]);else if(x.riichi)common.push([yn('立直','Riichi'),1]);
  if(x.ippatsu)common.push([yn('一発','Ippatsu'),1]);
  if(x.tsumo&&menzen)common.push([yn('門前清自摸和','Menzen Tsumo (Self-Draw)'),1]);
  if(x.haitei)common.push([yn('海底摸月','Haitei (Last-Tile Draw)'),1]);
  if(x.houtei)common.push([yn('河底撈魚','Houtei (Last-Discard Win)'),1]);
  if(x.rinshan)common.push([yn('嶺上開花','Rinshan Kaihou (Dead-Wall Win)'),1]);
  if(x.chankan)common.push([yn('槍槓','Chankan (Robbing a Kan)'),1]);
  if(all.every(t=>!isYao(t)))common.push([yn('断幺九','Tanyao (All Simples)'),1]);
  const suits=new Set(all.filter(t=>t<27).map(t=>Math.floor(t/9))),hasH=all.some(isHonor);
  if(suits.size===1&&hasH)common.push([yn('混一色','Honitsu (Half Flush)'),menzen?3:2]);
  if(suits.size===1&&!hasH)common.push([yn('清一色','Chinitsu (Full Flush)'),menzen?6:5]);
  if(all.every(isHonor))ym.push([yn('字一色','Tsuuiisou (All Honors)'),1]);
  if(all.every(isTerm))ym.push([yn('清老頭','Chinroutou (All Terminals)'),1]);
  if(all.every(t=>[19,20,21,23,25,32].includes(t)))ym.push([yn('緑一色','Ryuuiisou (All Green)'),1]);
  const allYao=all.every(isYao);

  if(!melds.length&&shKokushi(c)===-1)results.push({yaku:[],ym:[...ym,[yn('国士無双','Kokushi Musou (Thirteen Orphans)'),1]],fu:30});
  if(!melds.length&&shChiitoi(c)===-1){
    const y=[...common,[yn('七対子','Chiitoitsu (Seven Pairs)'),2]];if(allYao&&!all.every(isHonor)&&!all.every(isTerm))y.push([yn('混老頭','Honroutou (All Terminals and Honors)'),2]);
    results.push({yaku:y,ym:ym.slice(),fu:25});
  }
  for(const d of decompose(c)){
    const places=[];
    if(d.pair===win)places.push({i:-1,w:'tanki'});
    d.groups.forEach((g,i)=>{
      if(g.k==='tri'&&g.t===win)places.push({i,w:'shanpon'});
      if(g.k==='seq'&&win>=g.t&&win<=g.t+2){
        const o=win-g.t,n=g.t%9;
        places.push({i,w:o===1?'kanchan':(o===2&&n===0)||(o===0&&n===6)?'penchan':'ryanmen'});
      }
    });
    for(const pl of places){
      const gs=d.groups.map((g,i)=>({k:g.k,t:g.t,open:!x.tsumo&&pl.w==='shanpon'&&pl.i===i,kan:false}));
      for(const m of melds){
        if(m.type==='chi')gs.push({k:'seq',t:Math.min(...m.tiles),open:true});
        else gs.push({k:'tri',t:m.tiles[0],open:m.type!=='ankan',kan:m.type!=='pon'});
      }
      const seqs=gs.filter(g=>g.k==='seq').map(g=>g.t),tris=gs.filter(g=>g.k==='tri'),tt=tris.map(g=>g.t);
      const y=common.slice(),yy=ym.slice();
      const yakuPair=(d.pair>=31?2:0)+(d.pair===x.seatWind?2:0)+(d.pair===x.roundWind?2:0);
      const pinfu=menzen&&seqs.length===4&&!yakuPair&&pl.w==='ryanmen';
      if(pinfu)y.push([yn('平和','Pinfu'),1]);
      if(menzen){
        const m={};seqs.forEach(s=>m[s]=(m[s]||0)+1);
        const dbl=Object.values(m).reduce((a,v)=>a+Math.floor(v/2),0);
        if(dbl===2)y.push([yn('二盃口','Ryanpeikou (Twice Pure Double Sequence)'),3]);else if(dbl===1)y.push([yn('一盃口','Iipeikou (Pure Double Sequence)'),1]);
      }
      for(const t of tt){
        if(t===31)y.push([yn('役牌 白','Yakuhai (White Dragon)'),1]);if(t===32)y.push([yn('役牌 發','Yakuhai (Green Dragon)'),1]);if(t===33)y.push([yn('役牌 中','Yakuhai (Red Dragon)'),1]);
        if(t===x.seatWind)y.push([yn('自風 '+NAMES_JA[t],'Yakuhai (Seat Wind: '+NAMES[t]+')'),1]);if(t===x.roundWind)y.push([yn('場風 '+NAMES_JA[t],'Yakuhai (Round Wind: '+NAMES[t]+')'),1]);
      }
      for(let n=0;n<7;n++)if([0,9,18].every(s=>seqs.includes(s+n))){y.push([yn('三色同順','Sanshoku Doujun (Mixed Triple Sequence)'),menzen?2:1]);break;}
      for(let s=0;s<27;s+=9)if([0,3,6].every(n=>seqs.includes(s+n)))y.push([yn('一気通貫','Ittsuu (Pure Straight)'),menzen?2:1]);
      for(let n=0;n<9;n++)if([0,9,18].every(s=>tt.includes(s+n)))y.push([yn('三色同刻','Sanshoku Doukou (Mixed Triple Triplets)'),2]);
      const everyYao=isYao(d.pair)&&gs.every(g=>g.k==='tri'?isYao(g.t):(g.t%9===0||g.t%9===6));
      if(everyYao&&seqs.length){
        if(hasH)y.push([yn('混全帯幺九','Chanta (Half Outside Hand)'),menzen?2:1]);else y.push([yn('純全帯幺九','Junchan (Fully Outside Hand)'),menzen?3:2]);
      }
      if(allYao&&!seqs.length&&hasH&&!all.every(isHonor))y.push([yn('混老頭','Honroutou (All Terminals and Honors)'),2]);
      if(tris.length===4)y.push([yn('対々和','Toitoi (All Triplets)'),2]);
      const anko=tris.filter(g=>!g.open).length;
      if(anko===4)yy.push([yn('四暗刻','Suuankou (Four Concealed Triplets)'),1]);else if(anko===3)y.push([yn('三暗刻','Sanankou (Three Concealed Triplets)'),2]);
      const kans=tris.filter(g=>g.kan).length;
      if(kans===4)yy.push([yn('四槓子','Suukantsu (Four Kans)'),1]);else if(kans===3)y.push([yn('三槓子','Sankantsu (Three Kans)'),2]);
      const drg=tt.filter(t=>t>=31).length;
      if(drg===3)yy.push([yn('大三元','Daisangen (Big Three Dragons)'),1]);else if(drg===2&&d.pair>=31)y.push([yn('小三元','Shousangen (Little Three Dragons)'),2]);
      const wnd=tt.filter(t=>t>=27&&t<31).length;
      if(wnd===4)yy.push([yn('大四喜','Daisuushii (Big Four Winds)'),1]);else if(wnd===3&&d.pair>=27&&d.pair<31)yy.push([yn('小四喜','Shousuushii (Little Four Winds)'),1]);
      if(!melds.length&&suits.size===1&&!hasH){
        const b=Math.floor(hand[0]/9)*9,k=c.slice(b,b+9);
        if(k[0]>=3&&k[8]>=3&&k.every(v=>v>=1))yy.push([yn('九蓮宝燈','Chuuren Poutou (Nine Gates)'),1]);
      }
      let fu=20;
      if(pinfu)fu=x.tsumo?20:30;
      else{
        if(menzen&&!x.tsumo)fu+=10;
        if(x.tsumo)fu+=2;
        fu+=yakuPair;
        if(['tanki','kanchan','penchan'].includes(pl.w))fu+=2;
        for(const g of tris){let f=2;if(!g.open)f*=2;if(isYao(g.t))f*=2;if(g.kan)f*=4;fu+=f;}
        fu=Math.ceil(fu/10)*10;if(fu<30)fu=30;
      }
      results.push({yaku:y,ym:yy,fu});
    }
  }
  let best=null;
  for(const r of results){
    const isYm=r.ym.length>0;
    if(!isYm&&!r.yaku.length)continue;
    const yaku=isYm?r.ym:r.yaku.slice();
    let han=isYm?0:yaku.reduce((a,v)=>a+v[1],0);
    if(!isYm){
      const cnt=inds=>inds.reduce((a,i)=>a+all.filter(t=>t===doraFrom(i)).length,0);
      const d=cnt(x.dora||[]);if(d){yaku.push([yn('ドラ','Dora'),d]);han+=d;}
      if(x.riichi||x.double){const u=cnt(x.ura||[]);if(u){yaku.push([yn('裏ドラ','Ura-dora'),u]);han+=u;}}
    }
    const nym=isYm?r.ym.reduce((a,v)=>a+v[1],0):0;
    const [base,limit]=basePoints(han,r.fu,nym);
    const res={yaku,han,fu:r.fu,yakuman:nym,base,limit};
    if(!best||base>best.base||(base===best.base&&(han>best.han||(han===best.han&&r.fu>best.fu))))best=res;
  }
  return best;
}

/* ---- game ---- */
function shuffle(a,rnd){for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
class Abort extends Error{}
class Game{
  /* io: {turn(g,s,opt), call(g,s,opt), event(name,data,g)} */
  constructor(io,opt={}){
    this.io=io;this.rnd=opt.rnd||Math.random;this.rounds=opt.rounds||4;this.script=opt.script||null;
    this.scores=[25000,25000,25000,25000];this.kyoku=0;this.honba=0;this.sticks=0;this.dead=false;
  }
  get dealer(){return this.kyoku%4;}
  get roundWind(){return 27+Math.floor(this.kyoku/4);}
  seatWind(s){return 27+(s-this.dealer+4)%4;}
  roundName(){return _tr(['東','南'][Math.floor(this.kyoku/4)]+(this.kyoku%4+1)+'局',['East','South'][Math.floor(this.kyoku/4)]+' '+(this.kyoku%4+1));}
  check(){if(this.dead)throw new Abort();}
  async ev(n,d){this.check();await this.io.event(n,d||{},this);this.check();}
  deal(){
    let tiles=[];for(let t=0;t<34;t++)for(let i=0;i<4;i++)tiles.push(t);
    shuffle(tiles,this.rnd);
    const sc=this.script;
    const take=t=>{const i=tiles.indexOf(t);if(i<0)throw new Error('script tile '+t);tiles.splice(i,1);return t;};
    let hands,top=[],ind;
    if(sc){
      const given=sc.hands.map(h=>h?h.map(take):null);
      top=sc.draws.map(t=>t==null?null:take(t));
      ind=sc.dora!=null?take(sc.dora):null;
      hands=given.map(h=>h||tiles.splice(0,13));
      top=top.map(t=>t==null?tiles.shift():t);
    }else hands=[0,1,2,3].map(()=>tiles.splice(0,13));
    const dead=tiles.splice(tiles.length-14,14);
    if(ind!=null)dead[4]=ind;
    this.wall=top.concat(tiles);
    this.rinshan=dead.slice(0,4);this.doraStack=dead.slice(4,9);this.uraStack=dead.slice(9,14);
    this.doraN=1;this.kanCount=0;
    this.p=hands.map(h=>({hand:h.sort((a,b)=>a-b),melds:[],river:[],discarded:new Set(),riichi:false,double:false,ippatsu:false,temp:false,rfuri:false,drawn:null}));
    this.turnSeat=this.dealer;this.anyCall=false;this.lastDiscard=null;
  }
  get dora(){return this.doraStack.slice(0,this.doraN);}
  waits(s){const p=this.p[s];const h=p.hand.slice();if(h.length%3===2){h.splice(h.lastIndexOf(p.drawn??h[h.length-1]),1);}return waitsOf(h,p.melds);}
  furiten(s){const p=this.p[s];if(p.temp||p.rfuri)return true;return this.waits(s).some(t=>p.discarded.has(t));}
  ctx(s,tsumo,extra){
    const p=this.p[s];
    return Object.assign({tsumo,riichi:p.riichi,double:p.double,ippatsu:p.ippatsu,seatWind:this.seatWind(s),roundWind:this.roundWind,dora:this.dora,ura:this.uraStack.slice(0,this.doraN)},extra);
  }
  ronResult(s,tile,extra={}){
    const p=this.p[s];const h=[...p.hand,tile];
    if(shanten(h,p.melds.length)!==-1)return null;
    return evaluate(h,p.melds,tile,this.ctx(s,false,Object.assign({houtei:!this.wall.length&&!extra.chankan},extra)));
  }
  turnOptions(s,afterCall,rinshan,forbid){
    const p=this.p[s],o={drawn:p.drawn,tsumo:null,ankan:[],kakan:[],riichi:[],discards:[]};
    if(!afterCall){
      if(shanten(p.hand,p.melds.length)===-1){
        const first=!this.anyCall&&!p.river.length;
        o.tsumo=evaluate(p.hand,p.melds,p.drawn,this.ctx(s,true,{haitei:!this.wall.length&&!rinshan,rinshan,tenhou:first&&s===this.dealer,chiihou:first&&s!==this.dealer}));
      }
      if(this.wall.length&&this.kanCount<4){
        const c=countsOf(p.hand);
        for(let t=0;t<34;t++){
          if(c[t]===4){
            if(!p.riichi)o.ankan.push(t);
            else if(t===p.drawn){
              const rest=p.hand.filter(v=>v!==t);
              const before=p.hand.slice();before.splice(before.indexOf(t),1);
              const a=waitsOf(before,p.melds),b=waitsOf(rest,[...p.melds,{type:'ankan',tiles:[t,t,t,t]}]);
              if(a.join()===b.join()&&decompose(countsOf([...before,a[0]])).every(d=>d.groups.some(g=>g.k==='tri'&&g.t===t)))o.ankan.push(t);
            }
          }
        }
        if(!p.riichi)for(const m of p.melds)if(m.type==='pon'&&c[m.tiles[0]])o.kakan.push(m.tiles[0]);
      }
    }
    if(p.riichi)o.discards=[p.drawn];
    else{
      const uniq=[...new Set(p.hand)];
      o.discards=uniq.filter(t=>!(forbid||[]).includes(t));
      if(!o.discards.length)o.discards=uniq;
      if(!afterCall&&p.melds.every(m=>m.type==='ankan')&&this.scores[s]>=1000&&this.wall.length>=4){
        for(const t of uniq){const h=p.hand.slice();h.splice(h.indexOf(t),1);if(shanten(h,p.melds.length)===0&&waitsOf(h,p.melds).length)o.riichi.push(t);}
      }
    }
    return o;
  }
  callOptions(s,from,tile){
    const p=this.p[s],o={tile,from,pon:false,kan:false,chi:[],ron:null};
    if(p.riichi||!this.wall.length)return o;
    const c=countsOf(p.hand);
    o.pon=c[tile]>=2;o.kan=c[tile]>=3&&this.kanCount<4;
    if((from+1)%4===s&&tile<27){
      const n=tile%9,b=tile-n;
      for(const st of [n-2,n-1,n]){
        if(st<0||st>6)continue;
        const need=[0,1,2].map(i=>b+st+i).filter(t=>t!==tile);
        if(!need.every(t=>c[t]))continue;
        const rest=p.hand.slice();for(const t of need)rest.splice(rest.indexOf(t),1);
        const forbid=this.kuikae(tile,need);
        if(rest.some(t=>!forbid.includes(t)))o.chi.push(need);
      }
    }
    return o;
  }
  kuikae(tile,need){
    const f=[tile];const lo=Math.min(...need),hi=Math.max(...need);
    if(hi-lo===1){if(tile<lo&&hi%9<8)f.push(hi+1);if(tile>hi&&lo%9>0)f.push(lo-1);}
    return f;
  }
  remove(s,t){const h=this.p[s].hand;const i=h.indexOf(t);if(i<0)throw new Error('no tile '+t);h.splice(i,1);}
  breakIppatsu(){this.anyCall=true;for(const q of this.p)q.ippatsu=false;}
  async playHand(){
    this.deal();await this.ev('deal');
    let s=this.dealer,draw=true,rinshan=false,afterCall=false,forbid=null,pendingDora=0;
    for(;;){
      const p=this.p[s];this.turnSeat=s;
      if(draw){
        if(!rinshan&&!this.wall.length)return this.exhaust();
        let t;if(rinshan){t=this.rinshan.shift();this.wall.pop();}else t=this.wall.shift();
        p.hand.push(t);p.drawn=t;p.temp=false;await this.ev('draw',{s,t});
      }else if(!afterCall)p.drawn=null;
      const o=this.turnOptions(s,afterCall,rinshan,forbid);
      let a=(p.riichi&&!o.tsumo&&!o.ankan.length)?{type:'discard',tile:p.drawn,auto:true}:await this.io.turn(this,s,o);
      this.check();
      if(a.type==='tsumo'&&o.tsumo)return this.win(s,null,o.tsumo,p.drawn);
      if(a.type==='ankan'||a.type==='kakan'){
        const t=a.tile;
        if(a.type==='ankan'){for(let i=0;i<4;i++)this.remove(s,t);p.melds.push({type:'ankan',tiles:[t,t,t,t],from:s});}
        else{
          this.remove(s,t);const m=p.melds.find(m=>m.type==='pon'&&m.tiles[0]===t);m.type='kakan';m.tiles.push(t);
        }
        p.hand.sort((x,y)=>x-y);p.drawn=null;
        await this.ev('call',{s,kind:'カン'});
        if(a.type==='kakan')for(let k=1;k<4;k++){
          const q=(s+k)%4,r=this.ronResult(q,t,{chankan:true});
          if(r&&!this.furiten(q)){
            const c=await this.io.call(this,q,{tile:t,from:s,ron:r,pon:false,kan:false,chi:[],chankan:true});
            if(c.type==='ron')return this.win(q,s,r,t);
            this.p[q].temp=true;if(this.p[q].riichi)this.p[q].rfuri=true;
          }
        }
        this.breakIppatsu();this.kanCount++;this.doraN=Math.min(5,this.doraN+1);await this.ev('dora');
        draw=true;rinshan=true;afterCall=false;forbid=null;continue;
      }
      /* discard */
      let t=a.tile;
      const riichiNow=a.type==='riichi'&&o.riichi.includes(t);
      if(!o.discards.includes(t))t=o.discards[o.discards.length-1];
      const tsumogiri=p.drawn===t;
      this.remove(s,t);p.hand.sort((x,y)=>x-y);p.drawn=null;
      if(p.riichi)p.ippatsu=false;
      const entry={t,riichi:riichiNow,tsumogiri,called:false};
      p.river.push(entry);p.discarded.add(t);this.lastDiscard={s,t};
      if(riichiNow)await this.ev('call',{s,kind:'リーチ'});
      await this.ev('discard',{s,t});
      if(riichiNow){p.riichi=true;p.double=!this.anyCall&&p.river.length===1;p.ippatsu=true;}
      /* ron */
      for(let k=1;k<4;k++){
        const q=(s+k)%4,Q=this.p[q];
        const h=[...Q.hand,t];if(shanten(h,Q.melds.length)!==-1)continue;
        const furi=this.furiten(q);
        const r=furi?null:this.ronResult(q,t,riichiNow?{}:{});
        if(r){
          const c=await this.io.call(this,q,Object.assign(this.callOptions(q,s,t),{ron:r,pon:false,kan:false,chi:[]}));
          this.check();
          if(c.type==='ron')return this.win(q,s,r,t);
        }
        Q.temp=true;if(Q.riichi)Q.rfuri=true;
      }
      if(riichiNow){this.scores[s]-=1000;this.sticks++;await this.ev('stick',{s});}
      /* calls */
      let taken=null;
      const cands=[1,2,3].map(k=>(s+k)%4).map(q=>({q,o:this.callOptions(q,s,t)}));
      const order=cands.filter(c=>c.o.pon).concat(cands.filter(c=>!c.o.pon&&c.o.chi.length));
      for(const cd of order){
        const c=await this.io.call(this,cd.q,cd.o);this.check();
        if((c.type==='pon'&&cd.o.pon)||(c.type==='kan'&&cd.o.kan)||(c.type==='chi'&&cd.o.chi.length)){taken={q:cd.q,c,o:cd.o};break;}
        /* pon holder passed but may only chi: handled in same prompt */
      }
      if(taken){
        const {q,c,o:co}=taken,Q=this.p[q];entry.called=true;this.breakIppatsu();
        if(c.type==='chi'){
          const need=co.chi[c.index||0];for(const v of need)this.remove(q,v);
          Q.melds.push({type:'chi',tiles:[t,...need],from:s});forbid=this.kuikae(t,need);
          await this.ev('call',{s:q,kind:'チー'});draw=false;afterCall=true;rinshan=false;
        }else if(c.type==='pon'){
          this.remove(q,t);this.remove(q,t);Q.melds.push({type:'pon',tiles:[t,t,t],from:s});forbid=[t];
          await this.ev('call',{s:q,kind:'ポン'});draw=false;afterCall=true;rinshan=false;
        }else{
          for(let i=0;i<3;i++)this.remove(q,t);Q.melds.push({type:'kan',tiles:[t,t,t,t],from:s});
          await this.ev('call',{s:q,kind:'カン'});this.kanCount++;this.doraN=Math.min(5,this.doraN+1);await this.ev('dora');
          draw=true;rinshan=true;afterCall=false;forbid=null;
        }
        Q.drawn=null;s=q;continue;
      }
      if(!this.wall.length)return this.exhaust();
      s=(s+1)%4;draw=true;rinshan=false;afterCall=false;forbid=null;
    }
  }
  win(s,from,r,tile){
    const dealer=s===this.dealer,tsumo=from==null,pay=payments(r.base,dealer,tsumo),delta=[0,0,0,0];
    if(tsumo){
      for(let q=0;q<4;q++){if(q===s)continue;const v=(dealer?pay.each:q===this.dealer?pay.dealerPays:pay.each)+100*this.honba;delta[q]-=v;delta[s]+=v;}
    }else{const v=pay.ron+300*this.honba;delta[from]-=v;delta[s]+=v;}
    delta[s]+=1000*this.sticks;
    for(let q=0;q<4;q++)this.scores[q]+=delta[q];
    const p=this.p[s];const hand=p.hand.slice();
    if(!tsumo)hand.push(tile);
    hand.splice(hand.indexOf(tile),1);
    const res={type:'win',s,from,r,pay,delta,hand,tile,melds:p.melds,dora:this.dora,ura:p.riichi?this.uraStack.slice(0,this.doraN):[]};
    this.sticks=0;
    if(dealer)this.honba++;else{this.honba=0;this.kyoku++;}
    return res;
  }
  exhaust(){
    const ten=[0,1,2,3].map(s=>shanten(this.p[s].hand,this.p[s].melds.length)===0&&this.waits(s).length>0);
    const n=ten.filter(Boolean).length,delta=[0,0,0,0];
    if(n>0&&n<4)for(let s=0;s<4;s++){delta[s]=ten[s]?3000/n:-3000/(4-n);this.scores[s]+=delta[s];}
    const dealerTen=ten[this.dealer];
    const res={type:'draw',ten,delta,hands:this.p.map(p=>p.hand.slice())};
    this.honba++;if(!dealerTen)this.kyoku++;
    return res;
  }
  async play(){
    for(;;){
      const res=await this.playHand();
      const over=this.kyoku>=this.rounds||this.scores.some(v=>v<0);
      if(over&&this.sticks){const top=this.scores.indexOf(Math.max(...this.scores));this.scores[top]+=1000*this.sticks;this.sticks=0;}
      await this.ev('result',{res,over});
      if(over)return;
    }
  }
}

/* ---- CPU ---- */
function visibleCounts(g,s){
  const c=countsOf(g.p[s].hand);
  g.p.forEach(p=>{for(const r of p.river)if(!r.called)c[r.t]++;for(const m of p.melds)for(const t of m.tiles)c[t]++;});
  for(const i of g.dora)c[i]++;
  return c;
}
function analyze(g,s,tiles){
  const p=g.p[s],vis=visibleCounts(g,s);
  return tiles.map(t=>{
    const h=p.hand.slice();h.splice(h.indexOf(t),1);
    const sh=shanten(h,p.melds.length),acc=[];let uke=0;
    const c=countsOf(h);
    for(let d=0;d<34;d++){
      const left=4-vis[d];if(left<=0)continue;
      const near=c[d]||(d<27&&[-2,-1,1,2].some(k=>{const e=d+k;return e>=0&&e<27&&Math.floor(e/9)===Math.floor(d/9)&&c[e];}))||(!p.melds.length&&sh<=3);
      if(!near)continue;
      if(shanten([...h,d],p.melds.length)<sh){acc.push(d);uke+=left;}
    }
    return {t,sh,uke,acc};
  });
}
function tileWorth(g,s,t){
  let v=0;
  for(const i of g.dora)if(doraFrom(i)===t)v+=7;
  if(t>=31||t===g.seatWind(s)||t===g.roundWind)v+=g.p[s].hand.filter(x=>x===t).length>=2?5:1;
  else if(t<27){const n=t%9;v+=n>=2&&n<=6?3:n===1||n===7?2:0;}
  return v;
}
function danger(g,s,t){
  let total=0;const vis=visibleCounts(g,s);
  for(let q=0;q<4;q++){
    if(q===s||!g.p[q].riichi)continue;
    const d=g.p[q].discarded;let v;
    if(d.has(t))v=0;
    else if(t>=27)v=vis[t]>=3?1:vis[t]===2?3:6;
    else{
      const n=t%9;
      const l=n>=3?d.has(t-3):null,r=n<=5?d.has(t+3):null;
      const sides=[l,r].filter(x=>x!==null),safe=sides.filter(Boolean).length;
      v=(n===0||n===8)?8:(n===1||n===7)?10:13;
      if(safe===sides.length)v=(n===0||n===8)?2:4;else if(safe)v-=3;
    }
    total+=v;
  }
  return total;
}
function bestDiscard(g,s,opt,level){
  const list=analyze(g,s,opt.discards);
  const threat=g.p.some((p,q)=>q!==s&&p.riichi);
  const minSh=Math.min(...list.map(a=>a.sh));
  let fold=false;
  if(threat&&level>=2){
    const doras=g.p[s].hand.filter(t=>g.dora.some(i=>doraFrom(i)===t)).length;
    fold=level===2?minSh>=2:(minSh>=2||(minSh===1&&doras<2&&g.wall.length<40));
  }
  for(const a of list){
    a.score=-a.sh*1000+a.uke*(level>=3?10:6)-tileWorth(g,s,a.t)*(level>=3?4:3);
    if(level===2)a.score+=g.rnd()*45;
    if(level===1)a.score=-a.sh*1000+g.rnd()*60;
    if(threat&&level===3)a.score-=danger(g,s,a.t)*(minSh===0?1:6);
    if(fold)a.score=-danger(g,s,a.t)*1000-a.sh*100+a.uke;
  }
  list.sort((a,b)=>b.score-a.score);
  return {best:list[0],list,fold,threat};
}
function hasRoute(g,s,rest,melds){
  const yk=t=>t>=31||t===g.seatWind(s)||t===g.roundWind;
  if(melds.some(m=>m.type!=='chi'&&yk(m.tiles[0])))return true;
  const c=countsOf(rest);for(let t=27;t<34;t++)if(yk(t)&&c[t]>=3)return true;
  const mt=melds.flatMap(m=>m.tiles);
  return mt.every(t=>!isYao(t))&&rest.filter(isYao).length<=1;
}
const AI={
  turn(g,s,o,level){
    const p=g.p[s];
    if(o.tsumo)return {type:'tsumo'};
    if(o.ankan.length&&level<3&&!g.p.some(q=>q.riichi))return {type:'ankan',tile:o.ankan[0]};
    if(o.ankan.length&&level===3){const t=o.ankan[0];if(p.riichi||shanten(p.hand.filter(v=>v!==t),p.melds.length+1)<=shanten(p.hand,p.melds.length))return {type:'ankan',tile:t};}
    if(o.kakan.length&&!g.p.some(q=>q.riichi))return {type:'kakan',tile:o.kakan[0]};
    if(p.riichi)return {type:'discard',tile:p.drawn};
    if(level===1&&g.rnd()<0.3){
      const iso=o.discards[Math.floor(g.rnd()*o.discards.length)];return {type:'discard',tile:iso};
    }
    const {best,fold}=bestDiscard(g,s,o,level);
    if(!fold&&best.sh===0&&o.riichi.includes(best.t)&&best.uke>0&&(level>1||g.rnd()<0.5))return {type:'riichi',tile:best.t};
    return {type:'discard',tile:best.t};
  },
  call(g,s,o,level){
    if(o.ron)return {type:'ron'};
    const p=g.p[s],t=o.tile,yk=t>=31||t===g.seatWind(s)||t===g.roundWind;
    if(level===1)return o.pon&&g.rnd()<(yk?0.6:0.08)?{type:'pon'}:{type:'pass'};
    if(g.p.some((q,i)=>i!==s&&q.riichi))return {type:'pass'};
    const now=shanten(p.hand,p.melds.length);
    const tryCall=(need,type)=>{
      const rest=p.hand.slice();for(const v of need)rest.splice(rest.indexOf(v),1);
      const melds=[...p.melds,{type,tiles:[t,...need]}];
      const after=Math.min(...[...new Set(rest)].map(d=>{const h=rest.slice();h.splice(h.indexOf(d),1);return shanten(h,melds.length);}));
      return after<now&&hasRoute(g,s,rest,melds);
    };
    const doras=p.hand.filter(v=>g.dora.some(i=>doraFrom(i)===v)).length;
    if(o.pon&&(yk||(level===3&&(p.melds.length||doras>=2)))&&tryCall([t,t],'pon'))return {type:'pon'};
    if(level===3&&p.melds.length)for(let i=0;i<o.chi.length;i++)if(tryCall(o.chi[i],'chi'))return {type:'chi',index:i};
    return {type:'pass'};
  }
};
if(typeof module!=='undefined')module.exports={Game,AI,shanten,waitsOf,evaluate,payments,NAMES,Abort};
