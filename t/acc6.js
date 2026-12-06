const {launch}=require('./cdp.js');const seed=require('./seed2.js');
(async()=>{
 const b=await launch(9466,390,844,2);
 const st=JSON.stringify(seed());
 await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.s){localStorage.setItem('weighrec.v1',${JSON.stringify(st)});sessionStorage.s=1}`});
 await b.send('Page.navigate',{url:'http://127.0.0.1:8101/index.html?dk=9'});await b.sleep(2600);
 await b.ev(`document.getElementById('bMore').click()`);await b.sleep(700);
 await b.ev(`[...document.querySelectorAll('#moreBody .gh')].find(h=>h.textContent.includes('النتائج')).click()`);await b.sleep(500);
 console.log('sec1 html:',(await b.ev(`document.querySelectorAll('#moreBody .sec')[1].innerHTML`)).slice(0,160));
 console.log('sec1 rect:',await b.ev(`(function(){var s=document.querySelectorAll('#moreBody .sec')[1];var r=s.getBoundingClientRect();var cs=getComputedStyle(s);return JSON.stringify([r.height,cs.display,cs.visibility,s.className])})()`));
 console.log('btn:',await b.ev(`(function(){var x=document.querySelector('#moreBody button[data-m=report]');if(!x)return 'none';var r=x.getBoundingClientRect();return JSON.stringify([r.height,getComputedStyle(x).display,x.offsetParent!==null])})()`));
 b.close();
})();
