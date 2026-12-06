const {launch}=require('./cdp.js');const seed=require('./seed.js');const fs=require('fs');
(async()=>{const b=await launch(9361,390,844,2);
const st=JSON.stringify(seed());
await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.s){localStorage.setItem('weighrec.v1',${JSON.stringify(st)});sessionStorage.s=1}`});
await b.send('Page.navigate',{url:'http://127.0.0.1:8099/index.html'});await b.sleep(2500);
const state=()=>b.ev(`JSON.stringify({view:(window.__st?1:0),shown:[...document.querySelectorAll('.modal.show,#rep.show')].map(x=>x.id)})`);
const clickTxt=async(t,ex)=>{const r=await b.ev(`(function(){var l=[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&x.textContent.trim()${ex?'===':'.indexOf'}(${JSON.stringify(t)})${ex?'':'===0'});if(!l.length)return 'none';l[l.length-1].click();return 'ok'})()`);await b.sleep(700);return r;};
console.log('start',await state());
// go to station view
console.log('station click',await clickTxt('عام المحطة',1));await b.sleep(500);
console.log('after station',await state());
await b.ev(`document.getElementById('bMore').click()`);await b.sleep(500);
console.log('more open',await state());
await b.shot('shots/before_more_in_station.png');
const items=await b.ev(`JSON.stringify([...document.querySelectorAll('#moreBody button')].map(x=>x.dataset.m+':'+x.textContent.trim()))`);
console.log(items);
for(const m of ['report','std','ref','last','exp']){
  await b.ev(`document.getElementById('bMore').click()`);await b.sleep(400);
  const r=await b.ev(`(function(){var x=document.querySelector('#moreBody button[data-m="${m}"]');if(!x)return 'missing';if(x.closest('.sec')&&x.closest('.sec').classList.contains('cl')){return 'collapsed'}x.click();return 'clicked'})()`);
  await b.sleep(900);
  console.log(m,r,await state());
  await b.ev(`document.querySelectorAll('.modal.show,#rep.show').forEach(e=>e.classList.remove('show'))`);await b.sleep(300);
}
b.close();})();
