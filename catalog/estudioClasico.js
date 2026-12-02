/**
 * catalog/estudioClasico.js
 * ============================================================================
 * Estándar de referencia de alto detalle PBR en Three.js:
 * Escritorio clásico de lectura con madera vetada, libro de tapa dura con
 * esquineras metálicas de latón y páginas curvadas que se hojean, marcapáginas,
 * vela con cera derretida + flama parpadeante + halo aditivo + PointLight,
 * taza de porcelana con vapor ascendente, reloj de bolsillo con segundero
 * continuo, lámpara articulada de latón, pluma en tintero de vidrio, lentes
 * y pila de libros — TODOS con micro-animaciones orgánicas desfasadas.
 * ============================================================================
 */
(function (global) {
    'use strict';

    function createCurvedPageMesh(THREE, width, depth, tex) {
        const geom = new THREE.PlaneGeometry(width, depth, 14, 4);
        const pos = geom.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i);
            const t = (x + width / 2) / width; // 0 en lomo -> 1 en borde exterior
            const arch = Math.sin(t * Math.PI) * 0.085;
            pos.setZ(i, arch);
        }
        geom.rotateX(-Math.PI / 2);
        geom.translate(width / 2, 0, 0); // Pivote físico exacto en el lomo (x = 0)
        geom.computeVertexNormals();
        const mat = new THREE.MeshStandardMaterial({
            map: tex,
            roughness: 0.82,
            metalness: 0.04,
            side: THREE.DoubleSide
        });
        const mesh = new THREE.Mesh(geom, mat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        return mesh;
    }

    function buildEstudioClasico(THREE, tex, config, registerUpdate) {
        const root = new THREE.Group();
        const vel = (config.objeto_principal && config.objeto_principal.velocidad) || 0.85;

        const woodMat = new THREE.MeshStandardMaterial({
            map: tex.createWoodTexture('#5c3923', '#361e10'),
            roughness: 0.44,
            metalness: 0.08
        });
        const brassMat = new THREE.MeshStandardMaterial({
            map: tex.createBrushedMetalTexture('#d9b15f'),
            color: 0xe6bf67,
            roughness: 0.24,
            metalness: 0.90
        });
        const leatherRed = new THREE.MeshStandardMaterial({
            map: tex.createLeatherTexture('#691e26', '#e0b85c'),
            roughness: 0.56,
            metalness: 0.12
        });
        const leatherNavy = new THREE.MeshStandardMaterial({
            map: tex.createLeatherTexture('#1a2c4e', '#d6b058'),
            roughness: 0.58,
            metalness: 0.12
        });
        const leatherGreen = new THREE.MeshStandardMaterial({
            map: tex.createLeatherTexture('#1c4632', '#d6b058'),
            roughness: 0.58,
            metalness: 0.12
        });
        const paperTex = tex.createParchmentTexture('script');
        const diagTex = tex.createParchmentTexture('diagram');

        // 1. ESCRITORIO CLÁSICO DE MADERA BISELADA
        const deskTop = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.12, 1.85), woodMat);
        deskTop.position.set(0, -0.58, 0);
        deskTop.receiveShadow = true;
        root.add(deskTop);

        const deskTrim = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.045, 1.92), brassMat);
        deskTrim.position.set(0, -0.64, 0);
        root.add(deskTrim);

        // 2. OBJETO PRINCIPAL: LIBRO ABIERTO DE TAPA DURA + ESQUINERAS DE LATÓN + PÁGINAS CURVAS QUE SE HOJEAN
        const bookGroup = new THREE.Group();
        bookGroup.position.set(0, -0.49, 0.08);
        bookGroup.rotation.x = 0.14;

        const coverLeft = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.045, 1.06), leatherRed);
        coverLeft.position.set(-0.44, 0.02, 0);
        coverLeft.rotation.z = -0.09;
        coverLeft.castShadow = true;
        bookGroup.add(coverLeft);

        const coverRight = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.045, 1.06), leatherRed);
        coverRight.position.set(0.44, 0.02, 0);
        coverRight.rotation.z = 0.09;
        coverRight.castShadow = true;
        bookGroup.add(coverRight);

        // 4 Esquineras metálicas de latón
        [[-0.84, 0.49], [-0.84, -0.49], [0.84, 0.49], [0.84, -0.49]].forEach(([cx, cz]) => {
            const corner = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.11), brassMat);
            corner.position.set(cx, 0.055, cz);
            bookGroup.add(corner);
        });

        // Bloques de páginas izquierda y derecha
        const pageBlockMat = new THREE.MeshStandardMaterial({ map: paperTex, roughness: 0.85 });
        const stackL = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.09, 0.98), pageBlockMat);
        stackL.position.set(-0.41, 0.08, 0);
        stackL.rotation.z = -0.09;
        bookGroup.add(stackL);

        const stackR = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.09, 0.98), pageBlockMat);
        stackR.position.set(0.41, 0.08, 0);
        stackR.rotation.z = 0.09;
        bookGroup.add(stackR);

        // Marcapáginas de seda carmesí colgando del lomo
        const ribbon = new THREE.Mesh(
            new THREE.BoxGeometry(0.055, 0.012, 1.24),
            new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 })
        );
        ribbon.position.set(0, 0.125, 0.10);
        bookGroup.add(ribbon);

        // 3 Páginas curvadas con pivote en el lomo que se hojean orgánicamente
        const flippingPages = [];
        for (let p = 0; p < 3; p++) {
            const page = createCurvedPageMesh(THREE, 0.72, 0.94, p === 1 ? diagTex : paperTex);
            page.position.set(0, 0.132 + p * 0.008, 0);
            bookGroup.add(page);
            flippingPages.push(page);
        }
        root.add(bookGroup);

        registerUpdate((t) => {
            bookGroup.position.y = -0.49 + Math.sin(t * 1.1) * 0.012;
            ribbon.rotation.y = Math.sin(t * 1.8 + 0.5) * 0.06;
            flippingPages.forEach((pg, idx) => {
                const cycle = ((t * 0.36 * vel + idx * 0.33) % 1.0);
                // Curva suave de hojeo de derecha (0.08 rad) a izquierda (PI - 0.12 rad)
                const smooth = 0.5 - 0.5 * Math.cos(Math.min(1, cycle * 1.45) * Math.PI);
                pg.rotation.z = 0.10 + smooth * (Math.PI - 0.24);
            });
        });

        // 3. VELA CON CERA DERRETIDA + FLAMA PARPADEANTE + HALO ADITIVO + POINTLIGHT
        const candleGroup = new THREE.Group();
        candleGroup.position.set(-1.12, -0.52, -0.34);
        const holder = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.07, 24), brassMat);
        candleGroup.add(holder);
        const waxMat = new THREE.MeshStandardMaterial({ color: 0xfaf0dc, roughness: 0.65 });
        const waxBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.42, 24), waxMat);
        waxBody.position.y = 0.24;
        waxBody.castShadow = true;
        candleGroup.add(waxBody);
        // Gotas de cera derretida
        for (let d = 0; d < 4; d++) {
            const ang = d * 1.55 + 0.4;
            const drip = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.11 + (d % 2) * 0.06, 10), waxMat);
            drip.position.set(Math.cos(ang) * 0.11, 0.38 - (d % 2) * 0.04, Math.sin(ang) * 0.11);
            candleGroup.add(drip);
        }
        const flameMat = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.94 });
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 16), flameMat);
        flame.position.y = 0.54;
        candleGroup.add(flame);

        const glowSprite = new THREE.Sprite(new THREE.SpriteMaterial({
            map: tex.createSoftGlowTexture('#ffe49e', 'rgba(255,140,20,0)'),
            blending: THREE.AdditiveBlending,
            transparent: true,
            depthWrite: false
        }));
        glowSprite.position.y = 0.55;
        glowSprite.scale.set(0.52, 0.52, 1);
        candleGroup.add(glowSprite);

        const candleLight = new THREE.PointLight(0xffb347, 1.45, 4.5, 1.6);
        candleLight.position.set(0, 0.60, 0);
        candleGroup.add(candleLight);
        root.add(candleGroup);

        registerUpdate((t) => {
            const flick = 0.88 + Math.sin(t * 11.4) * 0.08 + Math.cos(t * 19.2) * 0.05;
            flame.scale.set(0.92 + Math.sin(t * 14) * 0.1, flick * 1.12, 0.92 + Math.cos(t * 13) * 0.1);
            flame.rotation.z = Math.sin(t * 8.5) * 0.11;
            glowSprite.scale.setScalar(0.48 + flick * 0.14);
            candleLight.intensity = 1.25 + flick * 0.45;
        });

        // 4. TAZA DE PORCELANA CON CAFÉ + VAPOR ASCENDENTE
        const mugGroup = new THREE.Group();
        mugGroup.position.set(1.16, -0.52, 0.34);
        const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f4, roughness: 0.22, metalness: 0.05 });
        const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.035, 24), ceramicMat);
        mugGroup.add(saucer);
        const mugPts = [
            new THREE.Vector2(0.0, 0.02),
            new THREE.Vector2(0.13, 0.02),
            new THREE.Vector2(0.16, 0.16),
            new THREE.Vector2(0.17, 0.30),
            new THREE.Vector2(0.145, 0.30),
            new THREE.Vector2(0.135, 0.06)
        ];
        const mugBody = new THREE.Mesh(new THREE.LatheGeometry(mugPts, 24), ceramicMat);
        mugBody.castShadow = true;
        mugGroup.add(mugBody);
        const handle = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.02, 10, 20, Math.PI), ceramicMat);
        handle.position.set(0.16, 0.17, 0);
        handle.rotation.z = -Math.PI / 2;
        mugGroup.add(handle);
        const coffee = new THREE.Mesh(
            new THREE.CircleGeometry(0.142, 20),
            new THREE.MeshStandardMaterial({ color: 0x2b160c, roughness: 0.12, metalness: 0.1 })
        );
        coffee.rotation.x = -Math.PI / 2;
        coffee.position.y = 0.27;
        mugGroup.add(coffee);

        const steamTex = tex.createSteamPuffTexture();
        const steams = [];
        for (let s = 0; s < 5; s++) {
            const sp = new THREE.Sprite(new THREE.SpriteMaterial({
                map: steamTex,
                transparent: true,
                opacity: 0.42,
                depthWrite: false
            }));
            sp.position.set(0, 0.34 + s * 0.11, 0);
            mugGroup.add(sp);
            steams.push(sp);
        }
        root.add(mugGroup);

        registerUpdate((t) => {
            mugGroup.rotation.y = Math.sin(t * 0.7 + 1.2) * 0.04;
            steams.forEach((sp, i) => {
                const ph = (t * 0.38 + i * 0.2) % 1.0;
                sp.position.y = 0.31 + ph * 0.56;
                sp.position.x = Math.sin(t * 2.2 + i * 1.4) * 0.055 * ph;
                sp.scale.setScalar(0.16 + ph * 0.26);
                sp.material.opacity = Math.sin(ph * Math.PI) * 0.46;
            });
        });

        // 5. RELOJ DE BOLSILLO DE LATÓN CON SEGUNDERO CONTINUO Y CRISTAL
        const watchGroup = new THREE.Group();
        watchGroup.position.set(-0.96, -0.49, 0.44);
        watchGroup.rotation.x = 0.12;
        const watchCase = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.06, 28), brassMat);
        watchGroup.add(watchCase);
        const watchDial = new THREE.Mesh(
            new THREE.CircleGeometry(0.175, 28),
            new THREE.MeshStandardMaterial({ map: tex.createClockFaceTexture(), roughness: 0.35 })
        );
        watchDial.rotation.x = -Math.PI / 2;
        watchDial.position.y = 0.032;
        watchGroup.add(watchDial);
        const secHand = new THREE.Mesh(
            new THREE.BoxGeometry(0.012, 0.008, 0.145),
            new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.5, roughness: 0.3 })
        );
        secHand.geometry.translate(0, 0, -0.055);
        secHand.position.y = 0.04;
        watchGroup.add(secHand);
        const glassDome = new THREE.Mesh(
            new THREE.CylinderGeometry(0.18, 0.18, 0.015, 24),
            new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.26, roughness: 0.06, metalness: 0.1 })
        );
        glassDome.position.y = 0.048;
        watchGroup.add(glassDome);
        root.add(watchGroup);

        registerUpdate((t) => {
            secHand.rotation.y = -t * 1.25;
            watchGroup.position.y = -0.49 + Math.sin(t * 1.5 + 2.1) * 0.006;
        });

        // 6. LÁMPARA CLÁSICA DE ESCRITORIO ARTICULADA CON MICRO-BALANCEO
        const lampGroup = new THREE.Group();
        lampGroup.position.set(1.18, -0.52, -0.46);
        const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.08, 24), brassMat);
        lampGroup.add(lampBase);
        const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.92, 16), brassMat);
        lampStem.position.set(0, 0.46, 0);
        lampStem.rotation.z = 0.14;
        lampGroup.add(lampStem);
        const lampHead = new THREE.Group();
        lampHead.position.set(-0.14, 0.92, 0.08);
        const shade = new THREE.Mesh(
            new THREE.ConeGeometry(0.28, 0.22, 24, 1, true),
            new THREE.MeshStandardMaterial({ color: 0x0f5132, roughness: 0.28, metalness: 0.25, side: THREE.DoubleSide })
        );
        shade.rotation.z = 0.32;
        lampHead.add(shade);
        const bulb = new THREE.Mesh(
            new THREE.SphereGeometry(0.068, 16, 16),
            new THREE.MeshBasicMaterial({ color: 0xfff3c4 })
        );
        bulb.position.y = -0.05;
        lampHead.add(bulb);
        const lampGlow = new THREE.Sprite(new THREE.SpriteMaterial({
            map: tex.createSoftGlowTexture('#fff0b3', 'rgba(255,220,120,0)'),
            blending: THREE.AdditiveBlending,
            transparent: true,
            depthWrite: false
        }));
        lampGlow.position.y = -0.06;
        lampGlow.scale.set(0.62, 0.62, 1);
        lampHead.add(lampGlow);
        lampGroup.add(lampHead);
        root.add(lampGroup);

        registerUpdate((t) => {
            lampHead.rotation.z = Math.sin(t * 1.15 + 0.8) * 0.065;
            lampGlow.scale.setScalar(0.58 + Math.sin(t * 2.4) * 0.05);
        });

        // 7. PLUMA Y TINTERO DE VIDRIO
        const quillGroup = new THREE.Group();
        quillGroup.position.set(0.74, -0.52, -0.36);
        const inkwell = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.10, 0.14, 12),
            new THREE.MeshPhysicalMaterial({ color: 0x1e293b, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.82 })
        );
        inkwell.position.y = 0.07;
        quillGroup.add(inkwell);
        const quillPivot = new THREE.Group();
        quillPivot.position.set(0, 0.13, 0);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, 0.56, 10), brassMat);
        shaft.position.set(0.08, 0.24, 0);
        shaft.rotation.z = -0.34;
        quillPivot.add(shaft);
        const feather = new THREE.Mesh(
            new THREE.BoxGeometry(0.11, 0.34, 0.012),
            new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 })
        );
        feather.position.set(0.15, 0.38, 0);
        feather.rotation.z = -0.34;
        quillPivot.add(feather);
        quillGroup.add(quillPivot);
        root.add(quillGroup);

        registerUpdate((t) => {
            quillPivot.rotation.z = Math.sin(t * 1.9 + 1.7) * 0.09;
            quillPivot.rotation.x = Math.cos(t * 1.4) * 0.05;
        });

        // 8. LENTES DE LECTURA CON ARMAZÓN DE LATÓN
        const glassesGroup = new THREE.Group();
        glassesGroup.position.set(0.46, -0.50, 0.64);
        glassesGroup.rotation.y = -0.32;
        const rimL = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 10, 24), brassMat);
        rimL.position.x = -0.11;
        rimL.rotation.x = Math.PI / 2;
        const rimR = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 10, 24), brassMat);
        rimR.position.x = 0.11;
        rimR.rotation.x = Math.PI / 2;
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, 0.012), brassMat);
        glassesGroup.add(rimL, rimR, bridge);
        root.add(glassesGroup);

        registerUpdate((t) => {
            glassesGroup.position.y = -0.50 + Math.sin(t * 2.7 + 0.3) * 0.005;
            glassesGroup.rotation.y = -0.32 + Math.cos(t * 1.3) * 0.03;
        });

        // 9. PILA DE LIBROS DE CUERO CON RESPIRACIÓN SUTIL
        const stackGroup = new THREE.Group();
        stackGroup.position.set(-1.18, -0.52, 0.14);
        const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.11, 0.72), leatherNavy);
        b1.position.y = 0.055;
        const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.10, 0.66), leatherGreen);
        b2.position.set(0.02, 0.16, 0);
        b2.rotation.y = 0.16;
        const b3 = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.09, 0.60), leatherRed);
        b3.position.set(-0.02, 0.255, 0);
        b3.rotation.y = -0.12;
        stackGroup.add(b1, b2, b3);
        root.add(stackGroup);

        registerUpdate((t) => {
            const breathe = 1.0 + Math.sin(t * 1.3 + 2.4) * 0.022;
            stackGroup.scale.set(1, breathe, 1);
            b3.rotation.y = -0.12 + Math.sin(t * 0.9) * 0.05;
        });

        return root;
    }

    global.ModularCatalog = global.ModularCatalog || {};
    global.ModularCatalog.estudio_clasico = buildEstudioClasico;
})(window);
