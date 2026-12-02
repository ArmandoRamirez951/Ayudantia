/**
 * catalog/themeDetailProps.js
 * ============================================================================
 * Capa de Micro-Elementos Temáticos de Alto Detalle para Todos los Dioramas:
 * - Agrega entre 2 y 4 instrumentos físicos reales y micro-animaciones
 *   estrictamente ligados a la Idea Principal de cada diapositiva (ábaco con
 *   cuentas móviles y gráfica de pastel para Cuantitativo, grabadora de carrete
 *   abierto y globos de diálogo para Cualitativo, voltímetro sincronizado y
 *   péndulo disparador para Cadena Causal, regulador centrífugo de Watt para
 *   Autocorrección, gradilla de 5 tubos coloridos para Fases Científicas, etc.).
 * - Se posicionan en el perímetro exterior de la base para cero colisiones.
 * - Aplica automáticamente a las 18 diapositivas actuales, las 10 nuevas
 *   escenas extendidas y cualquier diapositiva futura que se agregue.
 * ============================================================================
 */
(function (global) {
    'use strict';

    function makePocketWatch(THREE, tex, M) {
        const g = new THREE.Group();
        g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 24), M.brass));
        const dial = new THREE.Mesh(
            new THREE.CircleGeometry(0.14, 24),
            new THREE.MeshStandardMaterial({ map: tex.createClockFaceTexture ? tex.createClockFaceTexture() : null, roughness: 0.3 })
        );
        dial.rotation.x = -Math.PI / 2; dial.position.y = 0.028;
        const hand = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.008, 0.11), M.crimson);
        hand.geometry.translate(0, 0, -0.04); hand.position.y = 0.036;
        const crown = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.009, 8, 16), M.brass);
        crown.position.set(0, 0.01, -0.18);
        g.add(dial, hand, crown);
        return { group: g, update: (t) => { hand.rotation.y = -t * 1.45; } };
    }

    function makeAbacus(THREE, M) {
        const g = new THREE.Group();
        const fL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.40, 0.06), M.wood); fL.position.set(-0.24, 0.20, 0);
        const fR = fL.clone(); fR.position.x = 0.24;
        const fT = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.04, 0.06), M.wood); fT.position.set(0, 0.39, 0);
        const fB = fT.clone(); fB.position.y = 0.02;
        g.add(fL, fR, fT, fB);
        const beads = [];
        const beadMats = [M.p1, M.p2, M.p3];
        for (let row = 0; row < 3; row++) {
            const y = 0.11 + row * 0.10;
            const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.44, 8), M.brass);
            rod.rotation.z = Math.PI / 2; rod.position.y = y; g.add(rod);
            for (let b = 0; b < 4; b++) {
                const bd = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), beadMats[row]);
                bd.scale.set(0.75, 1.0, 1.0);
                const baseX = -0.14 + b * 0.075;
                bd.position.set(baseX, y, 0);
                g.add(bd);
                beads.push({ m: bd, baseX, row, b });
            }
        }
        return {
            group: g,
            update: (t) => {
                beads.forEach((bd) => {
                    if (bd.b >= 2) {
                        bd.m.position.x = bd.baseX + (0.5 + 0.5 * Math.sin(t * 2.1 + bd.row * 1.3)) * 0.08;
                    }
                });
            }
        };
    }

    function makePieChart3D(THREE, M) {
        const g = new THREE.Group();
        const slices = [
            [0, Math.PI * 0.85, M.p1],
            [Math.PI * 0.85, Math.PI * 0.65, M.p2],
            [Math.PI * 1.50, Math.PI * 0.50, M.p3]
        ];
        slices.forEach(([st, len, mat], idx) => {
            const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.09 + idx * 0.015, 20, 1, false, st, len), mat);
            const mid = st + len / 2;
            sl.position.set(Math.sin(mid) * 0.018, 0.05 + idx * 0.008, Math.cos(mid) * 0.018);
            g.add(sl);
        });
        return { group: g, update: (t) => { g.rotation.y = t * 0.75; } };
    }

    function makeTestTubeRack(THREE, M) {
        const g = new THREE.Group();
        const bot = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.04, 0.18), M.wood); bot.position.y = 0.02;
        const top = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.03, 0.18), M.wood); top.position.y = 0.24;
        const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.24, 8), M.brass); pL.position.set(-0.33, 0.13, 0);
        const pR = pL.clone(); pR.position.x = 0.33;
        g.add(bot, top, pL, pR);
        const liqs = [];
        const cols = [0x38bdf8, 0x10b981, 0xfacc15, 0xf43f5e, 0xa855f7];
        for (let i = 0; i < 5; i++) {
            const x = -0.24 + i * 0.12;
            const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.36, 14), M.glass); tube.position.set(x, 0.22, 0);
            const lGeom = new THREE.CylinderGeometry(0.028, 0.028, 0.20, 12); lGeom.translate(0, 0.10, 0);
            const lMat = new THREE.MeshPhysicalMaterial({ color: cols[i], emissive: cols[i], emissiveIntensity: 0.35, roughness: 0.18, clearcoat: 0.7 });
            const l = new THREE.Mesh(lGeom, lMat); l.position.set(x, 0.05, 0);
            g.add(tube, l);
            liqs.push({ m: l, ph: i * 0.7 });
        }
        return {
            group: g,
            update: (t) => { liqs.forEach((l) => { l.m.scale.y = 0.55 + (0.5 + 0.5 * Math.sin(t * 2.5 + l.ph)) * 0.65; }); }
        };
    }

    function makeReelRecorder(THREE, M, craft) {
        const g = new THREE.Group();
        g.add(craft.createBeveledPlaque(THREE, 0.58, 0.12, 0.38, 0.03, M.iron).translateY(0.06));
        const rL = new THREE.Group(); rL.position.set(-0.15, 0.14, -0.02);
        rL.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 18), M.brass));
        rL.add(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.036, 0.024), M.iron));
        const rR = rL.clone(); rR.position.x = 0.15;
        const btn1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.05), M.crimson); btn1.position.set(-0.14, 0.13, 0.13);
        const btn2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.05), M.emerald); btn2.position.set(-0.04, 0.13, 0.13);
        g.add(rL, rR, btn1, btn2);
        return { group: g, update: (t) => { rL.rotation.y = -t * 2.1; rR.rotation.y = -t * 2.1; } };
    }

    function makeWattGovernor(THREE, M) {
        // Regulador centrífugo clásico de Watt: símbolo físico de autocorrección
        const g = new THREE.Group();
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.06, 18), M.iron); base.position.y = 0.03;
        const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 12), M.steel); spindle.position.y = 0.39;
        const rotor = new THREE.Group(); rotor.position.y = 0.68;
        const arms = [];
        [-1, 1].forEach((sgn) => {
            const piv = new THREE.Group();
            const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8), M.brass);
            rod.position.y = -0.17;
            const ball = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), M.brass);
            ball.position.y = -0.34;
            piv.add(rod, ball);
            rotor.add(piv);
            arms.push({ piv, sgn });
        });
        const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 14), M.copper);
        collar.position.y = 0.30;
        g.add(base, spindle, rotor, collar);
        return {
            group: g,
            update: (t) => {
                rotor.rotation.y = t * 3.2;
                const spread = 0.32 + (0.5 + 0.5 * Math.sin(t * 1.8)) * 0.38;
                arms.forEach((a) => { a.piv.rotation.z = a.sgn * spread; });
                collar.position.y = 0.24 + spread * 0.24;
            }
        };
    }

    function makeAnalogMeter(THREE, M, craft) {
        const g = new THREE.Group();
        g.add(craft.createBeveledPlaque(THREE, 0.36, 0.32, 0.14, 0.04, M.iron).translateY(0.16));
        const face = new THREE.Mesh(new THREE.CircleGeometry(0.13, 24), M.protractor); face.position.set(0, 0.17, 0.085);
        const ndl = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.12, 0.012), M.crimson);
        ndl.geometry.translate(0, 0.05, 0); ndl.position.set(0, 0.14, 0.095);
        g.add(face, ndl);
        return { group: g, needle: ndl };
    }

    function buildThemeDetailProps(THREE, tex, primaryActorTipo, allActorTipos, palColors, registerUpdate, primaryFreq) {
        const craft = global.ModularMaterialCraft;
        if (!craft || !craft.createCraftMaterials) return null;
        const M = craft.createCraftMaterials(THREE, tex, palColors);
        const g = new THREE.Group();
        const yFloor = -0.46;
        const tipo = String(primaryActorTipo || '');
        const pFreq = Number(primaryFreq || 1.35);
        const hasMultiple = Array.isArray(allActorTipos) && allActorTipos.length > 1;

        if (tipo === 'brujula_temario') {
            // Señalador direccional de temario (4 flechas coloridas) + reloj de bolsillo + pila de 3 libros del temario
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.72, 12), M.brass);
            post.position.set(-1.12, yFloor + 0.36, -0.42);
            const blades = [];
            [M.p1, M.p2, M.p3, M.copper].forEach((bm, i) => {
                const b = craft.createBeveledPlaque(THREE, 0.34, 0.08, 0.025, 0.015, bm);
                b.position.set(-1.12, yFloor + 0.32 + i * 0.11, -0.42);
                b.rotation.y = (i - 1.5) * 0.65;
                g.add(b); blades.push(b);
            });
            const watch = makePocketWatch(THREE, tex, M);
            watch.group.position.set(1.06, yFloor + 0.03, 0.58);
            const bk1 = craft.createMiniatureBook(THREE, 0.42, 0.08, 0.32, M.leatherRed, M.paper, M.brass); bk1.position.set(1.06, yFloor + 0.04, -0.42);
            const bk2 = craft.createMiniatureBook(THREE, 0.38, 0.075, 0.28, M.leatherNavy, M.paper, M.brass); bk2.position.set(1.06, yFloor + 0.12, -0.42); bk2.rotation.y = 0.18;
            const bk3 = craft.createMiniatureBook(THREE, 0.34, 0.07, 0.26, M.leatherGreen, M.paper, M.brass); bk3.position.set(1.06, yFloor + 0.195, -0.42); bk3.rotation.y = -0.14;
            g.add(post, watch.group, bk1, bk2, bk3);
            registerUpdate((t) => {
                watch.update(t);
                blades.forEach((b, i) => { b.rotation.y = (i - 1.5) * 0.65 + Math.sin(t * 1.4 + i) * 0.16; });
            });

        } else if (tipo === 'arbol_taxonomico') {
            // Fichero taxonómico de madera y latón con 2 cajones deslizándose + lupa de clasificación
            const cab = new THREE.Group(); cab.position.set(-1.06, yFloor, 0.36); cab.rotation.y = 0.38;
            cab.add(craft.createBeveledPlaque(THREE, 0.48, 0.42, 0.36, 0.03, M.wood).translateY(0.21));
            const dr1 = craft.createBeveledPlaque(THREE, 0.40, 0.14, 0.32, 0.02, M.woodLight); dr1.position.set(0, 0.12, 0.06);
            const dr2 = craft.createBeveledPlaque(THREE, 0.40, 0.14, 0.32, 0.02, M.woodLight); dr2.position.set(0, 0.30, 0.06);
            const knob1 = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), M.brass); knob1.position.set(0, 0, 0.18); dr1.add(knob1);
            const knob2 = knob1.clone(); dr2.add(knob2);
            const card1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.10, 0.02), M.p1); card1.position.set(0, 0.06, 0.04); dr1.add(card1);
            const card2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.10, 0.02), M.p2); card2.position.set(0, 0.06, 0.04); dr2.add(card2);
            cab.add(dr1, dr2);
            const watch = makePocketWatch(THREE, tex, M); watch.group.position.set(1.04, yFloor + 0.03, 0.38);
            g.add(cab, watch.group);
            registerUpdate((t) => {
                dr1.position.z = 0.06 + (0.5 + 0.5 * Math.sin(t * 1.5)) * 0.14;
                dr2.position.z = 0.06 + (0.5 + 0.5 * Math.sin(t * 1.5 + Math.PI)) * 0.14;
                watch.update(t);
            });

        } else if (tipo === 'carrusel_4_estaciones') {
            // 4 Balizas de fase iluminadas secuencialmente alrededor del carrusel + cronómetro científico
            const beacons = [];
            const bCols = [0x38bdf8, 0xfacc15, 0x10b981, 0xf43f5e];
            for (let i = 0; i < 4; i++) {
                const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
                const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 0.18, 16), M.brass);
                ped.position.set(Math.cos(a) * 1.38, yFloor + 0.09, Math.sin(a) * 1.38);
                const orbMat = new THREE.MeshPhysicalMaterial({ color: bCols[i], emissive: bCols[i], emissiveIntensity: 0.35, roughness: 0.15, clearcoat: 0.9 });
                const orb = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 16), orbMat);
                orb.position.set(Math.cos(a) * 1.38, yFloor + 0.24, Math.sin(a) * 1.38);
                g.add(ped, orb); beacons.push({ orb, mat: orbMat, idx: i });
            }
            const sw = makePocketWatch(THREE, tex, M); sw.group.position.set(0, yFloor + 0.03, 1.32);
            g.add(sw.group);
            registerUpdate((t) => {
                sw.update(t);
                const active = (t * 0.8) % 4;
                beacons.forEach((b) => {
                    const glow = Math.max(0, 1 - Math.abs(((active - b.idx + 4) % 4) - 0.5));
                    b.mat.emissiveIntensity = 0.22 + glow * 1.4;
                    b.orb.scale.setScalar(0.88 + glow * 0.32);
                });
            });

        } else if (tipo === 'microscopio_optico') {
            // Gradilla de 5 tubos de ensayo coloridos + caja de portaobjetos + cuaderno de laboratorio
            const rack = makeTestTubeRack(THREE, M);
            rack.group.position.set(0.02, yFloor, 0.62);
            const labBook = craft.createMiniatureBook(THREE, 0.44, 0.06, 0.34, M.leatherGreen, M.paper, M.brass);
            labBook.position.set(-1.12, yFloor + 0.03, 0.56); labBook.rotation.y = 0.26;
            const slideBox = craft.createBeveledPlaque(THREE, 0.34, 0.08, 0.24, 0.02, M.wood);
            slideBox.position.set(1.12, yFloor + 0.04, 0.56); slideBox.rotation.y = -0.22;
            g.add(rack.group, labBook, slideBox);
            registerUpdate((t) => { rack.update(t); });

        } else if (tipo === 'lupa_optica') {
            // Cámara de campo vintage sobre mini-trípode + 3 marcadores numerados de evidencia empírica + regla graduada
            const camG = new THREE.Group(); camG.position.set(-1.18, yFloor, -0.44); camG.rotation.y = 0.52;
            for (let l = 0; l < 3; l++) {
                const a = (l / 3) * Math.PI * 2;
                const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.009, 0.38, 8), M.wood);
                leg.position.set(Math.cos(a) * 0.09, 0.18, Math.sin(a) * 0.09); leg.rotation.z = Math.cos(a) * 0.24;
                camG.add(leg);
            }
            const cBody = craft.createBeveledPlaque(THREE, 0.30, 0.20, 0.16, 0.03, M.iron); cBody.position.y = 0.42;
            const cLens = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.076, 0.14, 18), M.brass); cLens.rotation.x = Math.PI / 2; cLens.position.set(0, 0.42, 0.12);
            camG.add(cBody, cLens);
            // 3 Marcadores amarillos de evidencia
            [[-0.98, 0.48], [-0.46, 0.56], [-0.14, -0.52]].forEach(([ex, ez]) => {
                const tent = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.12, 3), M.p3);
                tent.position.set(ex, yFloor + 0.06, ez); g.add(tent);
            });
            const ruler = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.025, 0.10), M.ruler);
            ruler.position.set(0.32, yFloor + 0.02, 0.66);
            g.add(camG, ruler);
            registerUpdate((t) => { camG.rotation.y = 0.52 + Math.sin(t * 1.1) * 0.22; });

        } else if (tipo === 'engranajes_sincronizados') {
            // Regulador centrífugo de Watt (autocorrección física) + medidor analógico estabilizándose
            const gov = makeWattGovernor(THREE, M); gov.group.position.set(-1.32, yFloor, 0.34);
            const meter = makeAnalogMeter(THREE, M, craft); meter.group.position.set(1.26, yFloor, 0.38); meter.group.rotation.y = -0.35;
            g.add(gov.group, meter.group);
            registerUpdate((t) => {
                gov.update(t);
                // La aguja oscila y se corrige hacia el centro óptimo (0 rad)
                meter.needle.rotation.z = Math.sin(t * 2.8) * Math.exp(-((t % 3.0) * 0.9)) * 0.95;
            });

        } else if (tipo === 'histograma_barras') {
            // Ábaco con cuentas móviles + gráfica de pastel 3D giratoria (o micrófono si es Contraste Dual)
            const ab = makeAbacus(THREE, M);
            ab.group.position.set(hasMultiple ? -1.32 : -1.24, yFloor, 0.52); ab.group.rotation.y = 0.36;
            const pie = makePieChart3D(THREE, M);
            pie.group.position.set(hasMultiple ? -0.34 : 1.22, yFloor, 0.54);
            g.add(ab.group, pie.group);
            if (hasMultiple && allActorTipos.includes('cuaderno_hojeo')) {
                // Contraste Dual: puente dorado "VS" con flechas opuestas entre Cuantitativo y Cualitativo
                const bridgeArc = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.78, yFloor + 1.04, 0), new THREE.Vector3(0, yFloor + 1.38, 0), new THREE.Vector3(0.84, yFloor + 1.04, 0)]);
                g.add(new THREE.Mesh(new THREE.TubeGeometry(bridgeArc, 24, 0.022, 10, false), M.brass));
                const vsOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), M.p3);
                vsOrb.position.set(0, yFloor + 1.38, 0);
                g.add(vsOrb);
                registerUpdate((t) => { ab.update(t); pie.update(t); vsOrb.rotation.y = t * 1.8; });
            } else {
                registerUpdate((t) => { ab.update(t); pie.update(t); });
            }

        } else if (tipo === 'microfono_ondas') {
            // Grabadora vintage de carrete abierto + taza de diálogo humeante + 2 globos de diálogo 3D
            const rec = makeReelRecorder(THREE, M, craft); rec.group.position.set(0.02, yFloor, 0.62);
            const bubbles = [];
            [[-0.94, yFloor + 1.18, -0.34, M.p1], [0.94, yFloor + 1.12, -0.34, M.p2]].forEach(([bx, by, bz, mat], idx) => {
                const bub = new THREE.Group(); bub.position.set(bx, by, bz);
                bub.add(craft.createBeveledPlaque(THREE, 0.36, 0.24, 0.07, 0.08, mat));
                const tail = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.12, 4), mat); tail.rotation.z = idx === 0 ? -0.4 : 0.4; tail.position.set(idx === 0 ? -0.08 : 0.08, -0.15, 0);
                bub.add(tail); g.add(bub); bubbles.push({ m: bub, baseY: by, idx });
            });
            g.add(rec.group);
            registerUpdate((t) => {
                rec.update(t);
                bubbles.forEach((b) => {
                    b.m.position.y = b.baseY + Math.sin(t * 2.2 + b.idx * 2.0) * 0.07;
                    b.m.scale.setScalar(0.92 + Math.sin(t * 2.6 + b.idx * 1.5) * 0.12);
                });
            });

        } else if (tipo === 'balanza_clasica') {
            // Enfoque Mixto / Tríada: dos cintas espirales (Cuantitativo + Cualitativo) convergiendo hacia la síntesis + juego de pesas calibradas
            const pulses = [];
            const curves = [];
            [-1, 1].forEach((sgn, idx) => {
                const cv = new THREE.CatmullRomCurve3([
                    new THREE.Vector3(sgn * 1.18, yFloor + 0.14, 0.36),
                    new THREE.Vector3(sgn * 0.72, yFloor + 0.78, -0.38),
                    new THREE.Vector3(0, yFloor + 1.52, 0)
                ]);
                g.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 24, 0.016, 8, false), idx === 0 ? M.p1 : M.p2));
                const orb = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), idx === 0 ? M.p1 : M.p2);
                g.add(orb); curves.push(cv); pulses.push({ m: orb, off: idx * 0.5 });
            });
            // Bloque de pesas calibradas en latón
            const wBlock = craft.createBeveledPlaque(THREE, 0.48, 0.08, 0.24, 0.02, M.wood); wBlock.position.set(-1.14, yFloor + 0.04, 0.42);
            g.add(wBlock);
            for (let w = 0; w < 3; w++) {
                const wt = new THREE.Mesh(new THREE.CylinderGeometry(0.032 + w * 0.012, 0.04 + w * 0.012, 0.09 + w * 0.04, 14), M.brass);
                wt.position.set(-1.26 + w * 0.12, yFloor + 0.12 + w * 0.02, 0.42); g.add(wt);
            }
            registerUpdate((t) => {
                pulses.forEach((p, i) => {
                    const f = (t * 0.52 + p.off) % 1.0;
                    p.m.position.copy(curves[i].getPoint(craft.easeInOutCubic(f)));
                });
            });

        } else if (tipo === 'embudo_deductivo') {
            // 3 Aros lógicos concéntricos alrededor del embudo + tomo sellado "Ley General"
            const rings = [];
            [0.64, 0.48, 0.32].forEach((r, i) => {
                const rg = new THREE.Mesh(new THREE.TorusGeometry(r, 0.014, 10, 32), i === 0 ? M.brass : (i === 1 ? M.p1 : M.p2));
                rg.rotation.x = Math.PI / 2; rg.position.set(0, yFloor + 1.18 - i * 0.24, 0);
                g.add(rg); rings.push({ m: rg, idx: i });
            });
            const lawBook = craft.createMiniatureBook(THREE, 0.48, 0.10, 0.36, M.leatherRed, M.paper, M.brass);
            lawBook.position.set(1.16, yFloor + 0.05, -0.22); lawBook.rotation.y = -0.35;
            g.add(lawBook);
            registerUpdate((t) => {
                rings.forEach((r) => { r.m.rotation.z = t * (0.9 + r.idx * 0.4) * (r.idx % 2 === 0 ? 1 : -1); });
            });

        } else if (tipo === 'cubo_descomposicion') {
            // 4 Mini-engranajes extruidos girando en las esquinas del pedestal hexagonal + escuadra de arquitecto
            const miniGears = [];
            [[-0.96, -0.58], [0.96, -0.58], [-0.96, 0.58], [0.96, 0.58]].forEach(([gx, gz], i) => {
                const mg = craft.createExtrudedGear(THREE, 0.16, 10, 0.05, i % 2 === 0 ? M.brass : M.p1, 0.04);
                mg.rotation.x = Math.PI / 2; mg.position.set(gx, yFloor + 0.04, gz);
                g.add(mg); miniGears.push({ m: mg, dir: i % 2 === 0 ? 1 : -1 });
            });
            const triRule = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.03, 3), M.ruler);
            triRule.position.set(0, yFloor + 0.03, 0.68);
            g.add(triRule);
            registerUpdate((t) => { miniGears.forEach((mg) => { mg.m.rotation.z = t * 1.4 * mg.dir; }); });

        } else if (tipo === 'torre_niveles') {
            // 4 Balizas cromáticas de profundidad ascendente (Exploratorio -> Descriptivo -> Correlacional -> Explicativo)
            const cols = [0x38bdf8, 0x6366f1, 0x10b981, 0xfacc15];
            const pillars = [];
            cols.forEach((hex, i) => {
                const a = -0.75 + i * 0.52;
                const h = 0.22 + i * 0.16;
                const mat = new THREE.MeshPhysicalMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.35, roughness: 0.2, clearcoat: 0.7 });
                const col = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, h, 14), mat);
                col.position.set(Math.cos(a) * 1.24, yFloor + h / 2, Math.sin(a) * 1.02);
                g.add(col); pillars.push({ mat, idx: i });
            });
            registerUpdate((t) => {
                const step = craft.dwellStep(t * 0.16 * 1.35, 4);
                pillars.forEach((p) => {
                    const prox = Math.max(0, 1 - Math.abs(step - p.idx));
                    p.mat.emissiveIntensity = 0.2 + prox * 1.4;
                });
            });

        } else if (tipo === 'telescopio_explorador') {
            // Mini esfera armilar celeste giratoria + farol cálido de explorador
            const armG = new THREE.Group(); armG.position.set(-1.12, yFloor + 0.34, -0.44);
            const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.016, 10, 28), M.brass);
            const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.014, 10, 24), M.copper); r2.rotation.x = Math.PI / 2;
            const earth = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 16), M.p1);
            const st = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.09, 0.16, 14), M.brass); st.position.y = -0.26;
            armG.add(r1, r2, earth, st);

            const lant = new THREE.Group(); lant.position.set(0.16, yFloor + 0.18, 0.78);
            lant.add(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.24, 16), M.glass));
            const lCore = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
            const lTop = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.10, 14), M.brass); lTop.position.y = 0.16;
            const lBot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.13, 0.05, 16), M.brass); lBot.position.y = -0.14;
            lant.add(lCore, lTop, lBot);
            g.add(armG, lant);
            registerUpdate((t) => {
                r1.rotation.y = t * 1.1; r2.rotation.z = -t * 1.3;
                lCore.scale.setScalar(0.90 + Math.sin(t * 9.0) * 0.14);
            });

        } else if (tipo === 'escaner_perfil') {
            // Rueda 3D de atributos descriptivos girando + torres de escáner vertical con marcadores luminosos
            const wheel = new THREE.Group(); wheel.position.set(-1.12, yFloor + 0.42, 0.36); wheel.rotation.y = 0.35;
            const wCols = [0x38bdf8, 0x10b981, 0xfacc15, 0xf43f5e, 0xa855f7, 0xf97316];
            wCols.forEach((hex, i) => {
                const a = (i / wCols.length) * Math.PI * 2;
                const seg = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.14, 0.04), new THREE.MeshPhysicalMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.35, clearcoat: 0.7 }));
                seg.position.set(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0);
                seg.rotation.z = a;
                wheel.add(seg);
            });
            const wStand = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.08, 0.42, 12), M.brass); wStand.position.set(-1.12, yFloor + 0.21, 0.36);
            g.add(wheel, wStand);
            registerUpdate((t) => { wheel.rotation.z = t * 1.1; });

        } else if (tipo === 'cadena_causal') {
            // Voltímetro analógico conectado al foco (salta al caer el 5to dominó!) + péndulo disparador en el 1er dominó + bobinas de relé
            const meter = makeAnalogMeter(THREE, M, craft);
            meter.group.position.set(1.22, yFloor, 0.46); meter.group.rotation.y = -0.45;

            const pendFrame = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.02, 10, 20, Math.PI), M.brass);
            pendFrame.position.set(-1.52, yFloor + 0.42, 0); pendFrame.rotation.y = Math.PI / 2;
            const pendPiv = new THREE.Group(); pendPiv.position.set(-1.52, yFloor + 0.64, 0);
            const pRod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8), M.steel); pRod.position.y = -0.17;
            const pBall = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 16), M.copper); pBall.position.y = -0.34;
            pendPiv.add(pRod, pBall);

            // 2 Bobinas de cobre de relé junto al circuito
            const coil1 = craft.createCoiledSpring(THREE, 0.055, 0.16, 5, 0.012, M.copper); coil1.position.set(0.76, yFloor + 0.12, -0.36);
            const coil2 = craft.createCoiledSpring(THREE, 0.055, 0.16, 5, 0.012, M.copper); coil2.position.set(0.96, yFloor + 0.12, -0.36);

            g.add(meter.group, pendFrame, pendPiv, coil1, coil2);
            registerUpdate((t) => {
                const cyc = (t * 0.22 * pFreq) % 1.0;
                // Péndulo golpeando suavemente antes de caer el primer dominó
                const hit = cyc < 0.12 ? Math.sin((cyc / 0.12) * Math.PI) : 0;
                pendPiv.rotation.z = -0.55 + hit * 0.92;
                // Voltímetro disparándose justo cuando el foco Edison se enciende
                const lit = (cyc >= 0.56 && cyc < 0.86) ? 1.0 : 0.0;
                meter.needle.rotation.z = 0.85 - lit * 1.65 + Math.sin(t * 14) * lit * 0.05;
            });

        } else {
            // Para los 10 actores extendidos y cualquier diapositiva futura: reloj de precisión + 2 prismas temáticos giratorios
            const sw = makePocketWatch(THREE, tex, M); sw.group.position.set(-1.18, yFloor + 0.03, 0.48);
            const bk = craft.createMiniatureBook(THREE, 0.40, 0.08, 0.30, M.leatherNavy, M.paper, M.brass); bk.position.set(1.18, yFloor + 0.04, 0.48); bk.rotation.y = -0.3;
            const gem1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), M.p1); gem1.position.set(-1.18, yFloor + 0.34, -0.44);
            const gem2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), M.p3); gem2.position.set(1.18, yFloor + 0.34, -0.44);
            g.add(sw.group, bk, gem1, gem2);
            registerUpdate((t) => {
                sw.update(t);
                gem1.rotation.y = t * 1.5; gem1.position.y = yFloor + 0.34 + Math.sin(t * 2.0) * 0.04;
                gem2.rotation.y = -t * 1.5; gem2.position.y = yFloor + 0.34 + Math.cos(t * 2.0) * 0.04;
            });
        }

        return g;
    }

    global.ModularThemeDetailProps = { buildThemeDetailProps };
})(window);
