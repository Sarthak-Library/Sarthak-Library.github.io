(function(){
var d=document,$=function(i){return d.getElementById(i)};
var qe=$("dq");if(!qe)return;
var inp=$("da"),fm=$("df"),tl=$("dt"),sc=$("dsc"),qp=$("dqp"),ac=$("dac"),bs=$("dbs"),fb=$("dfb"),go=$("dgo"),fin=$("dfin"),modes=d.querySelectorAll("[data-mode]"),pr=$("dprint");
var MODE="tables",DUR=120,run=false,t0=0,tm=0,cur=null,att=0,ok=0;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}}
function ri(a,b){return a+Math.floor(Math.random()*(b-a+1))}
var FR=[[1,2],[1,3],[1,4],[1,5],[1,6],[1,7],[1,8],[1,9],[1,10],[1,11],[1,12],[1,16],[2,3],[2,5],[3,4],[3,5],[3,8],[5,6],[5,8],[7,8],[3,10],[9,10],[4,5],[7,10]];
var UN=[2,3,4,5,6,7,8,9,10,11,12,16];
function rnd(x){return Math.round(x*100)/100}
function gen(){
if(MODE==="tables"){var n=ri(12,30),k=ri(2,10);return{q:n+" \u00d7 "+k+" =",a:n*k,t:0}}
if(MODE==="squares"){var s=ri(1,40);return{q:s+"\u00b2 =",a:s*s,t:0}}
if(MODE==="cubes"){var c=ri(1,25);return{q:c+"\u00b3 =",a:c*c*c,t:0}}
if(MODE==="pct"){if(Math.random()<.65){var f=FR[ri(0,FR.length-1)];return{q:f[0]+"/"+f[1]+" as a percentage (%) =",a:rnd(100*f[0]/f[1]),t:.06}}
var u=UN[ri(0,UN.length-1)];return{q:rnd(100/u)+"% is 1/? (enter the number) =",a:u,t:0}}
var r=Math.random();
if(r<.4){var x=ri(25,199),y=ri(25,199);return{q:x+" + "+y+" =",a:x+y,t:0}}
if(r<.6){var p=ri(100,999),q=ri(100,999);return{q:p+" \u2212 "+q+" =",a:p-q,t:0}}
if(r<.85){var m=ri(12,99),e=ri(3,9);return{q:m+" \u00d7 "+e+" =",a:m*e,t:0}}
var g=ri(11,19),h=ri(11,19);return{q:g+" \u00d7 "+h+" =",a:g*h,t:0}}
function next(){cur=gen();qe.textContent=cur.q;inp.value="";inp.focus()}
function best(){var b=ls("sl-drill-best-"+MODE);bs.textContent=b?b:"\u2013"}
function upd(final){
var el=final?DUR:Math.max(5,(Date.now()-t0)/1000);
sc.textContent=ok;qp.textContent=(att/(el/60)).toFixed(1);ac.textContent=(att?Math.round(ok/att*100):100)+"%"}
var _drLast=-1,_drCard=qe.closest(".ft-card"),_drBar=(window.SLAudio&&_drCard)?SLAudio.mountBar(_drCard,{variant:"tool",isRunning:function(){return run}}):null;
function tick(){var r=DUR-(Date.now()-t0)/1000,cs=Math.max(0,Math.ceil(r));tl.textContent=Math.floor(cs/60)+":"+("0"+cs%60).slice(-2);if(cs!==_drLast&&cs>0){_drLast=cs;if(window.SLAudio)SLAudio.playTic(cs)}if(r<=0)end();else upd(false)}
function reset(){clearInterval(tm);run=false;if(typeof _drBar!=="undefined"&&_drBar)_drBar.sync();att=0;ok=0;cur=null;inp.disabled=true;inp.value="";qe.textContent="Press Start";tl.textContent="2:00";fb.textContent="";fin.textContent="";go.textContent="Start";upd(true);sc.textContent="0";qp.textContent="0";ac.textContent="100%";best()}
function start(){reset();if(window.SLAudio)SLAudio.unlock();run=true;_drLast=DUR;if(_drBar)_drBar.sync();t0=Date.now();inp.disabled=false;go.textContent="Restart";tm=setInterval(tick,200);next()}
function end(){clearInterval(tm);run=false;if(window.SLAudio){SLAudio.chime();SLAudio.celebrate(_drCard)}if(_drBar)_drBar.sync();inp.disabled=true;tl.textContent="0:00";upd(true);
var key="sl-drill-best-"+MODE,pb=parseInt(ls(key)||"0",10),m="Time is up. "+ok+" correct out of "+att+" attempted, "+(att?Math.round(ok/att*100):0)+"% accuracy.";
if(ok>pb){ls(key,String(ok));m+=pb?" New personal best!":" Your first score is saved as your best."}
fin.textContent=m;qe.textContent="Done";best()}
fm.addEventListener("submit",function(e){e.preventDefault();if(!run||!cur)return;
var v=parseFloat(String(inp.value).replace(",","."));if(isNaN(v))return;
att++;var good=Math.abs(v-cur.a)<=cur.t+1e-9;if(good){ok++;fb.textContent="Correct"}else fb.textContent="Answer was "+cur.a;upd(false);next()});
go.addEventListener("click",start);
Array.prototype.forEach.call(modes,function(b){b.addEventListener("click",function(){MODE=b.getAttribute("data-mode");
Array.prototype.forEach.call(modes,function(x){x.setAttribute("aria-pressed",x===b)});reset()})});
if(pr)pr.addEventListener("click",function(){d.body.classList.add("print-cheat");window.print();setTimeout(function(){d.body.classList.remove("print-cheat")},500)});
addEventListener("afterprint",function(){d.body.classList.remove("print-cheat")});
reset();
})();
