const {launch}=require('./cdp.js');const seed=require('./seed2.js');
(async()=>{
 const b=await launch(9463,390,844,2);
 const st=JSON.stringify(seed());
 await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.s){localStorage.setItem('weighrec.v1',${JSON.stringify(st)});sessionStorage.s=1}`});
 await b.send('Page.navigate',{url:'http://127.0.0.1:8101/index.html?dk=7'});await b.sleep(2600);
 await b.ev(`document.getElementById('bMore').click()`);await b.sleep(800);
 await b.shot('shots/acc_closed.png');
 const cls=async()=>await b.ev(`JSON.stringify([...document.getElementById('moreBody').children].map(c=>c.className))`);
 console.log('open classes:',await cls());
 await b.ev(`[...document.querySelectorAll('#moreBody .gh')].find(h=>h.textContent.includes('النتائج')).click()`);await b.sleep(500);
 console.log('after click:',await cls());
 await b.shot('shots/acc_open.png');
 b.close();
})();
