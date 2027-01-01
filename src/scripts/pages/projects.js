/**
 * Featured projects, other projects and datasets.
 */

async function fetchProjects() {
    const grid = document.getElementById("projects-container");
    if (!grid) return;

    try {
        const response = await fetch("/data/projects.json", { cache: "no-cache" });
        const data = await response.json();
        const projectsCount = document.getElementById("count-projects");
        const datasetTotal = data.filter((entry) => entry.type === "Dataset").length;
        if (projectsCount) projectsCount.textContent = data.length - datasetTotal;
        const datasetsCount = document.getElementById("count-datasets");
        if (datasetsCount) datasetsCount.textContent = datasetTotal;

        const cards = data.map(createProjectCard);
        grid.append(...cards);
        setupProjectTags(data, cards);
    } catch {
        grid.innerHTML = '<p class="pg-error">Could not load projects.</p>';
    }
}

/** An element with a class and, optionally, text. */
function projectElement(tag, className, text) {
    const element = document.createElement(tag);
    element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

/** Where an entry is hosted, read from its link so it can never disagree with it. */
function sourceOf(url) {
    return new URL(url, location.href).hostname === "huggingface.co" ? "Huggingface" : "Github";
}

/** One grid card; the title link covers the whole card. */
function createProjectCard(entry) {
    const isDataset = entry.type === "Dataset";
    const card = projectElement("article", "pg-card");
    const head = projectElement("div", "pg-card__head");
    const kind = projectElement("span", "pg-card__kind");
    const icon = projectElement("i", isDataset ? "fa-solid fa-database" : "fa-solid fa-code");
    icon.setAttribute("aria-hidden", "true");
    kind.append(icon, projectElement("span", "", entry.type));
    head.append(kind, projectElement("span", "pg-card__category", entry.tags.filter((t) => t !== "Datasets").join(" · ")));

    const link = projectElement("a", "pg-card__title", entry.title);
    link.href = entry.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    const title = projectElement("h3", "");
    title.append(link);
    card.append(head, title, projectElement("p", "pg-card__text", entry.container));

    if (entry.cover) {
        const cover = projectElement("img", "pg-card__cover");
        cover.src = entry.cover;
        cover.alt = "";
        cover.loading = "lazy";
        cover.addEventListener("error", () => cover.remove());
        card.append(cover);
    }
    if (entry.imageAlt) {
        const tech = projectElement("ul", "pg-card__tech");
        tech.setAttribute("aria-label", "Built with");
        entry.imageAlt.split(/[,/]/).forEach((name) => tech.append(projectElement("li", "", name.trim())));
        card.append(tech);
    }

    const links = projectElement("div", "mp-card__links pg-card__links");
    const source = sourceOf(entry.url);
    links.append(createProjectButton(source, entry.url), createProjectButton("Explore", entry.url));
    card.append(links);
    return card;
}

/** Category pills above the grid, the results line and "Show all". */
function setupProjectTags(projects, cards) {
    const bar = document.getElementById("project-tags");
    const status = document.getElementById("project-status");
    const more = document.getElementById("project-more");
    if (!bar || !status || !more) return;
    const FIRST = 9;
    let tag = "";
    let showAll = false;

    /** Applies the selected category and "Show all" to the grid. */
    function apply() {
        let matches = 0;
        projects.forEach((project, i) => {
            const match = !tag || project.tags.includes(tag);
            if (match) matches++;
            cards[i].hidden = !match || (!showAll && matches > FIRST);
        });
        status.textContent = `Showing ${showAll ? matches : Math.min(FIRST, matches)} of ${matches}`;
        if (tag) {
            const clear = projectElement("button", "pg-clear", "Clear filters");
            clear.type = "button";
            clear.addEventListener("click", () => {
                tag = "";
                showAll = false;
                apply();
            });
            status.append(" · ", clear);
        }
        more.hidden = matches <= FIRST;
        more.textContent = showAll ? "Show fewer" : `Show all ${matches}`;
        more.setAttribute("aria-expanded", String(showAll));
        bar.querySelectorAll("button").forEach((button) => {
            button.setAttribute("aria-pressed", String(button.dataset.tag === tag));
        });
    }

    const counts = new Map();
    projects.forEach((p) => p.tags.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)));
    [["", projects.length], ...[...counts].sort((a, b) => b[1] - a[1])].forEach(([name, count]) => {
        const button = projectElement("button", "pg-tag", name || "All");
        button.type = "button";
        button.dataset.tag = name;
        button.dataset.count = count;
        button.addEventListener("click", () => {
            tag = name;
            showAll = false;
            apply();
        });
        bar.append(button);
    });
    more.addEventListener("click", () => {
        showAll = !showAll;
        apply();
        if (!showAll) bar.scrollIntoView({ block: "center" });
    });
    apply();
}

/** Icon and style for each kind of project button. */
const PROJECT_BUTTONS = {
    "Github": { icon: "fab fa-github", style: "mp-card__link" },
    "Huggingface": { icon: "icon-hugging-face", style: "mp-card__link" },
    "Explore": { icon: "fas fa-arrow-up-right-from-square", style: "mp-card__link mp-card__link--ext" },
};

