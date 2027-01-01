/**
 * Section reveal, page transitions, menu, scrolling and reading progress.
 */

/* ── Scroll-entrance reveal — replaces AOS ───────────────── */

(function sectionReveal() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.07, rootMargin: '0px 0px -36px 0px' });
  document.querySelectorAll('.reveal-section').forEach(function (s) { obs.observe(s); });
}());

/* ── Page Transitions ─────────────────────────────────────────────────────── */

(function pageTransitions() {
  /** "/blogs.html?x" becomes "blogs"; the homepage becomes "index". */
  function getPageName(rawPath) {
    return (rawPath || '')
      .split('?')[0]
      .replace(/\.html$/, '')
      .split('/')
      .pop() || 'index';
  }

  /* Exit — intercept internal, cross-page link clicks */
  document.addEventListener(
    'click',
    function (e) {
      var a = e.target.closest('a[href]');
      if (!a) return;

      var href = a.getAttribute('href') || '';

      /* Skip: modified clicks, new tabs, downloads and other origins. Same-site
         links written as full addresses still get the transition. */
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.hasAttribute('download')) return;
    if (
        a.target === '_blank' ||
        new URL(a.href, window.location.href).origin !== window.location.origin ||
        href === ''
      ) return;

      /* Skip: pure hash fragment links (e.g. #contact) */
      if (href.startsWith('#')) return;

      /* Skip: same-page navigation (e.g. projects.html#top-projects while on /projects) */
      var curPage  = getPageName(window.location.pathname);
      var linkPage = getPageName(href.split('#')[0]);
      if (!linkPage || linkPage === curPage) return;

      /* Trigger exit fade, then navigate */
      e.preventDefault();
      document.body.style.opacity = '0';
      var dest = href;
      setTimeout(function () {
        window.location.href = dest;
      }, 540);
    },
    true /* capture phase — runs before any bubble listeners */
  );

  /* bfcache — restore visibility when user hits back/forward */
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      document.body.style.opacity = '';
      document.body.classList.add('page-loaded');
    }
  });

  /* Entry — per-page reveal strategy, keyed on <body id="..."> */
  var bodyId = document.body.id;

  if (bodyId === "top-post") {
    /*
     * Blog post: the blog-post-container innerHTML is set synchronously
     * by the page scripts (skeleton), but the browser has not yet painted it.
     * Wait one animation frame so the skeleton is visible before fading in.
     */
    requestAnimationFrame(function () {
      document.body.classList.add("page-loaded");
    });
  } else {
    /*
     * Home  (no body id)  — hero text + avatar are static HTML, visible immediately.
     * Projects             — headings are static; async cards start with skeletons.
     * Publications / Blog  — headings are static; async list starts with skeletons.
     * Reveal synchronously: the content is already rendered in the HTML, no need to wait.
     */
    document.body.classList.add("page-loaded");
  }
}());

/* ── Clean URL normalization ─────────────────────────── */

(function cleanUrl() {
  if (!history || !history.replaceState) return;

  try {
    var url = new URL(window.location.href);

    if (url.pathname.endsWith('.html')) {
      url.pathname = url.pathname.replace(/\.html$/, '');
    }

    if (url.searchParams.has('post')) {
      var postVal = url.searchParams.get('post') || '';
      if (postVal.endsWith('.md')) {
        url.searchParams.set('post', postVal.replace(/\.md$/, ''));
      }
    }

    var newUrl =
      url.pathname +
      (url.search ? '?' + url.searchParams.toString() : '') +
      url.hash;
    history.replaceState(null, '', newUrl);
  } catch (err) {
    console.warn('cleanUrl error', err);
  }
})();

/* ── Active nav highlighting ─────────────────────────── */

(function setActiveNav() {
  var rawPage = window.location.pathname.split('/').pop() || '';
  var page = rawPage || 'index';
  if (page.endsWith('.html')) {
    page = page.slice(0, -5);
  }

  if (page === 'index' || page === '') {
    var contactLink = document.querySelector('.nav-link[href="#contact"]');

    var contactSection = document.getElementById('contact');
    if (contactSection && contactLink) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            document.querySelectorAll('.nav-link').forEach(function (l) {
              l.classList.remove('nav-active');
            });
            contactLink.classList.add('nav-active');
          } else {
            contactLink.classList.remove('nav-active');
          }
        });
      }, { threshold: 0.15 });
      observer.observe(contactSection);
    }
  } else {
    document.querySelectorAll('.nav-link').forEach(function (link) {
      var href = link.getAttribute('href') || '';
      if (href.startsWith('#')) return;
      var linkFile =
        href.split('#')[0].split('/').pop().replace('.html', '') || 'index';
      var isOnBlogPost = page === 'blog-post' && linkFile === 'blogs';
      if (page === linkFile || isOnBlogPost) {
        link.classList.add('nav-active');
      }
    });
  }
})();

/* ── Mobile navigation — hamburger toggle ─────────────── */

(function mobileNav() {
  var hamburger = document.querySelector('.hamburger');
  var links     = document.querySelector('.links');
  if (!hamburger || !links) return;

  /** Opens or closes the phone menu. */
  function mobileMenu() {
    hamburger.classList.toggle('active');
    links.classList.toggle('active');
    hamburger.setAttribute('aria-expanded', hamburger.classList.contains('active') ? 'true' : 'false');
  }

  /** Closes the phone menu. */
  function closeMenu() {
    hamburger.classList.remove('active');
    links.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
  }

  hamburger.addEventListener('click', mobileMenu);
  hamburger.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); mobileMenu(); }
  });

  document.querySelectorAll('.nav-link').forEach(function (n) { n.addEventListener('click', closeMenu); });

  document.addEventListener('click', function (e) {
    if (
      links.classList.contains('active') &&
      !hamburger.contains(e.target) &&
      !links.contains(e.target)
    ) {
      closeMenu();
    }
  });
}());

/* ── Scroll behavior — nav hide/show + back-to-top ───── */

(function scrollBehavior() {
  var nav      = document.getElementById('nav');
  var arrowBac = document.querySelector('.arrow-bac');

  if (arrowBac) {
    arrowBac.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (!nav) return;

  var prevScroll = window.pageYOffset;
  window.addEventListener('scroll', function () {
    var currentScroll = window.pageYOffset;

    var menuOpen = nav.querySelector('.links.active');
    if (menuOpen || currentScroll === 0 || prevScroll > currentScroll) {
      nav.style.top = '0';
    } else {
      nav.style.top = '-90px';
    }
    prevScroll = currentScroll;

    if (currentScroll > 50) {
      nav.classList.add('nav--scrolled');
    } else {
      nav.classList.remove('nav--scrolled');
    }

    if (arrowBac) {
      if (currentScroll > 300) {
        arrowBac.classList.add('visible');
      } else {
        arrowBac.classList.remove('visible');
      }
    }
  }, { passive: true });
}());

/* ── Reading progress bar ─────────────────────────────── */

(function readProgress() {
  var bar = document.getElementById('read-progress');
  if (!bar) return;
  /** Sets the bar width from the scroll position. */
  function update() {
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    var pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    bar.style.width = pct + '%';
    bar.setAttribute('aria-valuenow', Math.round(pct));
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
}());
