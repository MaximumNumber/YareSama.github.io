/**
 * One publication entry, used on the homepage and the publications page.
 */

/** Writes the author list, marking equal contributors and the site owner. */
function renderAuthors(info, paper) {
    const equal = paper.equalContrib || [];
    info.textContent = "";
    String(paper.other || "").split(",").map(function (n) { return n.trim(); }).forEach(function (name, i) {
        if (i) info.append(", ");
        const span = document.createElement("span");
        span.textContent = name + (equal.includes(name) ? "*" : "");
        if (name === "Mohammed Khalil") span.style.cssText = "color:#ae6de3;font-weight:bold;";
        info.append(span);
    });
    if (equal.length) info.append(" (* equal contribution)");
}

/** Builds one publication card (homepage and publications page). */
function createPublicationCard(paper) {
            const paperUrl = paper.url || "#";
            const div = document.createElement("div");
            div.classList.add("paper");

            /* ── Title ── */
            const h3 = document.createElement("h3");
            const a = document.createElement("a");
            a.classList.add("paper-name");
            a.href = paperUrl;
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            a.textContent = paper.name;
            h3.appendChild(a);
            div.appendChild(h3);

            /* ── Meta row: date · tag · citation badge ── */
            const metaRow = document.createElement("div");
            metaRow.classList.add("paper-meta-row");
            if (paper.date) {
                const d = new Date(paper.date + "T00:00:00");
                const dateSpan = document.createElement("span");
                dateSpan.classList.add("blog-date");
                dateSpan.textContent = formatDate(d);
                metaRow.appendChild(dateSpan);
            }
            if (paper.tag) {
                const tag = document.createElement("span");
                tag.classList.add("blog-tag-pill");
                tag.textContent = paper.tag;
                metaRow.appendChild(tag);
            }
            if (typeof paper.citations === "number") {
                const citeBadge = document.createElement("span");
                citeBadge.classList.add("pub-citation-badge");
                const count = paper.citations;
                const countStr =
                    count >= 1000
                        ? "+" + (count / 1000).toFixed(1) + "k"
                        : count;
                citeBadge.innerHTML =
                    '<i class="fa-solid fa-quote-left" aria-hidden="true"></i> ' +
                    countStr +
                    "\u00a0" +
                    (count === 1 ? "citation" : "citations");
                metaRow.appendChild(citeBadge);
            }
            div.appendChild(metaRow);

            /* ── Authors ── */
            const info = document.createElement("p");
            info.classList.add("paper-info");
            renderAuthors(info, paper);
            div.appendChild(info);

            /* ── Footer: abstract toggle + cite button ── */
            const footer = document.createElement("div");
            footer.classList.add("paper-footer");

            if (paper.abstract) {
                const abstractBody = document.createElement("p");
                abstractBody.classList.add("paper-abstract-body");
                abstractBody.textContent = paper.abstract;
                abstractBody.hidden = true;

                const abstractBtn = document.createElement("button");
                abstractBtn.type = "button";
                abstractBtn.classList.add("paper-abstract-btn");
                abstractBtn.setAttribute("aria-expanded", "false");
                abstractBtn.setAttribute(
                    "aria-label",
                    "Toggle abstract for " + paper.name,
                );
                abstractBtn.innerHTML =
                    '<i class="fa-solid fa-book-open" aria-hidden="true"></i> Abstract <span class="paper-abstract-chevron" aria-hidden="true">\u25be</span>';
                abstractBtn.addEventListener("click", function () {
                    const isOpen = !abstractBody.hidden;
                    abstractBody.hidden = isOpen;
                    abstractBtn.setAttribute("aria-expanded", String(!isOpen));
                    abstractBtn.classList.toggle(
                        "paper-abstract-btn--open",
                        !isOpen,
                    );
                });

                footer.appendChild(abstractBtn);
                div.appendChild(footer);
                div.appendChild(abstractBody);
            } else {
                div.appendChild(footer);
            }

            if (paper.bibtex) {
                const citeBtn = document.createElement("button");
                citeBtn.type = "button";
                citeBtn.classList.add("paper-cite-btn");
                citeBtn.innerHTML =
                    '<i class="fa-solid fa-quote-right" aria-hidden="true"></i> Cite';
                citeBtn.setAttribute(
                    "aria-label",
                    "Show BibTeX for " + paper.name,
                );
                citeBtn.addEventListener("click", function () {
                    openBibtexModal(paper.bibtex, paper.name);
                });
                footer.appendChild(citeBtn);
            }

            return div;
}
