(function(){
var d=document,$=function(i){return d.getElementById(i)};
var dob=$("dob"),pre=$("asp"),cus=$("asd"),cw=$("asw"),out=$("res"),f=$("f");
if(!dob||!pre||!out)return;
var RANGES=[[18,22],[18,25],[18,27],[18,30],[21,32],[21,40]];
function pad(n){return n<10?"0"+n:""+n}
function iso(t){return t.getFullYear()+"-"+pad(t.getMonth()+1)+"-"+pad(t.getDate())}
function parse(v){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||"");if(!m)return null;var y=+m[1],mo=+m[2],da=+m[3],t=new Date(Date.UTC(y,mo-1,da));
if(t.getUTCFullYear()!==y||t.getUTCMonth()!==mo-1||t.getUTCDate()!==da)return null;return{y:y,m:mo,d:da}}
function utc(o){return Date.UTC(o.y,o.m-1,o.d)}
function dim(y,m){return new Date(Date.UTC(y,m,0)).getUTCDate()}
function diff(a,b){
var months=(b.y-a.y)*12+(b.m-a.m);if(b.d<a.d)months--;
var idx=a.m-1+months,ay=a.y+Math.floor(idx/12),am=idx%12+1,ad=Math.min(a.d,dim(ay,am));
return{y:Math.floor(months/12),m:months%12,d:Math.round((utc(b)-Date.UTC(ay,am-1,ad))/864e5),days:Math.round((utc(b)-utc(a))/864e5)}}
function el(tag,cls,txt){var e=d.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function stat(label,val,big){var s=el("div","ft-stat"+(big?" big":""));s.appendChild(el("small",null,label));s.appendChild(el("b",null,val));return s}
function plural(n,w){return n+" "+w+(n===1?"":"s")}
function today(){return iso(new Date())}
function target(){var v=pre.value;if(v==="today")return parse(today());if(v==="custom")return parse(cus.value);return parse(v)}
function msg(t,err){out.textContent="";out.appendChild(el("p","ft-msg"+(err?" err":""),t))}
function render(){
cw.hidden=pre.value!=="custom";
if(!dob.value){msg("Enter your date of birth to see your exact age.");return}
var a=parse(dob.value),b=target();
if(!a){msg("That date of birth is not valid.",true);return}
if(!b){msg("Choose the date you want your age counted on.",true);return}
if(utc(a)>utc(b)){msg("The date of birth is after the \u201cage as on\u201d date. Please check both dates.",true);return}
var r=diff(a,b);
out.textContent="";
var h=el("h2",null,"Your age on "+b.d+"/"+b.m+"/"+b.y);h.id="age-result";out.appendChild(h);
var st=el("div","ft-stats");
st.appendChild(stat("Exact age",plural(r.y,"year")+", "+plural(r.m,"month")+", "+plural(r.d,"day"),true));
st.appendChild(stat("Years completed",String(r.y)));
st.appendChild(stat("Total days",r.days.toLocaleString("en-IN")));
out.appendChild(st);
var t=el("table","ft-table"),cap=el("caption",null,"Quick age-range check");t.appendChild(cap);
var hd=el("tr");["Age range","Status"].forEach(function(x){var th=el("th",null,x);th.scope="col";hd.appendChild(th)});t.appendChild(hd);
RANGES.forEach(function(g){
var tr=el("tr"),s,c;
if(r.y<g[0]){s="Too young";c="no"}
else if(r.y<g[1]){s="Within range";c="ok"}
else if(r.y===g[1]){s="Check notice";c="chk"}
else{s="Above limit";c="no"}
tr.appendChild(el("td",null,g[0]+" to "+g[1]+" years"));var td=el("td");td.appendChild(el("span","ft-tag "+c,s));tr.appendChild(td);t.appendChild(tr)});
out.appendChild(t);
out.appendChild(el("p","ft-msg","\u201cCheck notice\u201d means you are in the last year of that range, so it depends on whether the notification says \u201cup to\u201d or \u201cbelow\u201d the upper age. Category relaxation (OBC, SC/ST, women, ex-servicemen and others) is not included. Always confirm in the official notification."))}
if(!cus.value)cus.value=today();
pre.addEventListener("change",render);dob.addEventListener("input",render);cus.addEventListener("input",render);
if(f)f.addEventListener("submit",function(e){e.preventDefault();render()});
render();
})();
