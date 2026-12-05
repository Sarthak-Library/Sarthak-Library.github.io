(function(){
var NUM="919450860232",$=function(i){return document.getElementById(i)};
var plans=[["Full day shift","8:00 AM – 8:00 PM",400,500]],KEYS=["full"];
var sel=0,dur=1;
function fmt(n){return"₹"+Math.round(n).toLocaleString("en-IN")}
var DISC={1:1,3:.9,6:.85};
function sync(){var p=+$("pl").value,u=+$("du").value;sel=(p>=0&&p<plans.length)?p:0;dur=DISC[u]?u:1}
function offerOpen(){var o=window.__offer;return !o||o.left>0}
function unit(){return offerOpen()?plans[sel][2]:plans[sel][3]}
function total(){var d=DISC[dur]||1;return unit()*dur*d}
function render(){
sync();
var open=offerOpen(),u=fmt(unit());
$("pg").innerHTML=plans.map(function(p,i){
  var on=i==sel;
  return '<div class="pc'+(on?" on":"")+'" data-i="'+i+'">'
    +'<div class="t"><h2 class="plan-name">'+p[0]+'</h2>'
    +'<span class="bd">'+(open?"Save ₹100 · first 20":"Regular fee")+'</span></div>'
    +'<div class="h">'+p[1]+'</div>'
    +'<div class="pr">'+u+'<small>/ month</small></div>'
    +'<div class="old">'+(open?"Regular fee <s>"+fmt(p[3])+"</s>":"Opening offer has ended")+'</div>'
    +'<div class="s">The whole day, 12 hours, one personal seat</div>'
    +'<button class="btn'+(on?"":" ghost")+'" type="button" aria-pressed="'+on+'" aria-label="'+(on?"Selected: ":"Choose ")+p[0]+' plan">'+(on?"Selected ✓":"Choose plan")+'</button></div>';
}).join("");
if($("pl").dataset.u!==u){$("pl").innerHTML=plans.map(function(p,i){return '<option value="'+i+'">'+p[0]+' · '+u+'</option>'}).join("");$("pl").dataset.u=u;}
$("pl").value=sel;$("du").value=dur;
$("tl").textContent="Total for "+dur+(dur==1?" month":" months");
$("tv").textContent=fmt(total());
var q=plans[sel],sv=q[3]*dur-total();
$("sv").textContent=sv>0?"You save "+fmt(sv)+" compared with regular fees.":"";
}
function link(){var t="Hello Sarthak Library, I want to reserve a seat.\nName: "+($("nm").value||"-")+"\nMobile: "+($("mob").value||"-")+"\nPreparing for: "+$("pf").value+"\nPlan: "+plans[sel][0]+"\nDuration: "+dur+" month(s)\nStart date: "+($("sd").value||"-")+"\nFree trial: "+($("tr").checked?"Yes":"No")+"\nAgreed to Terms: "+($("tc")&&$("tc").checked?"Yes":"No")+"\nEstimated fee: "+fmt(total())+"\nReferrer: "+($("rf").value||"-");$("sw").href="https://wa.me/"+NUM+"?text="+encodeURIComponent(t);var v=$("sd").value;$("psn").textContent=v?v.split("-").reverse().join("-"):"-"}
$("pg").onclick=function(e){var c=e.target.closest(".pc");if(c){$("pl").value=+c.dataset.i;render();if(e.target.closest("button"))$("booking").scrollIntoView()}};
["pl","du"].forEach(function(i){["change","input","click","keyup"].forEach(function(ev){$(i).addEventListener(ev,function(){var a=sel,b=dur;sync();if(a!==sel||b!==dur)render()})})});
addEventListener("pageshow",function(){render();link()});
document.addEventListener("offerchange",function(){render();link()});
["nm","mob","pf","rf","sd","tr","tc"].forEach(function(i){if($(i))$(i).addEventListener("input",link);if($(i))$(i).addEventListener("change",link)});
$("mob").addEventListener("input",function(){this.value=this.value.replace(/\D/g,"")});
$("nm").addEventListener("input",function(){$("pn").textContent=this.value||"Your name"});
/* booking wizard */
var step=0;
var d0=new Date(),iso=new Date(Date.now()-d0.getTimezoneOffset()*6e4).toISOString().slice(0,10);$("sd").min=iso;$("sd").value=iso;
var panes=document.querySelectorAll(".pane"),dots=document.querySelectorAll(".sp span");
function go(n){step=n;panes.forEach(function(x,i){x.classList.toggle("on",i==n)});dots.forEach(function(x,i){x.classList.toggle("on",i<=n)});$("bb").style.visibility=n?"visible":"hidden";$("nx").style.display=n<1?"inline-flex":"none";$("sw").style.display=n===1?"inline-flex":"none";if(n===1){link();$("pn").textContent=$("nm").value||"Your name";$("ps").textContent=plans[sel][0]}if(n>0)document.querySelector(".sp").scrollIntoView({block:"start"})}
$("nx").onclick=function(){go(step+1)};$("bb").onclick=function(){go(step-1)};
/* save the request so it shows up as "pending" in the admin panel (WhatsApp still opens as before) */
var SBU="https://bypixbchtdyimshlnbkn.supabase.co",SBK="sb_publishable_jURYK2fzBX1ZJnt5n8bLXw_f1TkxO8h",lastSent="";
function saveReq(nm,mb){
var body={p_name:nm,p_mobile:mb,p_exam:$("pf").value,p_plan:KEYS[sel],p_months:dur,p_seat:null,p_start:$("sd").value||null,p_trial:!!$("tr").checked,p_ref:($("rf").value||"").trim()||null,p_total:Math.round(total())};
var sig=JSON.stringify(body);if(sig===lastSent)return;/* same request pressed twice: save once */
try{fetch(SBU+"/rest/v1/rpc/submit_booking",{method:"POST",keepalive:true,headers:{apikey:SBK,"Content-Type":"application/json"},body:sig}).then(function(r){if(r.ok)lastSent=sig}).catch(function(){})}catch(x){}
}
$("sw").onclick=function(e){e.preventDefault();var nm=$("nm").value.trim(),mb=$("mob").value,nok=nm.length>=2&&nm.length<=60,mok=/^[6-9]\d{9}$/.test(mb);$("nm").setAttribute("aria-invalid",!nok);$("mob").setAttribute("aria-invalid",!mok);
if(!nok||!mok){$("er").textContent="Please enter your name and a valid 10-digit mobile number.";(!nok?$("nm"):$("mob")).focus();return}
$("tc").setAttribute("aria-invalid",!$("tc").checked);if(!$("tc").checked){$("er").textContent="Please tick the box to agree to the Terms.";$("tc").focus();return}
$("er").textContent="Opening WhatsApp. Just press send there and we will confirm your seat.";link();saveReq(nm,mb);var u=$("sw").href,w=window.open(u,"_blank");if(w)w.opener=null;else location.href=u};

go(0);render();
})();