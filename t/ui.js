const {launch}=require('./cdp.js');const seed=require('./seed.js');
(async()=>{const b=await launch(9364,390,844,2);
const st=JSON.stringify(seed());
await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.s){localStorage.setItem('weighrec.v1',${JSON.stringify(st)});sessionStorage.s=1}`});
await b.send('Page.navigate',{url:'http://127.0.0.1:8099/index.html'});await b.sleep(2500);
console.log('TOPBUTTONS',await b.ev(`JSON.stringify([...document.querySelectorAll('button')].filter(x=>x.offsetParent).map(x=>(x.id||'.'+x.className)+'|'+x.textContent.trim().slice(0,26)))`));
console.log('MODALS',await b.ev(`JSON.stringify([...document.querySelectorAll('[id]')].filter(e=>/^(m|v)[A-Z0-9]/.test(e.id)).map(e=>e.id))`));
b.close();})();
