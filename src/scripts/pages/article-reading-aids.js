/**
 * Table of contents, syntax highlighting and copy buttons for an open article.
 */

/** Adds the sidebar and phone contents menus when there are two or more headings. */
/* ── Floating Table of Contents sidebar ───────────────── */
function addTableOfContents(container) {
    const content = container.querySelector(".blog-content");
    if (!content) return;
    const headings = content.querySelectorAll("h2, h3");
    if (headings.length < 2) return;

    headings.forEach(function (h, i) {
        if (!h.id) {
            h.id = "toc-heading-" + i;
        }
    });

    const tocItems = Array.from(headings)
        .map(function (h) {
            const isSub = h.tagName === "H3";
            return (
                '<a class="blog-toc-item' +
                (isSub ? " blog-toc-item--sub" : "") +
                '" href="#' +
                h.id +
                '">' +
                escapeHtmlAttr(h.textContent) +
                "</a>"
            );
        })
        .join("");

    const toc = document.createElement("nav");
    toc.className = "blog-toc-sidebar";
    toc.setAttribute("aria-label", "Table of contents");
    toc.innerHTML =
        '<p class="blog-toc-title">\u2726 Contents</p>' + tocItems;

    const wrapper = container.querySelector(".blog-post-wrapper");
    if (wrapper) {
        const layout = document.createElement("div");
        layout.className = "blog-post-layout";
        container.insertBefore(layout, wrapper);
        layout.appendChild(toc);
        layout.appendChild(wrapper);
    }

    const menu = document.createElement("details");
    menu.className = "toc-mobile";
    menu.innerHTML = "<summary>✦ Contents</summary><nav aria-label=\"Table of contents\">" + tocItems + "</nav>";
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) menu.open = false; });
    content.before(menu);

    const observer = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                const id = entry.target.id;
                const link = toc.querySelector('a[href="#' + id + '"]');
                if (!link) return;
                if (entry.isIntersecting) {
                    toc.querySelectorAll(".blog-toc-item").forEach(
                        function (l) {
                            l.classList.remove("blog-toc-item--active");
                        },
                    );
                    link.classList.add("blog-toc-item--active");
                    var target =
                        link.offsetTop -
                        toc.clientHeight / 2 +
                        link.clientHeight / 2;
                    toc.scrollTo({
                        top: Math.max(0, target),
                        behavior: "smooth",
                    });
                }
            });
        },
        { rootMargin: "-10% 0px -80% 0px", threshold: 0 },
    );

    headings.forEach(function (h) {
        observer.observe(h);
    });
}

/** Highlights code, labels its language and adds a copy button. */
function decorateCodeBlocks() {
    /* ── Highlight + language badge — single pass ───────────────── */
    const langDisplayNames = {
        python: "Python",
        javascript: "JavaScript",
        js: "JavaScript",
        typescript: "TypeScript",
        ts: "TypeScript",
        bash: "Bash",
        shell: "Shell",
        sh: "Shell",
        zsh: "Zsh",
        json: "JSON",
        html: "HTML",
        css: "CSS",
        scss: "SCSS",
        sql: "SQL",
        java: "Java",
        cpp: "C++",
        "c++": "C++",
        c: "C",
        rust: "Rust",
        go: "Go",
        ruby: "Ruby",
        php: "PHP",
        swift: "Swift",
        kotlin: "Kotlin",
        r: "R",
        yaml: "YAML",
        toml: "TOML",
        xml: "XML",
        markdown: "Markdown",
        dockerfile: "Dockerfile",
        makefile: "Makefile",
        lua: "Lua",
        perl: "Perl",
        scala: "Scala",
        haskell: "Haskell",
        julia: "Julia",
        matlab: "MATLAB",
        powershell: "PowerShell",
        plaintext: "Text",
        text: "Text",
    };

    document
        .querySelectorAll(".blog-content pre code")
        .forEach(function (block) {
            hljs.highlightElement(block);

            let lang = null;
            block.classList.forEach(function (cls) {
                if (cls.startsWith("language-")) lang = cls.slice(9);
            });
            if (!lang && block.result && block.result.language) {
                lang = block.result.language;
            }
            if (!lang) return;
            const lower = lang.toLowerCase();
            if (lower === "plaintext" || lower === "text") return;
            const display =
                langDisplayNames[lower] ||
                lang.charAt(0).toUpperCase() + lang.slice(1);
            const badge = document.createElement("span");
            badge.className = "code-lang-badge";
            badge.textContent = display;
            const pre = block.parentElement;
            pre.classList.add("has-lang-badge");
            pre.insertBefore(badge, pre.firstChild);
        });

    document.querySelectorAll(".blog-content pre").forEach(function (pre) {
        const btn = document.createElement("button");
        btn.className = "copy-code-btn";
        btn.setAttribute("aria-label", "Copy code");
        btn.innerHTML = '<i class="fa-regular fa-copy"></i>';
        btn.addEventListener("click", function () {
            const code = pre.querySelector("code");
            const text = code ? code.innerText : pre.innerText;
            const doSuccess = function () {
                btn.innerHTML = '<i class="fa-solid fa-check"></i>';
                btn.classList.add("copied");
                setTimeout(function () {
                    btn.innerHTML = '<i class="fa-regular fa-copy"></i>';
                    btn.classList.remove("copied");
                }, 2000);
            };
            copyText(text).then(doSuccess, function () {});
        });

        pre.appendChild(btn);
    });
}
