/* ===================================================
   Protection Gaps Library of Initiatives — Main JS
=================================================== */

/* ── NAV TOGGLE (mobile) ──────────────────────────── */
const navToggle = document.querySelector('.nav-toggle');
const siteNav   = document.querySelector('.site-nav');
if (navToggle && siteNav) {
  navToggle.addEventListener('click', () => {
    const isOpen = siteNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen);
  });
}

/* ── LEAFLET MAP (index page only) ───────────────── */
function initMap() {
  const mapEl = document.getElementById('initiative-map');
  if (!mapEl || typeof L === 'undefined') return;

  const initiatives = [
    {
      name: 'Flood Re',
      country: 'United Kingdom',
      coords: [51.5, -1.0],
      url: 'initiatives/flood-re-uk.html',
      color: '#28AAE1'
    },
    {
      name: 'Cyclone Reinsurance Pool',
      country: 'Australia',
      coords: [-25.3, 133.8],
      url: 'initiatives/cyclone-pool-australia.html',
      color: '#FD6926'
    },
    {
      name: 'Climate & Disaster Risk Modelling',
      country: 'Costa Rica',
      coords: [9.75, -83.75],
      url: 'initiatives/risk-modelling-costa-rica.html',
      color: '#70B33B'
    },
    {
      name: 'Rice Farming Insurance Scheme (AUTP)',
      country: 'Indonesia',
      coords: [-2.5, 118.0],
      url: 'initiatives/autp-indonesia.html',
      color: '#7B5EA7'
    }
  ];

  /* Custom thumbtack/pin SVG marker */
  function makePin(color) {
    return L.divIcon({
      className: 'map-pin-icon',
      html: `<svg viewBox="0 0 24 36" width="28" height="40" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 0C7.58 0 4 3.58 4 8c0 7.5 8 20 8 20s8-12.5 8-20C20 3.58 16.42 0 12 0z"
              fill="${color}" stroke="white" stroke-width="1.5" stroke-linejoin="round"
              filter="drop-shadow(0 2px 4px rgba(0,0,0,0.3))"/>
        <circle cx="12" cy="8" r="3.5" fill="white" opacity="0.9"/>
      </svg>`,
      iconSize:    [28, 40],
      iconAnchor:  [14, 40],
      popupAnchor: [0, -42]
    });
  }

  const map = L.map('initiative-map', {
    scrollWheelZoom: true,
    zoomControl: true,
    attributionControl: true
  }).setView([20, 10], 2);

  /* CARTO Light tiles — English labels, clean IAIS-matching style */
  L.tileLayer(
    'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/" target="_blank">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 10,
      minZoom: 1
    }
  ).addTo(map);

  initiatives.forEach(ini => {
    const popup = L.popup({ closeButton: false, offset: [0, -4] }).setContent(
      `<div class="map-popup">
        <div class="map-popup-name">${ini.name}</div>
        <div class="map-popup-country">${ini.country}</div>
        <a href="${ini.url}" class="map-popup-link">View details &rarr;</a>
      </div>`
    );

    L.marker(ini.coords, { icon: makePin(ini.color) })
      .addTo(map)
      .bindPopup(popup)
      .on('click', function () { this.openPopup(); });
  });
}

/* ── FILTER CHIPS (grouped, per-group single-select) ─ */
function initFilters() {
  const chips   = document.querySelectorAll('.chip[data-group]');
  const cards   = document.querySelectorAll('.card[data-tags]');
  const noRes   = document.querySelector('.no-results');
  const countEl = document.querySelector('.grid-count span');
  const searchEl = document.querySelector('.search-wrap input');

  if (!chips.length) return;

  const activeFilters = { peril: null, economy: null, region: null };
  let searchQuery = '';

  function applyFilters() {
    let visible = 0;
    cards.forEach(card => {
      const tags = (card.dataset.tags || '').toLowerCase();
      const name = (card.dataset.name || '').toLowerCase();

      const passPeril   = !activeFilters.peril   || tags.includes(activeFilters.peril);
      const passEconomy = !activeFilters.economy  || tags.includes(activeFilters.economy);
      const passRegion  = !activeFilters.region   || tags.includes(activeFilters.region);
      const passSearch  = !searchQuery
        || name.includes(searchQuery)
        || tags.includes(searchQuery);

      const show = passPeril && passEconomy && passRegion && passSearch;
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });

    if (countEl) countEl.textContent = visible;
    if (noRes) noRes.classList.toggle('visible', visible === 0);
  }

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const val   = chip.dataset.filter;
      const group = chip.dataset.group;

      document.querySelectorAll(`.chip[data-group="${group}"]`)
        .forEach(c => c.classList.remove('active'));
      chip.classList.add('active');

      activeFilters[group] = (val === 'all') ? null : val;
      applyFilters();
    });
  });

  if (searchEl) {
    searchEl.addEventListener('input', e => {
      searchQuery = e.target.value.trim().toLowerCase();
      applyFilters();
    });
  }
}

/* ── SCROLL SPY (detail pages) ───────────────────── */
function initScrollSpy() {
  const navLinks = document.querySelectorAll('.inpage-link');
  const sections = document.querySelectorAll('.content-section[id]');
  if (!navLinks.length || !sections.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const id = e.target.id;
        navLinks.forEach(l =>
          l.classList.toggle('active', l.getAttribute('href') === `#${id}`)
        );
      }
    });
  }, { rootMargin: '-15% 0px -75% 0px' });
  sections.forEach(s => obs.observe(s));
}

/* ── ANIMATE ON SCROLL ────────────────────────────── */
function initScrollAnim() {
  const els = document.querySelectorAll('.card, .stat-item, .metric-block');
  if (!('IntersectionObserver' in window)) return;
  const obs = new IntersectionObserver((entries, o) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.opacity = '1';
        e.target.style.transform = 'translateY(0)';
        o.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  els.forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity .4s ease, transform .4s ease';
    obs.observe(el);
  });
}

/* ── INIT ─────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initMap();
  initFilters();
  initScrollAnim();
  initScrollSpy();
});
