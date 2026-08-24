/**
 * theme.js — Maki Coffee Co.
 * Phase 5: Responsive polish, animations, and interactive enhancements.
 *
 * WHAT'S IN HERE:
 * 1. Scroll-triggered fade-in animations (IntersectionObserver)
 * 2. Header scroll state (transparent → solid when scrolling)
 * 3. Add-to-Cart AJAX feedback (button state, success flash)
 * 4. Smooth scroll for anchor links
 * 5. Mobile nav toggle (for future hamburger menu)
 *
 * WHY NO FRAMEWORKS:
 * Shopify themes run on every page. Keeping JS vanilla (no React/Vue)
 * means faster load times and no build step required. For a theme this
 * size, vanilla JS is the right choice.
 */

(function () {
  'use strict';

  /* ================================================================
   * 1. SCROLL-TRIGGERED FADE-IN ANIMATIONS
   * Uses IntersectionObserver — fires a callback when an element
   * enters the viewport. Much more performant than scroll event listeners.
   *
   * HOW TO USE: Add class="reveal" to any element you want to animate.
   * It will be invisible on load and fade + slide up when it enters view.
   * ================================================================ */

  function initRevealAnimations() {
    // Add the CSS for reveal animations once
    var style = document.createElement('style');
    style.textContent = [
      '.reveal {',
      '  opacity: 0;',
      '  transform: translateY(24px);',
      '  transition: opacity 0.6s ease, transform 0.6s ease;',
      '}',
      '.reveal.is-visible {',
      '  opacity: 1;',
      '  transform: translateY(0);',
      '}',
      /* Staggered children — each child delays by 0.1s × its index */
      '.reveal-stagger > * {',
      '  opacity: 0;',
      '  transform: translateY(20px);',
      '  transition: opacity 0.5s ease, transform 0.5s ease;',
      '}',
      '.reveal-stagger.is-visible > *:nth-child(1)  { opacity: 1; transform: none; transition-delay: 0.05s; }',
      '.reveal-stagger.is-visible > *:nth-child(2)  { opacity: 1; transform: none; transition-delay: 0.15s; }',
      '.reveal-stagger.is-visible > *:nth-child(3)  { opacity: 1; transform: none; transition-delay: 0.25s; }',
      '.reveal-stagger.is-visible > *:nth-child(4)  { opacity: 1; transform: none; transition-delay: 0.35s; }',
      '.reveal-stagger.is-visible > *:nth-child(5)  { opacity: 1; transform: none; transition-delay: 0.45s; }',
      '.reveal-stagger.is-visible > *:nth-child(6)  { opacity: 1; transform: none; transition-delay: 0.55s; }',
      '.reveal-stagger.is-visible > *:nth-child(n+7) { opacity: 1; transform: none; transition-delay: 0.55s; }',
    ].join('\n');
    document.head.appendChild(style);

    // Select everything that should animate on scroll
    var targets = document.querySelectorAll('.reveal, .reveal-stagger');
    if (!targets.length) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          // Once visible, stop watching — no need to re-trigger
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,      // Trigger when 10% of the element is visible
      rootMargin: '0px 0px -40px 0px'  // Slight offset so it triggers a bit before the edge
    });

    targets.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* Apply reveal classes to key section elements automatically */
  function applyRevealClasses() {
    var selectors = [
      '.featured-products__header',
      '.featured-products__grid',
      '.our-story__content',
      '.our-story__media',
      '.why-coffee__header',
      '.why-coffee__grid',
      '.newsletter__inner',
      '.collection-page__header',
      '.product-page__info',
    ];

    selectors.forEach(function (sel) {
      var el = document.querySelector(sel);
      if (!el) return;

      // Grids get staggered children animation
      if (sel.indexOf('__grid') > -1) {
        el.classList.add('reveal-stagger');
      } else {
        el.classList.add('reveal');
      }
    });
  }


  /* ================================================================
   * 2. HEADER SCROLL STATE
   * Adds .scrolled to the header after 50px of scrolling.
   * Defined here as a fallback — header.liquid also has inline JS,
   * but this global version handles edge cases (e.g. page is already
   * scrolled on load from a hash link).
   * ================================================================ */

  function initHeaderScroll() {
    var header = document.getElementById('site-header');
    if (!header) return;

    function update() {
      header.classList.toggle('scrolled', window.scrollY > 50);
    }

    window.addEventListener('scroll', update, { passive: true });
    update();
  }


  /* ================================================================
   * 3. ADD-TO-CART AJAX FEEDBACK
   * Intercepts ATC form submissions and gives visual feedback
   * (button state change + cart count update) without a full page reload.
   *
   * Shopify's Cart API: POST /cart/add.js returns JSON with the added item.
   * GET /cart.js returns the full cart object including item_count.
   * ================================================================ */

  function initATCFeedback() {
    document.addEventListener('submit', function (e) {
      // Only intercept forms that are adding to cart
      var form = e.target.closest('form[action="/cart/add"], .product-card__atc-form, #product-form');
      if (!form) return;

      // Don't intercept the full product form — it may need variant validation
      if (form.id === 'product-form') return;

      e.preventDefault();

      var btn = form.querySelector('[type="submit"]');
      if (!btn) return;

      var originalText = btn.textContent;
      btn.textContent = 'Adding…';
      btn.disabled = true;

      var formData = new FormData(form);

      fetch('/cart/add.js', {
        method: 'POST',
        body: formData,
        headers: { 'X-Requested-With': 'XMLHttpRequest' }
      })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (data.status) {
            // Error from Shopify (e.g. sold out)
            btn.textContent = data.description || 'Error';
            btn.classList.add('btn--error');
            setTimeout(function () {
              btn.textContent = originalText;
              btn.disabled = false;
              btn.classList.remove('btn--error');
            }, 2500);
            return;
          }

          btn.textContent = '✓ Added!';
          btn.classList.add('btn--success');

          // Update cart count badge in header
          updateCartCount();

          setTimeout(function () {
            btn.textContent = originalText;
            btn.disabled = false;
            btn.classList.remove('btn--success');
          }, 2000);
        })
        .catch(function () {
          btn.textContent = 'Try again';
          btn.disabled = false;
          setTimeout(function () { btn.textContent = originalText; }, 2000);
        });
    });

    // Inject feedback button state styles
    var style = document.createElement('style');
    style.textContent = [
      '.btn--success { background-color: #2D6A4F !important; }',
      '.btn--error   { background-color: #c0392b !important; }',
    ].join('\n');
    document.head.appendChild(style);
  }

  function updateCartCount() {
    fetch('/cart.js', { headers: { 'X-Requested-With': 'XMLHttpRequest' } })
      .then(function (r) { return r.json(); })
      .then(function (cart) {
        var badge = document.querySelector('.site-header__cart-count');
        if (!badge) {
          // Badge doesn't exist yet — create it if cart is non-empty
          if (cart.item_count > 0) {
            var cartLink = document.querySelector('.site-header__cart');
            if (cartLink) {
              var newBadge = document.createElement('span');
              newBadge.className = 'site-header__cart-count';
              newBadge.setAttribute('aria-hidden', 'true');
              newBadge.textContent = cart.item_count;
              cartLink.appendChild(newBadge);
            }
          }
        } else {
          if (cart.item_count > 0) {
            badge.textContent = cart.item_count;
            badge.style.display = '';
          } else {
            badge.style.display = 'none';
          }
        }
      });
  }


  /* ================================================================
   * 4. SMOOTH SCROLL FOR ANCHOR LINKS
   * Intercepts clicks on links like href="#section-id" and scrolls
   * smoothly instead of jumping. Accounts for the sticky header height.
   * ================================================================ */

  function initSmoothScroll() {
    document.addEventListener('click', function (e) {
      var link = e.target.closest('a[href^="#"]');
      if (!link) return;

      var targetId = link.getAttribute('href').slice(1);
      if (!targetId) return;

      var target = document.getElementById(targetId);
      if (!target) return;

      e.preventDefault();

      var headerHeight = (document.getElementById('site-header') || {}).offsetHeight || 0;
      var top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 16;

      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  }


  /* ================================================================
   * 5. MOBILE NAV TOGGLE (stub — ready for hamburger menu)
   * Currently the mobile nav hides via CSS (display: none at < 768px).
   * This prepares the JS side for when you add a hamburger button.
   * ================================================================ */

  function initMobileNav() {
    var toggle = document.querySelector('[data-nav-toggle]');
    var nav    = document.querySelector('.site-header__nav');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    // Close nav when a link is clicked
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        if (toggle) toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }


  /* ================================================================
   * INIT — Run everything after the DOM is ready
   * ================================================================ */

  function init() {
    applyRevealClasses();
    initRevealAnimations();
    initHeaderScroll();
    initATCFeedback();
    initSmoothScroll();
    initMobileNav();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