/** A project button, used by the main projects and by the grid cards. */
function createProjectButton(label, url) {
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = PROJECT_BUTTONS[label].style;
    const icon = document.createElement("i");
    icon.className = PROJECT_BUTTONS[label].icon;
    icon.setAttribute("aria-hidden", "true");
    link.append(icon, " " + label);
    return link;
}

/** Builds the large featured project cards. */
async function fetchFeaturedProjects() {
    const container = document.getElementById("featuredProjects");
    if (!container) return;

    try {
        const response = await fetch("/data/featured-projects.json", {
            cache: "no-cache",
        });
        const data = await response.json();
        const featuredCount = document.getElementById("count-featured");
        if (featuredCount) featuredCount.textContent = data.length;

        if (data.length === 0) {
            container.innerHTML =
                '<p style="text-align:center;color:#7a7694;font-family:Raleway,sans-serif;font-size:16px;margin:60px 0;">No featured projects yet.</p>';
            return;
        }

        const frag = document.createDocumentFragment();
        data.forEach((project, index) => {
            const card = document.createElement("div");
            card.className =
                "mp-card" + (index % 2 !== 0 ? " mp-card--alt" : "");

            const imgWrap = document.createElement("div");
            imgWrap.className = "mp-card__img-wrap";

            const img = document.createElement("img");
            img.className = "mp-card__img";
            img.src = project.image;
            img.alt = project.imageAlt;
            img.loading = "lazy";

            imgWrap.appendChild(img);

            const body = document.createElement("div");
            body.className = "mp-card__body";

            const title = document.createElement("h2");
            title.className = "mp-card__title";
            title.textContent = project.title;

            const desc = document.createElement("p");
            desc.className = "mp-card__desc";
            desc.textContent = project.description;

            const stack = document.createElement("div");
            stack.className = "mp-card__stack";
            const stackImg = document.createElement("img");
            stackImg.src = project.frameworks;
            stackImg.alt = project.frameworksAlt;
            stackImg.style.maxWidth = project.frameworksWidth || "";
            stackImg.loading = "lazy";
            stack.appendChild(stackImg);

            const links = document.createElement("div");
            links.className = "mp-card__links";

            links.appendChild(createProjectButton(sourceOf(project.githubUrl), project.githubUrl));
            links.appendChild(createProjectButton("Explore", project.externalUrl));

            body.appendChild(title);
            body.appendChild(desc);
            body.appendChild(stack);
            body.appendChild(links);

            card.appendChild(imgWrap);
            card.appendChild(body);

            frag.appendChild(card);
        });
        container.appendChild(frag);
    } catch {
        container.innerHTML =
            '<p style="text-align:center;color:#7a7694;font-family:Raleway,sans-serif;font-size:16px;margin:60px 0;">Could not load featured projects.</p>';
    }
}


/** Shows two featured projects on the homepage. */
async function fetchHomepageProjects() {
    const container = document.getElementById("hp-projects");
    if (!container) return;

    showSkeleton(container, "card", 2);

    try {
        const response = await fetch("/data/featured-projects.json", {
            cache: "no-cache",
        });
        const data = await response.json();

        container.innerHTML = "";

        const frag = document.createDocumentFragment();
        data.slice(0, 2).forEach((project) => {
            const card = document.createElement("div");
            card.classList.add("recent-card");

            const inner = document.createElement("div");
            inner.classList.add("recent-card-inner");

            const thumb = document.createElement("img");
            thumb.src = project.image;
            thumb.alt = project.imageAlt;
            thumb.classList.add("recent-card-thumb");
            thumb.loading = "lazy";
            thumb.onerror = function () {
                thumb.style.display = "none";
            };

            const body = document.createElement("div");
            body.classList.add("recent-card-body");

            const titleLink = document.createElement("a");
            titleLink.classList.add("recent-card-title");
            titleLink.href = project.githubUrl;
            titleLink.target = "_blank";
            titleLink.rel = "noopener noreferrer";
            titleLink.textContent = project.title;

            const meta = document.createElement("div");
            meta.classList.add("recent-card-meta");

            (project.frameworksAlt || "")
                .split(",")
                .map(function (l) {
                    return l.trim();
                })
                .filter(Boolean)
                .forEach(function (lang) {
                    const pill = document.createElement("span");
                    pill.classList.add("blog-tag-pill");
                    pill.textContent = lang;
                    meta.appendChild(pill);
                });

            const desc = document.createElement("p");
            desc.classList.add("recent-card-desc");
            desc.textContent = project.description;

            body.appendChild(titleLink);
            body.appendChild(meta);
            body.appendChild(desc);
            inner.appendChild(thumb);
            inner.appendChild(body);
            card.appendChild(inner);
            frag.appendChild(card);
        });
        container.appendChild(frag);
    } catch {
        container.innerHTML = "";
    }
}
