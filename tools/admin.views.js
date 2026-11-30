/* ==========================================================================
   Navigation, router and page views.
   Replaces the old flat tab list + draw(). Every previous entry point is kept
   (conf, up, allot, pay, renew, remind, sms, inv, sharePass, checkIn, aad,
   raad, uploadAadhaar, vd, wa, openForm, del, receipt, dp) so existing rows
   keep working unchanged.
   ========================================================================== */

var ICON = {
  dash:  '<path d="M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-4H4zM14 8h6V4h-6z"/>',
  stu:   '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.6 6-5.6s6 2.3 6 5.6"/><path d="M17 8h4M19 6v4"/>',
  res:   '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 11h18"/><path d="M9 16l2 2 4-4"/>',
  att:   '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/>',
  fees:  '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M2.5 10h19"/><circle cx="17" cy="14" r="1.2"/>',
  rec:   '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h5"/>',
  ref:   '<circle cx="6.5" cy="7" r="2.6"/><circle cx="17.5" cy="7" r="2.6"/><path d="M2 19c0-2.5 2-4.3 4.5-4.3S11 16.5 11 19M13 19c0-2.5 2-4.3 4.5-4.3S22 16.5 22 19"/>',
  wait:  '<path d="M12 7v5l3.5 2"/><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12H2M22 12h-1.5"/>',
  seat:  '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  quiet: '<path d="M4 9v6h3l4 4V5L7 9z"/><path d="M16 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/>',
  comp:  '<path d="M12 3l9 16H3z"/><path d="M12 9v4M12 16v.5"/>',
  exp:   '<path d="M3 7h18M3 12h18M3 17h11"/>',
  rep:   '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  blog:  '<path d="M5 4h14v16l-7-3.5L5 20z"/><path d="M9 8h6M9 12h4"/>',
  notif: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  set:   '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
};

/* section list: [key, label, icon, group] */
var NAV=[
  ["dash","Dashboard","dash",""],
  ["approved","Students","stu","Manage"],
  ["reservations","Reservations","res",""],
  ["att","Attendance","att",""],
  ["fees","Fees & payments","fees",""],
  ["receipts","Fee receipts","rec",""],
  ["refs","Referrals","ref",""],
  ["waiting","Waitlist","wait",""],
  ["seats","Seat management","seat","Facility"],
  ["exps","Expenses","exp",""],
  ["quiet","Quiet room","quiet",""],
  ["comp","Complaint box","comp",""],
  ["reports","Reports & analytics","rep",""],
  ["blog","Blog / exam tips","blog","Content"],
  ["notif","Notifications","notif","Account"],
  ["settings","Settings","set",""]
];

var VIEWS={};       /* section key -> html */
var PAGE=1, PER=25, SORT={k:"created_at",d:-1};

function money(n){n=Number(n)||0;return "\u20b9"+n.toLocaleString("en-IN")}

/* ---- counts for the sidebar / header bell ---- */
function navCount(k){
  if(k=="approved")return rows.filter(function(r){return r.status=="approved"}).length;
  if(k=="waiting")return rows.filter(function(r){return r.status=="waiting"}).length;
  if(k=="reservations")return rows.filter(function(r){return r.status=="pending"}).length;
  if(k=="fees")return rows.filter(function(r){return r.status=="approved"&&due(r)>0}).length;
  if(k=="notif")return rows.filter(function(r){return vis(r,"rem")}).length;
  if(k=="seats")return seatedN();
  if(k=="complaints")return OPS.comp.filter(function(c){return !c.done}).length;
  return 0;
}

function navRender(){
  var html="",grp="";
  NAV.forEach(function(t){
    if(t[3]&&t[3]!==grp){grp=t[3];html+='<div class="nv grp">'+grp+'</div>'}
    var n=navCount(t[0]);    html+='<button type="button" class="nv'+(t[0]==f?" on":"")+'" onclick="go(\''+t[0]+'\')" title="'+t[1]+'">'
        +'<svg class="ni" viewBox="0 0 24 24" aria-hidden="true">'+ICON[t[2]]+'</svg>'
        +'<span>'+t[1]+'</span><i>'+(n>0?String(n):"")+'</i></button>';
  });
  $("tabs").innerHTML=html;
  var nd=navCount("notif");
  if($("nt2"))$("nt2").textContent=nd>99?"99+":(nd||"");
}
function go(k){f=k;PAGE=1;SORT={k:"created_at",d:-1};draw();document.body.classList.remove("nav")}
function toggleNav(){
  if(matchMedia("(max-width:980px)").matches){document.body.classList.toggle("nav");return}
  document.body.classList.toggle("rail");
  try{localStorage.slRail=document.body.classList.contains("rail")?"1":"0"}catch(e){}
}
try{if(localStorage.slRail==="1")document.body.classList.add("rail")}catch(e){}

