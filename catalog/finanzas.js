/**
 * catalog/finanzas.js
 * ============================================================================
 * Escena ejecutiva / cuantitativa PBR en Three.js: escritorio ejecutivo de
 * caoba/pizarra, columnas estadísticas de cristal y latón creciendo en onda,
 * curva de tendencia metálica (TubeGeometry), balanza clásica de latón con
 * cadenas y platillos oscilantes, calibrador deslizante y libro mayor abierto.
 * ============================================================================
 */
(function (global) {
    'use strict';

    function buildFinanzas(THREE, tex, config, registerUpdate) {
        const root = new THREE.Group();
        const vel = (config.objeto_principal && config.objeto_principal.velocidad) || 0.84;

        const woodMat = new THREE.MeshStandardMaterial({
            map: tex.createWoodTexture('#45291a', '#26140b'),
            roughness: 0.38,
            metalness: 0.10
        });
        const brassMat = new THREE.MeshStandardMaterial({
            map: tex.createBrushedMetalTexture('#dfb659'),
            color: 0xebc260,
            roughness: 0.22,
            metalness: 0.90
        });
        const steelMat = new THREE.MeshStandardMaterial({
            map: tex.createBrushedMetalTexture('#cbd5e1'),
            color: 0xdbe5f0,
            roughness: 0.24,
            metalness: 0.88
        });

        // 1. BASE EJECUTIVA
        const baseDesk = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.12, 1.85), woodMat);
        baseDesk.position.set(0, -0.58, 0);
        root.add(baseDesk);

        // 2. GRÁFICA DE BARRAS 3D PBR + CURVA DE TENDENCIA METÁLICA (CENTRO-IZQUIERDA)
        const chartGroup = new THREE.Group();
        chartGroup.position.set(-0.32, -0.52, 0.04);
        const barColors = [0x0ea5e9, 0x10b981, 0x3b82f6, 0xf59e0b, 0x14b8a6];
        const barHeights = [0.36, 0.56, 0.78, 0.96, 1.18];
        const bars = [];
        barHeights.forEach((h, i) => {
            const mat = new THREE.MeshStandardMaterial({
                color: barColors[i],
                emissive: barColors[i],
                emissiveIntensity: 0.22,
                roughness: 0.22,
                metalness: 0.65
            });
            const geom = new THREE.BoxGeometry(0.22, h, 0.22);
            geom.translate(0, h / 2, 0);
            const bar = new THREE.Mesh(geom, mat);
            bar.position.set(-0.68 + i * 0.34, 0, 0);
            chartGroup.add(bar);
            bars.push({ mesh: bar, baseH: h, phase: i * 0.55 });
        });

        // Curva suave de tendencia en latón (TubeGeometry)
        const trendPts = barHeights.map((h, i) => new THREE.Vector3(-0.68 + i * 0.34, h + 0.14, 0.14));
        const trendCurve = new THREE.CatmullRomCurve3(trendPts);
        const trendTube = new THREE.Mesh(new THREE.TubeGeometry(trendCurve, 28, 0.028, 12, false), brassMat);
        chartGroup.add(trendTube);
        root.add(chartGroup);

        registerUpdate((t) => {
            bars.forEach((b) => {
                b.mesh.scale.y = 0.84 + (0.5 + 0.5 * Math.sin(t * 1.9 * vel + b.phase)) * 0.30;
            });
            trendTube.position.y = Math.sin(t * 1.5) * 0.03;
        });

        // 3. BALANZA CLÁSICA DE LATÓN CON PLATILLOS OSCILANTES (DERECHA)
        const scaleGroup = new THREE.Group();
        scaleGroup.position.set(1.06, -0.52, -0.06);
        const sBase = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.30, 0.08, 24), brassMat);
        sBase.position.y = 0.04;
        const sPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.96, 16), brassMat);
        sPillar.position.y = 0.52;
        scaleGroup.add(sBase, sPillar);

        const beam = new THREE.Group();
        beam.position.set(0, 0.98, 0);
        const beamBar = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.04, 0.04), brassMat);
        beam.add(beamBar);
        [-0.38, 0.38].forEach((px, idx) => {
            const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.38, 8), steelMat);
            chain.position.set(px, -0.19, 0);
            const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.04, 20), idx === 0 ? brassMat : steelMat);
            pan.position.set(px, -0.39, 0);
            beam.add(chain, pan);
        });
        scaleGroup.add(beam);
        root.add(scaleGroup);

        registerUpdate((t) => {
            beam.rotation.z = Math.sin(t * 1.5 * vel + 0.4) * 0.18;
        });

        // 4. PILA DE MONEDAS METÁLICAS Y CALIBRADOR (FRENTE)
        const coinsGroup = new THREE.Group();
        coinsGroup.position.set(0.54, -0.52, 0.56);
        for (let c = 0; c < 6; c++) {
            const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.028, 22), brassMat);
            coin.position.set(Math.sin(c) * 0.012, 0.014 + c * 0.03, Math.cos(c) * 0.012);
            coinsGroup.add(coin);
        }
        root.add(coinsGroup);

        registerUpdate((t) => {
            coinsGroup.scale.y = 1.0 + Math.sin(t * 1.8 + 1.5) * 0.05;
            coinsGroup.rotation.y = t * 0.35;
        });

        return root;
    }

    global.ModularCatalog = global.ModularCatalog || {};
    global.ModularCatalog.finanzas = buildFinanzas;
})(window);
