/**
 * The "Cite" dialog with its copy button.
 */

/** Creates the dialog once, on first use. */
function ensureBibtexModal() {
    if (document.getElementById("bibtex-modal")) return;

    const overlay = document.createElement("div");
    overlay.id = "bibtex-modal";
    overlay.className = "bibtex-modal-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "BibTeX citation");
    overlay.setAttribute("hidden", "");

    overlay.innerHTML =
        '<div class="bibtex-modal-box">' +
        '<button class="bibtex-modal-close" aria-label="Close" type="button">\u2715</button>' +
        '<h3 class="bibtex-modal-title">\u2726 Cite this paper</h3>' +
        '<textarea class="bibtex-modal-textarea" readonly spellcheck="false" aria-label="BibTeX entry"></textarea>' +
        '<div class="bibtex-modal-actions">' +
        '<button class="bibtex-modal-copy" type="button"><i class="fa-regular fa-copy" aria-hidden="true"></i> Copy BibTeX</button>' +
        "</div></div>";

    document.body.appendChild(overlay);

    const closeBtn = overlay.querySelector(".bibtex-modal-close");
    const textarea = overlay.querySelector(".bibtex-modal-textarea");
    const copyBtn = overlay.querySelector(".bibtex-modal-copy");

    /** Closes the dialog and returns focus. */
    function closeModal() {
        if (overlay.opener) overlay.opener.focus();
        overlay.setAttribute("hidden", "");
        overlay.classList.remove("bibtex-modal--open");
    }

    closeBtn.addEventListener("click", closeModal);
    overlay.addEventListener("click", function (e) {
        if (e.target === overlay) closeModal();
    });
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && !overlay.hasAttribute("hidden")) closeModal();
    });

    copyBtn.addEventListener("click", function () {
        const text = textarea.value;
        const doSuccess = function () {
            copyBtn.innerHTML =
                '<i class="fa-solid fa-check" aria-hidden="true"></i> Copied!';
            copyBtn.classList.add("copied");
            setTimeout(function () {
                copyBtn.innerHTML =
                    '<i class="fa-regular fa-copy" aria-hidden="true"></i> Copy BibTeX';
                copyBtn.classList.remove("copied");
            }, 2200);
        };
        copyText(text).then(doSuccess, function () {});
    });
}

/** Opens the citation dialog with the given BibTeX text. */
function openBibtexModal(bibtex, title) {
    ensureBibtexModal();
    const overlay = document.getElementById("bibtex-modal");
    const textarea = overlay.querySelector(".bibtex-modal-textarea");
    const copyBtn = overlay.querySelector(".bibtex-modal-copy");
    const titleEl = overlay.querySelector(".bibtex-modal-title");

    overlay.opener = document.activeElement;
    textarea.value = bibtex;
    if (titleEl && title) titleEl.textContent = "\u2726 " + title;
    copyBtn.innerHTML =
        '<i class="fa-regular fa-copy" aria-hidden="true"></i> Copy BibTeX';
    copyBtn.classList.remove("copied");
    overlay.removeAttribute("hidden");
    overlay.classList.add("bibtex-modal--open");
    setTimeout(function () {
        textarea.focus();
        textarea.select();
    }, 60);
}
