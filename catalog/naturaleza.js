/**
 * catalog/naturaleza.js
 * ============================================================================
 * Escena orgánica / cualitativa PBR en Three.js: mesa de madera vetada, árbol
 * conceptual esculpido con ramas curvas (TubeGeometry) y copa luminosa en brisa,
 * micrófono condensador de entrevista de estudio con barras de voz orgánicas,
 * cuaderno de campo con página móvil y brújula de latón con aguja oscilante.
 * ============================================================================
 */
(function (global) {
    'use strict';

    function buildNaturaleza(THREE, tex, config, registerUpdate) {
        const root = new THREE.Group();
        const vel = (config.objeto_principal && config.objeto_principal.velocidad) || 0.80;

        const woodMat = new THREE.MeshStandardMaterial({
            map: tex.createWoodTexture('#634129', '#3d2414'),
            roughness: 0.48,
            metalness: 0.06
        });
        const brassMat = new THREE.MeshStandardMaterial({
            map: tex.createBrushedMetalTexture('#dfb659'),
            color: 0xe6be5c,
            roughness: 0.25,
            metalness: 0.88
        });
        const leafMat1 = new THREE.MeshStandardMaterial({
            color: 0x10b981,
            emissive: 0x065f46,
            emissiveIntensity: 0.35,
            roughness: 0.45
        });
        const leafMat2 = new THREE.MeshStandardMaterial({
            color: 0x34d399,
            emissive: 0x047857,
            emissiveIntensity: 0.30,
            roughness: 0.42
        });

        // 1. MESA ORGÁNICA DE MADERA
        const base = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.72, 0.12, 32), woodMat);
        base.position.set(0, -0.58, 0);
        root.add(base);

        // 2. ÁRBOL CONCEPTUAL ESCULPIDO CON RAMAS CURVAS Y COPA ORGÁNICA (CENTRO)
        const treeGroup = new THREE.Group();
        treeGroup.position.set(0, -0.52, -0.10);
        const trunkCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(0.05, 0.36, 0.02),
            new THREE.Vector3(-0.04, 0.72, -0.02),
            new THREE.Vector3(0, 1.02, 0)
        ]);
        const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 20, 0.085, 12, false), woodMat);
        treeGroup.add(trunk);

        const canopy = new THREE.Group();
        canopy.position.set(0, 1.02, 0);
        const foliageOffsets = [
            [0, 0.16, 0, 0.36, leafMat1],
            [-0.32, 0.02, 0.12, 0.26, leafMat2],
            [0.32, 0.04, -0.10, 0.26, leafMat2],
            [0.06, 0.02, -0.30, 0.24, leafMat1],
            [-0.12, -0.04, 0.28, 0.24, leafMat1]
        ];
        const orbs = [];
        foliageOffsets.forEach(([x, y, z, r, mat], idx) => {
            const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 1), mat);
            m.position.set(x, y, z);
            canopy.add(m);
            orbs.push({ mesh: m, phase: idx * 0.8 });
        });
        treeGroup.add(canopy);
        root.add(treeGroup);

        registerUpdate((t) => {
            canopy.rotation.z = Math.sin(t * 1.1 * vel) * 0.06;
            canopy.rotation.y = Math.cos(t * 0.6) * 0.12;
            orbs.forEach((o) => {
                const s = 0.96 + Math.sin(t * 1.8 + o.phase) * 0.06;
                o.mesh.scale.setScalar(s);
            });
        });

        // 3. MICRÓFONO CONDENSADOR DE ENTREVISTA + BARRAS DE VOZ (IZQUIERDA)
        const micGroup = new THREE.Group();
        micGroup.position.set(-1.02, -0.52, 0.26);
        const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 20), brassMat);
        micBase.position.y = 0.025;
        const micStand = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.56, 12), brassMat);
        micStand.position.y = 0.30;
        const micCap = new THREE.Mesh(
            new THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(0.08, 0.16, 8, 16) : new THREE.CylinderGeometry(0.08, 0.08, 0.24, 18),
            new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.25 })
        );
        micCap.position.y = 0.64;
        micGroup.add(micBase, micStand, micCap);
        root.add(micGroup);

        registerUpdate((t) => {
            micGroup.rotation.y = Math.sin(t * 1.4 + 0.5) * 0.18;
            micCap.scale.y = 0.96 + Math.sin(t * 5.2) * 0.06;
        });

        // 4. BRÚJULA DE LATÓN CON AGUJA OSCILANTE (DERECHA FRENTE)
        const compass = new THREE.Group();
        compass.position.set(0.96, -0.49, 0.34);
        const cBody = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.06, 28), brassMat);
        const cFace = new THREE.Mesh(
            new THREE.CircleGeometry(0.19, 24),
            new THREE.MeshStandardMaterial({ map: tex.createClockFaceTexture(), roughness: 0.35 })
        );
        cFace.rotation.x = -Math.PI / 2;
        cFace.position.y = 0.032;
        const needle = new THREE.Mesh(
            new THREE.ConeGeometry(0.03, 0.16, 4),
            new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.6, roughness: 0.3 })
        );
        needle.rotation.x = Math.PI / 2;
        needle.position.set(0, 0.045, 0);
        compass.add(cBody, cFace, needle);
        root.add(compass);

        registerUpdate((t) => {
            needle.rotation.z = Math.sin(t * 1.8) * 0.45 + Math.cos(t * 0.7) * 0.25;
        });

        // 5. CUADERNO DE CAMPO ABIERTO CON HOJA MÓVIL (FRENTE CENTRO)
        const journal = new THREE.Group();
        journal.position.set(0.0, -0.49, 0.64);
        journal.rotation.x = 0.18;
        const pTex = tex.createParchmentTexture('script');
        const jMat = new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.85, side: THREE.DoubleSide });
        const jL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.52), jMat);
        jL.position.x = -0.21;
        jL.rotation.z = -0.10;
        const jR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.52), jMat);
        jR.position.x = 0.21;
        jR.rotation.z = 0.10;
        const jLeaf = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.48), jMat);
        jLeaf.geometry.rotateX(-Math.PI / 2);
        jLeaf.geometry.translate(0.19, 0, 0);
        jLeaf.position.y = 0.035;
        journal.add(jL, jR, jLeaf);
        root.add(journal);

        registerUpdate((t) => {
            const ph = (t * 0.42 * vel) % 1.0;
            jLeaf.rotation.z = 0.12 + (0.5 - 0.5 * Math.cos(ph * Math.PI * 2)) * (Math.PI - 0.30);
        });

        return root;
    }

    global.ModularCatalog = global.ModularCatalog || {};
    global.ModularCatalog.naturaleza = buildNaturaleza;
})(window);
