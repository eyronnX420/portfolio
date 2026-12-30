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
     SLOW, REPEATABLE STAGGERED SCROLL ANIMATIONS
  ========================= */
  // Reveal About Me content item by item instead of animating the whole section.
  const aboutSection = $('#about');
  if (aboutSection) {
    aboutSection.classList.remove('reveal');
    $('.title', aboutSection)?.classList.add('reveal');
    $$('.about-grid p', aboutSection).forEach(p => p.classList.add('reveal'));
  }

  // Include project cards; other sections already mark their items with .reveal.
  const revealElements = $$('.reveal, .projects .card');

  revealElements.forEach(el => {
    el.classList.add('scroll-animate');

    // Calculate the order within each section/grid, so each item enters in sequence.
    const siblings = [...el.parentElement.children];
    const index = siblings.indexOf(el);
    el.style.setProperty('--reveal-delay', `${Math.min(index, 3) * 260}ms`);
  });

  if ('IntersectionObserver' in window && !reduce) {
    const scrollObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        } else {
          // Reset when out of view so the animation can play again on the next visit.
          entry.target.classList.remove('visible');
        }
      });
    }, {
      threshold: 0.16,
      rootMargin: '0px 0px -8% 0px'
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
     PROJECT SCREENSHOT GALLERIES
     Images load only after clicking "View Project".
  ========================= */
  const projectGalleries = {
    'makati-home-ville': {
      title: 'Makati Home Ville',
      images: [
        {
          src: 'assets/makati-home-ville-homepage.webp',
          alt: 'Makati Home Ville public homepage showing the community portal introduction and navigation.',
          caption: 'Public homepage'
        },
        {
          src: 'assets/makati-home-ville-admin-dashboard.webp',
          alt: 'Makati Home Ville HOA admin dashboard showing complaints, reservations, residents, and announcements.',
          caption: 'HOA admin dashboard'
        }
      ]
    },
    boardingfinder: {
      title: 'BoardingFinder',
      images: [
        {
          src: 'assets/boardingfinder-homepage.webp',
          alt: 'BoardingFinder landing page introducing the boarding house locator.',
          caption: 'Landing page'
        },
        {
          src: 'assets/boardingfinder-search-map.webp',
          alt: 'BoardingFinder property search page with filters and an interactive map.',
          caption: 'Property search and map'
        },
        {
          src: 'assets/boardingfinder-admin-dashboard.webp',
          alt: 'BoardingFinder admin dashboard showing listing statistics and property management.',
          caption: 'Admin dashboard'
        }
      ]
    },
    'valorant-training-aim': {
      title: 'Valorant Training Aim',
      images: [
        {
          src: 'assets/valorant-training-gameplay.webp',
          alt: 'Gameplay screenshot showing the 3D training arena, weapon, targets, and performance HUD.',
          caption: '3D aim training gameplay'
        },
        {
          src: 'assets/valorant-training-menu.webp',
          alt: 'Valorant Training Aim start menu with Play Training, Settings, and Fullscreen options.',
          caption: 'Game start menu'
        }
      ]
    },
    'yolov5-object-detection': {
      title: 'YOLOv5 Object Detection',
      images: [
        {
          src: 'assets/yolov5-shoe-detection.webp',
          alt: 'YOLOv5 object detection running on a camera feed with a bounding box around a shoe.',
          caption: 'Shoe detection'
        },
        {
          src: 'assets/yolov5-person-phone-detection.webp',
          alt: 'YOLOv5 object detection showing bounding boxes for a person and a cellphone.',
          caption: 'Person and cellphone detection'
        }
      ]
    }
  };

  const galleryModal = $('#galleryModal');
  const galleryPanel = $('.gallery-panel', galleryModal || document);
  const galleryTitle = $('#galleryTitle');
  const galleryImage = $('#galleryImage');
  const galleryCaption = $('#galleryCaption');
  const galleryCounter = $('#galleryCounter');
  const galleryThumbnails = $('#galleryThumbnails');
  const galleryPrev = $('#galleryPrev');
  const galleryNext = $('#galleryNext');
  const galleryClose = $('.gallery-close', galleryModal || document);

  let activeGallery = null;
  let activeGalleryIndex = 0;
  let lastGalleryTrigger = null;
  let galleryCloseTimer = null;

  const renderGalleryImage = () => {
    if (!activeGallery || !galleryImage) return;

    const image = activeGallery.images[activeGalleryIndex];
    galleryImage.classList.add('is-switching');
    galleryImage.src = image.src;
    galleryImage.alt = image.alt;
    galleryCaption.textContent = image.caption;
    galleryCounter.textContent = `${activeGalleryIndex + 1} / ${activeGallery.images.length}`;

    [...galleryThumbnails.children].forEach((thumbnail, index) => {
      const selected = index === activeGalleryIndex;
      thumbnail.classList.toggle('active', selected);
      thumbnail.setAttribute('aria-current', selected ? 'true' : 'false');
    });

    requestAnimationFrame(() => {
      requestAnimationFrame(() => galleryImage.classList.remove('is-switching'));
    });
  };

  const moveGallery = direction => {
    if (!activeGallery) return;
    const total = activeGallery.images.length;
    activeGalleryIndex = (activeGalleryIndex + direction + total) % total;
    renderGalleryImage();
  };

  const openGallery = (galleryId, trigger) => {
    const gallery = projectGalleries[galleryId];
    if (!gallery || !galleryModal) return;

    window.clearTimeout(galleryCloseTimer);
    activeGallery = gallery;
    activeGalleryIndex = 0;
    lastGalleryTrigger = trigger;

    galleryTitle.textContent = gallery.title;
    galleryThumbnails.replaceChildren();

    gallery.images.forEach((image, index) => {
      const thumbnail = document.createElement('button');
      thumbnail.type = 'button';
      thumbnail.className = 'gallery-thumbnail';
      thumbnail.setAttribute('aria-label', `Show image ${index + 1}: ${image.caption}`);
      thumbnail.setAttribute('aria-current', index === 0 ? 'true' : 'false');

      const thumbnailImage = document.createElement('img');
      thumbnailImage.src = image.src;
      thumbnailImage.alt = '';
      thumbnailImage.loading = 'lazy';
      thumbnail.appendChild(thumbnailImage);
      thumbnail.addEventListener('click', () => {
        activeGalleryIndex = index;
        renderGalleryImage();
      });
      galleryThumbnails.appendChild(thumbnail);
    });

    renderGalleryImage();
    galleryModal.hidden = false;
    galleryModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('gallery-open');

    requestAnimationFrame(() => {
      galleryModal.classList.add('is-open');
      galleryClose?.focus();
    });
  };

  const closeGallery = () => {
    if (!galleryModal || galleryModal.hidden) return;

    galleryModal.classList.remove('is-open');
    galleryModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('gallery-open');

    galleryCloseTimer = window.setTimeout(() => {
      galleryModal.hidden = true;
      galleryImage.removeAttribute('src');
      galleryImage.alt = '';
      galleryThumbnails.replaceChildren();
      activeGallery = null;
    }, 280);

    lastGalleryTrigger?.focus();
  };

  if (galleryModal) {
    $$('[data-gallery]').forEach(button => {
      button.addEventListener('click', () => {
        openGallery(button.dataset.gallery, button);
      });
    });

    galleryModal.addEventListener('click', event => {
      if (event.target.closest('[data-gallery-close]')) closeGallery();
    });

    galleryPrev?.addEventListener('click', () => moveGallery(-1));
    galleryNext?.addEventListener('click', () => moveGallery(1));

    document.addEventListener('keydown', event => {
      if (galleryModal.hidden) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeGallery();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        moveGallery(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        moveGallery(1);
      } else if (event.key === 'Tab' && galleryPanel) {
        const focusable = [...galleryPanel.querySelectorAll('button:not([disabled])')];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    });
  }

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
