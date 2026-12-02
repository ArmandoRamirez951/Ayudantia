/**
 * catalog/tecnologia.js
 * ============================================================================
 * Estación tecnológica / cognitiva PBR en Three.js: núcleo procesador con
 * descomposición analítica radial, tren de engranajes metálicos sincronizados,
 * osciloscopio con pantalla procedural, torre servidor con indicadores LED
 * pulsantes y brazo escáner láser — TODOS con micro-animaciones desfasadas.
 * ============================================================================
 */
(function (global) {
    'use strict';

    function createGearMesh(THREE, radius, teeth, thickness, mat) {
        const g = new THREE.Group();
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, thickness, 28), mat);
        hub.rotation.x = Math.PI / 2;
        g.add(hub);
        for (let i = 0; i < teeth; i++) {
            const a = (i / teeth) * Math.PI * 2;
            const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, thickness * 0.92), mat);
            tooth.position.set(Math.cos(a) * (radius + 0.04), Math.sin(a) * (radius + 0.04), 0);
            tooth.rotation.z = a + Math.PI / 2;
            g.add(tooth);
        }
        return g;
    }

    function buildTecnologia(THREE, tex, config, registerUpdate) {
        const root = new THREE.Group();
        const vel = (config.objeto_principal && config.objeto_principal.velocidad) || 0.92;

        const darkMetal = new THREE.MeshStandardMaterial({
            map: tex.createBrushedMetalTexture('#1a2538'),
            color: 0x162238,
            roughness: 0.30,
            metalness: 0.80
        });
        const chromeMat = new THREE.MeshStandardMaterial({
            map: tex.createBrushedMetalTexture('#d4e0ec'),
            color: 0xdbe6f2,
            roughness: 0.20,
            metalness: 0.92
        });
        const cyanMat = new THREE.MeshStandardMaterial({
            color: 0x38bdf8,
            emissive: 0x0284c7,
            emissiveIntensity: 0.55,
            roughness: 0.22,
            metalness: 0.72
        });
        const amberMat = new THREE.MeshStandardMaterial({
            color: 0xf59e0b,
            emissive: 0xb45309,
            emissiveIntensity: 0.45,
            roughness: 0.24,
            metalness: 0.82
        });

        // 1. PLATAFORMA TÉCNICA ANODIZADA
        const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.72, 0.12, 32), darkMetal);
        deck.position.set(0, -0.58, 0);
        root.add(deck);

        // 2. NÚCLEO ANALÍTICO / PROCESADOR CON 8 SUB-BLOQUES EN DESCOMPOSICIÓN RADIAL
        const coreGroup = new THREE.Group();
        coreGroup.position.set(0, 0.16, 0);
        const innerCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), cyanMat);
        coreGroup.add(innerCore);

        const coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({
            map: tex.createSoftGlowTexture('#7dd3fc', 'rgba(56,189,248,0)'),
            blending: THREE.AdditiveBlending,
            transparent: true,
            depthWrite: false
        }));
        coreGlow.scale.set(0.95, 0.95, 1);
        coreGroup.add(coreGlow);

        const subCubes = [];
        const dirs = [[-1, -1, -1], [1, -1, -1], [-1, 1, -1], [1, 1, -1], [-1, -1, 1], [1, -1, 1], [-1, 1, 1], [1, 1, 1]];
        dirs.forEach(([dx, dy, dz], i) => {
            const mat = i % 2 === 0 ? chromeMat : (i % 3 === 0 ? amberMat : cyanMat);
            const cube = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.20, 0.20), mat);
            coreGroup.add(cube);
            subCubes.push({ mesh: cube, dx, dy, dz, phase: i * 0.45 });
        });
        root.add(coreGroup);

        registerUpdate((t) => {
            coreGroup.rotation.y = t * 0.45 * vel;
            innerCore.rotation.x = t * 1.1;
            innerCore.rotation.z = t * 0.8;
            coreGlow.scale.setScalar(0.88 + Math.sin(t * 3.1) * 0.14);
            subCubes.forEach((item) => {
                const dist = 0.17 + (0.5 + 0.5 * Math.sin(t * 1.45 * vel + item.phase)) * 0.20;
                item.mesh.position.set(item.dx * dist, item.dy * dist, item.dz * dist);
                item.mesh.rotation.x = Math.sin(t * 1.2 + item.phase) * 0.35;
            });
        });

        // 3. TREN DE ENGRANAJES METÁLICOS SINCRONIZADOS (IZQUIERDA)
        const gear1 = createGearMesh(THREE, 0.26, 10, 0.08, chromeMat);
        gear1.position.set(-1.08, -0.14, 0.18);
        const gear2 = createGearMesh(THREE, 0.18, 8, 0.08, amberMat);
        gear2.position.set(-0.74, 0.18, 0.18);
        root.add(gear1, gear2);

        registerUpdate((t) => {
            gear1.rotation.z = t * 0.9 * vel;
            gear2.rotation.z = -t * 0.9 * vel * (10 / 8);
        });

        // 4. OSCILOSCOPIO CIENTÍFICO CON PANTALLA PROCEDURAL (DERECHA)
        const oscGroup = new THREE.Group();
        oscGroup.position.set(1.06, -0.22, 0.16);
        oscGroup.rotation.y = -0.36;
        const oscBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.54, 0.34), darkMetal);
        const oscScreen = new THREE.Mesh(
            new THREE.PlaneGeometry(0.64, 0.40),
            new THREE.MeshBasicMaterial({ map: tex.createOscilloscopeTexture('#38bdf8') })
        );
        oscScreen.position.z = 0.175;
        const scanLine = new THREE.Mesh(
            new THREE.BoxGeometry(0.02, 0.38, 0.01),
            new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
        );
        scanLine.position.set(0, 0, 0.182);
        oscGroup.add(oscBody, oscScreen, scanLine);
        root.add(oscGroup);

        registerUpdate((t) => {
            oscGroup.position.y = -0.22 + Math.sin(t * 1.3 + 0.9) * 0.025;
            scanLine.position.x = Math.sin(t * 2.4) * 0.28;
        });

        // 5. TORRE SERVIDOR CON BARRAS DE TELEMETRÍA PULSANTES (ATRÁS IZQUIERDA)
        const rack = new THREE.Group();
        rack.position.set(-0.96, -0.10, -0.58);
        rack.rotation.y = 0.34;
        const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.86, 0.46), darkMetal);
        rack.add(chassis);
        const leds = [];
        for (let l = 0; l < 4; l++) {
            const led = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.045, 0.03), l % 2 === 0 ? cyanMat : amberMat);
            led.position.set(0, 0.24 - l * 0.16, 0.24);
            rack.add(led);
            leds.push(led);
        }
        root.add(rack);

        registerUpdate((t) => {
            leds.forEach((led, idx) => {
                led.scale.x = 0.55 + (0.5 + 0.5 * Math.sin(t * 3.2 + idx * 1.1)) * 0.55;
            });
        });

        return root;
    }

    global.ModularCatalog = global.ModularCatalog || {};
    global.ModularCatalog.tecnologia = buildTecnologia;
})(window);
