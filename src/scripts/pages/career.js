/**
 * Career timeline and homepage career cards.
 */

/** Last year in a period; "Present" sorts first. */
function parseEndYear(period) {
    if (/present/i.test(String(period || ""))) return 9999;
    const matches = String(period || "").match(/\d{4}/g);
    return matches ? parseInt(matches[matches.length - 1], 10) : 0;
}

/* ── Homepage — recent career ─────────────────────────── */

async function fetchHomepageCareer() {
    const container = document.getElementById("hp-career");
    if (!container) return;

    showSkeleton(container, "card", 2);

    try {
        const response = await fetch("/data/career.json", {
            cache: "default",
        });
        const data = await response.json();

        container.innerHTML = "";

        if (!data.length) {
            const p = document.createElement("p");
            p.style.cssText =
                "color:#707070;font-family:Raleway,sans-serif;font-size:16px;";
            p.textContent = "No career entries yet.";
            container.appendChild(p);
            return;
        }

data.sort(
            (a, b) => parseEndYear(b.period) - parseEndYear(a.period),
        );

        const frag = document.createDocumentFragment();
        data.slice(0, 2).forEach(function (entry) {
            const card = document.createElement("div");
            card.classList.add("recent-card", "career-recent-card");

            const inner = document.createElement("div");
            inner.classList.add("recent-card-inner");

            const iconWrap = document.createElement("div");
            iconWrap.classList.add("career-recent-icon");
            const icon = document.createElement("i");
            icon.classList.add(
                "fas",
                entry.type === "education"
                    ? "fa-graduation-cap"
                    : "fa-briefcase",
            );
            icon.setAttribute("aria-hidden", "true");
            iconWrap.appendChild(icon);

            const body = document.createElement("div");
            body.classList.add("recent-card-body");

            const title = document.createElement("span");
            title.classList.add("recent-card-title");
            title.textContent = entry.title;

            const meta = document.createElement("div");
            meta.classList.add("recent-card-meta");

            const periodSpan = document.createElement("span");
            periodSpan.classList.add("blog-date");
            periodSpan.textContent =
                entry.period +
                (entry.organization ? "  ·  " + entry.organization : "");
            meta.appendChild(periodSpan);

            (entry.tags || []).slice(0, 3).forEach(function (tag) {
                const pill = document.createElement("span");
                pill.classList.add("blog-tag-pill");
                pill.textContent = tag;
                meta.appendChild(pill);
            });

            const desc = document.createElement("p");
            desc.classList.add("recent-card-desc");
            desc.textContent = entry.description;

            body.appendChild(title);
            body.appendChild(meta);
            body.appendChild(desc);
            inner.appendChild(iconWrap);
            inner.appendChild(body);
            card.appendChild(inner);
            frag.appendChild(card);
        });
        container.appendChild(frag);
    } catch {
        container.innerHTML = "";
    }
}

/** Builds the education and experience timelines. */
async function fetchCareer() {
    const eduContainer = document.getElementById("careerEducationList");
    const expContainer = document.getElementById("careerExperienceList");
    if (!eduContainer && !expContainer) return;

    if (eduContainer) showSkeleton(eduContainer, "card", 1);
    if (expContainer) showSkeleton(expContainer, "card", 2);

    try {
        const response = await fetch("/data/career.json", {
            cache: "default",
        });
        const data = await response.json();

        if (eduContainer) eduContainer.innerHTML = "";
        if (expContainer) expContainer.innerHTML = "";

        const eduFrag = document.createDocumentFragment();
        const expFrag = document.createDocumentFragment();

        /** First year in a period such as "2018 — 2025". */
        function parseStartYear(period) {
            const m = String(period || "").match(/\d{4}/);
            return m ? parseInt(m[0], 10) : 0;
        }

const eduEntries = data
            .filter((e) => e.type === "education")
            .sort(
                (a, b) => parseStartYear(a.period) - parseStartYear(b.period),
            );
        const expEntries = data
            .filter((e) => e.type !== "education")
            .sort((a, b) => parseEndYear(b.period) - parseEndYear(a.period));
        const sorted = [...eduEntries, ...expEntries];

        sorted.forEach(function (entry) {
            const el = document.createElement("div");
            el.classList.add("career-entry");

            const period = document.createElement("div");
            period.classList.add("career-entry__period");
            period.textContent = entry.period;

            const content = document.createElement("div");
            content.classList.add("career-entry__content");

            const headerRow = document.createElement("div");
            headerRow.classList.add("career-entry__header");

            const titleEl = document.createElement("h3");
            titleEl.classList.add("career-entry__title");
            if (entry.url) {
                const titleLink = document.createElement("a");
                titleLink.href = entry.url;
                titleLink.target = "_blank";
                titleLink.rel = "noopener noreferrer";
                titleLink.textContent = entry.title;
                titleEl.appendChild(titleLink);
            } else {
                titleEl.textContent = entry.title;
            }

            headerRow.appendChild(titleEl);

            if (entry.location) {
                const locEl = document.createElement("span");
                locEl.classList.add("career-entry__location");
                locEl.innerHTML =
                    '<i class="fas fa-location-dot" aria-hidden="true"></i> ' +
                    entry.location;
                headerRow.appendChild(locEl);
            }

            content.appendChild(headerRow);

            if (entry.organization) {
                const orgEl = document.createElement("div");
                orgEl.classList.add("career-entry__org");
                orgEl.textContent = entry.organization;
                content.appendChild(orgEl);
            }

            if (entry.description) {
                const descEl = document.createElement("p");
                descEl.classList.add("career-entry__desc");
                descEl.textContent = entry.description;
                content.appendChild(descEl);
            }

            if (entry.tags && entry.tags.length) {
                const tagsEl = document.createElement("div");
                tagsEl.classList.add("career-entry__tags");
                entry.tags.forEach(function (tag) {
                    const pill = document.createElement("span");
                    pill.classList.add("blog-tag-pill");
                    pill.textContent = tag;
                    tagsEl.appendChild(pill);
                });
                content.appendChild(tagsEl);
            }

            el.appendChild(period);
            el.appendChild(content);

            if (entry.type === "education") {
                eduFrag.appendChild(el);
            } else {
                expFrag.appendChild(el);
            }
        });

        if (eduContainer) {
            if (!eduFrag.hasChildNodes()) {
                eduContainer.innerHTML =
                    '<p style="color:#707070;font-family:Raleway,sans-serif;font-size:16px;">No education entries.</p>';
            } else {
                eduContainer.appendChild(eduFrag);
            }
        }
        if (expContainer) {
            if (!expFrag.hasChildNodes()) {
                expContainer.innerHTML =
                    '<p style="color:#707070;font-family:Raleway,sans-serif;font-size:16px;">No experience entries.</p>';
            } else {
                expContainer.appendChild(expFrag);
            }
        }
    } catch {
        if (eduContainer) eduContainer.innerHTML = "";
        if (expContainer) expContainer.innerHTML = "";
    }
}
