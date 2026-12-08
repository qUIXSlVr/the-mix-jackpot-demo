const E=require('./engine.js');
const n=+process.argv[2]||1000000;
const seed=+process.argv[3]||12345;
const t=Date.now();
const st=E.simulate(n,seed,100);
console.log(JSON.stringify(E.report(st),null,1),(Date.now()-t)+'ms');
