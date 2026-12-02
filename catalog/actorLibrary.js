/**
 * catalog/actorLibrary.js
 * ============================================================================
 * Biblioteca PBR de Actores 3D Esculpidos de Alto Detalle (Three.js):
 * - Geometrías torneadas (LatheGeometry), brazos curvos (TubeGeometry),
 *   cristales físicos (MeshPhysicalMaterial), reflejos PMREM de estudio y
 *   micro-animaciones orgánicas en cada sub-pieza conforme a la Idea Principal.
 * ============================================================================
 */
(function (global) {
    'use strict';

    function makePalette(THREE, tex, palColors) {
        const c1 = new THREE.Color((palColors && palColors[0]) || '#38bdf8');
        const c2 = new THREE.Color((palColors && palColors[1]) || '#10b981');
        const c3 = new THREE.Color((palColors && palColors[2]) || '#f5b316');
        return {
            c1, c2, c3,
            p1: new THREE.MeshStandardMaterial({ color: c1, emissive: c1, emissiveIntensity: 0.20, roughness: 0.30, metalness: 0.38 }),
            p2: new THREE.MeshStandardMaterial({ color: c2, emissive: c2, emissiveIntensity: 0.20, roughness: 0.30, metalness: 0.38 }),
            p3: new THREE.MeshStandardMaterial({ color: c3, emissive: c3, emissiveIntensity: 0.24, roughness: 0.28, metalness: 0.45 }),
            brass: new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#eab308'), color: 0xfacc15, roughness: 0.24, metalness: 0.68 }),
            steel: new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#cbd5e1'), color: 0xe2e8f0, roughness: 0.24, metalness: 0.65 }),
            slate: new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#475569'), color: 0x475569, roughness: 0.38, metalness: 0.36 }),
            wood: new THREE.MeshStandardMaterial({ map: tex.createWoodTexture('#8a5a36', '#543219'), roughness: 0.46, metalness: 0.08 }),
            paper: new THREE.MeshStandardMaterial({ map: tex.createParchmentTexture('script'), roughness: 0.84, side: THREE.DoubleSide }),
            diag: new THREE.MeshStandardMaterial({ map: tex.createParchmentTexture('diagram'), roughness: 0.80, side: THREE.DoubleSide }),
            glass: new THREE.MeshPhysicalMaterial({ color: 0xe0f7ff, transparent: true, opacity: 0.38, roughness: 0.06, metalness: 0.10 })
        };
    }

    function createActor(THREE, tex, actorSpec, palColors) {
        const M = makePalette(THREE, tex, palColors);
        const g = new THREE.Group();
        const tipo = actorSpec.tipo || 'prisma_sintesis';
        const freq = Number(actorSpec.frecuencia || 1.4);
        const phase = Number(actorSpec.fase || 0);
        const amp = Number(actorSpec.amplitud || 0.05);
        let updateFn = (t) => {
            g.position.y = (actorSpec.pos ? actorSpec.pos[1] : -0.46) + Math.sin(t * freq + phase) * amp;
        };

        switch (tipo) {
            case 'brujula_temario': {
                // Pedestal torneado (LatheGeometry) + Brújula cartográfica con rosa de los vientos y cristal + 4 tableros enmarcados con arcos de latón
                const pedPts = [
                    new THREE.Vector2(0.0, 0.0), new THREE.Vector2(0.36, 0.0),
                    new THREE.Vector2(0.32, 0.08), new THREE.Vector2(0.20, 0.16),
                    new THREE.Vector2(0.16, 0.48), new THREE.Vector2(0.26, 0.56), new THREE.Vector2(0.0, 0.56)
                ];
                const colBase = new THREE.Mesh(new THREE.LatheGeometry(pedPts, 32), M.brass);

                const dialGroup = new THREE.Group();
                dialGroup.position.set(0, 0.88, 0);
                dialGroup.rotation.x = 0.70;
                const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.50, 0.12, 36), M.brass);
                const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 14, 36), M.steel);
                innerRing.rotation.x = Math.PI / 2; innerRing.position.y = 0.06;
                const face = new THREE.Mesh(
                    new THREE.CircleGeometry(0.42, 36),
                    new THREE.MeshStandardMaterial({ map: tex.createCompassRoseTexture ? tex.createCompassRoseTexture() : tex.createClockFaceTexture(), roughness: 0.34 })
                );
                face.rotation.x = -Math.PI / 2; face.position.y = 0.064;
                const glassDome = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.025, 32), M.glass);
                glassDome.position.y = 0.11;

                const needle = new THREE.Group(); needle.position.y = 0.09;
                const nN = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.36, 4), M.p1); nN.rotation.z = -Math.PI / 2; nN.position.x = 0.16;
                const nS = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.36, 4), M.p3); nS.rotation.z = Math.PI / 2; nS.position.x = -0.16;
                const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.05, 16), M.brass);
                needle.add(nN, nS, cap);
                dialGroup.add(bezel, innerRing, face, needle, glassDome);

                const boards = [];
                const dirs = [[-1.12, 0.44, 0.18, 0.36], [1.12, 0.44, 0.18, -0.36], [-0.58, 0.54, -0.84, 0.20], [0.58, 0.54, -0.84, -0.20]];
                dirs.forEach(([x, y, z, ry], i) => {
                    const archCurve = new THREE.CatmullRomCurve3([
                        new THREE.Vector3(0, 0.26, 0),
                        new THREE.Vector3(x * 0.5, 0.14, z * 0.5),
                        new THREE.Vector3(x, y * 0.7, z)
                    ]);
                    g.add(new THREE.Mesh(new THREE.TubeGeometry(archCurve, 16, 0.024, 10, false), M.brass));

                    const boardGrp = new THREE.Group();
                    boardGrp.position.set(x, y + 0.24, z);
                    boardGrp.rotation.y = ry;
                    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.50, 0.065), i % 2 === 0 ? M.wood : M.slate);
                    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.42), i % 2 === 0 ? M.paper : M.diag);
                    sheet.position.z = 0.036;
                    const header = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.055, 0.085), i % 2 === 0 ? M.p1 : M.p2);
                    header.position.y = 0.25;
                    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.08, 12), M.brass);
                    pin.rotation.x = Math.PI / 2; pin.position.set(0, 0.25, 0.04);
                    boardGrp.add(frame, sheet, header, pin);
                    g.add(boardGrp);
                    boards.push({ m: boardGrp, baseY: y + 0.24, ph: i * 0.95 + phase });
                });
                g.add(colBase, dialGroup);
                updateFn = (t) => {
                    needle.rotation.y = t * 0.95 * freq + Math.sin(t * 2.0) * 0.25;
                    dialGroup.position.y = 0.88 + Math.sin(t * 1.4) * 0.04;
                    boards.forEach((b) => {
                        b.m.position.y = b.baseY + Math.sin(t * 1.8 + b.ph) * 0.08;
                        b.m.rotation.z = Math.sin(t * 1.2 + b.ph) * 0.045;
                    });
                };
                break;
            }

            case 'arbol_taxonomico': {
                // Tronco curvo orgánico (TubeGeometry) + 2 ramas principales + 4 bifurcaciones con placas y cristales taxonómicos
                const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.38, 0.14, 24), M.brass); ped.position.y = 0.07;
                const trunkCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.12, 0), new THREE.Vector3(0.04, 0.42, 0.02), new THREE.Vector3(0, 0.72, 0)]);
                const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 18, 0.085, 14, false), M.wood);
                const brL = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.68, 0), new THREE.Vector3(-0.34, 0.86, 0.04), new THREE.Vector3(-0.76, 1.04, 0.14)]), 16, 0.048, 12, false), M.brass);
                const brR = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.68, 0), new THREE.Vector3(0.34, 0.86, -0.04), new THREE.Vector3(0.76, 1.04, 0.14)]), 16, 0.048, 12, false), M.brass);
                const nodes = [];
                [[-0.86, 1.12, 0.16, M.p1], [-0.36, 1.26, -0.14, M.p2], [0.36, 1.26, -0.14, M.p3], [0.86, 1.12, 0.16, M.brass]].forEach(([x, y, z, mat], i) => {
                    const ndGrp = new THREE.Group();
                    ndGrp.position.set(x, y, z);
                    const gem = new THREE.Mesh(i % 2 === 0 ? new THREE.OctahedronGeometry(0.20, 0) : new THREE.DodecahedronGeometry(0.18, 0), mat);
                    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 10, 24), M.steel);
                    ndGrp.add(gem, ring);
                    g.add(ndGrp); nodes.push({ m: ndGrp, ring, y, ph: i * 0.85 + phase });
                });
                g.add(ped, trunk, brL, brR);
                updateFn = (t) => {
                    nodes.forEach((n) => {
                        n.m.rotation.y = t * 0.95 + n.ph;
                        n.ring.rotation.x = t * 1.3 + n.ph;
                        n.m.position.y = n.y + Math.sin(t * freq + n.ph) * 0.08;
                    });
                };
                break;
            }

            case 'carrusel_4_estaciones': {
                // Eje torneado + 4 brazos curvos con 4 instrumentos reales: Lupa, Bombilla de Hipótesis, Matraz Erlenmeyer y Sello Check
                const hubPts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.30, 0), new THREE.Vector2(0.18, 0.14), new THREE.Vector2(0.15, 0.88), new THREE.Vector2(0.22, 0.96), new THREE.Vector2(0, 0.96)];
                const hub = new THREE.Mesh(new THREE.LatheGeometry(hubPts, 28), M.steel);
                const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.20, 0), M.brass); crown.position.y = 1.12;
                const armX = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.055, 0.08), M.brass); armX.position.y = 0.38;
                const armZ = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.055, 1.86), M.brass); armZ.position.y = 0.38;

                // Estación 1: Lupa de Observación
                const st1 = new THREE.Group(); st1.position.set(0, 0.64, 0.92);
                st1.add(new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 12, 24), M.brass));
                const l1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.025, 22), M.glass); l1.rotation.x = Math.PI / 2; st1.add(l1);

                // Estación 2: Bombilla de Hipótesis (LatheGeometry + casquillo)
                const st2 = new THREE.Group(); st2.position.set(0.92, 0.62, 0);
                const bulbPts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.08, 0), new THREE.Vector2(0.08, 0.10), new THREE.Vector2(0.17, 0.24), new THREE.Vector2(0.14, 0.36), new THREE.Vector2(0, 0.40)];
                st2.add(new THREE.Mesh(new THREE.LatheGeometry(bulbPts, 20), M.p3));
                const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.10, 16), M.steel); screw.position.y = -0.04; st2.add(screw);

                // Estación 3: Matraz Erlenmeyer (LatheGeometry + líquido)
                const st3 = new THREE.Group(); st3.position.set(0, 0.44, -0.92);
                const flPts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.22, 0), new THREE.Vector2(0.07, 0.34), new THREE.Vector2(0.07, 0.52)];
                st3.add(new THREE.Mesh(new THREE.LatheGeometry(flPts, 22), M.glass));
                const liq3 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.19, 0.16, 18), M.p2); liq3.position.y = 0.09; st3.add(liq3);

                // Estación 4: Escudo de Conclusión con Check 3D
                const st4 = new THREE.Group(); st4.position.set(-0.92, 0.64, 0);
                st4.add(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.10), M.p1));
                const ck1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.14), M.brass); ck1.position.set(-0.05, -0.02, 0); ck1.rotation.z = -0.75;
                const ck2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.14), M.brass); ck2.position.set(0.06, 0.04, 0); ck2.rotation.z = 0.78;
                st4.add(ck1, ck2);

                g.add(hub, crown, armX, armZ, st1, st2, st3, st4);
                const sts = [st1, st2, st3, st4];
                updateFn = (t) => {
                    g.rotation.y = t * 0.55 * freq;
                    crown.rotation.y = -t * 1.4;
                    sts.forEach((s, i) => { s.position.y = (i === 2 ? 0.44 : 0.64) + Math.sin(t * 2.1 + i * 1.4) * 0.08; });
                };
                break;
            }

            case 'microscopio_optico': {
                // Microscopio binocular de precisión con brazo curvo, perillas coaxiales, pinzas de platina y oculares dobles
                const base = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.12, 0.68), M.slate); base.position.y = 0.06;
                const cond = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.08, 22), M.p3); cond.position.set(0.08, 0.15, 0);
                const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.28, 0.12, 0), new THREE.Vector3(-0.48, 0.56, 0), new THREE.Vector3(-0.38, 1.00, 0), new THREE.Vector3(0.02, 1.14, 0)]);
                const arm = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.072, 16, false), M.steel);
                const knobBig = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.38, 22), M.brass); knobBig.rotation.x = Math.PI / 2; knobBig.position.set(-0.44, 0.56, 0);
                const knobSm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.46, 18), M.steel); knobSm.rotation.x = Math.PI / 2; knobSm.position.set(-0.44, 0.56, 0);

                const stage = new THREE.Group(); stage.position.set(0.08, 0.48, 0);
                stage.add(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.54), M.slate));
                const slide = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.024, 0.16), M.p2); slide.position.y = 0.036;
                const clip1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.014, 0.035), M.steel); clip1.position.set(-0.14, 0.045, 0.11);
                const clip2 = clip1.clone(); clip2.position.set(0.14, 0.045, -0.11);
                stage.add(slide, clip1, clip2);

                const eyeL = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.36, 18), M.brass); eyeL.position.set(0.14, 1.26, 0.07); eyeL.rotation.z = -0.28;
                const eyeR = eyeL.clone(); eyeR.position.z = -0.07;

                const rev = new THREE.Group(); rev.position.set(0.08, 0.94, 0);
                rev.add(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 22), M.brass));
                [0, 2.09, 4.18].forEach((a, i) => {
                    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.046, 0.22 + i * 0.035, 16), i === 0 ? M.p1 : M.steel);
                    lens.position.set(Math.cos(a) * 0.10, -0.12, Math.sin(a) * 0.10); rev.add(lens);
                });
                const beam = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.42, 20, 1, true), M.glass); beam.position.set(0.08, 0.72, 0);
                g.add(base, cond, arm, knobBig, knobSm, stage, eyeL, eyeR, rev, beam);
                updateFn = (t) => {
                    knobBig.rotation.y = t * 1.4; knobSm.rotation.y = -t * 2.2;
                    rev.rotation.y = t * 0.9 * freq;
                    stage.position.y = 0.48 + Math.sin(t * 1.8 + phase) * 0.07;
                };
                break;
            }

            case 'lupa_optica': {
                const folder = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.08, 0.86), M.wood); folder.position.set(0.42, 0.04, 0.06); folder.rotation.y = -0.18;
                const page = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.05, 0.76), M.paper); page.position.set(0.42, 0.09, 0.06); page.rotation.y = -0.18;
                const sampleA = new THREE.Mesh(new THREE.DodecahedronGeometry(0.20, 0), M.p1); sampleA.position.set(-0.74, 0.22, 0.14);
                const sampleB = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.34, 20), M.p2); sampleB.position.set(-0.26, 0.18, -0.16);
                const loupePivot = new THREE.Group(); loupePivot.position.set(0, 0.96, 0.08);
                const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.052, 16, 36), M.brass);
                const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.04, 32), M.glass); lens.rotation.x = Math.PI / 2;
                const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.12, 16), M.brass); ferrule.position.y = -0.44;
                const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.068, 0.46, 16), M.wood); handle.position.y = -0.70;
                const beam = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.64, 24, 1, true), M.glass); beam.position.set(0, -0.34, -0.06);
                loupePivot.add(rim, lens, ferrule, handle, beam); loupePivot.rotation.z = -0.32;
                g.add(folder, page, sampleA, sampleB, loupePivot);
                updateFn = (t) => {
                    loupePivot.position.x = Math.sin(t * freq + phase) * 0.66;
                    loupePivot.rotation.y = Math.sin(t * 1.4 + phase) * 0.28;
                    sampleA.rotation.y = t * 0.9;
                };
                break;
            }

            case 'engranajes_sincronizados': {
                const mkG = (r, teeth, mat) => {
                    const gg = new THREE.Group();
                    const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.11, 24), mat); d.rotation.x = Math.PI / 2; gg.add(d);
                    const axle = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.26, r * 0.26, 0.16, 16), M.slate); axle.rotation.x = Math.PI / 2; gg.add(axle);
                    for (let k = 0; k < teeth; k++) {
                        const a = (k / teeth) * Math.PI * 2;
                        const tm = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.12, 0.10), mat);
                        tm.position.set(Math.cos(a) * (r + 0.05), Math.sin(a) * (r + 0.05), 0); tm.rotation.z = a + Math.PI / 2; gg.add(tm);
                    }
                    return gg;
                };
                const g1 = mkG(0.34, 12, M.steel); g1.position.set(-0.78, 0.48, 0);
                const g2 = mkG(0.24, 8, M.brass); g2.position.set(-0.24, 0.86, 0);
                const rail1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.32, 12), M.steel); rail1.rotation.z = Math.PI / 2; rail1.position.set(0.56, 0.96, 0.08);
                const rail2 = rail1.clone(); rail2.position.z = -0.08;
                const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.28), M.p3); head.position.set(0.56, 0.88, 0);
                const blks = [];
                [0.14, 0.56, 0.98].forEach((bx, i) => {
                    const b = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.50, 0.28), i === 1 ? M.p2 : M.p1);
                    b.position.set(bx, 0.28, 0); g.add(b); blks.push({ m: b, ph: i * 1.1 });
                });
                g.add(g1, g2, rail1, rail2, head);
                updateFn = (t) => {
                    g1.rotation.z = t * 0.85 * freq; g2.rotation.z = -t * 0.85 * freq * 1.5;
                    head.position.x = 0.56 + Math.sin(t * 1.5) * 0.44;
                    blks.forEach((b) => { b.m.position.y = 0.28 + Math.sin(t * 2.0 + b.ph) * 0.12; });
                };
                break;
            }

            case 'histograma_barras': {
                const hs = [0.42, 0.64, 0.88, 1.10, 1.30];
                const bars = [];
                const axisX = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.05, 0.08), M.brass); axisX.position.set(0, 0.03, 0.24);
                const axisY = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.40, 0.08), M.brass); axisY.position.set(-0.98, 0.70, 0.24);
                g.add(axisX, axisY);
                hs.forEach((h, i) => {
                    const geom = new THREE.BoxGeometry(0.22, h, 0.22); geom.translate(0, h / 2, 0);
                    const b = new THREE.Mesh(geom, i % 2 === 0 ? M.p1 : M.p2);
                    b.position.set(-0.72 + i * 0.36, 0.04, 0);
                    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.24), M.brass); cap.position.y = h;
                    b.add(cap);
                    g.add(b); bars.push({ m: b, ph: i * 0.55 + phase });
                });
                const pts = hs.map((h, i) => new THREE.Vector3(-0.72 + i * 0.36, h + 0.18, 0.18));
                const trend = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.03, 12, false), M.brass);
                g.add(trend);
                updateFn = (t) => {
                    bars.forEach((b) => { b.m.scale.y = 0.80 + (0.5 + 0.5 * Math.sin(t * freq + b.ph)) * 0.34; });
                    trend.position.y = Math.sin(t * 1.4) * 0.04;
                };
                break;
            }

            case 'microfono_ondas': {
                // Micrófono condensador vintage con suspensión (shock mount) + 9 barras de voz
                const mBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.07, 22), M.slate); mBase.position.set(-0.54, 0.035, 0.12);
                const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.76, 14), M.brass); stand.position.set(-0.54, 0.42, 0.12);
                const mount = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.02, 10, 24), M.steel); mount.position.set(-0.54, 0.88, 0.12);
                const headPts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.08, 0), new THREE.Vector2(0.11, 0.08), new THREE.Vector2(0.11, 0.26), new THREE.Vector2(0.06, 0.34), new THREE.Vector2(0, 0.36)];
                const head = new THREE.Mesh(new THREE.LatheGeometry(headPts, 24), M.p3); head.position.set(-0.54, 0.72, 0.12);
                const waves = [];
                for (let i = 0; i < 9; i++) {
                    const w = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.38, 0.08), i % 2 === 0 ? M.p2 : M.p1);
                    w.position.set(-0.18 + i * 0.15, 0.46, -0.14); g.add(w); waves.push({ m: w, ph: i * 0.5 + phase });
                }
                g.add(mBase, stand, mount, head);
                updateFn = (t) => {
                    head.rotation.y = Math.sin(t * 1.3 + phase) * 0.25;
                    waves.forEach((w) => { w.m.scale.y = 0.42 + (0.5 + 0.5 * Math.sin(t * 3.5 + w.ph)) * 1.4; });
                };
                break;
            }

            case 'balanza_clasica': {
                const colPts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.32, 0), new THREE.Vector2(0.22, 0.10), new THREE.Vector2(0.06, 0.20), new THREE.Vector2(0.05, 1.14), new THREE.Vector2(0.10, 1.24), new THREE.Vector2(0, 1.32)];
                const pil = new THREE.Mesh(new THREE.LatheGeometry(colPts, 24), M.brass);
                const beam = new THREE.Group(); beam.position.y = 1.18;
                const bar = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.06, 0.075), M.brass);
                const bowlPts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.24, 0.02), new THREE.Vector2(0.34, 0.10), new THREE.Vector2(0.32, 0.11), new THREE.Vector2(0, 0.03)];
                const pL = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 24), M.p1); pL.position.set(-0.82, -0.50, 0);
                const pR = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 24), M.p2); pR.position.set(0.82, -0.50, 0);
                [-0.82, 0.82].forEach((px) => {
                    for (let c = 0; c < 3; c++) {
                        const a = (c / 3) * Math.PI * 2;
                        const chCurve = new THREE.LineCurve3(new THREE.Vector3(px, 0, 0), new THREE.Vector3(px + Math.cos(a) * 0.30, -0.42, Math.sin(a) * 0.30));
                        beam.add(new THREE.Mesh(new THREE.TubeGeometry(chCurve, 4, 0.008, 6, false), M.steel));
                    }
                });
                const miniB1 = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.18, 0.10), M.p3); miniB1.position.set(-0.90, -0.36, 0);
                const miniB2 = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.28, 0.10), M.steel); miniB2.position.set(-0.74, -0.31, 0);
                const miniBook = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.10, 0.24), M.paper); miniBook.position.set(0.82, -0.38, 0);
                beam.add(bar, pL, pR, miniB1, miniB2, miniBook); g.add(pil, beam);
                updateFn = (t) => { beam.rotation.z = Math.sin(t * freq + phase) * 0.20; };
                break;
            }

            case 'embudo_deductivo': {
                // Soporte de laboratorio con aro de latón, embudo de vidrio real (LatheGeometry), gotas doradas cayendo y 4 frascos de vidrio llenándose
                const standRod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 1.38, 16), M.steel);
                standRod.position.set(-0.78, 0.69, -0.14);
                const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.14), M.brass);
                clamp.position.set(-0.78, 0.96, -0.14);
                const clampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.78, 12), M.steel);
                clampArm.rotation.z = Math.PI / 2; clampArm.position.set(-0.39, 0.96, -0.06);
                const supportRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.028, 12, 32), M.brass);
                supportRing.rotation.x = Math.PI / 2; supportRing.position.set(0, 0.96, 0);

                // Gran esfera dorada "General" arriba del embudo
                const generalOrb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 20), M.brass);
                generalOrb.position.set(0, 1.44, 0);

                // Embudo de vidrio realista con borde de latón
                const fnPts = [new THREE.Vector2(0.09, 0.44), new THREE.Vector2(0.11, 0.64), new THREE.Vector2(0.56, 1.18), new THREE.Vector2(0.60, 1.20)];
                const funnel = new THREE.Mesh(new THREE.LatheGeometry(fnPts, 32), M.glass);
                const rimTop = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.026, 12, 36), M.brass);
                rimTop.rotation.x = Math.PI / 2; rimTop.position.y = 1.19;

                // 3 Gotas doradas descendiendo por el cuello del embudo
                const drops = [];
                for (let d = 0; d < 3; d++) {
                    const dr = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 14), M.p3);
                    g.add(dr); drops.push({ m: dr, off: d * 0.33 });
                }

                // Gradilla de madera con 4 frascos de vidrio ("Casos Particulares") llenándose
                const rack = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.08, 0.42), M.wood);
                rack.position.set(0, 0.04, 0.06);
                const vials = [];
                [-0.60, -0.20, 0.20, 0.60].forEach((vx, i) => {
                    const vg = new THREE.Group(); vg.position.set(vx, 0.08, 0.06);
                    const vGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 20), M.glass);
                    vGlass.position.y = 0.17;
                    const vCap = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 8, 20), M.brass);
                    vCap.rotation.x = Math.PI / 2; vCap.position.y = 0.34;
                    const liqGeom = new THREE.CylinderGeometry(0.092, 0.092, 0.24, 18);
                    liqGeom.translate(0, 0.12, 0);
                    const liq = new THREE.Mesh(liqGeom, i % 2 === 0 ? M.p1 : M.p2);
                    liq.position.y = 0.01;
                    vg.add(vGlass, vCap, liq);
                    g.add(vg); vials.push({ liq, ph: i * 0.75 });
                });
                g.add(standRod, clamp, clampArm, supportRing, generalOrb, funnel, rimTop, rack);
                updateFn = (t) => {
                    generalOrb.position.y = 1.44 + Math.sin(t * 1.6) * 0.05;
                    generalOrb.rotation.y = t * 0.9;
                    drops.forEach((d) => { const ph = (t * 0.68 * freq + d.off) % 1.0; d.m.position.y = 1.18 - ph * 0.86; });
                    vials.forEach((v) => { v.liq.scale.y = 0.45 + (0.5 + 0.5 * Math.sin(t * 1.9 + v.ph)) * 0.72; });
                };
                break;
            }

            case 'cubo_descomposicion': {
                // Caja mecánica de relojería / rompecabezas analítico abriéndose en vista explosionada con engranes internos y 2 lupas laterales
                const grp = new THREE.Group(); grp.position.y = 0.76;
                // Mecanismo interno expuesto: resorte espiral de latón + 2 engranes girando en el núcleo
                const springPts = [];
                for (let s = 0; s <= 40; s++) {
                    const a = (s / 40) * Math.PI * 5;
                    const r = 0.05 + (s / 40) * 0.18;
                    springPts.push(new THREE.Vector3(Math.cos(a) * r, (s / 40 - 0.5) * 0.12, Math.sin(a) * r));
                }
                const spring = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(springPts), 48, 0.014, 8, false), M.brass);
                const coreGear = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.032, 12, 24), M.steel);
                const coreHub = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), M.p3);
                grp.add(spring, coreGear, coreHub);

                // 6 Paneles esculpidos con marco de madera, remaches de latón y pestañas de rompecabezas separándose en vista explosionada
                const panels = [];
                const faces = [
                    [1, 0, 0, 0, Math.PI / 2], [-1, 0, 0, 0, -Math.PI / 2],
                    [0, 1, 0, -Math.PI / 2, 0], [0, -1, 0, Math.PI / 2, 0],
                    [0, 0, 1, 0, 0], [0, 0, -1, 0, Math.PI]
                ];
                faces.forEach(([dx, dy, dz, rx, ry], i) => {
                    const pg = new THREE.Group();
                    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.055), i % 2 === 0 ? M.wood : M.slate);
                    const inlay = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.068), i % 3 === 0 ? M.p1 : (i % 3 === 1 ? M.p2 : M.paper));
                    pg.add(plate, inlay);
                    // 4 Remaches de latón en las esquinas de cada pieza
                    [[-0.19, 0.19], [0.19, 0.19], [-0.19, -0.19], [0.19, -0.19]].forEach(([cx, cy]) => {
                        const rv = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.08, 10), M.brass);
                        rv.rotation.x = Math.PI / 2; rv.position.set(cx, cy, 0); pg.add(rv);
                    });
                    pg.rotation.set(rx, ry, 0);
                    grp.add(pg);
                    panels.push({ m: pg, dx, dy, dz, ph: i * 0.55 + phase });
                });

                // 2 Lupas articuladas sobre soportes de latón inspeccionando las piezas separadas
                const loupes = [];
                [-1.12, 1.12].forEach((px, idx) => {
                    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.045, 0.72, 14), M.brass); st.position.set(px, 0.36, 0.10);
                    const lp = new THREE.Group(); lp.position.set(px * 0.92, 0.74, 0.10);
                    lp.add(new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.028, 12, 24), M.brass));
                    const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.024, 22), M.glass); lg.rotation.x = Math.PI / 2; lp.add(lg);
                    lp.rotation.y = px < 0 ? 0.55 : -0.55;
                    g.add(st, lp); loupes.push({ m: lp, baseRy: lp.rotation.y, idx });
                });
                g.add(grp);
                updateFn = (t) => {
                    grp.rotation.y = t * 0.42 * freq;
                    coreGear.rotation.z = t * 1.6; coreGear.rotation.x = t * 0.9;
                    spring.rotation.y = -t * 1.2; coreHub.rotation.y = -t * 1.8;
                    panels.forEach((p) => {
                        const dist = 0.28 + (0.5 + 0.5 * Math.sin(t * 1.35 + p.ph)) * 0.30;
                        p.m.position.set(p.dx * dist, p.dy * dist, p.dz * dist);
                    });
                    loupes.forEach((l) => { l.m.rotation.y = l.baseRy + Math.sin(t * 1.5 + l.idx) * 0.22; });
                };
                break;
            }

            case 'torre_niveles': {
                // Faro / Observatorio Arquitectónico de 4 Niveles de Profundidad con barandales de latón, escalera espiral y linterna Fresnel giratoria
                const lvls = [];
                for (let i = 0; i < 4; i++) {
                    const r = 0.74 - i * 0.13;
                    const y = 0.14 + i * 0.28;
                    const tier = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.03, r, 0.24, 16), i % 2 === 0 ? M.slate : M.wood);
                    tier.position.y = y;
                    const balcony = new THREE.Mesh(new THREE.TorusGeometry(r + 0.04, 0.022, 10, 24), M.brass);
                    balcony.rotation.x = Math.PI / 2; balcony.position.y = y + 0.11;
                    g.add(tier, balcony); lvls.push(tier);
                }
                // Escalera espiral externa de latón rodeando los 4 niveles
                const stairPts = [];
                for (let s = 0; s <= 32; s++) {
                    const frac = s / 32;
                    const a = frac * Math.PI * 2.5;
                    const r = 0.78 - frac * 0.40;
                    stairPts.push(new THREE.Vector3(Math.cos(a) * r, 0.08 + frac * 1.05, Math.sin(a) * r));
                }
                g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(stairPts), 44, 0.024, 10, false), M.brass));

                // Elevador vertical con regla graduada y góndola de profundidad
                const railL = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.24, 12), M.steel); railL.position.set(-0.94, 0.62, 0.10);
                const railR = railL.clone(); railR.position.set(-0.94, 0.62, -0.10);
                const gondola = new THREE.Group(); gondola.position.set(-0.94, 0.50, 0);
                gondola.add(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.20, 0.24), M.brass));
                const ptr = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.20, 6), M.p3); ptr.rotation.z = -Math.PI / 2; ptr.position.x = 0.16; gondola.add(ptr);

                // Linterna Fresnel giratoria en la cima proyectando haz de luz
                const lantern = new THREE.Group(); lantern.position.y = 1.24;
                lantern.add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.24, 20), M.glass));
                const roof = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.20, 18), M.brass); roof.position.y = 0.22; lantern.add(roof);
                const beam = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.92, 18, 1, true), M.glass);
                beam.rotation.z = Math.PI / 2; beam.position.x = 0.56; lantern.add(beam);

                g.add(railL, railR, gondola, lantern);
                updateFn = (t) => {
                    gondola.position.y = 0.58 + Math.sin(t * freq + phase) * 0.44;
                    lantern.rotation.y = t * 1.4;
                };
                break;
            }

            case 'telescopio_explorador': {
                // Telescopio refractor clásico de latón y caoba sobre trípode articulado + buscador óptico + cristales de descubrimiento
                const tripodGrp = new THREE.Group();
                tripodGrp.position.set(-0.34, 0, 0);
                for (let l = 0; l < 3; l++) {
                    const ang = (l / 3) * Math.PI * 2 + 0.4;
                    const legPiv = new THREE.Group();
                    legPiv.position.set(0, 0.78, 0);
                    legPiv.rotation.y = ang;
                    const legWood = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.020, 0.84, 12), M.wood);
                    legWood.position.set(0.20, -0.39, 0);
                    legWood.rotation.z = 0.44;
                    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.012, 0.09, 10), M.brass);
                    ferrule.position.set(0.36, -0.74, 0);
                    ferrule.rotation.z = 0.44;
                    legPiv.add(legWood, ferrule);
                    tripodGrp.add(legPiv);
                }
                const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.12, 18), M.brass);
                hub.position.y = 0.78;
                const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.024, 10, 20, Math.PI), M.steel);
                yoke.rotation.z = Math.PI; yoke.position.y = 0.90;
                tripodGrp.add(hub, yoke);

                // Tubo refractor torneado (LatheGeometry) con parasol, lente objetivo, enfocador y mira buscadora
                const scopePiv = new THREE.Group();
                scopePiv.position.set(-0.34, 0.94, 0);
                const tubePts = [
                    new THREE.Vector2(0.032, -0.58), new THREE.Vector2(0.048, -0.44),
                    new THREE.Vector2(0.068, -0.15), new THREE.Vector2(0.088, 0.28),
                    new THREE.Vector2(0.108, 0.46), new THREE.Vector2(0.114, 0.62), new THREE.Vector2(0.096, 0.62)
                ];
                const tubeMesh = new THREE.Mesh(new THREE.LatheGeometry(tubePts, 28), M.brass);
                tubeMesh.rotation.z = -Math.PI / 2;
                const bodySleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.064, 0.56, 24), M.p1);
                bodySleeve.rotation.z = -Math.PI / 2; bodySleeve.position.x = 0.04;
                const objLens = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.03, 24), M.glass);
                objLens.rotation.z = -Math.PI / 2; objLens.position.x = 0.58;
                const finder = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 0.36, 14), M.brass);
                finder.rotation.z = -Math.PI / 2; finder.position.set(0.06, 0.12, 0);
                const focusKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.14, 14), M.brass);
                focusKnob.rotation.x = Math.PI / 2; focusKnob.position.set(-0.42, -0.02, 0);
                const beamMat = new THREE.MeshStandardMaterial({
                    color: p3Hex, emissive: p3Hex, emissiveIntensity: 0.45,
                    transparent: true, opacity: 0.16, roughness: 0.2, side: THREE.DoubleSide, depthWrite: false
                });
                const searchBeam = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.18, 20, 1, true), beamMat);
                searchBeam.rotation.z = Math.PI / 2; searchBeam.position.set(1.18, 0, 0);
                scopePiv.add(tubeMesh, bodySleeve, objLens, finder, focusKnob, searchBeam);

                // 3 Cristales de descubrimiento en el horizonte que el telescopio explora
                const crystals = [];
                const crysPos = [[0.92, 0.34, -0.34], [1.06, 0.56, 0.02], [0.88, 0.28, 0.36]];
                for (let c = 0; c < 3; c++) {
                    const [cx, cy, cz] = crysPos[c];
                    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), M.slate);
                    rock.scale.set(1.2, 0.55, 1.1); rock.position.set(cx, 0.08, cz);
                    const crysMat = new THREE.MeshStandardMaterial({
                        color: c === 1 ? p3Hex : p2Hex, emissive: c === 1 ? p3Hex : p2Hex,
                        emissiveIntensity: 0.22, roughness: 0.18, metalness: 0.25
                    });
                    const crys = new THREE.Mesh(new THREE.OctahedronGeometry(0.13 + (c === 1 ? 0.04 : 0), 0), crysMat);
                    crys.scale.set(0.75, 1.45, 0.75); crys.position.set(cx, cy, cz);
                    g.add(rock, crys);
                    crystals.push({ mesh: crys, mat: crysMat, baseY: cy });
                }

                g.add(tripodGrp, scopePiv);
                updateFn = (t) => {
                    const sweep = Math.sin(t * 0.9 * freq + phase);
                    scopePiv.rotation.y = sweep * 0.42;
                    scopePiv.rotation.z = 0.12 + Math.cos(t * 1.15 * freq + phase) * 0.14;
                    crystals.forEach((c, idx) => {
                        c.mesh.rotation.y = t * (0.9 + idx * 0.25);
                        c.mesh.position.y = c.baseY + Math.sin(t * 1.8 + idx * 1.4) * 0.045;
                        const focus = Math.max(0, 1 - Math.abs(sweep - (idx - 1) * 0.7));
                        c.mat.emissiveIntensity = 0.15 + focus * 0.75;
                    });
                };
                break;
            }

            case 'escaner_perfil': {
                // Busto clásico de mármol/alabastro sobre tornamesa giratoria + calibrador vernier de latón midiendo + atril con diagrama
                const turntable = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.10, 32), M.brass); turntable.position.y = 0.05;
                const bustGrp = new THREE.Group(); bustGrp.position.y = 0.10;
                const bustPts = [
                    new THREE.Vector2(0, 0), new THREE.Vector2(0.26, 0), new THREE.Vector2(0.16, 0.14),
                    new THREE.Vector2(0.36, 0.30), new THREE.Vector2(0.34, 0.46), new THREE.Vector2(0.13, 0.56),
                    new THREE.Vector2(0.12, 0.68), new THREE.Vector2(0.22, 0.86), new THREE.Vector2(0.19, 1.04), new THREE.Vector2(0, 1.12)
                ];
                const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.32, metalness: 0.08 });
                bustGrp.add(new THREE.Mesh(new THREE.LatheGeometry(bustPts, 32), marbleMat));

                // Calibradores de latón (pinzas horizontales) midiendo el perfil
                const calL = new THREE.Group(); calL.position.set(-0.62, 0.68, 0);
                const armL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.06), M.brass);
                const jawL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.06), M.p1); jawL.position.set(0.20, 0, 0);
                calL.add(armL, jawL);
                const calR = new THREE.Group(); calR.position.set(0.62, 0.68, 0);
                const armR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.06), M.brass);
                const jawR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.24, 0.06), M.p2); jawR.position.set(-0.20, 0, 0);
                calR.add(armR, jawR);

                // Atril de registro descriptivo con pergamino a la derecha-frente
                const easel = new THREE.Group(); easel.position.set(0.96, 0.36, 0.32); easel.rotation.set(-0.26, -0.45, 0);
                easel.add(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.05), M.wood));
                const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.62), M.diag); sheet.position.z = 0.03; easel.add(sheet);

                g.add(turntable, bustGrp, calL, calR, easel);
                updateFn = (t) => {
                    bustGrp.rotation.y = t * 0.75 * freq;
                    const sweepY = 0.56 + Math.sin(t * 1.5 + phase) * 0.34;
                    const pinch = 0.54 + Math.cos(t * 1.5 + phase) * 0.14;
                    calL.position.set(-pinch, sweepY, 0);
                    calR.position.set(pinch, sweepY, 0);
                };
                break;
            }

            case 'cadena_causal': {
                // CADENA REAL CAUSA -> EFECTO: 5 Fichas de Dominó de Marfil/Latón cayendo en secuencia -> Interruptor de palanca -> Foco Edison de cristal encendiéndose!
                const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xfaf3e0, roughness: 0.32, metalness: 0.06 });
                const darkPip = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
                const domTrack = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.06, 0.56), M.wood);
                domTrack.position.set(-0.18, 0.03, 0);
                g.add(domTrack);

                const dominoes = [];
                for (let d = 0; d < 5; d++) {
                    const piv = new THREE.Group();
                    piv.position.set(-1.18 + d * 0.34, 0.06, 0); // Pivote físico en la base de cada ficha
                    const tile = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.56, 0.30), ivoryMat);
                    tile.position.y = 0.28;
                    const divBar = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.02, 0.26), M.brass);
                    divBar.position.y = 0.28;
                    // Puntos grabados en cada cara del dominó
                    const pipTop = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.095, 12), darkPip);
                    pipTop.rotation.z = Math.PI / 2; pipTop.position.set(0, 0.42, 0);
                    const pipBot1 = pipTop.clone(); pipBot1.position.set(0, 0.16, -0.06);
                    const pipBot2 = pipTop.clone(); pipBot2.position.set(0, 0.16, 0.06);
                    piv.add(tile, divBar, pipTop, pipBot1, pipBot2);
                    g.add(piv);
                    dominoes.push(piv);
                }

                // Interruptor mecánico de palanca de latón sobre base de porcelana
                const swBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.36), ivoryMat);
                swBase.position.set(0.48, 0.10, 0);
                const leverPiv = new THREE.Group(); leverPiv.position.set(0.48, 0.14, 0);
                const leverArm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.36, 12), M.brass);
                leverArm.position.y = 0.18;
                const leverKnob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 14), M.p1);
                leverKnob.position.y = 0.36;
                leverPiv.add(leverArm, leverKnob);
                g.add(swBase, leverPiv);

                // Cable de cobre conectando el interruptor al foco Edison
                const wireCurve = new THREE.CatmullRomCurve3([
                    new THREE.Vector3(0.60, 0.10, 0.08),
                    new THREE.Vector3(0.84, 0.16, 0.14),
                    new THREE.Vector3(1.06, 0.12, 0.04)
                ]);
                g.add(new THREE.Mesh(new THREE.TubeGeometry(wireCurve, 16, 0.018, 8, false), M.brass));

                // Foco Edison esculpido (zócalo de porcelana + rosca de latón + bulbo de vidrio LatheGeometry + filamento brillante + halo)
                const lampGrp = new THREE.Group(); lampGrp.position.set(1.14, 0.06, 0);
                const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.12, 24), ivoryMat); socket.position.y = 0.06;
                const screwBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.18, 22), M.brass); screwBase.position.y = 0.20;
                const bulbPts = [
                    new THREE.Vector2(0.13, 0.28), new THREE.Vector2(0.15, 0.40),
                    new THREE.Vector2(0.30, 0.62), new THREE.Vector2(0.30, 0.84),
                    new THREE.Vector2(0.18, 1.00), new THREE.Vector2(0.0, 1.05)
                ];
                const bulbGlass = new THREE.Mesh(new THREE.LatheGeometry(bulbPts, 28), M.glass);
                const filMat = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffb703, emissiveIntensity: 0.4, roughness: 0.2 });
                const filament = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 10, 22), filMat);
                filament.position.y = 0.68;
                const bulbLight = new THREE.PointLight(0xffcf56, 0.2, 4.5);
                bulbLight.position.y = 0.72;
                const bulbHalo = new THREE.Sprite(new THREE.SpriteMaterial({
                    map: tex.createSoftGlowTexture('#fff2b2', 'rgba(255,190,40,0)'),
                    blending: THREE.AdditiveBlending, transparent: true, opacity: 0.15, depthWrite: false
                }));
                bulbHalo.position.y = 0.72; bulbHalo.scale.set(0.95, 0.95, 1);
                lampGrp.add(socket, screwBase, bulbGlass, filament, bulbLight, bulbHalo);
                g.add(lampGrp);

                // Animación física secuencial: las 5 fichas caen en cadena (0..0.55), golpean la palanca (0.55..0.65), encienden el foco (0.60..0.88) y se reincorporan (0.88..1.0)
                updateFn = (t) => {
                    const cyc = (t * 0.24 * freq) % 1.0;
                    dominoes.forEach((dom, i) => {
                        const start = i * 0.095;
                        const resetStart = 0.86;
                        let fall = 0;
                        if (cyc >= start && cyc < resetStart) {
                            fall = Math.min(1, (cyc - start) / 0.11);
                        } else if (cyc >= resetStart) {
                            fall = Math.max(0, 1 - (cyc - resetStart) / 0.14);
                        }
                        const maxTilt = i === 4 ? -1.18 : -1.04;
                        dom.rotation.z = fall * maxTilt;
                    });
                    // Palanca activándose cuando cae la 5ta ficha
                    let sw = 0;
                    if (cyc >= 0.46 && cyc < 0.86) sw = Math.min(1, (cyc - 0.46) / 0.10);
                    else if (cyc >= 0.86) sw = Math.max(0, 1 - (cyc - 0.86) / 0.14);
                    leverPiv.rotation.z = 0.45 - sw * 1.15;
                    // Foco Edison encendiéndose con brillo cálido al cerrar el interruptor
                    const lit = sw > 0.5 ? Math.min(1, (sw - 0.5) * 2) : 0;
                    filMat.emissiveIntensity = 0.25 + lit * 2.8;
                    bulbLight.intensity = 0.15 + lit * 2.4;
                    bulbHalo.material.opacity = 0.08 + lit * 0.82;
                    bulbHalo.scale.setScalar(0.70 + lit * 0.55);
                };
                break;
            }

            case 'cuaderno_hojeo': {
                const stand = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.14, 0.66), M.wood); stand.position.y = 0.08;
                const baseL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.56), M.paper); baseL.position.set(-0.21, 0.20, 0); baseL.rotation.z = -0.10;
                const baseR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.56), M.paper); baseR.position.set(0.21, 0.20, 0); baseR.rotation.z = 0.10;
                const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.52), M.diag);
                leaf.geometry.rotateX(-Math.PI / 2); leaf.geometry.translate(0.19, 0, 0); leaf.position.y = 0.24;
                g.add(stand, baseL, baseR, leaf);
                updateFn = (t) => { leaf.rotation.z = 0.12 + (0.5 - 0.5 * Math.cos(t * 0.9 * freq + phase)) * (Math.PI - 0.28); };
                break;
            }

            case 'matraz_reactivo': {
                const pts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.26, 0), new THREE.Vector2(0.09, 0.42), new THREE.Vector2(0.09, 0.68), new THREE.Vector2(0.12, 0.70)];
                const glass = new THREE.Mesh(new THREE.LatheGeometry(pts, 26), M.glass);
                const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.23, 0.22, 20), M.p2); liq.position.y = 0.12;
                g.add(glass, liq);
                updateFn = (t) => { liq.scale.y = 0.88 + Math.sin(t * 2.4 + phase) * 0.16; g.rotation.z = Math.sin(t * 1.2 + phase) * 0.06; };
                break;
            }

            default: {
                const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.032, 14, 42), M.brass); r1.position.y = 0.66;
                const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.026, 14, 36), M.p1); r2.position.y = 0.66;
                const gem = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), M.p3); gem.position.y = 0.66;
                g.add(r1, r2, gem);
                updateFn = (t) => { r1.rotation.x = t * 0.7; r1.rotation.y = t * 0.5; r2.rotation.y = -t * 0.9; gem.rotation.y = t * 1.4; };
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
