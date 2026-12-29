
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;

  /* =========================
     THEME TOGGLE
  ========================= */

  try {
    root.dataset.theme = localStorage.getItem('theme') || 'dark';
  } catch (e) {
    root.dataset.theme = 'dark';
  }

  $('#themeBtn').addEventListener('click', () => {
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
    links.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
  };

  menuBtn.addEventListener('click', () => {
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

  if (reduce) {
    out.innerHTML = lines
      .map(line =>
        line.map(([cls, text]) =>
          `<span class="${cls}">${text}</span>`
        ).join('')
      ).join('\n');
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


  /* =========================
     REPEATABLE SCROLL ANIMATIONS
  ========================= */

  const revealElements = $$('.reveal, .projects .card');

  // Add animation classes and stagger delays.
  revealElements.forEach(el => {
    el.classList.add('scroll-animate');

    // Stagger skill, project, and education cards.
    if (
      el.classList.contains('skill') ||
      el.classList.contains('card') ||
      el.classList.contains('step')
    ) {
      const siblings = [...el.parentElement.children];
      const index = siblings.indexOf(el);

      el.style.setProperty('--delay', `${index * 100}ms`);
    }
  });

  if ('IntersectionObserver' in window && !reduce) {

    const scrollObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            // Show animation when entering the screen.
            entry.target.classList.add('visible');
          } else {
            // Reset animation when leaving the screen.
            entry.target.classList.remove('visible');
          }
        });
      },
      {
        threshold: 0.12
      }
    );

    revealElements.forEach(el => {
      scrollObserver.observe(el);
    });

  } else {
    // Show everything when animations are unavailable or disabled.
    revealElements.forEach(el => {
      el.classList.add('visible');
    });
  }


  /* =========================
     SCROLL PROGRESS
     NAVBAR
     BACK TO TOP
     EDUCATION TIMELINE
  ========================= */

  const bar = $('#progress');
  const nav = $('#nav');
  const toTop = $('#toTop');
  const tl = $('.timeline');

  const onScroll = () => {
    const max = root.scrollHeight - innerHeight;

    // Scroll progress bar.
    bar.style.width =
      (max > 0 ? scrollY / max * 100 : 0) + '%';

    // Navbar effect.
    nav.classList.toggle('scrolled', scrollY > 10);

    // Back-to-top button.
    toTop.classList.toggle('show', scrollY > 600);

    // Education timeline progress.
    const r = tl.getBoundingClientRect();

    const p = Math.min(
      1,
      Math.max(0, (innerHeight * 0.7 - r.top) / r.height)
    );

    tl.style.setProperty('--tl', p * 100 + '%');
  };

  addEventListener('scroll', onScroll, { passive: true });

  onScroll();

  toTop.addEventListener('click', () => {
    scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });


  /* =========================
     ACTIVE NAVIGATION LINK
  ========================= */

  const navLinks = $$('#links a');

  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(a => {
          a.classList.toggle(
            'active',
            a.getAttribute('href') === '#' + entry.target.id
          );
        });
      }
    });
  }, {
    rootMargin: '-45% 0px -50% 0px'
  });

  $$('main section').forEach(section => {
    spy.observe(section);
  });


  /* =========================
     PROJECT FILTER
  ========================= */

  const cards = $$('.card');

  $$('.chip').forEach(chip => {
    chip.addEventListener('click', () => {

      $$('.chip').forEach(c => {
        c.classList.remove('active');
      });

      chip.classList.add('active');

      const filter = chip.dataset.filter;

      cards.forEach(card => {
        const show =
          filter === 'all' ||
          card.dataset.cat.split(' ').includes(filter);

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

        card.style.transform =
          `perspective(700px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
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

      let width = 0;
      let height = 0;
      let particles = [];
      let raf = 0;

      const colors = [
        '56, 189, 248',
        '125, 211, 252',
        '157, 167, 179'
      ];

      const dark = () => root.dataset.theme !== 'light';

      const resize = () => {

        const dpr = Math.min(
          window.devicePixelRatio || 1,
          1.5
        );

        width = innerWidth;
        height = innerHeight;

        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const count = Math.min(
          65,
          Math.max(22, Math.floor(width / 20))
        );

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
        const d0 = dark();

        for (let i = 0; i < particles.length; i++) {

          const p = particles[i];

          p.x += p.vx;
          p.y += p.vy;

          if (p.x < -5) p.x = width + 5;
          if (p.x > width + 5) p.x = -5;
          if (p.y < -5) p.y = height + 5;
          if (p.y > height + 5) p.y = -5;

          // Draw particle.
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);

          ctx.fillStyle =
            `rgba(${d0 ? p.c : '70, 73, 80'},.6)`;

          ctx.fill();

          // Connect nearby particles.
          for (let j = i + 1; j < particles.length; j++) {

            const q = particles[j];
            const d = Math.hypot(p.x - q.x, p.y - q.y);

            if (d < maxDist) {

              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);

              ctx.strokeStyle =
                `rgba(${d0 ? '56,189,248' : '70,73,80'},${(1 - d / maxDist) * (d0 ? 0.12 : 0.2)})`;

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

        if (!document.hidden) {
          draw();
        }
      });
    }
  }

})();
