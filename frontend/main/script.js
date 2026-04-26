/* ============================================
   HAZRA COMPUTER — Main Script (Vanilla JS)
   ============================================ */

document.addEventListener('DOMContentLoaded', function () {

  // === MOBILE MENU TOGGLE ===
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileNav = document.getElementById('mobile-nav');
  const menuIconOpen = document.getElementById('menu-icon-open');
  const menuIconClose = document.getElementById('menu-icon-close');

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', function () {
      const isOpen = mobileNav.classList.toggle('open');
      menuIconOpen.style.display = isOpen ? 'none' : 'block';
      menuIconClose.style.display = isOpen ? 'block' : 'none';
    });

    // Close menu when clicking a nav link
    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileNav.classList.remove('open');
        menuIconOpen.style.display = 'block';
        menuIconClose.style.display = 'none';
      });
    });
  }

  // === ACTIVE NAV LINK ===
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(function (link) {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  // === SCROLL ANIMATIONS (DEACTIVATED) ===

  // === CONTACT FORM HANDLER ===
  const contactForm = document.getElementById('contact-form');
  const successPopup = document.getElementById('success-popup');
  const overlay = document.getElementById('overlay');

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      // Collect form data
      const name = document.getElementById('userName').value.trim();
      const phone = document.getElementById('userPhone').value.trim();
      const service = document.getElementById('serviceType').value;
      const message = document.getElementById('userMessage').value.trim();

      // Simple Validation (redundant due to 'required' attribute but good practice)
      if (!name || !phone || !service || !message) {
        alert('Please fill out all required fields.');
        return;
      }

      // 1. Show Success Message / Redirecting Popup
      if (successPopup && overlay) {
        overlay.classList.add('show');
        successPopup.classList.add('show');
      }

      // 2. Automatically generate WhatsApp message
      // Format:
      // New Customer Inquiry
      // Name: [name]
      // Phone: [phone]
      // Service: [service]
      // Message: [message]

      let waContent = `*New Customer Inquiry*%0A%0A`;
      waContent += `*Name:* ${encodeURIComponent(name)}%0A`;
      waContent += `*Phone:* ${encodeURIComponent(phone)}%0A`;
      waContent += `*Service:* ${encodeURIComponent(service)}%0A%0A`;
      waContent += `*Message:*%0A${encodeURIComponent(message)}`;

      const waLink = `https://wa.me/919088130179?text=${waContent}`;

      // 3. Redirect to WhatsApp after a short delay to show the popup
      setTimeout(() => {
        window.open(waLink, '_blank');

        // Hide popup and reset form after redirection starts
        if (successPopup && overlay) {
          overlay.classList.remove('show');
          successPopup.classList.remove('show');
        }
        contactForm.reset();
      }, 2000);
    });
  }

  // === CYBER CAFE BOOKING MODAL ===
  const bookingModal = document.getElementById('booking-modal');
  const bookBtn = document.getElementById('book-cyber-cafe-btn');
  const closeBtn = document.querySelector('.modal-close');
  const bookingForm = document.getElementById('booking-form');

  if (bookingModal && bookBtn && closeBtn) {
    // Open modal
    bookBtn.addEventListener('click', () => {
      bookingModal.classList.add('open');
      document.body.style.overflow = 'hidden'; // Prevent scroll
    });

    // Close modal
    const closeModal = () => {
      bookingModal.classList.remove('open');
      document.body.style.overflow = '';
    };

    closeBtn.addEventListener('click', closeModal);

    // Close on outside click
    window.addEventListener('click', (e) => {
      if (e.target === bookingModal) {
        closeModal();
      }
    });

    // Handle booking form submission
    if (bookingForm) {
      bookingForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const name = document.getElementById('bookingName').value.trim();
        const phone = document.getElementById('bookingPhone').value.trim();
        const service = document.getElementById('bookingService').value;
        const message = document.getElementById('bookingMessage').value.trim();

        // Show Success Message / Redirecting Popup
        const successPopup = document.getElementById('success-popup');
        const overlay = document.getElementById('overlay');

        if (successPopup && overlay) {
          overlay.classList.add('show');
          successPopup.classList.add('show');
        }

        // WhatsApp Content
        let waContent = `*New Cyber Cafe Service Request*%0A%0A`;
        waContent += `*Name:* ${encodeURIComponent(name)}%0A`;
        waContent += `*Phone:* ${encodeURIComponent(phone)}%0A`;
        waContent += `*Service:* ${encodeURIComponent(service)}%0A%0A`;
        waContent += `*Message:*%0A${encodeURIComponent(message)}`;

        const waLink = `https://wa.me/917044750279?text=${waContent}`;

        setTimeout(() => {
          window.open(waLink, '_blank');

          if (successPopup && overlay) {
            overlay.classList.remove('show');
            successPopup.classList.remove('show');
          }

          bookingForm.reset();
          closeModal();
        }, 2000);
      });
    }
  }

  // === STATISTICS COUNTER ANIMATION ===
  const counterElements = document.querySelectorAll('.stats-counter');

  if (counterElements.length > 0 && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const target = entry.target;
          const targetValue = parseInt(target.getAttribute('data-target'));
          const duration = 2000;
          const startTime = performance.now();

          const updateCounter = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easedProgress = 1 - Math.pow(1 - progress, 3);
            const currentValue = Math.floor(easedProgress * targetValue);

            target.textContent = currentValue;

            if (progress < 1) {
              requestAnimationFrame(updateCounter);
            } else {
              target.textContent = targetValue + '+';
            }
          };

          requestAnimationFrame(updateCounter);
          counterObserver.unobserve(target);
        }
      });
    }, { threshold: 0.5 });

    counterElements.forEach(el => counterObserver.observe(el));
  }

  // === CURRENT YEAR UPDATE ===
  const yearElement = document.getElementById('current-year');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

});

