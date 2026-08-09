/* ==========================================================================
   DAVINCI AI — GOOGLE OMNI LANDING PAGE
   Vanilla JS: nav state, mobile menu, prompt generator, reveal animations,
   spotlight cards, custom cursor, scroll progress, back-to-top.
   ========================================================================== */

const scroll = new LocomotiveScroll({
  el: document.querySelector('body'),
  smooth: true
});


document.addEventListener('DOMContentLoaded', () => {

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  /* ---------------------------------------------------------------------
     1. STICKY NAVBAR STATE
  --------------------------------------------------------------------- */
  const navbar = document.getElementById('navbar');
  function updateNavbarState(){
    if (window.scrollY > 24) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  }
  updateNavbarState();
  window.addEventListener('scroll', updateNavbarState, { passive: true });

  /* ---------------------------------------------------------------------
     2. SCROLL PROGRESS BAR
  --------------------------------------------------------------------- */
  const scrollProgress = document.getElementById('scrollProgress');
  function updateScrollProgress(){
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = pct + '%';
  }
  updateScrollProgress();
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  window.addEventListener('resize', updateScrollProgress);

  /* ---------------------------------------------------------------------
     3. MOBILE MENU TOGGLE
  --------------------------------------------------------------------- */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  let menuOpen = false;

  function openMenu(){
    menuOpen = true;
    hamburger.classList.add('active');
    hamburger.setAttribute('aria-expanded', 'true');
    hamburger.setAttribute('aria-label', 'Close menu');
    mobileMenu.classList.add('open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu(){
    menuOpen = false;
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Open menu');
    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  hamburger.addEventListener('click', () => {
    menuOpen ? closeMenu() : openMenu();
  });
  mobileMenu.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  /* ---------------------------------------------------------------------
     4. SMOOTH SCROLL FOR ANCHOR LINKS
  --------------------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e){
      const targetId = this.getAttribute('href');
      if (targetId.length <= 1) return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const navHeight = navbar.offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;
      window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      if (menuOpen) closeMenu();
    });
  });

  /* ---------------------------------------------------------------------
     5. ESCAPE KEY CLOSES MENU
  --------------------------------------------------------------------- */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape'){
      if (menuOpen) closeMenu();
    }
  });

  /* ---------------------------------------------------------------------
     6. INTERSECTION OBSERVER — REVEAL ANIMATIONS
  --------------------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion){
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting){
          const el = entry.target;
          const delay = parseInt(el.dataset.delay || '0', 10);
          setTimeout(() => el.classList.add('in-view'), delay);
          revealObserver.unobserve(el);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in-view'));
  }

  /* ---------------------------------------------------------------------
     7. FEATURE CARD SPOTLIGHT EFFECT (cursor-following light)
  --------------------------------------------------------------------- */
  const spotlightCards = document.querySelectorAll('.spotlight-card');
  spotlightCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty('--mx', x + '%');
      card.style.setProperty('--my', y + '%');
    });
  });

  /* ---------------------------------------------------------------------
     8. AI PROMPT GENERATOR
  --------------------------------------------------------------------- */
  const promptInput = document.getElementById('promptInput');
  const charCounter = document.getElementById('charCounter');
  const generateBtn = document.getElementById('generateBtn');
  const generateBtnText = document.getElementById('generateBtnText');
  const previewCard = document.getElementById('previewCard');
  const chipRow = document.getElementById('chipRow');
  const MAX_CHARS = 500;

  function autoExpand(){
    promptInput.style.height = 'auto';
    promptInput.style.height = Math.min(promptInput.scrollHeight, 220) + 'px';
  }

  function updateCounterAndButton(){
    const len = promptInput.value.length;
    charCounter.textContent = `${len} / ${MAX_CHARS}`;
    generateBtn.disabled = len === 0;
  }

  promptInput.addEventListener('input', () => {
    autoExpand();
    updateCounterAndButton();
  });

  // Suggestion chips insert prompt text
  chipRow.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    promptInput.value = chip.dataset.prompt;
    promptInput.focus();
    autoExpand();
    updateCounterAndButton();
  });

  // Generate button — simulated generation flow
  let isGenerating = false;
  generateBtn.addEventListener('click', () => {
    if (generateBtn.disabled || isGenerating) return;
    startGeneration();
  });

  function startGeneration(){
    isGenerating = true;
    generateBtn.classList.add('loading');
    generateBtn.disabled = true;
    generateBtnText.innerHTML = '';
    const spinner = document.createElement('span');
    spinner.className = 'spinner';
    generateBtn.insertBefore(spinner, generateBtn.querySelector('span') || null);
    generateBtnText.textContent = 'Generating...';

    // simulate async generation
    setTimeout(() => {
      finishGeneration();
    }, 2200);
  }

  function finishGeneration(){
    isGenerating = false;
    const spinner = generateBtn.querySelector('.spinner');
    if (spinner) spinner.remove();
    generateBtn.classList.remove('loading');
    generateBtnText.textContent = 'Generate Video';
    generateBtn.disabled = promptInput.value.length === 0;

    renderPreview(promptInput.value);
  }

  function renderPreview(promptText){
    previewCard.innerHTML = `
      <div class="preview-inner">
        <div class="preview-media">
        <video src="A_cinematic_product_ad_with_dr.mp4" autoplay  loop alt="Generated video preview></video>
         
          <span class="preview-badge"><i class="fa-solid fa-sparkles"></i> Google Gemini Omni</span>
          <button class="preview-play" id="previewPlay" aria-label="Play generated video">
            <i class="fa-solid fa-play" id="previewPlayIcon"></i>
          </button>
        </div>
        <div class="preview-controls">
          <button class="ctrl-btn primary" id="downloadBtn">
            <i class="fa-solid fa-download"></i> Download
          </button>
          <button class="ctrl-btn" id="regenerateBtn">
            <i class="fa-solid fa-rotate"></i> Regenerate
          </button>
          <button class="ctrl-btn" id="refineBtn">
            <i class="fa-solid fa-pen"></i> Refine Prompt
          </button>
        </div>
      </div>
    `;

    requestAnimationFrame(() => {
      previewCard.classList.add('show');
    });

    // Play/Pause toggle
    const playBtn = document.getElementById('previewPlay');
    const playIcon = document.getElementById('previewPlayIcon');
    let playing = false;
    playBtn.addEventListener('click', () => {
      playing = !playing;
      playIcon.classList.toggle('fa-play', !playing);
      playIcon.classList.toggle('fa-pause', playing);
      playBtn.setAttribute('aria-label', playing ? 'Pause generated video' : 'Play generated video');
    });

    // Download (simulated)
    document.getElementById('downloadBtn').addEventListener('click', () => {
      const link = document.createElement('a');
      link.href = 'A_cinematic_product_ad_with_dr.mp4';
      link.download = 'A_cinematic_product_ad_with_dr.mp4';
      document.body.appendChild(link);
      link.click();
      link.remove();
    });

    // Regenerate — re-run the generation animation
    document.getElementById('regenerateBtn').addEventListener('click', () => {
      previewCard.classList.remove('show');
      setTimeout(() => startGeneration(), 350);
    });

    // Refine prompt — focus textarea back
    document.getElementById('refineBtn').addEventListener('click', () => {
      promptInput.focus();
      window.scrollTo({
        top: document.getElementById('generator').getBoundingClientRect().top + window.scrollY - navbar.offsetHeight - 20,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  /* ---------------------------------------------------------------------
     9. SHOWCASE / AUDIENCE PLAY BUTTONS (visual-only interaction)
  --------------------------------------------------------------------- */
  document.querySelectorAll('.play-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      btn.style.transform = 'translate(-50%,-50%) scale(0.85)';
      setTimeout(() => { btn.style.transform = ''; }, 180);
    });
  });

  /* ---------------------------------------------------------------------
     10. BACK TO TOP
  --------------------------------------------------------------------- */
  const backToTop = document.getElementById('backToTop');
  function updateBackToTop(){
    if (window.scrollY > 500) backToTop.classList.add('show');
    else backToTop.classList.remove('show');
  }
  updateBackToTop();
  window.addEventListener('scroll', updateBackToTop, { passive: true });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  /* ---------------------------------------------------------------------
     11. CUSTOM CURSOR (desktop only)
  --------------------------------------------------------------------- */
  if (isTouchDevice){
    document.body.classList.add('no-cursor');
  } else {
    const cursorDot = document.getElementById('cursorDot');
    const cursorRing = document.getElementById('cursorRing');
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = mouseX + 'px';
      cursorDot.style.top = mouseY + 'px';
    });

    function animateRing(){
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      cursorRing.style.left = ringX + 'px';
      cursorRing.style.top = ringY + 'px';
      requestAnimationFrame(animateRing);
    }
    animateRing();

    const growTargets = 'a, button, .chip, input, textarea, .feature-card, .showcase-card, .audience-card, .pf-card';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(growTargets)) cursorRing.classList.add('grow');
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(growTargets)) cursorRing.classList.remove('grow');
    });

    document.addEventListener('mouseleave', () => {
      cursorDot.style.opacity = '0';
      cursorRing.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      cursorDot.style.opacity = '1';
      cursorRing.style.opacity = '1';
    });
  }

  /* ---------------------------------------------------------------------
     12. INITIAL STATE
  --------------------------------------------------------------------- */
  updateCounterAndButton();
});
