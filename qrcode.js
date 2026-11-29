/* Minimal QR code generator — fixed at Version 4 (33x33), ECC level L, byte mode.
   Enough capacity for ~80 bytes of text (our pass/receipt links are well under that).
   Returns a square boolean matrix (true = dark module) that the caller draws itself. */
(function(global){
"use strict";
var EXP=new Array(512),LOG=new Array(256);
(function(){var x=1;for(var i=0;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&0x100)x^=0x11D}for(i=255;i<512;i++)EXP[i]=EXP[i-255]})();
function gmul(a,b){return(a===0||b===0)?0:EXP[LOG[a]+LOG[b]]}
function polyMul(p,q){var r=new Array(p.length+q.length-1).fill(0);for(var i=0;i<p.length;i++){if(p[i]===0)continue;for(var j=0;j<q.length;j++)r[i+j]^=gmul(p[i],q[j])}return r}
function rsGen(nsym){var g=[1];for(var i=0;i<nsym;i++)g=polyMul(g,[1,EXP[i]]);return g}
function rsEncode(data,nsym){var gen=rsGen(nsym),res=data.concat(new Array(nsym).fill(0));for(var i=0;i<data.length;i++){var c=res[i];if(c)for(var j=0;j<gen.length;j++)res[i+j]^=gmul(gen[j],c)}return res.slice(data.length)}
function gf2mod(dividend,gen){var d=dividend.slice(),glen=gen.length;while(d.length>=glen&&d.some(function(v){return v}))  {if(d[0]===0){d=d.slice(1);continue}for(var i=0;i<glen;i++)d[i]^=gen[i];d=d.slice(1)}while(d.length<glen-1)d=[0].concat(d);return d.slice(d.length-(glen-1))}
var FGEN=[1,0,1,0,0,1,1,0,1,1,1],FMASK=[1,0,1,0,1,0,0,0,0,0,1,0,0,1,0];
function formatBits(ecc2,mask3){var data=ecc2.concat(mask3),rem=gf2mod(data.concat(new Array(10).fill(0)),FGEN),fmt=data.concat(rem);return fmt.map(function(a,i){return a^FMASK[i]})}

var VERSION=4,SIZE=17+4*VERSION,DATA_CW=80,EC_CW=20;

function encodeBytes(text){
var bytes=[];for(var i=0;i<text.length;i++){var c=text.charCodeAt(i);if(c<128)bytes.push(c);else{ /* utf-8 fallback, rarely needed for our ascii urls */ var u=encodeURIComponent(text[i]).replace(/%/g,"");for(var k=0;k<u.length;k+=2)bytes.push(parseInt(u.substr(k,2),16))}}
if(bytes.length>DATA_CW-3)bytes=bytes.slice(0,DATA_CW-3); // safety clamp, keeps header+terminator in bounds
var bits=[];function put(v,n){for(var i=n-1;i>=0;i--)bits.push((v>>i)&1)}
put(4,4);put(bytes.length,8);bytes.forEach(function(b){put(b,8)});
var room=DATA_CW*8-bits.length;put(0,Math.max(0,Math.min(4,room)));
while(bits.length%8)bits.push(0);
var pads=[0xEC,0x11],pi=0;while(bits.length<DATA_CW*8){put(pads[pi%2],8);pi++}
var cw=[];for(var i2=0;i2<bits.length;i2+=8)cw.push(parseInt(bits.slice(i2,i2+8).join(""),2));
return cw}

function buildMatrix(text){
var dataCw=encodeBytes(text),ecCw=rsEncode(dataCw,EC_CW),fullCw=dataCw.concat(ecCw);
var bitstr=fullCw.map(function(b){return(b).toString(2).padStart(8,"0")}).join("")+"0000000";
var M=[],RES=[];for(var r=0;r<SIZE;r++){M.push(new Array(SIZE).fill(null));RES.push(new Array(SIZE).fill(false))}
function setM(r,c,v,res){M[r][c]=v;if(res!==false)RES[r][c]=true}
function finder(tr,tc){for(var r=-1;r<8;r++)for(var c=-1;c<8;c++){var rr=tr+r,cc=tc+c;if(rr<0||rr>=SIZE||cc<0||cc>=SIZE)continue;
if(r>=0&&r<=6&&c>=0&&c<=6&&(r===0||r===6||c===0||c===6||(r>=2&&r<=4&&c>=2&&c<=4)))setM(rr,cc,1);else setM(rr,cc,0)}}
finder(0,0);finder(0,SIZE-7);finder(SIZE-7,0);
for(var i=0;i<SIZE;i++){if(!RES[6][i])setM(6,i,i%2===0?1:0);if(!RES[i][6])setM(i,6,i%2===0?1:0)}
var ac=26;for(var rr2=-2;rr2<=2;rr2++)for(var cc2=-2;cc2<=2;cc2++){var v=(Math.max(Math.abs(rr2),Math.abs(cc2))!==1)?1:0;setM(ac+rr2,ac+cc2,v)}
setM(4*VERSION+9,8,1);
for(i=0;i<9;i++){if(i!==6)RES[8][i]=true}
for(i=0;i<9;i++){if(i!==6)RES[i][8]=true}
for(i=0;i<8;i++)RES[SIZE-1-i][8]=true;
for(i=0;i<7;i++)RES[8][SIZE-7+i]=true;
var bitI=0,col=SIZE-1,dirUp=true;
while(col>0){if(col===6)col--;for(var k=0;k<SIZE;k++){var row=dirUp?SIZE-1-k:k;[col,col-1].forEach(function(cc3){if(!RES[row][cc3]){M[row][cc3]=bitI<bitstr.length?+bitstr[bitI]:0;bitI++}})}dirUp=!dirUp;col-=2}
for(r=0;r<SIZE;r++)for(var c=0;c<SIZE;c++){if(!RES[r][c]&&(r+c)%2===0)M[r][c]^=1}
var fmt=formatBits([0,1],[0,0,0]);
for(i=0;i<6;i++)M[8][i]=fmt[i];M[8][7]=fmt[6];M[8][8]=fmt[7];M[7][8]=fmt[8];
for(i=9;i<15;i++)M[14-i][8]=fmt[i];
for(i=0;i<8;i++)M[SIZE-1-i][8]=fmt[i];
for(i=8;i<15;i++)M[8][SIZE-15+i]=fmt[i];
return M.map(function(row){return row.map(function(v){return!!v})})}

global.qrMatrix=buildMatrix;
})(window);
