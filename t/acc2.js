const {launch}=require('./cdp.js');const seed=require('./seed2.js');
(async()=>{
 const b=await launch(9462,390,844,2);
 const st=JSON.stringify(seed());
 await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.s){localStorage.setItem('weighrec.v1',${JSON.stringify(st)});sessionStorage.s=1}`});
 await b.send('Page.navigate',{url:'http://127.0.0.1:8101/index.html?dk=6'});await b.sleep(2600);
 await b.ev(`document.getElementById('bMore').click()`);await b.sleep(700);
 const html=await b.ev(`document.getElementById('moreBody').innerHTML`);
 console.log(html.slice(0,1200));
 console.log('---- classes:',await b.ev(`JSON.stringify([...document.getElementById('moreBody').children].map(c=>[c.tagName,c.className,(c.textContent||'').trim().slice(0,24)]))`));
 b.close();
})();
