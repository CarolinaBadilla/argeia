(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Navbar scroll state & Mobile Hamburger Menu
     ------------------------------------------------------------------------ */
  const navbar = document.getElementById('navbar');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  const handleNavbarScroll = () => {
    if (!navbar) return;
    navbar.classList.toggle('is-scrolled', window.scrollY > 18);
  };

  window.addEventListener('scroll', handleNavbarScroll, { passive: true });
  handleNavbarScroll();

  const setMenuOpen = (isOpen) => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
    mobileMenu.classList.toggle('is-open', isOpen);
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const currentlyOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 960 && mobileMenu.classList.contains('is-open')) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Active Section Highlighting in Navbar
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('.navbar__nav .nav-link'));
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === activeId);
          });
        });
      },
      { rootMargin: '-32% 0px -55% 0px', threshold: 0 }
    );

    observedSections.forEach((sec) => sectionObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     3. Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     4. Che, Raúl — Interactive Preview Tabs & Quick Queries
     ------------------------------------------------------------------------ */
  const mockupTabs = document.querySelectorAll('.mockup-tab');
  const mockupPanels = document.querySelectorAll('.mockup-panel');

  mockupTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      mockupTabs.forEach((btn) => {
        const active = btn === tab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      mockupPanels.forEach((panel) => {
        panel.classList.toggle('is-active', panel.dataset.panel === target);
      });
    });
  });

  const promptResponses = {
    bomba: {
      userMeta: 'Turno Mañana · Supervisor',
      question: 'Che Raúl, ¿cómo quedó la Bomba B-04 en el turno noche?',
      answer:
        'A las <strong>02:18 hs</strong> el operador reportó por voz una vibración leve en <strong>B-04 (QR #EQ-204)</strong>. Se cruzó con pico de 74 °C del sensor IoT. A las 02:55 hs se purgó el filtro y la temperatura estabilizó en <strong>61 °C</strong>.',
      chips: ['Foto adjunta #14', 'Sensor IoT OK', 'Decisión: supervisión']
    },
    resumen: {
      userMeta: 'Turno Mañana · Jefe de Planta',
      question: 'Dame el resumen ejecutivo del turno noche antes de la reunión.',
      answer:
        'Se registraron <strong>11 novedades por voz</strong> y <strong>2 alertas cruzadas</strong> en 8 horas, todas vinculadas a su código QR. Válvula V-11 quedó con mantenimiento preventivo cerrado y evidencia fotográfica completa.',
      chips: ['11 reportes auditados', 'Evidencia fotográfica', 'Traspaso completo']
    },
    pendientes: {
      userMeta: 'Turno Mañana · Mantenimiento',
      question: '¿Hay algún punto crítico para revisar primero en campo?',
      answer:
        'Sí: <strong>Compresor C-02 (QR #CP-02)</strong> presentó +8% de presión en sensor de descarga junto a reporte de radio sobre ruido metálico a las 05:40 hs. Se sugiere inspección visual prioritaria del equipo humano.',
      chips: ['Prioridad alta', 'Alerta cruzada', 'Requiere decisión humana']
    }
  };

  const chatFeed = document.getElementById('raul-chat-feed');
  const promptChips = document.querySelectorAll('.prompt-chip');

  const renderChatScenario = (key) => {
    const data = promptResponses[key];
    if (!chatFeed || !data) return;

    chatFeed.innerHTML = `
      <div class="chat-msg chat-msg--user">
        <span class="chat-msg__meta">${data.userMeta}</span>
        <p>${data.question}</p>
      </div>
      <div class="chat-msg chat-msg--raul">
        <span class="chat-msg__meta">Che, Raúl · Bitácora verificada</span>
        <p>${data.answer}</p>
        <div class="chat-msg__chips">
          ${data.chips.map((c) => `<span>${c}</span>`).join('')}
        </div>
      </div>
    `;

    promptChips.forEach((chip) => {
      chip.classList.toggle('is-selected', chip.dataset.prompt === key);
    });
  };

  if (promptChips.length) {
    promptChips[0].classList.add('is-selected');
    promptChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        renderChatScenario(chip.dataset.prompt);
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Contact & Pilots Form — Web3Forms Integration + Validation
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contact-form');
  const formError = document.getElementById('form-error');
  const formSuccess = document.getElementById('form-success');
  const formSuccessSummary = document.getElementById('form-success-summary');
  const formResetBtn = document.getElementById('form-reset-btn');
  const submitBtn = document.getElementById('contact-submit-btn');
  const submitLabel = document.getElementById('contact-submit-label');

  const showFormError = (msg) => {
    if (!formError) return;
    formError.textContent = msg;
    formError.hidden = false;
  };

  if (contactForm && formSuccess) {
    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const nombre = contactForm.nombre.value.trim();
      const empresa = contactForm.empresa.value.trim();
      const rubro = contactForm.rubro.value.trim();
      const contacto = contactForm.contacto.value.trim();
      const mensaje = contactForm.mensaje.value.trim();
      const interesInput = contactForm.querySelector('input[name="interes"]:checked');
      const interes = interesInput ? interesInput.value : 'Piloto de Che, Raúl';
      const botcheckInput = contactForm.querySelector('input[name="botcheck"]');
      const botcheck = botcheckInput && botcheckInput.checked ? '1' : '';

      if (!nombre || !empresa || !rubro || !contacto || !mensaje) {
        showFormError('Por favor completá todos los campos obligatorios para que podamos responderte.');
        return;
      }

      const accessKey = import.meta.env.VITE_WEB3FORMS_KEY;
      if (!accessKey) {
        showFormError('Falta configurar la variable de entorno VITE_WEB3FORMS_KEY para enviar consultas.');
        return;
      }

      if (formError) {
        formError.hidden = true;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = 'Enviando...';

      const payload = {
        access_key: accessKey,
        subject: 'Nueva consulta desde la web de aristia',
        from_name: 'Web aristia',
        cc: 'nazapekas@gmail.com, princiclozzanara3@gmail.com',
        botcheck,
        nombre,
        empresa,
        rubro,
        contacto,
        interes,
        mensaje
      };

      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (response.ok && result.success) {
          if (formSuccessSummary) {
            formSuccessSummary.textContent = `Gracias, ${nombre}. Enviamos tu consulta sobre "${interes}" para ${empresa} (${rubro}). El equipo de aristia se pondrá en contacto vía ${contacto}.`;
          }
          contactForm.reset();
          contactForm.hidden = true;
          formSuccess.hidden = false;
        } else {
          showFormError(
            result.message || 'No pudimos enviar tu consulta en este momento. Por favor intentá nuevamente.'
          );
        }
      } catch (_err) {
        showFormError('Error de conexión al enviar el formulario. Revisá tu red e intentá nuevamente.');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = 'Enviar consulta';
      }
    });

    if (formResetBtn) {
      formResetBtn.addEventListener('click', () => {
        contactForm.reset();
        contactForm.hidden = false;
        formSuccess.hidden = true;
        if (formError) formError.hidden = true;
        contactForm.nombre.focus();
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. Hero Interactive Orbital Waves & Flowing Particles Canvas
     ------------------------------------------------------------------------ */
  const heroSection = document.getElementById('inicio');
  const heroCanvas = document.getElementById('hero-orbital-canvas');

  if (heroSection && heroCanvas && heroCanvas.getContext) {
    const ctx = heroCanvas.getContext('2d');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;
    let isHeroVisible = true;
    let time = 0;

    // Smooth damped cursor state (in hero coordinates)
    const pointer = {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      normX: 0,
      normY: 0,
      targetNormX: 0,
      targetNormY: 0,
      active: false
    };

    // Tilted orbital rings evoking aristia's orbital swoosh
    const orbits = [
      { rxRatio: 0.44, ryRatio: 0.21, tilt: -0.34, phase: 0.0, speed: 0.0042, stroke: 'rgba(88, 206, 179, 0.22)', lineWidth: 1.35, depth: 1.0 },
      { rxRatio: 0.56, ryRatio: 0.26, tilt: -0.30, phase: 1.7, speed: -0.0031, stroke: 'rgba(34, 139, 130, 0.24)', lineWidth: 1.15, depth: 1.45 },
      { rxRatio: 0.34, ryRatio: 0.15, tilt: -0.38, phase: 3.1, speed: 0.0056, stroke: 'rgba(88, 206, 179, 0.14)', lineWidth: 0.9, depth: 0.7 }
    ];

    let particles = [];

    const buildParticles = () => {
      const isMobile = width < 768;
      const count = isMobile ? 28 : 54;
      particles = Array.from({ length: count }, (_, idx) => {
        const orbitIndex = idx % orbits.length;
        const isBright = idx % 3 !== 0;
        return {
          orbitIndex,
          angle: (idx / count) * Math.PI * 2 + Math.random() * 0.6,
          speed: (0.0018 + Math.random() * 0.0026) * (orbitIndex === 1 ? -1 : 1),
          radialOffset: (Math.random() - 0.5) * (isMobile ? 26 : 54),
          radius: isBright ? 1.35 + Math.random() * 1.45 : 1.0 + Math.random() * 1.0,
          alpha: isBright ? 0.45 + Math.random() * 0.45 : 0.25 + Math.random() * 0.35,
          color: isBright ? '88, 206, 179' : '34, 139, 130',
          offsetX: 0,
          offsetY: 0,
          x: 0,
          y: 0
        };
      });
    };

    const resizeCanvas = () => {
      const rect = heroSection.getBoundingClientRect();
      width = Math.max(rect.width, 320);
      height = Math.max(rect.height, 420);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      heroCanvas.width = Math.round(width * dpr);
      heroCanvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      buildParticles();
      if (prefersReducedMotion) {
        drawFrame(true);
      }
    };

    const drawOrbitalRibbons = (cx, cy) => {
      orbits.forEach((orb, index) => {
        const px = pointer.normX * 22 * orb.depth;
        const py = pointer.normY * 14 * orb.depth;
        const rx = Math.min(width * orb.rxRatio, 680);
        const ry = Math.min(height * orb.ryRatio, 230);
        const tilt = orb.tilt + pointer.normX * 0.035;

        ctx.save();
        ctx.translate(cx + px, cy + py);
        ctx.rotate(tilt);

        // Soft glowing elliptical ribbon
        const grad = ctx.createLinearGradient(-rx, 0, rx, 0);
        grad.addColorStop(0, 'rgba(34, 139, 130, 0.03)');
        grad.addColorStop(0.32, 'rgba(34, 139, 130, 0.24)');
        grad.addColorStop(0.68, 'rgba(88, 206, 179, 0.42)');
        grad.addColorStop(1, 'rgba(88, 206, 179, 0.04)');

        ctx.beginPath();
        const segments = 90;
        for (let i = 0; i <= segments; i++) {
          const theta = (i / segments) * Math.PI * 2;
          const wave = Math.sin(theta * 3 + time * (1.2 + index * 0.25) + orb.phase) * 7;
          const x = Math.cos(theta) * (rx + wave);
          const y = Math.sin(theta) * (ry + wave * 0.5);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = grad;
        ctx.lineWidth = orb.lineWidth;
        ctx.stroke();

        // Luminous traveling comet arc along the orbit
        const arcStart = (time * (0.42 + index * 0.12) + orb.phase) % (Math.PI * 2);
        const arcLen = 0.65;
        ctx.beginPath();
        const arcSteps = 22;
        for (let i = 0; i <= arcSteps; i++) {
          const theta = arcStart + (i / arcSteps) * arcLen;
          const wave = Math.sin(theta * 3 + time * (1.2 + index * 0.25) + orb.phase) * 7;
          const x = Math.cos(theta) * (rx + wave);
          const y = Math.sin(theta) * (ry + wave * 0.5);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const headX = Math.cos(arcStart + arcLen) * rx;
        const headY = Math.sin(arcStart + arcLen) * ry;
        const tailX = Math.cos(arcStart) * rx;
        const tailY = Math.sin(arcStart) * ry;
        const cometGrad = ctx.createLinearGradient(tailX, tailY, headX, headY);
        cometGrad.addColorStop(0, 'rgba(88, 206, 179, 0)');
        cometGrad.addColorStop(1, 'rgba(88, 206, 179, 0.65)');
        ctx.strokeStyle = cometGrad;
        ctx.lineWidth = orb.lineWidth + 1.1;
        ctx.lineCap = 'round';
        ctx.stroke();

        ctx.restore();
      });
    };

    const drawParticles = (cx, cy, staticMode) => {
      const attractRadius = 170;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const orb = orbits[p.orbitIndex];

        if (!staticMode) {
          p.angle += p.speed;
        }

        const rx = Math.min(width * orb.rxRatio, 680) + p.radialOffset;
        const ry = Math.min(height * orb.ryRatio, 230) + p.radialOffset * 0.45;
        const tilt = orb.tilt + pointer.normX * 0.035;
        const cosT = Math.cos(tilt);
        const sinT = Math.sin(tilt);

        const lx = Math.cos(p.angle) * rx;
        const ly = Math.sin(p.angle) * ry;

        const baseX = cx + pointer.normX * 22 * orb.depth + (lx * cosT - ly * sinT);
        const baseY = cy + pointer.normY * 14 * orb.depth + (lx * sinT + ly * cosT);

        // Subtle magnetic attraction toward cursor
        let targetOx = 0;
        let targetOy = 0;
        if (pointer.active && hasFinePointer && !staticMode) {
          const dx = pointer.x - baseX;
          const dy = pointer.y - baseY;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < attractRadius) {
            const pull = Math.pow(1 - dist / attractRadius, 2) * 26;
            targetOx = (dx / dist) * pull;
            targetOy = (dy / dist) * pull;
          }
        }

        p.offsetX += (targetOx - p.offsetX) * 0.08;
        p.offsetY += (targetOy - p.offsetY) * 0.08;

        p.x = baseX + p.offsetX;
        p.y = baseY + p.offsetY;

        // Soft halo + crisp particle core
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 3.1, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha * 0.14})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
        ctx.fill();

        // Faint energy filament to cursor when nearby
        if (pointer.active && hasFinePointer && !staticMode) {
          const distToCursor = Math.hypot(pointer.x - p.x, pointer.y - p.y);
          if (distToCursor < 135) {
            const linkAlpha = (1 - distToCursor / 135) * 0.24;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(88, 206, 179, ${linkAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }
      }
    };

    const drawFrame = (staticMode = false) => {
      ctx.clearRect(0, 0, width, height);

      // Smoothly damp cursor coordinates
      pointer.normX += (pointer.targetNormX - pointer.normX) * 0.06;
      pointer.normY += (pointer.targetNormY - pointer.normY) * 0.06;
      pointer.x += (pointer.targetX - pointer.x) * 0.12;
      pointer.y += (pointer.targetY - pointer.y) * 0.12;

      const cx = width >= 980 ? width * 0.62 : width * 0.5;
      const cy = height * 0.52;

      drawOrbitalRibbons(cx, cy);
      drawParticles(cx, cy, staticMode);

      if (!staticMode) {
        time += 0.014;
      }
    };

    const tick = () => {
      if (!isHeroVisible || document.hidden) {
        rafId = null;
        return;
      }
      drawFrame(false);
      rafId = window.requestAnimationFrame(tick);
    };

    const startAnimation = () => {
      if (prefersReducedMotion || rafId !== null || !isHeroVisible || document.hidden) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const stopAnimation = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    if (hasFinePointer && !prefersReducedMotion) {
      heroSection.addEventListener('pointermove', (event) => {
        const rect = heroSection.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        pointer.targetX = x;
        pointer.targetY = y;
        pointer.targetNormX = (x / rect.width - 0.5) * 2;
        pointer.targetNormY = (y / rect.height - 0.5) * 2;
        pointer.active = true;
      }, { passive: true });

      heroSection.addEventListener('pointerleave', () => {
        pointer.active = false;
        pointer.targetNormX = 0;
        pointer.targetNormY = 0;
      });
    }

    if ('IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver(
        (entries) => {
          isHeroVisible = entries[0].isIntersecting;
          if (isHeroVisible) startAnimation();
          else stopAnimation();
        },
        { threshold: 0.02 }
      );
      heroObserver.observe(heroSection);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAnimation();
      else startAnimation();
    });

    let resizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resizeCanvas, 120);
    }, { passive: true });

    resizeCanvas();
    if (!prefersReducedMotion) {
      startAnimation();
    }
  }

  /* ------------------------------------------------------------------------
     7. Magnetic Spotlight / Glow on Main Cards (Pilares, Che, Raúl, Equipo)
     ------------------------------------------------------------------------ */
  const spotlightCards = document.querySelectorAll('.spotlight-card');
  const canUseSpotlight =
    spotlightCards.length > 0 &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (canUseSpotlight) {
    spotlightCards.forEach((card) => {
      let framePending = false;
      let latestX = 0;
      let latestY = 0;

      const updateSpotlight = () => {
        framePending = false;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${(latestX - rect.left).toFixed(1)}px`);
        card.style.setProperty('--mouse-y', `${(latestY - rect.top).toFixed(1)}px`);
        card.style.setProperty('--spotlight-opacity', '1');
      };

      card.addEventListener('pointermove', (event) => {
        latestX = event.clientX;
        latestY = event.clientY;
        if (!framePending) {
          framePending = true;
          window.requestAnimationFrame(updateSpotlight);
        }
      }, { passive: true });

      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--spotlight-opacity', '0');
      });
    });
  }
})();
