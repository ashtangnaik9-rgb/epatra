/* =========================================================
   EPatraSeva — main.js
   Handles: Slider, FAQ, Mobile Menu, Auth Modal & Redirections
   ========================================================= */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {

    /* ---------- 0. AUTH POPUP MODAL (TEST MODE - NO API YET) ---------- */
    let pendingAction = null;

    function isUserLoggedIn() {
      return localStorage.getItem('epatraseva_logged_in') === '1';
    }

    function ensureAuthModal() {
      if (document.getElementById('epAuthModalBackdrop')) return;

      const style = document.createElement('style');
      style.textContent = `
        #epAuthModalBackdrop {
          position: fixed;
          inset: 0;
          z-index: 99999;
          background: rgba(15, 23, 42, 0.65);
          backdrop-filter: blur(4px);
          display: none;
          align-items: center;
          justify-content: center;
          padding: 16px;
          font-family: 'Poppins', system-ui, -apple-system, sans-serif;
        }
        #epAuthModalBackdrop.open {
          display: flex;
        }
        #epAuthModalCard {
          position: relative;
          width: 100%;
          max-width: 420px;
          background: #ffffff;
          color: #1f2937;
          border-radius: 16px;
          padding: 26px 24px 22px;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.3);
        }
        #epAuthClose {
          position: absolute;
          top: 14px;
          right: 14px;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: none;
          background: #f1f5f9;
          color: #334155;
          font-size: 20px;
          line-height: 1;
          cursor: pointer;
        }
        #epAuthClose:hover {
          background: #e2e8f0;
        }
        .ep-modal-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: #0b3d91;
          text-align: center;
          margin-bottom: 4px;
        }
        .ep-modal-sub {
          font-size: 0.85rem;
          color: #6b7280;
          text-align: center;
          margin-bottom: 14px;
        }
        .ep-mode-tabs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          background: #f1f5f9;
          padding: 4px;
          border-radius: 10px;
          margin-bottom: 16px;
        }
        .ep-mode-tab {
          border: none;
          background: transparent;
          padding: 8px;
          border-radius: 8px;
          font-weight: 600;
          font-size: 0.9rem;
          color: #64748b;
          cursor: pointer;
          font-family: inherit;
        }
        .ep-mode-tab.active {
          background: #ffffff;
          color: #0b3d91;
          box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
        }
        .ep-form-group {
          margin-bottom: 12px;
        }
        .ep-form-group label {
          display: block;
          font-size: 0.82rem;
          font-weight: 600;
          color: #374151;
          margin-bottom: 4px;
        }
        .ep-form-group input {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          font-size: 0.92rem;
          font-family: inherit;
        }
        .ep-form-group input:focus {
          outline: none;
          border-color: #0b3d91;
        }
        .ep-email-submit {
          width: 100%;
          padding: 11px;
          border: none;
          border-radius: 8px;
          background: #0b3d91;
          color: #ffffff;
          font-weight: 600;
          font-size: 0.95rem;
          cursor: pointer;
          margin-top: 4px;
          font-family: inherit;
        }
        .ep-email-submit:hover {
          background: #072a66;
        }
        .ep-divider {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 16px 0;
          color: #94a3b8;
          font-size: 0.78rem;
        }
        .ep-divider::before,
        .ep-divider::after {
          content: "";
          flex: 1;
          height: 1px;
          background: #e2e8f0;
        }
        .ep-social-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .ep-social-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 10px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          background: #ffffff;
          color: #1f2937;
          font-weight: 600;
          font-size: 0.88rem;
          cursor: pointer;
          font-family: inherit;
        }
        .ep-social-btn:hover {
          background: #f8fafc;
        }
        .ep-test-note {
          margin-top: 12px;
          text-align: center;
          font-size: 0.74rem;
          color: #94a3b8;
        }
      `;
      document.head.appendChild(style);

      const backdrop = document.createElement('div');
      backdrop.id = 'epAuthModalBackdrop';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      backdrop.innerHTML = `
        <div id="epAuthModalCard">
          <button type="button" id="epAuthClose" aria-label="Close">&times;</button>
          <div class="ep-modal-title" id="epModalTitle">Sign In to EPatraSeva</div>
          <div class="ep-modal-sub">Continue to generate or manage your self-declaration</div>

          <div class="ep-mode-tabs">
            <button type="button" class="ep-mode-tab active" data-auth-mode="signin">Sign In</button>
            <button type="button" class="ep-mode-tab" data-auth-mode="signup">Sign Up</button>
          </div>

          <form id="epEmailAuthForm">
            <div class="ep-form-group" id="epNameGroup" style="display:none;">
              <label for="epAuthName">Full Name</label>
              <input type="text" id="epAuthName" placeholder="Enter your full name" />
            </div>
            <div class="ep-form-group">
              <label for="epAuthEmail">Email Address</label>
              <input type="email" id="epAuthEmail" placeholder="you@example.com" required />
            </div>
            <div class="ep-form-group">
              <label for="epAuthPassword">Password</label>
              <input type="password" id="epAuthPassword" placeholder="Enter password" required />
            </div>
            <button type="submit" class="ep-email-submit" id="epEmailSubmitBtn">Sign In with Email</button>
          </form>

          <div class="ep-divider"><span>OR CONTINUE WITH</span></div>

          <div class="ep-social-row">
            <button type="button" class="ep-social-btn" id="epGoogleAuthBtn">
              <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              </svg>
              Google
            </button>
            <button type="button" class="ep-social-btn" id="epFacebookAuthBtn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#1877F2" aria-hidden="true">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
              Facebook
            </button>
          </div>

          <div class="ep-test-note">Preview/Test Mode — No backend API connected yet</div>
        </div>
      `;
      document.body.appendChild(backdrop);

      const tabs = backdrop.querySelectorAll('.ep-mode-tab');
      const nameGroup = document.getElementById('epNameGroup');
      const modalTitle = document.getElementById('epModalTitle');
      const submitBtn = document.getElementById('epEmailSubmitBtn');
      const form = document.getElementById('epEmailAuthForm');
      let mode = 'signin';

      tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          mode = tab.getAttribute('data-auth-mode');
          tabs.forEach((t) => t.classList.remove('active'));
          tab.classList.add('active');
          if (mode === 'signup') {
            nameGroup.style.display = 'block';
            modalTitle.textContent = 'Create an EPatraSeva Account';
            submitBtn.textContent = 'Sign Up with Email';
          } else {
            nameGroup.style.display = 'none';
            modalTitle.textContent = 'Sign In to EPatraSeva';
            submitBtn.textContent = 'Sign In with Email';
          }
        });
      });

      function finishTestAuth(providerLabel) {
        localStorage.setItem('epatraseva_logged_in', '1');
        console.log('[EPatraSeva Test Auth] Signed in via:', providerLabel);
        closeAuthModal();
        if (typeof pendingAction === 'function') {
          const runAfter = pendingAction;
          pendingAction = null;
          runAfter();
        }
      }

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        finishTestAuth(mode === 'signup' ? 'email-signup' : 'email-signin');
      });

      document.getElementById('epGoogleAuthBtn').addEventListener('click', () => {
        finishTestAuth('google');
      });

      document.getElementById('epFacebookAuthBtn').addEventListener('click', () => {
        finishTestAuth('facebook');
      });

      document.getElementById('epAuthClose').addEventListener('click', closeAuthModal);
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeAuthModal();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && backdrop.classList.contains('open')) {
          closeAuthModal();
        }
      });
    }

    function openAuthModal(afterAuthCallback) {
      ensureAuthModal();
      pendingAction = afterAuthCallback || null;
      document.getElementById('epAuthModalBackdrop').classList.add('open');
    }

    function closeAuthModal() {
      const backdrop = document.getElementById('epAuthModalBackdrop');
      if (backdrop) backdrop.classList.remove('open');
    }

    // Console helpers for testing: EPatraAuth.open() / EPatraAuth.logout()
    window.EPatraAuth = {
      open: openAuthModal,
      close: closeAuthModal,
      logout: () => localStorage.removeItem('epatraseva_logged_in'),
      isLoggedIn: isUserLoggedIn
    };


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


    /* ---------- 4. REDIRECTIONS & AUTH POPUP TRIGGER ---------- */
    function handleRedirect(target) {
      if (!target) return;
      console.log('[EPatraSeva] Redirecting to:', target);
      window.location.href = target;
    }

    // Gated [data-redirect] elements (hero buttons, service cards, CTA button)
    document.querySelectorAll('[data-redirect]').forEach(el => {
      const target = el.getAttribute('data-redirect');

      const triggerGatedRedirect = (e) => {
        e.preventDefault();
        if (!isUserLoggedIn()) {
          openAuthModal(() => handleRedirect(target));
        } else {
          handleRedirect(target);
        }
      };

      el.addEventListener('click', triggerGatedRedirect);
      if (el.getAttribute('role') === 'button') {
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') triggerGatedRedirect(e);
        });
      }
    });

    // Gated buttons / .btn / [role="button"] (excluding slider, menu, FAQ, and modal controls)
    document.addEventListener('click', (e) => {
      if (isUserLoggedIn()) return;

      const btn = e.target.closest('button, a.btn, [role="button"], [data-auth-required]');
      if (!btn) return;

      if (
        btn.hasAttribute('data-redirect') ||
        btn.hasAttribute('data-no-auth') ||
        btn.closest('#epAuthModalBackdrop') ||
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
          btn.click();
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
