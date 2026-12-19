(function(){
var d=document,$=function(i){return d.getElementById(i)};
var box=$("tpp"),inp=$("tpi"),tl=$("tpt"),gw=$("tgw"),nw=$("tnw"),ac=$("tac"),er=$("ter"),fin=$("tfin"),rs=$("trs"),best=$("tbest"),modes=d.querySelectorAll("[data-min]");
if(!box||!inp)return;
var TEXT=[
"A good study routine begins with a fixed time and a fixed place. When you sit at the same desk every day, your mind learns to switch into work mode quickly. Start with the hardest subject while you are fresh, keep your phone away, and take a short break after every hour. Small habits repeated daily matter far more than long sessions that happen only once in a while.",
"Time management decides the result of most competitive examinations. A candidate who knows every answer but cannot finish the paper will lose marks to a candidate who attempts the easy questions first. Practise with a clock running, mark difficult questions for later, and keep a few minutes at the end to review. Speed grows with practice, and accuracy grows with careful reading.",
"A library is a quiet partner in learning. It offers a calm room, steady light and the company of other students who are working toward their own goals. Reading in such a place makes it easier to ignore small distractions. Many successful candidates say that the habit of sitting down every morning mattered more than any single book or course they used.",
"Water is one of the most valuable resources a country has. Rivers, ponds and underground reserves support farming, industry and daily life. Careless use and pollution reduce the supply for everyone. Simple steps such as fixing leaking taps, collecting rainwater and reusing treated water can make a real difference when many families and institutions follow them together.",
"Digital services have changed the way citizens deal with government offices. Forms can be filled online, fees can be paid through mobile phones and certificates can be downloaded without standing in a queue. These changes save time and reduce the chance of mistakes, but they also require users to keep their passwords safe and to read every message carefully before they click.",
"Good health supports good study. Regular sleep, simple food, clean drinking water and a little exercise each day keep the body and mind ready for long hours of reading. Skipping meals or staying awake all night before an examination usually does more harm than good. A walk in the evening can clear the head and make the next day of revision more productive.",
"Agriculture remains a major source of livelihood in rural areas. Farmers depend on weather, markets and the availability of seeds, fertiliser and credit. Better storage, fair prices and timely information can reduce losses and raise income. When villages gain better roads and reliable electricity, produce reaches the market faster and young people find more ways to earn at home.",
"Clean energy is becoming more important every year. Solar panels, wind turbines and efficient appliances help to lower the cost of power and reduce smoke in the air. Households can contribute by switching off unused lights, choosing efficient equipment and sharing transport where possible. Over time, these ordinary choices add up to a cleaner and healthier environment for everyone.",
"Education is more than passing an examination. It teaches us to read carefully, ask questions, solve problems and work with other people. Skills such as clear writing, basic computing and honest communication are useful in every job. A student who keeps learning after the results are announced will find that new opportunities appear again and again throughout life.",
"Cities grow quickly when people move in search of work. Roads, buses, trains and footpaths must grow with them, or travel becomes slow and tiring. Planning for public transport, shade trees and safe crossings makes a city kinder to its residents. When people follow traffic rules and keep public places clean, the benefit is shared by every person who uses them.",
"Public service is built on trust. An officer who listens patiently, records facts correctly and follows the rules without favour earns the confidence of citizens. Honesty is tested in small matters long before it is tested in large ones. Young people who prepare for government careers should practise fairness and responsibility now, in their classrooms, homes and neighbourhoods.",
"Revision is the step that turns reading into memory. After you finish a chapter, close the book and write down the main points from memory. Check what you missed and repeat the exercise after a day, then after a week. Short and frequent revision is more effective than one long session, and it leaves the last days before an examination calm and confident."
];
var words=[],spans=[],MIN=1,left=0,start=0,timer=0,running=false,done=false,lastDone=0;
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function addText(){var w=shuffle(TEXT).join(" ").split(" ");for(var i=0;i<w.length;i++){var s=d.createElement("span");s.className="ftw";s.textContent=w[i];box.appendChild(s);box.appendChild(d.createTextNode(" "));words.push(w[i]);spans.push(s)}}
function fmtT(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+":"+("0"+s%60).slice(-2)}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}}
function stats(final){
var v=inp.value,parts=v.split(/\s+/).filter(Boolean),ended=/\s$/.test(v),comp=ended?parts.length:Math.max(0,parts.length-1),ok=0,bad=0,okc=0;
for(var i=0;i<comp;i++){if(parts[i]===words[i]){ok++;okc+=words[i].length+1}else bad++}
var el=final?MIN*60:Math.max(5,(Date.now()-start)/1000),mins=el/60;
return{comp:comp,ok:ok,bad:bad,gross:Math.round(v.length/5/mins),net:Math.round(okc/5/mins),acc:comp?Math.round(ok/comp*100):100,parts:parts,ended:ended}}
function paint(s){
var cur=s.ended?s.parts.length:Math.max(0,s.parts.length-1);
for(var i=Math.max(0,lastDone-2);i<=Math.min(spans.length-1,cur+1);i++){
var c="ftw";
if(i<s.comp)c+=s.parts[i]===words[i]?" ok":" bad";
else if(i===cur){c+=" cur";var p=s.ended?"":(s.parts[cur]||"");if(p&&words[cur].indexOf(p)!==0)c+=" bad"}
if(spans[i].className!==c)spans[i].className=c}
lastDone=Math.min(cur,s.comp);
if(spans[cur]){var t=spans[cur].offsetTop;if(t-box.scrollTop>box.clientHeight-60||t<box.scrollTop)box.scrollTop=Math.max(0,t-8)}
if(cur>words.length-40)addText()}
function show(s){gw.textContent=s.gross;nw.textContent=s.net;ac.textContent=s.acc+"%";er.textContent=s.bad}
function finish(){
clearInterval(timer);running=false;done=true;if(window.SLAudio){SLAudio.chime();SLAudio.celebrate(_tyCard)}if(_tyBar)_tyBar.sync();inp.disabled=true;
var s=stats(true);paint(s);show(s);tl.textContent="0:00";
var key="sl-typing-best-"+MIN,prev=parseInt(ls(key)||"0",10),msg="Time is up. Net speed "+s.net+" WPM with "+s.acc+"% accuracy and "+s.bad+" wrong word"+(s.bad===1?"":"s")+".";
if(s.net>prev){ls(key,String(s.net));if(prev)msg+=" That is a new best for this mode on this device."}
fin.textContent=msg;showBest();rs.focus()}
var _tyLast=-1,_tyCard=box.closest(".ft-card"),_tyBar=(window.SLAudio&&_tyCard)?SLAudio.mountBar(_tyCard,{variant:"tool",isRunning:function(){return running}}):null;
function tick(){var r=MIN*60-(Date.now()-start)/1000,cs=Math.max(0,Math.ceil(r));tl.textContent=fmtT(cs);if(cs!==_tyLast&&cs>0){_tyLast=cs;if(window.SLAudio)SLAudio.playTic(cs)}if(r<=0){finish();return}show(stats(false))}
function showBest(){var b=ls("sl-typing-best-"+MIN);best.textContent=b?"Best on this device ("+MIN+" min): "+b+" Net WPM":""}
function reset(){
clearInterval(timer);running=false;done=false;if(typeof _tyBar!=="undefined"&&_tyBar)_tyBar.sync();lastDone=0;box.textContent="";words=[];spans=[];box.scrollTop=0;addText();
inp.disabled=false;inp.value="";left=MIN*60;tl.textContent=fmtT(left);fin.textContent="";
gw.textContent="0";nw.textContent="0";ac.textContent="100%";er.textContent="0";
spans[0].className="ftw cur";showBest()}
inp.addEventListener("input",function(){
if(done)return;
if(!running){if(window.SLAudio)SLAudio.unlock();running=true;_tyLast=MIN*60;start=Date.now();timer=setInterval(tick,250);if(_tyBar)_tyBar.sync()}
var s=stats(false);paint(s);show(s)});
inp.addEventListener("paste",function(e){e.preventDefault()});
inp.addEventListener("drop",function(e){e.preventDefault()});
rs.addEventListener("click",function(){reset();inp.focus()});
Array.prototype.forEach.call(modes,function(b){b.addEventListener("click",function(){
MIN=parseInt(b.getAttribute("data-min"),10);
Array.prototype.forEach.call(modes,function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});
reset()})});
reset();
})();
