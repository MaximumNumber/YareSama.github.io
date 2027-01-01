/**
 * Utilities shared by every page: links, dates, skeletons, carousel arrows, clipboard.
 */

/* ── Post URL builder ─────────────────────────────────── */
function getPostUrl(slug) {
    return "/blog-post?post=" + slug;
}

/* ── Carousel scroll — scoped to each container ──────── */

document.querySelectorAll("[data-scroll]").forEach(function (btn) {
    btn.addEventListener("click", function () {
        const dir = btn.getAttribute("data-scroll");
        const wrap = btn.closest(".main-scroll-div");
        const el = wrap
            ? wrap.querySelector(".scroll-images")
            : document.querySelector(".scroll-images");
        // whichever of the two actually overflows at this screen width
        const target = el && ([el.firstElementChild, el].find(function (n) { return n && n.scrollWidth > n.clientWidth + 1; }) || el);
        if (target) target.scrollBy({
                left: dir === "left" ? -350 : 350,
                behavior: "smooth",
            });
    });
});

/* ── Skeleton helpers ─────────────────────────────────── */

function makeSkeleton(type) {
    const el = document.createElement("div");
    if (type === "paper") {
        el.className = "skeleton-paper";
        el.innerHTML =
            '<div class="skeleton-item sk-title"></div>' +
            '<div class="skeleton-item sk-meta"></div>' +
            '<div class="skeleton-item sk-line"></div>' +
            '<div class="skeleton-item sk-line"></div>';
    } else {
        el.className = "skeleton-recent-card";
        el.innerHTML =
            '<div class="skeleton-item sk-title"></div>' +
            '<div class="skeleton-item sk-meta"></div>' +
            '<div class="skeleton-item sk-desc"></div>';
    }
    return el;
}

/** Shows placeholder cards while content loads. */
function showSkeleton(container, type, count) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) frag.appendChild(makeSkeleton(type));
    container.appendChild(frag);
}

/** Formats a Date as, for example, "March 10, 2025". */
function formatDate(date) {
    return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

/** Copies text to the clipboard, with a fallback for browsers that block the modern API. */
function copyText(text) {
    /** Copies through a hidden text area. */
    function fallback() {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.cssText = "position:fixed;opacity:0;";
        document.body.appendChild(area);
        area.select();
        const copied = document.execCommand("copy");
        area.remove();
        return copied ? Promise.resolve() : Promise.reject(new Error("Copy failed"));
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text).catch(fallback);
    }
    return Promise.resolve().then(fallback);
}
