/* =====================================================
   KB Portfolio — Animation & Interaction Engine
   ===================================================== */

'use strict';

/* ---- 1. NAV SCROLL STATE ---- */
const initNav = () => {
  const nav = document.querySelector('.nav');
  if (!nav) return;

  const onScroll = () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 20);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
};


/* ---- 2. SCROLL REVEAL (Intersection Observer) ---- */
const initReveal = () => {
  const elements = document.querySelectorAll('[data-reveal]');
  if (!elements.length) return;

  // Skip if user prefers reduced motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    elements.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: '0px 0px -48px 0px',
    }
  );

  elements.forEach(el => observer.observe(el));
};


/* ---- 3. STAGGERED LIST REVEAL ---- */
const initStaggerReveal = () => {
  const groups = document.querySelectorAll('[data-stagger]');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const children = entry.target.querySelectorAll('[data-stagger-item]');
          children.forEach((child, i) => {
            setTimeout(() => {
              child.classList.add('is-visible');
            }, i * 80);
          });
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: '0px 0px -40px 0px' }
  );

  groups.forEach(g => observer.observe(g));
};


/* ---- 4. PARALLAX HERO ELEMENTS ---- */
const initParallax = () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(max-width: 768px)').matches) return;

  const parallaxEls = document.querySelectorAll('[data-parallax]');
  if (!parallaxEls.length) return;

  let ticking = false;

  const update = () => {
    const sy = window.scrollY;
    parallaxEls.forEach(el => {
      const speed = parseFloat(el.dataset.parallax) || 0.3;
      el.style.transform = `translateY(${sy * speed}px)`;
    });
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
};


/* ---- 5. READING PROGRESS BAR (Case Studies) ---- */
const initProgressBar = () => {
  const bar = document.querySelector('.progress-bar');
  if (!bar) return;

  const update = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = `${Math.min(progress, 100)}%`;
  };

  window.addEventListener('scroll', update, { passive: true });
  update();
};


/* ---- 6. CASE STUDY SIDE NAV HIGHLIGHT ---- */
const initSideNav = () => {
  const sideNav = document.querySelector('.cs-sidenav');
  if (!sideNav) return;

  const links = sideNav.querySelectorAll('.cs-sidenav__link');
  const sections = [];

  links.forEach(link => {
    const targetId = link.getAttribute('href')?.replace('#', '');
    const section = document.getElementById(targetId);
    if (section) sections.push({ link, section });
  });

  if (!sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          links.forEach(l => l.classList.remove('is-active'));
          const activeLink = sections.find(s => s.section === entry.target)?.link;
          if (activeLink) activeLink.classList.add('is-active');
        }
      });
    },
    {
      rootMargin: '-20% 0px -60% 0px',
    }
  );

  sections.forEach(({ section }) => observer.observe(section));
};


/* ---- 7. SMOOTH ANCHOR SCROLL ---- */
const initSmoothScroll = () => {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const targetId = anchor.getAttribute('href').slice(1);
      const target = document.getElementById(targetId);
      if (!target) return;

      e.preventDefault();

      const navH = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue('--nav-h'),
        10
      ) || 68;

      const top = target.getBoundingClientRect().top + window.scrollY - navH - 16;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
};


/* ---- 8. PROJECT CARD HOVER TILT (subtle, desktop only) ---- */
const initCardTilt = () => {
  if (window.matchMedia('(hover: none)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cards = document.querySelectorAll('.project-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);

      card.style.transform = `
        translateY(-6px)
        rotateX(${-dy * 2.5}deg)
        rotateY(${dx * 2.5}deg)
      `;
      card.style.transformOrigin = 'center center';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transformOrigin = '';
    });
  });
};


/* ---- 9. ACTIVE NAV LINK ---- */
const initActiveNavLink = () => {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (
      href === path ||
      (path === '' && href === 'index.html') ||
      (path.includes('case-study') && href === 'index.html#work')
    ) {
      link.classList.add('is-active');
    }
  });
};


/* ---- 10. COUNTER ANIMATION ---- */
const animateCounter = (el) => {
  const target = parseFloat(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  const prefix = el.dataset.prefix || '';
  const duration = 1400;
  const steps = 60;
  const stepDuration = duration / steps;
  let current = 0;
  let step = 0;

  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  const tick = setInterval(() => {
    step++;
    const progress = easeOut(step / steps);
    current = target * progress;
    el.textContent = prefix + (Number.isInteger(target) ? Math.round(current) : current.toFixed(1)) + suffix;
    if (step >= steps) {
      clearInterval(tick);
      el.textContent = prefix + target + suffix;
    }
  }, stepDuration);
};

const initCounters = () => {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(c => observer.observe(c));
};


/* ---- 11. PAGE LOAD FADE ---- */
const initPageFade = () => {
  document.body.classList.add('page-fade');
};


/* ---- 12. CARD SCROLL ZOOM (parallax grow on scroll) ---- */
const initCardScrollZoom = () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const imgs = document.querySelectorAll('.project-card__img');
  if (!imgs.length) return;

  let ticking = false;

  const updateScales = () => {
    const vh = window.innerHeight;

    imgs.forEach(img => {
      const visual = img.closest('.project-card__visual') || img;
      const rect   = visual.getBoundingClientRect();
      const cardCenter = rect.top + rect.height / 2;

      // progress: 0 when card centre is at viewport bottom → 1 when at viewport centre
      const raw      = 1 - (cardCenter - vh * 0.5) / (vh * 0.5);
      const progress = Math.max(0, Math.min(1, raw));
      const scale    = 1 + progress * 0.06;   // 1.0 → 1.06

      img.style.setProperty('--scroll-scale', scale);
    });

    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateScales);
      ticking = true;
    }
  }, { passive: true });

  updateScales(); // run once immediately
};


/* ---- INIT ALL ---- */
document.addEventListener('DOMContentLoaded', () => {
  initPageFade();
  initNav();
  initReveal();
  initStaggerReveal();
  initParallax();
  initProgressBar();
  initSideNav();
  initSmoothScroll();
  initCardTilt();
  initActiveNavLink();
  initCounters();
  initCardScrollZoom();
});
