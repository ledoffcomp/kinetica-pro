(function (global) {
  const Kinetika = (global.Kinetika = global.Kinetika || {});
  const STORAGE_KEY = 'kinetika_pro_state_v1';

  function getDefaultState() {
    return {
      user: null,
      program: null,
      cabPain: 0,
      symLeft: 40,
      symRight: 38,
      calc3d: {
        pulleyRatio: 1,
        roundingStep: 0.1,
        lastVectorId: null,
        vectors: {}
      },
      logs: [
        {
          id: 'l1',
          date: '2026-12-04',
          title: 'Силовая сессия (медленный темп 3-0-3)',
          notes: 'Выполнены 4 рабочих подхода с запасом 1–2 повторения, техника ровная, суставы спокойно.',
          pain: 0
        },
        {
          id: 'l2',
          date: '2026-12-02',
          title: 'Изометрия связок и антагонисты',
          notes: 'Удержания 5×45 с (отдых 2 мин) + кровоток с лёгкой резиной 3×35.',
          pain: 1
        }
      ]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return Object.assign(getDefaultState(), parsed);
      }
    } catch (e) {
      // Игнорируем повреждённое хранилище
    }
    return getDefaultState();
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Хранилище недоступно
    }
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(global._kinetikaToastTimer);
    global._kinetikaToastTimer = setTimeout(() => {
      el.classList.remove('is-visible');
    }, 2600);
  }

  function exportBackup() {
    const data = loadState();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kinetika-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Резервная копия данных сохранена');
  }

  function importBackup(file, onSuccess) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (ev) {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (!parsed || typeof parsed !== 'object') throw new Error('bad_format');
        const merged = Object.assign(getDefaultState(), parsed);
        saveState(merged);
        showToast('Данные успешно восстановлены из копии');
        if (typeof onSuccess === 'function') onSuccess(merged);
      } catch (e) {
        showToast('Не удалось прочитать файл резервной копии');
      }
    };
    reader.readAsText(file);
  }

  Kinetika.storage = {
    STORAGE_KEY,
    loadState,
    saveState,
    showToast,
    exportBackup,
    importBackup
  };
})(window);
