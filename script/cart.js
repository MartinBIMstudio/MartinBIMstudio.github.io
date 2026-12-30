
(function () {
 "use strict";
 if (window.MartinCart) return;
 var KEY = "martin-tutoring-cart-v1";
 var LINE = "https://line.me/ti/p/0ZIgjH_8kC";
 var CATALOG = {
   r30: {name:"看圖改圖 30 分鐘", price:1000, detail:"看一張圖"},
   r60: {name:"看圖改圖 60 分鐘", price:1800, detail:"看兩張圖或一張圖深入討論"},
   sprint: {name:"短期衝刺包", price:null, detail:"10 堂，每堂 3 小時，共 30 小時"},
   full: {name:"完整家教班", price:null, detail:"33 單元、102 小時，每堂 3 小時"}
 };
 var IDS = Object.keys(CATALOG);
 var cart = loadCart();
 var lastFocus = null, oldOverflow = "";
 var view = "cart";
 var pending = [];

 function loadCart() {
   var out = {};
   try {
     var data = JSON.parse(localStorage.getItem(KEY) || "{}");
     if (data && typeof data === "object") IDS.forEach(function(id) {
       var q = Number(data[id]);
       if (Number.isInteger(q) && q > 0) out[id] = CATALOG[id].price === null ? 1 : Math.min(q,99);
     });
   } catch(e) {}
   return out;
 }
 function save() {
   try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch(e) {}
   if (window.MartinCartUI) window.MartinCartUI.update();
 }
 function count() { return IDS.reduce(function(n,id){return n+(cart[id]||0);},0); }
 function active() { return IDS.filter(function(id){return !!cart[id];}); }
 function money(n) { return "NT$" + n.toLocaleString("en-US"); }
 function subtotal() { return active().reduce(function(n,id){return n+(CATALOG[id].price===null?0:CATALOG[id].price*cart[id]);},0); }
 function hasPackages() { return active().some(function(id){return CATALOG[id].price===null;}); }
 function el(tag, cls, text) {
   var e=document.createElement(tag);
   if(cls)e.className=cls;
   if(text!==undefined)e.textContent=text;
   return e;
 }
 function button(text,cls,fn) {
   var b=el("button",cls,text); b.type="button";
   if(fn)b.addEventListener("click",fn);
   return b;
 }

 var style=el("style");style.id="mc-style";style.textContent="#mc-root [hidden]{display:none!important}\n#mc-root{position:fixed;inset:0;z-index:10000;font-family:var(--serif,'Noto Serif TC',serif);color:#e8e2d6}\n#mc-root .mc-backdrop{position:absolute;inset:0;background:rgba(0,0,0,.68)}\n#mc-root .mc-panel{position:absolute;top:0;right:0;bottom:0;width:min(460px,100%);background:#141210;border-left:1px solid #c4a36a;display:flex;flex-direction:column;box-shadow:-12px 0 40px rgba(0,0,0,.4);overflow:hidden}\n#mc-root .mc-head{display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid rgba(196,163,106,.45)}\n#mc-root h2{font-size:22px;color:#e8e2d6;margin:0;letter-spacing:.08em;line-height:1.4}\n#mc-root .mc-body{padding:18px 20px 28px;overflow-y:auto;overscroll-behavior:contain;flex:1}\n#mc-root p{margin:0 0 12px;font-size:15px;line-height:1.7;color:#c4bbae;overflow-wrap:anywhere}\n#mc-root .mc-items{list-style:none;padding:0;margin:0 0 16px}\n#mc-root .mc-item{padding:14px 0;border-bottom:1px solid rgba(196,163,106,.25)}\n#mc-root .mc-item-top{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}\n#mc-root .mc-name{font-size:17px;font-weight:600;color:#e8e2d6}\n#mc-root .mc-detail{font-size:14px;color:#c4bbae;margin-top:4px}\n#mc-root .mc-row{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px;flex-wrap:wrap}\n#mc-root .mc-qty{display:inline-flex;align-items:center;border:1px solid rgba(196,163,106,.6)}\n#mc-root .mc-qty button{width:40px;min-height:38px;background:transparent;border:0;color:#e8e2d6;font-size:20px;cursor:pointer;padding:0}\n#mc-root .mc-qty output{min-width:34px;text-align:center}\n#mc-root .mc-qty button:disabled{opacity:.4;cursor:default}\n#mc-root .mc-remove{background:none;border:0;border-bottom:1px solid rgba(196,163,106,.5);color:#c4a36a;padding:4px 0;cursor:pointer}\n#mc-root .mc-price{color:#c4a36a;font-size:15px;margin-left:auto}\n#mc-root .mc-subtotal{display:flex;justify-content:space-between;gap:12px;border-top:1px solid rgba(196,163,106,.45);padding-top:14px;margin:16px 0 8px;font-size:18px;color:#e8e2d6}\n#mc-root .mc-subtotal strong{color:#c4a36a}\n#mc-root,.mc-root *,#mc-root *{box-sizing:border-box}\n.mc-root button,.mc-root input,.mc-root textarea,.mc-root select,#mc-root button,#mc-root input,#mc-root textarea,#mc-root select,.mc-add{font-family:var(--serif,'Noto Serif TC',serif)}\n#mc-root .mc-btn,.mc-add{display:flex;align-items:center;justify-content:center;width:100%;min-height:44px;padding:9px 12px;margin:10px 0 0;background:#c4a36a;color:#0c0b0a;border:1px solid #c4a36a;font-size:15px;line-height:1.4;letter-spacing:.04em;text-align:center;text-decoration:none;cursor:pointer}\n.mc-add:hover,#mc-root .mc-btn:hover{filter:brightness(1.12)}\n#mc-root .mc-btn.mc-secondary{background:transparent;color:#e8e2d6;border-color:rgba(196,163,106,.6)}\n#mc-root .mc-close{width:44px;height:44px;flex:none;background:transparent;border:1px solid rgba(196,163,106,.45);color:#e8e2d6;font-size:26px;line-height:1;cursor:pointer}\n#mc-root .mc-field{margin:0 0 14px}\n#mc-root .mc-field>label,#mc-root legend{display:block;font-size:15px;color:#e8e2d6;margin-bottom:5px}\n#mc-root input[type=text],#mc-root input[type=email],#mc-root textarea{display:block;width:100%;min-height:44px;padding:9px 11px;background:#0c0b0a;border:1px solid rgba(196,163,106,.55);color:#e8e2d6;font-size:16px;line-height:1.5;border-radius:0}\n#mc-root textarea{min-height:88px;resize:vertical}\n#mc-root fieldset{border:0;padding:0;margin:0 0 14px;min-width:0}\n#mc-root .mc-radios{display:flex;flex-wrap:wrap;gap:8px}\n#mc-root .mc-radios label{display:flex;align-items:center;gap:7px;min-height:42px;padding:6px 12px;border:1px solid rgba(196,163,106,.45);cursor:pointer}\n#mc-root input[type=radio]{accent-color:#c4a36a;width:17px;height:17px;margin:0}\n#mc-root :focus-visible,.mc-add:focus-visible{outline:2px solid #e8e2d6;outline-offset:2px}\n#mc-root .mc-error{color:#ffb4ac!important}\n#mc-root .mc-summary{white-space:pre-wrap;overflow-wrap:anywhere;background:#0c0b0a;border:1px solid rgba(196,163,106,.45);padding:14px;margin:0 0 14px;font:inherit;font-size:15px;line-height:1.7;color:#e8e2d6}\n#mc-root .mc-note{margin-top:16px;padding:12px;border-left:3px solid #c4a36a;background:rgba(196,163,106,.08)}\n#mc-root a.mc-link{color:#c4a36a;border-bottom:1px solid rgba(196,163,106,.5)}\n.page-main .plan{display:flex;flex-direction:column}\n.page-main .plan .mc-actions{margin-top:auto;padding:4px 0 6px}\n.page-main .plan .mc-add{color:#0c0b0a}\n@media(max-width:480px){#mc-root .mc-panel{width:100%;border-left:0}#mc-root .mc-head{padding:12px 16px}#mc-root .mc-body{padding:14px 16px 24px}}";
 document.head.appendChild(style);

 var root=el("div");root.id="mc-root";root.hidden=true;
 root.innerHTML =
 '<div class="mc-backdrop"></div>'+
 '<section class="mc-panel" role="dialog" aria-modal="true" aria-labelledby="mc-title" tabindex="-1">'+
 '<div class="mc-head"><h2 id="mc-title">購物車</h2><button type="button" class="mc-close" aria-label="關閉購物車">×</button></div>'+
 '<div class="mc-body">'+
 '<div id="mc-cart-view"><div id="mc-cart-content"></div></div>'+
 '<div id="mc-form-view" hidden>'+
 '<form id="mc-form" novalidate>'+
 '<p id="mc-form-intro">留下聯絡方式，產生預約訂單摘要。這裡不會收取任何費用。</p>'+
 '<div class="mc-field"><label for="mc-name">姓名（必填）</label><input id="mc-name" name="name" type="text" autocomplete="name" required maxlength="40"></div>'+
 '<div class="mc-field"><label for="mc-contact">電話或 LINE ID（必填）</label><input id="mc-contact" name="contact" type="text" required maxlength="60" aria-required="true"></div>'+
 '<div class="mc-field"><label for="mc-email">Email（選填）</label><input id="mc-email" name="email" type="email" autocomplete="email" maxlength="80"></div>'+
 '<fieldset><legend>大設計或小設計（必填）</legend><div class="mc-radios">'+
 '<label><input type="radio" name="design" value="大設計" required>大設計</label>'+
 '<label><input type="radio" name="design" value="小設計">小設計</label>'+
 '<label><input type="radio" name="design" value="兩者皆有">兩者皆有</label>'+
 '</div></fieldset>'+
 '<div class="mc-field"><label for="mc-notes">想上課的時段／備註（選填）</label><textarea id="mc-notes" name="notes" maxlength="500"></textarea></div>'+
 '<p id="mc-error" class="mc-error" role="alert" hidden></p>'+
 '<button type="submit" class="mc-btn">產生訂單摘要</button>'+
 '<button type="button" class="mc-btn mc-secondary" id="mc-back-cart">返回購物車</button>'+
 '</form></div>'+
 '<div id="mc-order-view" hidden>'+
 '<p>請透過 Email 或 LINE 傳送以下訂單摘要。</p>'+
 '<pre id="mc-summary" class="mc-summary"></pre>'+
 '<p id="mc-length" class="mc-error" hidden></p>'+
 '<a id="mc-send-email" class="mc-btn" href="mailto:martin7654123@gmail.com">用 Email 送出</a>'+
 '<a id="mc-send-line" class="mc-btn mc-secondary" href="https://line.me/ti/p/0ZIgjH_8kC" target="_blank" rel="noopener noreferrer">複製訂單，貼到 LINE</a>'+
 '<p id="mc-send-status" role="status" aria-live="polite" style="margin-top:12px"></p>'+
 '<div id="mc-manual" class="mc-field" hidden><label for="mc-manual-text">請手動複製以下訂單內容</label><textarea id="mc-manual-text" readonly></textarea></div>'+
 '<p class="mc-note">收到後會跟你確認時間與付款方式</p>'+
 '<button type="button" class="mc-btn mc-secondary" id="mc-edit">返回修改資料</button>'+
 '</div>'+
 '<p id="mc-live" role="status" aria-live="polite" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap"></p>'+
 '</div></section>';
 document.body.appendChild(root);
 function $(id){return document.getElementById(id);}
 var panel=root.querySelector(".mc-panel");
 var form=$("mc-form");

 function announce(t){$("mc-live").textContent=t;}

 function show(v, focus) {
   view=v;
   $("mc-cart-view").hidden=v!=="cart";
   $("mc-form-view").hidden=v!=="form";
   $("mc-order-view").hidden=v!=="order";
   $("mc-title").textContent=v==="cart"?"購物車":v==="form"?"填寫預約資料":"訂單摘要";
   if(v==="cart")renderCart();
   root.querySelector(".mc-body").scrollTop=0;
   if(focus && !root.hidden) {
     if(v==="form")$("mc-name").focus();
     else panel.focus();
   }
 }

 function renderCart() {
   var box=$("mc-cart-content");
   box.textContent="";
   if(!active().length) {
     box.appendChild(el("p","","購物車目前是空的。"));
     var a=el("a","mc-btn","查看家教課程方案");
     a.href="/architect-exam-tutoring/#plans";
     a.addEventListener("click",function(){ if(location.pathname.indexOf("/architect-exam-tutoring")===0) close(); });
     box.appendChild(a);
     return;
   }
   var ul=el("ul","mc-items");
   active().forEach(function(id){
     var c=CATALOG[id], q=cart[id];
     var li=el("li","mc-item");li.dataset.item=id;
     li.appendChild(el("div","mc-name",c.name));
     li.appendChild(el("div","mc-detail",c.detail+(c.price!==null?" · 每次 "+money(c.price):"")));
     var row=el("div","mc-row");
     if(c.price!==null) {
       var group=el("div","mc-qty");
       group.setAttribute("role","group");group.setAttribute("aria-label",c.name+"數量");
       var minus=button("−","",function(){change(id,-1);});
       minus.dataset.action="minus";minus.setAttribute("aria-label","減少"+c.name+"數量");
       var out=el("output","",String(q));out.setAttribute("aria-label","數量");
       var plus=button("+","",function(){change(id,1);});
       plus.dataset.action="plus";plus.setAttribute("aria-label","增加"+c.name+"數量");
       plus.disabled=q>=99;
       group.append(minus,out,plus);row.appendChild(group);
     } else {
       row.appendChild(el("span","mc-detail","數量：1"));
     }
     row.appendChild(el("span","mc-price",c.price===null?"費用依時數計，另行確認":money(c.price*q)));
     li.appendChild(row);
     var rm=button("移除","mc-remove",function(){
       delete cart[id];save();renderCart();announce("已移除"+c.name);panel.focus();
     });
     rm.setAttribute("aria-label","移除"+c.name);
     rm.style.marginTop="6px";
     li.appendChild(rm);
     ul.appendChild(li);
   });
   box.appendChild(ul);
   var sub=el("div","mc-subtotal");
   sub.appendChild(el("span","","小計"));
   var strong=el("strong","",money(subtotal()));strong.id="mc-subtotal";
   sub.appendChild(strong);box.appendChild(sub);
   if(hasPackages())box.appendChild(el("p","","小計不含短期衝刺包或完整家教班，這些方案的費用依時數計，另行確認。"));
   box.appendChild(button("填寫預約資料","mc-btn",function(){show("form",true);}));
   box.appendChild(button("繼續瀏覽","mc-btn mc-secondary",close));
 }

 function change(id,delta) {
   var q=(cart[id]||0)+delta;
   if(q<=0)delete cart[id];else cart[id]=Math.min(q,99);
   save();renderCart();
   var target=root.querySelector('[data-item="'+id+'"] [data-action="'+(delta<0?"minus":"plus")+'"]');
   if(target && !target.disabled)target.focus();else panel.focus();
   announce(CATALOG[id].name+"數量："+(cart[id]||0));
 }

 var inertEls=[];
 function open() {
   if(!root.hidden)return;
   lastFocus=document.activeElement;
   if(view!=="cart" && !active().length)show("cart",false);
   else show(view,false);
   root.hidden=false;
   oldOverflow=document.body.style.overflow;
   document.body.style.overflow="hidden";
   inertEls=[];
   Array.prototype.forEach.call(document.body.children,function(child){
     if(child!==root && child.tagName!=="SCRIPT" && !child.inert) {
       child.inert=true;inertEls.push(child);
     }
   });
   root.querySelector(".mc-close").focus();
 }
 function close() {
   if(root.hidden)return;
   root.hidden=true;
   document.body.style.overflow=oldOverflow;
   inertEls.forEach(function(e){e.inert=false;});inertEls=[];
   if(lastFocus && typeof lastFocus.focus==="function" && document.contains(lastFocus))lastFocus.focus();
 }
 root.querySelector(".mc-close").addEventListener("click",close);
 root.querySelector(".mc-backdrop").addEventListener("click",close);
 root.addEventListener("keydown",function(e){
   if(e.key==="Escape"){e.preventDefault();close();return;}
   if(e.key!=="Tab")return;
   var f=Array.prototype.filter.call(panel.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex="0"]'),function(x){return x.getClientRects().length>0;});
   if(!f.length)return;
   var first=f[0],last=f[f.length-1];
   if(e.shiftKey && (document.activeElement===first || !panel.contains(document.activeElement) || document.activeElement===panel)){e.preventDefault();last.focus();}
   else if(!e.shiftKey && (document.activeElement===last || !panel.contains(document.activeElement))){e.preventDefault();first.focus();}
 });

 function pad(n){return String(n).padStart(2,"0");}
 function buildOrder(d) {
   var parts={};
   new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Taipei",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(new Date()).forEach(function(p){parts[p.type]=p.value;});
   var rand=String(Math.floor(1000+Math.random()*9000));
   var no=parts.year.slice(2)+parts.month+parts.day+parts.hour+parts.minute+"-"+rand;
   var time=parts.year+"-"+parts.month+"-"+parts.day+" "+parts.hour+":"+parts.minute+"（台灣時間）";
   var lines=["訂單 #"+no, "時間："+time];
   var packs=active().filter(function(id){return CATALOG[id].price===null;});
   active().forEach(function(id){
     var c=CATALOG[id];
     if(c.price!==null)lines.push(c.name+" ×"+cart[id]+"："+money(c.price*cart[id]));
   });
   if(packs.length)lines.push(packs.map(function(id){return CATALOG[id].name+" ×1";}).join("、")+"：費用依時數計，另行確認");
   lines.push("小計："+money(subtotal())+(packs.length?"（僅含看圖改圖）":""));
   lines.push("姓名："+d.name);
   lines.push("電話或 LINE："+d.contact);
   if(d.email)lines.push("Email："+d.email);
   lines.push("圖面："+d.design);
   if(d.notes)lines.push("時段／備註："+d.notes);
   var text=lines.join("\n");
   var subject="家教課程預約訂單 #"+no;
   var mailto="mailto:martin7654123@gmail.com?subject="+encodeURIComponent(subject)+"&body="+encodeURIComponent(lines.join("\r\n"));
   return {no:no,text:text,subject:subject,mailto:mailto};
 }

 var currentOrder=null;
 form.addEventListener("submit",function(e){
   e.preventDefault();
   var err=$("mc-error");
   function fail(msg,field){err.textContent=msg;err.hidden=false;if(field)field.focus();}
   err.hidden=true;
   if(!active().length){show("cart",true);return;}
   var name=$("mc-name").value.trim(),contact=$("mc-contact").value.trim(),email=$("mc-email").value.trim();
   var design=form.querySelector('input[name="design"]:checked');
   if(!name)return fail("請填寫姓名。",$("mc-name"));
   if(!contact)return fail("請填寫電話或 LINE ID。",$("mc-contact"));
   if(email && !$("mc-email").checkValidity())return fail("請填寫正確的 Email，或留空。",$("mc-email"));
   if(!design)return fail("請選擇大設計或小設計。",form.querySelector('input[name="design"]'));
   currentOrder=buildOrder({name:name,contact:contact,email:email,design:design.value,notes:$("mc-notes").value.trim()});
   $("mc-summary").textContent=currentOrder.text;
   $("mc-send-email").href=currentOrder.mailto;
   $("mc-send-status").textContent="";
   $("mc-manual").hidden=true;
   var len=$("mc-length");
   len.hidden=currentOrder.mailto.length<=1800;
   len.textContent=len.hidden?"":"訂單內容較長，部分郵件程式可能無法開啟完整內容。你可以使用「複製訂單，貼到 LINE」，或返回修改並縮短備註。";
   show("order",true);
   $("mc-send-email").focus();
 });

 $("mc-back-cart").addEventListener("click",function(){show("cart",true);});
 $("mc-edit").addEventListener("click",function(){show("form",true);});
 $("mc-send-email").addEventListener("click",function(){
   $("mc-send-status").textContent="請在郵件程式中確認內容並寄出。";
 });

 function legacyCopy(text) {
   var ta=document.createElement("textarea");
   ta.value=text;ta.setAttribute("readonly","");
   ta.style.position="fixed";ta.style.opacity="0";
   panel.appendChild(ta);
   var previous=document.activeElement;
   ta.select();
   var ok=false;
   try{ok=document.execCommand("copy");}catch(e){}
   ta.remove();
   if(previous && previous.focus)previous.focus();
   return ok;
 }
 function copied(ok) {
   if(!currentOrder)return;
   $("mc-send-status").textContent=ok?"已複製訂單，請貼到 LINE 對話中傳送。":"無法自動複製，請手動複製訂單內容後貼到 LINE。";
   $("mc-manual").hidden=ok;
   if(!ok)$("mc-manual-text").value=currentOrder.text;
 }
 $("mc-send-line").addEventListener("click",function(){
   if(!currentOrder)return;
   var text=currentOrder.text;
   if(navigator.clipboard && window.isSecureContext) {
     navigator.clipboard.writeText(text).then(function(){copied(true);},function(){copied(legacyCopy(text));});
   } else copied(legacyCopy(text));
 });

 document.querySelectorAll("[data-cart-add]").forEach(function(b){
   b.addEventListener("click",function(){
     var id=b.getAttribute("data-cart-add");
     if(!CATALOG[id])return;
     if(CATALOG[id].price===null)cart[id]=1;
     else cart[id]=Math.min((cart[id]||0)+1,99);
     save();
     show("cart",false);
     open();
     announce("已加入"+CATALOG[id].name);
   });
 });

 window.addEventListener("storage",function(e){
   if(e.key && e.key!==KEY)return;
   cart=loadCart();
   show(view==="form" && active().length?"form":"cart",false);
   if(window.MartinCartUI)window.MartinCartUI.update();
 });

 window.MartinCart={open:open,close:close,count:count};
 if(window.MartinCartUI)window.MartinCartUI.update();
})();
