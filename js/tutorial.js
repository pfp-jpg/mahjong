'use strict';
async function slides(list,g){
  let i=0;
  while(i<list.length){
    const s=list[i];
    const b=[];if(i)b.push([tr('← 前へ','← Back')]);b.push([i===list.length-1?(s.go||tr('次へ','Next')):tr('次へ →','Next →'),'gold']);
    const c=await choose(`<div style="font-size:12px;color:var(--gold)">${s.ch}　${i+1}/${list.length}</div><h2>${s.h}</h2>${s.b}`,b);
    if(!gameAlive(g))throw new Abort();
    if(i&&c===0)i--;else i++;
  }
}
const INTRO=[
 {ch:tr('基礎','Basics'),h:tr('麻雀はどんなゲーム？','What kind of game is mahjong?'),b:tr(`<p>4人で順番に牌を<b>1枚引いて、1枚捨てる</b>。これを繰り返して、だれよりも早く<b>決まった形</b>を作るゲームです。</p><p>トランプの「7並べ」や「ポーカーの役作り」に少し似ています。あがると他の人から点をもらい、最後に点が一番多い人の勝ちです。</p><p>全部覚えなくて大丈夫。右上の牌ボタンで、いつでも早見表を開けます。</p>`,`<p>Four players take turns to <b>draw one tile and discard one tile</b>. The goal is to be the first to build a <b>set pattern</b>.</p><p>It is a bit like rummy or poker hands. When you win (<b>"go out"</b>), you collect points from the others, and whoever has the most points at the end wins.</p><p>Don't worry about memorizing it all. The tile button at the top right opens a cheat sheet any time.</p>`)},
 {ch:tr('基礎','Basics'),h:tr('牌は4グループ、34種類','4 groups, 34 kinds of tiles'),b:tr(`<p><b>萬子（マンズ）</b> 漢字の数字<br>${tl('123456789m')}</p><p><b>筒子（ピンズ）</b> 丸の数<br>${tl('123456789p')}</p><p><b>索子（ソーズ）</b> 竹の数（1は鳥や草の特別な絵）<br>${tl('123456789s')}</p><p><b>字牌（ジハイ）</b> 東南西北と、白・發・中<br>${tl('1234z 567z')}</p><p>同じ牌は4枚ずつ、全部で136枚。牌の左上の黄色い数字は「数字ガイド」です（設定で消せます）。</p>`,`<p><b>Characters (manzu)</b> numbers in Chinese characters<br>${tl('123456789m')}</p><p><b>Circles (pinzu)</b> counted by dots<br>${tl('123456789p')}</p><p><b>Bamboo (souzu)</b> counted by sticks (the 1 is a bird)<br>${tl('123456789s')}</p><p><b>Honors (jihai)</b> the winds East, South, West, North and the dragons White, Green, Red<br>${tl('1234z 567z')}</p><p>There are 4 copies of each tile, 136 in all. The yellow number at the top left of a tile is a number guide (you can turn it off in Settings).</p>`)},
 {ch:tr('基礎','Basics'),h:tr('目標の形は「3枚×4組 ＋ ペア」','The goal: 4 sets of 3 tiles + a pair'),b:tr(`<p>3枚の組は2通りあります。</p><p>${tl('345p')}　<b>順子</b>：同じ種類で数が連続</p><p>${tl('777s')}　<b>刻子</b>：同じ牌3枚</p><p>ペア（<b>雀頭</b>）は同じ牌2枚。</p><p>完成するとこうなります。</p><p>${tl('234m 678m 345p 678s 55s')}</p><p style="color:var(--gold)">もうひとつ大事なルール：<b>「役」</b>が1つ以上ないと、形ができてもあがれません。</p>`,`<p>A set of 3 comes in two kinds.</p><p>${tl('345p')}　<b>Sequence (shuntsu)</b>: consecutive numbers, same suit</p><p>${tl('777s')}　<b>Triplet (koutsu)</b>: 3 identical tiles</p><p>The pair (<b>jantou</b>) is 2 identical tiles.</p><p>A finished hand looks like this.</p><p>${tl('234m 678m 345p 678s 55s')}</p><p style="color:var(--gold)">One more important rule: you need at least one <b>yaku</b> (scoring pattern), or you can't win even with a complete hand.</p>`)},
 {ch:tr('基礎','Basics'),h:tr('卓の見かた','Reading the table'),b:tr(`<p>・<b>下に並ぶ牌</b>があなたの手札（手牌）。右に少し離れた1枚が、いま引いた牌です。</p><p>・<b>中央の箱</b>は、何局目か、残りの枚数、4人の点数。光っているのが手番の人です。</p><p>・中央の周りに並ぶのは、各自の<b>捨て牌</b>です。</p><p>・<b>左上</b>はドラ（持っていると点が上がるボーナス牌）。</p><p>順番は、あなた → 右の人 → 向かい → 左の人 です。</p>`,`<p>・<b>The tiles along the bottom</b> are your hand. The one set slightly apart on the right is the tile you just drew.</p><p>・<b>The center box</b> shows the round, tiles left, and all four scores. The glowing one is whose turn it is.</p><p>・The tiles around the center are each player's <b>discards</b>.</p><p>・<b>The top left</b> shows Dora (bonus tiles that add points if you hold them).</p><p>Turn order: you → the player on your right → across → the player on your left.</p>`),go:tr('実践へ','Start practice')}
];
const L1=[
 {ch:tr('実践1','Practice 1'),h:tr('リーチしてツモろう','Declare Riichi and win by Tsumo'),b:tr(`<p>練習なので、牌の順番は決めてあります。<b>金色に光る牌やボタン</b>を押してください。</p><p>今の手を組に分けると、こう見えます。</p><p>${tl('234m 67m 345p 78s 55s 4z')}</p><p>できている組は2つ、ペアが1つ。「67」「78」はあと1枚で順子になります。</p>`,`<p>This is practice, so the draws are fixed. Click the <b>glowing tiles and buttons</b>.</p><p>Here is your hand split into groups.</p><p>${tl('234m 67m 345p 78s 55s 4z')}</p><p>You have 2 finished sets and a pair. "67" and "78" each need just one more tile to become a sequence.</p>`),go:tr('始める','Start')}
];
const MID=[
 {ch:tr('役','Yaku'),h:tr('今のあがりの中身','What made that win'),b:tr(`<p>あがるには<b>役</b>が必要。役の強さは<b>翻（ハン）</b>で数え、多いほど高得点です。</p><table><tr><td><b>立直</b></td><td>テンパイで宣言した</td></tr><tr><td><b>門前清自摸和</b></td><td>鳴かずに自分で引いた</td></tr><tr><td><b>平和</b></td><td>順子だけ＋両側待ち</td></tr><tr><td><b>断幺九</b></td><td>2〜8だけだった</td></tr></table><p>初心者はまず「<b>リーチ</b>」「<b>タンヤオ</b>」「<b>役牌</b>」の3つを覚えれば十分遊べます。</p>`,`<p>To win you need a <b>yaku</b>. Yaku are worth <b>han</b>; more han means more points.</p><table><tr><td><b>Riichi</b></td><td>Declared at Tenpai (one tile away)</td></tr><tr><td><b>Menzen Tsumo</b></td><td>Drew it yourself, no calls</td></tr><tr><td><b>Pinfu</b></td><td>All sequences + two-sided wait</td></tr><tr><td><b>Tanyao</b></td><td>Only 2 through 8</td></tr></table><p>Beginners can play well just knowing three: <b>Riichi</b>, <b>Tanyao</b> and <b>Yakuhai</b>.</p>`)},
 {ch:tr('実践2','Practice 2'),h:tr('ポンしてロンしよう','Call Pon and win by Ron'),b:tr(`<p>他の人の捨て牌をもらうことを<b>鳴く</b>といいます。速くなりますが、<b>リーチができなくなり</b>、使える役も減ります。</p><p>今度の手には${tl('55z')}（白のペア）があります。白を3枚そろえると<b>役牌</b>という役になるので、鳴いても安心です。</p>`,`<p>Taking another player's discard is called <b>calling</b> (naku). It makes you faster, but you <b>can't declare Riichi</b> and fewer yaku are available.</p><p>This hand has ${tl('55z')} (a pair of White Dragons). Three White Dragons make the yaku <b>Yakuhai</b>, so calling is safe.</p>`),go:tr('始める','Start')}
];
const OUTRO=[
 {ch:tr('ルール','Rules'),h:tr('フリテンに注意','Watch out for Furiten'),b:tr(`<p>自分の<b>待ち牌を、自分が過去に捨てている</b>と、他の人の牌でロンできません。これを<b>フリテン</b>といいます。自分で引くツモあがりはできます。</p><p>例：${tl('45s')} で ${tl('36s')} を待っているとき、捨て牌に ${tl('3s')} があれば、6索でもロンできません。</p><p>画面の左に「フリテン」と表示されるので安心してください。</p>`,`<p>If you have <b>already discarded one of your own winning tiles</b>, you can't win by Ron on anyone's discard. This is called <b>Furiten</b>. You can still win by Tsumo (drawing it yourself).</p><p>Example: you hold ${tl('45s')} waiting on ${tl('36s')}. If ${tl('3s')} is in your discards, you can't Ron even on a 6 of Bamboo.</p><p>"Furiten" is shown on the left of the screen, so you'll be warned.</p>`)},
 {ch:tr('守り','Defense'),h:tr('相手がリーチしたら','When an opponent declares Riichi'),b:tr(`<p>振り込み（自分の捨て牌でロンされること）は大きな失点です。</p><p>1. <b>現物</b>：リーチした人の捨て牌と同じ牌は、絶対に当たりません。ヒントを出していると<b>「安」</b>マークが付きます。</p><p>2. 場に何枚も出ている字牌は、比較的安全です。</p><p>3. 自分の手がまだ遠いなら、あがりをあきらめて安全な牌を捨てるのも立派な作戦です。</p>`,`<p>Dealing in (discarding a tile that someone wins on by Ron) costs a lot of points.</p><p>1. <b>Genbutsu</b>: a tile the Riichi player has already discarded can never win for them. With hints on, these get a <b>"safe"</b> mark.</p><p>2. Honor tiles that have already appeared several times are relatively safe.</p><p>3. If your hand is still far from done, giving up and discarding safe tiles is a perfectly good strategy.</p>`)},
 {ch:tr('まとめ','Summary'),h:tr('打ち方の3つのコツ','3 tips for playing'),b:tr(`<p>① まず、孤立した字牌や1・9から捨てる。<br>② 順子になりやすい中ほどの数（3〜7）と、つながっている2枚は残す。<br>③ 鳴かずにテンパイしたら、リーチ。</p><p>次は「やさしい」のCPUと、<b>ヒント付き</b>で打ってみましょう。おすすめの捨て牌が緑に光ります。</p>`,`<p>① Discard isolated honors and 1s and 9s first.<br>② Keep middle numbers (3-7), which form sequences easily, and tiles that are connected.<br>③ If you reach Tenpai without calling, declare Riichi.</p><p>Next, try the Easy CPU <b>with hints</b>. The recommended discard glows green.</p>`),go:tr('卒業','Graduate')}
];
function makeTut(steps,idle){return {steps,idle,advance(){this.steps.shift();Sound.play('ok');}};}
function startTutorial(){
  quit();tut=makeTut([],tr('<p>説明を読んでいきましょう。</p>','<p>Let\'s go through the lessons.</p>'));showGame();
  const g=new Game(io,{rounds:1});G=g;g.deal();render();
  (async()=>{
    await slides(INTRO,g);await slides(L1,g);
    const run=async script=>{
      const n=new Game(io,{rounds:1,script});G=n;await n.playHand().then(async res=>{await showResult(n,res,false);});return n;
    };
    tut=makeTut([
      {type:'discard',tile:30,say:tr(`<p><b>① まず引いて、捨てる。</b></p><p>あなたの番です。9筒を引きました。</p><p>${tile(30)} は風の牌で1枚だけ。順子にできないので、一番使いにくい牌です。</p><p>光っている<b>北をクリック</b>して捨てましょう。</p>`,`<p><b>① Draw, then discard.</b></p><p>It's your turn. You drew the 9 of Circles.</p><p>${tile(30)} is a lone wind tile. It can't form a sequence, so it's your least useful tile.</p><p>Click the glowing <b>North</b> to discard it.</p>`)},
      {type:'riichi',tile:17,say:tr(`<p><b>② テンパイ！</b></p><p>6索が来て ${tl('678s')} が完成。${tile(17)} を捨てれば、残りは ${tl('67m')} だけ。</p><p>${tile(4)} か ${tile(7)} が来ればあがりです。</p><p><b>「リーチ」ボタン</b>を押してから、<b>9筒</b>を捨てましょう。リーチは「あと1枚です」という宣言で、役になります。</p>`,`<p><b>② Tenpai!</b></p><p>The 6 of Bamboo completes ${tl('678s')}. If you discard ${tile(17)}, all that's left is ${tl('67m')}.</p><p>Either ${tile(4)} or ${tile(7)} wins the hand.</p><p>Press the <b>Riichi button</b>, then discard the <b>9 of Circles</b>. Riichi announces "I'm one tile away", and it is a yaku.</p>`)},
      {type:'tsumo',say:tr(`<p><b>③ あがり牌を引いた！</b></p><p>8萬が来て ${tl('678m')} が完成しました。</p><p><b>「ツモ」</b>を押してください。</p>`,`<p><b>③ You drew the winning tile!</b></p><p>The 8 of Characters completes ${tl('678m')}.</p><p>Press <b>"Tsumo"</b> (win by self-draw).</p>`)}
    ],tr('<p>ほかの人の番です。</p><p>リーチ後は手を変えられないので、あがり牌でなければ自動で捨てます。</p>','<p>It\'s another player\'s turn.</p><p>After Riichi your hand is locked, so unless you draw a winner, the drawn tile is discarded automatically.</p>'));
    await run({hands:[T('234m67m345p78s55s4z'),null,null,null],draws:[17,27,28,29,23,8,18,30,27,28,29,0,7],dora:33});
    const afterFirst=G;
    await slides(MID,afterFirst);
    tut=makeTut([
      {type:'discard',tile:29,say:tr(`<p><b>① いらない牌を捨てる。</b></p><p>${tile(29)} は1枚だけの風牌です。<b>西</b>を捨てましょう。</p>`,`<p><b>① Discard a useless tile.</b></p><p>${tile(29)} is a lone wind tile. Discard the <b>West</b>.</p>`)},
      {type:'pon',say:tr(`<p><b>② ポン！</b></p><p>右の人が ${tile(31)} を捨てました。手の2枚と合わせて3枚にできます。</p><p><b>「ポン」</b>を押してください。</p>`,`<p><b>② Pon!</b></p><p>The player on your right discarded ${tile(31)}. Together with the 2 in your hand, that makes 3.</p><p>Press <b>"Pon"</b> (call a triplet).</p>`)},
      {type:'discard',tile:0,say:tr(`<p><b>③ 鳴いたら1枚捨てる。</b></p><p>${tile(0)} を捨てるとテンパイ。${tl('45s')} が残り、${tile(20)} か ${tile(23)} を待ちます。</p>`,`<p><b>③ After calling, discard one tile.</b></p><p>Discard ${tile(0)} to reach Tenpai. ${tl('45s')} remains, waiting on ${tile(20)} or ${tile(23)}.</p>`)},
      {type:'ron',say:tr(`<p><b>④ ロン！</b></p><p>右の人が ${tile(23)} を捨てました。あなたのあがり牌です。</p><p><b>「ロン」</b>を押してください。</p>`,`<p><b>④ Ron!</b></p><p>The player on your right discarded ${tile(23)}. It's your winning tile.</p><p>Press <b>"Ron"</b> (win on a discard).</p>`)}
    ],tr('<p>ほかの人の番です。捨て牌をよく見ていましょう。</p>','<p>It\'s another player\'s turn. Watch their discards.</p>'));
    await run({hands:[T('55z345m234p88p45s3z'),null,null,null],draws:[0,31,23],dora:24});
    const last=G;
    await slides(OUTRO,last);
    const c=await choose(tr(`<h2>チュートリアル完了！</h2><p>引く・捨てる・リーチ・ツモ・ポン・ロン。麻雀の基本の動きは全部できました。</p>`,`<h2>Tutorial complete!</h2><p>Draw, discard, Riichi, Tsumo, Pon, Ron. You've done all the basic moves of mahjong.</p>`),[[tr('タイトルへ','To title')],[tr('ヒント付きで対局（やさしい・1局）','Play with hints (Easy, 1 round)'),'gold']]);
    if(!gameAlive(last))throw new Abort();
    if(c){const keep=cfg.rounds;cfg.level=1;cfg.hint=true;cfg.nocall=false;cfg.rounds=1;startGame();cfg.rounds=keep;}else toTitle();
  })().catch(swallow);
}
