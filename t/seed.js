function rnd(seed){let s=seed;return()=>{s=(s*16807)%2147483647;return s/2147483647;};}
module.exports=function(){
 const R=rnd(42);const pens={};const ages={};
 for(let h=1;h<=6;h++){const np=h===6?8:5;const base=h===6?[1180,1240][0]:[820,840,860,810,790][h-1]||800;
  for(let p=1;p<=np;p++){const hist=[],counts={};const n=h<=3?(40+Math.floor(R()*30)):(h===6?25+Math.floor(R()*20):0);
   for(let i=0;i<n;i++){let w=Math.round((base+(R()-0.5)*(h===6?260:200)+ (R()-0.5)*(R()-0.5)*300)/20)*20;hist.push(w);counts[w]=(counts[w]||0)+1;}
   pens[h+'-'+p]={counts,hist};}}
 ages[1]={d:21,on:'2026-12-02'};ages[2]={d:21,on:'2026-12-02'};ages[3]={d:22,on:'2026-12-02'};ages[6]={d:24,on:'2026-12-02'};
 return {settings:{min:100,max:5000,step:20,target:100,v8:1},theme:'forest',accent:null,tv:2,hv:3,pens,ages,scope:'all',cur:{h:1,p:1},lastP:{},hist:undefined};
};
