(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.MixEngine=factory();})(typeof self!=='undefined'?self:this,function(){
'use strict';
var SYM=['NOTE','CASSETTE','STAR','EQ','HEADPHONES','VINYL','BOOMBOX','MIC','SEVEN','WILD','GIFT','HAT'];
var I={};SYM.forEach(function(n,i){I[n]=i;});
var WILD=I.WILD,GIFT=I.GIFT,HAT=I.HAT,SEVEN=I.SEVEN;
var BETS=[25,50,100,250,500,1000];
var LINES=[[1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],[0,0,1,0,0],[2,2,1,2,2],[1,0,0,0,1],[1,2,2,2,1],[0,1,1,1,0],[2,1,1,1,2],[1,0,1,0,1],[1,2,1,2,1],[0,1,0,1,0],[2,1,2,1,2],[1,1,0,1,1],[1,1,2,1,1],[0,0,1,2,2],[2,2,1,0,0],[0,2,0,2,0],[2,0,2,0,2],[1,0,2,0,1],[1,2,0,2,1],[0,2,2,2,0],[2,0,0,0,2]];
var CFG={
 pay:[[5,17,60],[5,17,60],[8,24,70],[8,24,70],[14,40,140],[14,40,140],[24,72,280],[36,115,450],[50,170,900]],
 scatPay:{3:2,4:10,5:50},fsAward:{3:8,4:12,5:20},fsMax:60,capX:5000,jackpotRate:0.01,jackpotSeedX:100,
 pickTable:[[2,30],[3,25],[5,20],[8,12],[12,7],[20,4],[50,1],['J',1]],pickBoxes:12,pickCount:3,
 base:[[8,8,7,7,6,6,5,4,3,0,1,0],[7,7,7,6,6,6,5,4,3,5,3,3],[7,7,7,6,6,6,5,4,3,4,3,3],[7,7,7,6,6,6,5,4,3,5,3,3],[8,8,7,7,6,6,5,4,3,0,1,0]],
 free:[[8,8,7,7,6,6,5,4,3,0,1,0],[7,7,7,6,6,6,5,4,3,4,3,0],[7,7,7,6,6,6,5,4,3,3,3,0],[7,7,7,6,6,6,5,4,3,4,3,0],[8,8,7,7,6,6,5,4,3,0,1,0]]
};
function mulberry(seed){var a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function seeded(seed){var nx=mulberry(seed);return{kind:'seeded',next:nx,int:function(n){return Math.floor(nx()*n);}};}
function secure(c){var g=c||(typeof crypto!=='undefined'?crypto:null);var buf=new Uint32Array(1);function raw(){g.getRandomValues(buf);return buf[0];}
 return{kind:'crypto',next:function(){return raw()/4294967296;},int:function(n){var lim=4294967296-(4294967296%n),x;do{x=raw();}while(x>=lim);return x%n;}};}
function buildStrip(counts,seed){var a=[];counts.forEach(function(c,s){for(var i=0;i<c;i++)a.push(s);});var r=mulberry(seed);
 for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1));var t=a[i];a[i]=a[j];a[j]=t;}
 for(var p=0;p<6;p++){for(i=0;i<a.length;i++){var n=a.length,b=a[(i+1)%n];if(a[i]===b){var k=(i+2+Math.floor(r()*(n-3)))%n;if(a[k]!==b&&a[(k+1)%n]!==b&&a[(k+n-1)%n]!==b){var u=a[(i+1)%n];a[(i+1)%n]=a[k];a[k]=u;}}}}
 return a;}
