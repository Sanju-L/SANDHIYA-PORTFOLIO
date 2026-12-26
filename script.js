/**
 * Sandhiya B — Portfolio Interactions
 * Minimal, accessible vanilla JavaScript (no heavy animation libraries).
 */
(function () {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Footer Year ──
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ── Sticky Header Subtle Shadow ──
  const header = document.getElementById('site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ── Mobile Navigation Drawer ──
  const navToggle = document.getElementById('nav-toggle');
  const siteNav = document.getElementById('site-nav');
  const navBackdrop = document.getElementById('nav-backdrop');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  function setMenuOpen(open) {
    if (!navToggle || !siteNav) return;
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    siteNav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    if (navBackdrop) navBackdrop.hidden = !open;
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    if (navBackdrop) {
      navBackdrop.addEventListener('click', () => setMenuOpen(false));
    }

    navLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 960) setMenuOpen(false);
    });
  }

  // ── Active Section Highlight on Scroll ──
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            const isActive = link.dataset.section === id;
            link.classList.toggle('active', isActive);
            if (isActive) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
          });
        });
      },
      { rootMargin: '-25% 0px -65% 0px', threshold: 0 }
    );
    sections.forEach((section) => sectionObserver.observe(section));
  }

  // ── Gentle Scroll Reveal ──
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  }

  // ── Achievement Category Filtering ──
  const filtersContainer = document.getElementById('achievement-filters');
  const achievementsGrid = document.getElementById('achievements-grid');

  if (filtersContainer && achievementsGrid) {
    const cards = Array.from(achievementsGrid.querySelectorAll('.achievement-card'));
    const counts = new Map();
    const labels = new Map();

    cards.forEach((card) => {
      const cat = card.dataset.category;
      if (!cat) return;
      counts.set(cat, (counts.get(cat) || 0) + 1);
      if (!labels.has(cat)) labels.set(cat, card.dataset.label || cat);
    });

    const createFilterButton = (value, label, count, active) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-btn' + (active ? ' active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', active ? 'true' : 'false');

      const labelSpan = document.createElement('span');
      labelSpan.textContent = label;
      const countSpan = document.createElement('span');
      countSpan.className = 'filter-count';
      countSpan.textContent = String(count);

      btn.append(labelSpan, countSpan);

      btn.addEventListener('click', () => {
        filtersContainer.querySelectorAll('.filter-btn').forEach((other) => {
          const isSelected = other === btn;
          other.classList.toggle('active', isSelected);
          other.setAttribute('aria-selected', isSelected ? 'true' : 'false');
        });

        const visible = [];
        cards.forEach((card) => {
          const matches = value === 'all' || card.dataset.category === value;
          card.classList.toggle('is-hidden', !matches);
          card.classList.remove('is-compact');
          card.style.gridColumn = '';
          if (matches) {
            card.classList.add('is-visible');
            visible.push(card);
          }
        });

        if (value !== 'all' && visible.length > 1) {
          visible.forEach((c) => {
            if (c.classList.contains('achievement-featured')) c.classList.add('is-compact');
          });
        } else if (value !== 'all' && visible.length === 1) {
          visible[0].style.gridColumn = '1 / -1';
        }
      });

      return btn;
    };

    filtersContainer.appendChild(createFilterButton('all', 'All', cards.length, true));
    counts.forEach((count, cat) => {
      filtersContainer.appendChild(createFilterButton(cat, labels.get(cat), count, false));
    });
  }

  // ── Accessible Modal Helpers ──
  let activeModal = null;
  let lastTrigger = null;

  function openModal(modal, trigger) {
    if (!modal) return;
    activeModal = modal;
    lastTrigger = trigger || document.activeElement;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    const closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!activeModal) return;
    activeModal.hidden = true;
    document.body.classList.remove('modal-open');
    activeModal = null;
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    lastTrigger = null;
  }

  document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });
    overlay.querySelectorAll('[data-modal-close]').forEach((btn) => {
      btn.addEventListener('click', closeModal);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (activeModal) closeModal();
      else if (navToggle && navToggle.getAttribute('aria-expanded') === 'true') setMenuOpen(false);
    }
  });

  // ── Project Detail Modal Content (strictly verified project data) ──
  const projectData = {
    helmopay: {
      badge: 'Completed · Embedded Systems',
      title: 'HelmoPay — Smart Helmet Payment System',
      summary: 'Developed a smart helmet based payment solution integrating embedded systems, sensors and contactless payment technology to enable secure and convenient transactions.',
      details: [
        ['Status', 'Developed'],
        ['Technologies', 'Embedded systems, sensors, contactless payment technology'],
        ['Goal', 'Enable secure and convenient contactless transactions'],
        ['Links', 'No public GitHub or live demo link added yet']
      ]
    },
    track: {
      badge: 'Completed · Prototype',
      title: 'Indigenous Contactless Track Monitoring System',
      summary: 'Developed an Arduino based railway track monitoring prototype using sensors for condition monitoring, safety enhancement and preventive maintenance.',
      details: [
        ['Status', 'Developed prototype'],
        ['Technologies', 'Arduino, sensors'],
        ['Goal', 'Condition monitoring, safety enhancement, and preventive maintenance'],
        ['Links', 'No public GitHub or live demo link added yet']
      ]
    },
    ecolight: {
      badge: 'Proposed · IoT',
      title: 'Ecolight – IoT Based Smart Street Lighting',
      summary: 'Proposed an IoT enabled street light automation system to optimize lighting schedules, reduce energy consumption and improve energy efficiency.',
      details: [
        ['Status', 'Proposed'],
        ['Technologies', 'IoT, street light automation'],
        ['Goal', 'Optimize lighting schedules, reduce energy consumption, and improve energy efficiency'],
        ['Links', 'No public GitHub or live demo link added yet']
      ]
    }
  };

  const projectModal = document.getElementById('project-modal');
  const pmBadge = document.getElementById('project-modal-badge');
  const pmTitle = document.getElementById('project-modal-title');
  const pmSummary = document.getElementById('project-modal-summary');
  const pmDetails = document.getElementById('project-modal-details');

  document.querySelectorAll('[data-project-open]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const entry = projectData[btn.dataset.projectOpen];
      if (!entry || !projectModal) return;
      if (pmBadge) pmBadge.textContent = entry.badge;
      if (pmTitle) pmTitle.textContent = entry.title;
      if (pmSummary) pmSummary.textContent = entry.summary;
      if (pmDetails) {
        pmDetails.innerHTML = '';
        entry.details.forEach(([label, value]) => {
          const row = document.createElement('div');
          const dt = document.createElement('dt');
          dt.textContent = label;
          const dd = document.createElement('dd');
          dd.textContent = value;
          row.append(dt, dd);
          pmDetails.appendChild(row);
        });
      }
      openModal(projectModal, btn);
    });
  });

  // ── Resume Modal & Print Summary ──
  const resumeModal = document.getElementById('resume-modal');
  document.querySelectorAll('[data-resume-trigger]').forEach((btn) => {
    btn.addEventListener('click', () => openModal(resumeModal, btn));
  });

  const printBtn = document.getElementById('print-summary-btn');
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      closeModal();
      setTimeout(() => window.print(), 120);
    });
  }

  // ── Copy Buttons (Email & Phone) ──
  document.querySelectorAll('.copy-btn[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Copied';
        btn.classList.add('copied');
        setTimeout(() => {
          btn.textContent = 'Copy';
          btn.classList.remove('copied');
        }, 2000);
      } catch {
        btn.textContent = 'Error';
        setTimeout(() => {
          btn.textContent = 'Copy';
        }, 2000);
      }
    });
  });

  // ── Contact Form Validation + Mailto Draft ──
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const RECIPIENT = 'sandhiyamahalakshmi22@gmail.com';

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contact-name');
      const email = document.getElementById('contact-email');
      const subject = document.getElementById('contact-subject');
      const message = document.getElementById('contact-message');

      const fields = [name, email, subject, message];
      fields.forEach((f) => f && f.classList.remove('invalid'));

      const emailValid = email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
      let valid = true;

      if (!name || !name.value.trim()) { name && name.classList.add('invalid'); valid = false; }
      if (!emailValid) { email && email.classList.add('invalid'); valid = false; }
      if (!subject || !subject.value.trim()) { subject && subject.classList.add('invalid'); valid = false; }
      if (!message || !message.value.trim()) { message && message.classList.add('invalid'); valid = false; }

      if (!valid) {
        if (formStatus) {
          formStatus.textContent = 'Please fill in all fields with a valid email address.';
          formStatus.className = 'form-status is-error';
        }
        return;
      }

      const mailSubject = encodeURIComponent(subject.value.trim());
      const mailBody = encodeURIComponent(
        `Hi Sandhiya,\n\n${message.value.trim()}\n\n— ${name.value.trim()}\n${email.value.trim()}`
      );
      window.location.href = `mailto:${RECIPIENT}?subject=${mailSubject}&body=${mailBody}`;

      if (formStatus) {
        formStatus.textContent = 'Opening your email app with a pre-filled draft.';
        formStatus.className = 'form-status is-success';
      }
      contactForm.reset();
    });
  }
})();
