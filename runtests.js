const E=require('./engine.js');
const T=require('./tests.js');
const r=T.run(E);
r.forEach(x=>console.log((x.pass?'PASS ':'FAIL ')+x.name+(x.detail?'  ['+x.detail+']':'')));
console.log(r.filter(x=>x.pass).length+'/'+r.length+' passed');
