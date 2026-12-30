(function () {
    var counter = document.getElementById("article-view-count");
    var value = document.getElementById("busuanzi_value_page_pv");
    if (!counter || !value) return;

    try {
        // Count every variant of an article under the same trailing-slash URL.
        var match = window.location.pathname.match(/^\/articles\/([^/]+?)(?:\/index\.html|\/?)$/);
        if (match) {
            var canonicalPath = "/articles/" + match[1] + "/";
            if (window.location.pathname !== canonicalPath) {
                window.history.replaceState(window.history.state, "", canonicalPath + window.location.search + window.location.hash);
            }
        }

        var observer = new MutationObserver(function () {
            var text = (value.textContent || "").trim();
            var count = /^[0-9]+$/.test(text) ? Number(text) : NaN;
            if (count >= 30) {
                counter.hidden = false;
                observer.disconnect();
                var formatted = count.toLocaleString("zh-TW");
                if (formatted !== text) value.textContent = formatted;
            } else {
                counter.hidden = true;
                if (text !== "") observer.disconnect();
            }
        });
        observer.observe(value, { childList: true, characterData: true, subtree: true });

        var script = document.createElement("script");
        script.async = true;
        script.src = "https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js";
        script.onerror = function () {
            counter.hidden = true;
            observer.disconnect();
        };
        document.head.appendChild(script);
    } catch (e) {
        counter.hidden = true;
    }
})();
