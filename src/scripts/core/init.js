/**
 * Footer social links, current-page marker and page start-up. Load last.
 */

async function fetchSocial() {
    const container = document.getElementById("socialLinks");
    if (!container) return;

    try {
        const response = await fetch("/data/social.json", {
            cache: "no-cache",
        });
        const data = await response.json();

        const frag = document.createDocumentFragment();
        data.forEach((item) => {
            const link = document.createElement("a");
            link.href = item.url;
            if (item.target) {
                link.target = item.target;
                link.rel = "noopener noreferrer";
            }
            link.classList.add("img-bac");
            if (item.alt) {
                link.title = item.alt;
                link.setAttribute("aria-label", item.alt);
            }

            const img = document.createElement("img");
            img.classList.add("icon");
            img.src = item.icon;
            img.alt = item.alt;
            img.loading = "lazy";

            link.appendChild(img);
            frag.appendChild(link);
        });
        container.appendChild(frag);
    } catch {}
}

/** Marks the menu link of the page being viewed. */
function markCurrentNav() {
    const current =
        window.location.pathname.replace(/\.html$/, "").replace(/^\//, "") ||
        "index";
    const section = current === "blog-post" ? "blogs" : current;
    document.querySelectorAll(".nav-link").forEach(function (link) {
        const href = link.getAttribute("href");
        if (!href) return;
        const page = href.replace(/^\//, "").replace(/\.html$/, "");
        if (page === section) {
            link.setAttribute("aria-current", "page");
        }
    });
}

/** Runs only the loaders that the current page needs. */
(function init() {
    markCurrentNav();
    const isHome = !!document.getElementById("hp-projects");
    const isProjects = !!document.getElementById("featuredProjects");
    const isPubs = !!document.getElementById("paperList");
    const isBlogs = !!document.getElementById("blogList");
    const isBlogPost = !!document.getElementById("blog-post-container");
    const isCareer = !!document.getElementById("careerEducationList");

    fetchSocial().catch(function () {});

    if (isHome) {
        Promise.all([
            fetchCertificates(),
            fetchHomepageProjects(),
            fetchHomepagePublications(),
            fetchHomepageBlogs(),
            fetchHomepageCareer(),
        ]);
    }

    if (isProjects) {
        Promise.all([
            fetchFeaturedProjects().catch(function () {}),
            fetchProjects().catch(function () {}),
            
        ]);
    }

    if (isPubs) { fetchPublications(); fetchPubStats(); }
    if (isBlogs) fetchBlogs();
    if (isBlogPost) fetchBlogPost();
    if (isCareer) fetchCareer();
})();
