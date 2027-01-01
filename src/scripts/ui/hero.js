/**
 * Homepage typewriter greeting and click-to-copy email.
 */

/* ── Typewriter effect for hero greeting + name ─────── */

(function typewriterHero() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var greetEl = document.getElementById('greeting-text');
  var nameEl  = document.querySelector('.my-name');
  if (!greetEl || !nameEl) return;

  var greetText = greetEl.textContent.trim();
  var nameText  = nameEl.textContent.trim();

  /* Reserve the exact height of .my-name before clearing so the layout
     does not jump when the large text has not yet been typed in.       */
  var reservedHeight = nameEl.offsetHeight;
  nameEl.style.minHeight = reservedHeight + 'px';

  /* Clear both elements */
  greetEl.textContent = '';
  nameEl.textContent  = '';

  /* ── Greeting cursor ── */
  var greetCursor = document.createElement('span');
  greetCursor.className = 'typewriter-cursor';
  greetCursor.setAttribute('aria-hidden', 'true');
  greetEl.appendChild(greetCursor);

  var i     = 0;
  var delay = 820;
  var speed = 48;

  setTimeout(function () {
    var greetInterval = setInterval(function () {
      if (i < greetText.length) {
        greetCursor.before(document.createTextNode(greetText[i]));
        i++;
      } else {
        clearInterval(greetInterval);

        /* ── Fade out greeting cursor, then start typing name ── */
        greetCursor.style.animation = 'tw-cursor-out 0.4s ease forwards';
        setTimeout(function () {
          if (greetCursor.parentElement) greetCursor.parentElement.removeChild(greetCursor);

          var nameCursor = document.createElement('span');
          nameCursor.className = 'typewriter-cursor typewriter-cursor--name';
          nameCursor.setAttribute('aria-hidden', 'true');
          nameEl.appendChild(nameCursor);

          var j         = 0;
          var nameSpeed = 55;

          var nameInterval = setInterval(function () {
            if (j < nameText.length) {
              nameCursor.before(document.createTextNode(nameText[j]));
              j++;
              /* Drop the reserved min-height as soon as the first character
                 appears — the real content now provides the height.        */
              if (j === 1) nameEl.style.minHeight = '';
            } else {
              clearInterval(nameInterval);
              nameEl.style.minHeight = '';

              /* Fade name cursor out after a pause */
              setTimeout(function () {
                nameCursor.style.animation = 'tw-cursor-out 0.5s ease forwards';
                setTimeout(function () {
                  if (nameCursor.parentElement) nameCursor.parentElement.removeChild(nameCursor);
                }, 500);
              }, 2200);
            }
          }, nameSpeed);
        }, 450);
      }
    }, speed);
  }, delay);
}());


/* ── Contact email copy button ──────────────────────── */

(function copyEmailSetup() {
  var copyEmail = document.querySelector('.copy-email');
  if (!copyEmail) return;
  copyEmail.addEventListener('click', function () {
    var email = copyEmail.firstChild.textContent.trim();

    /** Shows the short-lived "Copied!" tip. */
    function showCopied() {
      var tip = document.createElement('span');
      tip.className = 'copy-email-tip';
      tip.textContent = 'Copied!';
      copyEmail.appendChild(tip);
      setTimeout(function () {
        tip.style.opacity = '0';
        setTimeout(function () {
          if (tip.parentElement) tip.parentElement.removeChild(tip);
        }, 400);
      }, 1200);
    }

    copyText(email).then(showCopied, function () {});
  });
}());
