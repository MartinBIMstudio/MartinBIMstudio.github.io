(function () {
    var btn = document.querySelector(".menu-btn");
    if (btn) {
        btn.addEventListener("click", function () {
            btn.classList.toggle("active");
        });
    }
    document.querySelectorAll(".header .close, .menu-item").forEach(function (el) {
        el.addEventListener("click", function () {
            if (btn) btn.classList.remove("active");
        });
    });
    document.querySelectorAll(".gotop, .gotop-btn").forEach(function (el) {
        el.addEventListener("click", function (e) {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    });
    document.querySelectorAll(".vr-cover").forEach(function (cover) {
        cover.addEventListener("click", function () {
            var card = cover.closest(".vr-card");
            if (!card || card.classList.contains("is-open")) return;
            var frame = document.createElement("iframe");
            frame.src = card.getAttribute("data-src");
            frame.title = card.getAttribute("data-title") || "720度環景";
            frame.setAttribute("allowfullscreen", "");
            frame.setAttribute("allow", "fullscreen; accelerometer; gyroscope; magnetometer; xr-spatial-tracking");
            frame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
            card.querySelector(".vr-stage").appendChild(frame);
            card.classList.add("is-open");
        });
    });
})();

// Lightweight subpage cart icon; the full cart loads on demand.
(function () {
    if (!document.body || !document.body.classList.contains("subpage")) return;
    var s = document.createElement("script");
    s.src = "/script/cart-icon.js?v=20261230";
    document.body.appendChild(s);
})();
