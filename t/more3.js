const {launch}=require('./cdp.js');const seed=require('./seed2.js');
(async()=>{
 const b=await launch(9451,390,844,2);
 const st=JSON.stringify(seed());
 await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.s){localStorage.setItem('weighrec.v1',${JSON.stringify(st)});sessionStorage.s=1}`});
 await b.send('Page.navigate',{url:'http://127.0.0.1:8101/index.html?dk=4'});await b.sleep(2600);
 await b.ev(`document.getElementById('bMore').click()`);await b.sleep(800);
 await b.shot('shots/v1811_more_top.png');
 await b.ev(`(function(){var e=document.querySelector('#mMore .box');e.scrollTop=e.scrollHeight;var l=document.getElementById('moreBody');if(l)l.scrollTop=l.scrollHeight;return 1})()`);
 await b.sleep(500);
 await b.shot('shots/v1811_more_bottom.png');
 console.log('tools btn visible:',await b.ev(`(function(){var b=document.getElementById('bV5');return !!b&&!!b.offsetParent})()`));
 console.log('items order:',await b.ev(`JSON.stringify([...document.querySelectorAll('#moreBody button')].map(x=>x.textContent.trim().slice(0,28)))`));
 b.close();
})();
