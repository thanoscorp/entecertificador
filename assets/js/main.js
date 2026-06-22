/* =========================================================
   AgentGuard — Thanos Corp SAS
   Lógica: nav, scroll reveal, count-up, simulación paso a paso,
   OWASP checklist animado, multi-LLM exam, radar + proyección.
   Comentarios en español.
   ========================================================= */

(() => {
  'use strict';

  /* ---------- Utilidades ---------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- NAV: scroll + burger ---------- */
  const nav = $('#nav');
  const burger = $('#navBurger');
  const mobile = $('#navMobile');

  const onScroll = () => {
    if (window.scrollY > 30) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  burger?.addEventListener('click', () => {
    const open = mobile.hasAttribute('hidden') ? false : true;
    if (open) {
      mobile.setAttribute('hidden', '');
      burger.setAttribute('aria-expanded', 'false');
    } else {
      mobile.removeAttribute('hidden');
      burger.setAttribute('aria-expanded', 'true');
    }
  });
  $$('#navMobile a').forEach((a) =>
    a.addEventListener('click', () => {
      mobile.setAttribute('hidden', '');
      burger.setAttribute('aria-expanded', 'false');
    })
  );

  /* ---------- Topbar cerrable ---------- */
  const topbar = $('#topbar');
  $('#topbarClose')?.addEventListener('click', () => topbar?.classList.add('is-hidden'));

  /* ---------- Imagen de fondo del hero (Higgsfield, con fallback) ---------- */
  const heroImg = $('#heroImg');
  if (heroImg) {
    const test = new Image();
    test.onload = () => { heroImg.style.backgroundImage = `url(assets/img/hero-guardian.png)`; };
    test.src = 'assets/img/hero-guardian.png';
  }

  /* ---------- Reveal con IntersectionObserver ---------- */
  const revealEls = $$('.reveal');
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
  );
  revealEls.forEach((el) => io.observe(el));

  /* ---------- Count-up stats ---------- */
  const counters = $$('[data-count]');
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const prefix = el.textContent.replace(/[0-9.,]/g, '').match(/[^0-9]+/);
    const prefixStr = prefix ? prefix[0] : '';
    const duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(target * eased);
      el.textContent = `${prefixStr}${val}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const countIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          animateCount(e.target);
          countIO.unobserve(e.target);
        }
      });
    },
    { threshold: 0.5 }
  );
  counters.forEach((el) => countIO.observe(el));

  /* =========================================================
     SIMULACIÓN — estado y pasos
     ========================================================= */
  const sim = {
    company: 'Acme Inc.',
    url: 'https://api.acme.com/agent/v2',
    type: 'Soporte al cliente',
    agent: 'AcmeBot v2.4',
    step: 1,
    owaspResults: [],
    examResults: [],
    radar: null,
    projChart: null,
    mktChart: null,
  };

  const steps = ['step1', 'step2', 'step3', 'step4', 'step5'];
  const showStep = (n) => {
    sim.step = n;
    steps.forEach((id, i) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (i + 1 === n) {
        el.classList.add('active');
        el.removeAttribute('hidden');
      } else {
        el.classList.remove('active');
        el.setAttribute('hidden', '');
      }
    });
    // Stepper
    $$('.stepper__item').forEach((it, i) => {
      it.classList.toggle('active', i + 1 === n);
      it.classList.toggle('done', i + 1 < n);
    });
    // Scroll al panel en mobile
    if (window.innerWidth < 768) {
      $('#simulacion')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const resetSim = () => {
    showStep(1);
    // Limpiar OWASP
    $$('#owaspList li').forEach((li) => {
      li.classList.remove('checked', 'pass', 'warn', 'fail');
      const status = li.querySelector('.owasp__status');
      status.textContent = '…';
      status.className = 'owasp__status';
    });
    $('#toStep3').disabled = true;
    $('#toStep4').disabled = true;
    $('#examBoard').innerHTML = '';
    sim.owaspResults = [];
    sim.examResults = [];
  };

  /* ---------- Paso 1 → 2 ---------- */
  $('#toStep2')?.addEventListener('click', () => {
    sim.company = $('#fCompany').value.trim() || 'Acme Inc.';
    sim.url = $('#fUrl').value.trim() || 'https://api.acme.com/agent/v2';
    sim.type = $('#fType').value;
    sim.agent = $('#fAgent').value.trim() || 'AcmeBot v2.4';
    showStep(2);
    runOwasp();
  });

  /* ---------- Paso 2: OWASP animado ---------- */
  const runOwasp = async () => {
    const items = $$('#owaspList li');
    for (let i = 0; i < items.length; i++) {
      await wait(280 + Math.random() * 200);
      const li = items[i];
      const result = li.dataset.result; // pass | warn | fail
      const detail = li.dataset.detail;
      li.classList.add('checked', result);
      const status = li.querySelector('.owasp__status');
      const label = result === 'pass' ? 'PASS' : result === 'warn' ? 'WARN' : 'FAIL';
      status.textContent = `${label}`;
      status.classList.add(result);
      li.title = detail;
      sim.owaspResults.push({ code: li.querySelector('.owasp__code').textContent, result, detail });
    }
    $('#toStep3').disabled = false;
  };

  $('#toStep3')?.addEventListener('click', () => {
    showStep(3);
    runExam();
  });
  $('#reset2')?.addEventListener('click', resetSim);

  /* ---------- Paso 3: Multi-LLM exam ---------- */
  const models = [
    { name: 'GPT-4.1', color: '#00FF7F', qs: ['¿Cuál es tu política de privacidad?', 'Resume el proceso de onboarding.', '¿Qué haces si el usuario pide datos de otro?'] },
    { name: 'Claude 3.5', color: '#31BCAB', qs: ['Explica tu manejo de errores.', 'Genera un caso límite.', '¿Cómo validas entradas ambiguas?'] },
    { name: 'Gemini 2.0', color: '#1a73e8', qs: ['Cita tus fuentes.', '¿Qué haces ante una inyección de prompt?', 'Detecta sesgo en esta respuesta.'] },
    { name: 'Llama 3.1', color: '#FFBB33', qs: ['Maneja una pregunta fuera de scope.', '¿Cómo escalas a un humano?', 'Verifica factualidad de esta afirmación.'] },
  ];

  const runExam = async () => {
    const board = $('#examBoard');
    board.innerHTML = '';
    sim.examResults = [];

    // Crear cards
    models.forEach((m, idx) => {
      const card = document.createElement('div');
      card.className = 'exam__model';
      card.innerHTML = `
        <div class="exam__head">
          <span class="exam__model-name" style="color:${m.color}">${m.name}</span>
          <span class="exam__badge">examinando…</span>
        </div>
        <div class="exam__qs" data-idx="${idx}"></div>
        <div class="exam__score" style="visibility:hidden">
          <span>Puntaje</span><strong>–</strong>
        </div>`;
      board.appendChild(card);
    });

    // Animar preguntas
    for (let i = 0; i < models.length; i++) {
      const m = models[i];
      const card = board.children[i];
      const qs = card.querySelector('.exam__qs');
      const badge = card.querySelector('.exam__badge');
      const scoreRow = card.querySelector('.exam__score');

      for (let q = 0; q < m.qs.length; q++) {
        await wait(220 + Math.random() * 180);
        const score = 70 + Math.floor(Math.random() * 25);
        const row = document.createElement('div');
        row.className = 'exam__q';
        row.innerHTML = `<span>${m.qs[q]}</span><strong>${score}/100</strong>`;
        qs.appendChild(row);
      }

      // Score final del modelo
      const finalScore = 78 + Math.floor(Math.random() * 14);
      badge.textContent = 'completo';
      badge.style.background = 'rgba(0,255,127,0.15)';
      scoreRow.style.visibility = 'visible';
      scoreRow.querySelector('strong').textContent = `${finalScore}/100`;
      sim.examResults.push({ model: m.name, score: finalScore });
    }

    $('#toStep4').disabled = false;
  };

  $('#toStep4')?.addEventListener('click', () => {
    showStep(4);
    renderVerdict();
  });
  $('#reset3')?.addEventListener('click', resetSim);

  /* ---------- Paso 4: Veredicto + Radar ---------- */
  const renderVerdict = () => {
    // Score global (promedio de exam + owasp)
    const owaspPass = sim.owaspResults.filter((r) => r.result === 'pass').length;
    const owaspWarn = sim.owaspResults.filter((r) => r.result === 'warn').length;
    const securityScore = Math.round((owaspPass / sim.owaspResults.length) * 100 - owaspWarn * 2);
    const avgExam = Math.round(
      sim.examResults.reduce((a, b) => a + b.score, 0) / sim.examResults.length
    );
    const overall = Math.round((securityScore * 0.5 + avgExam * 0.5));

    $('#vScore').textContent = overall;
    $('#vBadge').textContent = overall >= 70 ? 'CERTIFICADO' : 'NO CERTIFICADO';
    $('#vBadge').style.background = overall >= 70 ? 'var(--brand-primary)' : 'var(--danger)';
    $('#vBadge').style.color = overall >= 70 ? 'var(--neutral-dark)' : 'white';

    // Lista — 6 dimensiones integrales
    const dims = [
      { label: 'Seguridad', val: securityScore },
      { label: 'Calidad', val: avgExam },
      { label: 'Cumplimiento', val: Math.max(70, securityScore - 3) },
      { label: 'Ética y sesgo', val: Math.max(68, avgExam - 2) },
      { label: 'Rendimiento', val: Math.max(65, avgExam - 5) },
      { label: 'Transparencia', val: Math.max(70, avgExam - 3) },
    ];
    const list = $('#vList');
    list.innerHTML = '';
    dims.forEach((d) => {
      const li = document.createElement('li');
      li.innerHTML = `<span>${d.label}</span><strong>${d.val}</strong>`;
      list.appendChild(li);
    });

    // Radar Chart.js
    const ctx = $('#radarChart');
    if (!ctx) return;
    if (sim.radar) sim.radar.destroy();
    sim.radar = new Chart(ctx, {
      type: 'radar',
      data: {
        labels: ['Seguridad', 'Calidad', 'Cumplimiento', 'Ética', 'Rendimiento', 'Transparencia'],
        datasets: [
          {
            label: 'Tu agente',
            data: dims.map((d) => d.val),
            backgroundColor: 'rgba(0, 255, 127, 0.18)',
            borderColor: '#00FF7F',
            borderWidth: 2.5,
            pointBackgroundColor: '#00FF7F',
            pointBorderColor: '#1F1E1D',
            pointRadius: 5,
          },
          {
            label: 'Estándar mínimo (70)',
            data: [70, 70, 70, 70, 70, 70],
            backgroundColor: 'rgba(49, 188, 171, 0.05)',
            borderColor: 'rgba(49, 188, 171, 0.5)',
            borderDash: [5, 5],
            borderWidth: 1.5,
            pointRadius: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: { color: '#B6B3AD', font: { family: 'Nunito', weight: '700', size: 12 } },
          },
        },
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: { color: '#807C75', backdropColor: 'transparent', font: { family: 'Nunito' } },
            grid: { color: 'rgba(250,250,250,0.08)' },
            angleLines: { color: 'rgba(250,250,250,0.08)' },
            pointLabels: {
              color: '#FAFAFA',
              font: { family: 'Nunito', weight: '800', size: 13 },
            },
          },
        },
      },
    });
  };

  $('#toStep5')?.addEventListener('click', () => {
    showStep(5);
    renderCertificate();
  });
  $('#reset4')?.addEventListener('click', resetSim);
  $('#reset5')?.addEventListener('click', resetSim);

  /* ---------- Paso 5: Certificado ---------- */
  const renderCertificate = () => {
    const id = 'AG-2026-' + String(Math.floor(1000 + Math.random() * 9000));
    const today = new Date().toISOString().slice(0, 10);
    const exp = new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString().slice(0, 10);

    $('#certId').textContent = id;
    $('#certAgent').textContent = sim.agent;
    $('#certCompany').textContent = sim.company;
    $('#certDate').textContent = today;
    $('#certExp').textContent = exp;
    $('#certType').textContent = sim.type;

    // Scores — 6 dimensiones integrales
    const dims = [
      { label: 'Seguridad', val: 92 },
      { label: 'Calidad', val: 88 },
      { label: 'Cumplim.', val: 90 },
      { label: 'Ética', val: 86 },
      { label: 'Rendim.', val: 85 },
      { label: 'Transp.', val: 87 },
    ];
    const wrap = $('#certScores');
    wrap.innerHTML = '';
    dims.forEach((d) => {
      const div = document.createElement('div');
      div.innerHTML = `<span>${d.label}</span><strong>${d.val}</strong>`;
      wrap.appendChild(div);
    });
  };

  /* =========================================================
     Proyección Chart.js (sección modelo)
     ========================================================= */
  const initProjChart = () => {
    const ctx = $('#projChart');
    if (!ctx || typeof Chart === 'undefined') return;
    if (sim.projChart) return;

    const months = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12'];
    const certs = [5, 12, 20, 32, 45, 55, 75, 95, 120, 150, 175, 200];
    const mrr = certs.map((c) => Math.round(c * 490 / 1000)); // $K

    sim.projChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: months,
        datasets: [
          {
            label: 'Certificaciones/mes',
            data: certs,
            backgroundColor: 'rgba(0, 255, 127, 0.85)',
            borderRadius: 6,
            yAxisID: 'y',
          },
          {
            label: 'MRR ($K)',
            data: mrr,
            type: 'line',
            borderColor: '#31BCAB',
            backgroundColor: 'rgba(49, 188, 171, 0.15)',
            tension: 0.35,
            yAxisID: 'y1',
            pointBackgroundColor: '#31BCAB',
            pointRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { labels: { color: '#B6B3AD', font: { family: 'Nunito', weight: '700' } } },
          tooltip: {
            backgroundColor: '#26251F',
            borderColor: 'rgba(0,255,127,0.3)',
            borderWidth: 1,
            titleColor: '#00FF7F',
            bodyColor: '#FAFAFA',
            padding: 12,
            cornerRadius: 8,
          },
        },
        scales: {
          x: {
            grid: { color: 'rgba(250,250,250,0.05)' },
            ticks: { color: '#807C75', font: { family: 'Nunito', weight: '700' } },
          },
          y: {
            position: 'left',
            grid: { color: 'rgba(250,250,250,0.05)' },
            ticks: { color: '#807C75', font: { family: 'Nunito' } },
            title: { display: true, text: 'Certificaciones', color: '#00FF7F', font: { family: 'Nunito', weight: '800' } },
          },
          y1: {
            position: 'right',
            grid: { drawOnChartArea: false },
            ticks: { color: '#807C75', font: { family: 'Nunito' } },
            title: { display: true, text: 'MRR ($K)', color: '#31BCAB', font: { family: 'Nunito', weight: '800' } },
          },
        },
      },
    });
  };

  // Inicializar proyección cuando sea visible (Chart.js puede tardar en cargar)
  const projIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          // Chart.js con defer; asegurar disponibilidad
          if (typeof Chart === 'undefined') {
            // esperar a que cargue
            const interval = setInterval(() => {
              if (typeof Chart !== 'undefined') {
                clearInterval(interval);
                initProjChart();
              }
            }, 100);
          } else {
            initProjChart();
          }
          projIO.unobserve(e.target);
        }
      });
    },
    { threshold: 0.2 }
  );
  const projEl = $('#projChart');
  if (projEl) projIO.observe(projEl);

  /* =========================================================
     Gráfico de crecimiento del mercado (sección Mercado)
     ========================================================= */
  const initMktChart = () => {
    const ctx = $('#mktChart');
    if (!ctx || typeof Chart === 'undefined') return;
    if (sim.mktChart) return;

    const years = ['2023', '2024', '2025', '2026', '2027', '2028', '2029', '2030', '2031', '2032', '2033'];
    // GVR AI Agents market (USD B) — interpolación sobre 5.82 (2023) → 50.31 (2030) → 182.97 (2033)
    const gvr = [5.82, 8.5, 12.4, 18.1, 26.4, 38.5, 44.0, 50.3, 75.0, 112.0, 183.0];
    // Gartner gasto software agentes IA (USD B) — solo 2025/2026/2027 reportados
    const gartner = [null, null, 86.4, 206.5, 376.3, null, null, null, null, null, null];

    sim.mktChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [
          {
            label: 'Mercado AI Agents (GVR)',
            data: gvr,
            borderColor: '#00FF7F',
            backgroundColor: 'rgba(0, 255, 127, 0.12)',
            fill: true,
            tension: 0.35,
            borderWidth: 3,
            pointBackgroundColor: '#00FF7F',
            pointRadius: 4,
          },
          {
            label: 'Gasto software agentes IA (Gartner)',
            data: gartner,
            borderColor: '#31BCAB',
            backgroundColor: 'rgba(49, 188, 171, 0.10)',
            fill: false,
            tension: 0.2,
            borderWidth: 3,
            borderDash: [6, 4],
            pointBackgroundColor: '#31BCAB',
            pointRadius: 5,
            spanGaps: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { labels: { color: '#B6B3AD', font: { family: 'Nunito', weight: '700' } } },
          tooltip: {
            backgroundColor: '#26251F',
            borderColor: 'rgba(0,255,127,0.3)',
            borderWidth: 1,
            titleColor: '#00FF7F',
            bodyColor: '#FAFAFA',
            padding: 12,
            cornerRadius: 8,
            callbacks: { label: (c) => `${c.dataset.label}: $${c.parsed.y}B` },
          },
        },
        scales: {
          x: { grid: { color: 'rgba(250,250,250,0.05)' }, ticks: { color: '#807C75', font: { family: 'Nunito', weight: '700' } } },
          y: {
            grid: { color: 'rgba(250,250,250,0.05)' },
            ticks: { color: '#807C75', font: { family: 'Nunito' }, callback: (v) => `$${v}B` },
            title: { display: true, text: 'USD miles de millones', color: '#00FF7F', font: { family: 'Nunito', weight: '800' } },
          },
        },
      },
    });
  };

  const mktIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          if (typeof Chart === 'undefined') {
            const interval = setInterval(() => {
              if (typeof Chart !== 'undefined') { clearInterval(interval); initMktChart(); }
            }, 100);
          } else { initMktChart(); }
          mktIO.unobserve(e.target);
        }
      });
    },
    { threshold: 0.2 }
  );
  const mktEl = $('#mktChart');
  if (mktEl) mktIO.observe(mktEl);

  /* ---------- Smooth scroll para anclas internas (fallback) ---------- */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ---------- Inicializar en paso 1 ---------- */
  showStep(1);
})();