document.addEventListener('DOMContentLoaded', function () {

  /* ===== PRELOADER (100% safe) ===== */
  var preloader = document.getElementById('preloader');
  function hidePreloader() {
    if (preloader) preloader.classList.add('done');
  }
  if (document.readyState === 'complete') {
    setTimeout(hidePreloader, 600);
  } else {
    window.addEventListener('load', function () {
      setTimeout(hidePreloader, 600);
    });
  }
  setTimeout(hidePreloader, 2800);

  /* ===== STICKY HEADER ===== */
  var header = document.getElementById('siteHeader');
  if (header) {
    window.addEventListener('scroll', function () {
      header.classList.toggle('scrolled', window.scrollY > 50);
    });
  }

  /* ===== MOBILE MENU ===== */
  var toggle = document.getElementById('menuToggle');
  var nav = document.getElementById('nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      nav.classList.toggle('open');
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('open');
      });
    });
  }

  /* ===== SMOOTH SCROLL ===== */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var id = this.getAttribute('href');
      if (!id || id === '#') return;
      var target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ===== SCROLL REVEAL ===== */
  var reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    reveals.forEach(function (el) { observer.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ===== COUNTERS ===== */
  var counters = document.querySelectorAll('[data-count]');
  var started = false;

  function animateCounters() {
    if (started || !counters.length) return;
    var trigger = document.querySelector('.hero-stats');
    if (!trigger) return;
    var rect = trigger.getBoundingClientRect();
    if (rect.top < window.innerHeight - 40) {
      started = true;
      counters.forEach(function (el) {
        var target = parseInt(el.getAttribute('data-count'), 10);
        var duration = 1800;
        var start = performance.now();
        function update(now) {
          var p = Math.min((now - start) / duration, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.floor(eased * target);
          if (p < 1) requestAnimationFrame(update);
          else el.textContent = target;
        }
        requestAnimationFrame(update);
      });
    }
  }
  window.addEventListener('scroll', animateCounters);
  window.addEventListener('load', animateCounters);
  animateCounters();

  /* ===== BACK TO TOP ===== */
  var backBtn = document.getElementById('backToTop');
  if (backBtn) {
    window.addEventListener('scroll', function () {
      backBtn.classList.toggle('visible', window.scrollY > 500);
    });
    backBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ===== FEATURED PROPERTIES ===== */
  var featuredBox = document.getElementById('featuredList');
  if (featuredBox) {
    var fallback = [
      { title: "500 sq ft Residential Plot", type: "Plot", location: "Bhopal", price: "8,00,000", image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80" },
      { title: "3BHK Independent House", type: "House", location: "Jabalpur", price: "45,00,000", image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80" },
      { title: "2BHK Premium Flat", type: "Flat", location: "Indore", price: "32,00,000", image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80" }
    ];

    function renderFeatured(list) {
      featuredBox.innerHTML = '';
      var featured = list.slice(0, 3);
      featured.forEach(function (p, index) {
        var images = window.nsPropertyPhotos(p);
        var cover = images[0] || '';
        var controls = images.length > 1
          ? '<button type="button" class="gallery-control gallery-prev" data-gallery-index="' + index + '" data-gallery-direction="-1" aria-label="Previous photo">‹</button>' +
            '<span class="gallery-count" aria-live="polite">1 / ' + images.length + '</span>' +
            '<button type="button" class="gallery-control gallery-next" data-gallery-index="' + index + '" data-gallery-direction="1" aria-label="Next photo">›</button>'
          : '';
        var card = document.createElement('div');
        card.className = 'property-card reveal visible';
        card.innerHTML =
          '<div class="property-image" data-gallery-position="0"' + (cover ? ' style="background-image:url(&quot;' + cover + '&quot;)"' : '') + '>' +
            '<span class="property-tag">' + escapeHtml(p.type) + '</span>' + controls +
          '</div>' +
          '<div class="property-body">' +
            '<h3>' + escapeHtml(p.title) + '</h3>' +
            '<p class="property-location">📍 ' + escapeHtml(p.location) + '</p>' +
            '<p class="property-price">₹ ' + escapeHtml(p.price) + '</p>' +
          '</div>';
        featuredBox.appendChild(card);
      });
      window.nsBindPropertyGalleries(featuredBox, featured);
    }

    function escapeHtml(value) {
      return String(value || '').replace(/[&<>"']/g, function (char) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
      });
    }

    // try fetch, fallback always works even on file://
    window.nsPropertyStore.load()
      .then(renderFeatured)
      .catch(function (error) {
        console.error('Unable to load featured properties:', error);
        renderFeatured(fallback);
      });
  }

});