/* =========================================================
   EPatraSeva — main.js
   Handles: Slider, FAQ, Mobile Menu, Auth Gate Modal & Redirections
   ========================================================= */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {

    /* ---------- 0. AUTH GATE & MODAL INJECTION ---------- */
    let pendingAction = null; // Stores callback/redirect after login

    // Check if user is logged in (replace with your real token/Firebase/session check)
    function isUserLoggedIn() {
      return Boolean(localStorage.getItem('epatraseva_user'));
    }

    function injectAuthModal() {
      if (document.getElementById('epAuthBackdrop')) return;

      const style = document.createElement('style');
      style.textContent = `
        .ep-auth-backdrop {
          position: fixed; inset: 0; z-index: 9999;
          background: rgba(15, 23, 42, 0.6);
          backdrop-filter: blur(5px);
          display: none; align-items: center; justify-content: center;
          padding: 16px; font-family: system-ui, -apple-system, sans-serif;
        }
        .ep-auth-backdrop.open { display: flex; animation: epFadeIn 0.2s ease; }
        .ep-auth-modal {
          background: #ffffff; width: 100%; max-width: 420px;
          border-radius: 16px; padding: 28px 26px; position: relative;
          box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);
          color: #0f172a;
        }
        .ep-auth-close {
          position: absolute; top: 14px; right: 14px;
          background: #f1f5f9; border: none; width: 32px; height: 32px;
          border-radius: 50%; cursor: pointer; font-size: 18px; color: #475569;
          display: flex; align-items: center; justify-content: center;
        }
        .ep-auth-close:hover { background: #e2e8f0; color: #0f172a; }
        .ep-auth-tabs {
          display: grid; grid-template-columns: 1fr 1fr;
          background: #f1f5f9; padding: 4px; border-radius: 10px;
          margin: 14px 0 18px;
        }
        .ep-auth-tab {
          padding: 8px; border: none; background: transparent;
          border-radius: 8px; font-weight: 600; font-size: 14px;
          color: #64748b; cursor: pointer; transition: 0.2s;
        }
        .ep-auth-tab.active {
          background: #ffffff; color: #0f172a;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        }
        .ep-auth-title { margin: 0; font-size: 20px; font-weight: 700; text-align: center; }
        .ep-auth-sub { margin: 4px 0 0; font-size: 13px; color: #64748b; text-align: center; }
        .ep-field { margin-bottom: 12px; }
        .ep-field label { display: block; font-size: 12.5px; font-weight: 600; margin-bottom: 5px; color: #334155; }
        .ep-field input {
          width: 100%; box-sizing: border-box; padding: 10px 12px;
          border: 1px solid #cbd5e1; border-radius: 9px; font-size: 14px;
          outline: none; transition: border-color 0.2s;
        }
        .ep-field input:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.12); }
        .ep-submit-btn {
          width: 100%; padding: 11px; border: none; border-radius: 9px;
          background: #2563eb; color: #fff; font-weight: 600; font-size: 14.5px;
          cursor: pointer; margin-top: 4px; transition: background 0.2s;
        }
        .ep-submit-btn:hover { background: #1d4ed8; }
        .ep-divider {
          display: flex; align-items: center; text-align: center;
          margin: 18px 0; color: #94a3b8; font-size: 12px;
        }
        .ep-divider::before, .ep-divider::after {
          content: ''; flex: 1; border-bottom: 1px solid #e2e8f0;
        }
        .ep-divider span { padding: 0 10px; }
        .ep-social-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .ep-social-btn {
          display: flex; align-items: center; justify-content: center; gap: 8px;
          padding: 10px; border: 1px solid #cbd5e1; border-radius: 9px;
          background: #ffffff; font-size: 13.5px; font-weight: 600;
          color: #1e293b; cursor: pointer; transition: background 0.15s;
        }
        .ep-social-btn:hover { background: #f8fafc; border-color: #94a3b8; }
        .ep-auth-error {
          color: #dc2626; font-size: 12.5px; margin-bottom: 10px; display: none;
        }
        @keyframes epFadeIn { from { opacity: 0; } to { opacity: 1; } }
      `;
      document.head.appendChild(style);

      const modalHTML = `
        <div id="epAuthBackdrop" class="ep-auth-backdrop" role="dialog" aria-modal="true">
          <div class="ep-auth-modal">
            <button type="button" class="ep-auth-close" id="epAuthClose" aria-label="Close">&times;</button>
            <h2 class="ep-auth-title" id="epAuthHeading">Sign in to EPatraSeva</h2>
            <p class="ep-auth-sub" id="epAuthSub">Please sign in or create an account to continue</p>

            <div class="ep-auth-tabs">
              <button type="button" class="ep-auth-tab active" data-mode="signin">Sign In</button>
              <button type="button" class="ep-auth-tab" data-mode="signup">Sign Up</button>
            </div>

            <form id="epAuthForm">
              <div class="ep-field" id="epNameField" style="display:none;">
                <label for="epFullName">Full Name</label>
                <input type="text" id="epFullName" placeholder="Enter your full name" />
              </div>
              <div class="ep-field">
                <label for="epEmail">Email Address</label>
                <input type="email" id="epEmail" placeholder="you@example.com" required />
              </div>
              <div class="ep-field">
                <label for="epPassword">Password</label>
                <input type="password" id="epPassword" placeholder="••••••••" required minlength="6" />
              </div>
              <div class="ep-auth-error" id="epAuthError"></div>
              <button type="submit" class="ep-submit-btn" id="epSubmitBtn">Sign In with Email</button>
            </form>

            <div class="ep-divider"><span>or continue with</span></div>

            <div class="ep-social-grid">
              <button type="button" class="ep-social-btn" id="epGoogleBtn">
                <svg width="18" height="18" viewBox="0 0 48 48">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                </svg>
                Google
              </button>
              <button type="button" class="ep-social-btn" id="epFacebookBtn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#1877F2">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                Facebook
              </button>
            </div>
          </div>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', modalHTML);

      const backdrop = document.getElementById('epAuthBackdrop');
      const closeBtn = document.getElementById('epAuthClose');
      const tabs = backdrop.querySelectorAll('.ep-auth-tab');
      const nameField = document.getElementById('epNameField');
      const heading = document.getElementById('epAuthHeading');
      const submitBtn = document.getElementById('epSubmitBtn');
      const authForm = document.getElementById('epAuthForm');
      const errorBox = document.getElementById('epAuthError');
      let currentMode = 'signin';

      // Switch Sign In / Sign Up tabs
      tabs.forEach(tab => {
        tab.addEventListener('click', () => {
          currentMode = tab.dataset.mode;
          tabs.forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          errorBox.style.display = 'none';

          if (currentMode === 'signup') {
            nameField.style.display = 'block';
            heading.textContent = 'Create your account';
            submitBtn.textContent = 'Sign Up with Email';
          } else {
            nameField.style.display = 'none';
            heading.textContent = 'Sign in to EPatraSeva';
            submitBtn.textContent = 'Sign In with Email';
          }
        });
      });

      // Complete auth & resume whatever button the user originally clicked
      function completeAuth(userData) {
        localStorage.setItem('epatraseva_user', JSON.stringify(userData));
        closeAuthModal();
        if (typeof pendingAction === 'function') {
          const action = pendingAction;
          pendingAction = null;
          action();
        }
      }

      // Email Form Submit
      authForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('epEmail').value.trim();
        const password = document.getElementById('epPassword').value;
        const name = document.getElementById('epFullName').value.trim();

        if (currentMode === 'signup' && !name) {
          errorBox.textContent = 'Please enter your full name.';
          errorBox.style.display = 'block';
          return;
        }

        // Hook your real Email Sign-In / Sign-Up API call here
        completeAuth({ provider: 'email', email, name: name || email.split('@')[0] });
      });

      // Google OAuth Button
      document.getElementById('epGoogleBtn').addEventListener('click', () => {
        // Hook your Google OAuth / Firebase signInWithPopup here
        completeAuth({ provider: 'google', email: 'google-user@epatraseva.in' });
      });

      // Facebook OAuth Button
      document.getElementById('epFacebookBtn').addEventListener('click', () => {
        // Hook your Facebook OAuth / Firebase signInWithPopup here
        completeAuth({ provider: 'facebook', email: 'fb-user@epatraseva.in' });
      });

      closeBtn.addEventListener('click', closeAuthModal);
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeAuthModal();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && backdrop.classList.contains('open')) closeAuthModal();
      });
    }

    function openAuthModal(onSuccessCallback) {
      injectAuthModal();
      pendingAction = onSuccessCallback || null;
      document.getElementById('epAuthBackdrop').classList.add('open');
    }

    function closeAuthModal() {
      const backdrop = document.getElementById('epAuthBackdrop');
      if (backdrop) backdrop.classList.remove('open');
    }

    // Expose helpers globally in case inline HTML buttons need them
    window.EPatraAuth = { open: openAuthModal, close: closeAuthModal, isLoggedIn: isUserLoggedIn };


    /* ---------- 1. HERO SLIDER ---------- */
    const slider = document.getElementById('heroSlider');
    if (slider) {
      const slides = slider.querySelectorAll('.slide');
      const dotsContainer = document.getElementById('sliderDots');
      const prevBtn = document.getElementById('prevSlide');
      const nextBtn = document.getElementById('nextSlide');
      let currentIndex = 0;
      let autoPlayTimer;

      slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
        dot.addEventListener('click', () => goToSlide(i));
        dotsContainer.appendChild(dot);
      });
      const dots = dotsContainer.querySelectorAll('.dot');

      function goToSlide(index) {
        slides[currentIndex].classList.remove('active');
        dots[currentIndex].classList.remove('active');
        currentIndex = (index + slides.length) % slides.length;
        slides[currentIndex].classList.add('active');
        dots[currentIndex].classList.add('active');
        resetAutoPlay();
      }

      function nextSlide() { goToSlide(currentIndex + 1); }
      function prevSlide() { goToSlide(currentIndex - 1); }

      function resetAutoPlay() {
        clearInterval(autoPlayTimer);
        autoPlayTimer = setInterval(nextSlide, 6000);
      }

      if (prevBtn) prevBtn.addEventListener('click', prevSlide);
      if (nextBtn) nextBtn.addEventListener('click', nextSlide);

      slider.addEventListener('mouseenter', () => clearInterval(autoPlayTimer));
      slider.addEventListener('mouseleave', resetAutoPlay);

      document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') prevSlide();
        if (e.key === 'ArrowRight') nextSlide();
      });

      resetAutoPlay();
    }


    /* ---------- 2. MOBILE MENU ---------- */
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');
    if (menuToggle && navMenu) {
      menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('open');
      });
      navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => navMenu.classList.remove('open'));
      });
    }


    /* ---------- 3. FAQ ACCORDION ---------- */
    document.querySelectorAll('.faq-item').forEach(item => {
      const question = item.querySelector('.faq-q');
      if (question) {
        question.addEventListener('click', () => {
          const isOpen = item.classList.contains('open');
          document.querySelectorAll('.faq-item.open').forEach(openItem => {
            openItem.classList.remove('open');
          });
          if (!isOpen) item.classList.add('open');
        });
      }
    });


    /* ---------- 4. REDIRECTIONS & AUTH-GATED BUTTON CLICKS ---------- */
    function handleRedirect(target) {
      if (!target) return;
      console.log('[EPatraSeva] Redirecting to:', target);
      window.location.href = target;
    }

    // Intercept [data-redirect] elements: require sign-in first
    document.querySelectorAll('[data-redirect]').forEach(el => {
      const target = el.getAttribute('data-redirect');

      const triggerAction = (e) => {
        e.preventDefault();
        if (!isUserLoggedIn()) {
          openAuthModal(() => handleRedirect(target));
        } else {
          handleRedirect(target);
        }
      };

      el.addEventListener('click', triggerAction);
      if (el.getAttribute('role') === 'button') {
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') triggerAction(e);
        });
      }
    });

    // Global capture listener for any other action buttons (e.g., <button>, .btn, [data-auth-required])
    // Ignores UI controls like slider arrows, dots, FAQ questions, mobile menu toggle, and modal buttons
    document.addEventListener('click', (e) => {
      if (isUserLoggedIn()) return;

      const btn = e.target.closest('button, a.btn, [role="button"], [data-auth-required]');
      if (!btn) return;

      // Skip elements already handled by [data-redirect] or internal UI controls
      if (
        btn.hasAttribute('data-redirect') ||
        btn.hasAttribute('data-no-auth') ||
        btn.closest('#epAuthBackdrop') ||
        btn.closest('.faq-item') ||
        btn.id === 'prevSlide' ||
        btn.id === 'nextSlide' ||
        btn.id === 'menuToggle' ||
        btn.classList.contains('dot')
      ) {
        return;
      }

      e.preventDefault();
      e.stopImmediatePropagation();

      const href = btn.getAttribute('href');
      openAuthModal(() => {
        if (href && href !== '#' && !href.startsWith('#')) {
          window.location.href = href;
        } else {
          btn.click(); // Re-trigger original button action once logged in
        }
      });
    }, true);


    /* ---------- 5. SMOOTH SCROLL FOR ANCHOR LINKS ---------- */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId.length > 1) {
          const targetEl = document.querySelector(targetId);
          if (targetEl) {
            e.preventDefault();
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      });
    });

  });
})();
