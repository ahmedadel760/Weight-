const {spawn}=require('child_process');const fs=require('fs');
exports.launch=async function(port,w,h,dsf){
  const ch=spawn('google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port='+port,'--user-data-dir=/tmp/chp'+port,'--window-size='+w+','+h,'about:blank'],{stdio:'ignore'});
  let ws;for(let i=0;i<50;i++){try{const r=await fetch('http://127.0.0.1:'+port+'/json');const l=await r.json();const p=l.find(x=>x.type==='page');if(p){ws=p.webSocketDebuggerUrl;break;}}catch(e){}await new Promise(r=>setTimeout(r,200));}
  const sock=new WebSocket(ws);await new Promise(r=>sock.onopen=r);
  let id=0;const pend={};sock.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id];}};
  const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;sock.send(JSON.stringify({id:i,method,params}));});
  await send('Page.enable');await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:dsf||1,mobile:true});
  const api={send,close(){try{sock.close()}catch(e){};ch.kill()},
   async ev(expr){const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});if(r.result&&r.result.exceptionDetails)return 'ERR '+JSON.stringify(r.result.exceptionDetails.exception&&r.result.exceptionDetails.exception.description);return r.result&&r.result.result&&r.result.result.value;},
   async shot(file){const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(file,Buffer.from(r.result.data,'base64'));},
   sleep:ms=>new Promise(r=>setTimeout(r,ms))};
  return api;};
