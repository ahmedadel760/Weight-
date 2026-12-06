const {launch}=require('./cdp.js');const seed=require('./seed2.js');
(async()=>{
 const b=await launch(9441,390,844,2);
 const st=JSON.stringify(seed());
 await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.s){localStorage.setItem('weighrec.v1',${JSON.stringify(st)});sessionStorage.s=1}`});
 await b.send('Page.navigate',{url:'http://127.0.0.1:8101/index.html?dk=2'});await b.sleep(3000);
 console.log('bV5?',await b.ev(`!!document.getElementById('bV5')`));
 console.log('v5m?',await b.ev(`!!document.getElementById('v5m')`));
 console.log('v5cmp?',await b.ev(`!!document.getElementById('v5cmp')`));
 await b.ev(`document.getElementById('bMore').click()`);await b.sleep(700);
 console.log('moreBody len',await b.ev(`(document.getElementById('moreBody')||{}).innerHTML?document.getElementById('moreBody').innerHTML.length:0`));
 console.log('btns',await b.ev(`document.querySelectorAll('#moreBody button').length`));
 console.log('errors',await b.ev(`JSON.stringify(window.__err||[])`));
 b.close();
})();
