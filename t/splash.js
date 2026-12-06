const {launch}=require('./cdp.js');const seed=require('./seed.js');
const W=+process.argv[2]||390, H=+process.argv[3]||844, port=+process.argv[4]||9381;
(async()=>{const b=await launch(port,W,H,2);
const st=JSON.stringify(seed());
await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.s){localStorage.setItem('weighrec.v1',${JSON.stringify(st)});sessionStorage.s=1}`});
for(let i=0;i<4;i++){
  await b.send('Page.navigate',{url:'http://127.0.0.1:8099/index.html'});await b.sleep(700);
  console.log('launch',i,await b.ev(`(function(){var d=document.getElementById('dk');var r=d.getBoundingClientRect();var sp=document.getElementById('splash').getBoundingClientRect();var cs=getComputedStyle(d);return JSON.stringify({txt:d.textContent,lines:Math.round(r.height/ (parseFloat(cs.lineHeight)||1)),w:Math.round(r.width),h:Math.round(r.height),top:Math.round(r.top),bottom:Math.round(r.bottom),spH:Math.round(sp.height),fs:cs.fontSize,ws:cs.whiteSpace,over:Math.round(d.scrollHeight-d.clientHeight)})})()`));
}
// long dhikr
await b.send('Page.navigate',{url:'http://127.0.0.1:8099/index.html?dk=7'});await b.sleep(700);
console.log('dk=7',await b.ev(`(function(){var d=document.getElementById('dk');var r=d.getBoundingClientRect();return JSON.stringify({txt:d.textContent,w:Math.round(r.width),h:Math.round(r.height),top:Math.round(r.top),bottom:Math.round(r.bottom)})})()`));
await b.shot('shots/splash_'+W+'x'+H+'.png');
b.close();})();
