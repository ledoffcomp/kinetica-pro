(function (global) {
  const Kinetika = (global.Kinetika = global.Kinetika || {});

  function renderSportBenchmarks() {
    const sportEl = document.getElementById('fSport');
    const grid = document.getElementById('dynamicBenchmarksGrid');
    if (!sportEl || !grid || !Kinetika.engine) return;

    const cfg = Kinetika.engine.SPORT_CONFIG[sportEl.value] || Kinetika.engine.SPORT_CONFIG.strength;
    grid.innerHTML = cfg.benchmarks
      .map(
        (b) => `
      <div>
        <label class="mb-1 block text-xs font-medium text-zinc-700">${b.label}</label>
        <input id="${b.id}" type="number" step="0.5" placeholder="не знаю" class="w-full rounded-xl border border-zinc-300 bg-white px-3 py-2 font-mono text-sm focus:border-zinc-950 focus:outline-none" />
      </div>
    `
      )
      .join('');
  }

  function showWizardStep(step) {
    [1, 2, 3].forEach((n) => {
      const stepEl = document.getElementById(`wizardStep${n}`);
      const pill = document.getElementById(`stepPill${n}`);
      if (stepEl) stepEl.classList.toggle('hidden', n !== step);
      if (pill) {
        pill.classList.remove('active', 'done');
        if (n === step) pill.classList.add('active');
        else if (n < step) pill.classList.add('done');
      }
    });
  }

  function collectProfile() {
    const sport = document.getElementById('fSport').value;
    const cfg = Kinetika.engine.SPORT_CONFIG[sport] || Kinetika.engine.SPORT_CONFIG.strength;
    const session = Kinetika.auth.getSession();

    const benchVals = cfg.benchmarks.map((b) => {
      const el = document.getElementById(b.id);
      return {
        label: b.label,
        val: el ? Number(el.value) || 0 : 0,
        defaultRatio: b.defaultRatio
      };
    });

    return {
      name: (document.getElementById('fName').value || '').trim() || (session ? session.name : 'Спортсмен'),
      sport,
      age: Number(document.getElementById('fAge').value) || 28,
      height: Number(document.getElementById('fHeight').value) || 178,
      weight: Number(document.getElementById('fWeight').value) || 80,
      goal: document.getElementById('fGoal').value,
      horizon: Number(document.getElementById('fHorizon').value) || 24,
      gear: Array.from(document.querySelectorAll('input[name="gear"]:checked')).map((c) => c.value),
      benchVals,
      joint: document.getElementById('fJoint').value,
      pain: Number(document.getElementById('fPain').value) || 0,
      sym: document.getElementById('fSym').value,
      sleep: Number(document.getElementById('fSleep').value) || 7.5
    };
  }

  function renderClarifyingStep(profile) {
    const { gaps, questions, completeness } = Kinetika.engine.analyzeGaps(profile);
    const scoreEl = document.getElementById('completenessScore');
    const bannerEl = document.getElementById('detectedGapsBanner');
    const box = document.getElementById('clarifyingQuestionsContainer');

    if (scoreEl) scoreEl.textContent = `${completeness}%`;
    if (bannerEl) {
      bannerEl.innerHTML = gaps.length
        ? `<strong>Найдено пробелов (${gaps.length}):</strong> ${gaps.join(' · ')}. Ответьте на уточняющие вопросы ниже, чтобы система собрала точный план.`
        : `<strong>Профиль заполнен подробно.</strong> Ответьте на финальные вопросы для калибровки этапов и питания.`;
    }

    if (box) {
      box.innerHTML = questions
        .map(
          (q, qi) => `
        <div class="surface-sub p-4">
          <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-700">${q.badge}</div>
          <div class="mt-1 text-sm font-bold text-zinc-950">${qi + 1}. ${q.title}</div>
          <p class="mt-0.5 text-xs text-zinc-500">${q.desc}</p>
          <div class="mt-3 space-y-1.5">
            ${q.options
              .map(
                (opt, oi) => `
              <label class="flex cursor-pointer items-center gap-2.5 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-800 hover:border-zinc-400">
                <input type="radio" name="cq_${q.id}" value="${opt.val}" ${oi === 0 ? 'checked' : ''} class="accent-zinc-950" />
                <span>${opt.label}</span>
              </label>
            `
              )
              .join('')}
          </div>
        </div>
      `
        )
        .join('');

      box.querySelectorAll('input[type="radio"]').forEach((r) => {
        r.addEventListener('change', () => {
          if (scoreEl) scoreEl.textContent = '100%';
        });
      });
    }
  }

  function initOnboarding() {
    renderSportBenchmarks();
    showWizardStep(1);

    const fSport = document.getElementById('fSport');
    if (fSport) fSport.addEventListener('change', renderSportBenchmarks);

    const fPain = document.getElementById('fPain');
    if (fPain) {
      fPain.addEventListener('input', (e) => {
        const v = Number(e.target.value);
        const el = document.getElementById('fPainVal');
        if (!el) return;
        el.textContent = `${v} / 10`;
        el.className =
          v <= 3
            ? 'font-mono text-sm font-bold text-emerald-600'
            : v <= 5
              ? 'font-mono text-sm font-bold text-amber-600'
              : 'font-mono text-sm font-bold text-rose-600';
      });
    }

    const demoBtn = document.getElementById('wizardDemoFillBtn');
    if (demoBtn) {
      demoBtn.addEventListener('click', () => {
        document.getElementById('fName').value = 'Алексей';
        document.getElementById('fSport').value = 'strength';
        renderSportBenchmarks();
        document.getElementById('fAge').value = 30;
        document.getElementById('fHeight').value = 180;
        document.getElementById('fWeight').value = 84;
        const b1 = document.getElementById('b1');
        const b2 = document.getElementById('b2');
        if (b1) b1.value = 130;
        if (b2) b2.value = 100;
        document.getElementById('fPain').value = 2;
        document.getElementById('fPainVal').textContent = '2 / 10';
        Kinetika.storage.showToast('Анкета заполнена примером (2 поля оставлены пустыми)');
      });
    }

    const to2 = document.getElementById('toStep2Btn');
    const back1 = document.getElementById('backToStep1Btn');
    const to3 = document.getElementById('toStep3Btn');
    const back2 = document.getElementById('backToStep2Btn');
    const genBtn = document.getElementById('generateProgramBtn');

    if (to2) to2.addEventListener('click', () => showWizardStep(2));
    if (back1) back1.addEventListener('click', () => showWizardStep(1));
    if (to3) {
      to3.addEventListener('click', () => {
        renderClarifyingStep(collectProfile());
        showWizardStep(3);
      });
    }
    if (back2) back2.addEventListener('click', () => showWizardStep(2));

    if (genBtn) {
      genBtn.addEventListener('click', () => {
        const prof = collectProfile();
        const ans = {};
        document.querySelectorAll('#clarifyingQuestionsContainer input[type="radio"]:checked').forEach((r) => {
          ans[r.name.replace('cq_', '')] = r.value;
        });

        const state = Kinetika.storage.loadState();
        state.program = Kinetika.engine.generateProgram(prof, ans);
        state.cabPain = prof.pain;
        if (!state.user) {
          state.user = { name: prof.name, email: 'личный профиль' };
        }
        Kinetika.storage.saveState(state);
        Kinetika.auth.goToCabinet();
      });
    }
  }

  Kinetika.onboarding = {
    initOnboarding,
    showWizardStep
  };
})(window);
