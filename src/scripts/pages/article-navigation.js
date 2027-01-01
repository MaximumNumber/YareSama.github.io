/**
 * Series banner and previous/next links shown around an article.
 */

/** Returns the series banner and footer links, both empty for a standalone article. */
function buildSeriesHTML(meta, posts, postFile) {
    /* ── Series banner + prev/next navigation ──────────── */
    let seriesBannerHTML = "";
    let seriesFooterHTML = "";
    if (meta.series && meta.series.name) {
        const seriesPosts = posts
            .filter(function (p) {
                return p.series && p.series.name === meta.series.name;
            })
            .sort(function (a, b) {
                return a.series.part - b.series.part;
            });

        const currentIdx = seriesPosts.findIndex(function (p) {
            return p.file === postFile;
        });
        const prevPost =
            currentIdx > 0 ? seriesPosts[currentIdx - 1] : null;
        const nextPost =
            currentIdx < seriesPosts.length - 1
                ? seriesPosts[currentIdx + 1]
                : null;

        const badgeLabel =
            "Part " +
            meta.series.part +
            " of " +
            meta.series.total +
            " \u00b7 " +
            meta.series.name;

        const prevLink = prevPost
            ? '<a class="series-nav-link series-nav-prev" href="' +
              getPostUrl(prevPost.file.replace(/\.md$/, "")) +
              '">' +
              '<i class="fa-solid fa-arrow-left" aria-hidden="true"></i>' +
              '<span class="series-nav-label"><span class="series-nav-hint">Previous</span>' +
              '<span class="series-nav-title">' +
              prevPost.title +
              "</span></span>" +
              "</a>"
            : '<span class="series-nav-link series-nav-prev series-nav-link--empty"></span>';

        const nextLink = nextPost
            ? '<a class="series-nav-link series-nav-next" href="' +
              getPostUrl(nextPost.file.replace(/\.md$/, "")) +
              '">' +
              '<span class="series-nav-label"><span class="series-nav-hint">Next</span>' +
              '<span class="series-nav-title">' +
              nextPost.title +
              "</span></span>" +
              '<i class="fa-solid fa-arrow-right" aria-hidden="true"></i>' +
              "</a>"
            : '<span class="series-nav-link series-nav-next series-nav-link--empty"></span>';

        const tocLabel =
            "All " + seriesPosts.length + " parts in this series";

        const tocItemsHTML = seriesPosts
            .map(function (p) {
                const isCurrent = p.file === postFile;
                return (
                    '<a href="' +
                    getPostUrl(p.file.replace(/\.md$/, "")) +
                    '" class="series-toc-item' +
                    (isCurrent ? " series-toc-item--active" : "") +
                    '">' +
                    '<span class="series-toc-num">' +
                    p.series.part +
                    "</span>" +
                    '<span class="series-toc-title">' +
                    p.title +
                    "</span>" +
                    "</a>"
                );
            })
            .join("");

        seriesBannerHTML =
            '<div class="series-banner">' +
            '<div class="series-banner-badge">' +
            '<i class="fa-solid fa-layer-group" aria-hidden="true"></i>' +
            "<span>" +
            badgeLabel +
            "</span>" +
            "</div>" +
            '<details class="series-toc-details">' +
            '<summary class="series-toc-summary">' +
            '<i class="fa-solid fa-list-ul" aria-hidden="true"></i>' +
            tocLabel +
            '<i class="fa-solid fa-chevron-down series-toc-chevron" aria-hidden="true"></i>' +
            "</summary>" +
            '<div class="series-toc">' +
            tocItemsHTML +
            "</div>" +
            "</details>" +
            "</div>";

        seriesFooterHTML = '<div class="series-nav-footer">' + prevLink + nextLink + "</div>";
    }

    return { banner: seriesBannerHTML, footer: seriesFooterHTML };
}

/** Returns the "Other Articles" links to the older and newer post. */
function buildPostNavHTML(prevChronPost, nextChronPost) {
    /* ── Prev / Next post nav HTML ───────────────────── */
    let postNavHTML = "";
    if (prevChronPost || nextChronPost) {
        const navLabel =
            '<p class="post-nav-section-label"><i class="fa-solid fa-compass" aria-hidden="true"></i> Other Articles</p>';
        postNavHTML =
            navLabel +
            '<nav class="post-nav" aria-label="Post navigation">';
        if (prevChronPost) {
            postNavHTML +=
                '<a class="post-nav-link post-nav-prev" href="' +
                getPostUrl(prevChronPost.file.replace(/\.md$/, "")) +
                '">' +
                '<span class="post-nav-hint"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i> Previous Post</span>' +
                '<span class="post-nav-title">' +
                prevChronPost.title +
                "</span>" +
                "</a>";
        } else {
            postNavHTML +=
                '<span class="post-nav-link post-nav-prev post-nav-link--empty"></span>';
        }
        if (nextChronPost) {
            postNavHTML +=
                '<a class="post-nav-link post-nav-next" href="' +
                getPostUrl(nextChronPost.file.replace(/\.md$/, "")) +
                '">' +
                '<span class="post-nav-hint">Next Post <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>' +
                '<span class="post-nav-title">' +
                nextChronPost.title +
                "</span>" +
                "</a>";
        } else {
            postNavHTML +=
                '<span class="post-nav-link post-nav-next post-nav-link--empty"></span>';
        }
        postNavHTML += "</nav>";
    }

    return postNavHTML;
}
