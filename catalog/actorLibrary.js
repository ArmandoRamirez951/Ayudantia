/**
 * catalog/actorLibrary.js
 * ============================================================================
 * Biblioteca modular de Actores 3D PBR articulados para construcción DESDE CERO
 * por coreografía JSON (Python + Java 21 + Three.js).
 * Cada actor se instancia de forma independiente con materiales PBR reales,
 * texturas procedurales (proceduralTextures.js) y su propia función update(t, dt).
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
        const amp = Number(actorSpec.amplitud || 0.08);
        let updateFn = (t) => {
            g.position.y = (actorSpec.pos ? actorSpec.pos[1] : 0) + Math.sin(t * freq + phase) * amp;
        };

        switch (tipo) {
            case 'brujula_temario': {
                const body = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.12, 28), M.brass);
                const face = new THREE.Mesh(new THREE.CircleGeometry(0.28, 28), new THREE.MeshStandardMaterial({ map: tex.createClockFaceTexture(), roughness: 0.35 }));
                face.rotation.x = -Math.PI / 2; face.position.y = 0.065;
                const needle = new THREE.Group(); needle.position.y = 0.09;
                const nA = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.26, 4), M.p3); nA.rotation.z = -Math.PI / 2; nA.position.x = 0.12;
                const nB = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.26, 4), M.p1); nB.rotation.z = Math.PI / 2; nB.position.x = -0.12;
                needle.add(nA, nB);
                g.add(body, face, needle);
                updateFn = (t) => { needle.rotation.y = t * 0.9 * freq + Math.sin(t * 2.1 + phase) * 0.35; };
                break;
            }
            case 'tableros_modulares': {
                const cards = [];
                for (let i = 0; i < 4; i++) {
                    const a = (i / 4) * Math.PI * 2;
                    const card = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.30, 0.05), i % 2 === 0 ? M.paper : M.diag);
                    card.position.set(Math.cos(a) * 0.72, 0.24, Math.sin(a) * 0.52);
                    card.lookAt(0, 0.24, 0);
                    g.add(card); cards.push({ m: card, ph: i * 0.9 + phase });
                }
                updateFn = (t) => {
                    g.rotation.y = Math.sin(t * 0.5 + phase) * 0.35;
                    cards.forEach((c) => { c.m.position.y = 0.24 + Math.sin(t * freq + c.ph) * 0.10; });
                };
                break;
            }
            case 'arbol_taxonomico': {
                const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.58, 16), M.wood); trunk.position.y = 0.29;
                const bL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.78, 12), M.brass); bL.position.set(-0.32, 0.68, 0); bL.rotation.z = 0.62;
                const bR = bL.clone(); bR.position.x = 0.32; bR.rotation.z = -0.62;
                const nodes = [];
                [[-0.68, 0.96, 0.12, M.p1], [-0.32, 1.08, -0.12, M.p2], [0.32, 1.08, -0.12, M.p3], [0.68, 0.96, 0.12, M.brass]].forEach(([x, y, z, mat], i) => {
                    const nd = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), mat);
                    nd.position.set(x, y, z); g.add(nd); nodes.push({ m: nd, y, ph: i * 0.8 + phase });
                });
                g.add(trunk, bL, bR);
                updateFn = (t) => {
                    nodes.forEach((n) => {
                        n.m.rotation.y = t * 1.1 + n.ph;
                        n.m.position.y = n.y + Math.sin(t * freq + n.ph) * 0.08;
                    });
                };
                break;
            }
            case 'carrusel_4_estaciones': {
                const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.68, 18), M.steel); hub.position.y = 0.34;
                const s1 = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 10, 22), M.brass); s1.position.set(0, 0.42, 0.78);
                const s2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), M.p3); s2.position.set(0.78, 0.42, 0);
                const s3 = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.36, 18), M.glass); s3.position.set(0, 0.36, -0.78);
                const s4 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.12), M.p2); s4.position.set(-0.78, 0.42, 0);
                g.add(hub, s1, s2, s3, s4);
                const sts = [s1, s2, s3, s4];
                updateFn = (t) => {
                    g.rotation.y = t * 0.55 * freq;
                    sts.forEach((s, i) => { s.position.y = 0.40 + Math.sin(t * 2.1 + i * 1.4) * 0.08; });
                };
                break;
            }
            case 'microscopio_optico': {
                const base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.10, 0.52), M.slate); base.position.y = 0.05;
                const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.22, 0.10, 0), new THREE.Vector3(-0.38, 0.44, 0), new THREE.Vector3(-0.30, 0.80, 0), new THREE.Vector3(0, 0.92, 0)]);
                const arm = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.058, 12, false), M.steel);
                const stage = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.04, 0.44), M.slate); stage.position.set(0.06, 0.38, 0);
                const slide = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 0.14), M.p2); slide.position.set(0.06, 0.41, 0);
                const rev = new THREE.Group(); rev.position.set(0.06, 0.78, 0);
                const rDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 18), M.brass); rev.add(rDisk);
                [0, 2.09, 4.18].forEach((a, i) => {
                    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.18 + i * 0.02, 12), M.steel);
                    lens.position.set(Math.cos(a) * 0.08, -0.10, Math.sin(a) * 0.08); rev.add(lens);
                });
                g.add(base, arm, stage, slide, rev);
                updateFn = (t) => {
                    rev.rotation.y = t * 0.9 * freq;
                    const dy = Math.sin(t * 1.8 + phase) * 0.06;
                    stage.position.y = 0.38 + dy; slide.position.y = 0.41 + dy;
                };
                break;
            }
            case 'lupa_optica': {
                // Muestras físicas + expediente de evidencia apoyados sobre la base + lupa barriendo arriba (cero clipping)
                const folder = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.06, 0.72), M.paper);
                folder.position.set(0.38, 0.04, 0.04); folder.rotation.y = -0.18;
                const sampleA = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), M.p1);
                sampleA.position.set(-0.62, 0.18, 0.12);
                const sampleB = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.28, 18), M.p2);
                sampleB.position.set(-0.22, 0.16, -0.14);
                const loupePivot = new THREE.Group();
                loupePivot.position.set(0, 0.76, 0.08);
                const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 16, 36), M.brass);
                const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 28), M.glass); lens.rotation.x = Math.PI / 2;
                const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.058, 0.46, 14), M.wood); handle.position.y = -0.54;
                loupePivot.add(rim, lens, handle); loupePivot.rotation.z = -0.34;
                g.add(folder, sampleA, sampleB, loupePivot);
                updateFn = (t) => {
                    loupePivot.position.x = Math.sin(t * freq + phase) * 0.56;
                    loupePivot.rotation.y = Math.sin(t * 1.4 + phase) * 0.28;
                    sampleA.rotation.y = t * 0.9;
                };
                break;
            }
            case 'engranajes_sincronizados': {
                const mkG = (r, teeth, mat) => {
                    const gg = new THREE.Group();
                    const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.09, 22), mat); d.rotation.x = Math.PI / 2; gg.add(d);
                    for (let k = 0; k < teeth; k++) {
                        const a = (k / teeth) * Math.PI * 2;
                        const tm = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.10, 0.08), mat);
                        tm.position.set(Math.cos(a) * (r + 0.04), Math.sin(a) * (r + 0.04), 0); tm.rotation.z = a + Math.PI / 2; gg.add(tm);
                    }
                    return gg;
                };
                const g1 = mkG(0.28, 12, M.steel); g1.position.set(-0.24, 0.32, 0);
                const g2 = mkG(0.19, 8, M.brass); g2.position.set(0.22, 0.62, 0);
                g.add(g1, g2);
                updateFn = (t) => { g1.rotation.z = t * 0.85 * freq; g2.rotation.z = -t * 0.85 * freq * 1.5; };
                break;
            }
            case 'histograma_barras': {
                const bars = [];
                [0.28, 0.46, 0.66, 0.84, 1.02].forEach((h, i) => {
                    const geom = new THREE.BoxGeometry(0.18, h, 0.18); geom.translate(0, h / 2, 0);
                    const b = new THREE.Mesh(geom, i % 2 === 0 ? M.p1 : M.p2);
                    b.position.set(-0.56 + i * 0.28, 0, 0); g.add(b); bars.push({ m: b, ph: i * 0.55 + phase });
                });
                updateFn = (t) => { bars.forEach((b) => { b.m.scale.y = 0.78 + (0.5 + 0.5 * Math.sin(t * freq + b.ph)) * 0.38; }); };
                break;
            }
            case 'microfono_ondas': {
                const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.036, 0.58, 12), M.brass); stand.position.y = 0.29;
                const head = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.24, 18), M.p3); head.position.y = 0.64;
                const waves = [];
                for (let i = 0; i < 5; i++) {
                    const w = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.26, 0.075), i % 2 === 0 ? M.p2 : M.p1);
                    w.position.set(0.28 + i * 0.14, 0.26, 0); g.add(w); waves.push({ m: w, ph: i * 0.65 + phase });
                }
                g.add(stand, head);
                updateFn = (t) => {
                    head.rotation.y = Math.sin(t * 1.3 + phase) * 0.25;
                    waves.forEach((w) => { w.m.scale.y = 0.45 + (0.5 + 0.5 * Math.sin(t * 3.4 + w.ph)) * 1.4; });
                };
                break;
            }
            case 'balanza_clasica': {
                const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.96, 16), M.brass); pil.position.y = 0.48;
                const beam = new THREE.Group(); beam.position.y = 0.96;
                const bar = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.05, 0.06), M.brass);
                const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.20, 0.05, 20), M.p1); pL.position.set(-0.68, -0.36, 0);
                const pR = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.20, 0.05, 20), M.p2); pR.position.set(0.68, -0.36, 0);
                beam.add(bar, pL, pR); g.add(pil, beam);
                updateFn = (t) => { beam.rotation.z = Math.sin(t * freq + phase) * 0.20; };
                break;
            }
            case 'embudo_deductivo': {
                const top = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.22, 0.46), M.p1); top.position.y = 1.18;
                const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.15, 0.60, 28, 1, true), M.glass); cone.position.y = 0.72;
                const drop = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 6), M.brass); drop.rotation.x = Math.PI;
                const parts = [];
                [-0.78, -0.26, 0.26, 0.78].forEach((px, i) => {
                    const pb = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.26), i % 2 === 0 ? M.p2 : M.p3);
                    pb.position.set(px, 0.12, 0.08); g.add(pb); parts.push({ m: pb, ph: i * 0.7 });
                });
                g.add(top, cone, drop);
                updateFn = (t) => {
                    const ph = (t * 0.72 * freq + phase) % 1.0;
                    drop.position.y = 0.98 - ph * 0.76;
                    top.position.y = 1.18 + Math.sin(t * 1.5) * 0.05;
                    parts.forEach((p) => { p.m.position.y = 0.14 + Math.sin(t * 2.0 + p.ph) * 0.06; });
                };
                break;
            }
            case 'cubo_descomposicion': {
                const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), M.brass); core.position.y = 0.64;
                const grp = new THREE.Group(); grp.position.y = 0.64;
                const cubes = [];
                let k = 0;
                for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
                    const c = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), k % 2 === 0 ? M.p1 : M.p2);
                    grp.add(c); cubes.push({ m: c, sx, sy, sz, ph: k * 0.4 + phase }); k++;
                }
                g.add(core, grp);
                updateFn = (t) => {
                    grp.rotation.y = t * 0.48 * freq; core.rotation.y = -t * 1.1;
                    cubes.forEach((c) => { const d = 0.17 + (0.5 + 0.5 * Math.sin(t * 1.5 + c.ph)) * 0.26; c.m.position.set(c.sx * d, c.sy * d, c.sz * d); });
                };
                break;
            }
            case 'torre_niveles': {
                const lvls = [];
                for (let i = 0; i < 4; i++) {
                    const l = new THREE.Mesh(new THREE.BoxGeometry(1.36 - i * 0.26, 0.15, 0.76 - i * 0.14), i % 2 === 0 ? M.p1 : M.p2);
                    l.position.y = 0.10 + i * 0.24; g.add(l); lvls.push(l);
                }
                const ptr = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 6), M.brass); ptr.rotation.z = -Math.PI / 2; ptr.position.set(-0.88, 0.42, 0.14);
                g.add(ptr);
                updateFn = (t) => {
                    ptr.position.y = 0.44 + Math.sin(t * freq + phase) * 0.36;
                    lvls.forEach((l, i) => { l.rotation.y = Math.sin(t * 0.8 + i * 0.5) * 0.08; });
                };
                break;
            }
            case 'telescopio_explorador': {
                const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.04, 0.68, 12), M.steel); leg.position.y = 0.34;
                const piv = new THREE.Group(); piv.position.y = 0.68;
                const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.15, 0.96, 22), M.brass); tube.rotation.z = -Math.PI / 2; tube.position.x = 0.16;
                const cone = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.76, 20, 1, true), M.glass); cone.rotation.z = Math.PI / 2; cone.position.x = 1.00;
                piv.add(tube, cone); g.add(leg, piv);
                updateFn = (t) => { piv.rotation.y = Math.sin(t * 0.9 * freq + phase) * 0.48; piv.rotation.z = Math.cos(t * 0.8) * 0.16; };
                break;
            }
            case 'escaner_perfil': {
                const col = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.96, 22), M.glass); col.position.y = 0.48;
                const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.03, 10, 4), M.brass); ring.rotation.x = Math.PI / 2;
                g.add(col, ring);
                updateFn = (t) => { ring.position.y = 0.48 + Math.sin(t * freq + phase) * 0.40; ring.rotation.z = t * 0.6; };
                break;
            }
            case 'cadena_causal': {
                const a = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), M.p1); a.position.set(-0.76, 0.42, 0);
                const rot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.66, 18), M.brass); rot.position.set(0, 0.42, 0);
                const ef = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), M.p3); ef.position.set(0.82, 0.44, 0);
                g.add(a, rot, ef);
                updateFn = (t) => {
                    a.position.x = -0.76 + Math.sin(t * freq + phase) * 0.12;
                    rot.rotation.y = t * 1.4;
                    ef.rotation.y = -t * 1.2; ef.scale.setScalar(0.92 + Math.sin(t * 2.2) * 0.12);
                };
                break;
            }
            case 'cuaderno_hojeo': {
                const baseL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.48), M.paper); baseL.position.set(-0.18, 0.04, 0); baseL.rotation.z = -0.10;
                const baseR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.48), M.paper); baseR.position.set(0.18, 0.04, 0); baseR.rotation.z = 0.10;
                const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.44), M.diag);
                leaf.geometry.rotateX(-Math.PI / 2); leaf.geometry.translate(0.17, 0, 0); leaf.position.y = 0.07;
                g.add(baseL, baseR, leaf);
                updateFn = (t) => { leaf.rotation.z = 0.12 + (0.5 - 0.5 * Math.cos(t * 0.9 * freq + phase)) * (Math.PI - 0.28); };
                break;
            }
            case 'matraz_reactivo': {
                const pts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.22, 0), new THREE.Vector2(0.08, 0.34), new THREE.Vector2(0.08, 0.54)];
                const glass = new THREE.Mesh(new THREE.LatheGeometry(pts, 22), M.glass);
                const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 0.18, 20), M.p2); liq.position.y = 0.10;
                g.add(glass, liq);
                updateFn = (t) => { liq.scale.y = 0.88 + Math.sin(t * 2.4 + phase) * 0.16; g.rotation.z = Math.sin(t * 1.2 + phase) * 0.06; };
                break;
            }
            case 'osciloscopio_mini': {
                const body = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.40, 0.24), M.slate); body.position.y = 0.22;
                const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.28), new THREE.MeshBasicMaterial({ map: tex.createOscilloscopeTexture('#38bdf8') }));
                scr.position.set(0, 0.22, 0.125);
                const bar = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.26, 0.01), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
                bar.position.set(0, 0.22, 0.13);
                g.add(body, scr, bar);
                updateFn = (t) => { bar.position.x = Math.sin(t * 2.2 + phase) * 0.20; };
                break;
            }
            case 'reloj_bolsillo_mini': {
                const c = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.05, 24), M.brass); c.position.y = 0.03;
                const d = new THREE.Mesh(new THREE.CircleGeometry(0.15, 22), new THREE.MeshStandardMaterial({ map: tex.createClockFaceTexture(), roughness: 0.35 }));
                d.rotation.x = -Math.PI / 2; d.position.y = 0.058;
                const h = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.008, 0.12), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
                h.geometry.translate(0, 0, -0.045); h.position.y = 0.065;
                g.add(c, d, h);
                updateFn = (t) => { h.rotation.y = -t * 1.6 * freq; };
                break;
            }
            default: {
                // astrolabio / prisma_sintesis
                const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.025, 12, 36), M.brass); r1.position.y = 0.50;
                const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.02, 12, 32), M.p1); r2.position.y = 0.50;
                const gem = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), M.p3); gem.position.y = 0.50;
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
