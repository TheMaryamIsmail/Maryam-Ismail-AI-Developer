// =========================================================================
    // THREE.JS INTERACTIVE 3D STAGE (OBSIDIAN & ELECTRIC LIME)
    // =========================================================================
    let scene, camera, renderer, neuralGroup, outerIco, innerCore, ring1, ring2, starField, gridHelper;
    let nodeMeshes = [];
    let connectionLines;
    let targetCam = { x: 0, y: 0.4, z: 9.5, rx: 0, ry: 0 };
    let targetGroup = { x: 2.2, y: 0.1, scale: 1 };
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

    const CAMERA_PRESETS = [
      // 01 Intro — dramatic right-framed neural core
      { cx: 0.0, cy: 0.3, cz: 9.6, gx: 2.6, gy: 0.1, gs: 1.05, rySpeed: 0.0045 },
      // 02 Journey — shifted left-top sweep
      { cx: -1.4, cy: 1.1, cz: 8.8, gx: -2.9, gy: 0.0, gs: 0.92, rySpeed: 0.003 },
      // 03 RAG Architecture — centered deep perspective
      { cx: 0.0, cy: -0.6, cz: 8.2, gx: 0.0, gy: 0.3, gs: 1.18, rySpeed: 0.0065 },
      // 04 Projects — elevated wide backdrop
      { cx: 1.2, cy: 2.0, cz: 11.2, gx: -0.4, gy: -0.2, gs: 1.0, rySpeed: 0.0025 },
      // 05 Stack — close neural lattice
      { cx: 0.0, cy: 0.5, cz: 7.5, gx: 0.0, gy: 0.0, gs: 1.25, rySpeed: 0.0075 },
      // 06 Connect — serene balanced finale
      { cx: -0.5, cy: 0.0, cz: 9.4, gx: 2.2, gy: -0.1, gs: 0.98, rySpeed: 0.004 }
    ];

    function initThreeJS() {
      const canvas = document.getElementById('webgl-canvas');
      if (!window.THREE || !canvas) return;

      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x09090B, 0.055);

      camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
      camera.position.set(0, 0.3, 9.6);

      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0x09090B, 1);

      // Lights
      const ambient = new THREE.AmbientLight(0xFAFAFA, 0.35);
      scene.add(ambient);

      const limeLight = new THREE.PointLight(0xA3E635, 2.8, 30);
      limeLight.position.set(4, 3, 5);
      scene.add(limeLight);

      const rimLight = new THREE.PointLight(0xFAFAFA, 1.2, 25);
      rimLight.position.set(-5, -2, 3);
      scene.add(rimLight);

      // Subtle perspective cyber floor grid
      gridHelper = new THREE.GridHelper(48, 36, 0xA3E635, 0x27272A);
      gridHelper.position.y = -4.2;
      gridHelper.material.opacity = 0.22;
      gridHelper.material.transparent = true;
      scene.add(gridHelper);

      // Central Neural Group
      neuralGroup = new THREE.Group();
      neuralGroup.position.set(2.6, 0.1, 0);
      scene.add(neuralGroup);

      // Outer wireframe Icosahedron
      const icoGeo = new THREE.IcosahedronGeometry(2.1, 1);
      const icoMat = new THREE.MeshBasicMaterial({
        color: 0x3F3F46,
        wireframe: true,
        transparent: true,
        opacity: 0.72
      });
      outerIco = new THREE.Mesh(icoGeo, icoMat);
      neuralGroup.add(outerIco);

      // Electric Lime inner glowing core
      const coreGeo = new THREE.OctahedronGeometry(0.95, 1);
      const coreMat = new THREE.MeshBasicMaterial({
        color: 0xA3E635,
        wireframe: true,
        transparent: true,
        opacity: 0.9
      });
      innerCore = new THREE.Mesh(coreGeo, coreMat);
      neuralGroup.add(innerCore);

      // Orbiting Torus Ring 1 (Electric Lime)
      const ring1Geo = new THREE.TorusGeometry(2.95, 0.018, 12, 96);
      const ring1Mat = new THREE.MeshBasicMaterial({
        color: 0xA3E635,
        transparent: true,
        opacity: 0.55
      });
      ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
      ring1.rotation.x = Math.PI * 0.36;
      neuralGroup.add(ring1);

      // Orbiting Torus Ring 2 (Muted Zinc)
      const ring2Geo = new THREE.TorusGeometry(3.45, 0.012, 12, 96);
      const ring2Mat = new THREE.MeshBasicMaterial({
        color: 0x71717A,
        transparent: true,
        opacity: 0.38
      });
      ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
      ring2.rotation.y = Math.PI * 0.28;
      ring2.rotation.x = -Math.PI * 0.22;
      neuralGroup.add(ring2);

      // Satellite Neural Nodes on Icosahedron Vertices
      const posAttr = icoGeo.attributes.position;
      const seen = new Set();
      const nodeGeo = new THREE.SphereGeometry(0.065, 12, 12);
      const uniquePts = [];

      for (let i = 0; i < posAttr.count; i++) {
        const vx = Number(posAttr.getX(i).toFixed(2));
        const vy = Number(posAttr.getY(i).toFixed(2));
        const vz = Number(posAttr.getZ(i).toFixed(2));
        const key = `${vx},${vy},${vz}`;
        if (!seen.has(key)) {
          seen.add(key);
          const isLime = uniquePts.length % 3 === 0;
          const nodeMat = new THREE.MeshBasicMaterial({
            color: isLime ? 0xA3E635 : 0xFAFAFA
          });
          const m = new THREE.Mesh(nodeGeo, nodeMat);
          m.position.set(vx, vy, vz);
          m.userData = { isLime, baseScale: isLime ? 1.25 : 0.85 };
          m.scale.setScalar(m.userData.baseScale);
          neuralGroup.add(m);
          nodeMeshes.push(m);
          uniquePts.push(new THREE.Vector3(vx, vy, vz));
        }
      }

      // Inner lattice lines connecting close nodes
      const linePositions = [];
      for (let i = 0; i < uniquePts.length; i++) {
        for (let j = i + 1; j < uniquePts.length; j++) {
          if (uniquePts[i].distanceTo(uniquePts[j]) < 1.9) {
            linePositions.push(
              uniquePts[i].x, uniquePts[i].y, uniquePts[i].z,
              uniquePts[j].x, uniquePts[j].y, uniquePts[j].z
            );
          }
        }
      }
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
      const lineMat = new THREE.LineBasicMaterial({
        color: 0xA3E635,
        transparent: true,
        opacity: 0.22
      });
      connectionLines = new THREE.LineSegments(lineGeo, lineMat);
      neuralGroup.add(connectionLines);

      // Ambient Particle Field
      const starCount = 420;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        starPos[i * 3] = (Math.random() - 0.5) * 34;
        starPos[i * 3 + 1] = (Math.random() - 0.5) * 20;
        starPos[i * 3 + 2] = (Math.random() - 0.5) * 24 - 2;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      const starMat = new THREE.PointsMaterial({
        color: 0xA3E635,
        size: 0.055,
        transparent: true,
        opacity: 0.55
      });
      starField = new THREE.Points(starGeo, starMat);
      scene.add(starField);

      window.addEventListener('resize', onResize);
      window.addEventListener('mousemove', (e) => {
        mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.ty = -(e.clientY / window.innerHeight) * 2 + 1;
      });

      animateThree();
    }

    function triggerPulse(strength = 1.0) {
      pulseIntensity = Math.min(1.6, pulseIntensity + strength);
    }

    function onResize() {
      if (!camera || !renderer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }

    let animFrameId = null;
    const clock = new THREE.Clock();

    function animateThree() {
      animFrameId = requestAnimationFrame(animateThree);
      if (!renderer || !scene || !camera) return;

      const t = clock.getElapsedTime();
      const preset = CAMERA_PRESETS[currentSlide] || CAMERA_PRESETS[0];

      // Responsive horizontal offset (keep neural core centered nicely on narrow screens)
      const isMobile = window.innerWidth < 1024;
      const gxTarget = isMobile ? 0.0 : preset.gx;
      const gsTarget = isMobile ? preset.gs * 0.72 : preset.gs;

      // Smooth mouse lerp
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;

      // Camera glide toward preset
      const parallaxX = motionEnabled ? mouse.x * 0.75 : 0;
      const parallaxY = motionEnabled ? mouse.y * 0.45 : 0;

      camera.position.x += (preset.cx + parallaxX - camera.position.x) * 0.045;
      camera.position.y += (preset.cy + parallaxY - camera.position.y) * 0.045;
      camera.position.z += (preset.cz - camera.position.z) * 0.045;
      camera.lookAt(0, 0, 0);

      // Group positioning & scaling
      neuralGroup.position.x += (gxTarget - neuralGroup.position.x) * 0.045;
      neuralGroup.position.y += (preset.gy + Math.sin(t * 0.8) * (motionEnabled ? 0.14 : 0) - neuralGroup.position.y) * 0.05;

      const pulseScale = gsTarget + pulseIntensity * 0.14;
      const curScale = neuralGroup.scale.x + (pulseScale - neuralGroup.scale.x) * 0.09;
      neuralGroup.scale.setScalar(curScale);

      // Rotations
      if (motionEnabled) {
        neuralGroup.rotation.y += preset.rySpeed + pulseIntensity * 0.015;
        outerIco.rotation.x += 0.0012;
        innerCore.rotation.y -= 0.01;
        innerCore.rotation.x += 0.007;
        ring1.rotation.z += 0.004;
        ring2.rotation.z -= 0.0028;
        starField.rotation.y += 0.0005;
      }

      // Pulse decay & visual response
      if (pulseIntensity > 0.001) {
        pulseIntensity *= 0.94;
      } else {
        pulseIntensity = 0;
      }

      innerCore.material.opacity = Math.min(1, 0.72 + Math.sin(t * 2.5) * 0.15 + pulseIntensity * 0.35);
      ring1.material.opacity = Math.min(1, 0.42 + pulseIntensity * 0.45);
      connectionLines.material.opacity = Math.min(0.85, 0.2 + pulseIntensity * 0.42);

      // Node breathing
      for (let i = 0; i < nodeMeshes.length; i++) {
        const nm = nodeMeshes[i];
        const b = nm.userData.baseScale + Math.sin(t * 2.2 + i) * 0.16 + pulseIntensity * 0.45;
        nm.scale.setScalar(b);
      }

      renderer.render(scene, camera);
    }
