const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const errs=[];const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){
 const fake=()=>new Proxy(function(){},{get:(t,k)=>k=='currentTime'?0:k=='sampleRate'?44100:k=='state'?'running':k=='createBuffer'?()=>({getChannelData:()=>new Float32Array(8000)}):fake(),set:()=>true,apply:()=>fake()});
 w.AudioContext=function(){return fake()};w.Element.prototype.scrollIntoView=()=>{};
 w.addEventListener('error',e=>errs.push(e.message))}});
const w=dom.window,d=w.document,$=id=>d.getElementById(id);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fail=0;const ok=(c,m)=>{console.log(c?'PASS':'FAIL',m);if(!c)fail++};
const sq=n=>d.querySelector('.sq[data-i="'+((8-n[1])*8+n.charCodeAt(0)-97)+'"]');
const click=n=>sq(n).dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const ev=s=>w.eval(s);
(async()=>{
 // lobby
 ok(!$('lobby').hidden&&$('game').hidden,'lobby visible first');
 ok(d.title=='Chess'&&d.documentElement.lang=='en','english title');
 d.querySelector('[data-g=mode] [data-v=t]').click();d.querySelector('[data-g=lvl] [data-v="1"]').click();
 $('start').click();
 ok($('lobby').hidden&&!$('game').hidden,'game shown');ok(!$('coach').hidden&&!$('hintb').hidden,'coach UI shown');
 ok(d.querySelectorAll('.sq').length==64,'64 squares');
 click('e2');ok(d.querySelectorAll('.mv').length==2,'e2 shows 2 legal targets');click('e4');
 ok(ev('H.length')==2,'move played');ok(/👍|👎/.test($('coach').textContent),'coach thumb after my move');
 await sleep(1200);ok(ev('H.length')==3,'robot replied');ok(d.querySelectorAll('#coach .fb').length==2,'coach rates both moves');
 ok(/[👍👎]/u.test($('mv').textContent),'thumbs in move list');
 $('hintb').click();ok(d.querySelectorAll('.hint').length==2,'hint highlights 2 squares');
 $('undo').click();ok(ev('H.length')==1,'undo takes back both plies');

 // fool's mate in two-player mode
 $('menu').click();ok(!$('lobby').hidden,'menu returns to lobby');
 d.querySelector('[data-g=mode] [data-v="2"]').click();$('start').click();
 for(const[a,b]of[['f2','f3'],['e7','e5'],['g2','g4'],['d8','h4']]){click(a);click(b)}
 ok(/Checkmate – Black wins/.test($('st').textContent),'fool mate detected: '+$('st').textContent);
 click('a2');ok(ev('H.length')==5,'no moves after game over');
 // review of finished game
 $('rvb').click();await sleep(300);ok(!$('rv').hidden&&ev('rv')==4,'review opens at last ply');
 ok(/accuracy/.test($('sum').textContent)&&$('gr').querySelector('polygon'),'review summary + graph');
 $('rp').click();ok(ev('rv')==3,'review back one');d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowLeft'}));ok(ev('rv')==2,'arrow key');
 $('gr').dispatchEvent(new w.MouseEvent('click',{bubbles:true,clientX:0}));ok(ev('rv')==0,'graph click');
 ok(/Starting position/.test($('ri').textContent),'start info');
 $('rx').click();ok(ev('rv')==null&&$('rv').hidden,'exit review');
 // promotion
 $('menu').click();d.querySelector('[data-g=mode] [data-v="2"]').click();$('start').click();
 ev(`H[0].s={b:Array(64).fill(null),t:"w",c:"",ep:-1,hm:0};H[0].s.b[60]="K";H[0].s.b[4]="k";H[0].s.b[8]="P";H[0].s.b[15]="r";render()`);
 click('a7');click('a8');
 ok(!$('promo').hidden&&$('promo').children.length==4,'promotion dialog with 4 choices');
 $('promo').children[3].click();
 ok(ev('cur().b[0]')=='N'&&ev('H[1].san')=='a8=N','promoted to knight: '+ev('H[1].san'));
 // castling + en passant + flip + sound toggle
 $('menu').click();d.querySelector('[data-g=mode] [data-v="2"]').click();$('start').click();
 for(const[a,b]of[['e2','e4'],['a7','a6'],['e4','e5'],['d7','d5'],['e5','d6'],['a6','a5'],['g1','f3'],['a5','a4'],['f1','e2'],['a4','a3'],['e1','g1']]){click(a);click(b)}
 ok(ev('H.length')==12&&ev('H[5].san')=='exd6'&&ev('H[11].san')=='O-O','en passant + castling: '+ev('H.map(h=>h.san).join(" ")'));
 $('flip').click();ok(ev('flip')===true&&d.querySelectorAll('.sq').length==64,'flip');
 $('snd').click();ok($('snd').textContent=='Sound: off','sound toggle');
 // engine levels never crash & robot as black
 for(const lv of['1','2','3']){$('menu').click();d.querySelector('[data-g=mode] [data-v="r"]').click();d.querySelector('[data-g=lvl] [data-v="'+lv+'"]').click();d.querySelector('[data-g=side] [data-v="b"]').click();$('start').click();await sleep(800);
  ok(ev('H.length')==2&&ev('flip')===true,'level '+lv+': robot opens as white, board flipped')}
 ok(errs.length==0,'no runtime errors '+errs.join('|'));
 console.log(fail?fail+' FAILED':'ALL PASSED');process.exit(fail?1:0)
})();
