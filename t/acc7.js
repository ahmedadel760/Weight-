const {launch}=require('./cdp.js');const seed=require('./seed2.js');
(async()=>{
 const b=await launch(9467,390,844,2);
 const st=JSON.stringify(seed());
 await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.s){localStorage.setItem('weighrec.v1',${JSON.stringify(st)});sessionStorage.s=1}`});
 await b.send('Page.navigate',{url:'http://127.0.0.1:8101/index.html?dk=9'});await b.sleep(2600);
 await b.ev(`document.getElementById('bMore').click()`);await b.sleep(700);
 const dump=async(tag)=>console.log(tag,await b.ev(`(function(){var s=document.querySelectorAll('#moreBody .sec')[2];var h=s.previousElementSibling;return JSON.stringify({secStyle:s.getAttribute('style'),disp:getComputedStyle(s).display,hcls:h.className,html:s.innerHTML.length})})()`));
 await dump('before');
 await b.ev(`[...document.querySelectorAll('#moreBody .gh')].find(h=>h.textContent.includes('الوزن القياسي')).click()`);
 await b.sleep(100); await dump('at100');
 await b.sleep(600); await dump('at700');
 console.log('css .sec rule:',await b.ev(`(function(){var out=[];for(var i=0;i<document.styleSheets.length;i++){var r=document.styleSheets[i].cssRules;for(var j=0;j<r.length;j++){var t=r[j].cssText||'';if(t.indexOf('.mlist')>=0&&t.indexOf('sec')>=0)out.push(t.slice(0,120))}}return JSON.stringify(out)})()`));
 b.close();
})();
