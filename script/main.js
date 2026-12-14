$("html").addClass("js");

$(function () {

    $(window).scroll(function () {
        $(".header .menu-logo, .rightfloat").each(function () {
            $(window).scrollTop() < 400 ? $(this).fadeOut(100) : $(this).fadeIn(300);
        });
    });

    $(".menu-item, .goDown").click(function (e) {
        var target = $(this).attr("data-go");
        if (!target || !$(target).length) return;
        e.preventDefault();
        $("html, body").animate({
            scrollTop: $(target).offset().top - 78
        }, 500);
    });

    $(".gotop, .gotop-btn").click(function (e) {
        e.preventDefault();
        $("html, body").animate({ scrollTop: 0 }, 280);
    });

    $(".menu-btn").click(function () {
        $(this).toggleClass("active");
    });
    $(".menu-item, .header .close").click(function () {
        $(".menu-btn").removeClass("active");
    });

    $("#line-details").on("click", function (e) {
        if (window.matchMedia("(max-width: 920px)").matches) return;
        e.preventDefault();
        $(".lightbox-01, #lightbox_mask").show();
    });
    $("#call-details").on("click", function (e) {
        e.preventDefault();
        $(".lightbox-02, #lightbox_mask").show();
    });
    $("#lightbox_mask, .lightbox-x").on("click", function () {
        $(".lightbox, #lightbox_mask").hide();
    });

    $(".portfolio-item").on("click", function (e) {
        if ($(e.target).closest(".item-close, a, button").length) return;
        if ($(this).hasClass("active")) return;
        $(".portfolio-item.active").removeClass("active");
        $(this).addClass("active");
        $(this).find(".slider").each(function () {
            if ($(this).hasClass("slick-initialized")) $(this).slick("setPosition");
        });
    });
    $(".portfolio-item .item-close").on("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        $(this).closest(".portfolio-item").removeClass("active");
    });

    $(".vr-cover").on("click", function () {
        var card = $(this).closest(".vr-card");
        if (card.hasClass("is-open")) return;
        var src = card.attr("data-src");
        if (!src) return;
        var frame = document.createElement("iframe");
        frame.src = src;
        frame.title = card.attr("data-title") || "720° VR";
        frame.setAttribute("allowfullscreen", "");
        frame.setAttribute("allow", "fullscreen; accelerometer; gyroscope; magnetometer; xr-spatial-tracking");
        frame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
        card.find(".vr-stage").append(frame);
        card.addClass("is-open");
    });

    var nodes = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
        nodes.forEach(function (el) { el.classList.add("in"); });
        return;
    }
    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("in");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    nodes.forEach(function (el) { observer.observe(el); });
});
