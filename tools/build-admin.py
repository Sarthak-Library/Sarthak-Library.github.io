"""Rebuild admin.html from the pristine panel + the new design layer.

The panel keeps every data function that already works (api, login, load, paid,
due, endD, dl, conf, up, pay, renew, remind, sms, inv, wa, del, allot,
seatChart, attHtml, expsHtml, refsHtml, crm*, receipt, drawPass, drawReceipt,
scan*, OPS*, exportBackup, holiday). Only presentation and navigation change.

Idempotent: if admin.html has already been built it is restored from
admin.source.html first, so running this twice cannot double-apply.
"""
import os, re

SRC = 'admin.source.html'

if not os.path.exists(SRC):
    # first run: the current admin.html is the pristine one
    open(SRC, 'w', encoding='utf-8').write(open('admin.html', encoding='utf-8').read())

src = open(SRC, encoding='utf-8').read()
css = open('tools/admin.css', encoding='utf-8').read()
shell = open('tools/admin.shell.html', encoding='utf-8').read()
views = open('tools/admin.views.js', encoding='utf-8').read()

assert 'var NAV=[' not in src, 'source is already built — restore admin.source.html'

# 1. stylesheet ------------------------------------------------------------
a = src.index('<style>')
b = src.index('</style>') + len('</style>')
src = src[:a] + '<style>\n' + css + '\n</style>' + src[b:]

# 2. markup ----------------------------------------------------------------
m0 = src.index('<div id="L" class="login">')
m1 = src.index('<script src="/qrcode.js">')
src = src[:m0] + shell + '\n' + src[m1:]

# 3. router + views (replaces the old flat draw()) -------------------------
d0 = src.index('function draw(){')
d1 = src.index('/* ===== Seat chart:')
src = src[:d0] + views + '\n\n' + src[d1:]

# 4. landing section is the dashboard -------------------------------------
src = src.replace('rows=[],f="pending"', 'rows=[],f="dash"', 1)

# 5. sidebar alert button: icon + label, not an emoji ---------------------
i = src.index('function paintNt()')
j = src.index('\n', i)
src = src[:i] + (
    'function paintNt(){var b=$("nt");if(!b)return;'
    'var on=notifOn()&&"Notification"in window&&Notification.permission==="granted";'
    'b.innerHTML=\'<svg class="ni" viewBox="0 0 24 24" aria-hidden="true">'
    '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/>'
    '<path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>'
    '<span>\'+(on?"Alerts on":"Enable alerts")+\'</span>\'}'
) + src[j:]

# 6. the legacy tail wrapped draw() again — that now recurses -------------
src = src.replace(
    "var _drawBase=draw;draw=function(){_drawBase();if(f==='logs')loadLogs()};", "")

# 6b. one compact alert strip instead of four stacked banners -----------
old_ob = ("ob='<div class=\"c\" style=\"background:var(--infobg);color:var(--info);"
          "border-color:var(--info)\">Opening offer: <b>'+filled+'</b> of '+OFFER_SEATS+'"
          " seats filled · <b>'+Math.max(0,OFFER_SEATS-filled)+'</b> left</div>';")
assert old_ob in src, 'offer banner anchor'
src = src.replace(old_ob, "ob='';", 1)

old_bk = re.search(r'\$\("bk"\)\.innerHTML=rb\+ob\+ub\+\(d>=7\?.*?\n', src, re.S)
assert old_bk, 'banner strip anchor'
new_bk = ('var parts=[];if(rb)parts.push(rb);if(ub)parts.push(ub);'
          'if(d>=7)parts.push(\'<div class="c">\'+(lb?"Last backup was "+d+" days ago.":'
          '"No backup taken yet.")+\' <button onclick="csv()">Back up now</button></div>\');'
          '$("bk").innerHTML=parts.join("")}\n')
src = src[:old_bk.start()] + new_bk + src[old_bk.end():]

# 7. remember who is signed in (Settings shows it) ------------------------
src = src.replace(
    'if(d.access_token){tok=sessionStorage.t=d.access_token;load()}',
    'if(d.access_token){tok=sessionStorage.t=d.access_token;'
    'try{sessionStorage.su=JSON.stringify({email:$("e").value})}catch(e){}load()}',
    1)

# 8. repaint the alert label after every render ---------------------------
src = src.replace('</script></body></html>', '''
var __shellDraw=draw;
draw=function(){__shellDraw();paintNt()};
paintNt();
</script></body></html>''')

open('admin.html', 'w', encoding='utf-8').write(src)
print('admin.html', len(src))
