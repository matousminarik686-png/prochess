const fs=require('fs');const h=fs.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');
const js=h.match(/<script>([\s\S]*)<\/script>/)[1];
const eng=js.slice(0,js.indexOf('/* zvuk */'));
const fn=new Function(eng+';return{init,legal,mk,gen,inChk,nm,best,scores,san,col}');
const E=fn();
function perft(s,d){if(!d)return 1;let n=0;for(const m of E.legal(s)){if(m.p){for(const u of 'QRBN')n+=perft(E.mk(s,Object.assign({},m,{pp:u})),d-1)}else n+=perft(E.mk(s,m),d-1)}return n}
function fen(f){const[p,t,c,ep]=f.split(' ');const b=[];for(const ch of p.replace(/\//g,'')){if(/\d/.test(ch))for(let i=0;i<+ch;i++)b.push(null);else b.push(ch)}
return{b,t,c:c=='-'?'':c,ep:ep=='-'?-1:(ep.charCodeAt(0)-97)+(8-ep[1])*8,hm:0}}
// promotion perft must count 4 pieces; my perft counts Q + 3 other(approx N for all) fine
const tests=[['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -',[20,400,8902,197281]],
['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -',[48,2039,97862]],
['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -',[14,191,2812,43238]],
['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq -',[6,264,9467]]];
for(const[f,exp]of tests){const s=fen(f);exp.forEach((e,i)=>{const t=Date.now();const r=perft(s,i+1);console.log(f.slice(0,20),'d'+(i+1),r,e,r==e?'OK':'MISMATCH',Date.now()-t+'ms');if(r!=e)process.exitCode=1})}
