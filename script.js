(function () {
  'use strict';

  var navbar = document.getElementById('navbar');
  var hamburger = document.getElementById('hamburger');
  var navLinks = document.getElementById('navLinks');
  var backToTop = document.getElementById('backToTop');
  var cookieBanner = document.getElementById('cookieBanner');
  var cookieAccept = document.getElementById('cookieAccept');
  var cookieReject = document.getElementById('cookieReject');
  var cookieSettings = document.getElementById('cookieSettings');

  function getCookieChoice() {
    try { return localStorage.getItem('apollo-cookie-consent'); } catch (error) { return null; }
  }

  function loadVercelAnalytics() {
    if (document.querySelector('script[data-apollo-vercel-analytics]')) return;
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    var analyticsScript = document.createElement('script');
    analyticsScript.defer = true;
    analyticsScript.src = '/_vercel/insights/script.js';
    analyticsScript.setAttribute('data-apollo-vercel-analytics', 'true');
    document.head.appendChild(analyticsScript);
  }

  function updateCookieChoice(choice) {
    var analyticsWasLoaded = Boolean(document.querySelector('script[data-apollo-google-analytics], script[data-apollo-vercel-analytics]'));
    try { localStorage.setItem('apollo-cookie-consent', choice); } catch (error) {}
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: choice === 'accepted' ? 'granted' : 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
    }
    if (choice === 'accepted') {
      if (typeof window.enableApolloGoogleAnalytics === 'function') window.enableApolloGoogleAnalytics();
      loadVercelAnalytics();
    }
    if (cookieBanner) cookieBanner.hidden = true;
    if (choice === 'rejected' && analyticsWasLoaded) window.location.reload();
  }

  if (getCookieChoice() === 'accepted') loadVercelAnalytics();
  if (cookieBanner && !getCookieChoice()) cookieBanner.hidden = false;
  if (cookieAccept) cookieAccept.addEventListener('click', function () { updateCookieChoice('accepted'); });
  if (cookieReject) cookieReject.addEventListener('click', function () { updateCookieChoice('rejected'); });
  if (cookieSettings) cookieSettings.addEventListener('click', function () {
    if (cookieBanner) cookieBanner.hidden = false;
  });

  function trackEvent(name, parameters) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, parameters || {});
    }
  }

  document.querySelectorAll('a[href^="tel:"]').forEach(function (link) {
    link.addEventListener('click', function () {
      trackEvent('phone_click', { link_location: link.className || 'website' });
    });
  });

  document.querySelectorAll('a[href="#contact"]').forEach(function (link) {
    link.addEventListener('click', function () {
      trackEvent('start_project_click', { link_text: link.textContent.trim() });
    });
  });

  function updateNavigation() {
    var isScrolled = window.scrollY > 44;
    if (navbar) navbar.classList.toggle('scrolled', isScrolled);
    if (backToTop) backToTop.classList.toggle('visible', window.scrollY > 700);
  }

  window.addEventListener('scroll', updateNavigation, { passive: true });
  updateNavigation();

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', function () {
      var isOpen = navLinks.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', String(isOpen));
      hamburger.textContent = isOpen ? 'Close' : 'Menu';
      document.body.classList.toggle('menu-open', isOpen);
    });

    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.textContent = 'Menu';
        document.body.classList.remove('menu-open');
      });
    });
  }

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  var servicePanels = Array.prototype.slice.call(document.querySelectorAll('.service-panel'));
  servicePanels.forEach(function (panel) {
    function activate() {
      servicePanels.forEach(function (item) { item.classList.remove('active'); });
      panel.classList.add('active');
    }
    panel.addEventListener('mouseenter', activate);
    panel.addEventListener('focus', activate);
    panel.addEventListener('click', activate);
  });

  var reviewSlides = Array.prototype.slice.call(document.querySelectorAll('.review-slide'));
  var reviewIndex = 0;

  function showReview(nextIndex) {
    if (!reviewSlides.length) return;
    reviewIndex = (nextIndex + reviewSlides.length) % reviewSlides.length;
    reviewSlides.forEach(function (slide, index) {
      slide.classList.toggle('active', index === reviewIndex);
    });
  }

  var reviewNext = document.querySelector('[data-review-next]');
  var reviewPrev = document.querySelector('[data-review-prev]');
  if (reviewNext) reviewNext.addEventListener('click', function () { showReview(reviewIndex + 1); });
  if (reviewPrev) reviewPrev.addEventListener('click', function () { showReview(reviewIndex - 1); });

  document.querySelectorAll('[data-progress-story]').forEach(function (story) {
    var track = story.querySelector('[data-progress-track]');
    var steps = track ? Array.prototype.slice.call(track.querySelectorAll('.repair-step')) : [];
    var prevButtons = Array.prototype.slice.call(story.querySelectorAll('[data-progress-prev]'));
    var nextButtons = Array.prototype.slice.call(story.querySelectorAll('[data-progress-next]'));
    var current = story.querySelector('[data-progress-current]');

    steps.forEach(function (step) {
      var image = step.querySelector('img');
      var figure = step.querySelector('figure');
      if (image && figure) figure.style.setProperty('--gallery-bg', 'url("' + image.getAttribute('src') + '")');
    });

    function currentIndex() {
      if (!track || !steps.length) return 0;
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) return steps.length - 1;
      var trackLeft = track.getBoundingClientRect().left;
      var nearest = 0;
      var nearestDistance = Infinity;
      steps.forEach(function (step, index) {
        var distance = Math.abs(step.getBoundingClientRect().left - trackLeft);
        if (distance < nearestDistance) {
          nearest = index;
          nearestDistance = distance;
        }
      });
      return nearest;
    }

    function updateControls() {
      var index = currentIndex();
      if (current) current.textContent = String(index + 1).padStart(2, '0');
      steps.forEach(function (step, stepIndex) { step.classList.toggle('active', stepIndex === index); });
      prevButtons.forEach(function (button) { button.disabled = index === 0; });
      nextButtons.forEach(function (button) { button.disabled = index === steps.length - 1; });
    }

    function goToStep(offset) {
      var target = steps[currentIndex() + offset];
      if (target && track) {
        var paddingLeft = parseFloat(window.getComputedStyle(track).paddingLeft) || 0;
        track.scrollTo({ left: target.offsetLeft - paddingLeft, behavior: 'smooth' });
      }
    }

    if (track) {
      track.addEventListener('scroll', updateControls, { passive: true });
      track.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowRight') { event.preventDefault(); goToStep(1); }
        if (event.key === 'ArrowLeft') { event.preventDefault(); goToStep(-1); }
      });
      updateControls();
    }
    prevButtons.forEach(function (button) { button.addEventListener('click', function () { goToStep(-1); }); });
    nextButtons.forEach(function (button) { button.addEventListener('click', function () { goToStep(1); }); });
  });

  var form = document.getElementById('contactForm');
  var success = document.getElementById('formSuccess');

  function showError(field, message) {
    field.classList.add('error');
    var error = document.getElementById(field.id + 'Error');
    if (error) error.textContent = message;
  }

  function clearError(field) {
    field.classList.remove('error');
    var error = document.getElementById(field.id + 'Error');
    if (error) error.textContent = '';
  }

  function validateForm() {
    var name = document.getElementById('name');
    var phone = document.getElementById('phone');
    var email = document.getElementById('email');
    var valid = true;

    if (!name.value.trim() || name.value.trim().length < 2) {
      showError(name, 'Please enter your name.');
      valid = false;
    }
    if (!phone.value.trim() || !/[\d\s\-().+]{7,}/.test(phone.value.trim())) {
      showError(phone, 'Please enter a valid phone number.');
      valid = false;
    }
    if (!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      showError(email, 'Please enter a valid email address.');
      valid = false;
    }
    return valid;
  }

  if (form) {
    form.querySelectorAll('input, select, textarea').forEach(function (field) {
      field.addEventListener('input', function () { clearError(field); });
    });

    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      if (!validateForm()) return;

      var button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      button.textContent = 'Sending your request';
      if (success) {
        success.classList.remove('visible', 'error');
      }

      try {
        var formData = new FormData(form);
        var payload = {};
        formData.forEach(function (value, key) {
          payload[key] = value;
        });

        var response = await fetch('https://formsubmit.co/ajax/apollo_painting@yahoo.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        var result = await response.json();
        var delivered = result && (result.success === true || result.success === 'true');

        if (!response.ok || !delivered) {
          throw new Error((result && result.message) || 'Form delivery failed');
        }

        form.reset();
        button.textContent = 'Request sent';
        trackEvent('generate_lead', { method: 'estimate_form' });
        if (success) {
          success.textContent = 'Thank you. Your estimate request was sent to Apollo Painting.';
          success.classList.add('visible');
        }
      } catch (error) {
        button.textContent = 'Try again';
        if (success) {
          success.textContent = 'Your request was not delivered. Please call (415) 359-5633 or try again.';
          success.classList.add('visible', 'error');
        }
      } finally {
        window.setTimeout(function () {
          button.disabled = false;
          button.textContent = 'Request a free estimate';
        }, 2500);
      }
    });
  }

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!reduceMotion && window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);

    window.gsap.from('.hero-copy > *', {
      opacity: 0,
      y: 28,
      duration: 1,
      stagger: 0.12,
      ease: 'power3.out'
    });
    window.gsap.from('.hero-visual', {
      opacity: 0,
      scale: 0.91,
      duration: 1.35,
      delay: 0.18,
      ease: 'power3.out'
    });

    var manifesto = document.querySelector('.manifesto-text');
    if (manifesto) {
      var words = manifesto.textContent.trim().split(/\s+/);
      manifesto.innerHTML = words.map(function (word) {
        return '<span class="manifesto-word">' + word + '</span>';
      }).join(' ');

      window.gsap.to('.manifesto-word', {
        opacity: 1,
        stagger: 0.08,
        ease: 'none',
        scrollTrigger: {
          trigger: '.manifesto',
          start: 'top 70%',
          end: 'bottom 62%',
          scrub: 1
        }
      });
    }

    window.gsap.utils.toArray('.project, .story-image').forEach(function (item) {
      window.gsap.fromTo(item,
        { opacity: 0.28, scale: 0.88 },
        {
          opacity: 1,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: item,
            start: 'top 94%',
            end: 'center 58%',
            scrub: 1
          }
        }
      );
    });

    window.gsap.utils.toArray('.experience-card').forEach(function (card) {
      window.gsap.from(card, {
        y: 90,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: card, start: 'top 86%' }
      });
    });
  }
})();