var BASE=[],FREE=[];
function rebuild(){BASE.length=0;FREE.length=0;CFG.base.forEach(function(c,i){BASE.push(buildStrip(c,1000+i));});CFG.free.forEach(function(c,i){FREE.push(buildStrip(c,2000+i));});}
rebuild();
function genGrid(rng,strips){var stops=[],grid=[];for(var r=0;r<5;r++){var s=strips[r],n=s.length,p=rng.int(n);stops.push(p);grid.push([s[p],s[(p+1)%n],s[(p+2)%n]]);}return{stops:stops,grid:grid};}
function gridFromStops(stops,strips){return stops.map(function(p,r){var s=strips[r],n=s.length;return[s[p%n],s[(p+1)%n],s[(p+2)%n]];});}
function evalGrid(grid,bet){var lb=bet/25,lines=[],lineTotal=0,g=0,hr=[false,false,false,false,false];
 for(var r=0;r<5;r++)for(var w=0;w<3;w++){var s=grid[r][w];if(s===GIFT)g++;if(s===HAT)hr[r]=true;}
 for(var L=0;L<25;L++){var ln=LINES[L],base=-1,cnt=0;
  for(var r2=0;r2<5;r2++){var s2=grid[r2][ln[r2]];if(s2===WILD){cnt++;continue;}if(s2===GIFT||s2===HAT)break;if(base<0)base=s2;else if(s2!==base)break;cnt++;}
  if(cnt>=3){var sym=base<0?SEVEN:base,mult=CFG.pay[sym][cnt-3],pay=mult*lb;var cells=[];for(var q=0;q<cnt;q++)cells.push([q,ln[q]]);lines.push({line:L+1,sym:sym,count:cnt,mult:mult,pay:pay,cells:cells});lineTotal+=pay;}}
 var sp=g>=3?CFG.scatPay[Math.min(g,5)]*bet:0;
 return{lines:lines,lineTotal:lineTotal,gifts:g,scatterPay:sp,fsAward:g>=3?CFG.fsAward[Math.min(g,5)]:0,pick:(hr[1]&&hr[2]&&hr[3]),total:lineTotal+sp};}
var PT_TOTAL=CFG.pickTable.reduce(function(a,b){return a+b[1];},0);
function drawPrize(rng){var x=rng.int(PT_TOTAL);for(var i=0;i<CFG.pickTable.length;i++){x-=CFG.pickTable[i][1];if(x<0)return CFG.pickTable[i][0];}return CFG.pickTable[0][0];}
function drawPick(rng){var a=[],j=false;for(var i=0;i<CFG.pickBoxes;i++){var p=drawPrize(rng);if(p==='J'){if(j)p=50;else j=true;}a.push(p);}return a;}
function pickValue(prizes,picks,bet,pool,allowJackpot){var win=0,jp=false;picks.forEach(function(i){var p=prizes[i];if(p==='J'){if(allowJackpot){jp=true;win+=Math.floor(pool);}else win+=50*bet;}else win+=p*bet;});return{win:win,jackpot:jp};}
function newPool(bet){return CFG.jackpotSeedX*bet;}
function freeSpin(rng,bet,sticky){var o=genGrid(rng,FREE),g=o.grid,key={};sticky.forEach(function(p){key[p[0]+','+p[1]]=1;g[p[0]][p[1]]=WILD;});
 var added=[];for(var r=1;r<=3;r++)for(var w=0;w<3;w++)if(g[r][w]===WILD&&!key[r+','+w]){added.push([r,w]);}
 var ev=evalGrid(g,bet);return{stops:o.stops,grid:g,added:added,ev:ev};}
