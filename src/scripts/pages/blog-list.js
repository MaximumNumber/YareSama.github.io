/**
 * Blog index: cards, search, topic filters and sorting.
 */

/** Rewrites an element's text with every occurrence of the query marked. */
function highlightMatches(element, text, query) {
    element.textContent = "";
    const lower = text.toLowerCase();
    let from = 0;
    for (let at = lower.indexOf(query); query && at !== -1; at = lower.indexOf(query, from)) {
        const mark = document.createElement("mark");
        mark.className = "search-hit";
        mark.textContent = text.slice(at, at + query.length);
        element.append(text.slice(from, at), mark);
        from = at + query.length;
    }
    element.append(text.slice(from));
}

/** Builds the blog list with its search, filters, sorting and pages. */
async function fetchBlogs() {
    const POSTS_PER_PAGE = 6;

    const container = document.getElementById("blogList");
    if (!container) return;

    showSkeleton(container, "paper", 3);

    try {
        const response = await fetch("/data/blogs.json", { cache: "default" });
        const data = await response.json();
        data.sort((a, b) => b.date.localeCompare(a.date));

        container.innerHTML = "";

        if (data.length === 0) {
            const p = document.createElement("p");
            p.style.cssText =
                "text-decoration:none;color:#bdc2d3;font-family:Inconsolata;font-size:20px;display:flex;align-items:center;justify-content:center;";
            p.textContent = "No posts yet.";
            const wrap = document.createElement("div");
            wrap.classList.add("paper");
            wrap.appendChild(p);
            container.appendChild(wrap);
            return;
        }

        /* ── Shared filter + page state ──────────────────────── */
        const state = { tags: new Set(), query: "", page: 1 };
        let applyFilter = null;

        /* ── "No results" empty-state element ────────────────── */
        const noResults = document.createElement("div");
        noResults.className = "blog-no-results";
        noResults.setAttribute("aria-live", "polite");

        /* ── Count label ──────────────────────────────────────── */
        const countEl = document.createElement("p");
        countEl.className = "blog-filter-count";
        countEl.style.display = "none";

        /* ── Pagination element ───────────────────────────────── */
        const paginationEl = document.createElement("nav");
        paginationEl.className = "blog-pagination";
        paginationEl.setAttribute("aria-label", "Blog page navigation");

        /* ── Build post cards ─────────────────────────────────── */
        const postCards = [];

        const frag = document.createDocumentFragment();
        data.forEach((post) => {
            const postUrl = getPostUrl(post.file.replace(/\.md$/, ""));
            const div = document.createElement("div");
            div.classList.add("paper");

            const blogInner = document.createElement("div");
            blogInner.classList.add("blog-list-inner");

            const thumbPlaceholder = document.createElement("div");
            thumbPlaceholder.classList.add("blog-list-thumb-placeholder");
            thumbPlaceholder.innerHTML =
                '<i class="fa-regular fa-newspaper" aria-hidden="true"></i>';

            const blogBody = document.createElement("div");
            blogBody.classList.add("blog-list-body");

            const h3 = document.createElement("h3");
            const titleLink = document.createElement("a");
            titleLink.classList.add("paper-name");
            titleLink.href = postUrl;
            titleLink.textContent = post.title;
            h3.appendChild(titleLink);

            const metaRow = document.createElement("div");
            metaRow.classList.add("paper-meta-row");

            if (post.date) {
                const d = new Date(post.date + "T00:00:00");
                const dateSpan = document.createElement("span");
                dateSpan.classList.add("blog-date");
                dateSpan.textContent = formatDate(d);
                metaRow.appendChild(dateSpan);
            }

            if (post.series) {
                const seriesPill = document.createElement("span");
                seriesPill.classList.add("blog-series-pill");
                seriesPill.title = post.series.name;
                seriesPill.innerHTML =
                    '<i class="fa-solid fa-layer-group" aria-hidden="true"></i> Part ' +
                    post.series.part +
                    " of " +
                    post.series.total;
                metaRow.appendChild(seriesPill);
            }

            (post.tags || []).forEach((tag) => {
                const pill = document.createElement("span");
                pill.classList.add("blog-tag-pill", "blog-tag-pill--clickable");
                pill.textContent = tag;
                pill.setAttribute("role", "button");
                pill.setAttribute("tabindex", "0");
                pill.setAttribute("aria-label", "Filter by " + tag);
                pill.addEventListener("click", function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    if (state.tags.has(tag)) state.tags.delete(tag); else state.tags.add(tag);
                    state.page = 1;
                    if (applyFilter) applyFilter();
                });
                pill.addEventListener("keydown", function (e) {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        if (state.tags.has(tag)) state.tags.delete(tag); else state.tags.add(tag);
                        state.page = 1;
                        if (applyFilter) applyFilter();
                    }
                });
                metaRow.appendChild(pill);
            });

            const rt = document.createElement("span");
            rt.classList.add("blog-reading-time");
            rt.textContent = post.readingTime
                ? post.readingTime + " min read"
                : "";
            metaRow.appendChild(rt);

            fetch("/data/blogs/" + post.file, { cache: "default" })
                .then(function (r) {
                    return r.text();
                })
                .then(function (md) {
                    rt.textContent = calcReadingTime(md) + " min read";
                    const imgSrc = extractFirstMdImage(md);
                    if (imgSrc) {
                        const thumb = document.createElement("img");
                        thumb.classList.add("blog-list-thumb");
                        thumb.src = imgSrc;
                        thumb.alt = post.title;
                        thumb.loading = "lazy";
                        thumb.onerror = function () {
                            if (thumb.parentNode)
                                thumb.parentNode.replaceChild(
                                    thumbPlaceholder,
                                    thumb,
                                );
                        };
                        if (thumbPlaceholder.parentNode)
                            thumbPlaceholder.parentNode.replaceChild(
                                thumb,
                                thumbPlaceholder,
                            );
                    }
                })
                .catch(function () {});

            const desc = document.createElement("p");
            desc.classList.add("paper-info");
            desc.textContent = post.description;

            blogBody.appendChild(h3);
            blogBody.appendChild(metaRow);
            blogBody.appendChild(desc);
            blogInner.appendChild(thumbPlaceholder);
            blogInner.appendChild(blogBody);
            div.appendChild(blogInner);
            frag.appendChild(div);

            postCards.push({
                el: div,
                tags: post.tags || [],
                title: post.title,
                description: post.description || "",
            });
        });
        container.appendChild(frag);
        container.appendChild(noResults);
        container.parentNode.insertBefore(paginationEl, container.nextSibling);

        /* ── Tag filter bar ───────────────────────────────────── */
        const filterBar = document.getElementById("tagFilters");
        if (!filterBar) return;

        const allTags = [];
        data.forEach(function (post) {
            (post.tags || []).forEach(function (tag) {
                if (!allTags.includes(tag)) allTags.push(tag);
            });
        });

        const tagCount = (tag) => data.filter((post) => (post.tags || []).includes(tag)).length;
        allTags.sort((a, b) => tagCount(b) - tagCount(a));
        const VISIBLE_TAGS = 6;

        /* ── Initialise tag from URL (?tag=nlp) ──────────────── */
        try {
            const urlTag = new URLSearchParams(window.location.search).get("tag");
            if (urlTag && allTags.includes(urlTag)) state.tags.add(urlTag);
            const urlTags = new URLSearchParams(window.location.search).get("tags");
            if (urlTags) {
                urlTags.split(",").forEach(function (t) {
                    if (allTags.includes(t)) state.tags.add(t);
                });
            }
        } catch {}

        if (allTags.length > 0) {
            const barFrag = document.createDocumentFragment();

            const allBtn = document.createElement("button");
            allBtn.classList.add("tag-filter-btn", "tag-filter-btn--active");
            allBtn.textContent = "All";
            allBtn.dataset.tag = "";
            allBtn.setAttribute("aria-pressed", "true");
            allBtn.addEventListener("click", function () {
                state.tags.clear();
                state.page = 1;
                if (applyFilter) applyFilter();
            });
            barFrag.appendChild(allBtn);

            allTags.forEach(function (tag) {
                const btn = document.createElement("button");
                btn.classList.add("tag-filter-btn");
                btn.textContent = tag;
                btn.dataset.tag = tag;
                btn.setAttribute("aria-pressed", "false");
                btn.addEventListener("click", function () {
                    if (state.tags.has(tag)) state.tags.delete(tag); else state.tags.add(tag);
                    state.page = 1;
                    if (applyFilter) applyFilter();
                });
                barFrag.appendChild(btn);
            });

            filterBar.appendChild(barFrag);
            allBtn.dataset.count = data.length;
            filterBar.querySelectorAll(".tag-filter-btn").forEach(function (btn, index) {
                if (!btn.dataset.tag) return;
                btn.dataset.count = tagCount(btn.dataset.tag);
                if (index > VISIBLE_TAGS) btn.classList.add("tag-filter-btn--extra");
            });
            const hidden = allTags.length - VISIBLE_TAGS;
            if (hidden > 0) {
                const more = document.createElement("button");
                more.type = "button";
                more.className = "tag-filter-more";
                const label = (open) => (open ? "Fewer topics" : "More topics (" + hidden + ")");
                more.textContent = label(false);
                more.setAttribute("aria-expanded", "false");
                more.addEventListener("click", function () {
                    const open = filterBar.classList.toggle("tag-filter-bar--open");
                    more.textContent = label(open);
                    more.setAttribute("aria-expanded", String(open));
                });
                filterBar.appendChild(more);
            }
            filterBar.insertAdjacentElement("afterend", countEl);
        }

        /* ── Search input ─────────────────────────────────────── */
        const searchInput = document.getElementById("blogSearchInput");
        if (searchInput) {
            searchInput.addEventListener("input", function () {
                state.query = this.value.trim().toLowerCase();
                state.page = 1;
                if (applyFilter) applyFilter();
            });
        }

        const clearBtn = document.createElement("button");
        clearBtn.type = "button";
        clearBtn.className = "blog-search-clear";
        clearBtn.textContent = "✕";
        clearBtn.setAttribute("aria-label", "Clear search");
        clearBtn.hidden = true;
        if (searchInput) {
            searchInput.after(clearBtn);
            clearBtn.addEventListener("click", function () {
                searchInput.value = "";
                state.query = "";
                state.page = 1;
                applyFilter();
                searchInput.focus();
            });
        }

        /* ── Initialise search from URL (?search=query) ───────── */
        try {
            const urlSearch = new URLSearchParams(window.location.search).get(
                "search",
            );
            if (urlSearch) {
                state.query = urlSearch.trim().toLowerCase();
                if (searchInput) searchInput.value = urlSearch.trim();
            }
        } catch {}


        /* ── Filter + paginate function ───────────────────────── */
        let blogInitialRender = true;
        applyFilter = function () {
            clearBtn.hidden = !searchInput || searchInput.value === "";
            const activeTags = state.tags;
            const q = state.query;
            const isFiltered = activeTags.size > 0 || q !== "";

            /* Cards that match the current filter */
            const matched = postCards.filter(function (card) {
                const matchTag = activeTags.size === 0 || card.tags.some(function (t) { return activeTags.has(t); });
                const matchSearch =
                    q === "" ||
                    card.title.toLowerCase().includes(q) ||
                    card.description.toLowerCase().includes(q) ||
                    card.tags.some(function (t) { return t.toLowerCase().includes(q); });
                return matchTag && matchSearch;
            });

            /* Clamp page so it never exceeds available pages */
            const totalPages = Math.max(
                1,
                Math.ceil(matched.length / POSTS_PER_PAGE),
            );
            if (state.page > totalPages) state.page = totalPages;

            /* Show only the current page of matched cards; hide everything else */
            const start = (state.page - 1) * POSTS_PER_PAGE;
            const end = start + POSTS_PER_PAGE;
            postCards.forEach(function (card) {
                const matchIdx = matched.indexOf(card);
                const inPage = matchIdx >= start && matchIdx < end;
                card.el.classList.toggle("blog-post--hidden", !inPage);
                if (
                    !blogInitialRender &&
                    inPage &&
                    !card.el.classList.contains("revealed")
                ) {
                    card.el.style.transitionDelay = "";
                    card.el.classList.add("revealed");
                }
            });

            postCards.forEach(function (card) {
                highlightMatches(card.el.querySelector(".paper-name"), card.title, q);
                highlightMatches(card.el.querySelector(".paper-info"), card.description, q);
            });

            /* Pagination — always render (applies to both filtered and unfiltered sets) */
            renderPagination(paginationEl, container, matched.length, POSTS_PER_PAGE, state.page, function (page) {
                state.page = page;
                applyFilter();
            });

            /* Count label (only when a filter is active) */
            if (isFiltered) {
                const visible = matched.length;
                const total = postCards.length;
                countEl.textContent =
                    visible === total
                        ? total + (total === 1 ? " post" : " posts")
                        : visible +
                          " of " +
                          total +
                          (total === 1 ? " post" : " posts");
                countEl.style.display = "block";
                const reset = document.createElement("button");
                reset.type = "button";
                reset.textContent = "Clear filters";
                reset.addEventListener("click", function () {
                    state.tags.clear();
                    state.query = "";
                    state.page = 1;
                    if (searchInput) searchInput.value = "";
                    applyFilter();
                });
                countEl.append(" · ", reset);
            } else {
                countEl.style.display = "none";
            }

            /* Empty state: Elaina, a way back and popular topics */
            noResults.classList.toggle("visible", matched.length === 0);
            if (matched.length === 0) {
                countEl.style.display = "none";
                showEmptyState(q);
            }

            /* Tag filter buttons */
            filterBar
                .querySelectorAll(".tag-filter-btn")
                .forEach(function (btn) {
                    const isAll = btn.dataset.tag === "";
                    const isActive = isAll ? activeTags.size === 0 : activeTags.has(btn.dataset.tag);
                    btn.classList.toggle("tag-filter-btn--active", isActive);
                    btn.setAttribute(
                        "aria-pressed",
                        isActive ? "true" : "false",
                    );
                });

            /* Sync URL so tag + search are shareable and bookmarkable */
            try {
                if (history.replaceState) {
                    const params = new URLSearchParams();
                    if (activeTags.size > 0) params.set("tags", Array.from(activeTags).join(","));
                    if (q) params.set("search", q);
                    const qs = params.toString();
                    history.replaceState(
                        null,
                        "",
                        window.location.pathname + (qs ? "?" + qs : ""),
                    );
                }
            } catch {}

            /* Clickable pills inside post cards */
            container
                .querySelectorAll(".blog-tag-pill--clickable")
                .forEach(function (pill) {
                    pill.classList.toggle(
                        "blog-tag-pill--active",
                        activeTags.has(pill.textContent),
                    );
                });
        };

        const openedWithFilters = window.location.search !== "";

        /** Clears search and topics, optionally selecting one topic. */
        function resetFilters(tag) {
            state.tags.clear();
            if (tag) state.tags.add(tag);
            state.query = "";
            state.page = 1;
            if (searchInput) searchInput.value = "";
            applyFilter();
        }

        /** The "no results" panel with popular topics. */
        function showEmptyState(query) {
            const image = document.createElement("img");
            image.src = "/src/images/elaina/error-404.webp";
            image.alt = "Elaina looking puzzled";
            const message = document.createElement("p");
            message.textContent = query ? "No posts found for “" + query + "”." : "No posts match these topics.";
            const clear = document.createElement("button");
            clear.type = "button";
            clear.className = "empty-clear";
            clear.textContent = "Clear filters";
            clear.addEventListener("click", function () { resetFilters(); });
            const hint = document.createElement("p");
            hint.className = "empty-hint";
            hint.textContent = "Or try a popular topic:";
            const topics = document.createElement("div");
            allTags.slice(0, 3).forEach(function (tag) {
                const button = document.createElement("button");
                button.type = "button";
                button.textContent = tag;
                button.addEventListener("click", function () { resetFilters(tag); });
                topics.append(button);
            });
            noResults.replaceChildren(image, message, clear, hint, topics);
        }

        /* ── Newest / oldest switch ───────────────────────────── */
        const resultsBar = document.createElement("div");
        resultsBar.className = "blog-results-bar";
        const sortBtn = document.createElement("button");
        sortBtn.type = "button";
        sortBtn.className = "blog-sort";
        let oldestFirst = false;
        const labelSort = () => { sortBtn.textContent = (oldestFirst ? "Oldest first" : "Newest first") + " ⇅"; };
        /** Switches between newest and oldest first. */
        function flipOrder() {
            oldestFirst = !oldestFirst;
            postCards.reverse();
            postCards.forEach((card) => container.insertBefore(card.el, noResults));
            labelSort();
        }
        labelSort();
        sortBtn.addEventListener("click", function () {
            flipOrder();
            state.page = 1;
            applyFilter();
        });
        resultsBar.append(countEl, sortBtn);
        filterBar.after(resultsBar);

        /* ── Initial render ───────────────────────────────────── */
        applyFilter();
        blogInitialRender = false;

        /* ── Save filter state when clicking a post link ─────── */
        container.addEventListener("click", function (e) {
            const a = e.target.closest("a.paper-name");
            if (a) {
                try {
                    sessionStorage.setItem(
                        "blogFilterState",
                        JSON.stringify({
                            tags: Array.from(state.tags),
                            query: state.query,
                            page: state.page,
                            oldestFirst: oldestFirst,
                        }),
                    );
                } catch {}
            }
        });

        /* ── Restore filter state when returning from a post ─── */
        try {
            const saved = sessionStorage.getItem("blogFilterState");
            // used once: drop it even when the address already carries filters
      sessionStorage.removeItem("blogFilterState");
      if (saved && !openedWithFilters) {
                const savedState = JSON.parse(saved);
                if (savedState.query) {
                    state.query = savedState.query;
                    if (searchInput) searchInput.value = savedState.query;
                }
                if (Array.isArray(savedState.tags)) savedState.tags.forEach(function (t) { state.tags.add(t); });
                if (savedState.page) state.page = savedState.page;
                if (savedState.oldestFirst) flipOrder();
                applyFilter();
            }
        } catch {}
    } catch {
        container.innerHTML =
            '<p style="color:#707070;font-family:Noto,sans-serif;font-size:16px;text-align:center;padding:40px 0;">Could not load posts.</p>';
    }
}
