(function (global) {
  const Kinetika = (global.Kinetika = global.Kinetika || {});
  let selectedMicroDay = 1;

  function renderProgramView() {
    const state = Kinetika.storage.loadState();
    const empty = document.getElementById('programEmptyGuard');
    const content = document.getElementById('programContent');

    if (!empty || !content) return;

    if (!state.program) {
      empty.classList.remove('hidden');
      content.classList.add('hidden');
      return;
    }

    empty.classList.add('hidden');
    content.classList.remove('hidden');

    const pr = state.program;
    const p = pr.profile;
    const bmi = (p.weight / (p.height / 100) ** 2).toFixed(1);

    document.getElementById('pCycleBadge').textContent = pr.cycleName;
    const pb = document.getElementById('pPainBadge');
    if (pr.isRedFlag) {
      pb.textContent = `Красная зона (${p.pain}/10) — требуется осмотр врача`;
      pb.className = 'rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-bold text-rose-700';
    } else if (p.pain >= 4) {
      pb.textContent = `Жёлтая зона (${p.pain}/10 · контроль 24 ч)`;
      pb.className = 'rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-700';
    } else {
      pb.textContent = `Зелёная зона (${p.pain}/10)`;
      pb.className = 'rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700';
    }

    const spLabel = Kinetika.engine.SPORT_CONFIG[p.sport]
      ? Kinetika.engine.SPORT_CONFIG[p.sport].label
      : '';
    document.getElementById('pAthleteTitle').textContent = `Персональная программа: ${p.name}`;
    document.getElementById('pAthleteSubtitle').textContent =
      `${spLabel} · ${p.weight} кг · ${p.height} см (индекс массы ${bmi}) · Горизонт ${p.horizon} недель`;

    document.getElementById('passportMetrics').innerHTML = `
      <div class="surface-sub p-3.5">
        <div class="text-[10px] font-bold uppercase text-zinc-500">Питание (${pr.nutri.label})</div>
        <div class="mt-1 font-mono text-base font-bold text-zinc-950">${pr.nutri.kcal}</div>
        <div class="mt-0.5 font-mono text-[10px] text-zinc-500">Б ${pr.nutri.protein} · Ж ${pr.nutri.fat} · У ${pr.nutri.carbs}</div>
      </div>
      <div class="surface-sub p-3.5">
        <div class="text-[10px] font-bold uppercase text-zinc-500">Окно коллагена</div>
        <div class="mt-1 font-mono text-base font-bold text-emerald-700">15–20 г + Вит. C</div>
        <div class="mt-0.5 text-[11px] text-zinc-500">За 45–60 мин до изометрии</div>
      </div>
      <div class="surface-sub p-3.5">
        <div class="text-[10px] font-bold uppercase text-zinc-500">Индекс нагрузки</div>
        <div class="mt-1 font-mono text-base font-bold text-zinc-950">0,8 – 1,3</div>
        <div class="mt-0.5 text-[11px] text-zinc-500">Буфер 48–72 ч · шаг +2,5–5%</div>
      </div>
      <div class="surface-sub p-3.5">
        <div class="text-[10px] font-bold uppercase text-zinc-500">Восстановление</div>
        <div class="mt-1 font-mono text-base font-bold text-zinc-950">Сон ${p.sleep} ч</div>
        <div class="mt-0.5 text-[11px] text-zinc-500">Запас 1–2 повторения</div>
      </div>
    `;

    document.getElementById('phasesAccordion').innerHTML = pr.phases
      .map(
        (ph, i) => `
      <details ${i === 0 ? 'open' : ''} class="phase-details group rounded-xl border border-zinc-200 bg-zinc-50/50 transition">
        <summary class="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 p-4">
          <div class="flex items-center gap-3">
            <span class="rounded-lg bg-zinc-950 px-2.5 py-1 font-mono text-[10px] font-bold text-white">${ph.num}</span>
            <span class="text-sm font-bold text-zinc-950">${ph.title}</span>
          </div>
          <div class="flex items-center gap-2 text-[10px] font-semibold">
            <span class="rounded bg-emerald-50 px-2 py-0.5 text-emerald-700">Боль ${ph.pain}</span>
            <span class="rounded bg-zinc-100 px-2 py-0.5 text-zinc-600">Индекс ${ph.load}</span>
            <i data-lucide="chevron-down" class="h-4 w-4 text-zinc-400 transition group-open:rotate-180"></i>
          </div>
        </summary>
        <div class="space-y-3 border-t border-zinc-100 px-4 pb-4 pt-3 text-xs">
          <p class="leading-relaxed text-zinc-600"><strong class="text-zinc-900">Логика этапа:</strong> ${ph.mechanism}</p>
          <ul class="space-y-1.5 text-zinc-700">
            ${ph.tasks.map((t) => `<li class="flex items-start gap-2"><span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600"></span><span>${t}</span></li>`).join('')}
          </ul>
          <div class="rounded-lg border border-emerald-200 bg-emerald-50/60 px-3 py-2 font-medium text-emerald-900">${ph.gate}</div>
        </div>
      </details>
    `
      )
      .join('');

    document.getElementById('calcWeightsBody').innerHTML = pr.weightRows
      .map(
        (r) => `
      <tr class="hover:bg-zinc-50">
        <td class="px-5 py-3 font-sans font-semibold text-zinc-900">${r.name}</td>
        <td class="px-4 py-3 text-zinc-500">${r.oneRm}</td>
        <td class="px-4 py-3 font-bold text-zinc-950">${r.slow}</td>
        <td class="px-4 py-3 font-semibold text-amber-700">${r.stat}</td>
        <td class="px-4 py-3 text-zinc-600">${r.peak}</td>
      </tr>
    `
      )
      .join('');

    renderMicrocycle(pr);
    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function renderMicrocycle(pr) {
    const strip = document.getElementById('microcycleStrip');
    const detail = document.getElementById('microcycleDetail');
    if (!strip || !detail || !pr) return;

    strip.innerHTML = pr.microcycle
      .map((d) => {
        const active = d.day === selectedMicroDay;
        const c =
          d.type === 'slow' ? 'text-zinc-950' : d.type === 'static' ? 'text-amber-700' : 'text-emerald-700';
        return `
        <button type="button" data-mday="${d.day}" class="micro-day-btn rounded-xl border p-2.5 text-left ${active ? 'border-zinc-950 bg-zinc-950 text-white' : 'border-zinc-200 bg-white hover:border-zinc-400'}">
          <div class="font-mono text-[10px] text-zinc-400">День ${d.day}</div>
          <div class="mt-0.5 text-xs font-bold ${active ? 'text-white' : c}">${d.tag}</div>
        </button>
      `;
      })
      .join('');

    const sel = pr.microcycle.find((d) => d.day === selectedMicroDay) || pr.microcycle[0];
    detail.innerHTML = `
      <div class="font-bold text-zinc-950">${sel.title}</div>
      <ul class="mt-2 space-y-1 text-zinc-700">
        ${sel.items.map((i) => `<li class="flex items-start gap-2"><span class="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-zinc-900"></span><span>${i}</span></li>`).join('')}
      </ul>
    `;

    strip.querySelectorAll('button[data-mday]').forEach((b) => {
      b.addEventListener('click', () => {
        selectedMicroDay = Number(b.dataset.mday);
        renderMicrocycle(pr);
      });
    });
  }

  function initProgramExport() {
    const btn = document.getElementById('exportProgramBtn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const state = Kinetika.storage.loadState();
      if (!state.program) return;
      const pr = state.program;
      const spLabel = Kinetika.engine.SPORT_CONFIG[pr.profile.sport]
        ? Kinetika.engine.SPORT_CONFIG[pr.profile.sport].label
        : '';
      const txt =
        `ПРОГРАММА КИНЕТИКА.ПРО — ${pr.profile.name} (${spLabel})\n` +
        `Режим: ${pr.cycleName}\nПитание: ${pr.nutri.kcal} (Б ${pr.nutri.protein}, Ж ${pr.nutri.fat}, У ${pr.nutri.carbs})\n\n` +
        pr.phases.map((ph) => `${ph.num}: ${ph.title}\n${ph.mechanism}\n- ${ph.tasks.join('\n- ')}\n${ph.gate}`).join('\n\n');

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => Kinetika.storage.showToast('Программа скопирована в буфер обмена'));
      } else {
        const ta = document.createElement('textarea');
        ta.value = txt;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        Kinetika.storage.showToast('Программа скопирована в буфер обмена');
      }
    });
  }

  Kinetika.programView = {
    renderProgramView,
    initProgramExport
  };
})(window);
