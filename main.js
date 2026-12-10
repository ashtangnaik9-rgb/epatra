/* =========================================================
   EPatraSeva — main.js
   Handles: Slider, FAQ, Mobile Menu, login.html Modal & Redirections
   ========================================================= */

(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {

    /* ---------- 0. LOGIN.HTML POPUP MODAL (TEST MODE) ---------- */
    let pendingAction = null;

    // Change to true or set localStorage.setItem('epatraseva_logged_in', '1') to test signed-in state
    function isUserLoggedIn() {
      return localStorage.getItem('epatraseva_logged_in') === '1';
    }

    function ensureLoginModal() {
      if (document.getElementById('epLoginModalBackdrop')) return;

      const style = document.createElement('style');
      style.textContent = `
        #epLoginModalBackdrop {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(15, 23, 42, 0.65);
          backdrop-filter: blur(4px);
          display: none;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        #epLoginModalBackdrop.open {
          display: flex;
        }
        #epLoginModalBox {
          position: relative;
          width: 100%;
          max-width: 480px;
          height: 85vh;
          max-height: 680px;
          background: #ffffff;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
          display: flex;
          flex-direction: column;
        }
        #epLoginModalBar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 8px 12px;
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
          font-family: system-ui, -apple-system, sans-serif;
          font-size: 12px;
          color: #475569;
        }
        #epDemoLoginBtn {
          background: #16a34a;
          color: #ffffff;
          border: none;
          border-radius: 6px;
          padding: 5px 10px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }
        #epDemoLoginBtn:hover {
          background: #15803d;
        }
        #epLoginModalClose {
          background: #e2e8f0;
          color: #0f172a;
          border: none;
          border-radius: 6px;
          width: 28px;
          height: 28px;
          font-size: 16px;
          line-height: 1;
          cursor: pointer;
        }
        #epLoginModalClose:hover {
          background: #cbd5e1;
        }
        #epLoginIframe {
          width: 100%;
          height: 100%;
          border: none;
          flex: 1;
        }
      `;
      document.head.appendChild(style);

      const modal = document.createElement('div');
      modal.id = 'epLoginModalBackdrop';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.innerHTML = `
        <div id="epLoginModalBox">
          <div id="epLoginModalBar">
            <span>Test Mode — No API Connected</span>
            <div style="display:flex; gap:8px; align-items:center;">
              <button type="button" id="epDemoLoginBtn">Simulate Sign In</button>
              <button type="button" id="epLoginModalClose" aria-label="Close popup">&times;</button>
            </div>
          </div>
          <iframe id="epLoginIframe" src="login.html" title="Sign In or Sign Up"></iframe>
        </div>
      `;
      document.body.appendChild(modal);

      function completeTestLogin() {
        localStorage.setItem('epatraseva_logged_in', '1');
        closeLoginModal();
        if (typeof pendingAction === 'function') {
          const runAfterLogin = pendingAction;
          pendingAction = null;
          runAfterLogin();
        }
      }

      // Allows login.html to notify main.js when a form/button inside login.html is submitted
      window.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'EPATRA_LOGIN_SUCCESS') {
          completeTestLogin();
        }
      });

      document.getElementById('epDemoLoginBtn').addEventListener('click', completeTestLogin);
      document.getElementById('epLoginModalClose').addEventListener('click', closeLoginModal);

      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeLoginModal();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('open')) {
          closeLoginModal();
        }
      });
    }

    function openLoginModal(afterLoginCallback) {
      ensureLoginModal();
      pendingAction = afterLoginCallback || null;
      const iframe = document.getElementById('epLoginIframe');
      if (iframe && !iframe.getAttribute('src')) {
        iframe.setAttribute('src', 'login.html');
      }
      document.getElementById('epLoginModalBackdrop').classList.add('open');
    }

    function closeLoginModal() {
      const modal = document.getElementById('epLoginModalBackdrop');
      if (modal) modal.classList.remove('open');
    }

    // Optional helper for testing in browser console: EPatraAuth.logout() / EPatraAuth.open()
    window.EPatraAuth = {
      open: openLoginModal,
      close: closeLoginModal,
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


    /* ---------- 4. REDIRECTIONS & POPUP TRIGGER ---------- */
    function handleRedirect(target) {
      if (!target) return;
      console.log('[EPatraSeva] Redirecting to:', target);
      window.location.href = target;
    }

    document.querySelectorAll('[data-redirect]').forEach(el => {
      const target = el.getAttribute('data-redirect');

      const onAction = (e) => {
        e.preventDefault();
        if (!isUserLoggedIn()) {
          openLoginModal(() => handleRedirect(target));
        } else {
          handleRedirect(target);
        }
      };

      el.addEventListener('click', onAction);
      if (el.getAttribute('role') === 'button') {
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') onAction(e);
        });
      }
    });

    // Trigger login.html popup on other buttons when not signed in
    document.addEventListener('click', (e) => {
      if (isUserLoggedIn()) return;

      const btn = e.target.closest('button, a.btn, [role="button"], [data-auth-required]');
      if (!btn) return;

      if (
        btn.hasAttribute('data-redirect') ||
        btn.hasAttribute('data-no-auth') ||
        btn.closest('#epLoginModalBackdrop') ||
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
      openLoginModal(() => {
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
