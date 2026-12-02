/**
 * catalog/actorLibrary.js
 * ============================================================================
 * Biblioteca PBR de Actores 3D articulados de alta precisión y proporción
 * vertical garantizada (apoyados limpiamente sobre y = 0 hasta y = 1.25 para
 * que ningún modelo quede hundido en la base ni pequeño en cámara).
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
            p1: new THREE.MeshStandardMaterial({ color: c1, emissive: c1, emissiveIntensity: 0.22, roughness: 0.36, metalness: 0.28 }),
            p2: new THREE.MeshStandardMaterial({ color: c2, emissive: c2, emissiveIntensity: 0.22, roughness: 0.36, metalness: 0.28 }),
            p3: new THREE.MeshStandardMaterial({ color: c3, emissive: c3, emissiveIntensity: 0.24, roughness: 0.34, metalness: 0.32 }),
            brass: new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#eab308'), color: 0xfacc15, roughness: 0.32, metalness: 0.44 }),
            steel: new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#cbd5e1'), color: 0xe2e8f0, roughness: 0.34, metalness: 0.40 }),
            slate: new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#475569'), color: 0x475569, roughness: 0.44, metalness: 0.26 }),
            wood: new THREE.MeshStandardMaterial({ map: tex.createWoodTexture('#8a5a36', '#543219'), roughness: 0.48, metalness: 0.08 }),
            paper: new THREE.MeshStandardMaterial({ map: tex.createParchmentTexture('script'), roughness: 0.84, side: THREE.DoubleSide }),
            diag: new THREE.MeshStandardMaterial({ map: tex.createParchmentTexture('diagram'), roughness: 0.80, side: THREE.DoubleSide }),
            glass: new THREE.MeshPhysicalMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.42, roughness: 0.08, metalness: 0.08 })
        };
    }

    function createActor(THREE, tex, actorSpec, palColors) {
        const M = makePalette(THREE, tex, palColors);
        const g = new THREE.Group();
        const tipo = actorSpec.tipo || 'prisma_sintesis';
        const freq = Number(actorSpec.frecuencia || 1.4);
        const phase = Number(actorSpec.fase || 0);
        const amp = Number(actorSpec.amplitud || 0.06);
        let updateFn = (t) => {
            g.position.y = (actorSpec.pos ? actorSpec.pos[1] : -0.46) + Math.sin(t * freq + phase) * amp;
        };

        switch (tipo) {
            case 'brujula_temario': {
                // Columna central de latón + gran brújula inclinada hacia cámara + 4 tableros enmarcados del temario
                const colBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.32, 0.56, 24), M.slate);
                colBase.position.y = 0.28;
                const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 24), M.brass);
                collar.position.y = 0.56;

                const dialGroup = new THREE.Group();
                dialGroup.position.set(0, 0.86, 0);
                dialGroup.rotation.x = 0.72; // Inclinada hacia el espectador para máxima visibilidad
                const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.12, 32), M.brass);
                const face = new THREE.Mesh(
                    new THREE.CircleGeometry(0.40, 32),
                    new THREE.MeshStandardMaterial({ map: tex.createClockFaceTexture(), roughness: 0.35 })
                );
                face.rotation.x = -Math.PI / 2; face.position.y = 0.066;
                const needle = new THREE.Group(); needle.position.y = 0.095;
                const nN = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.36, 4), M.p1);
                nN.rotation.z = -Math.PI / 2; nN.position.x = 0.16;
                const nS = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.36, 4), M.p3);
                nS.rotation.z = Math.PI / 2; nS.position.x = -0.16;
                const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 16), M.steel);
                needle.add(nN, nS, pin);
                dialGroup.add(bezel, face, needle);

                // 4 Tableros grandes enmarcados con brazos radiales (módulos del temario)
                const boards = [];
                const dirs = [[-1.08, 0.44, 0.14, 0.34], [1.08, 0.44, 0.14, -0.34], [-0.56, 0.52, -0.82, 0.18], [0.56, 0.52, -0.82, -0.18]];
                dirs.forEach(([x, y, z, ry], i) => {
                    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, y, 12), M.brass);
                    post.position.set(x, y / 2, z);
                    const boardGrp = new THREE.Group();
                    boardGrp.position.set(x, y + 0.22, z);
                    boardGrp.rotation.y = ry;
                    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.48, 0.06), i % 2 === 0 ? M.wood : M.slate);
                    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.40), i % 2 === 0 ? M.paper : M.diag);
                    sheet.position.z = 0.035;
                    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.05, 0.08), i % 2 === 0 ? M.p1 : M.p2);
                    topBar.position.y = 0.24;
                    boardGrp.add(frame, sheet, topBar);
                    g.add(post, boardGrp);
                    boards.push({ m: boardGrp, baseY: y + 0.22, ph: i * 0.95 + phase });
                });
                g.add(colBase, collar, dialGroup);
                updateFn = (t) => {
                    needle.rotation.y = t * 0.95 * freq + Math.sin(t * 2.0) * 0.25;
                    dialGroup.position.y = 0.86 + Math.sin(t * 1.4) * 0.04;
                    boards.forEach((b) => {
                        b.m.position.y = b.baseY + Math.sin(t * 1.8 + b.ph) * 0.09;
                        b.m.rotation.z = Math.sin(t * 1.2 + b.ph) * 0.05;
                    });
                };
                break;
            }

            case 'arbol_taxonomico': {
                // Tronco robusto + 2 ramas principales de latón + 4 prismas y placas taxonómicas
                const rootPed = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.16, 18), M.slate);
                rootPed.position.y = 0.08;
                const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.68, 18), M.wood);
                trunk.position.y = 0.46;
                const bL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.92, 14), M.brass);
                bL.position.set(-0.38, 0.88, 0); bL.rotation.z = 0.60;
                const bR = bL.clone(); bR.position.x = 0.38; bR.rotation.z = -0.60;
                const nodes = [];
                [[-0.88, 1.12, 0.18, M.p1], [-0.36, 1.26, -0.14, M.p2], [0.36, 1.26, -0.14, M.p3], [0.88, 1.12, 0.18, M.brass]].forEach(([x, y, z, mat], i) => {
                    const nd = new THREE.Mesh(i % 2 === 0 ? new THREE.OctahedronGeometry(0.22, 0) : new THREE.DodecahedronGeometry(0.19, 0), mat);
                    nd.position.set(x, y, z); g.add(nd); nodes.push({ m: nd, y, ph: i * 0.85 + phase });
                });
                g.add(rootPed, trunk, bL, bR);
                updateFn = (t) => {
                    nodes.forEach((n) => {
                        n.m.rotation.y = t * 1.1 + n.ph;
                        n.m.position.y = n.y + Math.sin(t * freq + n.ph) * 0.08;
                    });
                };
                break;
            }

            case 'carrusel_4_estaciones': {
                // Eje central alto + 4 brazos con mini-instrumentos (Lente, Prisma Hipótesis, Matraz, Escudo Check)
                const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.92, 22), M.steel);
                hub.position.y = 0.46;
                const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), M.brass);
                crown.position.y = 1.04;
                const armX = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.06, 0.08), M.brass); armX.position.y = 0.36;
                const armZ = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 1.76), M.brass); armZ.position.y = 0.36;
                const s1 = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.042, 12, 24), M.p1); s1.position.set(0, 0.62, 0.88);
                const s2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), M.p3); s2.position.set(0.88, 0.64, 0);
                const s3 = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.46, 20), M.glass); s3.position.set(0, 0.58, -0.88);
                const s4 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.14), M.p2); s4.position.set(-0.88, 0.62, 0);
                g.add(hub, crown, armX, armZ, s1, s2, s3, s4);
                const sts = [s1, s2, s3, s4];
                updateFn = (t) => {
                    g.rotation.y = t * 0.55 * freq;
                    crown.rotation.y = -t * 1.4;
                    sts.forEach((s, i) => { s.position.y = 0.62 + Math.sin(t * 2.1 + i * 1.4) * 0.09; });
                };
                break;
            }

            case 'microscopio_optico': {
                const base = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.12, 0.64), M.slate); base.position.y = 0.06;
                const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.26, 0.12, 0), new THREE.Vector3(-0.46, 0.56, 0), new THREE.Vector3(-0.36, 0.98, 0), new THREE.Vector3(0.02, 1.12, 0)]);
                const arm = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.072, 14, false), M.steel);
                const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.36, 20), M.brass);
                knob.rotation.x = Math.PI / 2; knob.position.set(-0.42, 0.56, 0);
                const stage = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.05, 0.52), M.slate); stage.position.set(0.08, 0.48, 0);
                const slide = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.025, 0.16), M.p2); slide.position.set(0.08, 0.52, 0);
                const eye = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 0.36, 18), M.brass);
                eye.position.set(0.12, 1.24, 0); eye.rotation.z = -0.26;
                const rev = new THREE.Group(); rev.position.set(0.08, 0.94, 0);
                const rDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 20), M.brass); rev.add(rDisk);
                [0, 2.09, 4.18].forEach((a, i) => {
                    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 0.22 + i * 0.03, 14), M.steel);
                    lens.position.set(Math.cos(a) * 0.10, -0.12, Math.sin(a) * 0.10); rev.add(lens);
                });
                g.add(base, arm, knob, stage, slide, eye, rev);
                updateFn = (t) => {
                    knob.rotation.y = t * 1.4;
                    rev.rotation.y = t * 0.9 * freq;
                    const dy = Math.sin(t * 1.8 + phase) * 0.07;
                    stage.position.y = 0.48 + dy; slide.position.y = 0.52 + dy;
                };
                break;
            }

            case 'lupa_optica': {
                const folder = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.08, 0.82), M.paper);
                folder.position.set(0.42, 0.05, 0.06); folder.rotation.y = -0.18;
                const sampleA = new THREE.Mesh(new THREE.DodecahedronGeometry(0.20, 0), M.p1);
                sampleA.position.set(-0.72, 0.22, 0.14);
                const sampleB = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.34, 18), M.p2);
                sampleB.position.set(-0.26, 0.18, -0.16);
                const loupePivot = new THREE.Group();
                loupePivot.position.set(0, 0.94, 0.08);
                const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.052, 16, 36), M.brass);
                const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.035, 28), M.glass); lens.rotation.x = Math.PI / 2;
                const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.52, 14), M.wood); handle.position.y = -0.62;
                const beam = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.62, 24, 1, true), M.glass); beam.position.set(0, -0.34, -0.06);
                loupePivot.add(rim, lens, handle, beam); loupePivot.rotation.z = -0.32;
                g.add(folder, sampleA, sampleB, loupePivot);
                updateFn = (t) => {
                    loupePivot.position.x = Math.sin(t * freq + phase) * 0.64;
                    loupePivot.rotation.y = Math.sin(t * 1.4 + phase) * 0.28;
                    sampleA.rotation.y = t * 0.9;
                };
                break;
            }

            case 'engranajes_sincronizados': {
                const mkG = (r, teeth, mat) => {
                    const gg = new THREE.Group();
                    const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.11, 24), mat); d.rotation.x = Math.PI / 2; gg.add(d);
                    for (let k = 0; k < teeth; k++) {
                        const a = (k / teeth) * Math.PI * 2;
                        const tm = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.12, 0.10), mat);
                        tm.position.set(Math.cos(a) * (r + 0.05), Math.sin(a) * (r + 0.05), 0); tm.rotation.z = a + Math.PI / 2; gg.add(tm);
                    }
                    return gg;
                };
                const g1 = mkG(0.34, 12, M.steel); g1.position.set(-0.76, 0.46, 0);
                const g2 = mkG(0.24, 8, M.brass); g2.position.set(-0.24, 0.84, 0);
                const rail = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.06, 0.10), M.steel); rail.position.set(0.56, 0.92, 0);
                const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.24), M.p3); head.position.set(0.56, 0.84, 0);
                const blks = [];
                [0.16, 0.56, 0.96].forEach((bx, i) => {
                    const b = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.48, 0.28), i === 1 ? M.p2 : M.p1);
                    b.position.set(bx, 0.28, 0); g.add(b); blks.push({ m: b, ph: i * 1.1 });
                });
                g.add(g1, g2, rail, head);
                updateFn = (t) => {
                    g1.rotation.z = t * 0.85 * freq; g2.rotation.z = -t * 0.85 * freq * 1.5;
                    head.position.x = 0.56 + Math.sin(t * 1.5) * 0.44;
                    blks.forEach((b) => { b.m.position.y = 0.28 + Math.sin(t * 2.0 + b.ph) * 0.12; });
                };
                break;
            }

            case 'histograma_barras': {
                const hs = [0.40, 0.62, 0.86, 1.08, 1.28];
                const bars = [];
                hs.forEach((h, i) => {
                    const geom = new THREE.BoxGeometry(0.22, h, 0.22); geom.translate(0, h / 2, 0);
                    const b = new THREE.Mesh(geom, i % 2 === 0 ? M.p1 : M.p2);
                    b.position.set(-0.72 + i * 0.36, 0.02, 0); g.add(b); bars.push({ m: b, ph: i * 0.55 + phase });
                });
                const pts = hs.map((h, i) => new THREE.Vector3(-0.72 + i * 0.36, h + 0.14, 0.16));
                const trend = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.03, 12, false), M.brass);
                g.add(trend);
                updateFn = (t) => {
                    bars.forEach((b) => { b.m.scale.y = 0.80 + (0.5 + 0.5 * Math.sin(t * freq + b.ph)) * 0.34; });
                    trend.position.y = Math.sin(t * 1.4) * 0.04;
                };
                break;
            }

            case 'microfono_ondas': {
                const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.044, 0.78, 14), M.brass); stand.position.set(-0.44, 0.39, 0.10);
                const head = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.30, 20), M.p3); head.position.set(-0.44, 0.86, 0.10);
                const waves = [];
                for (let i = 0; i < 7; i++) {
                    const w = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.38, 0.09), i % 2 === 0 ? M.p2 : M.p1);
                    w.position.set(-0.08 + i * 0.17, 0.42, -0.14); g.add(w); waves.push({ m: w, ph: i * 0.6 + phase });
                }
                g.add(stand, head);
                updateFn = (t) => {
                    head.rotation.y = Math.sin(t * 1.3 + phase) * 0.25;
                    waves.forEach((w) => { w.m.scale.y = 0.45 + (0.5 + 0.5 * Math.sin(t * 3.4 + w.ph)) * 1.35; });
                };
                break;
            }

            case 'balanza_clasica': {
                const baseB = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.10, 22), M.brass); baseB.position.y = 0.05;
                const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.062, 1.12, 16), M.brass); pil.position.y = 0.62;
                const beam = new THREE.Group(); beam.position.y = 1.18;
                const bar = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.06, 0.07), M.brass);
                const cL = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.44, 8), M.steel); cL.position.set(-0.78, -0.22, 0);
                const cR = cL.clone(); cR.position.x = 0.78;
                const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.06, 22), M.p1); pL.position.set(-0.78, -0.44, 0);
                const pR = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.06, 22), M.p2); pR.position.set(0.78, -0.44, 0);
                const miniBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.16), M.p3); miniBar.position.set(-0.78, -0.30, 0);
                const miniBook = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.10, 0.22), M.paper); miniBook.position.set(0.78, -0.36, 0);
                beam.add(bar, cL, cR, pL, pR, miniBar, miniBook); g.add(baseB, pil, beam);
                updateFn = (t) => { beam.rotation.z = Math.sin(t * freq + phase) * 0.20; };
                break;
            }

            case 'embudo_deductivo': {
                const top = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.24, 0.50), M.p1); top.position.y = 1.24;
                const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.16, 0.62, 28, 1, true), M.glass); cone.position.y = 0.76;
                const drop = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.24, 6), M.brass); drop.rotation.x = Math.PI;
                const parts = [];
                [-0.82, -0.28, 0.28, 0.82].forEach((px, i) => {
                    const pb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.28), i % 2 === 0 ? M.p2 : M.p3);
                    pb.position.set(px, 0.14, 0.08); g.add(pb); parts.push({ m: pb, ph: i * 0.7 });
                });
                g.add(top, cone, drop);
                updateFn = (t) => {
                    const ph = (t * 0.72 * freq + phase) % 1.0;
                    drop.position.y = 1.04 - ph * 0.80;
                    top.position.y = 1.24 + Math.sin(t * 1.5) * 0.05;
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
                const pylL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 0.56, 14), M.slate); pylL.position.set(-1.08, 0.28, 0);
                const pylR = pylL.clone(); pylR.position.x = 1.08;
                g.add(core, grp, pylL, pylR);
                updateFn = (t) => {
                    grp.rotation.y = t * 0.48 * freq; core.rotation.y = -t * 1.1;
                    cubes.forEach((c) => { const d = 0.18 + (0.5 + 0.5 * Math.sin(t * 1.5 + c.ph)) * 0.28; c.m.position.set(c.sx * d, c.sy * d, c.sz * d); });
                };
                break;
            }

            case 'torre_niveles': {
                const lvls = [];
                for (let i = 0; i < 4; i++) {
                    const l = new THREE.Mesh(new THREE.BoxGeometry(1.52 - i * 0.28, 0.20, 0.84 - i * 0.15), i % 2 === 0 ? M.p1 : M.p2);
                    l.position.y = 0.12 + i * 0.28; g.add(l); lvls.push(l);
                }
                const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.24, 12), M.steel); rail.position.set(-0.98, 0.62, 0.16);
                const ptr = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 6), M.brass); ptr.rotation.z = -Math.PI / 2; ptr.position.set(-0.98, 0.46, 0.16);
                const apex = new THREE.Mesh(new THREE.OctahedronGeometry(0.20, 0), M.p3); apex.position.y = 1.28;
                g.add(rail, ptr, apex);
                updateFn = (t) => {
                    ptr.position.y = 0.56 + Math.sin(t * freq + phase) * 0.44;
                    apex.rotation.y = t * 1.4;
                    lvls.forEach((l, i) => { l.rotation.y = Math.sin(t * 0.8 + i * 0.5) * 0.08; });
                };
                break;
            }

            case 'telescopio_explorador': {
                const legA = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.86, 12), M.steel); legA.position.set(-0.44, 0.40, 0.16); legA.rotation.z = -0.22;
                const legB = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.86, 12), M.steel); legB.position.set(-0.22, 0.40, -0.18); legB.rotation.x = 0.22;
                const piv = new THREE.Group(); piv.position.set(-0.34, 0.82, 0);
                const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.17, 1.12, 24), M.brass); tube.rotation.z = -Math.PI / 2; tube.position.x = 0.22;
                const cone = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.86, 22, 1, true), M.glass); cone.rotation.z = Math.PI / 2; cone.position.x = 1.16;
                piv.add(tube, cone);
                const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), M.p3); star.position.set(1.06, 0.96, 0.18);
                g.add(legA, legB, piv, star);
                updateFn = (t) => {
                    piv.rotation.y = Math.sin(t * 0.9 * freq + phase) * 0.44;
                    piv.rotation.z = Math.cos(t * 0.8) * 0.14;
                    star.rotation.y = t * 1.4;
                    star.position.y = 0.96 + Math.sin(t * 2.0) * 0.10;
                };
                break;
            }

            case 'escaner_perfil': {
                const col = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.34, 1.16, 24), M.glass); col.position.y = 0.58;
                const ring = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.038, 12, 4), M.brass); ring.rotation.x = Math.PI / 2;
                const attrs = [];
                [[-0.96, 0.84], [-0.96, 0.42], [0.96, 0.84], [0.96, 0.42]].forEach(([x, y], i) => {
                    const a = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.14), i % 2 === 0 ? M.p1 : M.p2);
                    a.position.set(x, y, 0); g.add(a); attrs.push({ m: a, ph: i * 0.8 });
                });
                g.add(col, ring);
                updateFn = (t) => {
                    ring.position.y = 0.58 + Math.sin(t * freq + phase) * 0.48;
                    ring.rotation.z = t * 0.6;
                    attrs.forEach((a) => { a.m.scale.x = 0.74 + (0.5 + 0.5 * Math.sin(t * 2.2 + a.ph)) * 0.48; });
                };
                break;
            }

            case 'cadena_causal': {
                const a1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), M.p1); a1.position.set(-0.96, 0.72, 0);
                const a2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), M.p2); a2.position.set(-0.96, 0.24, 0);
                const rot = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.82, 20), M.brass); rot.position.set(0, 0.48, 0);
                const arr = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 6), M.p3); arr.rotation.z = -Math.PI / 2; arr.position.set(0.56, 0.48, 0);
                const ef = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), M.p3); ef.position.set(1.06, 0.52, 0);
                g.add(a1, a2, rot, arr, ef);
                updateFn = (t) => {
                    a1.position.x = -0.96 + Math.sin(t * freq + phase) * 0.12;
                    a2.position.x = -0.96 + Math.sin(t * freq + phase + 1.0) * 0.12;
                    rot.rotation.y = t * 1.4;
                    arr.position.x = 0.56 + Math.sin(t * 2.4) * 0.10;
                    ef.rotation.y = -t * 1.2; ef.scale.setScalar(0.92 + Math.sin(t * 2.2) * 0.12);
                };
                break;
            }

            case 'cuaderno_hojeo': {
                const stand = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 0.64), M.wood); stand.position.y = 0.08;
                const baseL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.56), M.paper); baseL.position.set(-0.21, 0.20, 0); baseL.rotation.z = -0.10;
                const baseR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.56), M.paper); baseR.position.set(0.21, 0.20, 0); baseR.rotation.z = 0.10;
                const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.52), M.diag);
                leaf.geometry.rotateX(-Math.PI / 2); leaf.geometry.translate(0.19, 0, 0); leaf.position.y = 0.24;
                g.add(stand, baseL, baseR, leaf);
                updateFn = (t) => { leaf.rotation.z = 0.12 + (0.5 - 0.5 * Math.cos(t * 0.9 * freq + phase)) * (Math.PI - 0.28); };
                break;
            }

            case 'matraz_reactivo': {
                const pts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.26, 0), new THREE.Vector2(0.09, 0.42), new THREE.Vector2(0.09, 0.68)];
                const glass = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), M.glass);
                const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.23, 0.22, 20), M.p2); liq.position.y = 0.12;
                g.add(glass, liq);
                updateFn = (t) => { liq.scale.y = 0.88 + Math.sin(t * 2.4 + phase) * 0.16; g.rotation.z = Math.sin(t * 1.2 + phase) * 0.06; };
                break;
            }

            default: {
                const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.032, 14, 42), M.brass); r1.position.y = 0.64;
                const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.026, 14, 36), M.p1); r2.position.y = 0.64;
                const gem = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), M.p3); gem.position.y = 0.64;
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
