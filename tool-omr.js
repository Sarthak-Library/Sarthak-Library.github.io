(function(){
var d=document,$=function(i){return d.getElementById(i)};
var grid=$("omr");if(!grid)return;
var KEY="sl-omr-v1",OPT=["A","B","C","D"];
var n=50,ans={},key={},mode="mark",tmr=0,left=0;
var st={};
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}}
try{st=JSON.parse(ls(KEY)||"{}")||{}}catch(e){st={}}
if([25,50,100,150].indexOf(st.n)>-1){n=st.n;ans=st.ans||{};key=st.key||{}}
function save(){ls(KEY,JSON.stringify({n:n,ans:ans,key:key}))}
function el(t,c,x){var e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function stat(l,v,big){var s=el("div","ft-stat"+(big?" big":""));s.appendChild(el("small",null,l));s.appendChild(el("b",null,v));return s}
function r2(x){return String(Math.round(x*100)/100)}
var prog=$("oprog"),mchips=d.querySelectorAll("[data-n]"),modes=d.querySelectorAll("[data-mode]"),res=$("ores");
function cur(){return mode==="mark"?ans:key}
function build(){
grid.textContent="";
for(var q=1;q<=n;q++){
var r=el("div","omr-r"),b=el("b",null,"Q"+q);r.appendChild(b);
OPT.forEach(function(o){var x=el("button",null,o);x.type="button";x.setAttribute("data-q",q);x.setAttribute("data-o",o);x.setAttribute("aria-label","Question "+q+" option "+o);r.appendChild(x)});
var c=el("button","x","\u2715");c.type="button";c.setAttribute("data-q",q);c.setAttribute("data-o","");c.setAttribute("aria-label","Clear question "+q);r.appendChild(c);grid.appendChild(r)}
paint()}
function paint(){
var a=cur(),btn=grid.querySelectorAll("button[data-o]"),i;
for(i=0;i<btn.length;i++){var b=btn[i],o=b.getAttribute("data-o");if(o)b.setAttribute("aria-pressed",a[b.getAttribute("data-q")]===o?"true":"false")}
var c=0;for(var k in a)if(a[k])c++;
prog.textContent=(mode==="mark"?"Answered ":"Key set for ")+c+" of "+n}
grid.addEventListener("click",function(e){var b=e.target.closest("button[data-q]");if(!b)return;
var q=b.getAttribute("data-q"),o=b.getAttribute("data-o"),a=cur();
if(!o||a[q]===o)delete a[q];else a[q]=o;save();paint()});
Array.prototype.forEach.call(mchips,function(b){b.addEventListener("click",function(){
n=parseInt(b.getAttribute("data-n"),10);Array.prototype.forEach.call(mchips,function(x){x.setAttribute("aria-pressed",x===b)});
for(var k in ans)if(+k>n)delete ans[k];for(var j in key)if(+j>n)delete key[j];save();build()})});
Array.prototype.forEach.call(modes,function(b){b.addEventListener("click",function(){mode=b.getAttribute("data-mode");
Array.prototype.forEach.call(modes,function(x){x.setAttribute("aria-pressed",x===b)});paint()})});
Array.prototype.forEach.call(mchips,function(x){x.setAttribute("aria-pressed",parseInt(x.getAttribute("data-n"),10)===n)});
// timer
var tm=$("omin"),tdisp=$("otime"),tgo=$("ogo"),tst=$("ostop");
function fmt(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+":"+("0"+s%60).slice(-2)}
var end=0,omrRun=false,omrLast=-1;
var _omrCard=grid.closest(".ft-card"),_omrBar=(window.SLAudio&&_omrCard)?SLAudio.mountBar(_omrCard,{variant:"tool",prepend:false,isRunning:function(){return omrRun}}):null;
tgo.addEventListener("click",function(){var m=parseFloat(tm.value);if(!(m>0)){tdisp.textContent="Set minutes";return}
if(window.SLAudio)SLAudio.unlock();clearInterval(tmr);omrRun=true;end=Date.now()+m*60000;omrLast=Math.ceil(m*60);tdisp.textContent=fmt(omrLast);if(_omrBar)_omrBar.sync();
tmr=setInterval(function(){var r=(end-Date.now())/1000,cs=Math.max(0,Math.ceil(r));tdisp.textContent=fmt(cs);if(cs!==omrLast&&cs>0){omrLast=cs;if(window.SLAudio)SLAudio.playTic(cs)}if(r<=0){clearInterval(tmr);omrRun=false;tdisp.textContent="Time is up";if(window.SLAudio){SLAudio.chime();SLAudio.celebrate(_omrCard)}if(_omrBar)_omrBar.sync()}},250)});
tst.addEventListener("click",function(){clearInterval(tmr);omrRun=false;tdisp.textContent="--:--";if(_omrBar)_omrBar.sync()});
// key parse
var kt=$("okey"),kap=$("okeyap"),knote=$("oknote");
kap.addEventListener("click",function(){
var t=kt.value,m,re=/(\d+)\s*[:\-.)=]?\s*([A-Da-d])(?![A-Za-z])/g,got=0,nk={};
while((m=re.exec(t))){var q=+m[1];if(q>=1&&q<=n){nk[q]=m[2].toUpperCase();got++}}
if(!got&&/^[\sA-Da-d,;]+$/.test(t)&&/[A-Da-d]/.test(t)){var L=t.replace(/[^A-Da-d]/g,"").toUpperCase().split("");L.slice(0,n).forEach(function(c,i){nk[i+1]=c});got=Math.min(L.length,n)}
if(!got){knote.textContent="Could not read the key. Use a format like 1:A, 2:C, 3:B or a plain run of letters.";return}
key=nk;save();paint();knote.textContent=got+" answers read into the key."+(got<n?" "+(n-got)+" questions have no key and are left out of scoring.":"")});
// score
var neg=$("oneg"),mk=$("omk"),calc=$("ocalc");
calc.addEventListener("click",function(){
var M=parseFloat(mk.value);res.textContent="";
if(!(M>0)){res.appendChild(el("p","ft-msg err","Marks per correct answer must be above zero."));return}
var N=neg.value==="0"?0:neg.value==="q"?M/4:neg.value==="t"?M/3:.5;
var R=0,W=0,S=0,NK=0,wl=[];
for(var q=1;q<=n;q++){if(!key[q]){NK++;continue}if(!ans[q])S++;else if(ans[q]===key[q])R++;else{W++;wl.push(q)}}
if(R+W+S===0){res.appendChild(el("p","ft-msg err","Set the answer key first: paste it above or switch to Set answer key and tap the right options."));return}
var sc=R*M-W*N,mx=(R+W+S)*M,att=R+W;
var h=el("h2",null,"Your score");h.id="omr-result";res.appendChild(h);
var s=el("div","ft-stats");
s.appendChild(stat("Score",r2(sc)+" / "+r2(mx),true));s.appendChild(stat("Right",String(R)));s.appendChild(stat("Wrong",String(W)));s.appendChild(stat("Skipped",String(S)));
s.appendChild(stat("Accuracy",(att?r2(R/att*100):"0")+"%"));s.appendChild(stat("Lost to negative marking",r2(W*N)));res.appendChild(s);
if(wl.length)res.appendChild(el("p","ft-msg","Wrong questions: "+wl.join(", ")+"."));
if(NK)res.appendChild(el("p","ft-msg",NK+" questions have no key and were not scored."))});
var armed=0,rs=$("orst");
rs.addEventListener("click",function(){if(!armed){armed=1;rs.textContent="Tap again to clear all";setTimeout(function(){armed=0;rs.textContent="Clear sheet"},3000);return}
armed=0;rs.textContent="Clear sheet";ans={};key={};save();res.textContent="";paint()});
build();
})();
