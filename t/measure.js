const {launch}=require('./cdp.js');const seed=require('./seed2.js');
(async()=>{const b=await launch(9377,794,1123,2);
await b.send('Emulation.setDeviceMetricsOverride',{width:794,height:1123,deviceScaleFactor:2,mobile:false});
const st=JSON.stringify(seed());
await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.s){localStorage.setItem('weighrec.v1',${JSON.stringify(st)});sessionStorage.s=1}`});
await b.send('Page.navigate',{url:'http://127.0.0.1:8099/index.html'});await b.sleep(2200);
await b.ev(`document.getElementById('bMore').click()`);await b.sleep(300);
await b.ev(`[...document.querySelectorAll('#moreBody button')].find(x=>x.dataset.m==='report').click()`);await b.sleep(900);
for (const media of ['screen','print']){
  await b.send('Emulation.setEmulatedMedia',{media});
  await b.sleep(300);
  console.log(media, await b.ev(`(function(){var p=document.querySelector('#rep .rpage'),f=document.querySelector('#rep .rfrm');var cp=getComputedStyle(p),cf=getComputedStyle(f);return JSON.stringify({pDisp:cp.display,pMin:cp.minHeight,pH:Math.round(p.getBoundingClientRect().height),fDisp:cf.display,fFlex:cf.flex,fH:Math.round(f.getBoundingClientRect().height)})})()`));
}
b.close();})();
