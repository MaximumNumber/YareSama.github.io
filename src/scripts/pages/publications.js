/**
 * Publications page list, homepage preview and summary counters.
 */

/** Builds the paginated publication list and its search-engine data. */
async function fetchPublications() {
    const PUBS_PER_PAGE = 6;

    const container = document.getElementById("paperList");
    if (!container) return;

    showSkeleton(container, "paper", 3);

    try {
        const response = await fetch("/data/publications.json", {
            cache: "no-cache",
        });
        const data = await response.json();

        data.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

        container.innerHTML = "";

        if (data.length === 0) {
            const p = document.createElement("p");
            p.style.cssText =
                "text-decoration:none;color:#bdc2d3;font-family:Inconsolata;font-size:20px;display:flex;align-items:center;justify-content:center;";
            p.textContent = "No Publications Yet";
            const wrap = document.createElement("div");
            wrap.classList.add("paper");
            wrap.appendChild(p);
            container.appendChild(wrap);
            return;
        }


        /* ── Pagination state ── */
        const state = { page: 1 };

        /* ── Pagination element ── */
        const paginationEl = document.createElement("nav");
        paginationEl.className = "blog-pagination";
        paginationEl.setAttribute("aria-label", "Publications page navigation");

        /* ── Build publication cards ── */
        const pubCards = [];

        const frag = document.createDocumentFragment();
        data.forEach((paper) => {
            const div = createPublicationCard(paper);
            if (paper.name && paper.url) {
                const ldScript = document.createElement("script");
                ldScript.type = "application/ld+json";
                const ldAuthors = (paper["other"] || "")
                    .split(",")
                    .map(function (n) {
                        return { "@type": "Person", name: n.trim() };
                    });
                ldScript.textContent = JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "ScholarlyArticle",
                    name: paper.name,
                    author: ldAuthors,
                    datePublished: paper.date || "",
                    url: paper.url,
                    isPartOf: paper.tag
                        ? { "@type": "PublicationEvent", name: paper.tag }
                        : undefined,
                });
                div.appendChild(ldScript);
            }

            frag.appendChild(div);
            pubCards.push({ el: div });
        });
        container.appendChild(frag);
        container.parentNode.insertBefore(paginationEl, container.nextSibling);


        /* ── Show only the current page of cards ── */
        let pubInitialRender = true;
        /** Shows the current page of publications. */
        function applyPage() {
            const start = (state.page - 1) * PUBS_PER_PAGE;
            const end = start + PUBS_PER_PAGE;
            pubCards.forEach(function (card, idx) {
                const inPage = idx >= start && idx < end;
                card.el.classList.toggle("blog-post--hidden", !inPage);
                if (
                    !pubInitialRender &&
                    inPage &&
                    !card.el.classList.contains("revealed")
                ) {
                    card.el.style.transitionDelay = "";
                    card.el.classList.add("revealed");
                }
            });
            renderPagination(paginationEl, container, pubCards.length, PUBS_PER_PAGE, state.page, function (page) {
                state.page = page;
                applyPage();
            });
        }

        applyPage();
        pubInitialRender = false;
    } catch {
        container.innerHTML =
            '<p style="color:#707070;font-family:Noto,sans-serif;font-size:16px;text-align:center;padding:40px 0;">Could not load publications.</p>';
    }
}

/** Shows the first two publications on the homepage. */
async function fetchHomepagePublications() {
    const container = document.getElementById("hp-publications");
    if (!container) return;

    showSkeleton(container, "card", 2);

    try {
        const response = await fetch("/data/publications.json", {
            cache: "no-cache",
        });
        const data = await response.json();

        data.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

        container.innerHTML = "";

        if (data.length === 0) {
            const p = document.createElement("p");
            p.style.cssText =
                "color:#707070;font-family:Noto,sans-serif;font-size:16px;";
            p.textContent = "No publications yet.";
            container.appendChild(p);
            return;
        }


        const frag = document.createDocumentFragment();
        data.slice(0, 2).forEach((paper) => {
            frag.appendChild(createPublicationCard(paper));
        });
        container.appendChild(frag);
    } catch {
        container.innerHTML = "";
    }
}

/** Fills the paper, citation and conference counters. */
async function fetchPubStats() {
    const el = document.getElementById("pub-stats");
    if (!el) return;
    try {
        const response = await fetch("/data/publications.json", {
            cache: "no-cache",
        });
        const data = await response.json();
        const totalPapers = data.length;
        const totalCitations = data.reduce(function (s, p) {
            return s + (p.citations || 0);
        }, 0);
        const totalVenues = data.filter(function (p) {
            return p.isConference === true;
        }).length;

        const citationLabel = totalCitations === 1 ? "citation" : "citations";

        el.innerHTML =
            '<div class="pub-stat-item">' +
            '<i class="fa-solid fa-file-lines pub-stat-icon" aria-hidden="true"></i>' +
            '<span class="pub-stat-num" data-target="' + totalPapers + '">0</span>' +
            '<span class="pub-stat-label">papers</span>' +
            '</div>' +
            '<div class="pub-stat-sep" aria-hidden="true"></div>' +
            '<div class="pub-stat-item">' +
            '<i class="fa-solid fa-quote-left pub-stat-icon" aria-hidden="true"></i>' +
            '<span class="pub-stat-num" data-target="' + totalCitations + '" data-format="citation">0</span>' +
            '<span class="pub-stat-label">' + citationLabel + '</span>' +
            '</div>' +
            '<div class="pub-stat-sep" aria-hidden="true"></div>' +
            '<div class="pub-stat-item">' +
            '<i class="fa-solid fa-building-columns pub-stat-icon" aria-hidden="true"></i>' +
            '<span class="pub-stat-num" data-target="' + totalVenues + '">0</span>' +
            '<span class="pub-stat-label">conferences</span>' +
            '</div>';

        /** Shortens large citation counts. */
        function formatStatNum(n, isCitation) {
            if (isCitation && n >= 1000) return "+" + (n / 1000).toFixed(1) + "k";
            return String(n);
        }

        /** Counts each statistic up from zero. */
        function runCounters() {
            el.querySelectorAll(".pub-stat-num").forEach(function (numEl) {
                var target = parseInt(numEl.getAttribute("data-target"), 10);
                var isCitation = numEl.getAttribute("data-format") === "citation";
                if (target === 0) { numEl.textContent = "0"; return; }
                var startTs = null;
                var dur = 1100;
                /** One animation frame of a counter. */
                function step(ts) {
                    if (!startTs) startTs = ts;
                    var progress = Math.min((ts - startTs) / dur, 1);
                    var eased = 1 - Math.pow(1 - progress, 3);
                    var current = Math.round(target * eased);
                    numEl.textContent = formatStatNum(current, isCitation);
                    if (progress < 1) requestAnimationFrame(step);
                }
                requestAnimationFrame(step);
            });
        }

        // Trigger the counter exactly when the section's entrance animation ends,
        // so the numbers count up on a fully-visible element every page visit.
        // A guarded flag ensures it only fires once even if child animations
        // also bubble an animationend before the section's own event arrives.
        var started = false;
        /** Starts the counters a single time. */
        function startOnce() {
            if (!started) {
                started = true;
                runCounters();
            }
        }

        el.addEventListener("animationend", function handler(e) {
            if (e.target === el) {
                el.removeEventListener("animationend", handler);
                startOnce();
            }
        });
        // Fallback: covers prefers-reduced-motion (no animationend fires)
        // and any edge case where the event is missed.
        setTimeout(startOnce, 1060);
    } catch {}
}
