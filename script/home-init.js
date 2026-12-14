$(function () {
    $(".lazy").slick({
        arrows: false,
        dots: false,
        fade: true,
        infinite: true,
        autoplay: false
    });
    $(".regular").slick({
        arrows: true,
        dots: false,
        autoplay: true,
        infinite: true,
        variableWidth: true,
        slidesToShow: 3,
        slidesToScroll: 3
    });
    $(".portfolio-item").each(function () {
        var $for = $(this).find(".slider-for");
        var $nav = $(this).find(".slider-nav");
        if (!$for.length || !$nav.length) return;
        $for.slick({
            slidesToShow: 1,
            slidesToScroll: 1,
            arrows: false,
            fade: true,
            adaptiveHeight: false,
            asNavFor: $nav
        });
        $nav.slick({
            slidesToShow: 5,
            slidesToScroll: 1,
            dots: false,
            infinite: false,
            focusOnSelect: true,
            asNavFor: $for
        });
    });
});
