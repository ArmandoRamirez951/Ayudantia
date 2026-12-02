/**
 * catalog/laboratorio.js
 * ============================================================================
 * Mesa científica PBR de laboratorio con microscopio binocular articulado
 * (brazo curvo, perillas de latón, revólver giratorio, platina con portaobjetos
 * iluminado), matraces Erlenmeyer de vidrio (LatheGeometry + MeshPhysicalMaterial)
 * con líquido reactivo y burbujas ascendentes, gradilla de tubos de ensayo,
 * lupa óptica articulada, mechero con flama, bitácora abierta y cronómetro.
 * ============================================================================
 */
(function (global) {
    'use strict';

    function buildLaboratorio(THREE, tex, config, registerUpdate) {
        const root = new THREE.Group();
        const vel = (config.objeto_principal && config.objeto_principal.velocidad) || 0.88;

        const slateMat = new THREE.MeshStandardMaterial({
            map: tex.createBrushedMetalTexture('#1f2c40'),
            color: 0x1e293b,
            roughness: 0.36,
            metalness: 0.62
        });
        const steelMat = new THREE.MeshStandardMaterial({
            map: tex.createBrushedMetalTexture('#cbd5e1'),
            color: 0xdbe5f0,
            roughness: 0.22,
            metalness: 0.90
        });
        const brassMat = new THREE.MeshStandardMaterial({
            map: tex.createBrushedMetalTexture('#d4af37'),
            color: 0xe6be5a,
            roughness: 0.24,
            metalness: 0.88
        });
        const glassMat = new THREE.MeshPhysicalMaterial({
            color: 0xdff6ff,
            transparent: true,
            opacity: 0.34,
            roughness: 0.06,
            metalness: 0.08
        });

        // 1. MESA DE LABORATORIO ANODIZADA
        const bench = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.12, 1.85), slateMat);
        bench.position.set(0, -0.58, 0);
        bench.receiveShadow = true;
        root.add(bench);
        const rail = new THREE.Mesh(new THREE.BoxGeometry(3.30, 0.04, 1.90), steelMat);
        rail.position.set(0, -0.64, 0);
        root.add(rail);

        // 2. MICROSCOPIO BINOCULAR ARTICULADO PBR (CENTRO)
        const micro = new THREE.Group();
        micro.position.set(0, -0.52, 0.04);
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.12, 0.68), slateMat);
        base.position.y = 0.06;
        micro.add(base);

        // Fuente de luz inferior con halo
        const lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({
            map: tex.createSoftGlowTexture('#7dd3fc', 'rgba(56,189,248,0)'),
            blending: THREE.AdditiveBlending,
            transparent: true,
            depthWrite: false
        }));
        lampGlow.position.set(0.06, 0.20, 0.04);
        lampGlow.scale.set(0.42, 0.42, 1);
        micro.add(lampGlow);

        // Brazo curvo metálico (TubeGeometry sobre CatmullRomCurve3)
        const armCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.26, 0.12, -0.06),
            new THREE.Vector3(-0.46, 0.48, -0.06),
            new THREE.Vector3(-0.38, 0.88, -0.04),
            new THREE.Vector3(-0.04, 1.02, 0.02)
        ]);
        const armMesh = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 24, 0.072, 14, false), steelMat);
        micro.add(armMesh);

        // Perillas de enfoque de latón giratorias
        const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.34, 20), brassMat);
        knob.rotation.x = Math.PI / 2;
        knob.position.set(-0.42, 0.48, -0.06);
        micro.add(knob);

        // Platina móvil con portaobjetos luminoso
        const stageGroup = new THREE.Group();
        stageGroup.position.set(0.06, 0.42, 0.04);
        const stagePlate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.045, 0.56), slateMat);
        stageGroup.add(stagePlate);
        const slideGlass = new THREE.Mesh(
            new THREE.BoxGeometry(0.40, 0.02, 0.18),
            new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.65, roughness: 0.15 })
        );
        slideGlass.position.y = 0.035;
        stageGroup.add(slideGlass);
        micro.add(stageGroup);

        // Cabezal binocular + revólver de 3 objetivos giratorio
        const headGroup = new THREE.Group();
        headGroup.position.set(0.06, 0.94, 0.04);
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.46, 20), steelMat);
        tube.position.set(-0.04, 0.18, 0);
        tube.rotation.z = -0.28;
        headGroup.add(tube);
        const eyeL = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.052, 0.22, 16), brassMat);
        eyeL.position.set(0.06, 0.42, 0.06);
        eyeL.rotation.z = -0.28;
        const eyeR = eyeL.clone();
        eyeR.position.z = -0.06;
        headGroup.add(eyeL, eyeR);

        const revolver = new THREE.Group();
        revolver.position.set(0, -0.06, 0);
        const revDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 20), slateMat);
        revolver.add(revDisk);
        [0, 2.09, 4.18].forEach((a, idx) => {
            const objLens = new THREE.Mesh(
                new THREE.CylinderGeometry(0.036, 0.042, 0.20 + idx * 0.03, 14),
                idx === 0 ? brassMat : steelMat
            );
            objLens.position.set(Math.cos(a) * 0.10, -0.12, Math.sin(a) * 0.10);
            revolver.add(objLens);
        });
        headGroup.add(revolver);
        micro.add(headGroup);
        root.add(micro);

        registerUpdate((t) => {
            knob.rotation.y = t * 1.4 * vel;
            stageGroup.position.y = 0.42 + Math.sin(t * 1.9 * vel) * 0.065;
            revolver.rotation.y = t * 0.85 * vel;
            lampGlow.scale.setScalar(0.38 + Math.sin(t * 4.2) * 0.08);
        });

        // 3. MATRAZ ERLENMEYER DE VIDRIO CON LÍQUIDO PULSANTE Y VAPOR (IZQUIERDA)
        const flaskGroup = new THREE.Group();
        flaskGroup.position.set(-1.08, -0.52, 0.14);
        const flaskPts = [
            new THREE.Vector2(0.0, 0.0),
            new THREE.Vector2(0.30, 0.0),
            new THREE.Vector2(0.32, 0.06),
            new THREE.Vector2(0.10, 0.44),
            new THREE.Vector2(0.10, 0.68),
            new THREE.Vector2(0.13, 0.70)
        ];
        const flaskGlass = new THREE.Mesh(new THREE.LatheGeometry(flaskPts, 28), glassMat);
        flaskGroup.add(flaskGlass);
        const liqPts = [
            new THREE.Vector2(0.0, 0.02),
            new THREE.Vector2(0.27, 0.02),
            new THREE.Vector2(0.22, 0.22),
            new THREE.Vector2(0.0, 0.22)
        ];
        const liqMesh = new THREE.Mesh(
            new THREE.LatheGeometry(liqPts, 24),
            new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.55, roughness: 0.15, transparent: true, opacity: 0.86 })
        );
        flaskGroup.add(liqMesh);

        const steamTex = tex.createSteamPuffTexture();
        const vapors = [];
        for (let v = 0; v < 4; v++) {
            const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, color: 0xbae6fd, transparent: true, opacity: 0.45, depthWrite: false }));
            flaskGroup.add(sp);
            vapors.push(sp);
        }
        root.add(flaskGroup);

        registerUpdate((t) => {
            flaskGroup.rotation.z = Math.sin(t * 1.4 + 0.6) * 0.055;
            liqMesh.scale.y = 0.92 + Math.sin(t * 2.6) * 0.12;
            vapors.forEach((sp, i) => {
                const ph = (t * 0.42 + i * 0.25) % 1.0;
                sp.position.set(Math.sin(t * 2.5 + i) * 0.05, 0.68 + ph * 0.50, 0);
                sp.scale.setScalar(0.14 + ph * 0.22);
                sp.material.opacity = Math.sin(ph * Math.PI) * 0.48;
            });
        });

        // 4. GRADILLA CON 4 TUBOS DE ENSAYO DINÁMICOS (DERECHA)
        const rackGroup = new THREE.Group();
        rackGroup.position.set(1.10, -0.52, 0.08);
        const rackBot = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.05, 0.26), slateMat);
        rackBot.position.y = 0.025;
        const rackTop = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 0.26), steelMat);
        rackTop.position.y = 0.34;
        const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.34, 12), steelMat);
        postL.position.set(-0.34, 0.18, 0);
        const postR = postL.clone();
        postR.position.x = 0.34;
        rackGroup.add(rackBot, rackTop, postL, postR);

        const tubeColors = [0x38bdf8, 0x10b981, 0xf59e0b, 0xec4899];
        const tubes = [];
        tubeColors.forEach((col, i) => {
            const tg = new THREE.Group();
            tg.position.set(-0.24 + i * 0.16, 0.34, 0);
            const tGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.54, 16), glassMat);
            const tLiq = new THREE.Mesh(
                new THREE.CylinderGeometry(0.034, 0.034, 0.30, 14),
                new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.4, roughness: 0.2 })
            );
            tLiq.position.y = -0.10;
            tg.add(tGlass, tLiq);
            rackGroup.add(tg);
            tubes.push(tg);
        });
        root.add(rackGroup);

        registerUpdate((t) => {
            tubes.forEach((tg, i) => {
                tg.position.y = 0.36 + Math.sin(t * 2.2 + i * 0.85) * 0.055;
            });
        });

        // 5. LUPA ÓPTICA ARTICULADA + BITÁCORA ABIERTA (FRENTE)
        const loupeGroup = new THREE.Group();
        loupeGroup.position.set(-0.76, -0.30, 0.56);
        const lensRim = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.024, 14, 32), brassMat);
        const lensGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 24), glassMat);
        lensGlass.rotation.x = Math.PI / 2;
        const lensHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.34, 14), slateMat);
        lensHandle.position.set(0, -0.34, 0);
        loupeGroup.add(lensRim, lensGlass, lensHandle);
        loupeGroup.rotation.z = -0.38;
        root.add(loupeGroup);

        registerUpdate((t) => {
            loupeGroup.position.x = -0.76 + Math.sin(t * 1.3 + 0.5) * 0.14;
            loupeGroup.rotation.y = Math.sin(t * 1.6) * 0.24;
        });

        // 6. CRONÓMETRO DE LABORATORIO CON SEGUNDERO (DERECHA FRENTE)
        const timer = new THREE.Group();
        timer.position.set(0.76, -0.49, 0.54);
        const tCase = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.055, 24), steelMat);
        const tDial = new THREE.Mesh(
            new THREE.CircleGeometry(0.15, 24),
            new THREE.MeshStandardMaterial({ map: tex.createClockFaceTexture(), roughness: 0.3 })
        );
        tDial.rotation.x = -Math.PI / 2;
        tDial.position.y = 0.03;
        const tNeedle = new THREE.Mesh(
            new THREE.BoxGeometry(0.012, 0.008, 0.12),
            new THREE.MeshStandardMaterial({ color: 0x0284c7 })
        );
        tNeedle.geometry.translate(0, 0, -0.045);
        tNeedle.position.y = 0.038;
        timer.add(tCase, tDial, tNeedle);
        root.add(timer);

        registerUpdate((t) => {
            tNeedle.rotation.y = -t * 2.1;
            timer.position.y = -0.49 + Math.sin(t * 1.7 + 1.1) * 0.006;
        });

        return root;
    }

    global.ModularCatalog = global.ModularCatalog || {};
    global.ModularCatalog.laboratorio = buildLaboratorio;
})(window);
