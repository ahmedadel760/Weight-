const {launch}=require('./cdp.js');const seed=require('./seed2.js');
(async()=>{
 const b=await launch(9464,390,844,2);
 const st=JSON.stringify(seed());
 await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.s){localStorage.setItem('weighrec.v1',${JSON.stringify(st)});sessionStorage.s=1}`});
 await b.send('Page.navigate',{url:'http://127.0.0.1:8101/index.html?dk=8'});await b.sleep(2600);
 await b.ev(`document.getElementById('bMore').click()`);await b.sleep(900);
 await b.shot('shots/acc_closed.png');
 console.log('where:',await b.ev(`(function(){var out=[];document.querySelectorAll('#moreBody .sec').forEach(function(s){var h=s.previousElementSibling;out.push([(h&&h.textContent||'').trim(),[...s.querySelectorAll('button')].map(x=>x.textContent.trim().slice(0,22))])});return JSON.stringify(out)})()`));
 await b.ev(`[...document.querySelectorAll('#moreBody .gh')].find(h=>h.textContent.includes('الوزن القياسي')).click()`);await b.sleep(500);
 await b.shot('shots/acc_open.png');
 await b.ev(`[...document.querySelectorAll('#moreBody .gh')].find(h=>h.textContent.includes('حماية')).click()`);await b.sleep(500);
 await b.shot('shots/acc_open2.png');
 b.close();
})();
