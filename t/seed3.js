const base=require('./seed.js');
module.exports=function(){
  const s=base();
  s.ages={1:{d:70,on:'2026-12-06'},2:{d:70,on:'2026-12-06'},3:{d:56,on:'2026-12-06'},6:{d:63,on:'2026-12-06'}};
  for(let p=1;p<=3;p++){ if(s.pens['3-'+p]) s.pens['4-'+p]={counts:Object.assign({},s.pens['3-'+p].counts),hist:(s.pens['3-'+p].hist||[]).slice()}; }
  s.scope='all'; s.view='station';
  return s;
};