/* ---- shared bits ---- */
function allPays(){
  var out=[];
  rows.forEach(function(r){(r.payments||[]).forEach(function(p){out.push({p:p,r:r})})});
  return out.sort(function(a,b){return (b.p.paid_on||"")<(a.p.paid_on||"")?-1:1});
}
function monthKey(d){return d.toISOString().slice(0,7)}
function lastMonths(n){
  var a=[],b=new Date();
  for(var i=n-1;i>=0;i--){var d=new Date(b.getFullYear(),b.getMonth()-i,1);a.push(d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"))}
  return a;
}
function incomeIn(mk){return allPays().reduce(function(s,x){return s+((x.p.paid_on||"").slice(0,7)===mk?Number(x.p.amount)||0:0)},0)}
function expenseIn(mk){return (EXPS||[]).reduce(function(s,e){return s+((e.spent_on||"").slice(0,7)===mk?Number(e.amount)||0:0)},0)}

/* inline bar chart, no library */
function barChart(){
  var ms=lastMonths(6),max=1;
  var data=ms.map(function(mk){var i=incomeIn(mk),e=expenseIn(mk);max=Math.max(max,i,e);return{m:mk,i:i,e:e}});
  var H=150;
  var grid="";
  for(var g=1;g<=3;g++){
    grid+='<div style="position:absolute;left:0;right:0;bottom:'+(g*25)+'%;border-top:1px dashed rgba(255,255,255,.06)"></div>';
  }
  var bars=data.map(function(d){
    var hi=d.i?Math.max(6,Math.round(d.i/max*H)):0;
    var he=d.e?Math.max(6,Math.round(d.e/max*H)):0;
    return '<div style="flex:1;display:flex;gap:4px;align-items:flex-end;justify-content:center;height:100%;position:relative;z-index:1">'
      +'<div title="Income '+money(d.i)+'" style="flex:0 0 42%;height:'+hi+'px;background:linear-gradient(180deg,var(--accent-2),var(--accent));border-radius:5px 5px 0 0"></div>'
      +'<div title="Expenses '+money(d.e)+'" style="flex:0 0 42%;height:'+he+'px;background:linear-gradient(180deg,rgba(143,160,184,.55),rgba(143,160,184,.28));border:1px solid rgba(143,160,184,.35);border-bottom:0;border-radius:5px 5px 0 0;box-sizing:border-box"></div>'
      +'</div>';
  }).join("");
  var labels=data.map(function(d){var p=d.m.split("-");return '<span style="flex:1;text-align:center">'+["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+p[1]-1]+"</span>"}).join("");
  var empty=data.every(function(d){return !d.i&&!d.e});
  return '<div style="padding:8px 18px 4px"><div style="display:flex;gap:10px;height:'+H+'px;position:relative">'+grid+bars+'</div>'
    +'<div style="display:flex;gap:10px;margin-top:9px;padding-top:7px;border-top:1px solid var(--line);font-size:10px;letter-spacing:.07em;text-transform:uppercase;color:var(--dim)">'+labels+'</div></div>'
    +(empty?'<p style="padding:0 18px;margin:0;color:var(--dim);font-size:12.5px">No payments or expenses recorded in these months yet.</p>':"")
    +'<div style="display:flex;gap:16px;padding:10px 18px 16px;font-size:11.5px;color:var(--mut)">'
    +'<span><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:var(--accent);margin-right:5px"></i>Income</span>'
    +'<span><i style="display:inline-block;width:9px;height:9px;border-radius:2px;background:var(--raise);border:1px solid var(--line2);margin-right:5px"></i>Expenses</span></div>';
}

/* ---- dashboard ---- */
function kpi(label,val,tone,note){
  return '<div class="sc'+(tone?" "+tone:"")+'"><small>'+label+'</small><b>'+val+'</b>'+(note?'<span class="sub">'+note+'</span>':"")+'</div>';
}

VIEWS.dash=function(){
  var act=rows.filter(function(r){return r.status=="approved"});
  var ao=rows.filter(function(r){return r.status!="approved"}); /* no-op guard */
  var mon=td().slice(0,7);
  var collectedMonth=incomeIn(mon), expMonth=expenseIn(mon);
  var dues=act.reduce(function(s,r){return s+Math.max(0,due(r))},0);
  var overdue=act.filter(function(r){return due(r)>0&&dl(r)<0});
  var seated=seatedN();
  var todays=(ATT||[]).filter(function(a){return a.checked_in_at===td()}).length;
  var pending=rows.filter(function(r){return r.status=="pending"});
  var waiting=rows.filter(function(r){return r.status=="waiting"});
  var hi=new Date().getHours();
  var greet=hi<12?"Good morning":hi<17?"Good afternoon":"Good evening";

  var feed=[];
  allPays().slice(0,6).forEach(function(x){
    feed.push({t:(x.p.paid_on||"")+"T12:00:00",h:"Fee received",b:"<b>"+esc(x.r.name||"Student")+"</b> paid "+money(x.p.amount),tag:"ok"});
  });
  (ATT||[]).slice(0,6).forEach(function(a){
    var r=rows.filter(function(x){return x.member_id==a.member_id})[0];
    feed.push({t:a.created_at||(a.checked_in_at+"T09:00:00"),h:"Check-in",b:"<b>"+esc(r?r.name:a.member_id)+"</b> entered the library",tag:"in"});
  });
  rows.slice(0,6).forEach(function(r){
    if(r.created_at)feed.push({t:r.created_at,h:"New request",b:"<b>"+esc(r.name||"")+"</b> asked for a seat",tag:"wn"});
  });
  feed.sort(function(a,b){return (Date.parse(b.t)||0)-(Date.parse(a.t)||0)});
  var feedHtml=feed.slice(0,7).map(function(x){
    return '<div style="display:flex;gap:11px;padding:11px 18px;border-bottom:1px solid var(--line)">'
      +'<span class="bd '+x.tag+'" style="flex:none;margin-top:1px">'+x.h+'</span>'
      +'<div style="min-width:0"><div style="font-size:13px">'+x.b+'</div>'
      +'<div class="sub" style="font-size:11.5px">'+esc(fdt(x.t))+"</div></div></div>";
  }).join("")||'<div class="em">Activity will appear here as students join and check in.</div>';

  var pendRows=pending.slice(0,5).map(function(r){
    return '<tr><td class="mb"><b>'+esc(r.name||"")+'</b><span class="sub">'+esc(r.mobile||"")+(r.exam?" · "+esc(r.exam):"")+'</span></td>'
      +'<td data-l="Plan">'+esc(P[r.plan_key]||"-")+'<span class="sub">'+esc(r.months||1)+' mo · Seat '+esc(r.seat||"—")+'</span></td>'
      +'<td data-l="Fee">'+money(r.total)+'</td>'
      +'<td data-l="Requested">'+esc((r.created_at||"").slice(0,10)||"—")+"</td>"
      +'<td class="at"><div class="ac"><button class="p" onclick="conf(\''+sid(r.id)+'\')">Confirm</button><button onclick="wa(\''+sid(r.id)+'\')">WhatsApp</button></div></td></tr>';
  }).join("")||'<tr><td colspan="5" class="em"><b>No new requests</b>Everything is reviewed.</td></tr>';

  return '<div class="hero-admin"><h2>'+greet+', Sarthak Library.</h2>'
    +'<p>'+act.length+' active memberships, '+pending.length+' request'+(pending.length==1?"":"s")+' waiting for review, and '+money(dues)+' still to collect. Everything below is live from your records.</p>'
    +'<div class="ha-row"><span class="ha-pill">'+esc(td())+'</span><span class="ha-pill">'+(libOpen()?"Library open · 8 AM – 8 PM":"Library closed")+'</span><span class="ha-pill">'+seated+' of '+SEATS+' seats taken</span></div></div>'

    +'<div class="g4">'
    +kpi("Registered students",rows.length,"","all records")
    +kpi("Active members",act.length,"g","on a current plan")
    +kpi("Check-ins today",todays,"i","live from attendance")
    +kpi("Seats occupied",seated+"/"+SEATS,"","free: "+(SEATS-seated))
    +'</div>'

    +'<div class="g4">'
    +kpi("Collected this month",money(collectedMonth),"g",lastMonths(2)[0]+" · "+money(incomeIn(lastMonths(2)[0]))+" last month")
    +kpi("Pending fees",money(dues),"r",overdue.length+" overdue · "+act.filter(function(r){return due(r)>0&&dl(r)>=0}).length+" upcoming")
    +kpi("Expenses this month",money(expMonth),"",EXPS===null?"loading…":(EXPS.length+" entries"))
    +kpi("Net this month",money(collectedMonth-expMonth),(collectedMonth-expMonth)>=0?"g":"r","income − expenses")
    +'</div>'

    +'<div style="display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:16px;margin-bottom:16px" class="dgrid">'
    +'<div class="card"><h2 style="padding-bottom:0">Income vs expenses</h2><p style="padding-top:2px">Last six months, from payment and expense records.</p>'+barChart()+'</div>'
    +'<div class="card"><h2>Recent activity</h2><p style="padding-bottom:6px">Payments, check-ins and new requests.</p>'+feedHtml+'</div>'
    +'</div>'

    +'<div class="admin-actions">'
    +'<button class="admin-action" onclick="openForm()"><b><svg class="ai" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>Add a student</b><small>Register a new membership</small></button>'
    +'<button class="admin-action" onclick="go(\'att\')"><b><svg class="ai" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>Attendance</b><small>Check-ins for today</small></button>'
    +'<button class="admin-action" onclick="go(\'fees\')"><b><svg class="ai" viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M2.5 10h19"/></svg>Collect a fee</b><small>Record a payment</small></button>'
    +'<button class="admin-action" onclick="go(\'notif\')"><b><svg class="ai" viewBox="0 0 24 24"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/></svg>Send reminders</b><small>'+navCount("notif")+' students to contact</small></button>'
    +'</div>'

    +'<div class="card"><h2 style="display:flex;align-items:center;justify-content:space-between">Pending reservations'
    +'<button onclick="go(\'reservations\')" style="margin:0 18px 0 0;font-size:12px">View all</button></h2>'
    +'<p>Approve to create a member, or open WhatsApp to follow up.</p>'
    +'<table><thead><tr><th>Student</th><th>Plan</th><th>Fee</th><th>Requested</th><th></th></tr></thead><tbody>'+pendRows+'</tbody></table></div>'

    +(waiting.length?'<div class="card" style="margin-top:16px"><h2>Waiting list</h2><p>'+waiting.length+' student(s) waiting for a free seat. <button onclick="go(\'waiting\')" style="margin-left:6px">Manage</button></p></div>':"");
};

/* library open 8am–8pm, every day */
function libOpen(){
  var h=new Date().getHours(),d=new Date().getDay();
  var closed=(OPS.closures||[]).some(function(c){return td()>=c.from&&td()<=c.to});
  return !closed&&h>=8&&h<20;
}
var ACT_OPEN=libOpen();
var __cfg=adminCfg();
OFFER_SEATS=__cfg.offer;REMIND_DAYS=__cfg.remind;JOIN_FEE=__cfg.joinFee;CHANNEL_URL=__cfg.channel||"";

/* ---- students / all / due / fees tables ---- */
function sortRows(L){
  var k=SORT.k,d=SORT.d;
  return L.slice().sort(function(a,b){
    var x,y;
    if(k=="name"){x=(a.name||"").toLowerCase();y=(b.name||"").toLowerCase();return x<y?-d:x>y?d:0}
    if(k=="due"){x=due(a);y=due(b);return (x-y)*d}
    if(k=="period"){x=endD(a);y=endD(b);return (x<y?-1:x>y?1:0)*d}
    x=a.created_at||"";y=b.created_at||"";
    return (x<y?-1:x>y?1:0)*d;
  });
}
function th(key,label){
  var on=SORT.k==key,ar=on?(SORT.d>0?" ↑":" ↓"):"";
  return '<th style="cursor:pointer;user-select:none" onclick="srt(\''+key+'\')" title="Sort by '+label+'">'+label+ar+"</th>";
}
function srt(k){if(SORT.k==k)SORT.d=-SORT.d;else{SORT.k=k;SORT.d=-1}PAGE=1;draw()}

function studentRows(L){
  var RM=remMap();
  return L.map(function(r){
    var d=due(r),i="'"+sid(r.id)+"'",ok=r.status=="approved",ex=ok&&r.start_date?dl(r):999;
    var pl=(r.payments||[]).slice().sort(function(a,b){return a.paid_on<b.paid_on?-1:1}).map(function(p){return money(p.amount)+" ("+esc(p.paid_on)+') <a href="#" onclick="receipt('+i+',\''+sid(p.id)+'\');return false">Receipt</a> <a href="#" onclick="dp(\''+sid(p.id)+'\');return false" title="Remove payment">✕</a>'}).join(" · ");
    var bs=!ok?(r.status=="waiting"?'<span class="bd in">Waiting</span>':'<span class="bd wn">New request</span>'):ex<0?'<span class="bd no">Expired</span>':ex<=7?'<span class="bd wn">Expires in '+ex+'d</span>':'<span class="bd ok">Active</span>';
    return '<tr><td class="mb"><b>'+(r.member_id?esc(r.member_id)+" · ":"")+esc(r.name)+'</b><span class="sub"><a href="tel:'+esc(dg(r.mobile))+'">'+esc(r.mobile)+"</a>"+(r.exam?" · "+esc(r.exam):"")+"</span>"+(r.notes?'<span class="sub">'+esc(r.notes)+"</span>":"")+
    ((r.father_name||r.address||r.alt_mobile||r.pin)?'<span class="sub">Father: '+esc(r.father_name||"-")+" · Alt: "+esc(r.alt_mobile||"-")+'</span>':"")+
    (r.referred_by?'<span class="sub">Referred by: <b>'+esc(r.referred_by)+'</b></span>':"")+
    (upd(r)?'<span class="sub">Updated: '+esc(fdt(upd(r)))+(nw(r)?' <b class="bd in">NEW</b>':"")+"</span>":"")+
    (ok?'<span class="sub">Aadhaar: '+(r.aadhaar_path?"uploaded "+esc(fdt(r.aadhaar_uploaded_at)):"not uploaded")+"</span>":"")+'</td>'+
    '<td data-l="Plan">'+esc(P[r.plan_key]||r.plan_key)+'<span class="sub">'+esc(r.months)+" mo · Seat "+esc(r.seat||"-")+'</span></td>'+
    '<td data-l="Period">'+esc(r.start_date||"-")+'<span class="sub">to '+esc(endD(r))+"</span></td>"+
    '<td data-l="Fees"><b>'+money(r.total||0)+"</b>"+(r.extra?'<span class="sub">+ '+money(r.extra)+" deposit</span>":"")+'<span class="sub">Paid '+money(paid(r))+' · <b class="'+(d>0?"due":"")+'">Due '+money(d)+"</b></span>"+(pl?'<span class="sub">'+pl+"</span>":"")+"</td>"+
    '<td data-l="Status">'+bs+(ok&&RM[r.id]?'<span class="sub">Reminded '+esc(RM[r.id])+"</span>":"")+"</td>"+
    '<td class="at"><div class="ac">'+(ok?"":'<button class="p" onclick="conf('+i+')">Confirm</button>'+(r.status=="waiting"?"":'<button onclick="up('+i+",{status:\'waiting\'})\">Waitlist</button>"))+(ok?'<button class="p" onclick="pay('+i+')">+ Payment</button><button onclick="renew('+i+')">Renew</button><button onclick="remind('+i+')">Reminder</button>'+(r.member_id?'<button onclick="sharePass('+i+')">Pass</button><button onclick="checkIn('+i+')">Check in</button>':""):"")+(r.aadhaar_path?'<button onclick="aad('+i+')">Aadhaar</button>':'<button onclick="uploadAadhaar('+i+')">Add Aadhaar</button>')+'<button onclick="vd('+i+')">Details</button><button onclick="wa('+i+')">WhatsApp</button><button onclick="openForm('+i+')">Edit</button><button class="x" onclick="del('+i+')">Delete</button></div></td></tr>';
  }).join("");
}

function tableHtml(L,emptyMsg){
  if(!L.length)return '<div class="card"><div class="em"><b>Nothing here yet</b>'+(emptyMsg||"No records match this view.")+'</div></div>';
  var sorted=sortRows(L);
  var pages=Math.max(1,Math.ceil(sorted.length/PER));
  if(PAGE>pages)PAGE=pages;
  var slice=sorted.slice((PAGE-1)*PER,PAGE*PER);
  var pager=pages>1?'<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border-top:1px solid var(--line);font-size:12.5px;color:var(--mut)">'
    +'<span>Page '+PAGE+' of '+pages+' · '+sorted.length+' records</span>'
    +'<span style="display:flex;gap:6px">'
    +'<button onclick="pg(-1)"'+(PAGE<=1?" disabled":"")+'>Previous</button>'
    +'<button onclick="pg(1)"'+(PAGE>=pages?" disabled":"")+'>Next</button></span></div>':"";
  return '<div class="card"><table><thead><tr>'+th("name","Student")+th("period","Plan &amp; period")+"<th>Fees</th><th>Status</th><th></th></tr></thead><tbody>"
    +studentRows(slice)+"</tbody></table>"+pager+"</div>";
}
function pg(n){PAGE=Math.max(1,PAGE+n);draw()}

/* ---- reservations: new requests + waitlist + starting soon ---- */
VIEWS.reservations=function(){
  var pending=rows.filter(function(r){return r.status=="pending"});
  var waiting=rows.filter(function(r){return r.status=="waiting"});
  var soon=rows.filter(function(r){return r.status=="approved"&&r.start_date&&r.start_date>=td()});
  var card=function(title,list,note){
    var body=list.slice(0,8).map(function(r){
      return '<tr><td class="mb"><b>'+esc(r.name||"")+'</b><span class="sub">'+esc(r.mobile||"")+(r.exam?" · "+esc(r.exam):"")+'</span></td>'
        +'<td data-l="Plan">'+esc(P[r.plan_key]||"-")+'<span class="sub">'+esc(r.months||1)+' mo</span></td>'
        +'<td data-l="Fee">'+money(r.total)+'</td>'
        +'<td data-l="When">'+esc(r.start_date||(r.created_at||"").slice(0,10)||"—")+"</td>"
        +'<td class="at"><div class="ac">'
        +(r.status=="pending"?'<button class="p" onclick="conf(\''+sid(r.id)+'\')">Confirm</button>':'<button class="p" onclick="conf(\''+sid(r.id)+'\')">Seat ready</button>')
        +'<button onclick="wa(\''+sid(r.id)+'\')">WhatsApp</button><button onclick="openForm(\''+sid(r.id)+'\')">Edit</button></div></td></tr>';
    }).join("")||'<tr><td colspan="5" class="em">Nothing waiting.</td></tr>';
    return '<div class="card" style="margin-bottom:16px"><h2>'+title+' <span class="bd ">'+list.length+'</span></h2><p>'+note+'</p>'
      +'<table><thead><tr><th>Student</th><th>Plan</th><th>Fee</th><th>When</th><th></th></tr></thead><tbody>'+body+'</tbody></table></div>';
  };
  return card("New requests",pending,"Students who signed up through the website booking form. Confirming creates their member ID and pass.")
    +card("Waitlist",waiting,"Students waiting for a seat to free up. Confirm once a seat is available.")
    +card("Starting soon",soon,"Approved memberships that begin today or later.");
};

/* ---- attendance ---- */
VIEWS.att=function(){
  if(ATT===null)return '<div class="card"><div class="em">Loading attendance…</div></div>';
  var t=td();
  var todays=ATT.filter(function(a){return a.checked_in_at===t});
  var week=lastMonths(1);
  var last7={};
  ATT.forEach(function(a){last7[a.checked_in_at]=(last7[a.checked_in_at]||0)+1});
  var days=[];for(var i=6;i>=0;i--){var d=new Date();d.setDate(d.getDate()-i);days.push(d.toISOString().slice(0,10))}
  var max=Math.max(1,Math.max.apply(null,days.map(function(x){return last7[x]||0})));
  var chart='<div style="display:flex;gap:8px;align-items:flex-end;height:90px;padding:10px 18px 0">'
    +days.map(function(x){var v=last7[x]||0;return '<div style="flex:1;text-align:center"><div title="'+v+' check-ins" style="height:'+Math.max(3,v/max*74)+'px;background:var(--accent-soft);border:1px solid var(--accent);border-radius:5px"></div><small style="font-size:10px;color:var(--dim)">'+x.slice(8)+'</small></div>'}).join("")
    +'</div>';
  var body=todays.map(function(a){
    var r=rows.filter(function(x){return x.member_id==a.member_id})[0];
    var inT=a.created_at?new Date(a.created_at).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"}):"—";
    var outT=a.checked_out_at?esc(a.checked_out_at):"—";
    return '<tr><td class="mb"><b>'+esc(r?r.name:a.member_id)+'</b><span class="sub">'+esc(a.member_id)+'</span></td>'
      +'<td data-l="In">'+inT+'</td><td data-l="Out">'+outT+'</td>'
      +'<td data-l="State">'+(a.checked_out_at?'<span class="bd ">Left</span>':'<span class="bd ok">Inside</span>')+'</td>'
      +'<td class="at"><div class="ac">'+(r?'<button onclick="checkIn(\''+sid(r.id)+'\')">Check in</button><button onclick="wa(\''+sid(r.id)+'\')">WhatsApp</button>':"")+'</div></td></tr>';
  }).join("")||'<tr><td colspan="4" class="em"><b>No check-ins yet today</b>Use a student pass or the check-in button on a student row.</td></tr>';
  return '<div class="g4">'+kpi("Check-ins today",todays.length,"i","")+kpi("Inside now",todays.filter(function(a){return !a.checked_out_at}).length,"g","")+kpi("This week",ATT.filter(function(a){return days.indexOf(a.checked_in_at)>-1}).length,"","last 7 days")+'</div>'
    +'<div class="card" style="margin-bottom:16px"><h2>Last 7 days</h2><p>Daily check-ins recorded at the desk.</p>'+chart+'<div style="height:14px"></div></div>'
    +'<div class="card"><h2>Today\'s attendance</h2><p>'+esc(new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"}))+'</p>'
    +'<table><thead><tr><th>Student</th><th>In</th><th>Out</th><th>State</th><th></th></tr></thead><tbody>'+body+'</tbody></table></div>';
};

/* ---- fees ---- */
VIEWS.fees=function(){
  var act=rows.filter(function(r){return r.status=="approved"});
  var owed=act.filter(function(r){return due(r)>0}).sort(function(a,b){return due(b)-due(a)});
  var total=owed.reduce(function(s,r){return s+due(r)},0);
  var overdue=owed.filter(function(r){return dl(r)<0});
  var body=owed.map(function(r){
    var d=due(r),ex=dl(r);
    return '<tr><td class="mb"><b>'+esc(r.name)+'</b><span class="sub">'+esc(r.member_id||"")+" · "+esc(r.mobile)+'</span></td>'
      +'<td data-l="Due"><b class="due">'+money(d)+'</b></td>'
      +'<td data-l="Plan">'+esc(P[r.plan_key]||"-")+'<span class="sub">'+esc(r.months)+' mo</span></td>'
      +'<td data-l="Status">'+(ex<0?'<span class="bd no">Expired</span>':ex<=7?'<span class="bd wn">Ends in '+ex+'d</span>':'<span class="bd ok">Active</span>')+'</td>'
      +'<td class="at"><div class="ac"><button class="p" onclick="pay(\''+sid(r.id)+'\')">Record payment</button><button onclick="remind(\''+sid(r.id)+'\')">Remind</button><button onclick="renew(\''+sid(r.id)+'\')">Renew</button></div></td></tr>';
  }).join("")||'<tr><td colspan="5" class="em"><b>All fees collected</b>Nobody owes anything right now.</td></tr>';
  var mon=td().slice(0,7);
  return '<div class="g4">'+kpi("Collected this month",money(incomeIn(mon)),"g","")+kpi("Outstanding",money(total),"r",overdue.length+" expired")+kpi("Students with dues",owed.length,"","of "+act.length+" active")+'</div>'
    +'<div class="card"><h2>Fees to collect</h2><p>Highest amount first. Recording a payment issues a receipt you can send on WhatsApp.</p>'
    +'<table><thead><tr><th>Student</th><th>Due</th><th>Plan</th><th>Status</th><th></th></tr></thead><tbody>'+body+'</tbody></table></div>';
};

/* ---- receipts ---- */
VIEWS.receipts=function(){
  var list=allPays().slice(0,120);
  var body=list.map(function(x){
    var r=x.r,p=x.p;
    return '<tr><td class="mb"><b>'+esc(r.name||"")+'</b><span class="sub">'+esc(r.member_id||"")+'</span></td>'
      +'<td data-l="Amount"><b>'+money(p.amount)+'</b></td>'
      +'<td data-l="Paid on">'+esc(p.paid_on||"—")+'</td>'
      +'<td data-l="Plan">'+esc(P[r.plan_key]||"-")+'</td>'
      +'<td class="at"><div class="ac"><button onclick="receiptById(\''+sid(r.id)+'\',\''+sid(p.id)+'\')">Open receipt</button><button onclick="receiptWa(\''+sid(r.id)+'\',\''+sid(p.id)+'\')">WhatsApp</button></div></td></tr>';
  }).join("")||'<tr><td colspan="5" class="em"><b>No receipts yet</b>Record a payment to issue the first one.</td></tr>';
  var mon=td().slice(0,7);
  return '<div class="g4">'+kpi("Receipts issued",allPays().length,"","all time")+kpi("This month",money(incomeIn(mon)),"g","")+'</div>'
    +'<div class="card"><h2>Fee receipts</h2><p>Each payment has a numbered receipt you can download as an image or send on WhatsApp.</p>'
    +'<table><thead><tr><th>Student</th><th>Amount</th><th>Paid on</th><th>Plan</th><th></th></tr></thead><tbody>'+body+'</tbody></table></div>';
};
function receiptById(id,pid){var i=rows.findIndex(function(r){return sid(r.id)==id});if(i>-1)receipt(i,pid)}
function receiptWa(id,pid){
  var r=rows.filter(function(x){return sid(x.id)==id})[0];if(!r)return;
  var p=(r.payments||[]).filter(function(x){return sid(x.id)==pid})[0];if(!p)return;
  var t="Receipt for "+r.name+" (Member ID "+r.member_id+"): \u20b9"+p.amount+" received on "+p.paid_on+" \u2014 Sarthak Library. Thank you!";
  window.open("https://wa.me/91"+dg(r.mobile)+"?text="+encodeURIComponent(t),"_blank");
}

/* ---- reports ---- */
VIEWS.reports=function(){
  var act=rows.filter(function(r){return r.status=="approved"});
  var ms=lastMonths(6);
  var planMix={};act.forEach(function(r){var k=P[r.plan_key]||r.plan_key||"Not set";planMix[k]=(planMix[k]||0)+1});
  var examMix={};act.forEach(function(r){var k=r.exam||"Not set";examMix[k]=(examMix[k]||0)+1});
  var examTop=Object.keys(examMix).sort(function(a,b){return examMix[b]-examMix[a]}).slice(0,6);
  var totalExp=ms.reduce(function(s,m){return s+expenseIn(m)},0);
  var totalInc=ms.reduce(function(s,m){return s+incomeIn(m)},0);
  var collected=act.reduce(function(s,r){return s+paid(r)},0);
  var billed=act.reduce(function(s,r){return s+(Number(r.total)||0)+(Number(r.extra)||0)},0);
  var rate=billed?Math.round(collected/billed*100):0;
  var mix=function(obj,cols){
    var keys=Object.keys(obj).sort(function(a,b){return obj[b]-obj[a]});
    var total=keys.reduce(function(s,k){return s+obj[k]},0)||1;
    return keys.map(function(k,i){return '<div style="display:flex;align-items:center;gap:10px;padding:7px 18px;font-size:13px">'
      +'<span style="flex:1;color:var(--mut)">'+esc(k)+'</span><b>'+obj[k]+'</b>'
      +'<span style="width:90px;height:6px;border-radius:99px;background:var(--wash);overflow:hidden"><i style="display:block;height:100%;width:'+(obj[k]/total*100)+'%;background:'+(cols[i%cols.length])+'"></i></span></div>'}).join("");
  };
  return '<div class="g4">'+kpi("Collected (all time)",money(collected),"g","")+kpi("Billed (all time)",money(billed),"","")+kpi("Collection rate",rate+"%",rate>=80?"g":"r","paid ÷ billed")+'</div>'
    +'<div class="card" style="margin-bottom:16px"><h2>Income vs expenses · 6 months</h2><p>Income '+money(totalInc)+' · Expenses '+money(totalExp)+' · Net '+money(totalInc-totalExp)+'</p>'+barChart()+'</div>'
    +'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px">'
    +'<div class="card"><h2>Plan mix</h2><p>Active members by shift.</p>'+mix(planMix,["var(--accent)","var(--ok)","var(--info)"])+'<div style="height:12px"></div></div>'
    +'<div class="card"><h2>What students prepare for</h2><p>Top exam choices among active members.</p>'+mix(examMix,["var(--accent)","var(--info)","var(--warn)","var(--ok)","#a78bfa","#f472b6"])+'<div style="height:12px"></div></div>'
    +'</div>'
    +'<div class="card" style="margin-top:16px"><h2>Operations</h2><p>Snapshot of the library right now.</p>'
    +'<div style="padding:4px 18px 18px;font-size:13.5px;line-height:2.1">'
    +'<div>Seats occupied: <b>'+seatedN()+'</b> of '+SEATS+'</div>'
    +'<div>Pending requests: <b>'+rows.filter(function(x){return x.status=="pending"}).length+'</b></div>'
    +'<div>Waiting list: <b>'+rows.filter(function(x){return x.status=="waiting"}).length+'</b></div>'
    +'<div>Expired memberships: <b>'+act.filter(function(x){return dl(x)<0}).length+'</b></div>'
    +'<div>Expiring in 7 days: <b>'+act.filter(function(x){return dl(x)>=0&&dl(x)<=7}).length+'</b></div>'
    +'<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button onclick="exportBackup()">Download backup</button><button onclick="go(\'receipts\')">Receipts</button><button onclick="go(\'exps\')">Expenses</button></div></div></div>';
};

/* ---- blog / content ---- */
var ARTICLES=[
  ["upsc-preparation-tips","UPSC & State PCS","UPSC preparation tips: where to actually start"],
  ["ssc-cgl-chsl-tips","SSC","SSC CGL & CHSL: speed with accuracy"],
  ["banking-ibps-sbi-tips","Banking","Bank exams: puzzles and DI"],
  ["railways-rrb-tips","Railways","Railways: go deep, not wide"],
  ["ctet-uptet-tips","Teaching","CTET & UPTET: real pedagogy"],
  ["defence-police-exam-tips","Defence & Police","Defence & police: both plans at once"],
  ["study-habits-for-exam-prep","Study habits","Study habits that raise your score"]
];
VIEWS.blog=function(){
  var body=ARTICLES.map(function(a){
    return '<tr><td class="mb"><b>'+esc(a[2])+'</b><span class="sub">/'+a[0]+'.html</span></td>'
      +'<td data-l="Category">'+esc(a[1])+'</td>'
      +'<td class="at"><div class="ac"><a href="/'+a[0]+'.html" target="_blank" rel="noopener" style="border:1px solid var(--line2);background:var(--raise);color:var(--ink);border-radius:8px;padding:5px 10px;font:500 12px var(--ui);text-decoration:none">Open guide</a></div></td></tr>';
  }).join("");
  return '<div class="hero-admin"><h2>Exam tips library</h2><p>Seven guides that bring search traffic to the site. Each is a static page, so it is fast and needs no server. Edit the text in <b>tools/data/part-a.mjs</b> and rebuild, or ask for a new topic.</p>'
    +'<div class="ha-row"><span class="ha-pill">7 articles</span><span class="ha-pill">7 categories</span><a class="ha-pill" href="/exam-tips.html" target="_blank" rel="noopener">Open the blog index</a></div></div>'
    +'<div class="card"><h2>Published articles</h2><p>Linked from the site menu and the sitemap.</p>'
    +'<table><thead><tr><th>Article</th><th>Category</th><th></th></tr></thead><tbody>'+body+'</tbody></table></div>';
};

/* ---- settings ---- */
VIEWS.settings=function(){
  var s=adminCfg();
  return '<div class="card" style="margin-bottom:16px"><h2>Library settings</h2><p>These apply to this admin device. Change them here instead of editing code.</p>'
    +'<div style="padding:0 18px 18px;max-width:520px">'
    +'<label>Opening-offer seats<input id="cf_offer" type="number" min="0" max="50" value="'+s.offer+'"></label>'
    +'<label>Remind students this many days before expiry<input id="cf_remind" type="number" min="0" max="30" value="'+s.remind+'"></label>'
    +'<label>Joining fee / deposit (₹)<input id="cf_join" type="number" min="0" value="'+s.joinFee+'"></label>'
    +'<label>WhatsApp channel link (optional)<input id="cf_channel" value="'+esc(s.channel||"")+'" placeholder="https://whatsapp.com/channel/…"></label>'
    +'<div class="b" style="justify-content:flex-start;margin-top:6px"><button class="p" onclick="saveCfg()">Save settings</button><button onclick="resetCfg()">Reset to defaults</button></div>'
    +'<p class="sub" id="cf_msg" style="margin-top:10px"></p></div></div>'
    +'<div class="card"><h2>Data & security</h2><p>Student records live in your Supabase database behind sign-in. Nothing is stored on the public website.</p>'
    +'<div style="padding:4px 18px 18px;font-size:13px;line-height:2">'
    +'<div>Signed in as: <b>'+esc(adminEmail()||"admin")+'</b></div>'
    +'<div>Records loaded: <b>'+rows.length+'</b> · payments: <b>'+allPays().length+'</b></div>'
    +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">'
    +'<button onclick="exportBackup()">Download full backup</button><button onclick="csv()">Export students CSV</button><button onclick="holiday()">Declare a holiday</button><button class="x" onclick="out()">Sign out</button></div></div></div>';
};
function adminCfg(){
  var d={offer:OFFER_SEATS,remind:REMIND_DAYS,joinFee:JOIN_FEE,channel:CHANNEL_URL};
  try{var raw=localStorage.slCfg;if(raw){var o=JSON.parse(raw);for(var k in o)if(o[k]!=null)d[k]=o[k]}}catch(e){}
  return d;
}
function adminEmail(){try{return JSON.parse(sessionStorage.su||"null")&&JSON.parse(sessionStorage.su).email||""}catch(e){return ""}}
function saveCfg(){
  var o={offer:+$("cf_offer").value||0,remind:+$("cf_remind").value||0,joinFee:+$("cf_join").value||0,channel:$("cf_channel").value.trim()};
  try{localStorage.slCfg=JSON.stringify(o)}catch(e){}
  OFFER_SEATS=o.offer;REMIND_DAYS=o.remind;JOIN_FEE=o.joinFee;CHANNEL_URL=o.channel;
  $("cf_msg").textContent="Saved. These settings apply on this device.";
  draw();
}
function resetCfg(){
  if(!confirm("Reset library settings on this device to the defaults?"))return;
  try{localStorage.removeItem("slCfg")}catch(e){}
  draw();
}

/* ---- router ---- */
function draw(){
  if(!OPS._l){OPS._l=1;opsLoad()}
  backupNote();
  /* background fetches so dashboard numbers fill in */
  if(ATT===null)attHtml();
  if(EXPS===null)expsHtml();

  navRender();
  var meta=NAV.filter(function(t){return t[0]==f})[0];
  if(meta)$("pt").textContent=meta[1];
  if($("bc"))$("bc").textContent="Admin"+(meta?" / "+meta[1]:"");
  $("st").innerHTML="";

  var html;
  if(VIEWS[f])html=VIEWS[f]();
  else if(f=="approved")html=tableHtml(rows.filter(function(r){return r.status=="approved"}),"No approved students yet. Confirm a request to create one.");
  else if(f=="waiting")html=tableHtml(rows.filter(function(r){return r.status=="waiting"}),"The waiting list is empty.");
  else if(f=="all")html=tableHtml(rows,"No records at all yet.");
  else if(f=="notif")html=remindersHtml();
  else if(f=="seats")html=seatChart();
  else if(f=="exps")html=expsHtml();
  else if(f=="refs")html=refsHtml();
  else if(f=="crm"){html=crmHtml();$("o").innerHTML=html;crmLoad();return}
  else if(f=="quiet")html=quietHtml();
  else if(f=="complaints"||f=="comp")html=compHtml();
  else html='<div class="card"><div class="em"><b>Section not found</b>That view is not available.</div></div>';

  $("o").innerHTML=html;
  if($("q"))$("q").value=$("q").value||"";
}

/* ---- theme: dark by default, light is a per-device choice ---- */
function toggleTheme(){
  var on=document.documentElement.getAttribute("data-lt")==="1";
  if(on)document.documentElement.removeAttribute("data-lt");
  else document.documentElement.setAttribute("data-lt","1");
  try{localStorage.slLight=on?"0":"1"}catch(e){}
  var b=$("lt");if(b)b.setAttribute("aria-label",on?"Switch to light theme":"Switch to dark theme");
}
try{if(localStorage.slLight==="1")document.documentElement.setAttribute("data-lt","1")}catch(e){}

/* ---- toast: one line, auto-dismiss, never blocks ---- */
var _toastT;
function toast(msg,tone){
  var el=$("toast");
  if(!el){el=document.createElement("div");el.id="toast";el.setAttribute("role","status");el.setAttribute("aria-live","polite");document.body.appendChild(el)}
  el.className="show "+(tone||"");
  el.textContent=msg;
  clearTimeout(_toastT);
  _toastT=setTimeout(function(){el.className=""},3600);
}
