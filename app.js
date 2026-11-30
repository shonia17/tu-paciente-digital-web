(() => {
  const WHATSAPP_NUMBER = '584124946000';

  const ORG_LABELS = {
    consultorio: 'Consultorio médico',
    laboratorio: 'Laboratorio clínico',
    clinica: 'Clínica o centro médico'
  };

  const state = {
    org: 'consultorio',
    ticket: 50,
    lostPerWeek: 6
  };

  // Elements
  const segmentButtons = Array.from(document.querySelectorAll('.segment-btn'));
  const issueButtons = Array.from(document.querySelectorAll('.issue-chip'));
  const ticketInput = document.getElementById('ticket-input');
  const ticketRange = document.getElementById('ticket-range');
  const lostInput = document.getElementById('lost-input');
  const lostRange = document.getElementById('lost-range');

  const outMonthly = document.getElementById('out-monthly');
  const outWeekly = document.getElementById('out-weekly');
  const outYearly = document.getElementById('out-yearly');
  const outFormula = document.getElementById('out-formula');
  const outReading = document.getElementById('out-reading');
  const whatsappBtn = document.getElementById('whatsapp-diagnostic-btn');
  const resetBtn = document.getElementById('calc-reset');

  // Mobile navigation
  const menuToggle = document.querySelector('.menu-toggle');
  const siteNav = document.getElementById('navegacion');
  const navLinks = Array.from(document.querySelectorAll('.site-nav a'));

  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', () => {
      const open = siteNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        siteNav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Abrir menú de navegación');
      });
    });
  }

  function formatUSD(amount) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  }

  function getSelectedIssues() {
    return issueButtons
      .filter((btn) => btn.classList.contains('is-selected'))
      .map((btn) => ({
        label: btn.dataset.issue || btn.textContent.trim(),
        service: btn.dataset.service || 'auditoria'
      }));
  }

  function buildReading(issues) {
    if (issues.length === 0) {
      return 'Aunque no hayas marcado una falla específica, revisar cómo responde tu equipo desde el primer mensaje hasta la cita ayuda a identificar fugas silenciosas antes de que afecten tu agenda.';
    }

    const services = new Set(issues.map((i) => i.service));
    const parts = [];

    if (services.has('auditoria')) {
      parts.push('una auditoría de atención (Intervención P.C.R.) para detectar en qué paso exacto se enfría el paciente');
    }
    if (services.has('manual')) {
      parts.push('estandarización de protocolos para que todo el personal responda con el mismo criterio');
    }
    if (services.has('capacitacion')) {
      parts.push('formación práctica con el equipo de recepción');
    }
    if (services.has('asistentes')) {
      parts.push('ordenar WhatsApp o configurar un asistente digital con tu tono y reglas de agenda');
    }

    const first = issues[0].label.toLowerCase();
    const listText = parts.length > 1
      ? `${parts.slice(0, -1).join(', ')} y ${parts[parts.length - 1]}`
      : parts[0];

    return `Con puntos críticos como ${first}, buena parte del esfuerzo por atraer pacientes se pierde antes de llegar a consulta. En tu caso conviene priorizar ${listText}.`;
  }

  function updateCalculator() {
    const ticket = Math.max(1, Number(state.ticket) || 1);
    const lost = Math.max(1, Number(state.lostPerWeek) || 1);

    const weekly = ticket * lost;
    const monthly = weekly * 4;
    const yearly = monthly * 12;

    outWeekly.textContent = formatUSD(weekly);
    outMonthly.textContent = formatUSD(monthly);
    outYearly.textContent = formatUSD(yearly);

    const patientWord = lost === 1 ? 'paciente' : 'pacientes';
    outFormula.textContent = `Estimación con tus datos: ${lost} ${patientWord} por semana × ${formatUSD(ticket)} promedio.`;

    const selectedIssues = getSelectedIssues();
    outReading.textContent = buildReading(selectedIssues);

    const orgLabel = ORG_LABELS[state.org] || 'Centro de salud';
    const issuesLine = selectedIssues.length > 0
      ? `\n• Fallas que notamos: ${selectedIssues.map((i) => i.label).join(', ')}`
      : '';

    const message =
      `Hola Sonia, hice el diagnóstico rápido en tu página web:\n` +
      `• Organización: ${orgLabel}\n` +
      `• Valor promedio de atención: ${formatUSD(ticket)}\n` +
      `• Pacientes estimados que no concretan por semana: ${lost}\n` +
      `• Fuga estimada: ${formatUSD(monthly)} al mes (${formatUSD(yearly)} al año)` +
      `${issuesLine}\n\n` +
      `Me gustaría conversar sobre cómo resolverlo.`;

    whatsappBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  segmentButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      segmentButtons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-checked', 'true');

      state.org = btn.dataset.org;
      state.ticket = Number(btn.dataset.ticket);
      state.lostPerWeek = Number(btn.dataset.lost);

      ticketInput.value = state.ticket;
      ticketRange.value = Math.min(300, state.ticket);
      lostInput.value = state.lostPerWeek;
      lostRange.value = Math.min(50, state.lostPerWeek);

      updateCalculator();
    });
  });

  ticketRange.addEventListener('input', () => {
    state.ticket = Number(ticketRange.value);
    ticketInput.value = state.ticket;
    updateCalculator();
  });

  ticketInput.addEventListener('input', () => {
    const val = Math.max(1, Number(ticketInput.value) || 1);
    state.ticket = val;
    ticketRange.value = Math.min(300, Math.max(10, val));
    updateCalculator();
  });

  lostRange.addEventListener('input', () => {
    state.lostPerWeek = Number(lostRange.value);
    lostInput.value = state.lostPerWeek;
    updateCalculator();
  });

  lostInput.addEventListener('input', () => {
    const val = Math.max(1, Number(lostInput.value) || 1);
    state.lostPerWeek = val;
    lostRange.value = Math.min(50, Math.max(1, val));
    updateCalculator();
  });

  issueButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.classList.toggle('is-selected');
      btn.setAttribute('aria-pressed', String(selected));
      updateCalculator();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      segmentButtons[0].click();
      issueButtons.forEach((btn, idx) => {
        const shouldSelect = idx < 2;
        btn.classList.toggle('is-selected', shouldSelect);
        btn.setAttribute('aria-pressed', String(shouldSelect));
      });
      updateCalculator();
    });
  }

  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  updateCalculator();
})();
