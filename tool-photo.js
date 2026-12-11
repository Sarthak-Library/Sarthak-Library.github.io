(function(){
var d=document,$=function(i){return d.getElementById(i)};
var pf=$("pf"),pp=$("pp"),pw=$("pw"),ph=$("ph"),pn=$("pmin"),px=$("pmax"),out=$("res"),f=$("f");
if(!pf||!out)return;
var PRE={photo:[350,450,20,50],sig:[300,120,10,20],upsc:[0,0,20,300],custom:null};
var img=null,name="photo",urls=[],busy=0;
function el(t,c,x){var e=d.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function stat(l,v,big){var s=el("div","ft-stat"+(big?" big":""));s.appendChild(el("small",null,l));s.appendChild(el("b",null,v));return s}
function kb(n){return (n/1024).toFixed(1)+" KB"}
function msg(t,err){out.textContent="";out.appendChild(el("p","ft-msg"+(err?" err":""),t))}
function enc(cv,q){return new Promise(function(r){cv.toBlob(r,"image/jpeg",q)})}
function fill(){var p=PRE[pp.value];if(!p)return;pw.value=p[0]||"";ph.value=p[1]||"";pn.value=p[2];px.value=p[3]}
async function fit(cv,minB,maxB){
var top=await enc(cv,1);if(top.size<=maxB)return{blob:top,q:1};
var lo=.05,low=await enc(cv,lo);if(low.size>maxB)return{blob:low,q:lo,over:true};
var best={blob:low,q:lo},hi=1;
for(var i=0;i<9;i++){var m=(lo+hi)/2,b=await enc(cv,m);if(b.size<=maxB){best={blob:b,q:m};lo=m}else hi=m}
return best}
function draw(W,H){
var cv=d.createElement("canvas");cv.width=W;cv.height=H;var c=cv.getContext("2d");
c.fillStyle="#fff";c.fillRect(0,0,W,H);c.imageSmoothingQuality="high";
var s=Math.max(W/img.naturalWidth,H/img.naturalHeight),w=img.naturalWidth*s,h=img.naturalHeight*s;
c.drawImage(img,(W-w)/2,(H-h)/2,w,h);return cv}
async function run(){
if(!img){msg("Choose a photo or signature image to begin.");return}
var W=parseInt(pw.value,10)||0,H=parseInt(ph.value,10)||0,mn=parseFloat(pn.value),mx=parseFloat(px.value);
if(!(mx>0)||!(mn>=0)||mn>mx){msg("Enter a valid minimum and maximum size in KB.",true);return}
if((W&&!H)||(!W&&H)){msg("Enter both width and height, or leave both empty to keep the original size.",true);return}
var id=++busy;msg("Resizing\u2026");
var minB=mn*1024,maxB=mx*1000,auto=!W,sc=1,cw=W||img.naturalWidth,chh=H||img.naturalHeight,res;
if(auto&&Math.max(cw,chh)>3000){sc=3000/Math.max(cw,chh)}
for(;;){
var cv=draw(Math.max(1,Math.round(cw*sc)),Math.max(1,Math.round(chh*sc)));
res=await fit(cv,minB,maxB);res.w=cv.width;res.h=cv.height;
if(id!==busy)return;
if(res.over&&auto&&sc>.15){sc*=.8;continue}
break}
urls.forEach(function(u){URL.revokeObjectURL(u)});urls=[];
var url=URL.createObjectURL(res.blob);urls.push(url);
var sz=res.blob.size,ok=sz<=maxB&&sz>=minB,low=sz<minB;
out.textContent="";
var h2=el("h2",null,"Your resized image");h2.id="photo-result";out.appendChild(h2);
var st=el("div","ft-stats");
st.appendChild(stat("Before",kb(img.size)));
st.appendChild(stat("After",kb(sz)));
st.appendChild(stat("Dimensions",res.w+" \u00d7 "+res.h+" px"));
st.appendChild(stat("JPEG quality",Math.round(res.q*100)+"%"));
out.appendChild(st);
var tag=el("span","ft-tag "+(ok?"ok":"no"),ok?"Within "+mn+"\u2013"+mx+" KB":(low?"Below "+mn+" KB":"Above "+mx+" KB"));
var p=el("p","ft-msg");p.appendChild(tag);out.appendChild(p);
if(low)out.appendChild(el("p","ft-msg","The picture is too simple to reach the minimum size at this pixel size. Try a larger width and height, or a photo with more detail."));
if(res.over)out.appendChild(el("p","ft-msg err","Even at the lowest quality this pixel size stays above the limit. Try smaller dimensions."));
var im=el("img");im.src=url;im.alt="Preview of the resized image";im.width=res.w;im.height=res.h;im.className="ft-prev";out.appendChild(im);
var a=el("a","btn",ok?"Download JPEG":"Download anyway");a.href=url;a.download=name+"-"+res.w+"x"+res.h+".jpg";out.appendChild(a);
out.appendChild(el("p","ft-msg","KB here means 1,024 bytes for the minimum and 1,000 bytes for the maximum, so the file passes either way a portal counts."))}
pf.addEventListener("change",function(){
var file=pf.files&&pf.files[0];if(!file)return;
if(!/^image\//.test(file.type)){msg("Please choose an image file (JPG, PNG or WebP).",true);return}
name=(file.name.replace(/\.[^.]+$/,"").replace(/[^A-Za-z0-9_-]+/g,"-")||"photo").slice(0,30);
var u=URL.createObjectURL(file),i=new Image();
i.onload=function(){img=i;img.size=file.size;URL.revokeObjectURL(u);run()};
i.onerror=function(){URL.revokeObjectURL(u);img=null;msg("That image could not be opened. Try a JPG or PNG.",true)};
i.src=u});
pp.addEventListener("change",function(){fill();run()});
[pw,ph,pn,px].forEach(function(e){e.addEventListener("input",function(){pp.value="custom"})});
[pw,ph,pn,px].forEach(function(e){e.addEventListener("change",run)});
if(f)f.addEventListener("submit",function(e){e.preventDefault();run()});
fill();run();
})();