function capOf(bet){return CFG.capX*bet;}
function simulate(n,seed,bet,onProgress){var rng=seeded(seed),pool=newPool(bet);
 var st={n:n,bet:bet,wag:0,line:0,scat:0,fsLine:0,fsScat:0,pick:0,jp:0,hits:0,hitsGE:0,fsTrig:0,pickTrig:0,retrig:0,fsSpins:0,jpHits:0,cap:0,maxX:0,sum:0,sumsq:0,cls:{ret:0,norm:0,big:0,mega:0,epic:0}};
 for(var i=0;i<n;i++){st.wag+=bet;pool+=bet*CFG.jackpotRate;
  var o=genGrid(rng,BASE),ev=evalGrid(o.grid,bet);var tot=ev.total;st.line+=ev.lineTotal;st.scat+=ev.scatterPay;
  var baseWin=ev.total;if(baseWin>0){st.hits++;if(baseWin>=bet)st.hitsGE++;}
  var cap=capOf(bet),round=tot;
  if(ev.pick&&round<cap){st.pickTrig++;var pr=drawPick(rng),ix=[0,1,2];var pv=pickValue(pr,ix,bet,pool,true);
   var pw=pv.win;if(pv.jackpot){st.jpHits++;var jv=Math.floor(pool);st.jp+=jv;pw-=jv;pool=newPool(bet);}st.pick+=pw;round+=pv.win;}
  if(ev.fsAward>0&&round<cap){st.fsTrig++;var left=ev.fsAward,awarded=ev.fsAward,sticky=[];
   while(left>0&&round<cap){left--;st.fsSpins++;var f=freeSpin(rng,bet,sticky);f.added.forEach(function(p){sticky.push(p);});
    st.fsLine+=f.ev.lineTotal;st.fsScat+=f.ev.scatterPay;round+=f.ev.total;
    if(f.ev.fsAward>0&&awarded<CFG.fsMax){var add=Math.min(f.ev.fsAward,CFG.fsMax-awarded);left+=add;awarded+=add;st.retrig++;}}}
  var x;if(round>=cap){st.cap++;}
  x=Math.min(round,cap)/bet;if(x>st.maxX)st.maxX=x;st.sum+=x;st.sumsq+=x*x;
  if(round>0){if(round<bet)st.cls.ret++;else if(x>=50)st.cls.epic++;else if(x>=30)st.cls.mega++;else if(x>=15)st.cls.big++;else st.cls.norm++;}
  if(onProgress&&i%1000000===0)onProgress(i);}
 st.poolEnd=pool;return st;}
function report(st){var w=st.wag,r=function(v){return+(100*v/w).toFixed(3);};
 var comp={baseLines:r(st.line),baseScatter:r(st.scat),freeSpinLines:r(st.fsLine),freeSpinScatter:r(st.fsScat),pickBonus:r(st.pick),jackpot:r(st.jp)};
 var tot=r(st.line+st.scat+st.fsLine+st.fsScat+st.pick+st.jp);var mean=st.sum/st.n,sd=Math.sqrt(st.sumsq/st.n-mean*mean);
 return{spins:st.n,bet:st.bet,rtpPct:tot,components:comp,hitRatePct:+(100*st.hits/st.n).toFixed(3),hitRateExclReturnedPct:+(100*st.hitsGE/st.n).toFixed(3),
  freeSpinTriggerOneIn:+(st.n/Math.max(1,st.fsTrig)).toFixed(1),pickTriggerOneIn:+(st.n/Math.max(1,st.pickTrig)).toFixed(1),retriggers:st.retrig,fsTriggers:st.fsTrig,pickTriggers:st.pickTrig,jackpotHits:st.jpHits,
  jackpotOneIn:st.jpHits?+(st.n/st.jpHits).toFixed(0):null,volatilitySD:+sd.toFixed(3),maxWinX:+st.maxX.toFixed(1),capHits:st.cap,winClasses:st.cls,avgFsSpinsPerTrigger:st.fsTrig?+(st.fsSpins/st.fsTrig).toFixed(2):0};}
return{rebuild:rebuild,SYM:SYM,I:I,BETS:BETS,LINES:LINES,CFG:CFG,BASE:BASE,FREE:FREE,seeded:seeded,secure:secure,genGrid:genGrid,gridFromStops:gridFromStops,evalGrid:evalGrid,drawPick:drawPick,pickValue:pickValue,newPool:newPool,freeSpin:freeSpin,capOf:capOf,simulate:simulate,report:report};
});
