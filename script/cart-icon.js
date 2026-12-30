
(function () {
    "use strict";
    function init() {
        var header = document.querySelector("body.subpage .header");
        if (!header || document.getElementById("mc-trigger")) return;
        var style = document.createElement("style");
        style.textContent =
            ".header .mc-trigger{position:absolute;top:18px;right:82px;z-index:998;display:inline-flex;align-items:center;gap:6px;min-height:42px;padding:4px 10px;border:1px solid var(--line,#c4a36a);background:rgba(12,11,10,.94);color:var(--marble,#e8e2d6);font:inherit;font-size:14px;line-height:1;cursor:pointer;border-radius:0}" +
            ".header .mc-trigger svg{width:22px;height:22px;display:block;flex:none}" +
            ".header .mc-count{min-width:20px;height:20px;padding:0 5px;display:inline-flex;align-items:center;justify-content:center;background:var(--bronze,#c4a36a);color:#0c0b0a;border-radius:10px;font-size:12px;font-weight:700}" +
            ".header .menu-btn.active ~ .mc-trigger{display:none}" +
            ".header .mc-trigger:focus-visible{outline:2px solid #c4a36a;outline-offset:3px}" +
            "@media(max-width:480px){.header .mc-trigger{right:76px;top:19px}.header .mc-trigger .mc-label{display:none}}";
        document.head.appendChild(style);

        var btn = document.createElement("button");
        btn.type = "button";
        btn.id = "mc-trigger";
        btn.className = "mc-trigger";
        btn.setAttribute("aria-haspopup", "dialog");
        btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h3l2.4 11.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6"/><circle cx="10" cy="20" r="1.2"/><circle cx="18" cy="20" r="1.2"/></svg><span class="mc-label">購物車</span><span class="mc-count">0</span>';
        header.appendChild(btn);

        function update() {
            var n = 0;
            try {
                var data = JSON.parse(localStorage.getItem("martin-tutoring-cart-v1") || "{}");
                if (data && typeof data === "object") {
                    ["r30", "r60", "sprint", "full"].forEach(function (k) {
                        var q = Number(data[k]);
                        if (Number.isInteger(q) && q > 0) n += (k === "sprint" || k === "full") ? 1 : Math.min(q, 99);
                    });
                }
            } catch (e) {}
            if (window.MartinCart) n = window.MartinCart.count();
            btn.querySelector(".mc-count").textContent = String(n);
            btn.setAttribute("aria-label", "開啟購物車，共 " + n + " 件");
        }

        var loading = null;
        function load(cb) {
            if (window.MartinCart) { cb(); return; }
            if (!loading) {
                loading = [];
                var s = document.createElement("script");
                s.src = "/script/cart.js?v=20261230";
                s.onload = function () { var q = loading; loading = null; q.forEach(function (f) { f(); }); };
                s.onerror = function () { loading = null; s.remove(); window.location.href = "/architect-exam-tutoring/#plans"; };
                document.body.appendChild(s);
            }
            loading.push(cb);
        }
        window.MartinCartUI = { update: update, load: load };
        btn.addEventListener("click", function () {
            load(function () { window.MartinCart.open(); });
        });
        update();
        window.addEventListener("storage", function (e) {
            if (!e.key || e.key === "martin-tutoring-cart-v1") update();
        });
        window.addEventListener("pageshow", update);
        if (document.querySelector("[data-cart-add]")) load(function () {});
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
})();
