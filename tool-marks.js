(function(){
var d=document,$=function(i){return d.getElementById(i)};
var tq=$("tq"),co=$("co"),wr=$("wr"),mk=$("mk"),np=$("np"),cn=$("cn"),cw=$("cw"),hint=$("nh"),out=$("res"),f=$("f");
if(!tq||!out)return;
var PRESETS={ssc:[2,"fixed"],upsc:[2,"third"],rrb:[1,"third"],pet:[1,"quarter"]};
function el(tag,cls,txt){var e=d.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function stat(label,val,big){var s=el("div","ft-stat"+(big?" big":""));s.appendChild(el("small",null,label));s.appendChild(el("b",null,val));return s}
function num(v){var n=parseFloat(v);return isFinite(n)?n:NaN}
function fmt(n){var r=Math.round(n*100)/100;return String(r)}
function msg(t,err){out.textContent="";out.appendChild(el("p","ft-msg"+(err?" err":""),t))}
function negPer(m){switch(np.value){case"quarter":return m/4;case"third":return m/3;case"fixed":return .5;case"custom":return num(cn.value);default:return 0}}
function render(){
cw.hidden=np.value!=="custom";
var T=num(tq.value),C=num(co.value),W=num(wr.value||"0"),M=num(mk.value),N=negPer(M);
if(isFinite(M)&&M>0&&isFinite(N))hint.textContent="Each wrong answer costs "+fmt(N)+" mark"+(fmt(N)==="1"?"":"s")+".";else hint.textContent="";
if(!(T>0)||isNaN(C)){msg("Enter the total questions and your correct answers to see your score.");return}
if(T%1||C%1||W%1||C<0||W<0){msg("Questions, correct and wrong answers must be whole numbers, zero or more.",true);return}
if(!(M>0)){msg("Marks per correct answer must be more than zero.",true);return}
if(isNaN(N)||N<0){msg("Enter the marks deducted for a wrong answer (zero or more).",true);return}
if(C+W>T){msg("Correct plus wrong answers ("+(C+W)+") cannot be more than the total questions ("+T+").",true);return}
var att=C+W,lost=W*N,gain=C*M,score=gain-lost,max=T*M;
out.textContent="";
var h=el("h2",null,"Your result");h.id="marks-result";out.appendChild(h);
var st=el("div","ft-stats");
st.appendChild(stat("Final score",fmt(score)+" / "+fmt(max),true));
st.appendChild(stat("Percentage",fmt(score/max*100)+"%"));
st.appendChild(stat("Accuracy",(att?fmt(C/att*100):"0")+"%"));
st.appendChild(stat("Unattempted",String(T-att)));
st.appendChild(stat("Lost to negative marking",fmt(lost)));
st.appendChild(stat("Marks before deduction",fmt(gain)));
out.appendChild(st);
out.appendChild(el("p","ft-msg","Accuracy is correct answers out of the questions you attempted. Percentage is your final score out of the maximum marks. Confirm the marking scheme for your paper in the official notice."))}
function setPreset(k){var p=PRESETS[k];if(!p)return;mk.value=p[0];np.value=p[1];render()}
[tq,co,wr,mk,cn].forEach(function(e){e.addEventListener("input",render)});np.addEventListener("change",render);
d.querySelectorAll("[data-preset]").forEach(function(b){b.addEventListener("click",function(){setPreset(b.getAttribute("data-preset"))})});
if(f)f.addEventListener("submit",function(e){e.preventDefault();render()});
render();
})();
