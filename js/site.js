/* Vazkeft LLC / site script
   Vanilla JS, no dependencies. Progressive enhancement only: every page is
   fully readable without this file. Bump ?v= in each page when it changes. */
(function () {
  'use strict';
  window.VZK = true; // tells the head failsafe that this script loaded

  var root = document.documentElement;

  var reduceMQ = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function prefersReduced() {
    return !!(reduceMQ && reduceMQ.matches);
  }

  function each(list, fn) {
    Array.prototype.forEach.call(list, fn);
  }

  function onMediaChange(mq, fn) {
    if (!mq) return;
    if (mq.addEventListener) mq.addEventListener('change', fn);
    else if (mq.addListener) mq.addListener(fn);
  }

  /* ---------- footer year ---------- */
  each(document.querySelectorAll('[data-year]'), function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- header hairline once the page scrolls ---------- */
  var hdr = document.querySelector('.hdr');
  if (hdr) {
    var onScroll = function () {
      hdr.classList.toggle('is-scrolled', (window.pageYOffset || 0) > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- mobile navigation ---------- */
  var toggle = document.querySelector('[data-nav-toggle]');
  var nav = document.getElementById('nav');
  if (toggle && nav) {
    var toggleLabel = toggle.querySelector('.hdr__label');
    var mobileMQ = window.matchMedia ? window.matchMedia('(max-width: 900px)') : null;

    var isOpen = function () {
      return toggle.getAttribute('aria-expanded') === 'true';
    };

    var setOpen = function (open, returnFocus) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (toggleLabel) toggleLabel.textContent = open ? 'Close' : 'Menu';
      root.classList.toggle('nav-open', open);
      // make the covered page inert so screen readers stay inside the menu
      ['main', 'footer', '.skip'].forEach(function (s) {
        var el = document.querySelector(s);
        if (!el) return;
        if (open) el.setAttribute('inert', '');
        else el.removeAttribute('inert');
      });
      if (open) {
        var first = nav.querySelector('a');
        if (first) first.focus();
      } else if (returnFocus) {
        toggle.focus();
      }
    };

    toggle.addEventListener('click', function () {
      setOpen(!isOpen(), false);
    });

    document.addEventListener('keydown', function (e) {
      if (!isOpen()) return;
      if (e.key === 'Escape' || e.key === 'Esc') {
        setOpen(false, true);
        return;
      }
      if (e.key === 'Tab') {
        // keep focus inside the open menu (toggle + menu links)
        var items = [toggle].concat(Array.prototype.slice.call(nav.querySelectorAll('a')));
        var firstItem = items[0];
        var lastItem = items[items.length - 1];
        if (e.shiftKey && document.activeElement === firstItem) {
          e.preventDefault();
          lastItem.focus();
        } else if (!e.shiftKey && document.activeElement === lastItem) {
          e.preventDefault();
          firstItem.focus();
        }
      }
    });

    nav.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.closest && t.closest('a') && isOpen()) setOpen(false, false);
    });

    onMediaChange(mobileMQ, function () {
      if (mobileMQ && !mobileMQ.matches && isOpen()) setOpen(false, false);
    });
  }

  /* ---------- reveal on scroll ---------- */
  each(document.querySelectorAll('[data-stagger]'), function (group) {
    var n = 0;
    each(group.children, function (child) {
      if (child.hasAttribute('data-reveal')) {
        child.style.setProperty('--i', String(n));
        n += 1;
      }
    });
  });

  var revealables = document.querySelectorAll('[data-reveal]');
  var showAll = function () {
    each(revealables, function (el) {
      el.classList.add('is-in');
    });
  };

  if (!('IntersectionObserver' in window) || prefersReduced()) {
    showAll();
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        each(entries, function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0 }
    );
    each(revealables, function (el) {
      io.observe(el);
    });
    onMediaChange(reduceMQ, function () {
      if (prefersReduced()) showAll();
    });
  }

  /* ---------- hero: quiet topographic dot field ----------
     A sparse grid of dots. Dots that sit on slowly drifting contour lines of a
     smooth pseudo-terrain are brighter, so the field reads as a topographic
     map. Occasionally a single red marker fades in and out. Static frame when
     reduced motion is requested; paused when off-screen or the tab is hidden. */
  var canvas = document.querySelector('[data-field]');
  if (canvas && canvas.getContext) initField(canvas);

  function initField(cv) {
    var ctx = cv.getContext('2d');
    if (!ctx) return;

    var ALPHAS = [0.08, 0.16, 0.26, 0.38, 0.52, 0.68];
    var BUCKETS = ALPHAS.length;
    var w = 0;
    var h = 0;
    var gap = 28;
    var cols = 0;
    var rows = 0;
    var raf = 0;
    var last = 0;
    var inView = true;
    var signals = [];
    var buf = [];
    var counts = [];
    var start = now();
    var resizeTimer = 0;

    function now() {
      return window.performance && performance.now ? performance.now() : Date.now();
    }

    function terrain(x, y, t) {
      var dx = x - cols * 0.72;
      var dy = y - rows * 0.45;
      return (
        Math.sin(x * 0.13 + t * 0.05) * 0.9 +
        Math.sin(y * 0.17 - t * 0.04) * 0.8 +
        Math.sin(x * 0.07 + y * 0.09 + t * 0.03) * 1.1 +
        Math.sin(Math.sqrt(dx * dx + dy * dy) * 0.32 - t * 0.12) * 0.7
      );
    }

    function resize() {
      var r = cv.getBoundingClientRect();
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      gap = w < 700 ? 22 : w > 1800 ? 32 : 28;
      cols = Math.ceil(w / gap) + 1;
      rows = Math.ceil(h / gap) + 1;
      var size = cols * rows * 2;
      for (var b = 0; b < BUCKETS; b++) {
        buf[b] = new Float32Array(size);
        counts[b] = 0;
      }
      signals = [];
      draw(now());
    }

    function draw(ts) {
      var still = prefersReduced();
      var t = still ? 0 : (ts - start) / 1000;
      var b;
      var k;
      ctx.clearRect(0, 0, w, h);

      for (b = 0; b < BUCKETS; b++) counts[b] = 0;

      for (var j = 0; j < rows; j++) {
        var y = j * gap + gap / 2;
        for (var i = 0; i < cols; i++) {
          var v = terrain(i, j, t) * 1.1;
          var f = v - Math.floor(v);
          var line = 1 - Math.min(1, Math.abs(f - 0.5) / 0.15);
          b = line <= 0 ? 0 : 1 + Math.min(BUCKETS - 2, Math.floor(line * (BUCKETS - 1)));
          var arr = buf[b];
          arr[counts[b]++] = i * gap + gap / 2;
          arr[counts[b]++] = y;
        }
      }

      ctx.fillStyle = '#f4f3ef';
      for (b = 0; b < BUCKETS; b++) {
        if (!counts[b]) continue;
        ctx.globalAlpha = ALPHAS[b];
        ctx.beginPath();
        var a = buf[b];
        for (k = 0; k < counts[b]; k += 2) {
          ctx.rect(a[k] - 0.75, a[k + 1] - 0.75, 1.5, 1.5);
        }
        ctx.fill();
      }

      if (!still) {
        if (signals.length < 2 && Math.random() < 0.012) {
          signals.push({
            i: Math.floor(cols * (0.45 + Math.random() * 0.5)),
            j: Math.floor(rows * (0.1 + Math.random() * 0.75)),
            born: t,
            life: 4 + Math.random() * 3
          });
        }
        ctx.fillStyle = '#e50914';
        ctx.strokeStyle = '#e50914';
        ctx.lineWidth = 1;
        for (k = signals.length - 1; k >= 0; k--) {
          var s = signals[k];
          var age = (t - s.born) / s.life;
          if (age >= 1 || age < 0) {
            signals.splice(k, 1);
            continue;
          }
          var alpha = Math.sin(Math.PI * age);
          var sx = s.i * gap + gap / 2;
          var sy = s.j * gap + gap / 2;
          ctx.globalAlpha = alpha;
          ctx.fillRect(sx - 2, sy - 2, 4, 4);
          ctx.globalAlpha = alpha * 0.45;
          ctx.strokeRect(sx - 8.5, sy - 8.5, 17, 17);
        }
      }

      ctx.globalAlpha = 1;
    }

    function shouldRun() {
      return inView && !document.hidden && !prefersReduced();
    }

    function frame(ts) {
      raf = 0;
      if (!shouldRun()) return;
      if (ts - last >= 33) {
        last = ts;
        draw(ts);
      }
      raf = window.requestAnimationFrame(frame);
    }

    function schedule() {
      if (!raf && shouldRun()) raf = window.requestAnimationFrame(frame);
    }

    function stop() {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
    }

    resize();
    schedule();

    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else schedule();
    });

    onMediaChange(reduceMQ, function () {
      if (prefersReduced()) {
        stop();
        draw(now());
      } else {
        schedule();
      }
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView) schedule();
        else stop();
      }).observe(cv);
    }
  }
})();
