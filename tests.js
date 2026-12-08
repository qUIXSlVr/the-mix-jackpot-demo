(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.MixTests=factory();})(typeof self!=='undefined'?self:this,function(){
'use strict';
function run(E){
 var R=[],I=E.I,C=E.CFG;
 function t(name,fn){var ok=false,d='';try{var r=fn();ok=r===true||(r&&r.ok);d=r&&r.d||'';}catch(e){d='exception '+e.message;}R.push({name:name,pass:!!ok,detail:d});}
 function clean(){var a=[I.NOTE,I.CASSETTE,I.STAR],b=[I.EQ,I.HEADPHONES,I.VINYL];return[a.slice(),b.slice(),a.slice(),b.slice(),a.slice()];}
 t('No-win grid pays 0',function(){var e=E.evalGrid(clean(),100);return{ok:e.total===0&&e.lines.length===0,d:'total '+e.total};});
 t('Line win: 3 MIC on line 2 (top row)',function(){var g=clean();for(var r=0;r<3;r++)g[r][0]=I.MIC;var e=E.evalGrid(g,100),l=e.lines.filter(function(x){return x.line===2;})[0];return{ok:!!l&&l.count===3&&l.pay===C.pay[I.MIC][0]*4,d:l?('pay '+l.pay):'none'};});
 t('Wild substitutes (MIC,WILD,MIC)',function(){var g=clean();g[0][1]=I.MIC;g[1][1]=I.WILD;g[2][1]=I.MIC;var e=E.evalGrid(g,100),l=e.lines.filter(function(x){return x.line===1;})[0];return{ok:!!l&&l.sym===I.MIC&&l.count===3,d:l?('count '+l.count):'none'};});
 t('Wild never substitutes for Gift or Hat',function(){var g=clean();g[0][1]=I.MIC;g[1][1]=I.GIFT;g[2][1]=I.WILD;var e=E.evalGrid(g,100);return e.lines.filter(function(x){return x.line===1;}).length===0;});
 t('Wild-only line pays as SEVEN',function(){var g=clean();g[0][1]=I.WILD;g[1][1]=I.WILD;g[2][1]=I.WILD;g[3][1]=I.GIFT;var e=E.evalGrid(g,100),l=e.lines.filter(function(x){return x.line===1;})[0];return!!l&&l.sym===I.SEVEN&&l.count===3;});
 t('Line pays left to right only',function(){var g=clean();g[1][1]=I.MIC;g[2][1]=I.MIC;g[3][1]=I.MIC;var e=E.evalGrid(g,100);return e.lines.filter(function(x){return x.line===1;}).length===0;});
 t('Scatter: 3 gifts pay anywhere and award free spins',function(){var g=clean();g[0][0]=I.GIFT;g[2][2]=I.GIFT;g[4][1]=I.GIFT;var e=E.evalGrid(g,100);return{ok:e.scatterPay===C.scatPay[3]*100&&e.fsAward===C.fsAward[3],d:'pay '+e.scatterPay+' spins '+e.fsAward};});
 t('Two gifts do not trigger',function(){var g=clean();g[0][0]=I.GIFT;g[2][2]=I.GIFT;var e=E.evalGrid(g,100);return e.scatterPay===0&&e.fsAward===0;});
 t('Pick bonus needs a hat on reels 2, 3 and 4',function(){var g=clean();g[1][0]=I.HAT;g[2][1]=I.HAT;g[3][2]=I.HAT;var a=E.evalGrid(g,100).pick;var g2=clean();g2[0][0]=I.HAT;g2[1][1]=I.HAT;g2[2][2]=I.HAT;var b=E.evalGrid(g2,100).pick;return{ok:a===true&&b===false,d:'reels2-4='+a+' reels1-3='+b};});
 t('Sticky wilds persist and are not re-added',function(){var rng=E.seeded(5),sticky=[[1,0],[2,1],[3,2]];var f=E.freeSpin(rng,100,sticky);var ok=sticky.every(function(p){return f.grid[p[0]][p[1]]===I.WILD;});var dup=f.added.some(function(p){return sticky.some(function(s){return s[0]===p[0]&&s[1]===p[1];});});return{ok:ok&&!dup,d:'kept '+ok+' dup '+dup};});
 t('Sticky wilds only land on reels 2-4',function(){var rng=E.seeded(9),bad=0;for(var i=0;i<4000;i++){var f=E.freeSpin(rng,100,[]);f.added.forEach(function(p){if(p[0]<1||p[0]>3)bad++;});[0,4].forEach(function(r){for(var w=0;w<3;w++)if(f.grid[r][w]===I.WILD)bad++;});}return{ok:bad===0,d:'violations '+bad};});
 t('Free-spin strips contain no Hat',function(){return E.FREE.every(function(s){return s.indexOf(I.HAT)<0;});});
 t('Strip weights match configuration',function(){var ok=true;E.BASE.forEach(function(s,r){var c=new Array(12).fill(0);s.forEach(function(x){c[x]++;});if(c.join()!==C.base[r].join())ok=false;});E.FREE.forEach(function(s,r){var c=new Array(12).fill(0);s.forEach(function(x){c[x]++;});if(c.join()!==C.free[r].join())ok=false;});return ok;});
 t('Wild and Hat only on allowed reels (base)',function(){return E.BASE[0].indexOf(I.WILD)<0&&E.BASE[4].indexOf(I.WILD)<0&&E.BASE[0].indexOf(I.HAT)<0&&E.BASE[4].indexOf(I.HAT)<0;});
 t('RNG range: secure int(n) stays in [0,n)',function(){var g={getRandomValues:function(a){for(var i=0;i<a.length;i++)a[i]=(Math.random()*4294967296)>>>0;return a;}};var rng=E.secure(typeof crypto!=='undefined'&&crypto.getRandomValues?crypto:g);var bad=0,sum=0,N=60000;for(var i=0;i<N;i++){var x=rng.int(7);if(x<0||x>=7||x%1)bad++;sum+=x;}return{ok:bad===0&&Math.abs(sum/N-3)<0.05,d:'mean '+(sum/N).toFixed(3)+' bad '+bad};});
 t('RNG: seeded generator is repeatable',function(){var a=E.seeded(42),b=E.seeded(42);for(var i=0;i<50;i++)if(a.int(1000)!==b.int(1000))return false;return true;});
 t('Pick fairness: each box has the same prize distribution',function(){var rng=E.seeded(77),N=24000,tot=[0,0,0,0,0,0,0,0,0,0,0,0],multi=0;for(var i=0;i<N;i++){var p=E.drawPick(rng),j=0;for(var k=0;k<12;k++){tot[k]+=p[k]==='J'?50:p[k];if(p[k]==='J')j++;}if(j>1)multi++;}var mn=Math.min.apply(0,tot)/N,mx=Math.max.apply(0,tot)/N;return{ok:(mx-mn)/mx<0.04&&multi===0,d:'mean per box '+mn.toFixed(2)+'-'+mx.toFixed(2)+', max one jackpot per bonus'};});
 t('Pick: prizes are drawn before choosing (choice cannot change values)',function(){var rng=E.seeded(3),pr=E.drawPick(rng),a=E.pickValue(pr,[0,1,2],100,10000,true).win,b=E.pickValue(pr,[0,1,2],100,10000,true).win;return a===b&&pr.length===12;});
 t('QA forced outcome never unlocks jackpot',function(){var pr=['J',2,2,2,2,2,2,2,2,2,2,2];var v=E.pickValue(pr,[0,1,2],100,12345,false);return{ok:v.jackpot===false&&v.win===50*100+2*100+2*100,d:'win '+v.win};});
 t('Jackpot pays the pool when unlocked',function(){var pr=['J',2,2,2,2,2,2,2,2,2,2,2];var v=E.pickValue(pr,[0,1,2],100,12345.9,true);return v.jackpot===true&&v.win===12345+400;});
 t('Win cap is 5,000x the total bet',function(){return E.capOf(100)===500000&&C.capX===5000;});
 t('Ledger: start + adj - wagered + returned = balance; never negative',function(){var rng=E.seeded(11),bal=10000,st=10000,adj=0,wag=0,ret=0,min=bal;for(var i=0;i<20000;i++){var bet=E.BETS[rng.int(6)];if(bal<bet){adj+=10000;bal+=10000;}bal-=bet;wag+=bet;var o=E.genGrid(rng,E.BASE),ev=E.evalGrid(o.grid,bet),w=Math.min(ev.total,E.capOf(bet));bal+=w;ret+=w;if(bal<min)min=bal;if(st+adj-wag+ret!==bal)return{ok:false,d:'mismatch at '+i};}return{ok:min>=0,d:'20000 spins, min balance '+min};});
 t('All pays are whole credits at every bet level',function(){var rng=E.seeded(21);for(var i=0;i<20000;i++){var bet=E.BETS[rng.int(6)],o=E.genGrid(rng,E.BASE),ev=E.evalGrid(o.grid,bet);if(ev.total%1)return false;}return true;});
 return R;}
return{run:run};
});
