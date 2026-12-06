const {launch}=require('./cdp.js');const fs=require('fs');
(async()=>{
 const b=await launch(9411,390,844,2);
 for(let i=0;i<12;i++){
   await b.send('Page.navigate',{url:'http://127.0.0.1:8101/index.html?dk='+i});await b.sleep(420);
   const r=JSON.parse(await b.ev(`(function(){var e=document.getElementById('dk');var q=e.getBoundingClientRect();var p=e.closest('div');return JSON.stringify({t:e.textContent,x:q.x,y:q.y,w:q.width,h:q.height})})()`));
   const clip={x:0,y:Math.max(0,Math.round(r.y-120)),width:390,height:Math.round(r.h+240),scale:2};
   const s=await b.send('Page.captureScreenshot',{format:'png',clip:clip});
   fs.writeFileSync('shots/s11_'+String(i).padStart(2,'0')+'.png',Buffer.from(s.result.data,'base64'));
   console.log(i,JSON.stringify(r.t),Math.round(r.w)+'x'+Math.round(r.h));
 }
 b.close();
})();
