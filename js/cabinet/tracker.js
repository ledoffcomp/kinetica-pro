(function (global) {
  const Kinetika = (global.Kinetika = global.Kinetika || {});

  function updateSymmetryReadout() {
    const leftEl = document.getElementById('symLeftIn');
    const rightEl = document.getElementById('symRightIn');
    const valEl = document.getElementById('symPctVal');
    const barEl = document.getElementById('symBar');
    if (!leftEl || !rightEl || !valEl || !barEl) return;

    const l = Math.max(0.5, Number(leftEl.value) || 1);
    const r = Math.max(0.5, Number(rightEl.value) || 1);
    const state = Kinetika.storage.loadState();
    state.symLeft = l;
    state.symRight = r;
    Kinetika.storage.saveState(state);

    const pct = Math.round((Math.min(l, r) / Math.max(l, r)) * 100);
    valEl.textContent = `${pct}%`;
    valEl.className = pct >= 90 ? 'font-mono text-emerald-700' : 'font-mono text-amber-600';
    barEl.style.width = `${pct}%`;
    barEl.className =
      pct >= 90
        ? 'h-full rounded-full bg-emerald-500 transition-all'
        : 'h-full rounded-full bg-amber-500 transition-all';
  }

  function renderPainStatus(painScore) {
    const s = Number(painScore || 0);
    const slider = document.getElementById('cabPainSlider');
    const disp = document.getElementById('cabPainDisplay');
    const adv = document.getElementById('cabPainAdvice');
    const topBadge = document.getElementById('cabTopPainBadge');

    if (slider) slider.value = s;
    if (disp) disp.textContent = `${s} / 10`;

    if (s <= 3) {
      if (disp) disp.className = 'font-mono text-base font-bold text-emerald-600';
      if (adv) {
        adv.className = 'mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900';
        adv.innerHTML = '<strong>Зелёная зона (0–3):</strong> Безопасная адаптация. Можно продолжать работу по плану этапа.';
      }
      if (topBadge) {
        topBadge.textContent = `Светофор: Зелёная (${s}/10)`;
        topBadge.className = 'hidden rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 sm:inline-flex';
      }
    } else if (s <= 5) {
      if (disp) disp.className = 'font-mono text-base font-bold text-amber-600';
      if (adv) {
        adv.className = 'mt-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900';
        adv.innerHTML = '<strong>Жёлтая зона (4–5):</strong> Снизить вес на 15–20% и проверить возврат к норме через 24 часа.';
      }
      if (topBadge) {
        topBadge.textContent = `Светофор: Жёлтая (${s}/10)`;
        topBadge.className = 'hidden rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 sm:inline-flex';
      }
    } else {
      if (disp) disp.className = 'font-mono text-base font-bold text-rose-600';
      if (adv) {
        adv.className = 'mt-3 rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-xs text-rose-900';
        adv.innerHTML = '<strong>Красная зона (6+):</strong> Остановить тяжёлую нагрузку, перейти на мягкий кровоток с резиной и отдых.';
      }
      if (topBadge) {
        topBadge.textContent = `Светофор: Красная (${s}/10)`;
        topBadge.className = 'hidden rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 sm:inline-flex';
      }
    }
  }

  function renderLogs() {
    const list = document.getElementById('cabLogList');
    if (!list) return;
    const state = Kinetika.storage.loadState();

    list.innerHTML = (state.logs || [])
      .map(
        (l) => `
      <div class="surface-sub p-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="font-mono text-[11px] font-semibold text-zinc-500">${l.date}</span>
            <span class="text-xs font-bold text-zinc-950">${l.title}</span>
          </div>
          <span class="rounded-full ${l.pain <= 3 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'} px-2 py-0.5 font-mono text-[10px] font-semibold">Боль: ${l.pain}/10</span>
        </div>
        <p class="mt-1.5 text-xs text-zinc-600">${l.notes}</p>
      </div>
    `
      )
      .join('');
  }

  function renderTracker() {
    const state = Kinetika.storage.loadState();
    renderPainStatus(state.cabPain);

    const leftEl = document.getElementById('symLeftIn');
    const rightEl = document.getElementById('symRightIn');
    if (leftEl) leftEl.value = state.symLeft;
    if (rightEl) rightEl.value = state.symRight;
    updateSymmetryReadout();
    renderLogs();
  }

  function initTracker() {
    const slider = document.getElementById('cabPainSlider');
    if (slider) {
      slider.addEventListener('input', (e) => {
        const state = Kinetika.storage.loadState();
        state.cabPain = Number(e.target.value);
        Kinetika.storage.saveState(state);
        renderPainStatus(state.cabPain);
        if (Kinetika.calculator3d) Kinetika.calculator3d.updatePainWarning();
      });
    }

    const leftEl = document.getElementById('symLeftIn');
    const rightEl = document.getElementById('symRightIn');
    if (leftEl) leftEl.addEventListener('input', updateSymmetryReadout);
    if (rightEl) rightEl.addEventListener('input', updateSymmetryReadout);

    const toggleFormBtn = document.getElementById('toggleNewLogBtn');
    const form = document.getElementById('cabLogForm');
    if (toggleFormBtn && form) {
      toggleFormBtn.addEventListener('click', () => form.classList.toggle('hidden'));
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const state = Kinetika.storage.loadState();
        state.logs.unshift({
          id: 'l_' + Date.now(),
          date: document.getElementById('cabLogDate').value,
          title: document.getElementById('cabLogTitle').value.trim(),
          notes: document.getElementById('cabLogNotes').value.trim(),
          pain: Number(document.getElementById('cabLogPain').value || 0)
        });
        Kinetika.storage.saveState(state);
        document.getElementById('cabLogTitle').value = '';
        document.getElementById('cabLogNotes').value = '';
        form.classList.add('hidden');
        renderLogs();
        Kinetika.storage.showToast('Запись добавлена в дневник тренировок');
      });
    }

    const backupExportBtn = document.getElementById('backupExportBtn');
    if (backupExportBtn) {
      backupExportBtn.addEventListener('click', () => Kinetika.storage.exportBackup());
    }

    const backupImportInput = document.getElementById('backupImportInput');
    if (backupImportInput) {
      backupImportInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        Kinetika.storage.importBackup(file, () => {
          renderTracker();
          if (Kinetika.programView) Kinetika.programView.renderProgramView();
          if (Kinetika.calculator3d) Kinetika.calculator3d.refresh();
        });
      });
    }

    renderTracker();
  }

  Kinetika.tracker = {
    initTracker,
    renderTracker
  };
})(window);
