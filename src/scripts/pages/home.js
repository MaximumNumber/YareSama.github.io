/**
 * Certificates carousel.
 */

async function fetchCertificates() {
    const container = document.getElementById("certificates-container");
    if (!container) return;

    try {
        const response = await fetch("/data/certificates.json", {
            cache: "no-cache",
        });
        const data = await response.json();

        const frag = document.createDocumentFragment();
        data.forEach(function (item) {
            const div = document.createElement("div");
            div.classList.add("child");

            const img = document.createElement("img");
            img.classList.add("child-img");
            img.src = item.imagePath;
            img.alt = item.imageAlt;
            img.loading = "lazy";

            const link = document.createElement("a");
            link.href = item.certificateUrl;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.classList.add("cert-link");
            link.textContent = item.title;

            div.appendChild(img);
            div.appendChild(link);
            frag.appendChild(div);
        });
        container.appendChild(frag);
    } catch {
        container.innerHTML = "";
    }
}
