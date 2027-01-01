/**
 * Renders a single article.
 */

async function fetchBlogPost() {
    const container = document.getElementById("blog-post-container");
    if (!container) return;

    container.innerHTML =
        '<div class="blog-post-wrapper" style="padding-top:120px;">' +
        '<div class="skeleton-paper" style="margin-bottom:20px;"><div class="skeleton-item sk-title" style="width:80%;height:32px;"></div></div>' +
        '<div class="skeleton-paper"><div class="skeleton-item sk-meta" style="width:40%;"></div>' +
        '<div class="skeleton-item sk-line"></div><div class="skeleton-item sk-line"></div>' +
        '<div class="skeleton-item sk-line"></div><div class="skeleton-item sk-line" style="width:60%;"></div></div>' +
        "</div>";

    const _skeletonStart = Date.now();
    const _MIN_SKELETON_MS = 600;

    /** Replaces the article with a message and a way back. */
    function showError(msg) {
        container.innerHTML =
            '<div class="blog-post-wrapper">' +
            '<a class="blog-back-link" href="/blogs">⟵ Back to Blog</a>' +
            '<p style="color:#707070;font-family:Noto,sans-serif;font-size:18px;margin-top:40px;">' +
            msg +
            "</p>" +
            "</div>";
    }

    const params = new URLSearchParams(window.location.search);
    let postFile = params.get("post");

    if (!postFile) {
        showError("No post specified.");
        return;
    }

    if (!postFile.endsWith(".md")) {
        postFile = postFile + ".md";
    }

    try {
        const markedRenderer = createArticleRenderer();

        const metaRes = fetch("/data/blogs.json", { cache: "default" });
        const contentRes = fetch("/data/blogs/" + postFile, {
            cache: "default",
        });
        const resolved = await Promise.all([metaRes, contentRes]);

        if (!resolved[1].ok) {
            showError("Post not found.");
            return;
        }

        const parsed = await Promise.all([
            resolved[0].json(),
            resolved[1].text(),
        ]);
        const posts = parsed[0];
        posts.sort((a, b) => b.date.localeCompare(a.date));
        const markdown = parsed[1];

        let meta =
            posts.find(function (p) {
                return p.file === postFile;
            }) || null;
        if (!meta) meta = {};

        /* ── Prev / Next post navigation (chronological) ─── */
        const postIndex = posts.findIndex(function (p) {
            return p.file === postFile;
        });
        const prevChronPost =
            postIndex < posts.length - 1 ? posts[postIndex + 1] : null; // older date
        const nextChronPost = postIndex > 0 ? posts[postIndex - 1] : null; // newer date

        if (meta.title) document.title = meta.title + " | Yare Sama";
        const canonical = document.querySelector('link[rel="canonical"]');
        if (canonical) canonical.href = "https://YareSama.github.io/blog-post?post=" + postFile.replace(/\.md$/, "");
        const description = document.querySelector('meta[name="description"]');
        if (description && meta.description) description.content = meta.description;

        let tagsHTML = "";
        if (meta.tags) {
            for (let j = 0; j < meta.tags.length; j++) {
                tagsHTML +=
                    '<a href="/blogs?tag=' +
                    encodeURIComponent(meta.tags[j]) +
                    '" class="blog-tag-pill">' +
                    meta.tags[j] +
                    "</a>";
            }
        }

        let dateHTML = "";
        if (meta.date) {
            const d = new Date(meta.date + "T00:00:00");
            dateHTML =
                '<span class="blog-post-date">' +
                formatDate(d) +
                "</span>";
        }

        const series = buildSeriesHTML(meta, posts, postFile);

        /* Pre-process footnotes then math before marked touches the text */
        const codeChunks = [];
        const guarded = markdown.replace(/(```|~~~)[\s\S]*?\1|`[^`\n]+`/g, function (chunk) {
            return "\u0002CODE" + (codeChunks.push(chunk) - 1) + "\u0003";
        });
        const fnResult = processFootnotes(guarded);
        const mathResult = extractMath(fnResult.processed);
        mathResult.out = mathResult.out.replace(/\u0002CODE(\d+)\u0003/g, function (_, i) {
            return codeChunks[+i];
        });

        let bodyHTML = marked.parse(mathResult.out, {
            renderer: markedRenderer,
        });

        /* Post-process: restore KaTeX, then append footnotes */
        bodyHTML = restoreMath(bodyHTML, mathResult.blocks, mathResult.spans);
        const footnotesHTML = buildFootnotesHTML(
            fnResult.defs,
            fnResult.usedLabels,
        );

        const readingMins = calcReadingTime(markdown);
        const readingTimeHTML =
            '<span class="blog-reading-time">' +
            readingMins +
            " min read</span>";

        const postNavHTML = buildPostNavHTML(prevChronPost, nextChronPost);

        const bmcHTML =
            '<div class="bmc-post-section">' +
            "<p>If you found this article helpful or enjoyable, consider supporting my work — it means a lot and helps me keep writing!</p>" +
            '<a class="bmc-post-btn" href="https://buymeacoffee.com/YareSama" target="_blank" rel="noopener noreferrer">' +
            '<i class="fa-solid fa-mug-hot"></i> Buy me a coffee' +
            "</a>" +
            "</div>";

        const shareURL = window.location.origin + "/p/" + new URLSearchParams(window.location.search).get("post").replace(/\.md$/, "");
        /* Make the address bar link the share page too, so a copied address has a preview. */
        setTimeout(function () {
            document.querySelectorAll('a[href]:not([href^="#"])').forEach(function (a) { a.href = a.href; });
            document.querySelectorAll("img[src]").forEach(function (img) { img.setAttribute("src", img.src); });
            history.replaceState(null, "", new URL(shareURL).pathname + location.hash);
        }, 1500);
        const twitterText = encodeURIComponent(
            (meta.title || "Blog post") + " \u2014 by @YareSama\n",
        );
        const twitterHref =
            "https://twitter.com/intent/tweet?text=" +
            twitterText +
            "&url=" +
            encodeURIComponent(shareURL);
        const linkedInHref =
            "https://www.linkedin.com/sharing/share-offsite/?url=" +
            encodeURIComponent(shareURL);
        const shareHTML =
            '<div class="post-share">' +
            '<span class="post-share-label">Share:</span>' +
            '<button class="post-share-btn" id="share-copy-link" type="button" aria-label="Copy link to clipboard">' +
            '<i class="fa-regular fa-copy"></i> Copy Link' +
            "</button>" +
            '<a class="post-share-btn" href="' +
            twitterHref +
            '" target="_blank" rel="noopener noreferrer" aria-label="Share on X">' +
            '<i class="fa-brands fa-x-twitter"></i> Share on X' +
            "</a>" +
            '<a class="post-share-btn post-share-btn--linkedin" href="' +
            linkedInHref +
            '" target="_blank" rel="noopener noreferrer" aria-label="Share on LinkedIn">' +
            '<i class="fa-brands fa-linkedin-in"></i> Share on LinkedIn' +
            "</a>" +
            "</div>";

        const _skeletonElapsed = Date.now() - _skeletonStart;
        const _skeletonRemaining = _MIN_SKELETON_MS - _skeletonElapsed;
        if (_skeletonRemaining > 0) {
            await new Promise(function (resolve) {
                setTimeout(resolve, _skeletonRemaining);
            });
        }

        /* Fade the skeleton out smoothly before swapping content */
        container.style.transition = "opacity 0.35s ease";
        container.style.opacity = "0";
        await new Promise(function (resolve) {
            setTimeout(resolve, 550);
        });
        container.style.transition = "";
        container.style.opacity = "";

        container.innerHTML =
            '<div class="blog-post-wrapper">' +
            '<a class="blog-back-link" href="/blogs">⟵ Back to Blog</a>' +
            series.banner +
            (meta.title
                ? '<h1 class="blog-post-title">' + meta.title + "</h1>"
                : "") +
            '<div class="blog-post-meta">' +
            dateHTML +
            (tagsHTML || readingTimeHTML
                ? '<div class="blog-post-tags">' +
                  tagsHTML +
                  readingTimeHTML +
                  "</div>"
                : "") +
            "</div>" +
            shareHTML +
            '<hr class="blog-divider">' +
            '<div class="blog-content">' +
            bodyHTML +
            footnotesHTML +
            "</div>" +
            series.footer +
            '<a class="blog-back-link blog-back-link--bottom" href="/blogs">⟵ Back to Blog</a>' +
            postNavHTML +
            bmcHTML +
            "</div>";

        container.style.animation =
            "pt-slide-up 0.6s cubic-bezier(0.22,1,0.36,1) 0.08s both";

        const copyLinkBtn = document.getElementById("share-copy-link");
        if (copyLinkBtn) {
            copyLinkBtn.addEventListener("click", function () {
                const doSuccess = function () {
                    copyLinkBtn.innerHTML =
                        '<i class="fa-solid fa-check"></i> Copied!';
                    copyLinkBtn.classList.add("copied");
                    setTimeout(function () {
                        copyLinkBtn.innerHTML =
                            '<i class="fa-regular fa-copy"></i> Copy Link';
                        copyLinkBtn.classList.remove("copied");
                    }, 2200);
                };
                copyText(shareURL).then(doSuccess, function () {});
            });
        }

        const firstH1 = container.querySelector(".blog-content h1:first-child");
        if (firstH1) firstH1.remove();

        addTableOfContents(container);
        decorateCodeBlocks();

        if (location.hash) {
            const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
            if (target) target.scrollIntoView();
        }
    } catch {
        showError("Could not load this post.");
    }
}
