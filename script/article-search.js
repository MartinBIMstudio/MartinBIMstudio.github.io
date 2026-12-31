(function () {
    "use strict";
    var form = document.getElementById("article-search");
    if (!form) return;
    var input = document.getElementById("article-search-input");
    var clear = document.getElementById("article-search-clear");
    var status = document.getElementById("article-search-status");
    var empty = document.getElementById("article-search-empty");
    var reset = document.getElementById("article-search-reset");
    var groups = Array.prototype.slice.call(document.querySelectorAll(".cat-group"));

    function normalize(value) {
        var text = String(value || "");
        if (text.normalize) text = text.normalize("NFKC");
        return text.toLowerCase().replace(/\s+/g, " ").trim();
    }

    function key(url) {
        try {
            return decodeURIComponent(new URL(url, location.href).pathname).replace(/index\.html$/, "");
        } catch (e) {
            return url;
        }
    }

    var cards = [];
    groups.forEach(function (group) {
        Array.prototype.forEach.call(group.querySelectorAll(".post-card"), function (card) {
            var link = card.querySelector("h3 a, h2 a");
            if (!link) return;
            var text = normalize(card.textContent);
            cards.push({ element: card, group: group, url: key(link.getAttribute("href")), text: text, fallback: text });
        });
    });

    var composing = false;
    var indexState = "loading";
    var loading = null;

    function updateURL() {
        try {
            var url = new URL(location.href);
            var value = input.value.trim();
            if (value) url.searchParams.set("q", value);
            else url.searchParams.delete("q");
            if (url.href !== location.href) history.replaceState(history.state, "", url.pathname + url.search + url.hash);
        } catch (e) {
            /* Filtering still works if the browser blocks history updates. */
        }
    }

    function render() {
        var query = normalize(input.value);
        var terms = query ? query.split(" ") : [];
        var count = 0;
        cards.forEach(function (card) {
            var match = terms.every(function (term) { return card.text.indexOf(term) !== -1; });
            card.element.hidden = !match;
            if (match) count++;
        });
        groups.forEach(function (group) {
            var groupCards = cards.filter(function (card) { return card.group === group; });
            if (groupCards.length) {
                group.hidden = !groupCards.some(function (card) { return !card.element.hidden; });
            }
        });
        clear.hidden = !input.value;
        empty.hidden = count !== 0 || (indexState === "loading" && terms.length > 0);
        var message;
        if (!terms.length) {
            message = "共 " + cards.length + " 篇文章";
        } else if (indexState === "loading") {
            message = "正在搜尋文章…";
        } else {
            message = "找到 " + count + " 篇文章（共 " + cards.length + " 篇）";
        }
        if (indexState === "error" && terms.length) message += "；全文暫時無法載入，僅搜尋標題、摘要與分類";
        if (status.textContent !== message) status.textContent = message;
    }

    function loadIndex() {
        if (loading) return loading;
        loading = fetch("/articles/search-index.json", { cache: "no-cache" })
            .then(function (response) {
                if (!response.ok) throw new Error("Search index unavailable");
                return response.json();
            })
            .then(function (data) {
                if (!Array.isArray(data)) throw new Error("Invalid search index");
                var byURL = Object.create(null);
                data.forEach(function (entry) {
                    byURL[key(entry.url)] = normalize([
                        entry.title, entry.excerpt, entry.description, entry.category,
                        (entry.tags || []).join(" "), entry.content
                    ].filter(Boolean).join(" "));
                });
                cards.forEach(function (card) {
                    card.text = card.fallback + " " + (byURL[card.url] || "");
                });
                indexState = "ready";
                render();
            })
            .catch(function () {
                indexState = "error";
                loading = null;
                render();
            });
        return loading;
    }

    function changed() {
        updateURL();
        render();
        if (indexState === "error") loadIndex();
    }

    function resetSearch() {
        input.value = "";
        changed();
        input.focus({ preventScroll: true });
    }

    function fromURL() {
        input.value = new URLSearchParams(location.search).get("q") || "";
        render();
    }

    input.addEventListener("compositionstart", function () { composing = true; });
    input.addEventListener("compositionend", function () { composing = false; changed(); });
    input.addEventListener("input", function (event) {
        if (!composing && !event.isComposing) changed();
    });
    form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (composing) return;
        changed();
        if (window.matchMedia("(max-width: 720px)").matches) input.blur();
    });
    input.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && input.value && !composing) {
            event.preventDefault();
            resetSearch();
        }
    });
    clear.addEventListener("click", resetSearch);
    reset.addEventListener("click", resetSearch);
    window.addEventListener("popstate", fromURL);
    window.addEventListener("pageshow", function (event) {
        if (event.persisted) fromURL();
    });

    fromURL();
    loadIndex().then(function () {
        if (input.value.trim() && !location.hash) {
            // Bring shared search links directly to the search box and its results.
            form.scrollIntoView({ block: "start", behavior: "auto" });
        }
    });
})();
