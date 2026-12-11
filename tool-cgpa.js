(function(){
var d=document,$=function(i){return d.getElementById(i)};
var tabs=d.querySelectorAll("[data-tab]"),panels=d.querySelectorAll("[data-panel]");
if(!tabs.length)return;
function el(t,c,x){var e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function stat(l,v,big){var s=el("div","ft-stat"+(big?" big":""));s.appendChild(el("small",null,l));s.appendChild(el("b",null,v));return s}
function r2(n){return String(Math.round(n*100)/100)}
function show(o,t,err){o.textContent="";o.appendChild(el("p","ft-msg"+(err?" err":""),t))}
function pick(n){Array.prototype.forEach.call(tabs,function(b){var on=b.getAttribute("data-tab")===n;b.setAttribute("aria-selected",on);b.setAttribute("aria-pressed",on)});
Array.prototype.forEach.call(panels,function(p){p.hidden=p.getAttribute("data-panel")!==n})}
Array.prototype.forEach.call(tabs,function(b){b.addEventListener("click",function(){pick(b.getAttribute("data-tab"))})});
// a) CGPA -> percentage
var cg=$("cg"),cm=$("cm"),cx=$("cx"),cxw=$("cxw"),co=$("cout");
function calcA(){
cxw.hidden=cm.value!=="custom";
var c=parseFloat(cg.value);if(isNaN(c)){show(co,"Enter your CGPA to see the percentage.");return}
if(c<0||c>10){show(co,"CGPA must be between 0 and 10.",true);return}
var p;
if(cm.value==="95")p=c*9.5;else if(cm.value==="10")p=c*10;else if(cm.value==="075")p=(c-.75)*10;else{var m=parseFloat(cx.value);if(!(m>0)){show(co,"Enter a multiplier above zero.",true);return}p=c*m}
p=Math.max(0,Math.min(100,p));
co.textContent="";var h=el("h2",null,"Your percentage");h.id="cgpa-result";co.appendChild(h);
var s=el("div","ft-stats");s.appendChild(stat("Percentage",r2(p)+"%",true));s.appendChild(stat("CGPA",r2(c)));co.appendChild(s);
co.appendChild(el("p","ft-msg","This is an estimate. Your university or board decides the official conversion, so check the formula printed on your marksheet or in the latest ordinance."))}
[cg,cx].forEach(function(e){e.addEventListener("input",calcA)});cm.addEventListener("change",calcA);
// b) marks -> percentage
var mo=$("mo"),mm=$("mm"),mout=$("mout");
function calcB(){
var a=parseFloat(mo.value),m=parseFloat(mm.value);
if(isNaN(a)||isNaN(m)){show(mout,"Enter marks obtained and maximum marks.");return}
if(!(m>0)||a<0){show(mout,"Maximum marks must be above zero and marks cannot be negative.",true);return}
if(a>m){show(mout,"Marks obtained cannot be more than maximum marks.",true);return}
mout.textContent="";var h=el("h2",null,"Your percentage");h.id="marks-pct-result";mout.appendChild(h);
var s=el("div","ft-stats");s.appendChild(stat("Percentage",r2(a/m*100)+"%",true));s.appendChild(stat("Marks",r2(a)+" / "+r2(m)));mout.appendChild(s)}
[mo,mm].forEach(function(e){e.addEventListener("input",calcB)});
// c) SGPA -> CGPA
var rows=$("srows"),sout=$("sout"),add=$("sadd");
function addRow(){
var i=rows.children.length+1,r=el("div","ft-srow");r.setAttribute("data-r","1");
var l=el("label",null,"Semester "+i+" SGPA"),a=el("input");a.type="number";a.step="0.01";a.min="0";a.max="10";a.inputMode="decimal";a.setAttribute("data-k","g");l.appendChild(a);
var l2=el("label",null,"Credits (optional)"),b=el("input");b.type="number";b.step="0.5";b.min="0";b.inputMode="decimal";b.setAttribute("data-k","c");l2.appendChild(b);
var x=el("button","btn ghost sm","Remove");x.type="button";x.addEventListener("click",function(){if(rows.children.length>1){rows.removeChild(r);relabel();calcC()}});
r.appendChild(l);r.appendChild(l2);r.appendChild(x);rows.appendChild(r);
[a,b].forEach(function(e){e.addEventListener("input",calcC)})}
function relabel(){Array.prototype.forEach.call(rows.children,function(r,i){r.firstChild.firstChild.nodeValue="Semester "+(i+1)+" SGPA"})}
function calcC(){
var g=[],c=[],bad=false;
Array.prototype.forEach.call(rows.children,function(r){var a=r.querySelector("[data-k=g]").value,b=r.querySelector("[data-k=c]").value;
if(a==="")return;var v=parseFloat(a);if(isNaN(v)||v<0||v>10){bad=true;return}g.push(v);c.push(b===""?null:parseFloat(b))});
if(bad){show(sout,"Each SGPA must be between 0 and 10.",true);return}
if(!g.length){show(sout,"Enter at least one semester SGPA.");return}
var all=c.every(function(x){return x!==null&&x>0}),sum=0,den=0;
g.forEach(function(v,i){var w=all?c[i]:1;sum+=v*w;den+=w});
var cgpa=sum/den;
sout.textContent="";var h=el("h2",null,"Your CGPA");h.id="cgpa-avg-result";sout.appendChild(h);
var s=el("div","ft-stats");s.appendChild(stat("CGPA",r2(cgpa),true));s.appendChild(stat("Semesters counted",String(g.length)));s.appendChild(stat("Method",all?"Credit-weighted":"Simple average"));sout.appendChild(s);
var u=el("button","btn ghost","Convert this CGPA to percentage");u.type="button";u.addEventListener("click",function(){cg.value=r2(cgpa);pick("cgpa");calcA();cg.focus()});sout.appendChild(u);
sout.appendChild(el("p","ft-msg","Credits are used only when every entered semester has them. Some universities average SGPA with credits, others use a plain average, so check your official rule."))}
add.addEventListener("click",function(){addRow();rows.lastChild.querySelector("input").focus()});
addRow();addRow();calcA();calcB();calcC();pick("cgpa");
})();
