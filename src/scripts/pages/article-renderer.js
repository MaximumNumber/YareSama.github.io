/**
 * How article Markdown links and images become HTML.
 */

/** Makes text safe to place inside HTML or a quoted attribute. */
function escapeHtmlAttr(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

/** A marked.js renderer with external-link handling and captioned, sizeable images. */
function createArticleRenderer() {
    const markedRenderer = new marked.Renderer();

    markedRenderer.link = function (href, title, text) {
        let safeHref = href || "#";
        if (/^javascript:/i.test(safeHref)) safeHref = "#";
        const isExternal = /^https?:\/\//.test(safeHref);
        let attrs = 'href="' + escapeHtmlAttr(safeHref) + '"';
        if (title) attrs += ' title="' + escapeHtmlAttr(title) + '"';
        if (isExternal)
            attrs += ' target="_blank" rel="noopener noreferrer"';
        return "<a " + attrs + ">" + text + "</a>";
    };

    markedRenderer.image = function (href, title, alt) {
        let customWidth = null;
        let customHeight = null;
        let caption = alt || "";

        if (title) {
            const sizeMatch = title.match(
                /^(\d+)(?:x(\d+))?(?:\s+([\s\S]*))?$/,
            );
            if (sizeMatch) {
                customWidth = parseInt(sizeMatch[1], 10);
                if (sizeMatch[2]) customHeight = parseInt(sizeMatch[2], 10);
                caption = sizeMatch[3] ? sizeMatch[3].trim() : alt || "";
            } else {
                caption = title;
            }
        }

        let sizeStyle = "";
        if (customWidth) {
            sizeStyle =
                "width:" +
                customWidth +
                "px !important;min-width:0 !important;";
            if (customHeight)
                sizeStyle += "height:" + customHeight + "px !important;";
            else sizeStyle += "height:auto !important;";
        }

        let imgAttrs =
            'src="' +
            escapeHtmlAttr(href || "") +
            '" alt="' +
            escapeHtmlAttr(alt || "") +
            '" loading="lazy"';
        if (sizeStyle) imgAttrs += ' style="' + sizeStyle + '"';

        const figureStyle = customWidth
            ? ' style="width:' + customWidth + 'px"'
            : "";

        if (caption) {
            return (
                '<figure class="blog-figure"' +
                figureStyle +
                ">" +
                "<img " +
                imgAttrs +
                ' class="blog-figure-img' +
                (customWidth ? " blog-figure-img--custom" : "") +
                '"' +
                " onerror=\"this.parentElement.classList.add('blog-img-error')\">" +
                '<figcaption class="blog-figcaption">' +
                caption +
                "</figcaption>" +
                "</figure>"
            );
        }
        return (
            '<figure class="blog-figure"' +
            figureStyle +
            ">" +
            "<img " +
            imgAttrs +
            ' class="blog-figure-img' +
            (customWidth ? " blog-figure-img--custom" : "") +
            '"' +
            " onerror=\"this.parentElement.classList.add('blog-img-error')\">" +
            "</figure>"
        );
    };

    return markedRenderer;
}
