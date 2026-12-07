(function (global) {
  const Kinetika = (global.Kinetika = global.Kinetika || {});

  const ZONE_INFO = {
    shoulder: {
      title: 'Плечевой пояс',
      status: 'Просвечивание активно',
      desc: 'Вращательная манжета, дельтовидные пучки, сухожилия и подключичные сосуды.'
    },
    elbow: {
      title: 'Локоть и предплечье',
      status: 'Просвечивание активно',
      desc: 'Сгибатели и разгибатели, надмыщелок, связки локтя и вены предплечья.'
    },
    core: {
      title: 'Корпус и спина',
      status: 'Просвечивание активно',
      desc: 'Грудные и прямые мышцы, сухожильные перемычки и позвоночный столб.'
    },
    knee: {
      title: 'Бедро и колено',
      status: 'Просвечивание активно',
      desc: 'Четырёхглавая мышца, связка надколенника, капсула сустава и бедренные сосуды.'
    },
    achilles: {
      title: 'Голень и ахилл',
      status: 'Просвечивание активно',
      desc: 'Икроножная и камбаловидная мышцы, ахиллово сухожилие и сосуды голени.'
    }
  };

  let animId = null;
  let scrollOffsetRot = 0;

  function setScrollRotation(rad) {
    scrollOffsetRot = rad || 0;
  }

  function init3DAnatomy() {
    const wrap = document.getElementById('anatomyCanvasWrap');
    if (!wrap || typeof THREE === 'undefined') return;
    if (animId) cancelAnimationFrame(animId);

    const width = wrap.clientWidth || 560;
    const height = wrap.clientHeight || 600;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
    camera.position.set(0, -0.02, 6.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));

    wrap.querySelectorAll('canvas').forEach((c) => c.remove());
    wrap.insertBefore(renderer.domElement, wrap.firstChild);

    // Студийный свет для матового фарфора/алебастра
    scene.add(new THREE.AmbientLight(0xffffff, 0.78));
    const keyLight = new THREE.DirectionalLight(0xffffff, 0.85);
    keyLight.position.set(3.5, 5.5, 4.5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0xe0f2fe, 0.45);
    rimLight.position.set(-4, 2.5, -3.5);
    scene.add(rimLight);
    const fillLight = new THREE.PointLight(0xfef2f2, 0.28);
    fillLight.position.set(0, -1.2, 3.2);
    scene.add(fillLight);

    const root = new THREE.Group();
    root.position.y = 0.08;
    scene.add(root);

    // Материалы: матовый светлый алебастр + внутренние анатомические слои
    const makeSkinMat = () =>
      new THREE.MeshPhysicalMaterial({
        color: 0xd6dbe2,
        roughness: 0.48,
        metalness: 0.05,
        clearcoat: 0.22,
        transparent: true,
        opacity: 0.96,
        depthWrite: true
      });

    const muscleMat = new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      roughness: 0.55,
      metalness: 0.05
    });
    const tendonMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.25,
      metalness: 0.08,
      emissive: 0x475569,
      emissiveIntensity: 0.1
    });
    const veinMat = new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      roughness: 0.3,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.22
    });
    const arteryMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.3,
      emissive: 0xdc2626,
      emissiveIntensity: 0.18
    });

    const zoneGroups = { shoulder: [], elbow: [], core: [], knee: [], achilles: [] };
    const hitMeshes = [];

    function addPart(zoneKey, skinMesh, internalsFn) {
      const g = new THREE.Group();
      skinMesh.userData.zone = zoneKey;
      skinMesh.renderOrder = 2;
      g.add(skinMesh);
      hitMeshes.push(skinMesh);

      const internalGroup = new THREE.Group();
      internalsFn(internalGroup);
      g.add(internalGroup);

      root.add(g);
      zoneGroups[zoneKey].push({ skin: skinMesh, internal: internalGroup });
      return g;
    }

    function makeVessel(pts, r, mat) {
      const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
      return new THREE.Mesh(new THREE.TubeGeometry(curve, 16, r, 7, false), mat);
    }

    // Голова и шея (статический алебастр)
    const headMat = makeSkinMat();
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 24), headMat);
    head.scale.set(0.88, 1.12, 0.95);
    head.position.set(0, 1.38, 0);
    root.add(head);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 0.22, 18), headMat);
    neck.position.set(0, 1.12, 0);
    root.add(neck);

    // 1. КОРПУС И СПИНА
    const torsoSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.27, 0.88, 28), makeSkinMat());
    torsoSkin.scale.set(1.08, 1, 0.62);
    torsoSkin.position.set(0, 0.56, 0);
    addPart('core', torsoSkin, (ig) => {
      for (let i = 0; i < 7; i++) {
        const v = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.08, 12), tendonMat);
        v.position.set(0, 0.92 - i * 0.115, -0.04);
        ig.add(v);
      }
      [-0.14, 0.14].forEach((x) => {
        const pec = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 14), muscleMat);
        pec.scale.set(0.95, 0.65, 0.36);
        pec.position.set(x * 0.92, 0.76, 0.06);
        ig.add(pec);
        for (let r = 0; r < 3; r++) {
          const ab = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), muscleMat);
          ab.scale.set(1.0, 1.25, 0.45);
          ab.position.set(x * 0.5, 0.53 - r * 0.14, 0.06);
          ig.add(ab);
        }
      });
      ig.add(makeVessel([[0, 0.95, 0.13], [0, 0.55, 0.14], [0, 0.15, 0.12]], 0.015, tendonMat));
      ig.add(makeVessel([[-0.05, 0.95, 0.05], [-0.04, 0.55, 0.06], [-0.08, 0.15, 0.05]], 0.012, veinMat));
      ig.add(makeVessel([[0.05, 0.95, 0.05], [0.04, 0.55, 0.06], [0.08, 0.15, 0.05]], 0.012, arteryMat));
    });

    const pelvisSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.23, 0.28, 22), makeSkinMat());
    pelvisSkin.scale.set(1.05, 1, 0.65);
    pelvisSkin.position.set(0, 0.02, 0);
    addPart('core', pelvisSkin, (ig) => {
      const hipBone = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 10, 20), tendonMat);
      hipBone.rotation.x = Math.PI / 2;
      hipBone.position.set(0, 0.02, 0);
      ig.add(hipBone);
    });

    // Симметричные конечности
    [-1, 1].forEach((side) => {
      // 2. ПЛЕЧЕВОЙ ПОЯС
      const sx = side * 0.46;
      const shSkin = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 20), makeSkinMat());
      shSkin.position.set(sx, 0.92, 0);
      addPart('shoulder', shSkin, (ig) => {
        const delt = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 14), muscleMat);
        delt.scale.set(0.95, 1.1, 0.9);
        delt.position.set(sx, 0.92, 0.01);
        ig.add(delt);
        ig.add(makeVessel([[side * 0.26, 0.96, 0.02], [sx, 0.94, 0.02], [sx + side * 0.04, 0.78, 0.01]], 0.02, tendonMat));
        ig.add(makeVessel([[side * 0.22, 0.93, 0.06], [sx, 0.9, 0.06], [sx + side * 0.06, 0.72, 0.04]], 0.01, veinMat));
      });

      const upperArmSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.088, 0.44, 20), makeSkinMat());
      upperArmSkin.position.set(side * 0.54, 0.64, 0);
      upperArmSkin.rotation.z = side * 0.14;
      addPart('shoulder', upperArmSkin, (ig) => {
        const bicep = new THREE.Mesh(new THREE.SphereGeometry(0.078, 14, 14), muscleMat);
        bicep.scale.set(0.85, 2.2, 0.9);
        bicep.position.set(side * 0.54, 0.64, 0.02);
        bicep.rotation.z = side * 0.14;
        ig.add(bicep);
        ig.add(makeVessel([[side * 0.51, 0.85, 0.03], [side * 0.55, 0.64, 0.05], [side * 0.58, 0.43, 0.03]], 0.01, veinMat));
        ig.add(makeVessel([[side * 0.52, 0.84, 0], [side * 0.56, 0.43, 0]], 0.018, tendonMat));
      });

      // 3. ЛОКОТЬ И ПРЕДПЛЕЧЬЕ
      const elbowSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.062, 0.46, 20), makeSkinMat());
      elbowSkin.position.set(side * 0.62, 0.22, 0.02);
      elbowSkin.rotation.z = side * 0.12;
      addPart('elbow', elbowSkin, (ig) => {
        const joint = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 14), tendonMat);
        joint.position.set(side * 0.59, 0.42, 0.01);
        ig.add(joint);

        const fa = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.038, 0.34, 14), muscleMat);
        fa.position.set(side * 0.62, 0.26, 0.02);
        fa.rotation.z = side * 0.12;
        ig.add(fa);

        ig.add(makeVessel([[side * 0.59, 0.42, 0.04], [side * 0.62, 0.22, 0.05], [side * 0.65, 0.01, 0.04]], 0.012, tendonMat));
        ig.add(makeVessel([[side * 0.57, 0.41, 0.05], [side * 0.61, 0.24, 0.065], [side * 0.64, 0.03, 0.05]], 0.009, veinMat));
        ig.add(makeVessel([[side * 0.6, 0.41, 0.03], [side * 0.63, 0.2, 0.04], [side * 0.66, 0.02, 0.03]], 0.008, arteryMat));
      });

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 14), headMat);
      hand.scale.set(0.85, 1.3, 0.55);
      hand.position.set(side * 0.66, -0.05, 0.03);
      root.add(hand);

      // 4. БЕДРО И КОЛЕНО
      const lx = side * 0.17;
      const thighSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.115, 0.66, 22), makeSkinMat());
      thighSkin.position.set(lx, -0.42, 0);
      addPart('knee', thighSkin, (ig) => {
        const quad = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 16), muscleMat);
        quad.scale.set(0.95, 2.4, 0.95);
        quad.position.set(lx, -0.38, 0.02);
        ig.add(quad);

        const patella = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 14), tendonMat);
        patella.position.set(lx, -0.74, 0.06);
        ig.add(patella);

        ig.add(makeVessel([[lx, -0.62, 0.08], [lx, -0.75, 0.09], [lx, -0.88, 0.07]], 0.022, tendonMat));
        ig.add(makeVessel([[lx - side * 0.03, -0.14, 0.05], [lx - side * 0.02, -0.45, 0.07], [lx, -0.76, 0.04]], 0.012, veinMat));
        ig.add(makeVessel([[lx + side * 0.02, -0.14, 0.04], [lx + side * 0.02, -0.45, 0.05], [lx, -0.75, 0.02]], 0.01, arteryMat));
      });

      // 5. ГОЛЕНЬ И АХИЛЛ
      const calfSkin = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.065, 0.64, 22), makeSkinMat());
      calfSkin.position.set(lx, -1.07, -0.01);
      addPart('achilles', calfSkin, (ig) => {
        const gastroc = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 14), muscleMat);
        gastroc.scale.set(0.9, 2.0, 0.95);
        gastroc.position.set(lx, -0.95, -0.02);
        ig.add(gastroc);

        ig.add(makeVessel([[lx, -0.98, -0.06], [lx, -1.18, -0.065], [lx, -1.36, -0.05]], 0.024, tendonMat));
        ig.add(makeVessel([[lx + side * 0.03, -0.78, 0.04], [lx + side * 0.02, -1.08, 0.05], [lx, -1.35, 0.04]], 0.01, veinMat));
      });

      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.24), headMat);
      foot.position.set(lx, -1.41, 0.06);
      root.add(foot);
    });

    // Raycaster и управление вращением (без перехвата колёсика мыши)
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2(-99, -99);
    let isDragging = false;
    let prevX = 0;
    let targetRotY = 0.25;
    let activeZone = null;
    let lockedZone = null;
    let xrayAllMode = false;

    function updatePin(zoneKey) {
      const titleEl = document.getElementById('hudZoneTitle');
      const statusEl = document.getElementById('hudZoneStatus');
      const descEl = document.getElementById('hudZoneDesc');
      if (!titleEl || !statusEl || !descEl) return;

      if (zoneKey && ZONE_INFO[zoneKey]) {
        titleEl.textContent = ZONE_INFO[zoneKey].title;
        statusEl.textContent = ZONE_INFO[zoneKey].status;
        descEl.textContent = ZONE_INFO[zoneKey].desc;
      } else if (xrayAllMode) {
        titleEl.textContent = 'Полное просвечивание тела';
        statusEl.textContent = 'Все слои видны';
        descEl.textContent = 'Мышечные массивы, сухожильные крепления и венозная сеть по всему телу.';
      } else {
        titleEl.textContent = 'Наведите на любую зону тела';
        statusEl.textContent = 'Вращайте мышью';
        descEl.textContent = 'Кожа локально становится прозрачной, открывая мышцы, сухожилия и сосуды.';
      }

      document.querySelectorAll('.zone-pill').forEach((p) => {
        const on = p.dataset.zone === (lockedZone || activeZone);
        p.className = on
          ? 'zone-pill rounded-full border border-zinc-950 bg-zinc-950 px-3 py-1 text-[11px] font-semibold text-white transition'
          : 'zone-pill rounded-full border border-zinc-200 bg-white/80 px-3 py-1 text-[11px] font-medium text-zinc-700 transition hover:border-zinc-400';
      });
    }

    renderer.domElement.addEventListener('pointerdown', (e) => {
      isDragging = true;
      prevX = e.clientX;
    });
    global.addEventListener('pointerup', () => {
      isDragging = false;
    });
    renderer.domElement.addEventListener('pointermove', (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        targetRotY += (e.clientX - prevX) * 0.012;
        prevX = e.clientX;
        return;
      }

      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      const hitZone = hits.length ? hits[0].object.userData.zone : null;
      if (hitZone !== activeZone) {
        activeZone = hitZone;
        if (!lockedZone) updatePin(activeZone);
      }
    });
    renderer.domElement.addEventListener('pointerleave', () => {
      activeZone = null;
      if (!lockedZone) updatePin(null);
    });

    document.querySelectorAll('.zone-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const z = btn.dataset.zone;
        lockedZone = lockedZone === z ? null : z;
        updatePin(lockedZone);
      });
    });

    const xrayBtn = document.getElementById('xrayAllBtn');
    if (xrayBtn) {
      xrayBtn.addEventListener('click', () => {
        xrayAllMode = !xrayAllMode;
        const lbl = document.getElementById('xrayAllLabel');
        if (lbl) lbl.textContent = xrayAllMode ? 'Обычный вид' : 'Просветить всё тело';
        updatePin(lockedZone || activeZone);
      });
    }

    function animate() {
      animId = requestAnimationFrame(animate);
      const currentFocus = lockedZone || activeZone;
      if (!isDragging && !currentFocus) targetRotY += 0.0032;

      const desiredRot = targetRotY + scrollOffsetRot;
      root.rotation.y += (desiredRot - root.rotation.y) * 0.1;

      Object.keys(zoneGroups).forEach((zKey) => {
        const reveal = xrayAllMode || currentFocus === zKey;
        const targetOp = reveal ? 0.12 : 0.96;
        zoneGroups[zKey].forEach((part) => {
          part.skin.material.opacity += (targetOp - part.skin.material.opacity) * 0.14;
          part.skin.material.depthWrite = part.skin.material.opacity > 0.65;
        });
      });

      renderer.render(scene, camera);
    }

    updatePin(null);
    animate();

    global.addEventListener('resize', () => {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
  }

  Kinetika.anatomy3d = {
    init3DAnatomy,
    setScrollRotation
  };
})(window);
