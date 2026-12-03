/**
 * catalog/actorLibrary.js
 * ============================================================================
 * Biblioteca PBR de 17 Actores 3D Esculpidos de Alta Artesanía (Three.js):
 * Cada actor representa con máxima fidelidad y micro-detalle físico la Idea
 * Principal exacta de su diapositiva (engranajes extruidos reales, páginas
 * arqueadas que se hojean, balanza de precisión con platillos físicamente
 * verticales, dominó con gravedad + chispa + pulso eléctrico + foco Edison
 * helicoidal, microscopio binocular + mechero de laboratorio, etc.).
 * Delega automáticamente en window.ModularActorExtensions para los 10 actores
 * temáticos adicionales (27 actores físicos únicos en total).
 * ============================================================================
 */
(function (global) {
    'use strict';

    function fallbackCraft() {
        return {
            clamp01: (v) => (v < 0 ? 0 : (v > 1 ? 1 : v)),
            easeInQuad: (t) => t * t,
            easeOutCubic: (t) => 1 - Math.pow(1 - t, 3),
            easeInOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
            dwellStep: (p, n) => ((p % 1) * n),
            createCraftMaterials: null,
            createExtrudedGear: (THREE, r, teeth, th, mat) => {
                const gg = new THREE.Group();
                const d = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r * 0.85, th, 20), mat);
                d.rotation.x = Math.PI / 2; gg.add(d);
                return gg;
            },
            createBeveledPlaque: (THREE, w, h, d, rad, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat),
            createCurvedPage: (THREE, w, d, mat) => {
                const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); g.translate(w / 2, 0, 0);
                return new THREE.Mesh(g, mat);
            },
            createTeardrop: (THREE, r, h, mat) => new THREE.Mesh(new THREE.SphereGeometry(r, 14, 14), mat),
            createCoiledSpring: (THREE, r, h, turns, tr, mat) => new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 14, 1, true), mat),
            createMiniatureBook: (THREE, w, h, d, coverMat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), coverMat)
        };
    }

    function makePalette(THREE, tex, palColors, craft) {
        if (craft && typeof craft.createCraftMaterials === 'function') {
            return craft.createCraftMaterials(THREE, tex, palColors);
        }
        const c1 = new THREE.Color((palColors && palColors[0]) || '#38bdf8');
        const c2 = new THREE.Color((palColors && palColors[1]) || '#10b981');
        const c3 = new THREE.Color((palColors && palColors[2]) || '#f5b316');
        return {
            c1, c2, c3,
            p1: new THREE.MeshStandardMaterial({ color: c1, roughness: 0.28, metalness: 0.36 }),
            p2: new THREE.MeshStandardMaterial({ color: c2, roughness: 0.28, metalness: 0.36 }),
            p3: new THREE.MeshStandardMaterial({ color: c3, roughness: 0.26, metalness: 0.42 }),
            brass: new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#eab308'), color: 0xfacc15, roughness: 0.24, metalness: 0.70 }),
            copper: new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#d97745'), color: 0xe88952, roughness: 0.26, metalness: 0.65 }),
            steel: new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#cbd5e1'), color: 0xe2e8f0, roughness: 0.22, metalness: 0.70 }),
            iron: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.55 }),
            slate: new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#475569'), color: 0x475569, roughness: 0.38, metalness: 0.36 }),
            wood: new THREE.MeshStandardMaterial({ map: tex.createWoodTexture('#8a5a36', '#543219'), roughness: 0.46, metalness: 0.08 }),
            woodLight: new THREE.MeshStandardMaterial({ map: tex.createWoodTexture('#a97449', '#6e4524'), roughness: 0.44, metalness: 0.06 }),
            marble: new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.28, metalness: 0.06 }),
            ivory: new THREE.MeshStandardMaterial({ color: 0xfaf3e0, roughness: 0.30, metalness: 0.05 }),
            leatherRed: new THREE.MeshStandardMaterial({ map: tex.createLeatherTexture('#691e26', '#e0b85c'), roughness: 0.55 }),
            leatherNavy: new THREE.MeshStandardMaterial({ map: tex.createLeatherTexture('#1a2c4e', '#d6b058'), roughness: 0.55 }),
            leatherGreen: new THREE.MeshStandardMaterial({ map: tex.createLeatherTexture('#1c4632', '#d6b058'), roughness: 0.55 }),
            paper: new THREE.MeshStandardMaterial({ map: tex.createParchmentTexture('script'), roughness: 0.84, side: THREE.DoubleSide }),
            diag: new THREE.MeshStandardMaterial({ map: tex.createParchmentTexture('diagram'), roughness: 0.80, side: THREE.DoubleSide }),
            flow: new THREE.MeshStandardMaterial({ map: tex.createParchmentTexture('flowchart'), roughness: 0.80, side: THREE.DoubleSide }),
            check: new THREE.MeshStandardMaterial({ map: tex.createParchmentTexture('checklist'), roughness: 0.80, side: THREE.DoubleSide }),
            blueprint: new THREE.MeshStandardMaterial({ map: tex.createParchmentTexture('diagram'), roughness: 0.72, side: THREE.DoubleSide }),
            chartGrid: new THREE.MeshStandardMaterial({ map: tex.createOscilloscopeTexture('#38bdf8'), roughness: 0.5, side: THREE.DoubleSide }),
            starChart: new THREE.MeshStandardMaterial({ map: tex.createCompassRoseTexture(), roughness: 0.45, side: THREE.DoubleSide }),
            protractor: new THREE.MeshStandardMaterial({ map: tex.createCompassRoseTexture(), roughness: 0.30, metalness: 0.5 }),
            ruler: new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.3, metalness: 0.5 }),
            glass: new THREE.MeshPhysicalMaterial({ color: 0xe0f7ff, transparent: true, opacity: 0.36, roughness: 0.06, metalness: 0.10 }),
            emerald: new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.25, roughness: 0.2 }),
            crimson: new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.45 }),
            darkInk: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
        };
    }

    function createActor(THREE, tex, actorSpec, palColors) {
        const craft = global.ModularMaterialCraft || fallbackCraft();
        const M = makePalette(THREE, tex, palColors, craft);
        const tipo = actorSpec.tipo || 'prisma_sintesis';

        // Delegar primero al sintetizador 3D procedural DESDE CERO si el actor es inédito ('escultura_desde_cero')
        if (global.ModularProceduralFromScratch && typeof global.ModularProceduralFromScratch.hasProceduralActor === 'function' && global.ModularProceduralFromScratch.hasProceduralActor(tipo)) {
            return global.ModularProceduralFromScratch.createProceduralFromScratchActor(THREE, tex, actorSpec, M, craft);
        }
        // Delegar a los 10 actores de actorExtensions.js, las 12 esculturas de bespokeIdeaSynthesizer.js y las 24 obras maestras de actorMasterpieces.js (64 actores físicos únicos)
        if (global.ModularActorExtensions && typeof global.ModularActorExtensions.hasActor === 'function' && global.ModularActorExtensions.hasActor(tipo)) {
            return global.ModularActorExtensions.createExtendedActor(THREE, tex, actorSpec, M, craft, palColors);
        }
        if (global.ModularBespokeActors && typeof global.ModularBespokeActors.hasBespokeActor === 'function' && global.ModularBespokeActors.hasBespokeActor(tipo)) {
            return global.ModularBespokeActors.createBespokeActor(THREE, tex, actorSpec, M, craft);
        }
        if (global.ModularMasterpieceActors && typeof global.ModularMasterpieceActors.hasMasterpieceActor === 'function' && global.ModularMasterpieceActors.hasMasterpieceActor(tipo)) {
            return global.ModularMasterpieceActors.createMasterpieceActor(THREE, tex, actorSpec, M, craft);
        }

        const g = new THREE.Group();
        const freq = Number(actorSpec.frecuencia || 1.35);
        const phase = Number(actorSpec.fase || 0);
        const amp = Number(actorSpec.amplitud || 0.04);
        let updateFn = (t) => {
            g.position.y = (actorSpec.pos ? actorSpec.pos[1] : -0.46) + Math.sin(t * freq + phase) * amp;
        };

        switch (tipo) {
            case 'brujula_temario': {
                // ESTRUCTURA Y TEMARIO: Brújula cartográfica con astrolabio de latón + 4 tableros temáticos distintos + pergamino enrollado + compás de puntas
                const pedPts = [
                    new THREE.Vector2(0.0, 0.0), new THREE.Vector2(0.40, 0.0),
                    new THREE.Vector2(0.36, 0.06), new THREE.Vector2(0.24, 0.14),
                    new THREE.Vector2(0.15, 0.28), new THREE.Vector2(0.17, 0.46),
                    new THREE.Vector2(0.28, 0.56), new THREE.Vector2(0.0, 0.58)
                ];
                const colBase = new THREE.Mesh(new THREE.LatheGeometry(pedPts, 36), M.brass);

                // Anillo meridiano de astrolabio rodeando la brújula
                const meridianRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.022, 12, 42), M.copper);
                meridianRing.position.set(0, 0.88, 0);
                meridianRing.rotation.y = 0.4;

                const dialGroup = new THREE.Group();
                dialGroup.position.set(0, 0.88, 0);
                dialGroup.rotation.x = 0.68;
                const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.52, 0.13, 40), M.brass);
                const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.030, 14, 40), M.steel);
                innerRing.rotation.x = Math.PI / 2; innerRing.position.y = 0.065;
                const face = new THREE.Mesh(
                    new THREE.CircleGeometry(0.43, 40),
                    new THREE.MeshStandardMaterial({ map: tex.createCompassRoseTexture ? tex.createCompassRoseTexture() : tex.createClockFaceTexture(), roughness: 0.30 })
                );
                face.rotation.x = -Math.PI / 2; face.position.y = 0.068;
                const glassDome = new THREE.Mesh(new THREE.SphereGeometry(0.43, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.24), M.glass);
                glassDome.position.y = -0.25;

                const needle = new THREE.Group(); needle.position.y = 0.092;
                const nN = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.36, 4), M.crimson); nN.rotation.z = -Math.PI / 2; nN.position.x = 0.16;
                const nS = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.36, 4), M.steel); nS.rotation.z = Math.PI / 2; nS.position.x = -0.16;
                const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.055, 16), M.brass);
                needle.add(nN, nS, cap);
                dialGroup.add(bezel, innerRing, face, needle, glassDome);

                // 4 Tableros temáticos biselados (cada uno con diagrama único: blueprint, flujo, diagrama, manuscrito)
                const boards = [];
                const boardMats = [M.blueprint, M.flow, M.diag, M.paper];
                const dirs = [[-1.14, 0.44, 0.20, 0.38], [1.14, 0.44, 0.20, -0.38], [-0.62, 0.56, -0.84, 0.22], [0.62, 0.56, -0.84, -0.22]];
                dirs.forEach(([x, y, z, ry], i) => {
                    const archCurve = new THREE.CatmullRomCurve3([
                        new THREE.Vector3(0, 0.24, 0),
                        new THREE.Vector3(x * 0.52, 0.12, z * 0.52),
                        new THREE.Vector3(x, y * 0.72, z)
                    ]);
                    g.add(new THREE.Mesh(new THREE.TubeGeometry(archCurve, 20, 0.022, 10, false), M.brass));

                    const boardGrp = new THREE.Group();
                    boardGrp.position.set(x, y + 0.24, z);
                    boardGrp.rotation.y = ry;
                    const frame = craft.createBeveledPlaque(THREE, 0.66, 0.52, 0.05, 0.04, i % 2 === 0 ? M.wood : M.slate);
                    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.42), boardMats[i]);
                    sheet.position.z = 0.038;
                    const header = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.052, 0.08), i % 2 === 0 ? M.p1 : M.p2);
                    header.position.y = 0.24;
                    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.085, 14), M.brass);
                    pin.rotation.x = Math.PI / 2; pin.position.set(0, 0.24, 0.04);
                    boardGrp.add(frame, sheet, header, pin);
                    g.add(boardGrp);
                    boards.push({ m: boardGrp, baseY: y + 0.24, ph: i * 0.95 + phase });
                });

                // Pergamino enrollado con cinta carmesí y compás de puntas sobre el frente de la base
                const scrollGrp = new THREE.Group();
                scrollGrp.position.set(-0.56, 0.075, 0.74); scrollGrp.rotation.y = 0.25;
                const scrollBody = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.56, 18), M.paper);
                scrollBody.rotation.z = Math.PI / 2;
                const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.074, 0.06, 18), M.crimson);
                ribbon.rotation.z = Math.PI / 2;
                scrollGrp.add(scrollBody, ribbon);

                const divider = new THREE.Group();
                divider.position.set(0.56, 0.04, 0.72); divider.rotation.y = -0.35;
                const legA = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.44, 10), M.brass); legA.rotation.set(Math.PI / 2, 0, 0.24); legA.position.x = -0.06;
                const legB = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.44, 10), M.brass); legB.rotation.set(Math.PI / 2, 0, -0.24); legB.position.x = 0.06;
                const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.04, 14), M.copper); hinge.position.z = -0.20;
                divider.add(legA, legB, hinge);

                g.add(colBase, meridianRing, dialGroup, scrollGrp, divider);
                updateFn = (t) => {
                    // Aguja imantada buscando y oscilando hacia el norte verdadero
                    needle.rotation.y = Math.sin(t * 0.85 * freq) * 1.15 + Math.sin(t * 3.1) * 0.14;
                    meridianRing.rotation.y = t * 0.35;
                    dialGroup.position.y = 0.88 + Math.sin(t * 1.4) * 0.035;
                    boards.forEach((b) => {
                        b.m.position.y = b.baseY + Math.sin(t * 1.65 + b.ph) * 0.065;
                        b.m.rotation.z = Math.sin(t * 1.1 + b.ph) * 0.035;
                    });
                };
                break;
            }

            case 'arbol_taxonomico': {
                // TIPOS DE MÉTODOS: Árbol taxonómico de bronce y caoba con raíces esculpidas, 4 medallones con instrumentos (Libro=Metodología, Engranaje=Método, Calibrador=Técnica, Lupa=Empírico) y peldaños en espiral
                const mound = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.72, 0.14, 24), M.wood); mound.position.y = 0.07;
                const brassCollar = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.028, 10, 28), M.brass); brassCollar.rotation.x = Math.PI / 2; brassCollar.position.y = 0.13;
                // 4 raíces abrazando el montículo
                for (let r = 0; r < 4; r++) {
                    const a = (r / 4) * Math.PI * 2 + 0.4;
                    const rCurve = new THREE.CatmullRomCurve3([
                        new THREE.Vector3(Math.cos(a) * 0.08, 0.30, Math.sin(a) * 0.08),
                        new THREE.Vector3(Math.cos(a) * 0.32, 0.16, Math.sin(a) * 0.32),
                        new THREE.Vector3(Math.cos(a) * 0.56, 0.06, Math.sin(a) * 0.56)
                    ]);
                    g.add(new THREE.Mesh(new THREE.TubeGeometry(rCurve, 12, 0.036, 10, false), M.wood));
                }
                const trunkCurve = new THREE.CatmullRomCurve3([
                    new THREE.Vector3(0, 0.10, 0), new THREE.Vector3(0.05, 0.38, 0.03),
                    new THREE.Vector3(-0.03, 0.62, -0.02), new THREE.Vector3(0, 0.80, 0)
                ]);
                const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 22, 0.09, 16, false), M.wood);

                // 4 Ramas arqueadas terminando en 4 instrumentos taxonómicos en medallones
                const branchTargets = [
                    [-0.92, 1.06, 0.18, 'book'],
                    [-0.38, 1.32, -0.14, 'gear'],
                    [0.38, 1.32, -0.14, 'caliper'],
                    [0.92, 1.06, 0.18, 'loupe']
                ];
                const medallions = [];
                branchTargets.forEach(([tx, ty, tz, icon], i) => {
                    const bCurve = new THREE.CatmullRomCurve3([
                        new THREE.Vector3(0, 0.72, 0),
                        new THREE.Vector3(tx * 0.52, ty * 0.84, tz * 0.5),
                        new THREE.Vector3(tx, ty - 0.16, tz)
                    ]);
                    g.add(new THREE.Mesh(new THREE.TubeGeometry(bCurve, 18, 0.038, 12, false), M.brass));

                    const med = new THREE.Group();
                    med.position.set(tx, ty + 0.08, tz);
                    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.024, 12, 28), i % 2 === 0 ? M.brass : M.copper);
                    med.add(ring);
                    if (icon === 'book') {
                        const bk = craft.createMiniatureBook(THREE, 0.24, 0.07, 0.18, M.leatherRed, M.paper, M.brass);
                        bk.rotation.set(0.45, 0.3, 0); med.add(bk);
                    } else if (icon === 'gear') {
                        const gr = craft.createExtrudedGear(THREE, 0.16, 10, 0.05, M.p1, 0.045);
                        med.add(gr);
                    } else if (icon === 'caliper') {
                        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.03), M.p2);
                        const jaw1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.03), M.steel); jaw1.position.set(-0.10, -0.06, 0);
                        const jaw2 = jaw1.clone(); jaw2.position.x = 0.08;
                        med.add(bar, jaw1, jaw2);
                    } else {
                        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 10, 22), M.p3); rim.position.y = 0.04;
                        const gls = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.015, 18), M.glass); gls.rotation.x = Math.PI / 2; gls.position.y = 0.04;
                        const hdl = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.14, 10), M.wood); hdl.position.set(0.06, -0.09, 0); hdl.rotation.z = 0.45;
                        med.add(rim, gls, hdl);
                    }
                    g.add(med);
                    medallions.push({ m: med, ring, baseY: ty + 0.08, ph: i * 0.9 + phase });
                });

                // 6 Peldaños dorados ordenados rodeando el montículo ("pasos ordenados")
                const steps = [];
                for (let s = 0; s < 6; s++) {
                    const a = -Math.PI * 0.78 + (s / 5) * Math.PI * 1.56;
                    const st = craft.createBeveledPlaque(THREE, 0.24, 0.05, 0.16, 0.02, s % 2 === 0 ? M.marble : M.p3);
                    st.position.set(Math.cos(a) * 0.94, 0.05 + s * 0.032, Math.sin(a) * 0.56);
                    st.rotation.y = -a;
                    g.add(st);
                    steps.push({ m: st, baseY: st.position.y, idx: s });
                }

                g.add(mound, brassCollar, trunk);
                updateFn = (t) => {
                    medallions.forEach((n) => {
                        n.m.rotation.y = Math.sin(t * 0.85 + n.ph) * 0.55;
                        n.m.position.y = n.baseY + Math.sin(t * freq + n.ph) * 0.065;
                    });
                    steps.forEach((s) => {
                        s.m.position.y = s.baseY + Math.max(0, Math.sin(t * 2.1 - s.idx * 0.55)) * 0.045;
                    });
                };
                break;
            }

            case 'carrusel_4_estaciones': {
                // EL MÉTODO CIENTÍFICO: Carrusel mecánico de precisión con engranaje basal real + 4 estaciones (Observación, Hipótesis, Experimentación con burbujas, Sello Check de Verificación)
                const baseGear = craft.createExtrudedGear(THREE, 0.54, 18, 0.08, M.brass, 0.16);
                baseGear.rotation.x = Math.PI / 2; baseGear.position.y = 0.05;
                const pinionGear = craft.createExtrudedGear(THREE, 0.24, 9, 0.08, M.steel, 0.06);
                pinionGear.rotation.x = Math.PI / 2; pinionGear.position.set(0.74, 0.05, 0);

                const carousel = new THREE.Group();
                const hubPts = [
                    new THREE.Vector2(0, 0), new THREE.Vector2(0.32, 0),
                    new THREE.Vector2(0.20, 0.16), new THREE.Vector2(0.14, 0.42),
                    new THREE.Vector2(0.18, 0.52), new THREE.Vector2(0.13, 0.90),
                    new THREE.Vector2(0.22, 1.00), new THREE.Vector2(0, 1.06)
                ];
                const hub = new THREE.Mesh(new THREE.LatheGeometry(hubPts, 32), M.steel);
                const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 10, 28), M.brass);
                crownRing.position.y = 1.18;
                const crownGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), M.p3);
                crownGem.position.y = 1.18;

                // 4 Brazos curvos con platillos de latón
                for (let k = 0; k < 4; k++) {
                    const a = (k / 4) * Math.PI * 2;
                    const armCurve = new THREE.CatmullRomCurve3([
                        new THREE.Vector3(Math.cos(a) * 0.16, 0.46, Math.sin(a) * 0.16),
                        new THREE.Vector3(Math.cos(a) * 0.56, 0.34, Math.sin(a) * 0.56),
                        new THREE.Vector3(Math.cos(a) * 0.96, 0.44, Math.sin(a) * 0.96)
                    ]);
                    carousel.add(new THREE.Mesh(new THREE.TubeGeometry(armCurve, 16, 0.03, 10, false), M.brass));
                    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.20, 0.05, 24), M.copper);
                    tray.position.set(Math.cos(a) * 0.96, 0.44, Math.sin(a) * 0.96);
                    carousel.add(tray);
                }

                // Estación 1: Lente / Catalejo de Observación
                const st1 = new THREE.Group(); st1.position.set(0, 0.66, 0.96);
                st1.add(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.032, 14, 28), M.brass));
                const l1 = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.026, 24), M.glass); l1.rotation.x = Math.PI / 2; st1.add(l1);
                const h1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.18, 12), M.wood); h1.position.y = -0.24; st1.add(h1);

                // Estación 2: Foco de Hipótesis con filamento brillante
                const st2 = new THREE.Group(); st2.position.set(0.96, 0.50, 0);
                const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.10, 18), M.brass); screw.position.y = 0.05;
                const bulbPts = [new THREE.Vector2(0.075, 0.10), new THREE.Vector2(0.16, 0.24), new THREE.Vector2(0.17, 0.36), new THREE.Vector2(0.09, 0.46), new THREE.Vector2(0, 0.48)];
                const bulbGlass = new THREE.Mesh(new THREE.LatheGeometry(bulbPts, 24), M.glass);
                const filMat = new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xffb703, emissiveIntensity: 1.4 });
                const fil = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.015, 8, 18), filMat); fil.position.y = 0.30;
                st2.add(screw, bulbGlass, fil);

                // Estación 3: Matraz Erlenmeyer con líquido y burbujas reactivas
                const st3 = new THREE.Group(); st3.position.set(0, 0.47, -0.96);
                const flPts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.22, 0), new THREE.Vector2(0.075, 0.34), new THREE.Vector2(0.075, 0.52), new THREE.Vector2(0.10, 0.54)];
                st3.add(new THREE.Mesh(new THREE.LatheGeometry(flPts, 24), M.glass));
                const liq3 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.19, 0.17, 20), M.p2); liq3.position.y = 0.09; st3.add(liq3);
                const bubs = [];
                for (let b = 0; b < 3; b++) {
                    const bm = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 10), M.ivory);
                    st3.add(bm); bubs.push({ m: bm, off: b * 0.33 });
                }

                // Estación 4: Sello de Verificación biselado con Check 3D esmeralda
                const st4 = new THREE.Group(); st4.position.set(-0.96, 0.66, 0);
                st4.add(craft.createBeveledPlaque(THREE, 0.36, 0.36, 0.08, 0.05, M.emerald));
                const ck1 = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.05, 0.13), M.ivory); ck1.position.set(-0.05, -0.02, 0.01); ck1.rotation.z = -0.75;
                const ck2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.13), M.ivory); ck2.position.set(0.06, 0.04, 0.01); ck2.rotation.z = 0.78;
                st4.add(ck1, ck2);

                carousel.add(hub, crownRing, crownGem, st1, st2, st3, st4);
                g.add(baseGear, pinionGear, carousel);

                const sts = [st1, st2, st3, st4];
                const baseYs = [0.66, 0.50, 0.47, 0.66];
                updateFn = (t) => {
                    const rot = t * 0.52 * freq;
                    carousel.rotation.y = rot;
                    baseGear.rotation.z = -rot;
                    pinionGear.rotation.z = rot * 2.0; // relación 18:9 exacta!
                    crownRing.rotation.x = t * 1.1; crownGem.rotation.y = -t * 1.6;
                    filMat.emissiveIntensity = 0.9 + (0.5 + 0.5 * Math.sin(t * 3.2)) * 1.4;
                    bubs.forEach((b, idx) => {
                        const ph = (t * 0.9 + b.off) % 1.0;
                        b.m.position.set(Math.sin(t * 4 + idx) * 0.04, 0.08 + ph * 0.34, Math.cos(t * 3 + idx) * 0.04);
                    });
                    sts.forEach((s, i) => { s.position.y = baseYs[i] + Math.sin(t * 2.0 + i * 1.57) * 0.055; });
                };
                break;
            }

            case 'microscopio_optico': {
                // FASES DEL MÉTODO CIENTÍFICO: Microscopio binocular de investigación con base herradura, espejo condensador, perillas moleteadas coaxiales, platina mecánica, portaobjetos con muestra y revólver de 3 objetivos con anillos de color
                const footRear = craft.createBeveledPlaque(THREE, 0.84, 0.12, 0.68, 0.10, M.iron); footRear.position.y = 0.06;
                const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.13, 0.24, 18), M.steel); pillar.position.set(-0.28, 0.18, 0);
                const cond = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.09, 24), M.brass); cond.position.set(0.08, 0.16, 0);
                const condLens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 20), M.p3); condLens.position.set(0.08, 0.21, 0);
                const lampLight = new THREE.PointLight(0x7dd3fc, 0.8, 2.2); lampLight.position.set(0.08, 0.34, 0);

                const curve = new THREE.CatmullRomCurve3([
                    new THREE.Vector3(-0.28, 0.20, 0), new THREE.Vector3(-0.48, 0.56, 0),
                    new THREE.Vector3(-0.40, 1.02, 0), new THREE.Vector3(0.02, 1.16, 0)
                ]);
                const arm = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.072, 16, false), M.steel);
                const knobBig = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.40, 24), M.brass); knobBig.rotation.x = Math.PI / 2; knobBig.position.set(-0.45, 0.56, 0);
                const knobSm = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.50, 20), M.copper); knobSm.rotation.x = Math.PI / 2; knobSm.position.set(-0.45, 0.56, 0);

                const stage = new THREE.Group(); stage.position.set(0.08, 0.50, 0);
                stage.add(craft.createBeveledPlaque(THREE, 0.70, 0.055, 0.54, 0.04, M.iron));
                const glassSlide = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.018, 0.18), M.glass); glassSlide.position.y = 0.038;
                const specimen = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.014, 16), M.emerald); specimen.position.y = 0.044;
                const clip1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.014, 0.032), M.brass); clip1.position.set(-0.14, 0.048, 0.11);
                const clip2 = clip1.clone(); clip2.position.set(0.14, 0.048, -0.11);
                stage.add(glassSlide, specimen, clip1, clip2);

                const headPrism = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.24, 20), M.iron); headPrism.position.set(0.08, 1.14, 0);
                const eyeL = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.068, 0.36, 20), M.brass); eyeL.position.set(0.18, 1.32, 0.08); eyeL.rotation.z = -0.34;
                const cupL = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.014, 10, 20), M.darkInk); cupL.rotation.x = Math.PI / 2; cupL.position.y = 0.18; eyeL.add(cupL);
                const eyeR = eyeL.clone(); eyeR.position.z = -0.08;

                const rev = new THREE.Group(); rev.position.set(0.08, 0.96, 0);
                rev.add(new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.06, 26), M.brass));
                const objMats = [M.p1, M.p2, M.p3];
                [0, 2.094, 4.188].forEach((a, i) => {
                    const objG = new THREE.Group();
                    objG.position.set(Math.cos(a) * 0.11, -0.13, Math.sin(a) * 0.11);
                    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.046, 0.20 + i * 0.035, 18), M.steel);
                    const ringCol = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.025, 18), objMats[i]);
                    ringCol.position.y = -0.05;
                    objG.add(barrel, ringCol);
                    rev.add(objG);
                });

                const beamMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 0.45, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false });
                const beam = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.44, 20, 1, true), beamMat); beam.position.set(0.08, 0.72, 0);

                g.add(footRear, pillar, cond, condLens, lampLight, arm, knobBig, knobSm, stage, headPrism, eyeL, eyeR, rev, beam);
                updateFn = (t) => {
                    const stepRot = craft.dwellStep(t * 0.14 * freq, 3) * (Math.PI * 2 / 3);
                    rev.rotation.y = stepRot;
                    knobBig.rotation.y = Math.sin(t * 1.4) * 1.8;
                    knobSm.rotation.y = -Math.sin(t * 2.2) * 2.4;
                    stage.position.y = 0.50 + Math.sin(t * 1.6 + phase) * 0.055;
                    lampLight.intensity = 0.65 + (0.5 + 0.5 * Math.sin(t * 2.6)) * 0.45;
                };
                break;
            }

            case 'lupa_optica': {
                // CARACTERÍSTICAS DEL MÉTODO (1) - EMPÍRICO: Mesa de evidencia con expediente de campo abierto, 3 muestras físicas reales (cristal de cuarzo, caja de Petri con cultivo y frasco de espécimen), lápiz de campo y lupa articulada proyectando haz óptico
                const dossier = new THREE.Group(); dossier.position.set(0.46, 0.05, 0.06); dossier.rotation.y = -0.18;
                dossier.add(craft.createBeveledPlaque(THREE, 1.12, 0.06, 0.84, 0.04, M.leatherRed));
                const pageL = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.035, 0.74), M.paper); pageL.position.set(-0.26, 0.04, 0);
                const pageR = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.035, 0.74), M.diag); pageR.position.set(0.26, 0.04, 0);
                const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.58, 8), M.p3);
                pencil.rotation.z = Math.PI / 2; pencil.rotation.y = 0.25; pencil.position.set(0.20, 0.08, 0.26);
                dossier.add(pageL, pageR, pencil);

                // Muestra 1: Cristal de cuarzo montado en peana de latón
                const m1Ped = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.06, 20), M.brass); m1Ped.position.set(-0.84, 0.03, 0.18);
                const sampleA = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 0), M.p1); sampleA.position.set(-0.84, 0.24, 0.18);

                // Muestra 2: Caja de Petri de vidrio con cultivo concéntrico
                const petriG = new THREE.Group(); petriG.position.set(-0.34, 0.04, -0.26);
                petriG.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 24), M.glass));
                const agar = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.024, 22), M.emerald); agar.position.y = -0.01;
                const colony = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.016, 8, 20), M.ivory); colony.rotation.x = Math.PI / 2; colony.position.y = 0.01;
                petriG.add(agar, colony);

                // Muestra 3: Frasco de vidrio con tapa de corcho
                const jarG = new THREE.Group(); jarG.position.set(-0.40, 0.02, 0.34);
                const jarBody = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.26, 20), M.glass); jarBody.position.y = 0.13;
                const jarLiq = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.11, 0.14, 18), M.p2); jarLiq.position.y = 0.08;
                const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.07, 14), M.woodLight); cork.position.y = 0.28;
                jarG.add(jarBody, jarLiq, cork);

                // Lupa clásica de latón y caoba con haz de iluminación sobre las evidencias
                const loupePivot = new THREE.Group(); loupePivot.position.set(0, 0.96, 0.08);
                const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 18, 40), M.brass);
                const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.045, 36), M.glass); lens.rotation.x = Math.PI / 2;
                const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.12, 18), M.copper); ferrule.position.y = -0.44;
                const handlePts = [new THREE.Vector2(0, -0.94), new THREE.Vector2(0.062, -0.92), new THREE.Vector2(0.072, -0.72), new THREE.Vector2(0.052, -0.50), new THREE.Vector2(0, -0.50)];
                const handle = new THREE.Mesh(new THREE.LatheGeometry(handlePts, 20), M.wood);
                const beamMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.4, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false });
                const beam = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.72, 24, 1, true), beamMat); beam.position.set(0, -0.38, -0.04);
                loupePivot.add(rim, lens, ferrule, handle, beam); loupePivot.rotation.z = -0.30;

                g.add(dossier, m1Ped, sampleA, petriG, jarG, loupePivot);
                updateFn = (t) => {
                    const sweep = Math.sin(t * 0.95 * freq + phase);
                    loupePivot.position.x = sweep * 0.68;
                    loupePivot.position.y = 0.96 + Math.cos(t * 1.9 + phase) * 0.04;
                    loupePivot.rotation.y = sweep * 0.28;
                    sampleA.rotation.y = t * 0.85;
                    colony.rotation.z = t * 0.5;
                };
                break;
            }

            case 'engranajes_sincronizados': {
                // CARACTERÍSTICAS DEL MÉTODO (2) - AUTOCORRECCIÓN: 3 Engranajes extruidos reales (relación exacta de dientes) + puente calibrador de rieles dobles con sonda que presiona y corrige un bloque rojo hasta nivelarlo en verde esmeralda
                const gear1 = craft.createExtrudedGear(THREE, 0.38, 14, 0.10, M.steel, 0.09); gear1.position.set(-0.92, 0.46, 0);
                const gear2 = craft.createExtrudedGear(THREE, 0.28, 10, 0.10, M.brass, 0.07); gear2.position.set(-0.42, 0.82, 0);
                const gear3 = craft.createExtrudedGear(THREE, 0.22, 8, 0.10, M.copper, 0.05); gear3.position.set(-0.42, 0.32, 0.12);
                const axlePlate = craft.createBeveledPlaque(THREE, 0.88, 0.86, 0.06, 0.08, M.iron); axlePlate.position.set(-0.68, 0.54, -0.10);

                // Pórtico lineal de calibración sobre 3 bloques de prueba
                const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.06, 14), M.steel); postL.position.set(-0.08, 0.53, 0);
                const postR = postL.clone(); postR.position.x = 1.24;
                const rail1 = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.38, 14), M.steel); rail1.rotation.z = Math.PI / 2; rail1.position.set(0.58, 1.02, 0.09);
                const rail2 = rail1.clone(); rail2.position.z = -0.09;

                const carriage = new THREE.Group(); carriage.position.set(0.58, 0.96, 0);
                carriage.add(craft.createBeveledPlaque(THREE, 0.28, 0.18, 0.28, 0.03, M.brass));
                const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.34, 14), M.steel); piston.position.y = -0.18;
                const probeTip = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 16), M.p3); probeTip.position.y = -0.34;
                carriage.add(piston, probeTip);

                // 3 Bloques de prueba sobre resortes: el carro corrige secuencialmente cada desviación (rojo -> esmeralda alineado)
                const blks = [];
                [0.18, 0.58, 0.98].forEach((bx, i) => {
                    const bMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.18, roughness: 0.26, metalness: 0.35, clearcoat: 0.45 });
                    const blk = craft.createBeveledPlaque(THREE, 0.28, 0.44, 0.28, 0.03, bMat);
                    blk.position.set(bx, 0.28, 0);
                    const spring = craft.createCoiledSpring(THREE, 0.09, 0.16, 4, 0.014, M.brass);
                    spring.position.set(bx, 0.08, 0);
                    g.add(blk, spring);
                    blks.push({ m: blk, mat: bMat, x: bx, idx: i });
                });

                g.add(axlePlate, gear1, gear2, gear3, postL, postR, rail1, rail2, carriage);
                const colErr = new THREE.Color(0xef4444);
                const colOk = new THREE.Color(0x10b981);
                updateFn = (t) => {
                    const w = t * 0.85 * freq;
                    gear1.rotation.z = w;
                    gear2.rotation.z = -w * (14 / 10);
                    gear3.rotation.z = w * (10 / 8);

                    const cyc = (t * 0.28 * freq) % 1.0;
                    const stopVal = craft.dwellStep(cyc, 3);
                    const targetX = 0.18 + (stopVal / 2) * 0.80;
                    carriage.position.x = targetX;
                    const press = Math.pow(Math.max(0, Math.sin((cyc * 3 % 1) * Math.PI)), 2);
                    piston.position.y = -0.18 - press * 0.14;
                    probeTip.position.y = -0.34 - press * 0.14;

                    blks.forEach((b) => {
                        const dist = Math.abs(carriage.position.x - b.x);
                        const aligned = dist < 0.14 ? press : 0;
                        const misalign = (1 - aligned) * (0.14 + Math.sin(t * 2.0 + b.idx * 2.1) * 0.05);
                        b.m.position.y = 0.26 + misalign;
                        b.mat.color.lerpColors(colErr, colOk, Math.min(1, aligned * 1.4 + (dist > 0.35 ? 0.55 : 0)));
                        b.mat.emissive.copy(b.mat.color);
                    });
                };
                break;
            }

            case 'histograma_barras': {
                // ENFOQUE CUANTITATIVO: Tablero estadístico HD con cuadrícula + 5 columnas biseladas con tapas graduadas + curva gaussiana 3D de latón + calibrador deslizando sobre el pico + ábaco mecánico
                const backBoard = craft.createBeveledPlaque(THREE, 2.04, 1.38, 0.06, 0.04, M.slate);
                backBoard.position.set(0, 0.72, -0.26);
                const gridFace = new THREE.Mesh(new THREE.PlaneGeometry(1.90, 1.24), M.chartGrid);
                gridFace.position.set(0, 0.72, -0.22);
                const axisX = new THREE.Mesh(new THREE.BoxGeometry(2.00, 0.055, 0.09), M.ruler); axisX.position.set(0, 0.04, 0.22);
                const axisY = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.38, 0.09), M.brass); axisY.position.set(-0.98, 0.70, 0.22);
                g.add(backBoard, gridFace, axisX, axisY);

                const hs = [0.46, 0.84, 1.18, 0.92, 0.56];
                const bars = [];
                hs.forEach((h, i) => {
                    const geom = new THREE.BoxGeometry(0.24, h, 0.24); geom.translate(0, h / 2, 0);
                    const b = new THREE.Mesh(geom, i === 2 ? M.p3 : (i % 2 === 0 ? M.p1 : M.p2));
                    b.position.set(-0.72 + i * 0.36, 0.04, 0);
                    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.05, 0.27), M.brass); cap.position.y = h;
                    b.add(cap);
                    g.add(b);
                    bars.push({ m: b, baseH: h, ph: i * 0.65 + phase });
                });

                // Curva normal gaussiana 3D esculpida con TubeGeometry
                const gaussPts = [];
                for (let s = 0; s <= 24; s++) {
                    const x = -0.92 + (s / 24) * 1.84;
                    const u = x / 0.44;
                    const y = 0.22 + Math.exp(-0.5 * u * u) * 1.12;
                    gaussPts.push(new THREE.Vector3(x, y, 0.17));
                }
                const trend = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(gaussPts), 36, 0.028, 12, false), M.brass);

                // Calibrador móvil sobre la curva de distribución
                const gauge = new THREE.Group();
                gauge.add(new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 10, 22), M.copper));
                const needle = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.14, 8), M.crimson);
                needle.rotation.x = Math.PI; needle.position.y = 0.12;
                gauge.add(needle);
                g.add(trend, gauge);

                updateFn = (t) => {
                    bars.forEach((b) => {
                        b.m.scale.y = 0.78 + (0.5 + 0.5 * Math.sin(t * freq + b.ph)) * 0.34;
                    });
                    const gx = Math.sin(t * 0.9 * freq + phase) * 0.80;
                    const u = gx / 0.44;
                    gauge.position.set(gx, 0.22 + Math.exp(-0.5 * u * u) * 1.12, 0.17);
                };
                break;
            }

            case 'microfono_ondas': {
                // ENFOQUE CUALITATIVO: Micrófono de estudio vintage con rejilla acanalada y shock-mount elástico + 9 barras acústicas de voz + anillos concéntricos de diálogo social
                const mBase = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 0.08, 28), M.iron); mBase.position.set(-0.56, 0.04, 0.12);
                const baseRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.018, 10, 26), M.brass); baseRing.rotation.x = Math.PI / 2; baseRing.position.set(-0.56, 0.075, 0.12);
                const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.038, 0.76, 16), M.brass); stand.position.set(-0.56, 0.44, 0.12);
                const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.022, 10, 24, Math.PI), M.steel); yoke.rotation.z = Math.PI; yoke.position.set(-0.56, 0.88, 0.12);

                const headGrp = new THREE.Group(); headGrp.position.set(-0.56, 0.72, 0.12);
                const headPts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.085, 0), new THREE.Vector2(0.115, 0.08), new THREE.Vector2(0.115, 0.28), new THREE.Vector2(0.075, 0.36), new THREE.Vector2(0, 0.38)];
                headGrp.add(new THREE.Mesh(new THREE.LatheGeometry(headPts, 28), M.brass));
                // Rejilla acústica de 5 aros horizontales
                for (let r = 0; r < 5; r++) {
                    const gr = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.009, 8, 22), M.iron);
                    gr.rotation.x = Math.PI / 2; gr.position.y = 0.11 + r * 0.045;
                    headGrp.add(gr);
                }

                // Ondas concéntricas propagándose desde el micrófono
                const ripples = [];
                for (let p = 0; p < 3; p++) {
                    const rpMat = new THREE.MeshStandardMaterial({ color: p % 2 === 0 ? M.c2 : M.c3, emissive: p % 2 === 0 ? M.c2 : M.c3, emissiveIntensity: 0.45, transparent: true, opacity: 0.45 });
                    const rp = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.014, 10, 26), rpMat);
                    rp.rotation.y = Math.PI / 2; rp.position.set(-0.36, 0.90, 0.12);
                    g.add(rp); ripples.push({ m: rp, mat: rpMat, off: p * 0.33 });
                }

                // 9 Barras ecualizadoras de diálogo con cápsulas redondeadas
                const waves = [];
                for (let i = 0; i < 9; i++) {
                    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.38, 12), i % 2 === 0 ? M.p2 : M.p1);
                    w.position.set(-0.14 + i * 0.145, 0.48, -0.14);
                    g.add(w);
                    waves.push({ m: w, ph: i * 0.52 + phase });
                }

                g.add(mBase, baseRing, stand, yoke, headGrp);
                updateFn = (t) => {
                    headGrp.rotation.y = Math.sin(t * 1.2 + phase) * 0.24;
                    waves.forEach((w, idx) => {
                        const env = 0.5 + 0.5 * Math.sin(idx / 8 * Math.PI);
                        w.m.scale.y = 0.35 + (0.5 + 0.5 * Math.sin(t * 3.6 + w.ph)) * (1.25 * env + 0.35);
                    });
                    ripples.forEach((r) => {
                        const ph = (t * 0.55 * freq + r.off) % 1.0;
                        r.m.position.x = -0.36 + ph * 0.55;
                        r.m.scale.setScalar(0.65 + ph * 1.45);
                        r.mat.opacity = Math.sin(ph * Math.PI) * 0.55;
                    });
                };
                break;
            }

            case 'balanza_clasica': {
                // ENFOQUE MIXTO: Balanza de precisión de boticario con escala graduada en el fulcro, platillos que permanecen FÍSICAMENTE VERTICALES al oscilar (izquierda = barras cuantitativas + pesas de latón; derecha = cuaderno cualitativo + micro-micrófono) y cristal dorado de síntesis
                const colPts = [
                    new THREE.Vector2(0, 0), new THREE.Vector2(0.38, 0), new THREE.Vector2(0.32, 0.07),
                    new THREE.Vector2(0.20, 0.14), new THREE.Vector2(0.08, 0.24), new THREE.Vector2(0.06, 1.14),
                    new THREE.Vector2(0.12, 1.22), new THREE.Vector2(0.05, 1.32), new THREE.Vector2(0, 1.38)
                ];
                const pil = new THREE.Mesh(new THREE.LatheGeometry(colPts, 32), M.brass);
                const dialArc = new THREE.Mesh(new THREE.CircleGeometry(0.18, 24, 0, Math.PI), M.protractor);
                dialArc.position.set(0, 1.14, 0.065);

                const beam = new THREE.Group(); beam.position.y = 1.18;
                const bar = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.065, 0.08), M.brass);
                const finialL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 14), M.copper); finialL.position.x = -0.96;
                const finialR = finialL.clone(); finialR.position.x = 0.96;
                const pointer = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.20, 8), M.crimson); pointer.position.set(0, 0.12, 0.07);
                beam.add(bar, finialL, finialR, pointer);

                const bowlPts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.26, 0.02), new THREE.Vector2(0.36, 0.10), new THREE.Vector2(0.33, 0.11), new THREE.Vector2(0, 0.03)];

                // Platillo izquierdo (Cuantitativo: barras estadísticas + pesas de calibración)
                const panHangL = new THREE.Group(); panHangL.position.set(-0.84, 0, 0);
                const bowlL = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 28), M.brass); bowlL.position.y = -0.54;
                for (let c = 0; c < 3; c++) {
                    const a = (c / 3) * Math.PI * 2;
                    panHangL.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.cos(a) * 0.32, -0.45, Math.sin(a) * 0.32)), 4, 0.008, 6, false), M.steel));
                }
                const qb1 = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.16, 0.085), M.p1); qb1.position.set(-0.12, -0.42, 0);
                const qb2 = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.26, 0.085), M.p2); qb2.position.set(0.0, -0.37, 0);
                const qb3 = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.34, 0.085), M.p3); qb3.position.set(0.12, -0.33, 0);
                panHangL.add(bowlL, qb1, qb2, qb3);

                // Platillo derecho (Cualitativo: libro de campo en cuero + micro-micrófono)
                const panHangR = new THREE.Group(); panHangR.position.set(0.84, 0, 0);
                const bowlR = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 28), M.copper); bowlR.position.y = -0.54;
                for (let c = 0; c < 3; c++) {
                    const a = (c / 3) * Math.PI * 2;
                    panHangR.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.cos(a) * 0.32, -0.45, Math.sin(a) * 0.32)), 4, 0.008, 6, false), M.steel));
                }
                const miniBk = craft.createMiniatureBook(THREE, 0.32, 0.09, 0.24, M.leatherRed, M.paper, M.brass);
                miniBk.position.set(-0.04, -0.46, 0.02); miniBk.rotation.y = 0.25;
                const miniMic = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 14), M.steel);
                miniMic.position.set(0.15, -0.41, -0.06);
                panHangR.add(bowlR, miniBk, miniMic);

                beam.add(panHangL, panHangR);

                // Prisma dorado de síntesis mixta coronando el equilibrio
                const synthGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), M.p3);
                synthGem.position.set(0, 1.54, 0);

                g.add(pil, dialArc, beam, synthGem);
                updateFn = (t) => {
                    const tilt = Math.sin(t * 1.15 * freq + phase) * 0.18;
                    beam.rotation.z = tilt;
                    // Física real: los platillos cuelgan siempre verticales por gravedad!
                    panHangL.rotation.z = -tilt;
                    panHangR.rotation.z = -tilt;
                    synthGem.rotation.y = t * 1.4;
                    const eqPulse = 1 - Math.min(1, Math.abs(tilt) / 0.18);
                    synthGem.scale.setScalar(0.88 + eqPulse * 0.28);
                };
                break;
            }

            case 'embudo_deductivo': {
                // MÉTODO RAZONADO / DEDUCTIVO: De lo General (esfera/dodecaedro con anillos meridianos) -> embudo de vidrio de laboratorio -> gotas torneadas (LatheGeometry) -> distribuidor de 4 salidas -> 4 viales graduados llenándose secuencialmente
                const standRod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 1.44, 18), M.steel); standRod.position.set(-0.82, 0.72, -0.14);
                const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.06, 18), M.iron); standBase.position.set(-0.82, 0.03, -0.14);
                const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.14), M.brass); clamp.position.set(-0.82, 0.98, -0.14);
                const clampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.82, 12), M.steel); clampArm.rotation.z = Math.PI / 2; clampArm.position.set(-0.41, 0.98, -0.06);
                const supportRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.028, 12, 36), M.brass); supportRing.rotation.x = Math.PI / 2; supportRing.position.set(0, 0.98, 0);

                // Premisa "General": esfera dorada rodeada de dos aros orbitales
                const genGrp = new THREE.Group(); genGrp.position.set(0, 1.48, 0);
                genGrp.add(new THREE.Mesh(new THREE.DodecahedronGeometry(0.20, 0), M.brass));
                const genRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.016, 10, 28), M.p3);
                const genRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.016, 10, 28), M.p1); genRing2.rotation.x = Math.PI / 2;
                genGrp.add(genRing1, genRing2);

                // Embudo de vidrio realista
                const fnPts = [new THREE.Vector2(0.085, 0.48), new THREE.Vector2(0.105, 0.66), new THREE.Vector2(0.56, 1.20), new THREE.Vector2(0.60, 1.22)];
                const funnel = new THREE.Mesh(new THREE.LatheGeometry(fnPts, 36), M.glass);
                const rimTop = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.026, 12, 36), M.brass); rimTop.rotation.x = Math.PI / 2; rimTop.position.y = 1.21;

                // Distribuidor metálico de 4 ramas hacia los 4 viales particulares
                const xs = [-0.60, -0.20, 0.20, 0.60];
                xs.forEach((vx) => {
                    const branch = new THREE.CatmullRomCurve3([
                        new THREE.Vector3(0, 0.50, 0),
                        new THREE.Vector3(vx * 0.6, 0.44, 0.04),
                        new THREE.Vector3(vx, 0.38, 0.06)
                    ]);
                    g.add(new THREE.Mesh(new THREE.TubeGeometry(branch, 12, 0.014, 8, false), M.copper));
                });

                // Gotas estilizadas (LatheGeometry teardrop) cayendo por gravedad
                const drops = [];
                for (let d = 0; d < 4; d++) {
                    const dr = craft.createTeardrop(THREE, 0.05, 0.14, M.p3);
                    g.add(dr);
                    drops.push({ m: dr, off: d * 0.25, targetX: xs[d] });
                }

                // Gradilla de madera con 4 frascos de vidrio particulares
                const rack = craft.createBeveledPlaque(THREE, 1.78, 0.08, 0.44, 0.04, M.wood); rack.position.set(0, 0.04, 0.06);
                const vials = [];
                xs.forEach((vx, i) => {
                    const vg = new THREE.Group(); vg.position.set(vx, 0.08, 0.06);
                    const vGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 24), M.glass); vGlass.position.y = 0.17;
                    const vCap = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.015, 8, 22), M.brass); vCap.rotation.x = Math.PI / 2; vCap.position.y = 0.34;
                    const liqGeom = new THREE.CylinderGeometry(0.092, 0.092, 0.25, 20); liqGeom.translate(0, 0.125, 0);
                    const liq = new THREE.Mesh(liqGeom, i % 2 === 0 ? M.p1 : M.p2); liq.position.y = 0.01;
                    vg.add(vGlass, vCap, liq);
                    g.add(vg);
                    vials.push({ liq, ph: i * 0.25 });
                });

                g.add(standRod, standBase, clamp, clampArm, supportRing, genGrp, funnel, rimTop, rack);
                updateFn = (t) => {
                    genGrp.position.y = 1.48 + Math.sin(t * 1.6) * 0.045;
                    genGrp.rotation.y = t * 0.7;
                    genRing1.rotation.z = t * 1.4; genRing2.rotation.y = -t * 1.2;
                    drops.forEach((d, idx) => {
                        const ph = (t * 0.58 * freq + d.off) % 1.0;
                        if (ph < 0.55) {
                            const f = craft.easeInQuad(ph / 0.55);
                            d.m.position.set(0, 1.24 - f * 0.74, 0);
                        } else {
                            const f = craft.easeInQuad((ph - 0.55) / 0.45);
                            d.m.position.set(d.targetX * f, 0.50 - f * 0.32, 0.06 * f);
                        }
                        vials[idx].liq.scale.y = 0.42 + (0.5 + 0.5 * Math.sin((ph - 0.85) * Math.PI * 2)) * 0.72;
                    });
                };
                break;
            }

            case 'cubo_descomposicion': {
                // MÉTODOS COGNITIVOS / ANALÍTICO: Caja mecánica de relojería abriéndose sobre 6 barras telescópicas de latón exponiendo engranajes extruidos reales y resorte espiral + 2 lupas de joyero articuladas
                const grp = new THREE.Group(); grp.position.y = 0.78;
                const spring = craft.createCoiledSpring(THREE, 0.14, 0.22, 4, 0.015, M.brass);
                const coreGearA = craft.createExtrudedGear(THREE, 0.22, 12, 0.055, M.steel, 0.05);
                const coreGearB = craft.createExtrudedGear(THREE, 0.16, 8, 0.055, M.copper, 0.04);
                coreGearB.rotation.x = Math.PI / 2; coreGearB.position.y = 0.14;
                const coreHub = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), M.p3);
                grp.add(spring, coreGearA, coreGearB, coreHub);

                const panels = [];
                const faceMats = [M.blueprint, M.diag, M.flow, M.paper, M.p1, M.p2];
                const faces = [
                    [1, 0, 0, 0, Math.PI / 2], [-1, 0, 0, 0, -Math.PI / 2],
                    [0, 1, 0, -Math.PI / 2, 0], [0, -1, 0, Math.PI / 2, 0],
                    [0, 0, 1, 0, 0], [0, 0, -1, 0, Math.PI]
                ];
                faces.forEach(([dx, dy, dz, rx, ry], i) => {
                    // Varilla guía telescópica conectando el núcleo con cada cara
                    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.56, 8), M.brass);
                    if (dx !== 0) rod.rotation.z = Math.PI / 2;
                    if (dz !== 0) rod.rotation.x = Math.PI / 2;
                    rod.position.set(dx * 0.26, dy * 0.26, dz * 0.26);
                    grp.add(rod);

                    const pg = new THREE.Group();
                    const plate = craft.createBeveledPlaque(THREE, 0.46, 0.46, 0.05, 0.03, i % 2 === 0 ? M.wood : M.slate);
                    const inlay = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.35), faceMats[i]);
                    inlay.position.z = 0.04;
                    pg.add(plate, inlay);
                    [[-0.18, 0.18], [0.18, 0.18], [-0.18, -0.18], [0.18, -0.18]].forEach(([cx, cy]) => {
                        const rv = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.08, 10), M.brass);
                        rv.rotation.x = Math.PI / 2; rv.position.set(cx, cy, 0); pg.add(rv);
                    });
                    pg.rotation.set(rx, ry, 0);
                    grp.add(pg);
                    panels.push({ m: pg, rod, dx, dy, dz, ph: i * 0.45 + phase });
                });

                // 2 Lupas articuladas de joyero sobre cuellos curvos de latón
                const loupes = [];
                [-1.16, 1.16].forEach((px, idx) => {
                    const sgn = px < 0 ? -1 : 1;
                    const goose = new THREE.CatmullRomCurve3([
                        new THREE.Vector3(px, 0.02, 0.10),
                        new THREE.Vector3(px + sgn * 0.08, 0.44, 0.14),
                        new THREE.Vector3(px * 0.86, 0.78, 0.10)
                    ]);
                    g.add(new THREE.Mesh(new THREE.TubeGeometry(goose, 18, 0.026, 10, false), M.brass));
                    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.06, 16), M.iron); foot.position.set(px, 0.03, 0.10);
                    const lp = new THREE.Group(); lp.position.set(px * 0.86, 0.78, 0.10);
                    lp.add(new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.028, 12, 28), M.brass));
                    const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.024, 24), M.glass); lg.rotation.x = Math.PI / 2; lp.add(lg);
                    lp.rotation.y = px < 0 ? 0.58 : -0.58;
                    g.add(foot, lp);
                    loupes.push({ m: lp, baseRy: lp.rotation.y, idx });
                });

                g.add(grp);
                updateFn = (t) => {
                    grp.rotation.y = t * 0.40 * freq;
                    coreGearA.rotation.z = t * 1.5;
                    coreGearB.rotation.y = -t * 2.2;
                    spring.rotation.y = -t * 1.1;
                    coreHub.rotation.y = t * 1.8;
                    const openCycle = craft.easeInOutCubic(0.5 + 0.5 * Math.sin(t * 1.15 + phase));
                    panels.forEach((p) => {
                        const dist = 0.25 + openCycle * 0.34;
                        p.m.position.set(p.dx * dist, p.dy * dist, p.dz * dist);
                    });
                    loupes.forEach((l) => { l.m.rotation.y = l.baseRy + Math.sin(t * 1.4 + l.idx) * 0.20; });
                };
                break;
            }

            case 'torre_niveles': {
                // ALCANCE DE LA INVESTIGACIÓN: Faro / Observatorio Arquitectónico de 4 Niveles (Exploratorio -> Descriptivo -> Correlacional -> Explicativo) con ventanas iluminadas, barandales, escalera espiral, regla de profundidad + elevador con paradas discretas y linterna Fresnel giratoria de doble haz
                const winMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.9, roughness: 0.2 });
                for (let i = 0; i < 4; i++) {
                    const r = 0.76 - i * 0.13;
                    const y = 0.14 + i * 0.28;
                    const tier = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.03, r, 0.24, 20), i % 2 === 0 ? M.marble : M.slate);
                    tier.position.y = y;
                    const balcony = new THREE.Mesh(new THREE.TorusGeometry(r + 0.045, 0.022, 10, 28), M.brass);
                    balcony.rotation.x = Math.PI / 2; balcony.position.y = y + 0.11;
                    g.add(tier, balcony);
                    // 4 Ventanas arqueadas iluminadas en cada nivel
                    for (let w = 0; w < 4; w++) {
                        const a = (w / 4) * Math.PI * 2 + i * 0.4;
                        const win = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.04), winMat);
                        win.position.set(Math.cos(a) * (r - 0.01), y, Math.sin(a) * (r - 0.01));
                        win.rotation.y = -a + Math.PI / 2;
                        g.add(win);
                    }
                }
                const stairPts = [];
                for (let s = 0; s <= 36; s++) {
                    const frac = s / 36;
                    const a = frac * Math.PI * 2.5;
                    const r = 0.80 - frac * 0.42;
                    stairPts.push(new THREE.Vector3(Math.cos(a) * r, 0.08 + frac * 1.06, Math.sin(a) * r));
                }
                g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(stairPts), 48, 0.024, 10, false), M.brass));

                // Elevador vertical con regla graduada y góndola que se detiene en cada uno de los 4 niveles
                const railL = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.28, 12), M.steel); railL.position.set(-0.98, 0.64, 0.10);
                const railR = railL.clone(); railR.position.set(-0.98, 0.64, -0.10);
                const rulerBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.18, 0.14), M.ruler); rulerBar.position.set(-1.06, 0.60, 0);
                const gondola = new THREE.Group(); gondola.position.set(-0.98, 0.18, 0);
                gondola.add(craft.createBeveledPlaque(THREE, 0.18, 0.20, 0.24, 0.02, M.brass));
                const ptr = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.22, 8), M.p3); ptr.rotation.z = -Math.PI / 2; ptr.position.x = 0.18; gondola.add(ptr);

                // Linterna Fresnel giratoria en la cima con doble haz luminoso
                const lantern = new THREE.Group(); lantern.position.y = 1.26;
                lantern.add(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.26, 24), M.glass));
                const lampCore = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), winMat); lantern.add(lampCore);
                const roof = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.22, 20), M.copper); roof.position.y = 0.24; lantern.add(roof);
                const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.18, 10), M.brass); spire.position.y = 0.42; lantern.add(spire);
                const beamMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfacc15, emissiveIntensity: 0.6, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false });
                const beam1 = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.96, 20, 1, true), beamMat); beam1.rotation.z = Math.PI / 2; beam1.position.x = 0.58;
                const beam2 = beam1.clone(); beam2.rotation.z = -Math.PI / 2; beam2.position.x = -0.58;
                lantern.add(beam1, beam2);

                g.add(railL, railR, rulerBar, gondola, lantern);
                updateFn = (t) => {
                    const lvlFloat = craft.dwellStep(t * 0.16 * freq, 4);
                    gondola.position.y = 0.16 + (lvlFloat / 3) * 0.88;
                    lantern.rotation.y = t * 1.25;
                };
                break;
            }

            case 'telescopio_explorador': {
                // ALCANCE EXPLORATORIO: Telescopio refractor de latón y caoba sobre trípode con bandeja de oculares, contrapeso, círculo graduado, carta estelar desenrollada y 3 cristales de frontera con retícula de descubrimiento
                const tripodGrp = new THREE.Group(); tripodGrp.position.set(-0.36, 0, 0);
                for (let l = 0; l < 3; l++) {
                    const ang = (l / 3) * Math.PI * 2 + 0.4;
                    const legPiv = new THREE.Group(); legPiv.position.set(0, 0.80, 0); legPiv.rotation.y = ang;
                    const legWood = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.020, 0.86, 12), M.wood); legWood.position.set(0.20, -0.40, 0); legWood.rotation.z = 0.44;
                    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.012, 0.10, 10), M.brass); ferrule.position.set(0.36, -0.76, 0); ferrule.rotation.z = 0.44;
                    legPiv.add(legWood, ferrule);
                    tripodGrp.add(legPiv);
                }
                const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 18), M.woodLight); tray.position.y = 0.36;
                const ep1 = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.09, 12), M.brass); ep1.position.set(0.08, 0.42, 0.04);
                const ep2 = ep1.clone(); ep2.position.set(-0.08, 0.42, -0.05);
                const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.13, 20), M.brass); hub.position.y = 0.80;
                const settingCircle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 24), M.protractor); settingCircle.rotation.x = Math.PI / 2; settingCircle.position.set(0, 0.92, 0.09);
                const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.024, 10, 22, Math.PI), M.steel); yoke.rotation.z = Math.PI; yoke.position.y = 0.92;
                tripodGrp.add(tray, ep1, ep2, hub, settingCircle, yoke);

                const scopePiv = new THREE.Group(); scopePiv.position.set(-0.36, 0.96, 0);
                const tubePts = [
                    new THREE.Vector2(0.032, -0.60), new THREE.Vector2(0.048, -0.46),
                    new THREE.Vector2(0.070, -0.15), new THREE.Vector2(0.090, 0.28),
                    new THREE.Vector2(0.112, 0.46), new THREE.Vector2(0.118, 0.64), new THREE.Vector2(0.098, 0.64)
                ];
                const tubeMesh = new THREE.Mesh(new THREE.LatheGeometry(tubePts, 32), M.brass); tubeMesh.rotation.z = -Math.PI / 2;
                const bodySleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.066, 0.56, 26), M.p1); bodySleeve.rotation.z = -Math.PI / 2; bodySleeve.position.x = 0.04;
                const objLens = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.03, 24), M.glass); objLens.rotation.z = -Math.PI / 2; objLens.position.x = 0.60;
                const finder = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.019, 0.38, 16), M.copper); finder.rotation.z = -Math.PI / 2; finder.position.set(0.06, 0.13, 0);
                const counterBar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.30, 10), M.steel); counterBar.position.set(-0.08, -0.20, 0);
                const counterWt = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.08, 16), M.iron); counterWt.position.set(-0.08, -0.32, 0);
                const beamMat = new THREE.MeshStandardMaterial({ color: M.c3, emissive: M.c3, emissiveIntensity: 0.45, transparent: true, opacity: 0.15, side: THREE.DoubleSide, depthWrite: false });
                const searchBeam = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.20, 22, 1, true), beamMat); searchBeam.rotation.z = Math.PI / 2; searchBeam.position.set(1.20, 0, 0);
                scopePiv.add(tubeMesh, bodySleeve, objLens, finder, counterBar, counterWt, searchBeam);

                // Carta estelar desenrollada en el frente-izquierda
                const mapRoll = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.46), M.starChart);
                mapRoll.rotation.x = -Math.PI / 2; mapRoll.position.set(-0.46, 0.025, 0.72);
                const rod1 = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.48, 12), M.wood); rod1.rotation.x = Math.PI / 2; rod1.position.set(-0.78, 0.035, 0.72);
                const rod2 = rod1.clone(); rod2.position.x = -0.14;

                // 3 Cristales de descubrimiento en el horizonte + retícula de latón
                const crystals = [];
                const crysPos = [[0.90, 0.34, -0.36], [1.06, 0.56, 0.02], [0.88, 0.28, 0.38]];
                crysPos.forEach(([cx, cy, cz], c) => {
                    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.15, 0), M.slate);
                    rock.scale.set(1.25, 0.52, 1.15); rock.position.set(cx, 0.08, cz);
                    const crysMat = new THREE.MeshPhysicalMaterial({ color: c === 1 ? M.c3 : M.c2, emissive: c === 1 ? M.c3 : M.c2, emissiveIntensity: 0.22, roughness: 0.14, metalness: 0.25, clearcoat: 0.85 });
                    const crys = new THREE.Mesh(new THREE.OctahedronGeometry(0.14 + (c === 1 ? 0.04 : 0), 0), crysMat);
                    crys.scale.set(0.75, 1.50, 0.75); crys.position.set(cx, cy, cz);
                    const ret = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.012, 8, 24), M.brass);
                    ret.position.set(cx, cy, cz);
                    g.add(rock, crys, ret);
                    crystals.push({ mesh: crys, mat: crysMat, ret, baseY: cy });
                });

                g.add(tripodGrp, scopePiv, mapRoll, rod1, rod2);
                updateFn = (t) => {
                    const sweep = Math.sin(t * 0.85 * freq + phase);
                    scopePiv.rotation.y = sweep * 0.42;
                    scopePiv.rotation.z = 0.10 + Math.cos(t * 1.1 * freq + phase) * 0.14;
                    crystals.forEach((c, idx) => {
                        c.mesh.rotation.y = t * (0.85 + idx * 0.25);
                        c.mesh.position.y = c.baseY + Math.sin(t * 1.8 + idx * 1.4) * 0.045;
                        c.ret.rotation.y = -t * 1.2;
                        const focus = Math.max(0, 1 - Math.abs(sweep - (idx - 1) * 0.7));
                        c.mat.emissiveIntensity = 0.18 + focus * 0.85;
                        c.ret.scale.setScalar(0.85 + focus * 0.35);
                    });
                };
                break;
            }

            case 'escaner_perfil': {
                // ALCANCE DESCRIPTIVO: Busto clásico de mármol Carrara girando sobre tornamesa transportador 360° + columna graduada vertical + pinzas vernier midiendo ancho/altura + anillo escáner luminoso de contorno + atril con plano técnico
                const turntable = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.56, 0.10, 36), M.brass); turntable.position.y = 0.05;
                const protFace = new THREE.Mesh(new THREE.CircleGeometry(0.47, 36), M.protractor); protFace.rotation.x = -Math.PI / 2; protFace.position.y = 0.104;

                const bustGrp = new THREE.Group(); bustGrp.position.y = 0.105;
                const bustPts = [
                    new THREE.Vector2(0, 0), new THREE.Vector2(0.28, 0), new THREE.Vector2(0.24, 0.07),
                    new THREE.Vector2(0.14, 0.15), new THREE.Vector2(0.38, 0.30), new THREE.Vector2(0.36, 0.48),
                    new THREE.Vector2(0.13, 0.58), new THREE.Vector2(0.12, 0.70), new THREE.Vector2(0.23, 0.88),
                    new THREE.Vector2(0.20, 1.05), new THREE.Vector2(0.08, 1.14), new THREE.Vector2(0, 1.16)
                ];
                bustGrp.add(new THREE.Mesh(new THREE.LatheGeometry(bustPts, 36), M.marble));
                // Sutil cresta nasal/facial para dar orientación clara al girar
                const nose = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.09, 8), M.marble);
                nose.rotation.x = Math.PI / 2; nose.position.set(0, 0.90, 0.22);
                bustGrp.add(nose);

                // Columna graduada vertical detrás + pinzas vernier horizontales + anillo escáner de perfil
                const vCol = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.32, 0.07), M.ruler); vCol.position.set(-0.68, 0.66, -0.10);
                const calL = new THREE.Group();
                const armL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.06), M.brass);
                const jawL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.06), M.p1); jawL.position.set(0.22, 0, 0);
                calL.add(armL, jawL);
                const calR = new THREE.Group();
                const armR = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.06), M.brass);
                const jawR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.06), M.p2); jawR.position.set(-0.22, 0, 0);
                calR.add(armR, jawR);

                const scanRingMat = new THREE.MeshStandardMaterial({ color: M.c1, emissive: M.c1, emissiveIntensity: 1.1, transparent: true, opacity: 0.72 });
                const scanRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.012, 10, 36), scanRingMat);
                scanRing.rotation.x = Math.PI / 2;

                // Atril de dibujo técnico con plano blueprint
                const easel = new THREE.Group(); easel.position.set(0.98, 0.42, 0.28); easel.rotation.set(-0.24, -0.46, 0);
                easel.add(craft.createBeveledPlaque(THREE, 0.60, 0.76, 0.05, 0.04, M.wood));
                const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.50, 0.64), M.blueprint); sheet.position.z = 0.04; easel.add(sheet);
                const legE1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.60, 8), M.wood); legE1.position.set(-0.18, -0.26, -0.14); legE1.rotation.x = 0.4;
                const legE2 = legE1.clone(); legE2.position.x = 0.18;
                easel.add(legE1, legE2);

                g.add(turntable, protFace, bustGrp, vCol, calL, calR, scanRing, easel);
                updateFn = (t) => {
                    bustGrp.rotation.y = t * 0.72 * freq;
                    const s01 = 0.5 + 0.5 * Math.sin(t * 1.25 + phase);
                    const sweepY = 0.24 + s01 * 0.90;
                    // Perfil exacto que se estrecha en el cuello y se ensancha en hombros/cabeza
                    const contourR = sweepY < 0.62 ? 0.40 : (sweepY < 0.80 ? 0.19 : 0.28);
                    calL.position.set(-(contourR + 0.24), sweepY, 0);
                    calR.position.set(contourR + 0.24, sweepY, 0);
                    scanRing.position.y = sweepY;
                    scanRing.scale.setScalar((contourR + 0.04) / 0.42);
                };
                break;
            }

            case 'cadena_causal': {
                // ALCANCE EXPLICATIVO: Cadena real Causa -> Mecanismo -> Efecto:
                // 5 fichas de dominó con puntos secuenciales (1 a 5) cayendo con aceleración gravitacional -> golpean interruptor de cuchilla de porcelana y latón -> chispa eléctrica + pulso viajando por cable de cobre -> foco Edison con filamento helicoidal de tungsteno y rosca torneada encendiéndose!
                const domTrack = craft.createBeveledPlaque(THREE, 2.58, 0.07, 0.58, 0.03, M.wood);
                domTrack.position.set(-0.18, 0.035, 0);
                g.add(domTrack);

                // Flechas doradas incrustadas en la pista indicando dirección causal
                for (let a = 0; a < 4; a++) {
                    const chev = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.10, 3), M.brass);
                    chev.rotation.z = -Math.PI / 2;
                    chev.position.set(-0.98 + a * 0.36, 0.075, 0.22);
                    g.add(chev);
                }

                const dominoes = [];
                const pipLayouts = [
                    [[0, 0]],
                    [[-0.05, 0.06], [0.05, -0.06]],
                    [[-0.05, 0.07], [0, 0], [0.05, -0.07]],
                    [[-0.05, 0.06], [0.05, 0.06], [-0.05, -0.06], [0.05, -0.06]],
                    [[-0.055, 0.065], [0.055, 0.065], [0, 0], [-0.055, -0.065], [0.055, -0.065]]
                ];
                for (let d = 0; d < 5; d++) {
                    const piv = new THREE.Group();
                    piv.position.set(-1.20 + d * 0.34, 0.07, 0);
                    const tile = craft.createBeveledPlaque(THREE, 0.075, 0.56, 0.30, 0.018, M.ivory);
                    tile.position.y = 0.28;
                    const divBar = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.022, 0.27), M.brass);
                    divBar.position.y = 0.28;
                    piv.add(tile, divBar);
                    // Puntos grabados exactos (1, 2, 3, 4, 5) en la mitad superior
                    pipLayouts[d].forEach(([pz, py]) => {
                        const pip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.10, 10), M.darkInk);
                        pip.rotation.z = Math.PI / 2;
                        pip.position.set(0, 0.42 + py, pz);
                        piv.add(pip);
                    });
                    // 1 punto base en la mitad inferior
                    const pipB = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.10, 10), M.crimson);
                    pipB.rotation.z = Math.PI / 2; pipB.position.set(0, 0.14, 0);
                    piv.add(pipB);
                    g.add(piv);
                    dominoes.push(piv);
                }

                // Interruptor de cuchilla de latón y porcelana + pinzas de contacto + chispa
                const swBase = craft.createBeveledPlaque(THREE, 0.36, 0.08, 0.38, 0.03, M.ivory); swBase.position.set(0.48, 0.11, 0);
                const clip1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.06), M.copper); clip1.position.set(0.58, 0.20, 0);
                const leverPiv = new THREE.Group(); leverPiv.position.set(0.44, 0.15, 0);
                const leverBlade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.36, 0.05), M.brass); leverBlade.position.y = 0.18;
                const leverKnob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 14), M.crimson); leverKnob.position.y = 0.38;
                leverPiv.add(leverBlade, leverKnob);
                const sparkSprite = new THREE.Sprite(new THREE.SpriteMaterial({
                    map: tex.createSoftGlowTexture('#ffffff', 'rgba(56,189,248,0)'),
                    blending: THREE.AdditiveBlending, transparent: true, opacity: 0.0, depthWrite: false
                }));
                sparkSprite.position.set(0.58, 0.24, 0); sparkSprite.scale.set(0.32, 0.32, 1);
                g.add(swBase, clip1, leverPiv, sparkSprite);

                // Cable de cobre conectando interruptor con zócalo + esfera de pulso eléctrico
                const wireCurve = new THREE.CatmullRomCurve3([
                    new THREE.Vector3(0.58, 0.13, 0.06),
                    new THREE.Vector3(0.84, 0.18, 0.14),
                    new THREE.Vector3(1.06, 0.14, 0.03)
                ]);
                g.add(new THREE.Mesh(new THREE.TubeGeometry(wireCurve, 20, 0.018, 10, false), M.copper));
                const pulseMat = new THREE.MeshBasicMaterial({ color: 0xfff08a, transparent: true, opacity: 0 });
                const pulseOrb = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), pulseMat);
                g.add(pulseOrb);

                // Foco Edison de alta precisión: zócalo porcelana + rosca E27 acanalada + bulbo LatheGeometry + tallo de vidrio + filamento helicoidal de tungsteno + PointLight + halo cálido
                const lampGrp = new THREE.Group(); lampGrp.position.set(1.16, 0.07, 0);
                const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.27, 0.12, 28), M.ivory); socket.position.y = 0.06;
                const screwCore = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.18, 24), M.brass); screwCore.position.y = 0.20;
                for (let tr = 0; tr < 4; tr++) {
                    const thread = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 8, 24), M.copper);
                    thread.rotation.x = Math.PI / 2; thread.position.y = 0.14 + tr * 0.04;
                    lampGrp.add(thread);
                }
                const bulbPts = [
                    new THREE.Vector2(0.13, 0.28), new THREE.Vector2(0.15, 0.42),
                    new THREE.Vector2(0.32, 0.64), new THREE.Vector2(0.32, 0.86),
                    new THREE.Vector2(0.19, 1.04), new THREE.Vector2(0.0, 1.09)
                ];
                const bulbGlass = new THREE.Mesh(new THREE.LatheGeometry(bulbPts, 32), M.glass);
                const glassStem = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.045, 0.34, 14), M.glass); glassStem.position.y = 0.44;
                const filMat = new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xffb703, emissiveIntensity: 0.35, roughness: 0.2 });
                const filament = craft.createCoiledSpring(THREE, 0.095, 0.22, 5, 0.014, filMat);
                filament.position.y = 0.72;
                const bulbLight = new THREE.PointLight(0xffcf56, 0.2, 5.0); bulbLight.position.y = 0.76;
                const bulbHalo = new THREE.Sprite(new THREE.SpriteMaterial({
                    map: tex.createSoftGlowTexture('#fff2b2', 'rgba(255,190,40,0)'),
                    blending: THREE.AdditiveBlending, transparent: true, opacity: 0.10, depthWrite: false
                }));
                bulbHalo.position.y = 0.74; bulbHalo.scale.set(0.85, 0.85, 1);
                lampGrp.add(socket, screwCore, bulbGlass, glassStem, filament, bulbLight, bulbHalo);
                g.add(lampGrp);

                updateFn = (t) => {
                    const cyc = (t * 0.22 * freq) % 1.0;
                    dominoes.forEach((dom, i) => {
                        const start = i * 0.088;
                        const resetStart = 0.86;
                        let fall = 0;
                        if (cyc >= start && cyc < resetStart) {
                            fall = craft.easeInQuad(craft.clamp01((cyc - start) / 0.11));
                        } else if (cyc >= resetStart) {
                            fall = 1 - craft.easeInOutCubic(craft.clamp01((cyc - resetStart) / 0.14));
                        }
                        dom.rotation.z = fall * (i === 4 ? -1.16 : -1.03);
                    });
                    // Palanca cerrándose con golpe seco al caer la 5ta ficha
                    let sw = 0;
                    if (cyc >= 0.43 && cyc < 0.86) sw = craft.easeOutCubic(craft.clamp01((cyc - 0.43) / 0.09));
                    else if (cyc >= 0.86) sw = 1 - craft.easeInOutCubic(craft.clamp01((cyc - 0.86) / 0.14));
                    leverPiv.rotation.z = 0.45 - sw * 1.15;

                    // Chispa breve en el instante exacto de cierre (0.50..0.58)
                    const spark = (cyc >= 0.49 && cyc <= 0.58) ? Math.sin(((cyc - 0.49) / 0.09) * Math.PI) : 0;
                    sparkSprite.material.opacity = spark * 0.95;
                    sparkSprite.scale.setScalar(0.20 + spark * 0.32);

                    // Pulso eléctrico recorriendo el cable (0.50..0.62)
                    if (cyc >= 0.50 && cyc <= 0.63) {
                        const pf = (cyc - 0.50) / 0.13;
                        const pt = wireCurve.getPoint(craft.clamp01(pf));
                        pulseOrb.position.copy(pt);
                        pulseMat.opacity = Math.sin(pf * Math.PI);
                    } else {
                        pulseMat.opacity = 0;
                    }

                    // Foco Edison iluminándose intensamente al llegar el pulso
                    let lit = 0;
                    if (cyc >= 0.57 && cyc < 0.86) lit = craft.easeOutCubic(craft.clamp01((cyc - 0.57) / 0.07));
                    else if (cyc >= 0.86) lit = 1 - craft.easeInOutCubic(craft.clamp01((cyc - 0.86) / 0.10));
                    filMat.emissiveIntensity = 0.25 + lit * 3.4;
                    bulbLight.intensity = 0.15 + lit * 2.8;
                    bulbHalo.material.opacity = 0.06 + lit * 0.88;
                    bulbHalo.scale.setScalar(0.65 + lit * 0.65);
                };
                break;
            }

            case 'cuaderno_hojeo': {
                // CUADERNO DE CAMPO CUALITATIVO: Tapa dura de cuero con esquineras de latón + 2 páginas arqueadas (PlaneGeometry curvado como estudioClasico.js) hojeándose suavemente + marcapáginas de seda + pluma fuente
                const deskPad = craft.createBeveledPlaque(THREE, 1.02, 0.08, 0.78, 0.04, M.wood); deskPad.position.y = 0.04;
                const bookG = new THREE.Group(); bookG.position.set(0, 0.10, 0); bookG.rotation.x = 0.16;
                const covL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.036, 0.62), M.leatherNavy); covL.position.set(-0.24, 0.01, 0); covL.rotation.z = -0.09;
                const covR = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.036, 0.62), M.leatherNavy); covR.position.set(0.24, 0.01, 0); covR.rotation.z = 0.09;
                const blkL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.065, 0.56), M.paper); blkL.position.set(-0.22, 0.055, 0); blkL.rotation.z = -0.09;
                const blkR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.065, 0.56), M.diag); blkR.position.set(0.22, 0.055, 0); blkR.rotation.z = 0.09;
                const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.01, 0.72), M.crimson); ribbon.position.set(0, 0.09, 0.06);
                const pg1 = craft.createCurvedPage(THREE, 0.40, 0.54, M.paper); pg1.position.set(0, 0.095, 0);
                const pg2 = craft.createCurvedPage(THREE, 0.40, 0.54, M.diag); pg2.position.set(0, 0.102, 0);
                // Pluma fuente descansando a un costado
                const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.56, 12), M.brass);
                pen.rotation.x = Math.PI / 2; pen.rotation.z = -0.22; pen.position.set(0.58, 0.06, 0.06);
                const nib = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.08, 8), M.steel); nib.rotation.x = Math.PI / 2; nib.position.set(0.52, 0.06, 0.36);
                bookG.add(covL, covR, blkL, blkR, ribbon, pg1, pg2);
                g.add(deskPad, bookG, pen, nib);
                updateFn = (t) => {
                    [pg1, pg2].forEach((pg, idx) => {
                        const cyc = ((t * 0.34 * freq + idx * 0.5 + phase) % 1.0);
                        const sm = craft.easeInOutCubic(Math.min(1, cyc * 1.45));
                        pg.rotation.z = 0.10 + sm * (Math.PI - 0.24);
                    });
                    ribbon.rotation.y = Math.sin(t * 1.6) * 0.07;
                };
                break;
            }

            case 'matraz_reactivo': {
                // ESTACIÓN DE REACTIVO DE LABORATORIO: Trípode de acero + rejilla + mechero de alcohol con flama parpadeante + matraz Erlenmeyer con líquido reactivo y burbujas ascendentes + frasco reactivo auxiliar
                const tripodRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 10, 26), M.iron);
                tripodRing.rotation.x = Math.PI / 2; tripodRing.position.y = 0.28;
                for (let l = 0; l < 3; l++) {
                    const a = (l / 3) * Math.PI * 2;
                    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.30, 8), M.steel);
                    leg.position.set(Math.cos(a) * 0.24, 0.14, Math.sin(a) * 0.24);
                    g.add(leg);
                }
                const burner = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.12, 18), M.copper); burner.position.y = 0.06;
                const flame = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.13, 14), new THREE.MeshBasicMaterial({ color: 0xffb703 })); flame.position.y = 0.18;

                const flGrp = new THREE.Group(); flGrp.position.y = 0.29;
                const pts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.26, 0), new THREE.Vector2(0.09, 0.42), new THREE.Vector2(0.09, 0.68), new THREE.Vector2(0.12, 0.70)];
                const glass = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), M.glass);
                const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.23, 0.22, 22), M.p2); liq.position.y = 0.12;
                const bubs = [];
                for (let b = 0; b < 4; b++) {
                    const bm = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), M.ivory);
                    flGrp.add(bm); bubs.push({ m: bm, off: b * 0.25 });
                }
                flGrp.add(glass, liq);
                g.add(tripodRing, burner, flame, flGrp);
                updateFn = (t) => {
                    liq.scale.y = 0.88 + Math.sin(t * 2.6 + phase) * 0.14;
                    flame.scale.set(0.9 + Math.sin(t * 14) * 0.12, 0.9 + Math.cos(t * 18) * 0.18, 0.9 + Math.sin(t * 12) * 0.12);
                    bubs.forEach((b, idx) => {
                        const ph = (t * 0.85 * freq + b.off) % 1.0;
                        b.m.position.set(Math.sin(t * 3 + idx * 1.7) * 0.06, 0.08 + ph * 0.44, Math.cos(t * 2.5 + idx) * 0.06);
                    });
                };
                break;
            }

            case 'prisma_sintesis':
            default: {
                // ASTROLABIO DE SÍNTESIS CLÁSICO (fallback / síntesis general de alto detalle)
                const pedPts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.36, 0), new THREE.Vector2(0.20, 0.12), new THREE.Vector2(0.08, 0.34), new THREE.Vector2(0, 0.36)];
                const ped = new THREE.Mesh(new THREE.LatheGeometry(pedPts, 28), M.brass);
                const ast = new THREE.Group(); ast.position.y = 0.86;
                const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.028, 14, 42), M.brass);
                const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.022, 12, 36), M.copper);
                const r3 = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.018, 10, 30), M.steel);
                const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), M.p3);
                ast.add(r1, r2, r3, gem);
                g.add(ped, ast);
                updateFn = (t) => {
                    r1.rotation.y = t * 0.6 * freq; r1.rotation.x = 0.35;
                    r2.rotation.x = t * 0.9 * freq; r2.rotation.z = 0.5;
                    r3.rotation.y = -t * 1.3 * freq;
                    gem.rotation.y = t * 1.6;
                };
                break;
            }
        }

        if (Array.isArray(actorSpec.pos) && actorSpec.pos.length === 3) {
            g.position.set(actorSpec.pos[0], actorSpec.pos[1], actorSpec.pos[2]);
        }
        if (typeof actorSpec.rotY === 'number') g.rotation.y = actorSpec.rotY;
        if (typeof actorSpec.scale === 'number') g.scale.setScalar(actorSpec.scale);

        return { group: g, update: updateFn };
    }

    global.ModularActorLibrary = { createActor };
})(window);
