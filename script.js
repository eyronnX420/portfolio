(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  /* =========================
     THEME
  ========================= */
  try {
    root.dataset.theme = localStorage.getItem('theme') || 'dark';
  } catch (e) {
    root.dataset.theme = 'dark';
  }

  const themeBtn = $('#themeBtn');
  themeBtn?.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch (e) {}
  });

  /* =========================
     MOBILE MENU
  ========================= */
  const menuBtn = $('#menuBtn');
  const links = $('#links');

  const setMenu = open => {
    if (!links || !menuBtn) return;
    links.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  };

  menuBtn?.addEventListener('click', () => {
    setMenu(!links.classList.contains('open'));
  });

  $$('#links a').forEach(a => {
    a.addEventListener('click', () => setMenu(false));
  });

  /* =========================
     TYPING EFFECT
  ========================= */
  const lines = [
    [['k', 'const '], ['', 'aron = {']],
    [['', '  program: '], ['s', '"BSIT"'], ['', ',']],
    [['', '  focus: ['], ['s', '"web"'], ['', ', '], ['s', '"databases"'], ['', '],']],
    [['', '  learning: '], ['s', '"always"'], ['', ',']],
    [['', '};']]
  ];

  const out = $('#typed');
  if (out) {
    if (reduce) {
      out.innerHTML = lines
        .map(line => line.map(([cls, text]) => `<span class="${cls}">${text}</span>`).join(''))
        .join('\n');
    } else {
      let li = 0, si = 0, ci = 0, cur = null;

      const tick = () => {
        if (li >= lines.length) return;

        const [cls, text] = lines[li][si];
        if (ci === 0) {
          cur = document.createElement('span');
          cur.className = cls;
          out.appendChild(cur);
        }

        cur.textContent += text[ci++];
        let delay = 38 + Math.random() * 40;

        if (ci >= text.length) {
          ci = 0;
          si++;
          if (si >= lines[li].length) {
            li++;
            si = 0;
            out.append('\n');
            delay = 280;
          }
        }

        setTimeout(tick, delay);
      };

      setTimeout(tick, 900);
    }
  }

  /* =========================
     REPEATABLE STAGGERED SCROLL ANIMATIONS
  ========================= */
  // Animate the About Me heading and paragraphs separately so they reveal in sequence.
  const aboutSection = $('#about');
  if (aboutSection) {
    aboutSection.classList.remove('reveal');
    const aboutTitle = $('.title', aboutSection);
    aboutTitle?.classList.add('reveal');
    $$('.about-grid p', aboutSection).forEach(p => p.classList.add('reveal'));
  }

  // Skills and Education already have .reveal in the HTML.
  // Project cards are added here because they do not need extra HTML classes.
  const revealElements = $$('.reveal, .projects .card');

  revealElements.forEach(el => {
    el.classList.add('scroll-animate');

    // Stagger items according to their order inside their own container.
    const siblings = [...el.parentElement.children];
    const index = siblings.indexOf(el);
    el.style.setProperty('--delay', `${index * 130}ms`);
  });

  if ('IntersectionObserver' in window && !reduce) {
    const scrollObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Reveal when the item enters the viewport.
          entry.target.classList.add('visible');
        } else {
          // Reset after it leaves, allowing the animation to replay on return.
          entry.target.classList.remove('visible');
        }
      });
    }, {
      threshold: 0.12
    });

    revealElements.forEach(el => scrollObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('visible'));
  }

  /* =========================
     PROGRESS, NAV, BACK TO TOP, TIMELINE
  ========================= */
  const bar = $('#progress');
  const nav = $('#nav');
  const toTop = $('#toTop');
  const tl = $('.timeline');

  const onScroll = () => {
    const max = root.scrollHeight - innerHeight;

    if (bar) {
      bar.style.width = (max > 0 ? scrollY / max * 100 : 0) + '%';
    }
    nav?.classList.toggle('scrolled', scrollY > 10);
    toTop?.classList.toggle('show', scrollY > 600);

    if (tl) {
      const r = tl.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / Math.max(r.height, 1)));
      tl.style.setProperty('--tl', p * 100 + '%');
    }
  };

  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTop?.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* =========================
     ACTIVE NAV LINK
  ========================= */
  const navLinks = $$('#links a');

  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(a => {
            a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
          });
        }
      });
    }, {
      rootMargin: '-45% 0px -50% 0px'
    });

    $$('main section').forEach(section => spy.observe(section));
  }

  /* =========================
     PROJECT FILTER
  ========================= */
  const cards = $$('.card');

  $$('.chip').forEach(chip => {
    chip.addEventListener('click', () => {
      $$('.chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');

      const filter = chip.dataset.filter;
      cards.forEach(card => {
        const categories = (card.dataset.cat || '').split(' ');
        const show = filter === 'all' || categories.includes(filter);
        card.classList.toggle('hide', !show);

        if (show) {
          card.classList.remove('pop');
          void card.offsetWidth;
          card.classList.add('pop');
        }
      });
    });
  });

  /* =========================
     3D TILT ON PROJECT CARDS
  ========================= */
  if (!reduce && matchMedia('(hover:hover)').matches) {
    cards.forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(700px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* =========================
     PARTICLE BACKGROUND
  ========================= */
  if (!reduce) {
    const canvas = document.createElement('canvas');
    canvas.id = 'particleCanvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);

    const ctx = canvas.getContext('2d');
    if (ctx) {
      let width = 0, height = 0, particles = [], raf = 0;
      const colors = ['56, 189, 248', '125, 211, 252', '157, 167, 179'];
      const dark = () => root.dataset.theme !== 'light';

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        width = innerWidth;
        height = innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const count = Math.min(65, Math.max(22, Math.floor(width / 20)));
        particles = Array.from({ length: count }, () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.32,
          vy: (Math.random() - 0.5) * 0.32,
          r: Math.random() * 1.7 + 0.6,
          c: colors[Math.floor(Math.random() * colors.length)]
        }));
      };

      const draw = () => {
        ctx.clearRect(0, 0, width, height);
        const maxDist = width < 600 ? 85 : 125;
        const isDark = dark();

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -5) p.x = width + 5;
          if (p.x > width + 5) p.x = -5;
          if (p.y < -5) p.y = height + 5;
          if (p.y > height + 5) p.y = -5;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${isDark ? p.c : '70, 73, 80'},.6)`;
          ctx.fill();

          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const d = Math.hypot(p.x - q.x, p.y - q.y);

            if (d < maxDist) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.strokeStyle = `rgba(${isDark ? '56,189,248' : '70,73,80'},${(1 - d / maxDist) * (isDark ? 0.12 : 0.2)})`;
              ctx.lineWidth = 0.7;
              ctx.stroke();
            }
          }
        }

        raf = requestAnimationFrame(draw);
      };

      resize();
      draw();
      addEventListener('resize', resize, { passive: true });

      document.addEventListener('visibilitychange', () => {
        cancelAnimationFrame(raf);
        if (!document.hidden) draw();
      });
    }
  }
})();
