var deviceAgent = navigator.userAgent.toLowerCase();
var agentID = deviceAgent.match(/(iphone|ipod|ipad|android)/);

$(function () {
    //scroll
    $(window).scroll(function () {
        $(".header .menu-logo, .rightfloat").each(function () {
            $(window).scrollTop() < 400 ? $(this).fadeOut(100) : $(this).fadeIn(300);
        });
    });
});

$(function () {
    //
    $(".menu-item").click(function () {
        var _Gotab_id = $(this).attr("data-go");
        $("html,body").animate({
            scrollTop: ($(_Gotab_id).offset().top) - 90
        }, 500);
    });
    //
    $(".goDown").click(function () {
        var _Gotab_id = $(this).attr("data-go");
        $("html,body").animate({
            scrollTop: ($(_Gotab_id).offset().top) - 90
        }, 500);
    });
    //
    $(".gotop, .gotop-btn").click(function () {
        $("html,body").animate({
            scrollTop: 0
        }, 200);
    });
    //
    $(".goDown").click(function () {
        $("html,body").animate({
            scrollTo: 0
        }, 200);
    });
    //
});
//

// ========================================================================
$(function () {
    $(".menu-btn").click(function () {
        $(this).toggleClass("active");
    });
    $(".menu-item, .header .close").click(function () {
        $(".menu-btn").removeClass("active");
    });
});
$(function () {
    $("#line-details").click(function() {
        $(".lightbox-01, #lightbox_mask").show();
    });
    $("#call-details").click(function() {
        $(".lightbox-02, #lightbox_mask").show();
    });
    $("#lightbox_mask, #lightbox_close").click(function() {
        $(".lightbox, #lightbox, #lightbox_mask").hide();
    });
});
// 
$(function () {
    $(".portfolio-item").click(function () {
        $(".portfolio-item.active").removeClass("active");
        $(this).addClass("active");
    });
    $(".portfolio-item .item-close, .portfolio-item.active .item-close").click(function () {
        $(".portfolio-item").removeClass("active");
        $(".portfolio-item.active").removeClass("active");
    });
});
// 