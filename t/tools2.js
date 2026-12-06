const {launch}=require('./cdp.js');const seed=require('./seed2.js');
(async()=>{
 const b=await launch(9431,390,844,2);
 const st=JSON.stringify(seed());
 await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.s){localStorage.setItem('weighrec.v1',${JSON.stringify(st)});sessionStorage.s=1}`});
 await b.send('Page.navigate',{url:'http://127.0.0.1:8101/index.html?dk=3'});await b.sleep(2500);
 console.log('bV5 hidden:',await b.ev(`(function(){var b=document.getElementById('bV5');return !b||getComputedStyle(b).display==='none'||!b.offsetParent})()`));
 await b.ev(`document.getElementById('bMore').click()`);await b.sleep(800);
 console.log('sections:',await b.ev(`JSON.stringify([...document.querySelectorAll('#moreBody .sec')].map(s=>(s.querySelector('.gh')||{}).textContent||''))`));
 console.log('items:',await b.ev(`JSON.stringify([...document.querySelectorAll('#moreBody button')].map(x=>(x.querySelector('.gh')||x).textContent.trim().slice(0,40)))`));
 await b.shot('shots/v1811_more2.png');
 // open the comparison item
 console.log('cmp opens:',await b.ev(`(function(){var x=document.getElementById('v5cmp');if(!x)return 'missing';x.click();return 'ok'})()`));
 await b.sleep(900);
 console.log('open modals:',await b.ev(`JSON.stringify([...document.querySelectorAll('.modal.show,#rep.show')].map(e=>e.id))`));
 await b.shot('shots/v1811_cmp.png');
 await b.ev(`document.querySelectorAll('.modal.show,#rep.show').forEach(e=>e.classList.remove('show'))`);await b.sleep(300);
 console.log('set opens:',await b.ev(`(function(){var x=document.getElementById('v5set');if(!x)return 'missing';x.click();return 'ok'})()`));
 await b.sleep(900);
 console.log('open modals2:',await b.ev(`JSON.stringify([...document.querySelectorAll('.modal.show,#rep.show')].map(e=>e.id))`));
 b.close();
})();
