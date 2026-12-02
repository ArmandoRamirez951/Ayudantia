/**
 * catalog/bespokeIdeaSynthesizer.js
 * ============================================================================
 * 12 Esculturas 3D Físicas Súper Originales en Three.js PBR (para elevar el
 * catálogo a 39 actores físicos únicos) pensadas especialmente para dar
 * máxima originalidad al agregar nuevas diapositivas, actualizar existentes o
 * pulsar "Crear otra animación":
 *  1. reloj_mecanismo_tourbillon       -> Precisión / Procesos / Sistemas / Tiempo
 *  2. celula_adn_biolab                -> Biología / Genética / Salud / Medicina
 *  3. red_neuronal_arquitectura        -> IA / Software / Redes / Datos / Algoritmos
 *  4. globo_economico_mercadeo         -> Economía / Finanzas / Negocios / Global
 *  5. puente_arquitectonico_estructura -> Arquitectura / Ingeniería / Proyectos / Estructura
 *  6. prisma_optico_espectro           -> Óptica / Física / Teoría / Perspectivas / Creatividad
 *  7. teatro_dialogo_comunicacion      -> Comunicación / Sociedad / Psicología / Cultura
 *  8. ecosistema_energia_renovable     -> Ecología / Sostenibilidad / Energía / Naturaleza
 *  9. tablero_estrategia_ajedrez       -> Estrategia / Decisiones / Gestión / Liderazgo
 * 10. laboratorio_atomo_molecular      -> Química / Física / Ciencia / Innovación
 * 11. prensa_imprenta_editorial        -> Literatura / Redacción / Tesis / Publicación
 * 12. brujula_navegacion_innovacion    -> Innovación / Emprendimiento / Visión / Futuro
 * ============================================================================
 */
