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
        'Se registraron <strong>11 novedades por voz</strong> y <strong>2 alertas cruzadas</strong> en 8 horas. Sin detenciones no programadas (0 min NPT). Válvula V-11 quedó con mantenimiento preventivo cerrado y evidencia fotográfica completa.',
      chips: ['11 reportes auditados', '0 min NPT', 'PDF listo para exportar']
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
     5. Contact & Pilots Form Validation + Visual Confirmation
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById('contact-form');
  const formError = document.getElementById('form-error');
  const formSuccess = document.getElementById('form-success');
  const formSuccessSummary = document.getElementById('form-success-summary');
  const formResetBtn = document.getElementById('form-reset-btn');

  if (contactForm && formSuccess) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const nombre = contactForm.nombre.value.trim();
      const empresa = contactForm.empresa.value.trim();
      const rubro = contactForm.rubro.value.trim();
      const contacto = contactForm.contacto.value.trim();
      const mensaje = contactForm.mensaje.value.trim();
      const interesInput = contactForm.querySelector('input[name="interes"]:checked');
      const interes = interesInput ? interesInput.value : 'Piloto de Che, Raúl';

      if (!nombre || !empresa || !rubro || !contacto || !mensaje) {
        if (formError) {
          formError.textContent = 'Por favor completá todos los campos obligatorios para que podamos responderte.';
          formError.hidden = false;
        }
        return;
      }

      if (formError) {
        formError.hidden = true;
      }

      if (formSuccessSummary) {
        formSuccessSummary.textContent = `Gracias, ${nombre}. Recibimos tu solicitud sobre "${interes}" para ${empresa} (${rubro}). El equipo de argeia te contactará vía ${contacto}.`;
      }

      contactForm.hidden = true;
      formSuccess.hidden = false;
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
})();
