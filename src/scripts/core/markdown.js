/**
 * Markdown pre/post-processing: reading time, math, footnotes, first image.
 */

/* ── Reading time calculator ──────────────────────────── */

function calcReadingTime(md) {
    const words = md
        .replace(/```[\s\S]*?```/g, "")
        .replace(/`[^`]*`/g, "")
        .replace(/!\[.*?\]\(.*?\)/g, "")
        .replace(/\[(.*?)\]\(.*?\)/g, "$1")
        .replace(/[#>*_~|]/g, "")
        .trim()
        .split(/\s+/)
        .filter(function (w) {
            return w.length > 0;
        });
    return Math.max(1, Math.ceil(words.length / 200));
}

/* ── Math (KaTeX) pre/post processing ───────────────────────
   Protects $...$ and $$...$$ from being mangled by marked.js
   by swapping them out for unique placeholders before parsing,
   then rendering them with KaTeX after.
   ─────────────────────────────────────────────────────────── */

function extractMath(md) {
    const blocks = [];
    const spans = [];

    /* Display math $$...$$ — may span multiple lines */
    let out = md.replace(/\$\$([\s\S]+?)\$\$/g, function (_, math) {
        const id = blocks.length;
        blocks.push(math);
        return "\n\n\u0002KBLOCK" + id + "\u0003\n\n";
    });

    /* Inline math $...$ — must not cross newlines, must not start with $ */
    out = out.replace(/\$(?!\s)((?:\\.|[^$\n\\])+?)(?<!\s)\$(?!\d)/g, function (_, math) {
        const id = spans.length;
        spans.push(math);
        return "\u0002KINLINE" + id + "\u0003";
    });

    return { out: out, blocks: blocks, spans: spans };
}

/** Puts rendered formulas back into the converted HTML. */
function restoreMath(html, blocks, spans) {
    const kt = typeof katex !== "undefined" ? katex : null;

    /** Renders one display formula. */
    function renderBlock(i) {
        if (!kt)
            return (
                '<pre class="math-fallback">$$' +
                (blocks[+i] || "") +
                "$$</pre>"
            );
        try {
            return (
                '<div class="math-display">' +
                kt.renderToString((blocks[+i] || "").trim(), {
                    displayMode: true,
                    throwOnError: false,
                }) +
                "</div>"
            );
        } catch {
            return blocks[+i] || "";
        }
    }

    /** Renders one inline formula. */
    function renderInline(i) {
        if (!kt) return "$" + (spans[+i] || "") + "$";
        try {
            return kt.renderToString((spans[+i] || "").trim(), {
                displayMode: false,
                throwOnError: false,
            });
        } catch {
            return spans[+i] || "";
        }
    }

    /* Display blocks may be wrapped in <p> by marked */
    html = html.replace(
        /<p>\s*\u0002KBLOCK(\d+)\u0003\s*<\/p>/g,
        function (_, i) {
            return renderBlock(i);
        },
    );
    html = html.replace(/\u0002KBLOCK(\d+)\u0003/g, function (_, i) {
        return renderBlock(i);
    });
    html = html.replace(/\u0002KINLINE(\d+)\u0003/g, function (_, i) {
        return renderInline(i);
    });

    return html;
}

/* ── Markdown footnotes preprocessing ────────────────────────
   Supports standard [^label] references and [^label]: def lines.
   ─────────────────────────────────────────────────────────── */

function processFootnotes(md) {
    const defs = {};
    const usedLabels = [];

    /* Strip and collect definitions — [^label]: text (at line start) */
    let out = md.replace(
        /^\[\^([^\]]+)\]:\s*(.+)$/gm,
        function (_, label, text) {
            defs[label] = text.trim();
            return "";
        },
    );

    /* Replace references — [^label] */
    out = out.replace(/\[\^([^\]]+)\]/g, function (_, label) {
        let idx = usedLabels.indexOf(label);
        if (idx === -1) {
            usedLabels.push(label);
            idx = usedLabels.length - 1;
        }
        const n = idx + 1;
        const seen = defs.__seen || (defs.__seen = {});
        const html = (
            '<sup><a href="#fn-' +
            label +
            '"' + (seen[label] ? '' : ' id="fnref-' + label + '"') + ' class="footnote-ref" aria-label="Footnote ' +
            n +
            '">[' +
            n +
            "]</a></sup>"
        );
        seen[label] = true;
        return html;
    });

    return { processed: out, defs: defs, usedLabels: usedLabels };
}

/** Builds the footnote list shown under an article. */
function buildFootnotesHTML(defs, usedLabels) {
    if (!usedLabels.length) return "";
    const items = usedLabels.map(function (label) {
        return (
            '<li id="fn-' +
            label +
            '" class="footnote-item">' +
            '<span class="footnote-text">' +
            (defs[label] || "") +
            "</span>" +
            '<a href="#fnref-' +
            label +
            '" class="footnote-back" title="Return to text">&#8617;</a>' +
            "</li>"
        );
    });
    return (
        '<section class="footnotes" aria-label="Footnotes">' +
        '<hr class="footnotes-rule">' +
        '<ol class="footnotes-list">' +
        items.join("") +
        "</ol>" +
        "</section>"
    );
}

/* ── First image extractor ────────────────────────────── */

function extractFirstMdImage(md) {
    const m = md.match(/!\[.*?\]\(([^\s)]+)/);
    return m ? m[1].trim() : null;
}
