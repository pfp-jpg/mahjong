const E=require('../js/engine.js');
let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const T=s=>{const o=[];let n=[];for(const ch of s){if(/\d/.test(ch))n.push(+ch);else{const b={m:0,p:9,s:18,z:27}[ch];n.forEach(v=>o.push(b+v-1));n=[];}}return o;};
const ctx={seatWind:27,roundWind:27,dora:[],ura:[]};
const ev=(h,w,x)=>E.evaluate(T(h),[],T(w)[0],Object.assign({},ctx,x));
const show=r=>r?`${r.han}han ${r.fu}fu ${r.base} ${r.yaku.map(y=>y[0])}`:'none';
console.log(show(ev('234678m345p55678s','8m',{tsumo:true,riichi:true})));
console.log(show(ev('11223344556677z','7z',{})));
console.log(show(ev('19m19p19s12345677z','1m',{})));
console.log(show(ev('22334455667788m','8m',{})));
const n=+process.argv[2]||60;
(async()=>{
 const rank=[0,0,0,0],pts=[0,0,0,0];let hands=0,wins=0,t0=Date.now(),kinds={};
 for(let i=0;i<n;i++){
  const lv=[3,2,1,2];const rot=i%4;const L=s=>lv[(s+rot)%4];
  const g=new E.Game({turn:async(g,s,o)=>E.AI.turn(g,s,o,L(s)),call:async(g,s,o)=>E.AI.call(g,s,o,L(s)),
   event:async(nm,d,g)=>{
    if(nm==='call')kinds[d.kind]=(kinds[d.kind]||0)+1;
    if(nm==='result'){hands++;if(d.res.type==='win')wins++;}
    const tot=g.scores.reduce((a,b)=>a+b)+g.sticks*1000;if(tot!==100000)throw new Error('sum '+tot+nm);
    if(nm==='discard')g.p.forEach(p=>{const k=p.hand.length+p.melds.length*3;if(k!==13)throw new Error('count '+k)});
   }},{rnd,rounds:4});
  await g.play();
  for(let s=0;s<4;s++)pts[(s+rot)%4]+=g.scores[s];
 }
 console.log('hands',hands,'wins',wins,kinds,'avg by lv[3,2,1,2]',pts.map(v=>Math.round(v/n)),(Date.now()-t0)/hands,'ms/hand');
})();
