(function (global) {
  const Kinetika = (global.Kinetika = global.Kinetika || {});

  const T_PRESETS = { slow: 42, static: 20, iso: 45, rest: 120 };
  let tPreset = 'slow';
  let tRem = 42;
  let tRun = false;
  let tInt = null;
  let tMuted = false;
  let aCtx = null;

  function playTone(freq, dur) {
    if (tMuted) return;
    try {
      if (!aCtx) aCtx = new (global.AudioContext || global.webkitAudioContext)();
      const o = aCtx.createOscillator();
      const g = aCtx.createGain();
      o.frequency.setValueAtTime(freq || 660, aCtx.currentTime);
      g.gain.setValueAtTime(0.07, aCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, aCtx.currentTime + (dur || 0.08));
      o.connect(g);
      g.connect(aCtx.destination);
      o.start();
      o.stop(aCtx.currentTime + (dur || 0.08));
    } catch (e) {
      // Аудио заблокировано браузером
    }
  }

  function updateTimerUI() {
    const disp = document.getElementById('tDisplay');
    const ph = document.getElementById('tPhase');
    const startBtn = document.getElementById('tStartBtn');
    if (!disp || !ph || !startBtn) return;

    const mins = String(Math.floor(tRem / 60)).padStart(2, '0');
    const secs = String(tRem % 60).padStart(2, '0');
    disp.textContent = `${mins}:${secs}`;

    if (!tRun) {
      ph.textContent = 'ГОТОВ К СТАРТУ';
    } else if (tPreset === 'rest') {
      ph.textContent = 'ОТДЫХ 2:00';
    } else if (tPreset === 'slow') {
      const el = 42 - tRem;
      ph.textContent =
        el % 6 < 3
          ? `УСИЛИЕ (3 с) · ПОВТОР ${Math.floor(el / 6) + 1}`
          : `ВОЗВРАТ (3 с) · ПОВТОР ${Math.floor(el / 6) + 1}`;
    } else {
      ph.textContent = 'УДЕРЖАНИЕ УГЛА';
    }

    startBtn.textContent = tRun ? 'ПАУЗА' : 'СТАРТ';
  }

  function selectPreset(key) {
    clearInterval(tInt);
    tRun = false;
    tPreset = key;
    tRem = T_PRESETS[key] || 42;
    document.querySelectorAll('.tpreset-btn').forEach((b) => {
      const on = b.dataset.tpreset === key;
      b.className = on
        ? 'tpreset-btn rounded-lg border border-zinc-950 bg-zinc-950 py-1.5 font-semibold text-white'
        : 'tpreset-btn rounded-lg border border-zinc-200 bg-white py-1.5 text-zinc-700 hover:border-zinc-400';
    });
    updateTimerUI();
  }

  function initTimer() {
    document.querySelectorAll('.tpreset-btn').forEach((b) => {
      b.addEventListener('click', () => selectPreset(b.dataset.tpreset));
    });

    const resetBtn = document.getElementById('tResetBtn');
    if (resetBtn) resetBtn.addEventListener('click', () => selectPreset(tPreset));

    const muteBtn = document.getElementById('muteBtn');
    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        tMuted = !tMuted;
        const icon = document.getElementById('muteIcon');
        if (icon) icon.setAttribute('data-lucide', tMuted ? 'volume-x' : 'volume-2');
        if (typeof lucide !== 'undefined') lucide.createIcons();
      });
    }

    const startBtn = document.getElementById('tStartBtn');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        if (tRun) {
          clearInterval(tInt);
          tRun = false;
          updateTimerUI();
          return;
        }
        playTone(880, 0.08);
        tRun = true;
        updateTimerUI();
        clearInterval(tInt);

        tInt = setInterval(() => {
          tRem--;
          if (tRem > 0) {
            if (tPreset === 'slow' && (42 - tRem) % 3 === 0) {
              playTone((42 - tRem) % 6 === 0 ? 780 : 520, 0.05);
            }
            updateTimerUI();
          } else {
            playTone(1040, 0.2);
            if (tPreset !== 'rest') {
              Kinetika.storage.showToast('Подход завершён! Автозапуск отдыха 2:00');
              selectPreset('rest');
              tRun = true;
              updateTimerUI();
              tInt = setInterval(() => {
                tRem--;
                if (tRem > 0) {
                  updateTimerUI();
                } else {
                  clearInterval(tInt);
                  tRun = false;
                  tRem = 120;
                  playTone(1040, 0.25);
                  Kinetika.storage.showToast('Отдых 2:00 завершён');
                  updateTimerUI();
                }
              }, 1000);
            } else {
              clearInterval(tInt);
              tRun = false;
              tRem = 120;
              Kinetika.storage.showToast('Отдых завершён');
              updateTimerUI();
            }
          }
        }, 1000);
      });
    }

    updateTimerUI();
  }

  Kinetika.timer = {
    initTimer
  };
})(window);
