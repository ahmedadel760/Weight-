const {launch}=require('./cdp.js');const seed=require('./seed.js');
(async()=>{const b=await launch(9366,390,844,2);
const st=JSON.stringify(seed());
await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.s){localStorage.setItem('weighrec.v1',${JSON.stringify(st)});sessionStorage.s=1}`});
await b.send('Page.navigate',{url:'http://127.0.0.1:8099/index.html'});await b.sleep(2500);
console.log('BEFORE',await b.ev(`(function(){var m=document.getElementById('v5m');return m?m.outerHTML.slice(0,1500):'no v5m yet'})()`));
await b.ev(`document.getElementById('bV5').click()`);await b.sleep(800);
console.log('AFTER',await b.ev(`(function(){var m=document.getElementById('v5m');return m.outerHTML.replace(/\\s+/g,' ').slice(0,2000)})()`));
b.close();})();
