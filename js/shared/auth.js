(function (global) {
  const Kinetika = (global.Kinetika = global.Kinetika || {});

  function getSession() {
    const state = Kinetika.storage.loadState();
    return state.user || null;
  }

  function login(emailOrName) {
    const raw = (emailOrName || '').trim();
    if (!raw) return null;
    const namePart = raw.includes('@') ? raw.split('@')[0] : raw;
    const formattedName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
    const state = Kinetika.storage.loadState();
    state.user = {
      name: formattedName,
      email: raw
    };
    Kinetika.storage.saveState(state);
    return state.user;
  }

  function quickDemoLogin() {
    const state = Kinetika.storage.loadState();
    state.user = {
      name: 'Дмитрий',
      email: 'athlete@kinetika.ru'
    };
    if (!state.program && Kinetika.engine) {
      const demoProfile = {
        name: 'Дмитрий',
        sport: 'strength',
        age: 32,
        height: 178,
        weight: 88,
        goal: 'strength_mass',
        horizon: 24,
        gear: ['barbell', 'blocks', 'bands', 'pullup'],
        benchVals: Kinetika.engine.SPORT_CONFIG.strength.benchmarks.map((b) => ({
          label: b.label,
          val: Math.round(88 * b.defaultRatio),
          defaultRatio: b.defaultRatio
        })),
        joint: 'none',
        pain: 1,
        sym: 'equal',
        sleep: 8
      };
      state.program = Kinetika.engine.generateProgram(demoProfile, {
        limiting: 'connective',
        weightStrategy: 'stabilize'
      });
    }
    Kinetika.storage.saveState(state);
    return state.user;
  }

  function logout() {
    const state = Kinetika.storage.loadState();
    state.user = null;
    Kinetika.storage.saveState(state);
  }

  function goToCabinet() {
    global.location.href = 'cabinet.html';
  }

  function goToLanding(hash) {
    global.location.href = hash ? `index.html${hash}` : 'index.html';
  }

  Kinetika.auth = {
    getSession,
    login,
    quickDemoLogin,
    logout,
    goToCabinet,
    goToLanding
  };
})(window);
