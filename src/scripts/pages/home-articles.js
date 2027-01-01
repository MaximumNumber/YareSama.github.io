/**
 * Article cards on the homepage.
 */

/** Shows the two newest articles on the homepage. */
async function fetchHomepageBlogs() {
    const container = document.getElementById("hp-blogs");
    if (!container) return;

    showSkeleton(container, "card", 2);

    try {
        const response = await fetch("/data/blogs.json", { cache: "default" });
        const data = await response.json();
        data.sort((a, b) => b.date.localeCompare(a.date));

        container.innerHTML = "";

        if (data.length === 0) {
            const p = document.createElement("p");
            p.style.cssText =
                "color:#707070;font-family:Noto,sans-serif;font-size:16px;";
            p.textContent = "No articles yet.";
            container.appendChild(p);
            return;
        }

        const frag = document.createDocumentFragment();
        data.slice(0, 2).forEach((post) => {
            const postUrl = getPostUrl(post.file.replace(/\.md$/, ""));
            const card = document.createElement("div");
            card.classList.add("recent-card");

            const inner = document.createElement("div");
            inner.classList.add("recent-card-inner");

            const thumbPlaceholder = document.createElement("div");
            thumbPlaceholder.classList.add(
                "recent-card-thumb",
                "blog-thumb-placeholder",
            );
            thumbPlaceholder.innerHTML =
                '<i class="fa-regular fa-newspaper" aria-hidden="true"></i>';

            const body = document.createElement("div");
            body.classList.add("recent-card-body");

            const titleLink = document.createElement("a");
            titleLink.classList.add("recent-card-title");
            titleLink.href = postUrl;
            titleLink.textContent = post.title;

            const meta = document.createElement("div");
            meta.classList.add("recent-card-meta");

            if (post.date) {
                const d = new Date(post.date + "T00:00:00");
                const dateSpan = document.createElement("span");
                dateSpan.classList.add("blog-date");
                dateSpan.textContent = formatDate(d);
                meta.appendChild(dateSpan);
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
                meta.appendChild(seriesPill);
            }

            (post.tags || []).forEach(function (tag) {
                const pill = document.createElement("span");
                pill.classList.add("blog-tag-pill");
                pill.textContent = tag;
                meta.appendChild(pill);
            });

            const rt = document.createElement("span");
            rt.classList.add("blog-reading-time");
            rt.textContent = post.readingTime
                ? post.readingTime + " min read"
                : "";
            meta.appendChild(rt);

            fetch("/data/blogs/" + post.file, { cache: "default" })
                .then(function (r) {
                    return r.text();
                })
                .then(function (md) {
                    rt.textContent = calcReadingTime(md) + " min read";
                    const imgSrc = extractFirstMdImage(md);
                    if (imgSrc) {
                        const thumb = document.createElement("img");
                        thumb.classList.add("recent-card-thumb");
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
            desc.classList.add("recent-card-desc");
            desc.textContent = post.description;

            body.appendChild(titleLink);
            body.appendChild(meta);
            body.appendChild(desc);
            inner.appendChild(thumbPlaceholder);
            inner.appendChild(body);
            card.appendChild(inner);
            frag.appendChild(card);
        });
        container.appendChild(frag);
    } catch {
        container.innerHTML = "";
    }
}
