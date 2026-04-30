/* =========================================
   CROCKERY PREMIUM WEBSITE - MAIN JAVASCRIPT
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {
  /* =========================================
     PREMIUM STICKY NAVBAR
     ========================================= */
  const navbar = document.querySelector('.navbar');
  let lastScrollY = window.scrollY;
  let ticking = false;

  function updateNavbar() {
    const currentScrollY = window.scrollY;

    if (currentScrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    lastScrollY = currentScrollY;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateNavbar);
      ticking = true;
    }
  }, { passive: true });

  /* =========================================
     MOBILE MENU TOGGLE - SLIDE DOWN
     ========================================= */
  const navbarToggle = document.getElementById('navbarToggle');
  const navbarMobile = document.getElementById('navbarMobile');
  let isMobileMenuOpen = false;

  if (navbarToggle && navbarMobile) {
    navbarToggle.addEventListener('click', () => {
      isMobileMenuOpen = !isMobileMenuOpen;
      navbarToggle.classList.toggle('active', isMobileMenuOpen);
      navbarMobile.classList.toggle('active', isMobileMenuOpen);
      document.body.classList.toggle('no-scroll', isMobileMenuOpen);

      // Animate hamburger to X
      const bars = navbarToggle.querySelectorAll('.navbar__toggle-bar');
      bars.forEach((bar, index) => {
        if (isMobileMenuOpen) {
          if (index === 0) {
            bar.style.transform = 'translateY(8px) rotate(45deg)';
          } else if (index === 1) {
            bar.style.opacity = '0';
          } else {
            bar.style.transform = 'translateY(-8px) rotate(-45deg)';
          }
        } else {
          bar.style.transform = 'none';
          bar.style.opacity = '1';
        }
      });
    });

    // Close mobile menu when clicking a link
    const mobileLinks = navbarMobile.querySelectorAll('.navbar__mobile-link');
    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        isMobileMenuOpen = false;
        navbarToggle.classList.remove('active');
        navbarMobile.classList.remove('active');
        document.body.classList.remove('no-scroll');

        // Reset hamburger bars
        const bars = navbarToggle.querySelectorAll('.navbar__toggle-bar');
        bars.forEach(bar => {
          bar.style.transform = 'none';
          bar.style.opacity = '1';
        });
      });
    });

    // Close mobile menu on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        isMobileMenuOpen = false;
        navbarToggle.classList.remove('active');
        navbarMobile.classList.remove('active');
        document.body.classList.remove('no-scroll');

        const bars = navbarToggle.querySelectorAll('.navbar__toggle-bar');
        bars.forEach(bar => {
          bar.style.transform = 'none';
          bar.style.opacity = '1';
        });
      }
    });
  }

  /* =========================================
     SMOOTH SCROLL FOR ANCHOR LINKS
     ========================================= */
  const anchorLinks = document.querySelectorAll('a[href^="#"]');

  anchorLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');

      if (href === '#') return;

      e.preventDefault();

      const target = document.querySelector(href);

      if (target) {
        const offsetTop = target.offsetTop - navbar.offsetHeight;

        window.scrollTo({
          top: offsetTop,
          behavior: 'smooth'
        });
      }
    });
  });

  /* =========================================
     SCROLL ANIMATIONS (Intersection Observer)
     ========================================= */
  const animatedElements = document.querySelectorAll('.animate--fade-in, .animate--fade-in-up, .animate--fade-in-down, .animate--slide-in-left, .animate--slide-in-right');

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -80px 0px',
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animationPlayState = 'running';
        entry.target.style.opacity = '1';
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  animatedElements.forEach(el => {
    // Ensure initial opacity is 0
    el.style.opacity = '0';
    el.style.animationPlayState = 'paused';
    observer.observe(el);
  });

  /* =========================================
     PRODUCT CARD & COLLECTION CARD INTERACTIONS
     ========================================= */
  const productButtons = document.querySelectorAll('.product-card__btn');
  const collectionBlocks = document.querySelectorAll('.collection-block');

  productButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();

      const action = btn.getAttribute('aria-label');

      if (action && action.includes('wishlist')) {
        // Toggle wishlist
        btn.classList.toggle('active');
        const svg = btn.querySelector('svg');

        if (btn.classList.contains('active')) {
          svg.setAttribute('fill', 'currentColor');
          showNotification('Added to wishlist');
        } else {
          svg.setAttribute('fill', 'none');
          showNotification('Removed from wishlist');
        }
      } else if (action && action.includes('Quick view')) {
        showNotification('Quick view opening soon');
      }
    });
  });

  // Collection card image zoom enhancement
  collectionBlocks.forEach(block => {
    block.addEventListener('mouseenter', () => {
      const img = block.querySelector('img');
      if (img) {
        img.style.transform = 'scale(1.05)';
      }
    });

    block.addEventListener('mouseleave', () => {
      const img = block.querySelector('img');
      if (img) {
        img.style.transform = 'scale(1)';
      }
    });
  });

  /* =========================================
     FORM HANDLING
     ========================================= */
  const contactForm = document.getElementById('contactForm');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Get form data
      const formData = new FormData(contactForm);
      const data = Object.fromEntries(formData);

      // Validate form
      if (!validateForm(data)) {
        return;
      }

      // Simulate form submission
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'Sending...';
      submitBtn.disabled = true;

      // Simulate API call
      setTimeout(() => {
        showNotification('Thank you! Your message has been sent successfully.');
        contactForm.reset();
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }, 1500);
    });
  }

  function validateForm(data) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!data.firstName || data.firstName.trim().length < 2) {
      showNotification('Please enter a valid first name', 'error');
      return false;
    }

    if (!data.lastName || data.lastName.trim().length < 2) {
      showNotification('Please enter a valid last name', 'error');
      return false;
    }

    if (!data.email || !emailRegex.test(data.email)) {
      showNotification('Please enter a valid email address', 'error');
      return false;
    }

    if (!data.subject) {
      showNotification('Please select a subject', 'error');
      return false;
    }

    if (!data.message || data.message.trim().length < 10) {
      showNotification('Please enter a message (at least 10 characters)', 'error');
      return false;
    }

    return true;
  }

  /* =========================================
     NEWSLETTER FORM
     ========================================= */
  const newsletterForms = document.querySelectorAll('form[style*="max-width: 500px"]');

  newsletterForms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const emailInput = form.querySelector('input[type="email"]');
      const email = emailInput.value.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.textContent = 'Subscribing...';
      submitBtn.disabled = true;

      setTimeout(() => {
        showNotification('Welcome to our community! Check your inbox.');
        emailInput.value = '';
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
      }, 1000);
    });
  });

  /* =========================================
     NOTIFICATION SYSTEM
     ========================================= */
  function showNotification(message, type = 'success') {
    // Remove existing notification
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
      existingNotification.remove();
    }

    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification--${type}`;
    notification.innerHTML = `
      <span>${message}</span>
      <button class="notification__close" aria-label="Close">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    `;

    // Add styles
    Object.assign(notification.style, {
      position: 'fixed',
      bottom: '30px',
      right: '30px',
      padding: '1rem 1.5rem',
      backgroundColor: type === 'error' ? 'var(--color-error)' : 'var(--color-charcoal)',
      color: 'white',
      borderRadius: 'var(--radius-md)',
      boxShadow: 'var(--shadow-lg)',
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      zIndex: '9999',
      animation: 'slideInRight 0.3s ease',
      fontFamily: 'var(--font-sans)',
      fontSize: '0.9375rem',
      maxWidth: '400px'
    });

    const closeBtn = notification.querySelector('.notification__close');
    Object.assign(closeBtn.style, {
      background: 'none',
      border: 'none',
      color: 'white',
      cursor: 'pointer',
      padding: '0',
      display: 'flex',
      flexShrink: '0'
    });

    document.body.appendChild(notification);

    // Close button functionality
    closeBtn.addEventListener('click', () => {
      notification.style.animation = 'fadeOut 0.3s ease forwards';
      setTimeout(() => notification.remove(), 300);
    });

    // Auto remove after 4 seconds
    setTimeout(() => {
      if (notification.parentNode) {
        notification.style.animation = 'fadeOut 0.3s ease forwards';
        setTimeout(() => notification.remove(), 300);
      }
    }, 4000);
  }

  /* =========================================
     ACTIVE NAV LINK HIGHLIGHTING
     ========================================= */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.navbar__link');

  navLinks.forEach(link => {
    const linkHref = link.getAttribute('href');
    if (linkHref === currentPage) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  /* =========================================
     SEARCH FUNCTIONALITY (Placeholder)
     ========================================= */
  const searchBtn = document.querySelector('.navbar__search');

  if (searchBtn) {
    searchBtn.addEventListener('click', () => {
      showNotification('Search feature coming soon!', 'success');
    });
  }

  /* =========================================
     CONSOLE WELCOME MESSAGE
     ========================================= */
  console.log('%c CROCKERY ', 'background: #C5A059; color: #FDFCF8; font-size: 24px; padding: 10px 20px; font-family: serif;');
  console.log('%c Crafted with passion and precision ', 'color: #2C2C2C; font-size: 12px;');
});
