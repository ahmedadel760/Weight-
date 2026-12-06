const {launch}=require('./cdp.js');const seed=require('./seed.js');
const W=+process.argv[2]||390,H=+process.argv[3]||844,port=+process.argv[4]||9391;
(async()=>{const b=await launch(port,W,H,2);
const st=JSON.stringify(seed());
await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(!sessionStorage.s){localStorage.setItem('weighrec.v1',${JSON.stringify(st)});sessionStorage.s=1}`});
let bad=[],seen=[];
for(let i=0;i<36;i++){
  await b.send('Page.navigate',{url:'http://127.0.0.1:8099/index.html?dk='+i});await b.sleep(320);
  const r=await b.ev(`(function(){var d=document.getElementById('dk'),r=d.getBoundingClientRect();return JSON.stringify({t:d.textContent,top:Math.round(r.top),bot:Math.round(r.bottom),clip:Math.round(d.scrollHeight-d.clientHeight),w:Math.round(r.width),sp:Math.round(document.getElementById('splash').getBoundingClientRect().height)})})()`);
  const o=JSON.parse(r); seen.push(o.t);
  if(o.clip>1||o.bot>o.sp-20||o.top<0||o.w>W) bad.push([i,o]);
}
console.log('size',W+'x'+H,'bad',JSON.stringify(bad),'count',seen.length,'uniq',new Set(seen).size);
// rotation without ?dk
const seq=[];
for(let i=0;i<5;i++){await b.send('Page.navigate',{url:'http://127.0.0.1:8099/index.html'});await b.sleep(320);seq.push(await b.ev(`document.getElementById('dk').textContent`));}
console.log('rotation',JSON.stringify(seq));
b.close();})();
