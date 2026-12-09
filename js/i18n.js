'use strict';
/* Language: 'ja' | 'en'. Chosen in Settings (stored in mj-cfg.lang); first visit follows the browser language.
   tr(ja,en) returns the string for the current language. The page is reloaded when the language changes,
   so top-level constants may call tr() safely. */
let LANG=(()=>{
  try{const c=JSON.parse(localStorage.getItem('mj-cfg')||'{}');if(c.lang==='ja'||c.lang==='en')return c.lang;}catch(e){}
  return /^ja/i.test(navigator.language||'')?'ja':'en';
})();
const tr=(ja,en)=>LANG==='en'?en:ja;
document.documentElement.lang=LANG;
