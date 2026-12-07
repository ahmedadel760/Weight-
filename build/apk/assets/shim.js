(function(){
if(window.__apkShim)return;window.__apkShim=1;
var A=window.AndroidApp;if(!A)return;
/* print */
window.print=function(){try{A.print();}catch(e){}};
/* downloads of blobs - v18.13: chunked write so big files (XLSX) never freeze the app */
var oc=HTMLAnchorElement.prototype.click;
function b64chunk(u8,from,to){
  var s='',j;
  for(j=from;j<to;j+=8192)s+=String.fromCharCode.apply(null,u8.subarray(j,Math.min(to,j+8192)));
  return btoa(s);
}
function saveBlobChunked(name,mime,b){
  var CH=49152;
  return b.arrayBuffer().then(function(buf){
    var u8=new Uint8Array(buf),id=A.saveBegin(name,mime||'application/octet-stream');
    if(!id)return saveBlobWhole(name,mime,b);
    var ok=true;
    for(var i=0;i<u8.length;i+=CH){
      if(!A.saveChunk(id,b64chunk(u8,i,Math.min(u8.length,i+CH)))){ok=false;break;}
    }
    if(ok)A.saveEnd(id,name); else if(A.saveAbort)A.saveAbort(id);
  });
}
function saveBlobWhole(name,mime,b){
  return new Promise(function(res){
    var fr=new FileReader();
    fr.onload=function(){var s=String(fr.result);var i=s.indexOf(',');A.saveFile(name,mime||'application/octet-stream',s.slice(i+1));res();};
    fr.readAsDataURL(b);
  });
}
HTMLAnchorElement.prototype.click=function(){
  var a=this;
  if(a.download&&a.href&&a.href.indexOf('blob:')===0){
    var name=a.download;
    fetch(a.href).then(function(r){return r.blob();}).then(function(b){
      return (A.saveBegin?saveBlobChunked(name,b.type,b):saveBlobWhole(name,b.type,b));
    }).catch(function(){});
    return;
  }
  return oc.apply(this,arguments);
};
/* speech recognition bridge */
function Res(t,f,alts){var r=[];(alts&&alts.length?alts:[t]).forEach(function(x,i){r.push({transcript:x,confidence:i?0.5:0.9});});r.isFinal=f;r.item=function(i){return this[i];};return r;}
function SR(){this.lang='ar-EG';this.continuous=false;this.interimResults=false;this.maxAlternatives=1;this._on=false;}
SR.prototype.start=function(){
  if(this._on)throw new Error('InvalidStateError');
  this._on=true;window.__sr=this;
  A.srStart(this.lang||'ar-EG',!!this.interimResults,this.maxAlternatives||1);
};
SR.prototype.stop=function(){try{A.srStop();}catch(e){}};
SR.prototype.abort=function(){try{A.srCancel();}catch(e){}};
SR.prototype.addEventListener=function(n,f){this['on'+n]=f;};
SR.prototype.removeEventListener=function(){};
window.SpeechRecognition=SR;window.webkitSpeechRecognition=SR;
window.__srEvt=function(type,data){
  var s=window.__sr;if(!s)return;
  var ev={};
  if(type==='result'){
    var arr=JSON.parse(data);var list=[Res(arr[0],arr[1],arr.slice(2))];
    list.item=function(i){return this[i];};
    ev={resultIndex:0,results:list};
  }else if(type==='error'){ev={error:data};}
  if(type==='end'||type==='error'){ if(type==='end')s._on=false; }
  var h=s['on'+type];if(typeof h==='function'){try{h.call(s,ev);}catch(e){}}
};
/* v18.2 parity: share, external links, service worker stub, mic contention, hide browser-only install item */
try{navigator.share=function(d){d=d||{};try{A.share(String(d.title||''),String(d.text||(d.url||'')));}catch(e){return Promise.reject(e);}return Promise.resolve();};}catch(e){}
try{var wo=window.open;window.open=function(u){try{A.openExternal(String(u));}catch(e){}return null;};}catch(e){}
try{Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:{register:function(){return Promise.resolve({});},ready:Promise.resolve({}),getRegistrations:function(){return Promise.resolve([]);},addEventListener:function(){},removeEventListener:function(){},controller:null}});}catch(e){}
try{if(navigator.mediaDevices){navigator.mediaDevices.getUserMedia=function(){var e=new Error('Permission denied');e.name='NotAllowedError';return Promise.reject(e);};}}catch(e){}
(function(){function ad(){try{var st=document.createElement('style');st.textContent='[data-m=install]{display:none!important}';(document.head||document.documentElement).appendChild(st);}catch(e){}}if(document.head||document.documentElement)ad();else document.addEventListener('DOMContentLoaded',ad);})();
/* v18.4: storage status stub + splash lock overlay. Lock and FLAG_SECURE are mandatory now, no settings UI. */
try{if(navigator.storage){navigator.storage.persisted=function(){return Promise.resolve(true);};navigator.storage.persist=function(){return Promise.resolve(true);};}}catch(e){}
/* v18.7: PIN comes first - freeze the splash (bar at 0) from the very first frame while locked */
function spFreeze(on){
  var fr=document.getElementById('apkSpFreeze');
  if(on&&!fr){try{fr=document.createElement('style');fr.id='apkSpFreeze';
    fr.textContent='#splash{animation:none!important;opacity:1!important;visibility:visible!important;display:flex!important}#splash .ld i{animation:none!important;transform:scaleX(0)!important}#splash .dk,#splash .sc,#splash .ld,#splash .cr3{animation:none!important}';
    (document.head||document.documentElement).appendChild(fr);}catch(e){}}
  if(!on&&fr){fr.parentNode.removeChild(fr);}
}
try{if(A.isLocked&&A.isLocked())spFreeze(1);}catch(e){}
window.__apkSplash=null;window.__apkT0=0;
/* strip the freeze artifacts spFreezeEl writes, so a cached copy can still animate */
function spClean(el){
  if(!el)return el;
  el.style.animation='';el.style.opacity='';el.style.visibility='';
  var b=el.querySelector('.ld i');if(b){b.style.animation='';b.style.transform='';}
  return el;
}
document.addEventListener('DOMContentLoaded',function(){var s=document.getElementById('splash');if(s){window.__apkSplash=spClean(s.cloneNode(true));window.__apkT0=Date.now();}});
var lockOn=false;
function spFreezeEl(){
  if(!lockOn)return;
  var s=document.getElementById('splash');
  if(!s&&window.__apkSplash&&document.body){document.body.appendChild(window.__apkSplash.cloneNode(true));s=document.getElementById('splash');}
  if(s){
    s.style.animation='none';s.style.opacity='1';s.style.visibility='visible';
    var bar=s.querySelector('.ld i');if(bar){bar.style.animation='none';bar.style.transform='scaleX(0)';}
  }
}
var lockGuard=null;
window.__apkLock=function(on){
  if(on){try{if(A.isLocked&&!A.isLocked())return;}catch(e){}}
  var s=document.getElementById('splash');
  if(on){
    lockOn=true;
    spFreeze(1);
    spFreezeEl();
    if(!lockGuard){lockGuard=setInterval(spFreezeEl,400);}
    if(window.__apkPinShow)window.__apkPinShow(1);
  }else{
    lockOn=false;
    if(lockGuard){clearInterval(lockGuard);lockGuard=null;}
    if(window.__apkPinShow)window.__apkPinShow(0);
    if(s&&s.parentNode)s.parentNode.removeChild(s);
    spFreeze(0);
    if(window.__apkSplash&&document.body){
      var c=spClean(window.__apkSplash.cloneNode(true));
      document.body.appendChild(c);
      setTimeout(function(){if(c.parentNode)c.parentNode.removeChild(c);},4600);
      /* safety net: if the bar is not moving at all shortly after unlock, drop the splash
         and let the app open instead of leaving him stuck on a frozen screen */
      setTimeout(function(){try{
        var b2=c.querySelector('.ld i');
        if(b2&&getComputedStyle(b2).transform==='matrix(0, 0, 0, 1, 0, 0)'&&c.parentNode)c.parentNode.removeChild(c);
      }catch(e){}},500);
    }
  }
};
document.addEventListener('pointerdown',function(e){try{if(A.isLocked&&A.isLocked()&&!(e.target&&e.target.closest&&e.target.closest('#apkPin'))){e.stopPropagation();e.preventDefault();}}catch(err){}},true);
/* v18.7: in-app PIN pad over the splash */
window.__apkPin={cur:'',wait:0,timer:0,shown:false};
(function(){
var AD=['\u0661','\u0662','\u0663','\u0664','\u0665','\u0666','\u0667','\u0668','\u0669','\u0660'];
function arNum(n){return String(n).replace(/\d/g,function(d){return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d];});}
function build(){
  if(document.getElementById('apkPin'))return;
  if(!document.body){document.addEventListener('DOMContentLoaded',build);return;}
  var st=document.createElement('style');
  st.textContent='#apkPin{position:fixed;inset:0;z-index:400;display:flex;align-items:flex-end;justify-content:center;background:rgba(1,12,8,.55);direction:rtl;font-family:inherit}'+
  '#apkPin .pp{background:#0e1f17;border:1px solid #2a4a39;border-radius:22px 22px 0 0;padding:18px 18px calc(14px + env(safe-area-inset-bottom));width:100%;max-width:420px;box-shadow:0 -8px 36px rgba(0,0,0,.55);text-align:center}'+
  '#apkPin .pt{color:#c6f04d;font-weight:700;font-size:17px;margin-bottom:2px}'+
  '#apkPin .ps{color:#cfe6d8;opacity:.75;font-size:12.5px;margin-bottom:12px}'+
  '#apkPin .dots{display:flex;justify-content:center;gap:10px;margin-bottom:8px;min-height:14px;direction:ltr}'+
  '#apkPin .dots i{width:13px;height:13px;border-radius:50%;border:2px solid #c6f04d;opacity:.5}'+
  '#apkPin .dots i.f{background:#c6f04d;opacity:1}'+
  '#apkPin .msg{min-height:20px;font-size:13px;color:#ff8a7a;font-weight:600;margin-bottom:8px}'+
  '#apkPin .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;direction:ltr}'+
  '#apkPin .grid button{background:#162a20;color:#c6f04d;border:1px solid #2a4a39;border-radius:14px;font-size:22px;font-weight:700;padding:11px 0;font-family:inherit}'+
  '#apkPin .grid button:active{background:#224536}'+
  '#apkPin .grid button.dis{opacity:.35}'+
  '#apkPin .grid button.ok{background:#c6f04d;color:#0e1f17;font-size:16px}'+
  '#apkPin.shake .pp{animation:apksh .35s}'+
  '@keyframes apksh{20%{transform:translateX(-8px)}40%{transform:translateX(8px)}60%{transform:translateX(-5px)}80%{transform:translateX(5px)}}';
  document.head.appendChild(st);
  var w=document.createElement('div');w.id='apkPin';
  w.innerHTML='<div class="pp"><div class="pt">\u0639\u064a\u0646\u0629 \u0627\u0644\u0648\u0632\u0646</div><div class="ps">\u0623\u062f\u062e\u0644 \u0627\u0644\u0631\u0642\u0645 \u0627\u0644\u0633\u0631\u064a \u0639\u0634\u0627\u0646 \u062a\u0641\u062a\u062d \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062c</div><div class="dots"></div><div class="msg"></div><div class="grid"></div></div>';
  document.body.appendChild(w);
  var dots=w.querySelector('.dots'),msg=w.querySelector('.msg'),grid=w.querySelector('.grid');
  for(var i=0;i<4;i++){dots.appendChild(document.createElement('i'));}
  function paint(){var l=window.__apkPin.cur.length;var dd=dots.children;for(var i=0;i<dd.length;i++)dd[i].className=i<l?'f':'';}
  function say(t){msg.textContent=t;}
  function tick(){var w8=window.__apkPin;
    if(w8.wait>0){say('\u0645\u062d\u0627\u0648\u0644\u0627\u062a \u0643\u062a\u064a\u0631 \u063a\u0644\u0637. \u0627\u0633\u062a\u0646\u0649 '+arNum(w8.wait)+' \u062b\u0627\u0646\u064a\u0629');w8.wait--;w8.timer=setTimeout(tick,1000);}
    else{w8.timer=0;say('');var bb=grid.children;for(var i=0;i<bb.length;i++)bb[i].classList.remove('dis');}}
  function submit(){var w8=window.__apkPin;
    var r;try{r=JSON.parse(A.pinTry(w8.cur));}catch(e){r={ok:false};}
    w8.cur='';paint();
    if(r.ok){return;}
    w.classList.remove('shake');void w.offsetWidth;w.classList.add('shake');
    if(r.wait>0){w8.wait=r.wait;var bb=grid.children;for(var i=0;i<bb.length;i++)bb[i].classList.add('dis');if(!w8.timer)tick();}
    else say('\u0631\u0642\u0645 \u063a\u0644\u0637'+(r.left?'\u060c \u0641\u0627\u0636\u0644 '+arNum(r.left)+' \u0645\u062d\u0627\u0648\u0644\u0629':''));
  }
  function tap(v){var w8=window.__apkPin;
    if(w8.wait>0)return;
    if(v==='del'){w8.cur=w8.cur.slice(0,-1);paint();return;}
    if(w8.cur.length<4){w8.cur+=v;paint();if(w8.cur.length===1&&msg.textContent)say('');if(w8.cur.length===4)submit();}}
  ['1','2','3','4','5','6','7','8','9','del','0','x'].forEach(function(k){
    var b=document.createElement('button');
    if(k==='x'){b.style.visibility='hidden';}
    else if(k==='del'){b.textContent='\u232b';b.onclick=function(){tap('del');};}
    else{b.textContent=AD[(+k+9)%10];b.onclick=function(){tap(k);};}
    grid.appendChild(b);});
  window.__apkPin.paint=paint;window.__apkPin.say=say;
  paint();
}
window.__apkPinShow=function(on){
  var w=document.getElementById('apkPin');
  if(on){
    /* idempotent: only a fresh show clears what he already typed (the native
       lock poll calls __apkLock(1) every 500ms while locked) */
    var fresh=!w||!window.__apkPin.shown;
    build();
    w=document.getElementById('apkPin');
    if(!w)return;
    if(fresh){
      if(window.__apkPin.timer){clearTimeout(window.__apkPin.timer);window.__apkPin.timer=0;}
      window.__apkPin.cur='';window.__apkPin.wait=0;
      if(window.__apkPin.paint){window.__apkPin.paint();window.__apkPin.say('');}
      var bb=w.querySelectorAll('.grid button');for(var i=0;i<bb.length;i++)bb[i].classList.remove('dis');
    }
    window.__apkPin.shown=true;
    w.style.display='flex';
  }else{
    window.__apkPin.shown=false;
    if(w)w.style.display='none';
    if(window.__apkPin.timer){clearTimeout(window.__apkPin.timer);window.__apkPin.timer=0;}
    window.__apkPin.cur='';window.__apkPin.wait=0;
  }
};
/* ---- navigation history: Back returns to the previous screen ---- */
var navHist=[],navExpect={};
function navEl(id){return document.getElementById(id);}
function navTrim(){var t;while(navHist.length&&(t=navHist[navHist.length-1])&&t.hidden&&!t.covered){navHist.pop();var n=navHist[navHist.length-1];if(n)n.covered=false;}}
function navShowEv(id){
  var top=navHist[navHist.length-1];
  if(top&&top.id===id){top.hidden=false;top.covered=false;return;}
  if(top&&top.hidden&&(Date.now()-top.hideTs<200)){top.covered=true;}
  else{navTrim();}
  navHist.push({id:id,hidden:false,covered:false,hideTs:0});
}
function navHideEv(id){
  for(var i=navHist.length-1;i>=0;i--){if(navHist[i].id===id){navHist[i].hidden=true;navHist[i].hideTs=Date.now();break;}}
  setTimeout(navTrim,220);
}
function navCloseEl(id){
  var e=navEl(id);if(!e)return;
  navExpect[id]='hide';
  if(id==='rep'){e.classList.remove('show');e.innerHTML='';}
  else{e.classList.remove('show');if(id==='mTheme')document.body.classList.remove('thm');}
}
function navOpenEl(id){
  var e=navEl(id);if(!e)return;
  if(!e.classList.contains('show')){navExpect[id]='show';e.classList.add('show');if(id==='mTheme')document.body.classList.add('thm');}
}
window.__apkBack=function(){
  navTrim();
  var top=navHist[navHist.length-1];
  if(!top||top.hidden)return false;
  navHist.pop();
  navCloseEl(top.id);
  var prev=navHist[navHist.length-1];
  while(prev&&(prev.id==='rep'||(prev.hidden&&!prev.covered))){navHist.pop();prev=navHist[navHist.length-1];}
  if(prev){prev.hidden=false;prev.covered=false;navOpenEl(prev.id);}
  return true;
};
function navBoot(){
  var mo=new MutationObserver(function(muts){
    muts.forEach(function(mu){
      var el=mu.target,id=el.id,on=el.classList.contains('show');
      if(navExpect[id]===(on?'show':'hide')){delete navExpect[id];return;}
      if(on)navShowEv(id);else navHideEv(id);
    });
  });
  document.querySelectorAll('.modal,#rep,#tas').forEach(function(el){mo.observe(el,{attributes:true,attributeFilter:['class']});});
}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',navBoot);}else{navBoot();}
/* survive a page reload while locked: show the pad again */
try{if(A.isLocked&&A.isLocked()&&window.__apkPinShow)window.__apkPinShow(1);}catch(e){}
})();
})();
