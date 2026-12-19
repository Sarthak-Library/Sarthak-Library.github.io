(function(){
var d=document,$=function(i){return d.getElementById(i)};
var list=$("slist");if(!list)return;
var SUBJ=["Maths","Reasoning","GS","English","Hindi","Optional","Revision"],KEY="sl-study-v1",AK="sl-study-active",MIN_DAY=1800;
var data={},act=null;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}}
try{data=JSON.parse(ls(KEY)||"{}")||{}}catch(e){data={}}
try{act=JSON.parse(ls(AK)||"null")}catch(e){act=null}
function pad(n){return n<10?"0"+n:""+n}
function dk(t){return t.getFullYear()+"-"+pad(t.getMonth()+1)+"-"+pad(t.getDate())}
function save(){ls(KEY,JSON.stringify(data))}
function el(t,c,x){var e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function hms(s){s=Math.max(0,Math.floor(s));return Math.floor(s/3600)+":"+pad(Math.floor(s%3600/60))+":"+pad(s%60)}
function hm(s){var m=Math.round(s/60);return Math.floor(m/60)+"h "+pad(m%60)+"m"}
function day(k){return data[k]||(data[k]={})}
function liveSec(k,s){var v=(data[k]&&data[k][s])||0;if(act&&act.k===k&&act.s===s)v+=(Date.now()-act.t)/1000;return v}
function total(k){var t=0;SUBJ.forEach(function(s){t+=liveSec(k,s)});return t}
function back(n){var t=new Date();t.setDate(t.getDate()-n);return dk(t)}
function streak(){var n=0,i=total(back(0))>=MIN_DAY?0:1;for(;i<400;i++){if(total(back(i))>=MIN_DAY)n++;else break}return n}
function stop(){if(!act)return;var s=(Date.now()-act.t)/1000,o=day(act.k);o[act.s]=(o[act.s]||0)+s;act=null;ls(AK,null);save();if(_sBar)_sBar.sync()}
function start(s){stop();if(window.SLAudio)SLAudio.unlock();act={s:s,k:dk(new Date()),t:Date.now()};ls(AK,JSON.stringify(act));if(_sBar)_sBar.sync()}
function adj(s,delta){var o=day(dk(new Date()));o[s]=Math.max(0,(o[s]||0)+delta);save()}
function build(){
list.textContent="";
SUBJ.forEach(function(s){
var r=el("div","ft-srow"),l=el("div"),b=el("b",null,s),t=el("small",null,"0:00:00");t.id="t-"+s;l.appendChild(b);l.appendChild(d.createElement("br"));l.appendChild(t);
var c=el("div","ft-chips"),run=act&&act.s===s;
[["toggle",run?"Stop":"Start",run],["add","+15 min"],["sub","\u221215 min"]].forEach(function(x){var bt=el("button",null,x[1]);bt.type="button";bt.setAttribute("data-s",s);bt.setAttribute("data-a",x[0]);if(x[2])bt.setAttribute("aria-pressed","true");c.appendChild(bt)});
r.appendChild(l);r.appendChild(c);list.appendChild(r)})}
list.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var s=b.getAttribute("data-s"),a=b.getAttribute("data-a");
if(a==="toggle"){if(act&&act.s===s)stop();else start(s)}else if(a==="add")adj(s,900);else if(a==="sub")adj(s,-900);
build();tick(true)});
var tt=$("ttot"),tw=$("twk"),ts=$("tstr"),bars=$("tbars"),cv=$("cv"),rs=$("trs"),dl=$("tdl"),note=$("tnote"),sel=0;
function tick(full){
var k=dk(new Date());
SUBJ.forEach(function(s){var e=$("t-"+s);if(e)e.textContent=hms(liveSec(k,s))});
tt.textContent=hm(total(k));
var wk=0,i;for(i=0;i<7;i++)wk+=total(back(i));
tw.textContent=hm(wk);var st=streak();ts.textContent=st+(st===1?" day":" days");
if(full||!bars.firstChild){bars.textContent="";var mx=3600;for(i=6;i>=0;i--)mx=Math.max(mx,total(back(i)));
for(i=6;i>=0;i--){var dt=new Date();dt.setDate(dt.getDate()-i);var v=total(dk(dt)),w=el("div","ft-bar1"),f=el("i");f.style.height=Math.max(2,Math.round(v/mx*100))+"%";
w.appendChild(el("span",null,(v/3600).toFixed(1)+"h"));w.appendChild(f);w.appendChild(el("span",null,dt.toLocaleDateString("en-IN",{weekday:"short"})));bars.appendChild(w)}}
if(full)card()}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function card(){
var k=dk(new Date()),c=cv.getContext("2d"),W=1080,H=1920,S='"Instrument Sans",system-ui,"Segoe UI",Roboto,sans-serif',D='"Newsreader",Georgia,serif';
var g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,"#0D2240");g.addColorStop(1,"#040B16");c.fillStyle=g;c.fillRect(0,0,W,H);
var rg=c.createRadialGradient(W*.85,0,0,W*.85,0,900);rg.addColorStop(0,"rgba(232,186,84,.25)");rg.addColorStop(1,"rgba(232,186,84,0)");c.fillStyle=rg;c.fillRect(0,0,W,H);
c.textBaseline="alphabetic";c.textAlign="left";
c.fillStyle="rgba(244,241,233,.55)";c.font="500 34px "+S;c.fillText("STUDY CARD",90,150);
c.fillStyle="#F4F1E9";c.font="400 56px "+D;c.fillText(new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long",year:"numeric"}),90,230);
var tot=total(k);c.fillStyle="#F4F1E9";c.font="400 200px "+D;c.fillText(hm(tot),90,520);
c.fillStyle="rgba(244,241,233,.6)";c.font="400 42px "+S;c.fillText("studied today",90,590);
var rows=SUBJ.map(function(s){return[s,liveSec(k,s)]}).filter(function(x){return x[1]>=30}).sort(function(a,b){return b[1]-a[1]});
var y=720;
if(!rows.length){c.fillStyle="rgba(244,241,233,.5)";c.font="400 44px "+S;c.fillText("No study logged yet. Start a timer!",90,y+40)}
rows.slice(0,7).forEach(function(x){
c.fillStyle="#F4F1E9";c.font="500 44px "+S;c.fillText(x[0],90,y);
c.textAlign="right";c.fillStyle="rgba(244,241,233,.75)";c.fillText(hm(x[1]),W-90,y);c.textAlign="left";
c.fillStyle="rgba(255,255,255,.1)";rr(c,90,y+24,W-180,22,11);c.fill();
c.fillStyle="#E8BA54";rr(c,90,y+24,Math.max(22,(W-180)*x[1]/tot),22,11);c.fill();y+=130});
c.fillStyle="rgba(244,241,233,.55)";c.font="400 40px "+S;
var wk=0,i;for(i=0;i<7;i++)wk+=total(back(i));
c.fillText("This week: "+hm(wk)+"   \u00b7   Streak: "+streak()+" day"+(streak()===1?"":"s"),90,1650);
c.fillStyle="rgba(244,241,233,.4)";c.font="400 36px "+S;c.fillText("Tracked free at sarthak-library.github.io",90,1800)}
dl.addEventListener("click",function(){card();cv.toBlob(function(b){if(!b){note.textContent="Your browser could not create the image.";return}
var u=URL.createObjectURL(b),a=d.createElement("a");a.href=u;a.download="study-card-"+dk(new Date())+".png";d.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000);note.textContent="Card saved. Share it from your gallery to WhatsApp Status."},"image/png")});
var armed=0;
rs.addEventListener("click",function(){if(!armed){armed=1;rs.textContent="Tap again to clear today";setTimeout(function(){armed=0;rs.textContent="Reset today"},3000);return}
armed=0;rs.textContent="Reset today";if(act&&act.k===dk(new Date()))stop();delete data[dk(new Date())];save();build();tick(true)});
if(act&&act.k!==dk(new Date())){var s0=act.s,t0=act.t;var o=day(act.k);var end=new Date(act.k+"T23:59:59").getTime();o[s0]=(o[s0]||0)+Math.max(0,(Math.min(Date.now(),end)-t0)/1000);act=null;ls(AK,null);save()}
var _sCard=list.closest(".ft-card"),_sBar=(window.SLAudio&&_sCard)?SLAudio.mountBar(_sCard,{variant:"tool",isRunning:function(){return !!act}}):null;
var _lastSec=-1;
build();tick(true);
try{if(d.fonts&&d.fonts.load){Promise.all([d.fonts.load('500 100px Newsreader'),d.fonts.load('500 30px "Instrument Sans"')]).then(function(){card()})}}catch(e){}
setInterval(function(){tick(false);if(act&&window.SLAudio){var s=Math.floor(Date.now()/1000);if(s!==_lastSec){_lastSec=s;SLAudio.playTic(s)}}if(_sBar)_sBar.sync()},1000);
})();
