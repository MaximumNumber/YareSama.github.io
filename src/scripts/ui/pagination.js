/**
 * Numbered page buttons shared by the blog and publications lists.
 */

/** Redraws the buttons in paginationEl; showPage(number) is called on a click. */
function renderPagination(paginationEl, container, totalItems, perPage, currentPage, showPage) {
    paginationEl.innerHTML = "";
    const totalPages = Math.ceil(totalItems / perPage);
    if (totalPages <= 1) return;

    /** Fades the list out, then shows the chosen page. */
    function goToPage(pg) {
        container.classList.add("paper-div--fading");
        setTimeout(function () {
            showPage(pg);
                        window.scrollTo({ top: 0, behavior: "smooth" });
            requestAnimationFrame(function () {
                container.classList.remove("paper-div--fading");
            });
        }, 200);
    }

    /** One numbered page button. */
    function makePgNum(pg) {
        const btn = document.createElement("button");
        btn.type = "button";
        const isActive = pg === currentPage;
        btn.className =
            "blog-pg-btn" + (isActive ? " blog-pg-btn--active" : "");
        btn.textContent = pg;
        btn.setAttribute("aria-label", "Page " + pg);
        if (isActive) btn.setAttribute("aria-current", "page");
        if (!isActive)
            btn.addEventListener("click", function () {
                goToPage(pg);
            });
        return btn;
    }

    /** The gap marker between page numbers. */
    function makeEllipsis() {
        const s = document.createElement("span");
        s.className = "blog-pg-ellipsis";
        s.textContent = "…";
        s.setAttribute("aria-hidden", "true");
        return s;
    }

    /* ── Prev ── */
    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className =
        "blog-pg-btn blog-pg-btn--arrow" +
        (currentPage === 1 ? " blog-pg-btn--disabled" : "");
    prevBtn.disabled = currentPage === 1;
    prevBtn.setAttribute("aria-label", "Previous page");
    prevBtn.innerHTML =
        '<i class="fa-solid fa-chevron-left" aria-hidden="true"></i><span>Prev</span>';
    if (currentPage > 1)
        prevBtn.addEventListener("click", function () {
            goToPage(currentPage - 1);
        });
    paginationEl.appendChild(prevBtn);

    /* ── Page numbers: always show 5 numbered buttons + ellipsis ── *
     *  Pattern:  1  …  cur-1  cur  cur+1  …  N
     *  Short (≤5 pages): show all numbers, no ellipsis              */
    if (totalPages <= 5) {
        for (let i = 1; i <= totalPages; i++)
            paginationEl.appendChild(makePgNum(i));
    } else {
        /* Window of 3 around current, plus always-visible first/last */
        const winStart = Math.max(2, currentPage - 1);
        const winEnd = Math.min(totalPages - 1, currentPage + 1);

        paginationEl.appendChild(makePgNum(1));

        if (winStart > 2) paginationEl.appendChild(makeEllipsis());

        for (let i = winStart; i <= winEnd; i++)
            paginationEl.appendChild(makePgNum(i));

        if (winEnd < totalPages - 1)
            paginationEl.appendChild(makeEllipsis());

        paginationEl.appendChild(makePgNum(totalPages));
    }

    /* ── Next ── */
    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className =
        "blog-pg-btn blog-pg-btn--arrow" +
        (currentPage === totalPages ? " blog-pg-btn--disabled" : "");
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.setAttribute("aria-label", "Next page");
    nextBtn.innerHTML =
        '<span>Next</span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i>';
    if (currentPage < totalPages)
        nextBtn.addEventListener("click", function () {
            goToPage(currentPage + 1);
        });
    paginationEl.appendChild(nextBtn);
}