(function (global) {
    'use strict';

    const BESPOKE_TYPES = new Set([
        'reloj_mecanismo_tourbillon',
        'celula_adn_biolab',
        'red_neuronal_arquitectura',
        'globo_economico_mercadeo',
        'puente_arquitectonico_estructura',
        'prisma_optico_espectro',
        'teatro_dialogo_comunicacion',
        'ecosistema_energia_renovable',
        'tablero_estrategia_ajedrez',
        'laboratorio_atomo_molecular',
        'prensa_imprenta_editorial',
        'brujula_navegacion_innovacion'
    ]);

    function hasBespokeActor(tipo) {
        return BESPOKE_TYPES.has(String(tipo || ''));
    }

    function makeChessPiece(THREE, profilePts, mat) {
        return new THREE.Mesh(new THREE.LatheGeometry(profilePts, 24), mat);
    }

    function createBespokeActor(THREE, tex, actorSpec, M, craft) {
        const g = new THREE.Group();
        const tipo = String(actorSpec.tipo || '');
        const freq = Number(actorSpec.frecuencia || 1.3);
        const phase = Number(actorSpec.fase || 0);
        let updateFn = () => {};

        switch (tipo) {
            case 'reloj_mecanismo_tourbillon': {
                // Mecanismo suizo Tourbillon esqueleto girando en 2 ejes + volante oscilante rápido + rubíes sintéticos + puente grabado
                const frameRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.048, 16, 48), M.brass);
                frameRing.position.y = 0.78;
                const bridge = craft.createBeveledPlaque(THREE, 1.36, 0.14, 0.08, 0.04, M.steel);
                bridge.position.set(0, 0.78, -0.06);
                const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.22, 24), M.iron); ped.position.y = 0.11;

                // Rubíes en los cojinetes del puente
                const rubyMat = new THREE.MeshPhysicalMaterial({ color: 0xe11d48, emissive: 0xbe123c, emissiveIntensity: 0.45, roughness: 0.12, clearcoat: 1.0 });
                [-0.52, 0, 0.52].forEach((rx) => {
                    const rb = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.11, 16), rubyMat);
                    rb.rotation.x = Math.PI / 2; rb.position.set(rx, 0.78, -0.04); g.add(rb);
                });

                // Jaula Tourbillon giratoria en eje Y y Z
                const cage = new THREE.Group(); cage.position.set(0, 0.78, 0.02);
                const cageRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.022, 12, 36), M.copper);
                const gearBig = craft.createExtrudedGear(THREE, 0.34, 16, 0.05, M.brass, 0.10);
                const balanceWheel = new THREE.Group();
                balanceWheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 10, 28), M.p3));
                balanceWheel.add(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.025, 0.02), M.steel));
                const hairspring = craft.createCoiledSpring(THREE, 0.11, 0.08, 4, 0.009, M.p1);
                hairspring.rotation.x = Math.PI / 2;
                cage.add(cageRing, gearBig, balanceWheel, hairspring);

                // Dos engranajes auxiliares engranados a izquierda y derecha
                const gL = craft.createExtrudedGear(THREE, 0.24, 12, 0.06, M.steel, 0.06); gL.position.set(-0.56, 0.44, 0.02);
                const gR = craft.createExtrudedGear(THREE, 0.24, 12, 0.06, M.p1, 0.06); gR.position.set(0.56, 0.44, 0.02);

                g.add(ped, frameRing, bridge, cage, gL, gR);
                updateFn = (t) => {
                    // Ritmo relojero con pulsos discretos + volante de alta frecuencia
                    const tick = Math.floor(t * 2.5) + craft.easeOutCubic((t * 2.5) % 1);
                    cage.rotation.y = tick * 0.28 * freq;
                    gearBig.rotation.z = -t * 1.1 * freq;
                    balanceWheel.rotation.z = Math.sin(t * 9.5 + phase) * 0.85;
                    gL.rotation.z = t * 1.45 * freq;
                    gR.rotation.z = -t * 1.45 * freq;
                };
                break;
            }

            case 'celula_adn_biolab': {
                // Doble hélice de ADN vibrante girando + célula translúcida con núcleo y orgánulos orbitando + placa biológica
                const dna = new THREE.Group(); dna.position.set(-0.28, 0.10, 0);
                const pairCols = [0x38bdf8, 0xf43f5e, 0x10b981, 0xfacc15];
                const ptsA = [], ptsB = [];
                for (let i = 0; i <= 14; i++) {
                    const a = i * 0.52;
                    const y = i * 0.085;
                    ptsA.push(new THREE.Vector3(Math.cos(a) * 0.26, y, Math.sin(a) * 0.26));
                    ptsB.push(new THREE.Vector3(-Math.cos(a) * 0.26, y, -Math.sin(a) * 0.26));
                    if (i > 0 && i < 14) {
                        const cHex = pairCols[i % 4];
                        const rMat = new THREE.MeshPhysicalMaterial({ color: cHex, emissive: cHex, emissiveIntensity: 0.35, roughness: 0.2, clearcoat: 0.7 });
                        const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.50, 10), rMat);
                        rung.rotation.z = Math.PI / 2; rung.rotation.y = -a; rung.position.y = y;
                        const n1 = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 12), M.p1); n1.position.set(Math.cos(a) * 0.26, y, Math.sin(a) * 0.26);
                        const n2 = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 12), M.p2); n2.position.set(-Math.cos(a) * 0.26, y, -Math.sin(a) * 0.26);
                        dna.add(rung, n1, n2);
                    }
                }
                dna.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsA), 42, 0.024, 10, false), M.brass));
                dna.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsB), 42, 0.024, 10, false), M.copper));

                // Esfera celular translúcida con núcleo y 3 orgánulos a la derecha
                const cell = new THREE.Group(); cell.position.set(0.68, 0.66, 0.06);
                cell.add(new THREE.Mesh(new THREE.SphereGeometry(0.38, 28, 24), M.glass));
                const nucleus = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 1), M.p3);
                const orgs = [];
                for (let o = 0; o < 3; o++) {
                    const om = new THREE.Mesh(new THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(0.036, 0.08, 6, 10) : new THREE.SphereGeometry(0.052, 12, 12), o % 2 === 0 ? M.emerald : M.p1);
                    cell.add(om); orgs.push({ m: om, ph: o * 2.09 });
                }
                cell.add(nucleus);
                const cellPed = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.16, 20), M.steel); cellPed.position.set(0.68, 0.08, 0.06);

                g.add(dna, cell, cellPed);
                updateFn = (t) => {
                    dna.rotation.y = t * 1.05 * freq;
                    cell.position.y = 0.66 + Math.sin(t * 1.6 + phase) * 0.06;
                    nucleus.rotation.y = -t * 1.2;
                    orgs.forEach((o) => {
                        const a = t * 1.4 + o.ph;
                        o.m.position.set(Math.cos(a) * 0.22, Math.sin(a * 1.3) * 0.14, Math.sin(a) * 0.22);
                    });
                };
                break;
            }

            case 'red_neuronal_arquitectura': {
                // Red Neuronal escultórica de 3 capas (3 -> 4 -> 3 nodos cristalinos) con filamentos de fibra óptica y paquetes de datos viajando capa por capa
                const layerXs = [-0.94, 0.0, 0.94];
                const layerCounts = [3, 4, 3];
                const layers = [];
                layerXs.forEach((lx, li) => {
                    const cnt = layerCounts[li];
                    const nodes = [];
                    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.92), M.iron); post.position.set(lx, 0.03, 0); g.add(post);
                    for (let ni = 0; ni < cnt; ni++) {
                        const y = 0.28 + (ni / Math.max(1, cnt - 1)) * 0.84;
                        const z = (ni % 2 === 0 ? -0.18 : 0.18);
                        const nMat = new THREE.MeshPhysicalMaterial({
                            color: li === 0 ? M.c1 : (li === 1 ? M.c3 : M.c2),
                            emissive: li === 0 ? M.c1 : (li === 1 ? M.c3 : M.c2),
                            emissiveIntensity: 0.30, roughness: 0.16, clearcoat: 0.9
                        });
                        const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), nMat);
                        mesh.position.set(lx, y, z);
                        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.012, 8, 22), M.brass);
                        ring.position.set(lx, y, z); ring.rotation.y = Math.PI / 2;
                        g.add(mesh, ring);
                        nodes.push({ pos: new THREE.Vector3(lx, y, z), mesh, mat: nMat });
                    }
                    layers.push(nodes);
                });

                // Conexiones sinápticas + pulsos viajando en cascada
                const pulses = [];
                for (let li = 0; li < 2; li++) {
                    layers[li].forEach((nA, ia) => {
                        layers[li + 1].forEach((nB, ib) => {
                            if ((ia + ib) % 2 === 0 || ib === ia) {
                                const curve = new THREE.LineCurve3(nA.pos, nB.pos);
                                g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 4, 0.008, 6, false), M.steel));
                                if (pulses.length < 8) {
                                    const pOrb = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfff08a }));
                                    g.add(pOrb);
                                    pulses.push({ m: pOrb, curve, layer: li, off: (pulses.length * 0.18) % 1 });
                                }
                            }
                        });
                    });
                }

                updateFn = (t) => {
                    const cyc = (t * 0.55 * freq + phase) % 1.0;
                    layers.forEach((lay, li) => {
                        lay.forEach((n, ni) => {
                            n.mesh.rotation.y = t * (1.1 + li * 0.3) + ni;
                            const wave = Math.max(0, Math.sin((cyc - li * 0.28) * Math.PI * 2));
                            n.mat.emissiveIntensity = 0.22 + wave * 1.1;
                        });
                    });
                    pulses.forEach((p) => {
                        const local = ((t * 0.72 * freq + p.off) % 1.0);
                        p.m.position.copy(p.curve.getPoint(craft.easeInOutCubic(local)));
                    });
                };
                break;
            }

            case 'globo_economico_mercadeo': {
                // Globo terráqueo de latón con meridianos + arcos comerciales orbitando + columnas de monedas doradas + flecha ascendente de crecimiento
                const pedPts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.32, 0), new THREE.Vector2(0.14, 0.16), new THREE.Vector2(0.10, 0.32), new THREE.Vector2(0, 0.34)];
                const ped = new THREE.Mesh(new THREE.LatheGeometry(pedPts, 24), M.brass); ped.position.set(-0.24, 0, 0);
                const cradle = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.028, 12, 36, Math.PI), M.brass);
                cradle.position.set(-0.24, 0.76, 0); cradle.rotation.z = -Math.PI / 2 - 0.35;

                const globe = new THREE.Group(); globe.position.set(-0.24, 0.76, 0); globe.rotation.z = -0.35;
                globe.add(new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 22), M.p1));
                for (let m = 0; m < 4; m++) {
                    const mer = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.012, 8, 32), M.brass);
                    mer.rotation.y = (m / 4) * Math.PI; globe.add(mer);
                }
                const eq = new THREE.Mesh(new THREE.TorusGeometry(0.435, 0.015, 8, 36), M.p3); eq.rotation.x = Math.PI / 2; globe.add(eq);

                // 3 Pilas de monedas doradas crecientes + cinta flecha ascendente a la derecha
                const stacks = [];
                [0.54, 0.84, 1.14].forEach((cx, i) => {
                    const h = 0.24 + i * 0.22;
                    const geom = new THREE.CylinderGeometry(0.12, 0.12, h, 22); geom.translate(0, h / 2, 0);
                    const st = new THREE.Mesh(geom, i === 2 ? M.brass : M.copper);
                    st.position.set(cx, 0.02, 0.16);
                    g.add(st); stacks.push({ m: st, ph: i * 0.7 });
                });
                const trendCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.42, 0.34, 0.34), new THREE.Vector3(0.84, 0.64, 0.34), new THREE.Vector3(1.22, 1.12, 0.34)]);
                const trendTube = new THREE.Mesh(new THREE.TubeGeometry(trendCurve, 24, 0.028, 10, false), M.emerald);
                const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.20, 12), M.emerald);
                arrowHead.position.set(1.26, 1.18, 0.34); arrowHead.rotation.z = -0.62;

                g.add(ped, cradle, globe, trendTube, arrowHead);
                updateFn = (t) => {
                    globe.rotation.y = t * 0.75 * freq;
                    stacks.forEach((s) => { s.m.scale.y = 0.82 + (0.5 + 0.5 * Math.sin(t * 2.0 + s.ph)) * 0.32; });
                    arrowHead.scale.setScalar(0.92 + Math.sin(t * 3.0) * 0.14);
                };
                break;
            }

            case 'puente_arquitectonico_estructura': {
                // Puente atirantado arquitectónico en miniatura con 2 torres gemelas, cables tensados de latón y vehículo/tranvía recorriendo la calzada
                const deck = craft.createBeveledPlaque(THREE, 2.56, 0.08, 0.44, 0.02, M.slate); deck.position.set(0, 0.36, 0);
                const roadLine = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.02, 0.04), M.p3); roadLine.position.set(0, 0.41, 0);
                g.add(deck, roadLine);

                [-0.68, 0.68].forEach((tx) => {
                    const legA = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.075, 1.24, 14), M.marble); legA.position.set(tx, 0.62, -0.20);
                    const legB = legA.clone(); legB.position.z = 0.20;
                    const cross1 = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, 0.48), M.brass); cross1.position.set(tx, 0.86, 0);
                    const cross2 = cross1.clone(); cross2.position.y = 1.18;
                    g.add(legA, legB, cross1, cross2);
                    // 4 Cables tensados por lado desde la cima de la torre al tablero
                    [-0.48, -0.26, 0.26, 0.48].forEach((dx) => {
                        [-0.18, 0.18].forEach((cz) => {
                            const cv = new THREE.LineCurve3(new THREE.Vector3(tx, 1.18, cz), new THREE.Vector3(tx + dx, 0.40, cz));
                            g.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 3, 0.009, 6, false), M.brass));
                        });
                    });
                });

                // Tranvía / tren de prueba cruzando suavemente sobre el puente
                const tram = new THREE.Group(); tram.position.set(0, 0.48, 0);
                tram.add(craft.createBeveledPlaque(THREE, 0.34, 0.14, 0.18, 0.03, M.p1));
                const headL = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10), M.p3); headL.position.set(0.18, 0, 0);
                tram.add(headL);
                g.add(tram);

                updateFn = (t) => {
                    tram.position.x = Math.sin(t * 0.85 * freq + phase) * 1.04;
                    tram.rotation.y = Math.cos(t * 0.85 * freq + phase) >= 0 ? 0 : Math.PI;
                };
                break;
            }

            case 'prisma_optico_espectro': {
                // Prisma óptico triangular de cristal sobre goniómetro de latón: recibe un rayo blanco desde un colimador y lo divide en 6 rayos del arcoíris hacia 6 cristales receptores
                const table = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.10, 32), M.brass); table.position.y = 0.05;
                const prismG = new THREE.Group(); prismG.position.y = 0.56;
                const prism = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.72, 3), M.glass);
                const prismEdge = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.04, 3), M.brass); prismEdge.position.y = 0.37;
                const prismBot = prismEdge.clone(); prismBot.position.y = -0.37;
                prismG.add(prism, prismEdge, prismBot);

                // Lámpara colimadora a la izquierda + haz blanco incidente
                const lamp = new THREE.Group(); lamp.position.set(-1.18, 0.56, 0);
                lamp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.30, 18), M.iron).rotateZ(Math.PI / 2));
                const lampStand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.56, 12), M.brass); lampStand.position.y = -0.28;
                lamp.add(lampStand);
                const whiteBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.96, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
                whiteBeam.rotation.z = Math.PI / 2; whiteBeam.position.set(-0.62, 0.56, 0);

                // 6 Rayos del espectro visible saliendo en abanico hacia 6 cristales receptores
                const specCols = [0xef4444, 0xf97316, 0xfacc15, 0x10b981, 0x38bdf8, 0xa855f7];
                const specGems = [];
                specCols.forEach((hex, i) => {
                    const ang = -0.34 + i * 0.136;
                    const rayMat = new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 1.1, transparent: true, opacity: 0.85 });
                    const end = new THREE.Vector3(1.18, 0.56 + Math.sin(ang) * 0.86, Math.sin(ang * 0.4) * 0.25);
                    const ray = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(0.22, 0.56, 0), end), 4, 0.016, 8, false), rayMat);
                    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.088, 0), new THREE.MeshPhysicalMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.55, roughness: 0.15, clearcoat: 1.0 }));
                    gem.position.copy(end);
                    g.add(ray, gem);
                    specGems.push({ m: gem, idx: i });
                });

                g.add(table, prismG, lamp, whiteBeam);
                updateFn = (t) => {
                    prismG.rotation.y = Math.sin(t * 0.7 * freq + phase) * 0.42;
                    specGems.forEach((sg) => {
                        sg.m.rotation.y = t * (1.4 + sg.idx * 0.18);
                        sg.m.scale.setScalar(0.88 + Math.sin(t * 3.0 + sg.idx * 0.8) * 0.20);
                    });
                };
                break;
            }

            case 'teatro_dialogo_comunicacion': {
                // Anfiteatro semicircular clásico de mármol y nogal + dos medallones de diálogo frente a frente + arcos acústicos concéntricos
                for (let tier = 0; tier < 3; tier++) {
                    const r = 0.62 + tier * 0.26;
                    const arc = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.08, 0.14 + tier * 0.10, 24, 1, false, Math.PI * 0.12, Math.PI * 0.76), tier % 2 === 0 ? M.marble : M.woodLight);
                    arc.position.set(0, 0.07 + tier * 0.05, -0.18);
                    g.add(arc);
                }
                const podium = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.48, 18), M.wood); podium.position.set(0, 0.24, 0.34);
                const book = craft.createMiniatureBook(THREE, 0.34, 0.06, 0.26, M.leatherRed, M.paper, M.brass); book.position.set(0, 0.52, 0.34); book.rotation.x = 0.25;

                // Dos medallones escultóricos de diálogo (emisor <-> receptor) + 3 ondas acústicas
                const medL = new THREE.Group(); medL.position.set(-0.72, 0.78, 0.12);
                medL.add(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 12, 26), M.brass));
                medL.add(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 24).rotateX(Math.PI / 2), M.p1));
                const medR = new THREE.Group(); medR.position.set(0.72, 0.78, 0.12);
                medR.add(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 12, 26), M.copper));
                medR.add(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 24).rotateX(Math.PI / 2), M.p2));

                const waves = [];
                for (let w = 0; w < 3; w++) {
                    const wm = new THREE.Mesh(new THREE.TorusGeometry(0.16 + w * 0.10, 0.014, 8, 24, Math.PI), M.p3);
                    wm.position.set(0, 0.78, 0.12);
                    g.add(wm); waves.push({ m: wm, off: w * 0.33 });
                }

                g.add(podium, book, medL, medR);
                updateFn = (t) => {
                    medL.position.y = 0.78 + Math.sin(t * 1.8 + phase) * 0.06;
                    medR.position.y = 0.78 + Math.sin(t * 1.8 + phase + Math.PI) * 0.06;
                    waves.forEach((w) => {
                        const ph = (t * 0.75 * freq + w.off) % 1.0;
                        w.m.scale.setScalar(0.65 + ph * 0.75);
                    });
                };
                break;
            }

            case 'ecosistema_energia_renovable': {
                // Aerogenerador cinético de 3 aspas aerodinámicas + panel solar azul siguiendo un sol dorado orbital + bosque estilizado
                const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.085, 1.18, 18), M.marble); tower.position.set(-0.46, 0.59, -0.10);
                const nacelle = craft.createBeveledPlaque(THREE, 0.14, 0.12, 0.24, 0.03, M.steel); nacelle.position.set(-0.46, 1.18, -0.06);
                const hub = new THREE.Group(); hub.position.set(-0.46, 1.18, 0.09);
                hub.add(new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.14, 14).rotateX(Math.PI / 2), M.brass));
                for (let b = 0; b < 3; b++) {
                    const a = (b / 3) * Math.PI * 2;
                    const piv = new THREE.Group(); piv.rotation.z = a;
                    const blade = craft.createBeveledPlaque(THREE, 0.075, 0.52, 0.018, 0.02, M.ivory);
                    blade.position.y = 0.28; blade.rotation.y = 0.22;
                    piv.add(blade); hub.add(piv);
                }

                // Panel solar siguiendo al sol orbital
                const solarStand = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 0.34, 12), M.steel); solarStand.position.set(0.64, 0.17, 0.20);
                const solarHead = new THREE.Group(); solarHead.position.set(0.64, 0.38, 0.20);
                solarHead.add(craft.createBeveledPlaque(THREE, 0.68, 0.04, 0.46, 0.02, M.brass));
                const cells = new THREE.Mesh(new THREE.PlaneGeometry(0.60, 0.38), M.blueprint); cells.rotation.x = -Math.PI / 2; cells.position.y = 0.035;
                solarHead.add(cells);

                // Sol dorado orbitando sobre el ecosistema + 2 árboles estilizados
                const sun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 18), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xf59e0b, emissiveIntensity: 1.4 }));
                [[-0.96, 0.34], [0.10, -0.44]].forEach(([tx, tz]) => {
                    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.26, 10), M.wood); tr.position.set(tx, 0.13, tz);
                    const cr1 = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 12), M.emerald); cr1.position.set(tx, 0.36, tz);
                    const cr2 = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.26, 12), M.p2); cr2.position.set(tx, 0.52, tz);
                    g.add(tr, cr1, cr2);
                });

                g.add(tower, nacelle, hub, solarStand, solarHead, sun);
                updateFn = (t) => {
                    hub.rotation.z = -t * 2.4 * freq;
                    const sa = Math.sin(t * 0.65 + phase) * 0.85;
                    sun.position.set(Math.sin(sa) * 1.15, 1.16 + Math.cos(sa) * 0.26, -0.28);
                    solarHead.rotation.z = -sa * 0.35;
                    solarHead.rotation.x = 0.35;
                };
                break;
            }

            case 'tablero_estrategia_ajedrez': {
                // Tablero de ajedrez de mármol y nogal + piezas torneadas (Rey, Dama, Torre) + Dama dorada ejecutando una jugada parabólica táctica
                const boardFrame = craft.createBeveledPlaque(THREE, 1.54, 0.08, 1.54, 0.04, M.wood); boardFrame.position.y = 0.04;
                g.add(boardFrame);
                for (let r = 0; r < 4; r++) {
                    for (let c = 0; c < 4; c++) {
                        const sq = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.32), (r + c) % 2 === 0 ? M.marble : M.iron);
                        sq.position.set(-0.48 + c * 0.32, 0.09, -0.48 + r * 0.32);
                        g.add(sq);
                    }
                }
                const kingPts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.12, 0), new THREE.Vector2(0.08, 0.08), new THREE.Vector2(0.06, 0.34), new THREE.Vector2(0.11, 0.44), new THREE.Vector2(0.05, 0.56), new THREE.Vector2(0, 0.60)];
                const rookPts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.11, 0), new THREE.Vector2(0.08, 0.08), new THREE.Vector2(0.07, 0.32), new THREE.Vector2(0.10, 0.38), new THREE.Vector2(0.10, 0.44), new THREE.Vector2(0, 0.44)];

                const king = makeChessPiece(THREE, kingPts, M.ivory); king.position.set(-0.48, 0.10, -0.48);
                const rook1 = makeChessPiece(THREE, rookPts, M.slate); rook1.position.set(0.48, 0.10, -0.48);
                const rook2 = makeChessPiece(THREE, rookPts, M.ivory); rook2.position.set(-0.48, 0.10, 0.48);

                // Dama dorada protagonista realizando saltos estratégicos en arco parabólico
                const queen = makeChessPiece(THREE, kingPts, M.brass);
                const ringMat = new THREE.MeshStandardMaterial({ color: M.c3, emissive: M.c3, emissiveIntensity: 0.9, transparent: true, opacity: 0.7 });
                const tacticalRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.016, 8, 28), ringMat);
                tacticalRing.rotation.x = Math.PI / 2; tacticalRing.position.y = 0.12;

                g.add(king, rook1, rook2, queen, tacticalRing);
                const waypoints = [[-0.16, 0.48], [0.48, 0.48], [0.16, -0.16], [-0.16, 0.48]];
                updateFn = (t) => {
                    const cyc = (t * 0.28 * freq + phase) % 1.0;
                    const seg = Math.floor(cyc * 3);
                    const loc = (cyc * 3) % 1;
                    const move = loc < 0.45 ? 0 : craft.easeInOutCubic((loc - 0.45) / 0.55);
                    const p0 = waypoints[seg], p1 = waypoints[seg + 1];
                    const x = p0[0] + (p1[0] - p0[0]) * move;
                    const z = p0[1] + (p1[1] - p0[1]) * move;
                    const arcY = Math.sin(move * Math.PI) * 0.38;
                    queen.position.set(x, 0.10 + arcY, z);
                    tacticalRing.position.set(p1[0], 0.12, p1[1]);
                    tacticalRing.scale.setScalar(0.85 + Math.sin(t * 4.5) * 0.20);
                };
                break;
            }

            case 'laboratorio_atomo_molecular': {
                // Red molecular cristalina + átomo de Bohr con 3 orbitales inclinados y electrones veloces + condensadores de vidrio
                const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.14, 24), M.steel); ped.position.y = 0.07;
                const atom = new THREE.Group(); atom.position.y = 0.78;
                const nuc1 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 18), M.p3); nuc1.position.set(-0.06, 0.04, 0);
                const nuc2 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 18), M.p1); nuc2.position.set(0.06, -0.04, 0.05);
                const nuc3 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 18, 18), M.crimson); nuc3.position.set(0.02, 0.06, -0.06);
                atom.add(nuc1, nuc2, nuc3);

                const orbitals = [];
                const tilts = [[0.55, 0.2, 0], [-0.55, 0.8, 1.04], [1.15, -0.4, 2.09]];
                tilts.forEach(([rx, ry, rz], i) => {
                    const og = new THREE.Group(); og.rotation.set(rx, ry, rz);
                    og.add(new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.015, 10, 42), i === 0 ? M.brass : (i === 1 ? M.p1 : M.p2)));
                    const elec = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 14), i === 0 ? M.p3 : M.ivory);
                    og.add(elec); atom.add(og);
                    orbitals.push({ og, elec, spd: 2.2 + i * 0.45, ph: i * 2.1 });
                });

                // Dos condensadores de vidrio flanqueando el átomo
                [-1.08, 1.08].forEach((cx, i) => {
                    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.76, 18), M.glass); tube.position.set(cx, 0.42, 0);
                    const coil = craft.createCoiledSpring(THREE, 0.055, 0.56, 6, 0.012, i === 0 ? M.p1 : M.p2); coil.position.set(cx, 0.42, 0);
                    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 16), M.brass); cap.position.set(cx, 0.82, 0);
                    g.add(tube, coil, cap);
                });

                g.add(ped, atom);
                updateFn = (t) => {
                    atom.rotation.y = t * 0.45 * freq;
                    orbitals.forEach((o) => {
                        const a = t * o.spd * freq + o.ph;
                        o.elec.position.set(Math.cos(a) * 0.58, Math.sin(a) * 0.58, 0);
                    });
                };
                break;
            }

            case 'prensa_imprenta_editorial': {
                // Imprenta clásica de tornillo de madera y latón presionando pergamino + hojas recién impresas elevándose en pila
                const postL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.06, 0.14), M.wood); postL.position.set(-0.52, 0.53, 0);
                const postR = postL.clone(); postR.position.x = 0.52;
                const beamTop = craft.createBeveledPlaque(THREE, 1.24, 0.14, 0.22, 0.03, M.wood); beamTop.position.set(0, 1.04, 0);
                const bed = craft.createBeveledPlaque(THREE, 1.08, 0.12, 0.76, 0.03, M.iron); bed.position.set(0, 0.18, 0);
                const sheetBed = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.025, 0.54), M.paper); sheetBed.position.set(0, 0.255, 0);

                // Husillo giratorio de latón + platina descendente
                const screw = new THREE.Group(); screw.position.set(0, 0.86, 0);
                screw.add(craft.createCoiledSpring(THREE, 0.055, 0.48, 7, 0.015, M.brass));
                const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.76, 10), M.copper); lever.rotation.z = Math.PI / 2; lever.position.y = 0.14;
                screw.add(lever);
                const platen = craft.createBeveledPlaque(THREE, 0.78, 0.08, 0.56, 0.02, M.brass); platen.position.set(0, 0.56, 0);

                // Pila de páginas terminadas a la derecha + rodillo entintador a la izquierda
                const doneStack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.58), M.paper); doneStack.position.set(0.98, 0.08, 0.06);
                const flyingPage = craft.createCurvedPage(THREE, 0.44, 0.54, M.diag); flyingPage.position.set(0.76, 0.22, 0.06);
                const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.46, 16), M.iron); roller.rotation.x = Math.PI / 2; roller.position.set(-0.96, 0.07, 0.06);

                g.add(postL, postR, beamTop, bed, sheetBed, screw, platen, doneStack, flyingPage, roller);
                updateFn = (t) => {
                    const press = craft.easeInOutCubic(0.5 + 0.5 * Math.sin(t * 1.4 * freq + phase));
                    platen.position.y = 0.60 - press * 0.28;
                    screw.rotation.y = press * Math.PI * 1.6;
                    screw.position.y = 0.88 - press * 0.14;
                    flyingPage.position.y = 0.22 + (1 - press) * 0.26;
                    flyingPage.rotation.z = (1 - press) * 0.35;
                    roller.rotation.z = t * 2.2;
                };
                break;
            }

            case 'brujula_navegacion_innovacion': {
                // Timón clásico de latón y caoba con 8 empuñaduras torneadas + trayectoria parabólica de lanzamiento con nave/flecha dorada rumbo a una estrella
                const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.66, 18), M.brass); stand.position.set(-0.42, 0.33, 0);
                const wheel = new THREE.Group(); wheel.position.set(-0.42, 0.76, 0.06);
                wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 14, 36), M.wood));
                wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.018, 10, 32), M.brass));
                wheel.add(new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.09, 18).rotateX(Math.PI / 2), M.brass));
                for (let s = 0; s < 8; s++) {
                    const a = (s / 8) * Math.PI * 2;
                    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 0.58, 10), M.woodLight);
                    spoke.position.set(Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0);
                    spoke.rotation.z = a - Math.PI / 2;
                    wheel.add(spoke);
                }

                // Trayectoria parabólica de innovación hacia estrella guía dorada
                const arcCurve = new THREE.CatmullRomCurve3([
                    new THREE.Vector3(0.08, 0.12, 0.16), new THREE.Vector3(0.56, 0.72, 0.08), new THREE.Vector3(1.12, 1.24, -0.06)
                ]);
                g.add(new THREE.Mesh(new THREE.TubeGeometry(arcCurve, 28, 0.022, 10, false), M.p1));
                const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), M.p3); star.position.set(1.14, 1.28, -0.06);
                const rocket = new THREE.Group();
                rocket.add(new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.22, 14), M.brass).rotateZ(-0.78));
                g.add(stand, wheel, star, rocket);

                updateFn = (t) => {
                    wheel.rotation.z = Math.sin(t * 0.9 * freq + phase) * 0.75;
                    star.rotation.y = t * 1.8;
                    const ph = (t * 0.42 * freq + phase) % 1.0;
                    rocket.position.copy(arcCurve.getPoint(craft.easeInOutCubic(ph)));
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

    global.ModularBespokeActors = { hasBespokeActor, createBespokeActor };
})(window);
