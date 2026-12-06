const {launch}=require('./cdp.js');const fs=require('fs');const seed=require('./seed2.js');
(async()=>{
 // ---- phone: splash, more menu in group screen, tools menu
 const b=await launch(9401,390,844,2);
 const st=JSON.stringify(seed());
 await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.s){localStorage.setItem('weighrec.v1',${JSON.stringify(st)});sessionStorage.s=1}`});
 // splash checks
 let uniq=new Set(),rep=0,prev=null;
 for(let i=0;i<12;i++){
   await b.send('Page.navigate',{url:'http://127.0.0.1:8099/index.html'});await b.sleep(300);
   const t=await b.ev(`document.getElementById('dk').textContent`);
   uniq.add(t); if(t===prev)rep++; prev=t;
 }
 console.log('splash: unique',uniq.size,'of 12 launches, immediate repeats',rep);
 await b.send('Page.navigate',{url:'http://127.0.0.1:8099/index.html?dk=5'});await b.sleep(400);
 await b.shot('shots/v1811_splash.png');
 console.log('splash text',await b.ev(`document.getElementById('dk').textContent`));
 // app screens
 await b.sleep(1800);
 const click=async(t,ex)=>{const r=await b.ev(`(function(){var l=[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&x.textContent.trim()${ex?'===':'.indexOf'}(${JSON.stringify(t)})${ex?'':'===0'});if(!l.length)return 'none';l[l.length-1].click();return 'ok'})()`);await b.sleep(500);return r;};
 console.log('to station',await click('عام المحطة',true));
 await b.ev(`document.getElementById('bMore').click()`);await b.sleep(600);
 console.log('more visible items',await b.ev(`[...document.querySelectorAll('#moreBody button')].filter(x=>x.offsetParent).length`));
 console.log('collapsed secs',await b.ev(`document.querySelectorAll('#moreBody .sec.cl').length`));
 await b.shot('shots/v1811_more_in_station.png');
 // open a couple of items straight away
 for (const m of ['report','std','ref']){
   await b.ev(`document.getElementById('bMore').click()`);await b.sleep(400);
   const r=await b.ev(`(function(){var x=document.querySelector('#moreBody button[data-m="${m}"]');if(!x)return 'missing';x.click();return 'ok'})()`);
   await b.sleep(900);
   console.log('item',m,r,await b.ev(`JSON.stringify([...document.querySelectorAll('.modal.show,#rep.show')].map(e=>e.id))`));
   await b.ev(`document.querySelectorAll('.modal.show,#rep.show').forEach(e=>e.classList.remove('show'))`);await b.sleep(250);
 }
 // tools menu
 await b.ev(`document.getElementById('bV5').click()`);await b.sleep(700);
 console.log('tools items',await b.ev(`JSON.stringify([...document.querySelectorAll('#v5m button')].map(x=>x.textContent.trim()))`));
 await b.shot('shots/v1811_tools.png');
 b.close();
 // ---- A4 report
 const c=await launch(9402,794,1123,2);
 await c.send('Emulation.setDeviceMetricsOverride',{width:794,height:1123,deviceScaleFactor:2,mobile:false});
 await c.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.s){localStorage.setItem('weighrec.v1',${JSON.stringify(st)});sessionStorage.s=1}`});
 await c.send('Page.navigate',{url:'http://127.0.0.1:8099/index.html'});await c.sleep(2400);
 await c.ev(`document.getElementById('bMore').click()`);await c.sleep(400);
 await c.ev(`[...document.querySelectorAll('#moreBody button')].find(x=>x.dataset.m==='report').click()`);await c.sleep(1200);
 await c.shot('shots/v1811_report_phone.png');
 const pdf=await c.send('Page.printToPDF',{paperWidth:8.27,paperHeight:11.69,printBackground:true,preferCSSPageSize:true});
 fs.writeFileSync('shots/v1811_report.pdf',Buffer.from(pdf.result.data,'base64'));
 c.close();
})();
