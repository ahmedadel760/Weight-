const {launch}=require('./cdp.js');const seed=require('./seed2.js');
(async()=>{
 const b=await launch(9442,390,844,2);
 const st=JSON.stringify(seed());
 await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.s){localStorage.setItem('weighrec.v1',${JSON.stringify(st)});sessionStorage.s=1}`});
 await b.send('Page.navigate',{url:'http://127.0.0.1:8101/index.html'});await b.sleep(6000);
 console.log('text',JSON.stringify((await b.ev(`document.body.innerText`)).slice(0,120)));
 console.log('ids',await b.ev(`JSON.stringify(['bMore','bV5','navH','moreBody','dk','splash'].map(i=>i+':'+!!document.getElementById(i)))`));
 b.close();
})();
