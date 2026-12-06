const {launch}=require('./cdp.js');
(async()=>{
 const b=await launch(9421,390,844,2);
 // clear state
 await b.send('Page.navigate',{url:'http://127.0.0.1:8099/index.html?dk=0'});await b.sleep(400);
 await b.ev(`localStorage.removeItem('dkbag')`);
 let seq=[];
 for(let i=0;i<30;i++){await b.send('Page.navigate',{url:'http://127.0.0.1:8099/index.html'});await b.sleep(250);seq.push(await b.ev(`document.getElementById('dk').textContent`));}
 let rep=0;for(let i=1;i<seq.length;i++)if(seq[i]===seq[i-1])rep++;
 // cycle check: each run of 12 must contain all 12 distinct
 let ok=true;for(let i=0;i+12<=24;i+=12){if(new Set(seq.slice(i,i+12)).size!==12)ok=false;}
 console.log('launches',seq.length,'immediate repeats',rep,'every 12 = all 12 distinct:',ok);
 console.log(JSON.stringify(seq.slice(0,14)));
 b.close();
})();
