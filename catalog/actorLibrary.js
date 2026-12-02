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
                const top = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.24, 0.52), M.p1); top.position.y = 1.26;
                const trim = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.06, 0.56), M.brass); trim.position.y = 1.38;
                const fnPts = [new THREE.Vector2(0.14, 0.38), new THREE.Vector2(0.16, 0.56), new THREE.Vector2(0.78, 1.10), new THREE.Vector2(0.82, 1.12)];
                const funnel = new THREE.Mesh(new THREE.LatheGeometry(fnPts, 32), M.glass);
                const rimTop = new THREE.Mesh(new THREE.TorusGeometry(0.80, 0.03, 12, 36), M.brass); rimTop.rotation.x = Math.PI / 2; rimTop.position.y = 1.10;
                const drops = [];
                for (let d = 0; d < 3; d++) {
                    const dr = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.20, 6), M.brass); dr.rotation.x = Math.PI;
                    g.add(dr); drops.push({ m: dr, off: d * 0.33 });
                }
                const parts = [];
                [-0.84, -0.28, 0.28, 0.84].forEach((px, i) => {
                    const pb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.28), i % 2 === 0 ? M.p2 : M.p3);
                    pb.position.set(px, 0.14, 0.08); g.add(pb); parts.push({ m: pb, ph: i * 0.7 });
                });
                g.add(top, trim, funnel, rimTop);
                updateFn = (t) => {
                    drops.forEach((d) => { const ph = (t * 0.65 * freq + d.off) % 1.0; d.m.position.y = 1.08 - ph * 0.84; });
                    top.position.y = 1.26 + Math.sin(t * 1.5) * 0.04; trim.position.y = top.position.y + 0.12;
                    parts.forEach((p) => { p.m.position.y = 0.16 + Math.sin(t * 2.0 + p.ph) * 0.07; });
                };
                break;
            }

            case 'cubo_descomposicion': {
                const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), M.brass); core.position.y = 0.72;
                const grp = new THREE.Group(); grp.position.y = 0.72;
                const cubes = [];
                let k = 0;
                for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
                    const c = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), k % 2 === 0 ? M.p1 : M.p2);
                    grp.add(c); cubes.push({ m: c, sx, sy, sz, ph: k * 0.4 + phase }); k++;
                }
                [-1.12, 1.12].forEach((px) => {
                    const pyl = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.62, 16), M.slate); pyl.position.set(px, 0.31, 0);
                    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.08, 16), M.brass); lens.rotation.z = Math.PI / 2; lens.position.set(px * 0.90, 0.64, 0);
                    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.56, 20, 1, true), M.glass); cone.rotation.z = px < 0 ? -Math.PI / 2 : Math.PI / 2; cone.position.set(px * 0.64, 0.64, 0);
                    g.add(pyl, lens, cone);
                });
                g.add(core, grp);
                updateFn = (t) => {
                    grp.rotation.y = t * 0.48 * freq; core.rotation.y = -t * 1.1;
                    cubes.forEach((c) => { const d = 0.18 + (0.5 + 0.5 * Math.sin(t * 1.5 + c.ph)) * 0.28; c.m.position.set(c.sx * d, c.sy * d, c.sz * d); });
                };
                break;
            }

            case 'torre_niveles': {
                const lvls = [];
                for (let i = 0; i < 4; i++) {
                    const l = new THREE.Mesh(new THREE.BoxGeometry(1.54 - i * 0.28, 0.20, 0.86 - i * 0.15), i % 2 === 0 ? M.p1 : M.p2);
                    l.position.y = 0.12 + i * 0.28; g.add(l); lvls.push(l);
                }
                const railL = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.28, 14), M.steel); railL.position.set(-1.00, 0.64, 0.14);
                const railR = railL.clone(); railR.position.set(-1.00, 0.64, -0.14);
                const ptr = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.30, 6), M.brass); ptr.rotation.z = -Math.PI / 2; ptr.position.set(-1.00, 0.56, 0);
                const apex = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), M.p3); apex.position.y = 1.30;
                g.add(railL, railR, ptr, apex);
                updateFn = (t) => {
                    ptr.position.y = 0.58 + Math.sin(t * freq + phase) * 0.46;
                    apex.rotation.y = t * 1.4;
                    lvls.forEach((l, i) => { l.rotation.y = Math.sin(t * 0.8 + i * 0.5) * 0.08; });
                };
                break;
            }

            case 'telescopio_explorador': {
                [0, 2.09, 4.18].forEach((a) => {
                    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.042, 0.90, 12), M.wood);
                    leg.position.set(-0.34 + Math.cos(a) * 0.22, 0.40, Math.sin(a) * 0.22);
                    leg.rotation.z = Math.cos(a) * 0.24; leg.rotation.x = -Math.sin(a) * 0.24;
                    g.add(leg);
                });
                const piv = new THREE.Group(); piv.position.set(-0.34, 0.84, 0);
                const tubePts = [new THREE.Vector2(0.07, -0.46), new THREE.Vector2(0.11, -0.32), new THREE.Vector2(0.14, 0.32), new THREE.Vector2(0.19, 0.48), new THREE.Vector2(0.19, 0.62)];
                const tube = new THREE.Mesh(new THREE.LatheGeometry(tubePts, 28), M.brass); tube.rotation.z = -Math.PI / 2; tube.position.x = 0.14;
                const finder = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.44, 14), M.steel); finder.rotation.z = -Math.PI / 2; finder.position.set(0.10, 0.20, 0);
                const cone = new THREE.Mesh(new THREE.ConeGeometry(0.40, 0.90, 24, 1, true), M.glass); cone.rotation.z = Math.PI / 2; cone.position.x = 1.22;
                piv.add(tube, finder, cone);
                const stars = [];
                [[1.08, 0.98, 0.22, M.p3], [1.22, 0.52, -0.24, M.p1]].forEach(([sx, sy, sz, mat], i) => {
                    const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mat); st.position.set(sx, sy, sz); g.add(st); stars.push({ m: st, y: sy, ph: i * 1.2 });
                });
                g.add(piv);
                updateFn = (t) => {
                    piv.rotation.y = Math.sin(t * 0.9 * freq + phase) * 0.44;
                    piv.rotation.z = Math.cos(t * 0.8) * 0.14;
                    stars.forEach((s) => { s.m.rotation.y = t * 1.4; s.m.position.y = s.y + Math.sin(t * 2.0 + s.ph) * 0.09; });
                };
                break;
            }

            case 'escaner_perfil': {
                // Perfil esculpido (LatheGeometry) + pórtico doble + anillo láser escaneando + 4 barras de atributos
                const profPts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.32, 0), new THREE.Vector2(0.30, 0.34), new THREE.Vector2(0.14, 0.56), new THREE.Vector2(0.24, 0.84), new THREE.Vector2(0.20, 1.06), new THREE.Vector2(0, 1.14)];
                const col = new THREE.Mesh(new THREE.LatheGeometry(profPts, 28), M.glass);
                const ganL = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.24, 14), M.steel); ganL.position.set(-0.56, 0.62, 0);
                const ganR = ganL.clone(); ganR.position.x = 0.56;
                const ring = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.036, 12, 32), M.brass); ring.rotation.x = Math.PI / 2;
                const attrs = [];
                [[-1.04, 0.88], [-1.04, 0.42], [1.04, 0.88], [1.04, 0.42]].forEach(([x, y], i) => {
                    const a = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.14), i % 2 === 0 ? M.p1 : M.p2);
                    a.position.set(x, y, 0); g.add(a); attrs.push({ m: a, ph: i * 0.8 });
                });
                g.add(col, ganL, ganR, ring);
                updateFn = (t) => {
                    ring.position.y = 0.58 + Math.sin(t * freq + phase) * 0.48;
                    attrs.forEach((a) => { a.m.scale.x = 0.74 + (0.5 + 0.5 * Math.sin(t * 2.2 + a.ph)) * 0.48; });
                };
                break;
            }

            case 'cadena_causal': {
                const a1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), M.p1); a1.position.set(-0.98, 0.74, 0);
                const a2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), M.p2); a2.position.set(-0.98, 0.24, 0);
                const rot = new THREE.Group(); rot.position.set(0, 0.48, 0);
                rot.add(new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.82, 22), M.brass));
                const rRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.03, 10, 28), M.steel); rRing.rotation.x = Math.PI / 2; rot.add(rRing);
                const arr = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.36, 6), M.p3); arr.rotation.z = -Math.PI / 2; arr.position.set(0.58, 0.48, 0);
                const ef = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), M.p3); ef.position.set(1.08, 0.52, 0);
                g.add(a1, a2, rot, arr, ef);
                updateFn = (t) => {
                    a1.position.x = -0.98 + Math.sin(t * freq + phase) * 0.12;
                    a2.position.x = -0.98 + Math.sin(t * freq + phase + 1.0) * 0.12;
                    rot.rotation.y = t * 1.4;
                    arr.position.x = 0.58 + Math.sin(t * 2.4) * 0.10;
                    ef.rotation.y = -t * 1.2; ef.scale.setScalar(0.92 + Math.sin(t * 2.2) * 0.12);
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
