const base=require('./seed.js');
module.exports=function(){
  const s=base();
  s.ages={1:{d:70,on:'2026-12-06'},2:{d:70,on:'2026-12-06'},3:{d:70,on:'2026-12-06'},4:{d:70,on:'2026-12-06'},5:{d:70,on:'2026-12-06'}};
  s.scope='all'; s.view='station';
  return s;
};
