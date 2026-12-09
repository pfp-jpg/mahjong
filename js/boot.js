'use strict';
function decorate(){
  const deco=$('#title .deco');
  const backs=Array.from({length:13},()=>'<span class="tile back" style="--w:28px"></span>').join('');
  let h='<div class="felt" style="inset:0"><div class="tex"></div></div>';
  for(let s=1;s<4;s++)h+=`<div class="seat" style="transform:rotate(${-90*s}deg)"><div class="abs" style="left:0;right:0;bottom:30px;display:flex;justify-content:center;gap:2px">${backs}</div></div>`;
  const mine=T('234m678m345p678s55s').map(t=>`<span class="tile" style="--w:34px">${FACE[t]}</span>`).join('');
  h+=`<div class="abs" style="left:100px;right:0;bottom:32px;display:flex;justify-content:center;gap:2px">${mine}</div>`;
  const rivers=['19m1z9p4z7s','5z1s9s2z8p','3z9m1p6z2p3s9p','7z2s8m4z'];
  rivers.forEach((r,s)=>h+=`<div class="seat" style="transform:rotate(${-90*s}deg)"><div class="abs" style="left:259px;top:426px;width:160px;display:flex;flex-wrap:wrap;gap:2px 2px;row-gap:8px">${T(r).map(t=>`<span class="tile" style="--w:30px">${FACE[t]}</span>`).join('')}</div></div>`);
  h+='<div class="abs" style="left:262px;top:262px;width:152px;height:152px;border-radius:14px;background:#0d0819;box-shadow:0 0 0 2px #4c3a80;display:flex;align-items:center;justify-content:center;font:800 40px var(--serif);color:var(--gold)">東</div>';
  deco.innerHTML=h;
}
/* English: swap static text marked data-en / data-en-html / data-en-aria / data-en-title (Japanese stays as the default markup) */
function applyLang(){
  if(LANG!=='en')return;
  document.title='My First Mahjong | Learn Riichi mahjong, free in your browser';
  document.querySelectorAll('[data-en]').forEach(e=>{e.textContent=e.dataset.en;});
  document.querySelectorAll('[data-en-html]').forEach(e=>{e.innerHTML=e.dataset.enHtml;});
  document.querySelectorAll('[data-en-aria]').forEach(e=>e.setAttribute('aria-label',e.dataset.enAria));
  document.querySelectorAll('[data-en-title]').forEach(e=>e.setAttribute('title',e.dataset.enTitle));
}
(async()=>{
  applyLang();decorate();
  $('#sheetBtn').innerHTML=`${tile(33)}<span>${tr('役の<br>早見表','Yaku<br>Sheet')}</span>`;
  $('#sheetBtn').onclick=()=>{Sound.init();Sound.play('click');openSheet();};
  $('#menuBtn').onclick=()=>{Sound.play('click');openMenu();};
  fit();applyCfg();mainMenu();Sound.music('title');
  const wake=()=>Sound.init();
  addEventListener('pointerdown',wake);addEventListener('keydown',wake);
  const t=await get('texture');if(t){setTexture(typeof t==='string'?t:URL.createObjectURL(t));applyCfg();}
  for(const k of ['title','game','riichi']){const b=await get('bgm-'+k);if(b)Sound.preload(k,b);}
})();
