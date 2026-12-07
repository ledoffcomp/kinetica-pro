(function (global) {
  const Kinetika = (global.Kinetika = global.Kinetika || {});

  // 5 взаимно пересчитываемых режимов (чистый русский язык, палитра КИНЕТИКА.ПРО)
  const REGIMES = [
    {
      id: 'oneRM',
      label: 'Разовый максимум',
      shortLabel: 'Максимум (100%)',
      sublabel: 'Предельный вес на 1 повторение (база 100%)',
      pctMin: 1.0,
      pctNom: 1.0,
      pctMax: 1.0,
      pctText: '100%',
      tutSec: 3,
      color: '#09090B',
      rest: 'Отдых 3–5 мин',
      motionLabel: 'Пиковый импульс · 100% от максимума',
      highRisk: true,
      protocol:
        'Расчётный разовый максимум. Медленный темп 3-0-3 строит сухожильный фундамент, а выход на пик требует короткой подводки тяжёлой статикой (85–95%) на здоровой связке.'
    },
    {
      id: 'slowTempo',
      label: 'Медленный темп 3-0-3 (30–45 с)',
      shortLabel: 'Темп 3-0-3',
      sublabel: 'Тяжёлая медленная динамика без рывков',
      pctMin: 0.65,
      pctNom: 0.7,
      pctMax: 0.75,
      pctText: '65–75%',
      tutSec: 42,
      color: '#059669',
      rest: 'Отдых ≥ 2 мин',
      motionLabel: 'Темп 3-0-3 · Укрепление сухожилий',
      highRisk: false,
      protocol:
        '3 секунды подъём, 0 секунд пауза, 3 секунды опускание (6–8 повторений). 70% — уверенная работа с запасом 1–2 повторения, 75% — впритык, 65% — чистый контроль техники и углов.'
    },
    {
      id: 'statShort',
      label: 'Короткая статика (5–10 с)',
      shortLabel: 'Статика 5–10 с',
      sublabel: 'Предельное включение нервной системы',
      pctMin: 0.85,
      pctNom: 0.9,
      pctMax: 0.95,
      pctText: '85–95%',
      tutSec: 8,
      color: '#E11D48',
      rest: 'Отдых 2–3 мин',
      motionLabel: 'Пиковый замок · 85–95%',
      highRisk: true,
      protocol:
        'Максимальное включение быстрых мышечных волокон и жёсткость сухожилия. Высокая нагрузка на места крепления — применяется только при спокойных суставах (боль 0–3 из 10).'
    },
    {
      id: 'statMid',
      label: 'Силовая статика (15–20 с)',
      shortLabel: 'Статика 15–20 с',
      sublabel: 'Удержание рабочих углов под нагрузкой',
      pctMin: 0.7,
      pctNom: 0.725,
      pctMax: 0.75,
      pctText: '70–75%',
      tutSec: 18,
      color: '#2563EB',
      rest: 'Отдых 2 мин',
      motionLabel: 'Рабочий угол · Удержание 90°',
      highRisk: false,
      protocol:
        'Силовой замок в ключевых рабочих углах (старт, середина, дожим). Ограничивается самой слабой точкой рычага; безопасный объём — до 6–9 подходов за тренировку.'
    },
    {
      id: 'statLong',
      label: 'Базовая изометрия (30–50 с)',
      shortLabel: 'Изометрия 30–50 с',
      sublabel: 'Протокол укрепления связок и снятия боли (5×45 с)',
      pctMin: 0.6,
      pctNom: 0.65,
      pctMax: 0.7,
      pctText: '60–70%',
      tutSec: 45,
      color: '#D97706',
      rest: 'Отдых строго 2 мин',
      motionLabel: 'Щадящая изометрия · Синтез коллагена',
      highRisk: false,
      protocol:
        'Базовая изометрия 5×45 с под рабочим углом. Снимает мышечный спазм, даёт обезболивающий эффект и запускает перестройку коллагена. Уровень дискомфорта строго не выше 2–3 из 10.'
    }
  ];

  // 7 специализированных векторов для раздела «Единоборства и армрестлинг»
  const COMBAT_VECTORS = [
    { id: 'luch', name: 'Луч', fullName: 'Луч (плечелучевая)', defaultAnchor: 'slowTempo', defaultVal: 28.5 },
    { id: 'bok', name: 'Бок', fullName: 'Бок (боковой нажим)', defaultAnchor: 'oneRM', defaultVal: 45.0, benchId: 'b1' },
    { id: 'pronator', name: 'Пронатор', fullName: 'Боевая пронация', defaultAnchor: 'oneRM', defaultVal: 32.0, benchId: 'b2' },
    { id: 'kist', name: 'Кисть', fullName: 'Сгибание кисти (крюк)', defaultAnchor: 'oneRM', defaultVal: 40.0, benchId: 'b3' },
    { id: 'otvedenie', name: 'Отведение', fullName: 'Лучевое отведение вверх', defaultAnchor: 'oneRM', defaultVal: 21.0 },
    { id: 'palcy', name: 'Пальцы', fullName: 'Пальцы (удержание ручки и хвата)', defaultAnchor: 'oneRM', defaultVal: 40.0 },
    { id: 'biceps', name: 'Бицепс', fullName: 'Бицепс (угол и супинация)', defaultAnchor: 'oneRM', defaultVal: 40.0 }
  ];

  // Калиброванные блины для 3D-штыря
  const PLATE_SPECS = [
    { weight: 20, radius: 1.55, height: 0.24, color: '#881337', metalness: 0.42, roughness: 0.46, label: '20' },
    { weight: 10, radius: 1.32, height: 0.2, color: '#1E3A5F', metalness: 0.45, roughness: 0.44, label: '10' },
    { weight: 5, radius: 1.08, height: 0.17, color: '#27272A', metalness: 0.48, roughness: 0.44, label: '5' },
    { weight: 2.5, radius: 0.88, height: 0.14, color: '#52525B', metalness: 0.58, roughness: 0.38, label: '2.5' },
    { weight: 1.25, radius: 0.72, height: 0.11, color: '#A1A1AA', metalness: 0.72, roughness: 0.28, label: '1.25' },
    { weight: 0.5, radius: 0.58, height: 0.09, color: '#059669', metalness: 0.65, roughness: 0.3, label: '0.5' }
  ];

  const calcState = {
    initialized: false,
    visible: false,
    sportKey: 'combat',
    vectors: [],
    vectorId: 'luch',
    anchorId: 'slowTempo',
    anchorValue: 28.5,
    previewRegimeId: 'slowTempo',
    roundingStep: 0.1,
    pulleyRatio: 1,
    cameraPreset: 'iso',
    timer: {
      running: false,
      elapsed: 0,
      lastTick: 0,
      soundEnabled: true,
      lastBeepSec: -1
    }
  };

  let audioCtx = null;
  let timerRafId = null;

  const threeState = {
    available: false,
    initialized: false,
    scene: null,
    camera: null,
    renderer: null,
    rigGroup: null,
    carriageGroup: null,
    pulleyWheel: null,
    cableMesh: null,
    tensionRing: null,
    plateMeshes: [],
    plateTexCache: {},
    targetOrbit: { theta: 0.52, phi: 1.18, dist: 10.2 },
    currentOrbit: { theta: 0.52, phi: 1.18, dist: 10.2 },
    isDragging: false,
    prevPointer: { x: 0, y: 0 },
    lastStackKey: '',
    animClock: 0
  };

  // ==================== УТИЛИТЫ МАТЕМАТИКИ ====================
  function roundToStep(val, step) {
    if (!Number.isFinite(val) || val < 0) return 0;
    const rounded = Math.round(val / step) * step;
    return step < 1 ? Number(rounded.toFixed(step === 0.1 ? 1 : 2)) : Number(rounded.toFixed(1));
  }

  function formatKg(val) {
    if (!Number.isFinite(val)) return '0.0';
    if (Number.isInteger(val)) return val.toFixed(1);
    return Math.round(val * 100) % 10 === 0 ? val.toFixed(1) : val.toFixed(2);
  }

  function computeAllRegimes() {
    const anchor = REGIMES.find((r) => r.id === calcState.anchorId) || REGIMES[0];
    const safeVal = Number.isFinite(calcState.anchorValue) && calcState.anchorValue >= 0 ? calcState.anchorValue : 0;
    const est1RM = anchor.pctNom > 0 ? safeVal / anchor.pctNom : 0;
    const est1RMMin = anchor.pctMax > 0 ? safeVal / anchor.pctMax : 0;
    const est1RMMax = anchor.pctMin > 0 ? safeVal / anchor.pctMin : 0;

    const results = {};
    REGIMES.forEach((r) => {
      if (r.id === calcState.anchorId) {
        results[r.id] = {
          nom: safeVal,
          min: r.id === 'oneRM' ? safeVal : roundToStep(est1RM * r.pctMin, calcState.roundingStep),
          max: r.id === 'oneRM' ? safeVal : roundToStep(est1RM * r.pctMax, calcState.roundingStep),
          isAnchor: true
        };
      } else if (r.id === 'oneRM') {
        results[r.id] = {
          nom: roundToStep(est1RM, calcState.roundingStep),
          min: roundToStep(est1RMMin, calcState.roundingStep),
          max: roundToStep(est1RMMax, calcState.roundingStep),
          isAnchor: false
        };
      } else {
        results[r.id] = {
          nom: roundToStep(est1RM * r.pctNom, calcState.roundingStep),
          min: roundToStep(est1RM * r.pctMin, calcState.roundingStep),
          max: roundToStep(est1RM * r.pctMax, calcState.roundingStep),
          isAnchor: false
        };
      }
    });
    return { est1RM, results };
  }

  function computePlateStack(targetKg) {
    let rem = Math.max(0, Math.min(250, targetKg));
    const plates = [];
    const counts = [];
    for (const spec of PLATE_SPECS) {
      let c = 0;
      while (rem + 0.001 >= spec.weight && plates.length < 18) {
        plates.push(spec);
        rem -= spec.weight;
        c++;
      }
      if (c > 0) counts.push(`${c}×${spec.label}`);
    }
    if (plates.length === 0 && targetKg > 0) {
      plates.push(PLATE_SPECS[PLATE_SPECS.length - 1]);
      counts.push('1×0.5');
    }
    return { plates, summary: counts.length ? counts.join(' + ') + ' кг' : 'Пустой штырь' };
  }

  // ==================== СИНХРОНИЗАЦИЯ С ПРОФИЛЕМ И ХРАНИЛИЩЕМ ====================
  function getVectorsForProfile(appState) {
    const prog = appState.program;
    const sportKey = prog && prog.profile && prog.profile.sport ? prog.profile.sport : 'combat';
    const bodyWeight = prog && prog.profile && prog.profile.weight ? Number(prog.profile.weight) : 78;
    const benchVals = prog && prog.profile && Array.isArray(prog.profile.benchVals) ? prog.profile.benchVals : [];
    const benchMap = {};
    benchVals.forEach((b) => {
      if (b && b.id && Number(b.val) > 0) benchMap[b.id] = Number(b.val);
    });

    if (sportKey === 'combat') {
      const list = COMBAT_VECTORS.map((v) => ({
        id: v.id,
        name: v.name,
        fullName: v.fullName,
        defaultAnchor: v.benchId && benchMap[v.benchId] ? 'oneRM' : v.defaultAnchor,
        defaultVal: v.benchId && benchMap[v.benchId] ? benchMap[v.benchId] : v.defaultVal
      }));
      return { sportKey, sportLabel: 'Единоборства и армрестлинг', vectors: list, hasProgram: Boolean(prog) };
    }

    const cfg = Kinetika.engine && Kinetika.engine.SPORT_CONFIG ? Kinetika.engine.SPORT_CONFIG[sportKey] : null;
    if (!cfg) {
      return { sportKey: 'combat', sportLabel: 'Базовый профиль', vectors: COMBAT_VECTORS.slice(), hasProgram: Boolean(prog) };
    }

    const list = cfg.benchmarks.map((b) => {
      const cleanFull = b.label.replace(/\s*\(кг\)/i, '').trim();
      const shortName = cleanFull.split('/')[0].split('(')[0].trim();
      const val = benchMap[b.id] || Math.round(bodyWeight * b.defaultRatio);
      return {
        id: `${sportKey}_${b.id}`,
        name: shortName.length > 22 ? shortName.slice(0, 21) + '…' : shortName,
        fullName: cleanFull,
        defaultAnchor: 'oneRM',
        defaultVal: val
      };
    });

    return { sportKey, sportLabel: cfg.label, vectors: list, hasProgram: Boolean(prog) };
  }

  function persistCalcState() {
    const appState = Kinetika.storage.loadState();
    if (!appState.calc3d || typeof appState.calc3d !== 'object') {
      appState.calc3d = { pulleyRatio: 1, roundingStep: 0.1, vectors: {} };
    }
    if (!appState.calc3d.vectors) appState.calc3d.vectors = {};

    appState.calc3d.pulleyRatio = calcState.pulleyRatio;
    appState.calc3d.roundingStep = calcState.roundingStep;
    appState.calc3d.lastVectorId = calcState.vectorId;
    appState.calc3d.vectors[calcState.vectorId] = {
      anchorId: calcState.anchorId,
      anchorValue: calcState.anchorValue,
      previewRegimeId: calcState.previewRegimeId
    };
    Kinetika.storage.saveState(appState);
  }

  function loadVectorValues(vec) {
    const appState = Kinetika.storage.loadState();
    const saved = appState.calc3d && appState.calc3d.vectors ? appState.calc3d.vectors[vec.id] : null;
    calcState.vectorId = vec.id;
    if (saved && Number.isFinite(saved.anchorValue)) {
      calcState.anchorId = saved.anchorId || vec.defaultAnchor;
      calcState.anchorValue = saved.anchorValue;
      calcState.previewRegimeId = saved.previewRegimeId || calcState.anchorId;
    } else {
      calcState.anchorId = vec.defaultAnchor;
      calcState.anchorValue = vec.defaultVal;
      calcState.previewRegimeId = vec.defaultAnchor;
    }
  }

  function syncWithProfile() {
    const appState = Kinetika.storage.loadState();
    const savedCalc = appState.calc3d || {};
    calcState.pulleyRatio = savedCalc.pulleyRatio === 2 ? 2 : 1;
    calcState.roundingStep = [0.1, 0.5, 1.25, 2.5].includes(savedCalc.roundingStep) ? savedCalc.roundingStep : 0.1;

    const { sportKey, sportLabel, vectors, hasProgram } = getVectorsForProfile(appState);
    calcState.sportKey = sportKey;
    calcState.vectors = vectors;

    const badgeEl = document.getElementById('calcSportBadge');
    if (badgeEl) {
      badgeEl.textContent = hasProgram
        ? `Профиль: ${sportLabel}`
        : 'Профиль по умолчанию · пройдите диагностику для автоподстановки';
    }

    const desiredId =
      vectors.some((v) => v.id === calcState.vectorId)
        ? calcState.vectorId
        : savedCalc.lastVectorId && vectors.some((v) => v.id === savedCalc.lastVectorId)
          ? savedCalc.lastVectorId
          : vectors[0].id;

    const chosenVec = vectors.find((v) => v.id === desiredId) || vectors[0];
    loadVectorValues(chosenVec);
    syncCalibrationButtons();
  }

  function syncCalibrationButtons() {
    const p1 = document.getElementById('calcPulley1Btn');
    const p2 = document.getElementById('calcPulley2Btn');
    if (p1 && p2) {
      p1.classList.toggle('is-active', calcState.pulleyRatio === 1);
      p2.classList.toggle('is-active', calcState.pulleyRatio === 2);
    }
    document.querySelectorAll('.calc-step-btn').forEach((btn) => {
      btn.classList.toggle('is-active', parseFloat(btn.dataset.step) === calcState.roundingStep);
    });
  }

  // ==================== ЗВУКОВОЙ МЕТРОНОМ ====================
  function playTick(freq, duration, gainVal) {
    if (!calcState.timer.soundEnabled) return;
    try {
      if (!audioCtx) {
        const AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      // Игнорируем ограничения аудио в браузере
    }
  }

  // ==================== 3D-СЦЕНА THREE.JS (ШТЫРЬ, БЛИНЫ, БЛОК) ====================
  function createProceduralMetalTexture(baseHex, grainAlpha, labelText) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 512, 512);

    const cx = 256;
    const cy = 256;
    for (let i = 0; i < 400; i++) {
      const r = 40 + Math.random() * 210;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle =
        i % 2 === 0
          ? `rgba(255,255,255,${(Math.random() * grainAlpha).toFixed(3)})`
          : `rgba(0,0,0,${(Math.random() * grainAlpha * 1.2).toFixed(3)})`;
      ctx.lineWidth = 0.8 + Math.random() * 1.5;
      ctx.stroke();
    }

    if (labelText) {
      ctx.beginPath();
      ctx.arc(cx, cy, 224, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 92, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = '700 44px "Manrope", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelText + ' КГ', cx, cy - 150);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI);
      ctx.fillText(labelText + ' КГ', 0, -150);
      ctx.restore();

      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.fillText('КИНЕТИКА · КАЛИБР', cx, cy + 150);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function createStudioFloorTexture() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#F2F2EE';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(9,9,11,0.055)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 512; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 6);
    return tex;
  }

  function initThreeScene() {
    if (threeState.initialized) {
      resizeThree();
      return;
    }
    const container = document.getElementById('calcViewport3d');
    if (!container || typeof THREE === 'undefined') return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) {
      return;
    }

    threeState.initialized = true;
    threeState.available = true;
    const w = container.clientWidth || 640;
    const h = container.clientHeight || 460;
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.outputEncoding = THREE.sRGBEncoding;
    container.insertBefore(renderer.domElement, container.firstChild);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog('#EFEFEB', 14, 28);

    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 60);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd4d4d8, 0.94);
    hemiLight.position.set(0, 12, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffefb, 1.35);
    keyLight.position.set(6, 11, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 26;
    const d = 5.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.6);
    rimLight.position.set(-7, 6, -5);
    scene.add(rimLight);

    const accentLight = new THREE.PointLight(0xd1fae5, 0.42, 14);
    accentLight.position.set(3.5, 2.5, -3.5);
    scene.add(accentLight);

    const floorGeo = new THREE.PlaneGeometry(36, 36);
    const floorMat = new THREE.MeshStandardMaterial({
      map: createStudioFloorTexture(),
      roughness: 0.88,
      metalness: 0.04
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.85;
    floor.receiveShadow = true;
    scene.add(floor);

    const padGeo = new THREE.CylinderGeometry(2.35, 2.5, 0.18, 64);
    const padMat = new THREE.MeshStandardMaterial({ color: 0xe4e4e7, roughness: 0.72, metalness: 0.12 });
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.y = -1.76;
    pad.receiveShadow = true;
    pad.castShadow = true;
    scene.add(pad);

    const ringGeo = new THREE.TorusGeometry(2.22, 0.045, 16, 80);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x059669,
      emissive: 0x059669,
      emissiveIntensity: 0.35,
      roughness: 0.35,
      metalness: 0.4
    });
    const tensionRing = new THREE.Mesh(ringGeo, ringMat);
    tensionRing.rotation.x = Math.PI / 2;
    tensionRing.position.y = -1.66;
    scene.add(tensionRing);

    const rigGroup = new THREE.Group();
    scene.add(rigGroup);

    const steelDarkMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.38, metalness: 0.78 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.18, metalness: 0.92 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.28, metalness: 0.84 });

    const colMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.5, 0.24), steelDarkMat);
    colMesh.position.set(-2.05, 0.95, 0);
    colMesh.castShadow = true;
    colMesh.receiveShadow = true;
    rigGroup.add(colMesh);

    const footMesh = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.68), steelDarkMat);
    footMesh.position.set(-2.05, -1.76, 0);
    footMesh.receiveShadow = true;
    rigGroup.add(footMesh);

    const armMesh = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.2, 0.22), steelDarkMat);
    armMesh.position.set(-0.9, 3.6, 0);
    armMesh.castShadow = true;
    rigGroup.add(armMesh);

    const braceMesh = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.11, 0.14), steelDarkMat);
    braceMesh.position.set(-1.58, 3.15, 0);
    braceMesh.rotation.z = Math.PI / 4;
    rigGroup.add(braceMesh);

    const pulleyWheel = new THREE.Group();
    pulleyWheel.position.set(0.0, 3.35, 0);
    const wheelBody = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.14, 36), chromeMat);
    wheelBody.rotation.x = Math.PI / 2;
    wheelBody.castShadow = true;
    pulleyWheel.add(wheelBody);
    const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.22, 24), brassMat);
    wheelHub.rotation.x = Math.PI / 2;
    pulleyWheel.add(wheelHub);
    for (let i = 0; i < 4; i++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.045, 0.16), steelDarkMat);
      spoke.rotation.z = (i * Math.PI) / 4;
      pulleyWheel.add(spoke);
    }
    rigGroup.add(pulleyWheel);

    const clevis = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.26), steelDarkMat);
    clevis.position.set(0, 3.46, 0);
    rigGroup.add(clevis);

    const cableMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.42, metalness: 0.72 });
    const cableMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1, 12), cableMat);
    cableMesh.castShadow = true;
    rigGroup.add(cableMesh);

    const carriageGroup = new THREE.Group();
    carriageGroup.position.y = -1.62;
    rigGroup.add(carriageGroup);

    const pinBase = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.65, 0.1, 36), steelDarkMat);
    pinBase.position.y = 0.05;
    pinBase.castShadow = true;
    pinBase.receiveShadow = true;
    carriageGroup.add(pinBase);

    const pinShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3.1, 32), chromeMat);
    pinShaft.position.y = 1.6;
    pinShaft.castShadow = true;
    carriageGroup.add(pinShaft);

    const eyeRing = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.042, 14, 32), chromeMat);
    eyeRing.position.y = 3.24;
    eyeRing.castShadow = true;
    carriageGroup.add(eyeRing);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 24), brassMat);
    collar.position.y = 3.04;
    carriageGroup.add(collar);

    threeState.scene = scene;
    threeState.camera = camera;
    threeState.renderer = renderer;
    threeState.rigGroup = rigGroup;
    threeState.carriageGroup = carriageGroup;
    threeState.pulleyWheel = pulleyWheel;
    threeState.cableMesh = cableMesh;
    threeState.tensionRing = tensionRing;

    container.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      threeState.isDragging = true;
      threeState.prevPointer = { x: e.clientX, y: e.clientY };
    });
    global.addEventListener('pointermove', (e) => {
      if (!threeState.isDragging) return;
      const dx = e.clientX - threeState.prevPointer.x;
      const dy = e.clientY - threeState.prevPointer.y;
      threeState.prevPointer = { x: e.clientX, y: e.clientY };
      threeState.targetOrbit.theta -= dx * 0.008;
      threeState.targetOrbit.phi = Math.max(0.32, Math.min(1.42, threeState.targetOrbit.phi - dy * 0.006));
    });
    global.addEventListener('pointerup', () => {
      threeState.isDragging = false;
    });
    global.addEventListener('resize', resizeThree);

    animateThreeLoop();
  }

  function resizeThree() {
    if (!threeState.available || !calcState.visible) return;
    const container = document.getElementById('calcViewport3d');
    if (!container) return;
    const nw = container.clientWidth;
    const nh = container.clientHeight;
    if (nw <= 0 || nh <= 0) return;
    threeState.camera.aspect = nw / nh;
    threeState.camera.updateProjectionMatrix();
    threeState.renderer.setSize(nw, nh);
  }

  function sync3DPlates(weightKg, regimeColorHex) {
    if (!threeState.available) return;
    const { plates } = computePlateStack(weightKg);
    const stackKey = plates.map((p) => p.weight).join(',');

    if (threeState.tensionRing) {
      threeState.tensionRing.material.color.set(regimeColorHex);
      threeState.tensionRing.material.emissive.set(regimeColorHex);
    }

    if (stackKey === threeState.lastStackKey) return;
    threeState.lastStackKey = stackKey;

    threeState.plateMeshes.forEach((m) => threeState.carriageGroup.remove(m));
    threeState.plateMeshes = [];

    let currentY = 0.11;
    plates.forEach((spec, idx) => {
      if (!threeState.plateTexCache[spec.label]) {
        threeState.plateTexCache[spec.label] = createProceduralMetalTexture(spec.color, 0.075, spec.label);
      }
      const sideMat = new THREE.MeshStandardMaterial({
        color: spec.color,
        metalness: spec.metalness,
        roughness: spec.roughness
      });
      const topMat = new THREE.MeshStandardMaterial({
        map: threeState.plateTexCache[spec.label],
        metalness: spec.metalness,
        roughness: spec.roughness
      });

      const geo = new THREE.CylinderGeometry(spec.radius, spec.radius * 1.01, spec.height, 44);
      const mesh = new THREE.Mesh(geo, [sideMat, topMat, sideMat]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const targetY = currentY + spec.height / 2;
      mesh.position.y = targetY + 1.2 + idx * 0.22;
      mesh.userData = { targetY, vel: 0 };
      threeState.carriageGroup.add(mesh);
      threeState.plateMeshes.push(mesh);

      currentY += spec.height + 0.012;
    });
  }

  function setCameraPreset(preset) {
    calcState.cameraPreset = preset;
    if (preset === 'iso') {
      threeState.targetOrbit = { theta: 0.52, phi: 1.18, dist: 10.2 };
    } else if (preset === 'front') {
      threeState.targetOrbit = { theta: 0.0, phi: 1.34, dist: 10.0 };
    } else if (preset === 'top') {
      threeState.targetOrbit = { theta: 0.35, phi: 0.42, dist: 9.8 };
    }
    document.querySelectorAll('.calc-cam-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.cam === preset);
    });
  }

  function animateThreeLoop() {
    requestAnimationFrame(animateThreeLoop);
    if (!threeState.available || !calcState.visible) return;

    threeState.animClock += 0.016;
    const t = threeState.animClock;

    if (!threeState.isDragging && calcState.cameraPreset === 'iso') {
      threeState.targetOrbit.theta += Math.sin(t * 0.35) * 0.0005;
    }
    threeState.currentOrbit.theta += (threeState.targetOrbit.theta - threeState.currentOrbit.theta) * 0.08;
    threeState.currentOrbit.phi += (threeState.targetOrbit.phi - threeState.currentOrbit.phi) * 0.08;
    threeState.currentOrbit.dist += (threeState.targetOrbit.dist - threeState.currentOrbit.dist) * 0.08;

    const { theta, phi, dist } = threeState.currentOrbit;
    threeState.camera.position.set(
      dist * Math.sin(phi) * Math.sin(theta),
      dist * Math.cos(phi) + 0.55,
      dist * Math.sin(phi) * Math.cos(theta)
    );
    threeState.camera.lookAt(-0.35, 0.82, 0);

    threeState.plateMeshes.forEach((mesh) => {
      const diff = mesh.userData.targetY - mesh.position.y;
      mesh.userData.vel = (mesh.userData.vel + diff * 0.18) * 0.72;
      mesh.position.y += mesh.userData.vel;
    });

    let liftOffset = 0;
    const activeRegime = calcState.previewRegimeId;
    const clockSource = calcState.timer.running ? calcState.timer.elapsed : t;

    if (activeRegime === 'slowTempo') {
      const cycle = (clockSource % 6) / 6;
      const tri = cycle < 0.5 ? cycle * 2 : (1 - cycle) * 2;
      liftOffset = 0.14 + tri * 0.72;
    } else if (activeRegime === 'oneRM') {
      const pulse = Math.max(0, Math.sin(clockSource * 1.1));
      liftOffset = 0.2 + Math.pow(pulse, 2.2) * 0.75 + Math.sin(t * 28) * 0.008;
    } else if (activeRegime === 'statShort') {
      liftOffset = 0.62 + Math.sin(t * 24) * 0.012;
    } else if (activeRegime === 'statMid') {
      liftOffset = 0.48 + Math.sin(t * 3.5) * 0.008;
    } else if (activeRegime === 'statLong') {
      liftOffset = 0.34 + Math.sin(t * 1.4) * 0.018;
    }

    const basePinY = -1.62 + liftOffset;
    threeState.carriageGroup.position.y += (basePinY - threeState.carriageGroup.position.y) * 0.15;

    const pinTopY = threeState.carriageGroup.position.y + 3.35;
    const pulleyY = 3.35;
    const cableLen = Math.max(0.15, pulleyY - pinTopY + 0.12);
    threeState.cableMesh.scale.y = cableLen;
    threeState.cableMesh.position.set(0, pinTopY + cableLen / 2 - 0.06, 0);
    threeState.pulleyWheel.rotation.z = -liftOffset * 2.6;

    if (threeState.tensionRing) {
      const intensityBoost = activeRegime === 'oneRM' || activeRegime === 'statShort' ? 0.52 : 0.28;
      threeState.tensionRing.material.emissiveIntensity = intensityBoost + Math.sin(t * 3) * 0.12;
    }

    threeState.renderer.render(threeState.scene, threeState.camera);
  }

  // ==================== ИНТЕРФЕЙС КАЛЬКУЛЯТОРА ====================
  function renderVectorPills() {
    const container = document.getElementById('calcVectorPills');
    if (!container) return;
    container.innerHTML = '';
    calcState.vectors.forEach((v) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `calc-pill-btn rounded-full border px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
        v.id === calcState.vectorId ? 'is-active' : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-900 hover:text-zinc-950'
      }`;
      btn.textContent = v.name;
      btn.addEventListener('click', () => {
        loadVectorValues(v);
        persistCalcState();
        resetTimer();
        renderAll(true);
      });
      container.appendChild(btn);
    });
  }

  function buildRegimeCardsOnce() {
    const container = document.getElementById('calcRegimeCards');
    if (!container) return;
    container.innerHTML = '';

    REGIMES.forEach((r) => {
      const card = document.createElement('div');
      card.id = `calc-card-${r.id}`;
      card.className = 'calc-regime-card cursor-pointer rounded-2xl p-4';
      card.innerHTML = `
        <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="inline-flex items-center gap-2">
                <span class="h-2.5 w-2.5 shrink-0 rounded-full" style="background:${r.color}"></span>
                <span class="text-sm font-bold text-zinc-950">${r.label}</span>
              </span>
              <span class="rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-zinc-600">${r.pctText}</span>
              <span id="calc-anchor-badge-${r.id}" class="hidden rounded-full bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                Источник
              </span>
            </div>
            <div class="mt-1 text-[11px] text-zinc-500">${r.sublabel}</div>
          </div>

          <div class="flex shrink-0 items-center gap-1.5 sm:gap-1" data-stop-card="true">
            <button type="button" data-dec="${r.id}" aria-label="Уменьшить вес"
              class="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-base font-bold text-zinc-800 transition hover:bg-zinc-950 hover:text-white sm:h-9 sm:w-7 sm:rounded-lg sm:text-sm">−</button>
            <div class="relative flex-1 sm:flex-none">
              <input id="calc-input-${r.id}" type="number" step="0.5" min="0" max="250" inputmode="decimal"
                aria-label="Вес для режима ${r.label}"
                class="h-10 w-full rounded-xl border border-zinc-300 bg-white px-3 pr-8 text-right font-mono text-base font-bold text-zinc-950 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/15 sm:h-9 sm:w-24 sm:rounded-lg sm:px-2 sm:pr-7" />
              <span class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-zinc-500 sm:right-2">кг</span>
            </div>
            <button type="button" data-inc="${r.id}" aria-label="Увеличить вес"
              class="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-base font-bold text-zinc-800 transition hover:bg-zinc-950 hover:text-white sm:h-9 sm:w-7 sm:rounded-lg sm:text-sm">+</button>
          </div>
        </div>

        <div class="mt-2.5 flex items-center justify-between border-t border-zinc-100 pt-2.5 text-[11px]">
          <span id="calc-corridor-${r.id}" class="font-mono text-zinc-500">Коридор: —</span>
          <span id="calc-stack-${r.id}" class="font-mono font-semibold text-zinc-700"></span>
        </div>
      `;

      card.addEventListener('click', (e) => {
        if (e.target.closest('[data-stop-card="true"]')) return;
        selectPreviewRegime(r.id);
      });

      const inputEl = card.querySelector(`#calc-input-${r.id}`);
      inputEl.addEventListener('focus', () => {
        calcState.previewRegimeId = r.id;
        persistCalcState();
        updateCardStyles();
        updateHUDAnd3D();
        updatePainWarning();
      });
      inputEl.addEventListener('input', (e) => {
        const parsed = parseFloat(String(e.target.value).replace(',', '.'));
        if (!Number.isFinite(parsed) || parsed < 0) return;
        calcState.anchorId = r.id;
        calcState.anchorValue = Math.min(250, parsed);
        calcState.previewRegimeId = r.id;
        persistCalcState();
        renderAll(false);
      });

      const stepDelta = () => (calcState.roundingStep < 0.5 ? 0.5 : calcState.roundingStep);
      card.querySelector(`[data-dec="${r.id}"]`).addEventListener('click', (e) => {
        e.stopPropagation();
        const cur = computeAllRegimes().results[r.id].nom;
        calcState.anchorId = r.id;
        calcState.anchorValue = Math.max(0, Number((cur - stepDelta()).toFixed(2)));
        calcState.previewRegimeId = r.id;
        persistCalcState();
        renderAll(true);
      });
      card.querySelector(`[data-inc="${r.id}"]`).addEventListener('click', (e) => {
        e.stopPropagation();
        const cur = computeAllRegimes().results[r.id].nom;
        calcState.anchorId = r.id;
        calcState.anchorValue = Math.min(250, Number((cur + stepDelta()).toFixed(2)));
        calcState.previewRegimeId = r.id;
        persistCalcState();
        renderAll(true);
      });

      container.appendChild(card);
    });
  }

  function selectPreviewRegime(regimeId) {
    calcState.previewRegimeId = regimeId;
    persistCalcState();
    resetTimer();
    renderAll(false);
  }

  function updateCardStyles() {
    REGIMES.forEach((r) => {
      const card = document.getElementById(`calc-card-${r.id}`);
      const badge = document.getElementById(`calc-anchor-badge-${r.id}`);
      if (!card || !badge) return;
      card.classList.toggle('is-anchor', r.id === calcState.anchorId);
      card.classList.toggle('is-preview', r.id === calcState.previewRegimeId && r.id !== calcState.anchorId);
      badge.classList.toggle('hidden', r.id !== calcState.anchorId);
    });
  }

  // ==================== СВЯЗЬ СО СВЕТОФОРОМ БОЛИ ====================
  function updatePainWarning() {
    const banner = document.getElementById('calcPainWarning');
    const textEl = document.getElementById('calcPainWarningText');
    if (!banner || !textEl) return;

    const appState = Kinetika.storage.loadState();
    const pain = Number(appState.cabPain || 0);
    const reg = REGIMES.find((r) => r.id === calcState.previewRegimeId) || REGIMES[0];

    if (pain >= 6) {
      banner.className = 'flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900';
      textEl.innerHTML = `<strong>Красная зона боли (${pain}/10):</strong> тяжёлые и пиковые режимы сейчас не рекомендуются. Переключитесь на щадящую изометрию (60–70%) или дайте суставу отдых.`;
    } else if (pain >= 4 && reg.highRisk) {
      banner.className = 'flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900';
      textEl.innerHTML = `<strong>Жёлтая зона боли (${pain}/10):</strong> выбран пиковый режим (${reg.pctText}). Рекомендуется снизить нагрузку на 15–20% или перейти на базовую изометрию (30–50 с).`;
    } else {
      banner.className = 'hidden';
    }
  }

  function updateHUDAnd3D() {
    const { results } = computeAllRegimes();
    const vec = calcState.vectors.find((v) => v.id === calcState.vectorId) || calcState.vectors[0];
    const reg = REGIMES.find((r) => r.id === calcState.previewRegimeId) || REGIMES[0];
    if (!vec) return;

    const activeRes = results[reg.id];
    const displayWeight = activeRes ? activeRes.nom : 0;
    const stackWeight = displayWeight * calcState.pulleyRatio;

    const elVec = document.getElementById('calcHudVectorName');
    const elReg = document.getElementById('calcHudRegimeName');
    const elWeight = document.getElementById('calcHudWeightVal');
    const elDot = document.getElementById('calcHudDot');
    const stackBadge = document.getElementById('calcHudStackBadge');
    const elPlates = document.getElementById('calcHudPlatesText');
    const elMotion = document.getElementById('calcHudMotionText');
    const elRest = document.getElementById('calcProtocolRestBadge');
    const elProto = document.getElementById('calcProtocolDetailText');

    if (elVec) elVec.textContent = vec.fullName;
    if (elReg) elReg.textContent = reg.label;
    if (elWeight) elWeight.textContent = formatKg(displayWeight);
    if (elDot) elDot.style.backgroundColor = reg.color;

    if (stackBadge) {
      if (calcState.pulleyRatio === 2) {
        stackBadge.textContent = `на штыре ${formatKg(stackWeight)} кг`;
        stackBadge.classList.remove('hidden');
      } else {
        stackBadge.classList.add('hidden');
      }
    }

    const { summary } = computePlateStack(stackWeight);
    if (elPlates) elPlates.textContent = summary;
    if (elMotion) {
      elMotion.textContent = reg.motionLabel;
      elMotion.style.color = reg.color;
    }
    if (elRest) elRest.textContent = reg.rest;
    if (elProto) elProto.textContent = reg.protocol;

    sync3DPlates(stackWeight, reg.color);
  }

  function renderAll(updateActiveInput) {
    renderVectorPills();
    const { results } = computeAllRegimes();

    REGIMES.forEach((r) => {
      const res = results[r.id];
      const inputEl = document.getElementById(`calc-input-${r.id}`);
      if (inputEl && (updateActiveInput || document.activeElement !== inputEl)) {
        inputEl.value = formatKg(res.nom);
      }

      const corrEl = document.getElementById(`calc-corridor-${r.id}`);
      if (corrEl) {
        if (r.id === 'oneRM' && calcState.anchorId === 'oneRM') {
          corrEl.textContent = 'Точная база 100% от максимума';
        } else {
          corrEl.textContent = `Коридор: ${formatKg(res.min)} – ${formatKg(res.max)} кг`;
        }
      }

      const stackEl = document.getElementById(`calc-stack-${r.id}`);
      if (stackEl) {
        stackEl.textContent =
          calcState.pulleyRatio === 2 ? `Блок 2:1 → ${formatKg(res.nom * 2)} кг` : `Прямой 1:1 · ${r.tutSec} с`;
      }
    });

    const anchorReg = REGIMES.find((r) => r.id === calcState.anchorId) || REGIMES[0];
    const slider = document.getElementById('calcAnchorSlider');
    if (slider) {
      slider.max = String(Math.max(120, Math.ceil(calcState.anchorValue / 10) * 10 + 20));
      slider.value = String(Math.max(2, calcState.anchorValue));
    }
    const sName = document.getElementById('calcSliderAnchorName');
    const sVal = document.getElementById('calcSliderAnchorVal');
    if (sName) sName.textContent = anchorReg.label;
    if (sVal) sVal.textContent = `${formatKg(calcState.anchorValue)} кг`;

    updateCardStyles();
    updateHUDAnd3D();
    updatePainWarning();
    updateTimerUI();
  }

  // ==================== ЗАПИСЬ ПОДХОДА В ДНЕВНИК ====================
  function logCurrentSetToDiary() {
    const { results } = computeAllRegimes();
    const vec = calcState.vectors.find((v) => v.id === calcState.vectorId) || calcState.vectors[0];
    const reg = REGIMES.find((r) => r.id === calcState.previewRegimeId) || REGIMES[0];
    if (!vec || !reg) return;

    const res = results[reg.id];
    const displayWeight = res ? res.nom : 0;
    const stackWeight = displayWeight * calcState.pulleyRatio;
    const { summary } = computePlateStack(stackWeight);
    const pulleyNote = calcState.pulleyRatio === 2 ? ` (блок 2:1, на штыре ${formatKg(stackWeight)} кг)` : '';
    const durFact = calcState.timer.elapsed > 1 ? `${calcState.timer.elapsed.toFixed(0)} с` : `${reg.tutSec} с`;

    const appState = Kinetika.storage.loadState();
    const today = new Date().toISOString().slice(0, 10);
    appState.logs = appState.logs || [];
    appState.logs.unshift({
      id: 'l_calc_' + Date.now(),
      date: today,
      title: `${vec.name} · ${reg.shortLabel}`,
      notes: `Вес: ${formatKg(displayWeight)} кг${pulleyNote} (${reg.pctText}), время под нагрузкой: ${durFact}. Сборка на штыре: ${summary}.`,
      pain: Number(appState.cabPain || 0)
    });
    Kinetika.storage.saveState(appState);

    if (Kinetika.tracker && typeof Kinetika.tracker.renderTracker === 'function') {
      Kinetika.tracker.renderTracker();
    }
    Kinetika.storage.showToast(`Подход «${vec.name} — ${formatKg(displayWeight)} кг» записан в дневник`);
  }

  // ==================== ТАЙМЕР ТЕМПА И ИЗОМЕТРИИ ====================
  function updateTimerUI() {
    const reg = REGIMES.find((r) => r.id === calcState.previewRegimeId) || REGIMES[1];
    const dur = reg.tutSec;
    const el = Math.min(dur, calcState.timer.elapsed);
    const pct = dur > 0 ? (el / dur) * 100 : 0;

    const phaseEl = document.getElementById('calcTimerPhaseLabel');
    const readEl = document.getElementById('calcTimerReadout');
    const barEl = document.getElementById('calcTimerProgressBar');
    const btnIcon = document.getElementById('calcTimerBtnIcon');
    const btnLabel = document.getElementById('calcTimerBtnLabel');

    if (barEl) {
      barEl.style.width = `${pct.toFixed(1)}%`;
      barEl.style.backgroundColor = reg.color;
    }
    if (readEl) {
      readEl.textContent = `${el.toFixed(1).padStart(4, '0')} / ${dur} с`;
    }
    if (phaseEl) {
      if (!calcState.timer.running && el === 0) {
        phaseEl.textContent = reg.id === 'slowTempo' ? 'Готов · Темп 3-0-3' : `Готов · Удержание ${dur} с`;
      } else if (el >= dur) {
        phaseEl.textContent = 'Подход завершён · Отдых 2 мин';
      } else if (reg.id === 'slowTempo') {
        const secInCycle = el % 6;
        const repNum = Math.floor(el / 6) + 1;
        phaseEl.textContent =
          secInCycle < 3
            ? `Повт. ${repNum} · ПОДЪЁМ (${(3 - secInCycle).toFixed(1)} с)`
            : `Повт. ${repNum} · ОПУСКАНИЕ (${(6 - secInCycle).toFixed(1)} с)`;
      } else {
        phaseEl.textContent = `УДЕРЖАНИЕ · осталось ${(dur - el).toFixed(1)} с`;
      }
    }
    if (btnIcon && btnLabel) {
      btnIcon.textContent = calcState.timer.running ? '⏸' : '▶';
      btnLabel.textContent = calcState.timer.running
        ? 'Пауза'
        : el > 0 && el < dur
          ? 'Продолжить'
          : 'Старт подхода';
    }
  }

  function stepTimer(now) {
    if (!calcState.timer.running) return;
    const reg = REGIMES.find((r) => r.id === calcState.previewRegimeId) || REGIMES[1];
    const dt = (now - calcState.timer.lastTick) / 1000;
    calcState.timer.lastTick = now;
    calcState.timer.elapsed += dt;

    const wholeSec = Math.floor(calcState.timer.elapsed);
    if (wholeSec !== calcState.timer.lastBeepSec && calcState.timer.elapsed < reg.tutSec) {
      calcState.timer.lastBeepSec = wholeSec;
      if (reg.id === 'slowTempo') {
        const inCycle = wholeSec % 3;
        playTick(inCycle === 0 ? 880 : 520, 0.045, inCycle === 0 ? 0.09 : 0.04);
      } else if (wholeSec % 5 === 0 || reg.tutSec - wholeSec <= 3) {
        playTick(740, 0.05, 0.06);
      }
    }

    if (calcState.timer.elapsed >= reg.tutSec) {
      calcState.timer.elapsed = reg.tutSec;
      calcState.timer.running = false;
      playTick(1040, 0.16, 0.11);
      updateTimerUI();
      return;
    }

    updateTimerUI();
    timerRafId = requestAnimationFrame(stepTimer);
  }

  function toggleTimer() {
    const reg = REGIMES.find((r) => r.id === calcState.previewRegimeId) || REGIMES[1];
    if (calcState.timer.elapsed >= reg.tutSec) {
      calcState.timer.elapsed = 0;
      calcState.timer.lastBeepSec = -1;
    }
    calcState.timer.running = !calcState.timer.running;
    if (calcState.timer.running) {
      playTick(880, 0.06, 0.08);
      calcState.timer.lastTick = performance.now();
      if (timerRafId) cancelAnimationFrame(timerRafId);
      timerRafId = requestAnimationFrame(stepTimer);
    } else if (timerRafId) {
      cancelAnimationFrame(timerRafId);
    }
    updateTimerUI();
  }

  function resetTimer() {
    calcState.timer.running = false;
    calcState.timer.elapsed = 0;
    calcState.timer.lastBeepSec = -1;
    if (timerRafId) cancelAnimationFrame(timerRafId);
    updateTimerUI();
  }

  // ==================== ПУБЛИЧНЫЕ МЕТОДЫ ====================
  function bindEventsOnce() {
    const p1 = document.getElementById('calcPulley1Btn');
    const p2 = document.getElementById('calcPulley2Btn');
    if (p1) {
      p1.addEventListener('click', () => {
        calcState.pulleyRatio = 1;
        syncCalibrationButtons();
        persistCalcState();
        renderAll(false);
      });
    }
    if (p2) {
      p2.addEventListener('click', () => {
        calcState.pulleyRatio = 2;
        syncCalibrationButtons();
        persistCalcState();
        renderAll(false);
      });
    }

    document.querySelectorAll('.calc-step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        calcState.roundingStep = parseFloat(btn.dataset.step);
        syncCalibrationButtons();
        persistCalcState();
        renderAll(true);
      });
    });

    const slider = document.getElementById('calcAnchorSlider');
    if (slider) {
      slider.addEventListener('input', (e) => {
        calcState.anchorValue = parseFloat(e.target.value);
        persistCalcState();
        renderAll(true);
      });
    }

    document.querySelectorAll('.calc-cam-btn').forEach((btn) => {
      btn.addEventListener('click', () => setCameraPreset(btn.dataset.cam));
    });

    const toggleBtn = document.getElementById('calcTimerToggleBtn');
    const resetBtn = document.getElementById('calcTimerResetBtn');
    const soundBtn = document.getElementById('calcSoundToggleBtn');
    const logBtn = document.getElementById('calcLogSetBtn');
    const safeSwitchBtn = document.getElementById('calcSwitchSafeIsoBtn');

    if (toggleBtn) toggleBtn.addEventListener('click', toggleTimer);
    if (resetBtn) resetBtn.addEventListener('click', resetTimer);
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        calcState.timer.soundEnabled = !calcState.timer.soundEnabled;
        const icon = document.getElementById('calcSoundIcon');
        if (icon) {
          icon.setAttribute('data-lucide', calcState.timer.soundEnabled ? 'volume-2' : 'volume-x');
          if (typeof lucide !== 'undefined') lucide.createIcons();
        }
      });
    }
    if (logBtn) logBtn.addEventListener('click', logCurrentSetToDiary);
    if (safeSwitchBtn) {
      safeSwitchBtn.addEventListener('click', () => {
        selectPreviewRegime('statLong');
        Kinetika.storage.showToast('Включён щадящий режим базовой изометрии (60–70%)');
      });
    }
  }

  function initCalculator3D() {
    if (!calcState.initialized) {
      buildRegimeCardsOnce();
      bindEventsOnce();
      calcState.initialized = true;
    }
    syncWithProfile();
    renderAll(true);
  }

  function setVisible(isVisible) {
    calcState.visible = Boolean(isVisible);
    if (calcState.visible) {
      syncWithProfile();
      if (!threeState.initialized) {
        initThreeScene();
      } else {
        resizeThree();
      }
      threeState.lastStackKey = '';
      renderAll(true);
    }
  }

  function refresh() {
    if (!calcState.initialized) return;
    syncWithProfile();
    renderAll(true);
  }

  Kinetika.calculator3d = {
    initCalculator3D,
    setVisible,
    refresh,
    updatePainWarning
  };
})(window);
