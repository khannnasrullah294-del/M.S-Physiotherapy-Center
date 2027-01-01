/**
 * M.S. Physiotherapy — Single-Page Interactive Behaviors
 * Handles mobile menu drawer, active section highlighting, scroll reveals,
 * FAQ accordion, service pre-selection, and appointment form validation.
 */

(function () {
  'use strict';

  const header = document.getElementById('site-header');
  const backToTopBtn = document.getElementById('back-to-top');
  const mobileActionBar = document.querySelector('.mobile-action-bar');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const mobileNavClose = document.getElementById('mobile-nav-close');
  const mobileNavBackdrop = document.getElementById('mobile-nav-backdrop');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link, #mobile-book-btn');
  const navLinks = document.querySelectorAll('.desktop-nav .nav-link');
  const currentYearEl = document.getElementById('current-year');
  const clinicWhatsappNumber = '918887504381';

  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }

  /* --------------------------------------------------------------------------
     Header scroll state & Back-to-top visibility
     -------------------------------------------------------------------------- */
  function updateScrollUI() {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle('scrolled', y > 24);
    }
    if (backToTopBtn) {
      backToTopBtn.classList.toggle('visible', y > 520);
    }
    if (mobileActionBar) {
      mobileActionBar.classList.toggle('is-visible', y > 520);
    }
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* --------------------------------------------------------------------------
     Mobile Navigation Drawer
     -------------------------------------------------------------------------- */
  function setMobileMenu(isOpen) {
    if (!mobileNav || !menuToggle || !mobileNavBackdrop) return;
    mobileNav.classList.toggle('open', isOpen);
    mobileNav.setAttribute('aria-hidden', String(!isOpen));
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    mobileNavBackdrop.hidden = !isOpen;
    document.body.style.overflow = isOpen ? 'hidden' : '';

    if (isOpen) {
      mobileNavClose?.focus();
    }
  }

  menuToggle?.addEventListener('click', () => setMobileMenu(true));
  mobileNavClose?.addEventListener('click', () => setMobileMenu(false));
  mobileNavBackdrop?.addEventListener('click', () => setMobileMenu(false));

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setMobileMenu(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileNav?.classList.contains('open')) {
      setMobileMenu(false);
      menuToggle?.focus();
    }
  });

  /* --------------------------------------------------------------------------
     Active Navigation Link Highlighting
     -------------------------------------------------------------------------- */
  const observedSections = Array.from(navLinks)
    .map((link) => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const targetId = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === targetId);
          });
        });
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0,
      }
    );

    observedSections.forEach((section) => sectionObserver.observe(section));
  }

  /* --------------------------------------------------------------------------
     Scroll Reveal Animations (respecting reduced motion)
     -------------------------------------------------------------------------- */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reviewsTrack = document.getElementById('reviews-track');
  const reviewGroup = reviewsTrack?.querySelector('.review-group');

  if (reviewsTrack && reviewGroup) {
    const duplicateGroup = reviewGroup.cloneNode(true);
    duplicateGroup.classList.add('review-group-clone');
    duplicateGroup.setAttribute('aria-hidden', 'true');
    duplicateGroup.querySelectorAll('.reveal').forEach((item) => {
      item.classList.remove('reveal');
      item.classList.add('is-visible');
    });
    reviewsTrack.append(duplicateGroup);
  }

  const revealGroups = document.querySelectorAll(
    '.hero-content, .hero-media, .services-grid, .why-list, ' +
      '.process-steps, .about-values, .contact-grid, .footer-grid'
  );

  document.querySelectorAll('.hero-content, .hero-media').forEach((item) => {
    item.classList.add('reveal');
  });

  revealGroups.forEach((group) => {
    Array.from(group.children).forEach((item, index) => {
      item.style.setProperty('--reveal-order', String(Math.min(index, 4)));
      item.classList.add('reveal');
    });
  });

  document.querySelectorAll('.section-title, .hero-title').forEach((heading) => {
    heading.classList.add('reveal', 'reveal-heading');
  });

  document.querySelectorAll('.image-frame, .hero-image-frame').forEach((frame) => {
    frame.classList.add('reveal-image');
  });

  document.querySelectorAll('.hero-pillars li, .service-list li').forEach((item, index) => {
    item.style.setProperty('--reveal-order', String(index % 4));
  });

  const revealItems = document.querySelectorAll('.reveal, .reveal-image');

  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealItems.length > 0) {
    document.documentElement.classList.add('js-motion');

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      {
        rootMargin: '0px 0px -60px 0px',
        threshold: 0.08,
      }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  /* --------------------------------------------------------------------------
     FAQ Accordion
     -------------------------------------------------------------------------- */
  const accordionTriggers = document.querySelectorAll('.accordion-trigger');

  accordionTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;

      // Close other open panels for a calm, uncluttered reading rhythm
      accordionTriggers.forEach((other) => {
        if (other === trigger) return;
        other.setAttribute('aria-expanded', 'false');
        const otherPanelId = other.getAttribute('aria-controls');
        const otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
        if (otherPanel) otherPanel.hidden = true;
      });

      trigger.setAttribute('aria-expanded', String(!isExpanded));
      if (panel) {
        panel.hidden = isExpanded;
      }
    });
  });

  /* --------------------------------------------------------------------------
     Pre-select Service When Clicking "Book consultation" Inside a Service Card
     -------------------------------------------------------------------------- */
  const serviceSelect = document.getElementById('service');
  const serviceLinks = document.querySelectorAll('[data-select-service]');

  serviceLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const chosenService = link.getAttribute('data-select-service');
      if (serviceSelect && chosenService) {
        serviceSelect.value = chosenService;
        clearFieldError(serviceSelect, 'error-service');
      }
    });
  });

  /* --------------------------------------------------------------------------
     Appointment Form Date Minimum & Client-Side Validation
     -------------------------------------------------------------------------- */
  const dateInput = document.getElementById('preferred-date');
  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    dateInput.min = `${yyyy}-${mm}-${dd}`;
  }

  const form = document.getElementById('appointment-form');
  const confirmationPanel = document.getElementById('form-confirmation');
  const confirmationSummary = document.getElementById('confirmation-summary');
  const confirmationWhatsappLink = document.getElementById('confirmation-whatsapp-link');
  const resetFormBtn = document.getElementById('reset-form-btn');

  function setFieldError(inputEl, errorId, message) {
    const errorEl = document.getElementById(errorId);
    const group = inputEl?.closest('.form-group');
    if (errorEl) errorEl.textContent = message;
    if (group) group.classList.add('has-error');
  }

  function clearFieldError(inputEl, errorId) {
    const errorEl = document.getElementById(errorId);
    const group = inputEl?.closest('.form-group');
    if (errorEl) errorEl.textContent = '';
    if (group) group.classList.remove('has-error');
  }

  if (form) {
    const nameInput = document.getElementById('full-name');
    const phoneInput = document.getElementById('phone');
    const emailInput = document.getElementById('email');
    const timeSelect = document.getElementById('preferred-time');
    const messageInput = document.getElementById('message');

    if (dateInput && timeSelect) {
      const standardTimeOptions = Array.from(timeSelect.options)
        .slice(1)
        .map((option) => option.cloneNode(true));

      dateInput.addEventListener('change', () => {
        const selectedTime = timeSelect.value;
        const selectedDate = dateInput.value;
        const isSunday =
          selectedDate && new Date(`${selectedDate}T00:00:00`).getDay() === 0;

        timeSelect.options.length = 1;

        if (isSunday) {
          const sundaySlot = 'Sunday (10:00 AM – 12:30 PM)';
          timeSelect.add(new Option(sundaySlot, sundaySlot));
        } else {
          standardTimeOptions.forEach((option) => {
            timeSelect.add(option.cloneNode(true));
          });
        }

        if (Array.from(timeSelect.options).some((option) => option.value === selectedTime)) {
          timeSelect.value = selectedTime;
        } else {
          timeSelect.value = '';
        }
      });
    }

    nameInput?.addEventListener('input', () => clearFieldError(nameInput, 'error-full-name'));
    phoneInput?.addEventListener('input', () => clearFieldError(phoneInput, 'error-phone'));
    emailInput?.addEventListener('input', () => clearFieldError(emailInput, 'error-email'));
    serviceSelect?.addEventListener('change', () => clearFieldError(serviceSelect, 'error-service'));

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      let isValid = true;
      let firstInvalid = null;

      const nameVal = nameInput?.value.trim() || '';
      const phoneVal = phoneInput?.value.trim() || '';
      const emailVal = emailInput?.value.trim() || '';
      const serviceVal = serviceSelect?.value || '';
      const dateVal = dateInput?.value || '';
      const timeVal = timeSelect?.value || '';
      const messageVal = messageInput?.value.trim() || '';

      if (nameVal.length < 2) {
        setFieldError(nameInput, 'error-full-name', 'Please enter your full name.');
        isValid = false;
        firstInvalid = firstInvalid || nameInput;
      }

      const digitsOnly = phoneVal.replace(/\D/g, '');
      if (digitsOnly.length < 8) {
        setFieldError(phoneInput, 'error-phone', 'Please enter a valid contact phone number.');
        isValid = false;
        firstInvalid = firstInvalid || phoneInput;
      }

      if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        setFieldError(emailInput, 'error-email', 'Please enter a valid email address.');
        isValid = false;
        firstInvalid = firstInvalid || emailInput;
      }

      if (!serviceVal) {
        setFieldError(serviceSelect, 'error-service', 'Please select the service you need.');
        isValid = false;
        firstInvalid = firstInvalid || serviceSelect;
      }

      if (!isValid) {
        firstInvalid?.focus();
        return;
      }

      // Build confirmation summary & pre-filled WhatsApp message
      const dateFragment = dateVal ? ` on ${dateVal}` : '';
      const timeFragment = timeVal ? ` (${timeVal})` : '';
      if (confirmationSummary) {
        confirmationSummary.textContent = `Thank you, ${nameVal}. Your inquiry for ${serviceVal}${dateFragment}${timeFragment} is ready.`;
      }

      const whatsappLines = [
        'Hello M.S. Physiotherapy, I would like to request an appointment.',
        `Name: ${nameVal}`,
        `Phone: ${phoneVal}`,
        emailVal ? `Email: ${emailVal}` : null,
        `Service: ${serviceVal}`,
        dateVal ? `Preferred Date: ${dateVal}` : null,
        timeVal ? `Preferred Time: ${timeVal}` : null,
        messageVal ? `Notes: ${messageVal}` : null,
      ].filter(Boolean);

      const whatsappUrl = `https://web.whatsapp.com/send?phone=${clinicWhatsappNumber}&text=${encodeURIComponent(
        whatsappLines.join('\n')
      )}`;

      if (confirmationWhatsappLink) {
        confirmationWhatsappLink.href = whatsappUrl;
      }

      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

      form.hidden = true;
      if (confirmationPanel) {
        confirmationPanel.hidden = false;
        confirmationPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });

    resetFormBtn?.addEventListener('click', () => {
      form.reset();
      form.hidden = false;
      if (confirmationPanel) confirmationPanel.hidden = true;
      nameInput?.focus();
    });
  }
})();
