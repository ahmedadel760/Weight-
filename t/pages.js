const {launch}=require('./cdp.js');const fs=require('fs');const seed=require('./seed2.js');
(async()=>{
 for (const mm of [null,240,250,258,262,266,270]){
  const b=await launch(9410+Math.floor(Math.random()*50),794,1123,1);
  await b.send('Emulation.setDeviceMetricsOverride',{width:794,height:1123,deviceScaleFactor:1,mobile:false});
  const st=JSON.stringify(seed());
  await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.s){localStorage.setItem('weighrec.v1',${JSON.stringify(st)});sessionStorage.s=1}`});
  await b.send('Page.navigate',{url:'http://127.0.0.1:8099/index.html'});await b.sleep(1800);
  await b.ev(`document.getElementById('bMore').click()`);await b.sleep(300);
  await b.ev(`[...document.querySelectorAll('#moreBody button')].find(x=>x.dataset.m==='report').click()`);await b.sleep(900);
  if(mm!==null){await b.ev(`(function(){var st=document.createElement('style');st.textContent='@media print{#rep .rpage{min-height:${mm}mm!important}}';document.head.appendChild(st);return 1})()`);}
  const pdf=await b.send('Page.printToPDF',{paperWidth:8.27,paperHeight:11.69,printBackground:true,preferCSSPageSize:true});
  const buf=Buffer.from(pdf.result.data,'base64');
  fs.writeFileSync('/tmp/t_'+mm+'.pdf',buf);
  console.log('min-height',mm,'bytes',buf.length);
  b.close();
 }
})();
