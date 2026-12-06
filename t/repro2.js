const {launch}=require('./cdp.js');const seed=require('./seed.js');
(async()=>{const b=await launch(9362,390,844,2);
const st=JSON.stringify(seed());
await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.s){localStorage.setItem('weighrec.v1',${JSON.stringify(st)});sessionStorage.s=1}`});
await b.send('Page.navigate',{url:'http://127.0.0.1:8099/index.html'});await b.sleep(2500);
const dump=()=>b.ev(`JSON.stringify([...document.querySelectorAll('#moreBody .gh')].map(h=>({t:h.textContent.trim().slice(0,18),cl:h.classList.contains('cl'),secCl:(h.nextElementSibling&&h.nextElementSibling.className)})))`);
const clickTxt=async(t)=>{const r=await b.ev(`(function(){var l=[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&x.textContent.trim()===${JSON.stringify(t)});if(!l.length)return 'none';l[l.length-1].click();return 'ok'})()`);await b.sleep(600);return r;};
for (const sc of ['عام المحطة','عام ذكور','عام إناث','ذكور']) {
  console.log('=== scope',sc,await clickTxt(sc));
  await b.ev(`document.getElementById('bMore').click()`);await b.sleep(500);
  console.log('before',await dump());
  const h=await b.ev(`(function(){var h=[...document.querySelectorAll('#moreBody .gh')].find(x=>x.textContent.indexOf('النتائج')===0);if(!h)return 'noh';h.click();return 'clicked'})()`);
  await b.sleep(500);
  console.log('header click',h,'after',await dump());
  const r=await b.ev(`(function(){var x=document.querySelector('#moreBody button[data-m="report"]');if(!x)return 'missing';x.click();return 'clicked'})()`);
  await b.sleep(1000);
  console.log('report item',r,await b.ev(`JSON.stringify([...document.querySelectorAll('.modal.show,#rep.show')].map(x=>x.id))`));
  await b.shot('shots/state_'+sc.replace(/ /g,'_')+'.png');
  await b.ev(`document.querySelectorAll('.modal.show,#rep.show').forEach(e=>e.classList.remove('show'))`);await b.sleep(300);
}
b.close();})();
