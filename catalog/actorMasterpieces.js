/**
 * catalog/actorMasterpieces.js
 * ============================================================================
 * 24 Esculturas 3D PBR Súper Originales de Alta Artesanía (Three.js):
 * Expande el catálogo total de 40 a 64 esculturas 3D físicas totalmente únicas,
 * cubriendo Marco Teórico, Revisión de Literatura, Filtrado Crítico, Fuentes,
 * Operadores Booleanos, Marco Referencial, Macro/Micro, Cimientos, Faro
 * Orientador, Planteamiento, Objetivos, Bloom, Matriz de Congruencia,
 * Justificación, Taller Práctico, Referencias APA, Cuna de Newton y Síntesis.
 * ============================================================================
 */
(function (global) {
    'use strict';

    const MASTERPIECE_TYPES = [
        'cimientos_templo_teorico',
        'faro_orientador_estudio',
        'tamiz_filtrado_critico',
        'piramide_fuentes_3niveles',
        'diagrama_venn_booleano',
        'globo_coordenadas_referencial',
        'lentes_macro_micro',
        'reloj_arena_cronologia',
        'observatorio_constelacion_citas',
        'espiral_conocimiento_fibonacci',
        'boveda_archivo_clasificador',
        'catapulta_idea_chispa',
        'brujula_criterios_seleccion',
        'embudo_delimitacion_espiral',
        'radar_contexto_organizacional',
        'diana_objetivos_precision',
        'escalera_taxonomia_bloom',
        'interrogante_motor_preguntas',
        'matriz_congruencia_3d',
        'pilares_justificacion_arco',
        'taller_mesa_ingenieria',
        'estanteria_referencias_apa',
        'pendulo_newton_causal',
        'orbe_sintesis_cristalino'
    ];

    function hasMasterpieceActor(tipo) {
        return MASTERPIECE_TYPES.indexOf(tipo) !== -1;
    }

    function glowMat(THREE, hex, inten) {
        return new THREE.MeshPhysicalMaterial({
            color: hex,
            emissive: hex,
            emissiveIntensity: inten != null ? inten : 0.45,
            roughness: 0.16,
            metalness: 0.25,
            clearcoat: 0.85
        });
    }

    function createMasterpieceActor(THREE, tex, actorSpec, M, craft) {
        const g = new THREE.Group();
        const tipo = actorSpec.tipo;
        const freq = Number(actorSpec.frecuencia || 1.25);
        const phase = Number(actorSpec.fase || 0);
        let updateFn = (t) => { g.rotation.y = Math.sin(t * 0.6 + phase) * 0.18; };

        switch (tipo) {
            case 'cimientos_templo_teorico': {
                // CIMIENTOS DEL ESTUDIO: Plataforma escalonada + 4 columnas dóricas que se elevan + frontón dorado + clave luminosa
                const s1 = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.10, 1.06), M.slate); s1.position.y = 0.05;
                const s2 = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.09, 0.90), M.marble); s2.position.y = 0.145;
                g.add(s1, s2);
                const cols = [];
                [[-0.48, 0.30], [0.48, 0.30], [-0.48, -0.30], [0.48, -0.30]].forEach(([cx, cz], i) => {
                    const colG = new THREE.Group();
                    colG.position.set(cx, 0.19, cz);
                    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.11, 0.06, 16), M.brass); b.position.y = 0.03;
                    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 0.72, 12), M.marble); sh.position.y = 0.42;
                    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.075, 0.07, 16), M.brass); cap.position.y = 0.80;
                    colG.add(b, sh, cap);
                    g.add(colG);
                    cols.push({ m: colG, i });
                });
                const roofG = new THREE.Group(); roofG.position.y = 1.04;
                const architrave = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.09, 0.88), M.marble);
                const pedShape = new THREE.Shape();
                pedShape.moveTo(-0.68, 0); pedShape.lineTo(0.68, 0); pedShape.lineTo(0, 0.34); pedShape.closePath();
                const pedGeom = new THREE.ExtrudeGeometry(pedShape, { depth: 0.78, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
                pedGeom.translate(0, 0.045, -0.39);
                const ped = new THREE.Mesh(pedGeom, M.brass);
                roofG.add(architrave, ped);
                g.add(roofG);
                const keystone = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), glowMat(THREE, M.c1.getHex(), 0.55));
                keystone.position.set(0, 0.62, 0);
                const halo = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.018, 10, 32), M.p3);
                halo.position.set(0, 0.62, 0); halo.rotation.x = Math.PI / 2;
                g.add(keystone, halo);
                updateFn = (t) => {
                    const lift = (Math.sin(t * 1.15 * freq + phase) * 0.5 + 0.5) * 0.08;
                    roofG.position.y = 1.04 + lift;
                    keystone.rotation.y = t * 1.5;
                    keystone.position.y = 0.62 + Math.sin(t * 2.2) * 0.06;
                    halo.rotation.z = t * 1.1;
                    halo.rotation.x = Math.PI / 2 + Math.sin(t * 1.3) * 0.25;
                };
                break;
            }

            case 'faro_orientador_estudio': {
                // FUNCIONES DEL MARCO TEÓRICO: Faro náutico orientador con linterna Fresnel giratoria y doble haz luminoso
                const rock = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.58, 0.16, 10), M.slate); rock.position.y = 0.08;
                g.add(rock);
                for (let k = 0; k < 5; k++) {
                    const rBot = 0.27 - k * 0.026;
                    const rTop = 0.244 - k * 0.026;
                    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, 0.19, 24), k % 2 === 0 ? M.ivory : M.crimson);
                    seg.position.y = 0.255 + k * 0.19;
                    g.add(seg);
                }
                const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.06, 24), M.iron); deck.position.y = 1.13;
                const rail = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.014, 8, 24), M.brass); rail.rotation.x = Math.PI / 2; rail.position.y = 1.21;
                const glassRoom = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.22, 18), M.glass); glassRoom.position.y = 1.26;
                const dome = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.18, 18), M.copper); dome.position.y = 1.46;
                g.add(deck, rail, glassRoom, dome);

                const turret = new THREE.Group(); turret.position.y = 1.26;
                const coreLight = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 14), glowMat(THREE, 0xfef08a, 0.95));
                const beamMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false });
                const beam1 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.05, 18, 1, true), beamMat);
                beam1.rotation.z = Math.PI / 2; beam1.position.x = 0.56;
                const beam2 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.05, 18, 1, true), beamMat);
                beam2.rotation.z = -Math.PI / 2; beam2.position.x = -0.56;
                turret.add(coreLight, beam1, beam2);
                g.add(turret);

                const waveRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.016, 8, 36), M.p1);
                waveRing.rotation.x = Math.PI / 2; waveRing.position.y = 0.06;
                g.add(waveRing);
                updateFn = (t) => {
                    turret.rotation.y = t * 1.45 * freq;
                    const s = 0.96 + Math.sin(t * 2.4) * 0.08;
                    waveRing.scale.set(s, s, 1);
                };
                break;
            }

            case 'tamiz_filtrado_critico': {
                // FILTRADO CRÍTICO: Torre de 3 tamices metálicos vibrantes que separan ruido y destilan gemas doradas puras
                const frameBase = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.60, 0.08, 24), M.iron); frameBase.position.y = 0.04;
                g.add(frameBase);
                [-0.42, 0.42].forEach((px) => {
                    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.38, 12), M.brass);
                    rod.position.set(px, 0.72, 0); g.add(rod);
                });
                const hopper = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.18, 0.24, 24, 1, true), M.copper);
                hopper.material = M.copper.clone(); hopper.material.side = THREE.DoubleSide;
                hopper.position.y = 1.32; g.add(hopper);
                const sieves = [];
                [1.00, 0.68, 0.36].forEach((sy, idx) => {
                    const sv = new THREE.Group(); sv.position.y = sy;
                    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36 - idx * 0.04, 0.026, 10, 28), idx === 1 ? M.brass : M.steel);
                    rim.rotation.x = Math.PI / 2;
                    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.34 - idx * 0.04, 0.34 - idx * 0.04, 0.018, 20), M.glass);
                    sv.add(rim, disc);
                    g.add(sv);
                    sieves.push({ m: sv, idx });
                });
                const gems = [];
                for (let k = 0; k < 6; k++) {
                    const gm = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), k % 2 === 0 ? glowMat(THREE, 0xfacc15, 0.65) : M.p1);
                    g.add(gm);
                    gems.push({ m: gm, off: k / 6, ang: k * 1.05 });
                }
                const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.08, 24), M.brass); dish.position.y = 0.12;
                g.add(dish);
                updateFn = (t) => {
                    sieves.forEach((sv) => { sv.m.position.x = Math.sin(t * 7.5 + sv.idx * 2.1) * 0.028; });
                    gems.forEach((gm) => {
                        const p = (t * 0.42 * freq + gm.off) % 1.0;
                        gm.m.position.y = 1.32 - p * 1.15;
                        const r = (1 - p) * 0.18 + 0.04;
                        gm.m.position.x = Math.cos(t * 2.5 + gm.ang) * r;
                        gm.m.position.z = Math.sin(t * 2.5 + gm.ang) * r;
                        gm.m.rotation.y = t * 3.0;
                        gm.m.rotation.x = t * 2.0;
                    });
                };
                break;
            }

            case 'piramide_fuentes_3niveles': {
                // CLASIFICACIÓN DE FUENTES: 3 Terrazas flotantes concéntricas (Primarias, Secundarias, Terciarias)
                const tiers = [];
                const cfgs = [
                    { y: 0.18, r: 0.62, mat: M.p1, count: 6 },
                    { y: 0.62, r: 0.44, mat: M.p2, count: 4 },
                    { y: 1.04, r: 0.26, mat: M.p3, count: 3 }
                ];
                cfgs.forEach((c, idx) => {
                    const tg = new THREE.Group(); tg.position.y = c.y;
                    const slab = new THREE.Mesh(new THREE.CylinderGeometry(c.r, c.r * 1.06, 0.08, 6), M.slate);
                    const ring = new THREE.Mesh(new THREE.TorusGeometry(c.r * 1.02, 0.022, 10, 6), M.brass);
                    ring.rotation.x = Math.PI / 2; ring.position.y = 0.04;
                    tg.add(slab, ring);
                    for (let k = 0; k < c.count; k++) {
                        const a = (k / c.count) * Math.PI * 2;
                        const node = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.06), c.mat);
                        node.position.set(Math.cos(a) * (c.r * 0.68), 0.11, Math.sin(a) * (c.r * 0.68));
                        node.rotation.y = -a;
                        tg.add(node);
                    }
                    g.add(tg);
                    tiers.push({ m: tg, baseY: c.y, dir: idx % 2 === 0 ? 1 : -1, spd: 0.45 + idx * 0.22 });
                });
                const apex = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), glowMat(THREE, 0xfacc15, 0.72));
                apex.position.y = 1.38;
                g.add(apex);
                updateFn = (t) => {
                    tiers.forEach((tr, i) => {
                        tr.m.rotation.y = t * tr.spd * tr.dir * freq;
                        tr.m.position.y = tr.baseY + Math.sin(t * 1.8 + i * 1.3) * 0.035;
                    });
                    apex.rotation.y = -t * 1.8;
                    apex.position.y = 1.38 + Math.sin(t * 2.4) * 0.05;
                };
                break;
            }

            case 'diagrama_venn_booleano': {
                // OPERADORES BOOLEANOS (AND / OR / NOT): 3 discos cristalinos en riel de latón deslizándose con núcleo brillante
                const railBase = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 0.42), M.slate); railBase.position.y = 0.04;
                const railBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.36, 12), M.brass);
                railBar.rotation.z = Math.PI / 2; railBar.position.set(0, 0.18, -0.14);
                g.add(railBase, railBar);

                const mkDisc = (colHex) => {
                    const dg = new THREE.Group();
                    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.032, 12, 36), glowMat(THREE, colHex, 0.45));
                    const pane = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.41, 0.41, 0.025, 32),
                        new THREE.MeshPhysicalMaterial({ color: colHex, transparent: true, opacity: 0.28, roughness: 0.08, metalness: 0.1 })
                    );
                    pane.rotation.x = Math.PI / 2;
                    dg.add(ring, pane);
                    return dg;
                };
                const dL = mkDisc(M.c1.getHex()); dL.position.set(-0.32, 0.72, 0.06);
                const dR = mkDisc(M.c2.getHex()); dR.position.set(0.32, 0.72, -0.06);
                const dT = mkDisc(M.c3.getHex()); dT.position.set(0.0, 1.06, 0.0);
                const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), glowMat(THREE, 0x10b981, 0.85));
                core.position.set(0, 0.82, 0.02);
                g.add(dL, dR, dT, core);
                updateFn = (t) => {
                    const spread = 0.18 + (Math.sin(t * 1.15 * freq + phase) * 0.5 + 0.5) * 0.26;
                    dL.position.x = -spread;
                    dR.position.x = spread;
                    dT.position.y = 0.90 + spread * 0.7;
                    const tight = 1.0 - (spread - 0.18) / 0.26;
                    core.scale.setScalar(0.68 + tight * 0.52);
                    core.rotation.y = t * 2.2;
                    core.rotation.x = t * 1.4;
                };
                break;
            }

            case 'globo_coordenadas_referencial': {
                // MARCO REFERENCIAL: Esfera armilar de latón con 3 aros meridianos y globo brújula interior con 4 pines cardinales
                const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, 0.22, 24), M.brass); ped.position.y = 0.11;
                const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.32, 16), M.copper); stem.position.y = 0.34;
                g.add(ped, stem);
                const armG = new THREE.Group(); armG.position.y = 0.90;
                const rOuter = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.024, 12, 42), M.brass);
                const rMid = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.022, 12, 38), M.copper);
                const rInner = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.018, 10, 32), M.p1);
                const globe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 20), M.p2);
                const eqRing = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.014, 8, 28), M.brass);
                eqRing.rotation.x = Math.PI / 2;
                globe.add(eqRing);
                [0, 1, 2, 3].forEach((k) => {
                    const a = (k * Math.PI) / 2;
                    const pin = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.11, 10), M.p3);
                    pin.position.set(Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62);
                    pin.rotation.z = -Math.cos(a) * (Math.PI / 2);
                    pin.rotation.x = Math.sin(a) * (Math.PI / 2);
                    armG.add(pin);
                });
                armG.add(rOuter, rMid, rInner, globe);
                g.add(armG);
                updateFn = (t) => {
                    rOuter.rotation.y = t * 0.65 * freq;
                    rMid.rotation.x = t * 0.92 * freq;
                    rMid.rotation.z = 0.4;
                    rInner.rotation.y = -t * 1.25 * freq;
                    rInner.rotation.x = Math.PI / 3;
                    globe.rotation.y = t * 1.1;
                };
                break;
            }

            case 'lentes_macro_micro': {
                // CONTEXTO MACRO Y MICRO: Gran marco arquitectónico exterior (Macro) rodeando un ocular de latón enfocado a un núcleo micro
                const base = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.08, 32), M.slate); base.position.y = 0.04;
                const macroFrame = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.036, 12, 40), M.steel);
                macroFrame.position.y = 0.78;
                const microRing = new THREE.Group(); microRing.position.y = 0.78;
                const mRim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 12, 32), M.brass);
                const mGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.022, 28), M.glass);
                mGlass.rotation.x = Math.PI / 2;
                microRing.add(mRim, mGlass);
                const citadel = new THREE.Group(); citadel.position.y = 0.10;
                [[0, 0, 0.34], [-0.15, 0.08, 0.22], [0.15, -0.06, 0.26], [0.04, -0.15, 0.18]].forEach(([bx, bz, bh], i) => {
                    const tw = new THREE.Mesh(new THREE.BoxGeometry(0.11, bh, 0.11), i === 0 ? glowMat(THREE, M.c1.getHex(), 0.5) : M.p2);
                    tw.position.set(bx, bh / 2, bz);
                    citadel.add(tw);
                });
                const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 0), glowMat(THREE, M.c3.getHex(), 0.65));
                orb.position.y = 0.78;
                g.add(base, macroFrame, microRing, citadel, orb);
                updateFn = (t) => {
                    macroFrame.rotation.y = t * 0.45 * freq;
                    microRing.rotation.y = -t * 1.15 * freq;
                    microRing.rotation.x = Math.sin(t * 1.2) * 0.32;
                    orb.rotation.y = t * 1.9;
                    orb.position.y = 0.78 + Math.sin(t * 2.1) * 0.05;
                };
                break;
            }

            case 'reloj_arena_cronologia': {
                // CRONOLOGÍA / EVOLUCIÓN: Reloj de arena monumental de cristal soplado y latón con flujo dorado
                const hg = new THREE.Group(); hg.position.y = 0.72;
                const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.07, 24), M.brass); capTop.position.y = 0.64;
                const capBot = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.07, 24), M.brass); capBot.position.y = -0.64;
                hg.add(capTop, capBot);
                for (let k = 0; k < 3; k++) {
                    const a = (k / 3) * Math.PI * 2;
                    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.24, 12), M.copper);
                    pillar.position.set(Math.cos(a) * 0.34, 0, Math.sin(a) * 0.34);
                    hg.add(pillar);
                }
                const bulbTop = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.56, 24), M.glass); bulbTop.position.y = 0.30; bulbTop.rotation.x = Math.PI;
                const bulbBot = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.56, 24), M.glass); bulbBot.position.y = -0.30;
                const sandTop = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.28, 20), glowMat(THREE, 0xf59e0b, 0.35)); sandTop.position.y = 0.20; sandTop.rotation.x = Math.PI;
                const sandBot = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.26, 20), glowMat(THREE, 0xfacc15, 0.42)); sandBot.position.y = -0.46;
                const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.56, 10), glowMat(THREE, 0xfde047, 0.85)); stream.position.y = -0.12;
                hg.add(bulbTop, bulbBot, sandTop, sandBot, stream);
                g.add(hg);
                updateFn = (t) => {
                    const p = (t * 0.28 * freq + phase) % 1.0;
                    sandTop.scale.set(1 - p * 0.55, 1 - p * 0.55, 1 - p * 0.55);
                    sandBot.scale.set(0.45 + p * 0.65, 0.45 + p * 0.65, 0.45 + p * 0.65);
                    hg.rotation.y = t * 0.55;
                    hg.rotation.z = Math.sin(t * 0.9) * 0.07;
                };
                break;
            }

            case 'observatorio_constelacion_citas': {
                // REVISIÓN DE LITERATURA / CONSTELACIÓN DE CITAS: Arcos astronómicos + 8 nodos estelares conectados por haces
                const base = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.58, 0.12, 24), M.slate); base.position.y = 0.06;
                const arch1 = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.022, 10, 32, Math.PI), M.brass); arch1.position.y = 0.12;
                const arch2 = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.022, 10, 32, Math.PI), M.copper); arch2.position.y = 0.12; arch2.rotation.y = Math.PI / 2;
                g.add(base, arch1, arch2);
                const web = new THREE.Group(); web.position.y = 0.78;
                const pts = [
                    new THREE.Vector3(0, 0.36, 0), new THREE.Vector3(0.38, 0.12, 0.18),
                    new THREE.Vector3(-0.36, 0.18, 0.14), new THREE.Vector3(0.24, -0.22, -0.26),
                    new THREE.Vector3(-0.28, -0.18, -0.22), new THREE.Vector3(0, 0, 0)
                ];
                const nodes = [];
                pts.forEach((v, i) => {
                    const nd = new THREE.Mesh(new THREE.OctahedronGeometry(i === 5 ? 0.11 : 0.072, 0), glowMat(THREE, i % 2 === 0 ? M.c1.getHex() : M.c3.getHex(), 0.7));
                    nd.position.copy(v);
                    web.add(nd);
                    nodes.push(nd);
                });
                [[5, 0], [5, 1], [5, 2], [5, 3], [5, 4], [0, 1], [0, 2], [1, 3], [2, 4]].forEach(([a, b]) => {
                    const crv = new THREE.LineCurve3(pts[a], pts[b]);
                    web.add(new THREE.Mesh(new THREE.TubeGeometry(crv, 6, 0.011, 6, false), M.brass));
                });
                g.add(web);
                updateFn = (t) => {
                    web.rotation.y = t * 0.65 * freq;
                    nodes.forEach((n, i) => { n.scale.setScalar(0.92 + Math.sin(t * 3.0 + i) * 0.18); });
                };
                break;
            }

            case 'espiral_conocimiento_fibonacci': {
                // ESTRUCTURA PROGRESIVA: Escalera helicoidal áurea de 14 peldaños con perla luminosa ascendente
                const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 1.38, 18), M.brass); spine.position.y = 0.69;
                const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.50, 0.09, 24), M.wood); foot.position.y = 0.045;
                g.add(spine, foot);
                const spiralG = new THREE.Group();
                const steps = 14;
                for (let k = 0; k < steps; k++) {
                    const a = k * 0.52;
                    const y = 0.14 + k * 0.088;
                    const step = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.036, 0.14), k % 3 === 0 ? M.p1 : (k % 3 === 1 ? M.woodLight : M.p3));
                    step.position.set(Math.cos(a) * 0.24, y, Math.sin(a) * 0.24);
                    step.rotation.y = -a;
                    spiralG.add(step);
                }
                const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 16), glowMat(THREE, 0x38bdf8, 0.85));
                spiralG.add(pearl);
                g.add(spiralG);
                updateFn = (t) => {
                    spiralG.rotation.y = t * 0.50 * freq;
                    const u = (t * 0.35 * freq + phase) % 1.0;
                    const a = u * (steps - 1) * 0.52;
                    pearl.position.set(Math.cos(a) * 0.36, 0.20 + u * 1.15, Math.sin(a) * 0.36);
                };
                break;
            }

            case 'boveda_archivo_clasificador': {
                // RECOPILACIÓN Y FICHAJE: Tambor giratorio de 8 cajones/fichas articuladas que salen y entran en secuencia
                const base = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.54, 0.10, 16), M.wood); base.position.y = 0.05;
                const core = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 1.08, 16), M.leatherNavy); core.position.y = 0.64;
                const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.36, 0.10, 16), M.brass); cap.position.y = 1.22;
                g.add(base, core, cap);
                const drum = new THREE.Group(); drum.position.y = 0.64;
                const drawers = [];
                for (let k = 0; k < 8; k++) {
                    const a = (k / 8) * Math.PI * 2;
                    const yOff = (k % 2 === 0 ? 0.22 : -0.22);
                    const holder = new THREE.Group(); holder.rotation.y = a; holder.position.y = yOff;
                    const box = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.22), k % 2 === 0 ? M.woodLight : M.p1);
                    box.position.x = 0.30;
                    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.01, 8, 14), M.brass);
                    handle.position.set(0.45, 0, 0); handle.rotation.y = Math.PI / 2;
                    const card = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.02), M.ivory);
                    card.position.set(0.30, 0.10, 0);
                    const slideG = new THREE.Group();
                    slideG.add(box, handle, card);
                    holder.add(slideG);
                    drum.add(holder);
                    drawers.push({ m: slideG, idx: k });
                }
                g.add(drum);
                updateFn = (t) => {
                    drum.rotation.y = t * 0.48 * freq;
                    drawers.forEach((d) => {
                        const pop = Math.max(0, Math.sin(t * 2.0 + d.idx * 0.78));
                        d.m.position.x = pop * 0.18;
                    });
                };
                break;
            }

            case 'catapulta_idea_chispa': {
                // LA IDEA DE INVESTIGACIÓN: Bobina Tesla Art-Decó de cobre encendiendo un diamante-bombilla flotante
                const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.12, 24), M.slate); base.position.y = 0.06;
                const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.72, 24), M.copper); coil.position.y = 0.48;
                g.add(base, coil);
                for (let k = 0; k < 6; k++) {
                    const r = new THREE.Mesh(new THREE.TorusGeometry(0.19 - k * 0.008, 0.018, 10, 28), M.brass);
                    r.rotation.x = Math.PI / 2; r.position.y = 0.20 + k * 0.11;
                    g.add(r);
                }
                const crown = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 14, 32), M.steel);
                crown.rotation.x = Math.PI / 2; crown.position.y = 0.88;
                const ideaDiamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 1), glowMat(THREE, 0xfacc15, 0.85));
                ideaDiamond.position.y = 1.24;
                const arc1 = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.016, 10, 32), glowMat(THREE, 0x38bdf8, 0.85));
                arc1.position.y = 1.24;
                const arc2 = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.014, 10, 32), glowMat(THREE, 0xf43f5e, 0.75));
                arc2.position.y = 1.24;
                g.add(crown, ideaDiamond, arc1, arc2);
                updateFn = (t) => {
                    ideaDiamond.rotation.y = t * 1.8 * freq;
                    ideaDiamond.position.y = 1.24 + Math.sin(t * 2.6) * 0.06;
                    ideaDiamond.scale.setScalar(0.92 + Math.sin(t * 4.2) * 0.12);
                    arc1.rotation.x = t * 2.2; arc1.rotation.y = t * 1.4;
                    arc2.rotation.y = -t * 1.9; arc2.rotation.z = t * 1.5;
                };
                break;
            }

            case 'brujula_criterios_seleccion': {
                // CRITERIOS PRÁCTICOS / ELECCIÓN DEL TEMA: Sextante náutico de latón con brazo articulado y 4 faroles de criterio
                const ped = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.09, 0.44), M.wood); ped.position.y = 0.045;
                const sext = new THREE.Group(); sext.position.set(0, 0.86, 0);
                const arc = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.032, 10, 28, Math.PI * 0.55), M.brass);
                arc.rotation.z = -Math.PI * 0.775;
                const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.56, 0.036), M.brass);
                strutL.position.set(-0.20, -0.22, 0); strutL.rotation.z = -0.68;
                const strutR = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.56, 0.036), M.brass);
                strutR.position.set(0.20, -0.22, 0); strutR.rotation.z = 0.68;
                const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.036, 0.52, 16), M.copper);
                scope.rotation.z = Math.PI / 2; scope.position.set(0, -0.14, 0.08);
                const arm = new THREE.Group();
                const bar = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.60, 0.03), M.steel); bar.position.y = -0.30;
                const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.025, 16), glowMat(THREE, M.c1.getHex(), 0.65));
                lens.rotation.x = Math.PI / 2;
                arm.add(bar, lens);
                sext.add(arc, strutL, strutR, scope, arm);
                g.add(ped, sext);
                const gems = [];
                [-0.36, -0.12, 0.12, 0.36].forEach((gx, i) => {
                    const gm = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 14), glowMat(THREE, [0x38bdf8, 0x10b981, 0xfacc15, 0xf43f5e][i], 0.5));
                    gm.position.set(gx, 0.15, 0.12);
                    g.add(gm); gems.push(gm);
                });
                updateFn = (t) => {
                    arm.rotation.z = Math.sin(t * 1.35 * freq + phase) * 0.48;
                    gems.forEach((gm, i) => { gm.scale.setScalar(0.85 + Math.max(0, Math.sin(t * 2.4 - i * 0.9)) * 0.42); });
                };
                break;
            }

            case 'embudo_delimitacion_espiral': {
                // EL EMBUDO DE LA INVESTIGACIÓN: Vórtice espiral de 6 anillos convergentes hacia un diamante focal
                const rings = [];
                for (let k = 0; k < 6; k++) {
                    const r = 0.58 - k * 0.082;
                    const y = 1.28 - k * 0.19;
                    const rg = new THREE.Mesh(new THREE.TorusGeometry(r, 0.024, 10, 32), k % 2 === 0 ? M.copper : M.p1);
                    rg.rotation.x = Math.PI / 2; rg.position.y = y;
                    g.add(rg);
                    rings.push({ m: rg, baseY: y, k });
                }
                const target = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), glowMat(THREE, 0xfacc15, 0.85));
                target.position.y = 0.16;
                const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.06, 24), M.slate); plate.position.y = 0.03;
                g.add(target, plate);
                updateFn = (t) => {
                    rings.forEach((rg) => {
                        rg.m.rotation.z = t * (0.9 + rg.k * 0.25) * freq;
                        rg.m.rotation.x = Math.PI / 2 + Math.sin(t * 1.5 + rg.k * 0.6) * 0.14;
                        rg.m.position.y = rg.baseY + Math.sin(t * 2.0 + rg.k * 0.5) * 0.025;
                    });
                    target.rotation.y = t * 2.4;
                    target.scale.setScalar(0.92 + Math.sin(t * 3.5) * 0.14);
                };
                break;
            }

            case 'radar_contexto_organizacional': {
                // CONTEXTO ORGANIZACIONAL: Mini campus de 5 torres conectadas + antena parabólica giratoria
                const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.08, 8), M.slate); pad.position.y = 0.04;
                g.add(pad);
                const coords = [[0, 0, 0.64], [-0.36, 0.18, 0.42], [0.36, 0.16, 0.48], [-0.26, -0.32, 0.36], [0.28, -0.30, 0.44]];
                coords.forEach(([x, z, h], i) => {
                    const bld = new THREE.Mesh(new THREE.BoxGeometry(0.16, h, 0.16), i === 0 ? M.steel : (i % 2 === 0 ? M.p1 : M.p2));
                    bld.position.set(x, 0.08 + h / 2, z);
                    g.add(bld);
                });
                const dishG = new THREE.Group(); dishG.position.set(0, 0.86, 0);
                const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.22, 12), M.brass); mast.position.y = -0.06;
                const dish = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), M.brass);
                dish.material = M.brass.clone(); dish.material.side = THREE.DoubleSide;
                dish.rotation.x = Math.PI * 0.72; dish.position.y = 0.14;
                const feed = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), glowMat(THREE, 0x38bdf8, 0.9));
                feed.position.set(0, 0.20, 0.14);
                dishG.add(mast, dish, feed);
                g.add(dishG);
                const pulse = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.014, 8, 32), glowMat(THREE, 0x38bdf8, 0.75));
                pulse.rotation.x = Math.PI / 2; pulse.position.y = 1.02;
                g.add(pulse);
                updateFn = (t) => {
                    dishG.rotation.y = t * 1.25 * freq;
                    const p = (t * 0.75) % 1.0;
                    pulse.scale.setScalar(0.5 + p * 1.6);
                    pulse.position.y = 0.92 + p * 0.34;
                };
                break;
            }

            case 'diana_objetivos_precision': {
                // OBJETIVOS DE INVESTIGACIÓN: Diana escultórica concéntrica con 3 flechas cinéticas y corona dorada
                const stand = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.36), M.wood); stand.position.y = 0.04;
                const post = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 0.72, 14), M.brass); post.position.set(0, 0.40, -0.06);
                const board = new THREE.Group(); board.position.set(0, 0.76, 0);
                [[0.52, M.p1, 0], [0.38, M.ivory, 0.02], [0.24, M.crimson, 0.04], [0.11, glowMat(THREE, 0xfacc15, 0.75), 0.06]].forEach(([r, mat, z]) => {
                    const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.04, 32), mat);
                    disc.rotation.x = Math.PI / 2; disc.position.z = z;
                    board.add(disc);
                });
                const arrows = [];
                [[0, 0, 0], [-0.14, 0.12, 0.12], [0.16, -0.10, -0.10]].forEach(([ax, ay, rot], i) => {
                    const ar = new THREE.Group(); ar.position.set(ax, ay, 0.08);
                    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.54, 10), M.brass);
                    shaft.rotation.x = Math.PI / 2; shaft.position.z = 0.26;
                    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.09, 10), M.steel);
                    tip.rotation.x = -Math.PI / 2; tip.position.z = 0.02;
                    const fletch = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.02), M.p2);
                    fletch.position.z = 0.50;
                    ar.add(shaft, tip, fletch);
                    ar.rotation.y = rot;
                    board.add(ar);
                    arrows.push({ m: ar, idx: i });
                });
                g.add(stand, post, board);
                updateFn = (t) => {
                    board.rotation.y = Math.sin(t * 0.75 * freq + phase) * 0.28;
                    arrows.forEach((a) => {
                        const p = (t * 0.65 * freq + a.idx * 0.33) % 1.0;
                        const zOff = p < 0.3 ? (1 - p / 0.3) * 0.45 : 0;
                        a.m.position.z = 0.08 + zOff;
                    });
                };
                break;
            }

            case 'escalera_taxonomia_bloom': {
                // TAXONOMÍA DE BLOOM: 6 Terrazas cognitivas progresivas en arco ascendente con esfera guía luminosa
                const steps = [];
                const cols = [0x38bdf8, 0x06b6d4, 0x10b981, 0x84cc16, 0xf59e0b, 0xf43f5e];
                for (let k = 0; k < 6; k++) {
                    const x = -0.58 + k * 0.23;
                    const h = 0.18 + k * 0.19;
                    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.18, h, 0.36 - k * 0.02), glowMat(THREE, cols[k], 0.32));
                    bar.position.set(x, h / 2, 0);
                    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.03, 0.38 - k * 0.02), M.brass);
                    cap.position.set(x, h + 0.015, 0);
                    g.add(bar, cap);
                    steps.push({ x, topY: h + 0.14 });
                }
                const orb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), glowMat(THREE, 0xffffff, 0.9));
                g.add(orb);
                updateFn = (t) => {
                    const u = (t * 0.55 * freq + phase) % 6.0;
                    const idx = Math.floor(u);
                    const nxt = (idx + 1) % 6;
                    const f = u - idx;
                    const a = steps[idx], b = steps[nxt];
                    orb.position.set(a.x + (b.x - a.x) * f, a.topY + (b.topY - a.topY) * f + Math.sin(f * Math.PI) * 0.18, 0);
                };
                break;
            }

            case 'interrogante_motor_preguntas': {
                // PREGUNTAS DE INVESTIGACIÓN: Escultura monumental "?" dorada sobre volante motor giratorio
                const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.10, 24), M.iron); base.position.y = 0.05;
                const flywheel = craft.createExtrudedGear(THREE, 0.42, 16, 0.08, M.brass);
                flywheel.rotation.x = Math.PI / 2; flywheel.position.y = 0.16;
                g.add(base, flywheel);

                const qGroup = new THREE.Group(); qGroup.position.y = 0.32;
                const qCurve = new THREE.CatmullRomCurve3([
                    new THREE.Vector3(-0.22, 0.82, 0),
                    new THREE.Vector3(-0.14, 1.04, 0),
                    new THREE.Vector3(0.14, 1.06, 0),
                    new THREE.Vector3(0.24, 0.86, 0),
                    new THREE.Vector3(0.04, 0.64, 0),
                    new THREE.Vector3(0.0, 0.44, 0)
                ]);
                const qHook = new THREE.Mesh(new THREE.TubeGeometry(qCurve, 32, 0.068, 14, false), glowMat(THREE, 0xfacc15, 0.48));
                const qDot = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), glowMat(THREE, M.c1.getHex(), 0.72));
                qDot.position.set(0, 0.22, 0);
                qGroup.add(qHook, qDot);
                g.add(qGroup);

                const sats = [];
                for (let k = 0; k < 3; k++) {
                    const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), glowMat(THREE, [0x38bdf8, 0x10b981, 0xf43f5e][k], 0.75));
                    g.add(st); sats.push({ m: st, a0: k * 2.094 });
                }
                updateFn = (t) => {
                    flywheel.rotation.z = t * 1.1 * freq;
                    qGroup.rotation.y = Math.sin(t * 0.9 * freq + phase) * 0.42;
                    qDot.rotation.y = t * 2.5;
                    sats.forEach((s, i) => {
                        const a = t * 1.5 + s.a0;
                        s.m.position.set(Math.cos(a) * 0.54, 0.88 + Math.sin(t * 2.2 + i) * 0.14, Math.sin(a) * 0.54);
                    });
                };
                break;
            }

            case 'matriz_congruencia_3d': {
                // MATRIZ DE CONGRUENCIA 3D: Retícula cristalina 3×3 con varillas doradas deslizándose en alineación
                const gridG = new THREE.Group(); gridG.position.y = 0.74;
                const cells = [];
                for (let ix = -1; ix <= 1; ix++) {
                    for (let iy = -1; iy <= 1; iy++) {
                        const c = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.20, 0.20), (ix + iy) % 2 === 0 ? M.p1 : M.p2);
                        c.position.set(ix * 0.34, iy * 0.34, 0);
                        gridG.add(c);
                        cells.push({ m: c, ix, iy });
                    }
                }
                const rodH = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.12, 12), glowMat(THREE, 0xfacc15, 0.85));
                rodH.rotation.z = Math.PI / 2;
                const rodV = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.12, 12), glowMat(THREE, 0x38bdf8, 0.85));
                gridG.add(rodH, rodV);
                g.add(gridG);
                updateFn = (t) => {
                    gridG.rotation.y = Math.sin(t * 0.65 * freq + phase) * 0.36;
                    rodH.position.y = Math.sin(t * 1.4) * 0.34;
                    rodV.position.x = Math.cos(t * 1.4) * 0.34;
                    cells.forEach((c) => {
                        const dist = Math.hypot(c.ix * 0.34 - rodV.position.x, c.iy * 0.34 - rodH.position.y);
                        const s = dist < 0.22 ? 1.18 : 0.94;
                        c.m.scale.setScalar(s);
                    });
                };
                break;
            }

            case 'pilares_justificacion_arco': {
                // JUSTIFICACIÓN (5 CRITERIOS ACKOFF/SAMPIERI): 5 Pilares cromáticos sosteniendo un arco dorado con clave central
                const base = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.09, 0.56), M.slate); base.position.y = 0.045;
                g.add(base);
                const pCols = [0x38bdf8, 0x10b981, 0xf59e0b, 0xec4899, 0x8b5cf6];
                const pillars = [];
                for (let k = 0; k < 5; k++) {
                    const x = -0.56 + k * 0.28;
                    const h = 0.64 + (2 - Math.abs(k - 2)) * 0.14;
                    const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, h, 14), glowMat(THREE, pCols[k], 0.28));
                    pil.position.set(x, 0.09 + h / 2, 0);
                    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.22), M.brass);
                    cap.position.set(x, 0.09 + h + 0.025, 0);
                    g.add(pil, cap);
                    pillars.push({ pil, cap, k });
                }
                const archCurve = new THREE.CatmullRomCurve3([
                    new THREE.Vector3(-0.62, 0.76, 0), new THREE.Vector3(-0.30, 1.06, 0),
                    new THREE.Vector3(0, 1.18, 0), new THREE.Vector3(0.30, 1.06, 0), new THREE.Vector3(0.62, 0.76, 0)
                ]);
                const arch = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 28, 0.048, 12, false), M.brass);
                const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), glowMat(THREE, 0xfacc15, 0.8));
                crown.position.set(0, 1.32, 0);
                g.add(arch, crown);
                updateFn = (t) => {
                    crown.rotation.y = t * 1.8 * freq;
                    crown.position.y = 1.32 + Math.sin(t * 2.2) * 0.05;
                };
                break;
            }

            case 'taller_mesa_ingenieria': {
                // TALLER PRÁCTICO: Restirador arquitectónico con regla T deslizante + plano + holograma geométrico rotatorio
                const legs = [[-0.48, -0.28], [0.48, -0.28], [-0.48, 0.28], [0.48, 0.28]];
                legs.forEach(([lx, lz]) => {
                    const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.56, 10), M.iron);
                    lg.position.set(lx, 0.28, lz); g.add(lg);
                });
                const boardG = new THREE.Group(); boardG.position.set(0, 0.62, 0); boardG.rotation.x = 0.28;
                const desk = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.06, 0.82), M.woodLight);
                const sheet = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.014, 0.66), M.blueprint); sheet.position.y = 0.038;
                const tSquare = new THREE.Group(); tSquare.position.set(0, 0.056, 0);
                const tBar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.72), M.brass);
                const tHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.06), M.copper); tHead.position.z = 0.35;
                tSquare.add(tBar, tHead);
                boardG.add(desk, sheet, tSquare);
                g.add(boardG);

                const holo = new THREE.Mesh(
                    new THREE.IcosahedronGeometry(0.26, 0),
                    new THREE.MeshStandardMaterial({ color: M.c1.getHex(), emissive: M.c1.getHex(), emissiveIntensity: 0.65, wireframe: true })
                );
                holo.position.set(0, 1.14, 0);
                const holoCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), glowMat(THREE, M.c3.getHex(), 0.75));
                holoCore.position.set(0, 1.14, 0);
                g.add(holo, holoCore);
                updateFn = (t) => {
                    tSquare.position.x = Math.sin(t * 1.45 * freq + phase) * 0.36;
                    holo.rotation.y = t * 1.25; holo.rotation.x = t * 0.75;
                    holoCore.rotation.y = -t * 1.8;
                    holo.position.y = 1.14 + Math.sin(t * 2.0) * 0.05;
                    holoCore.position.y = holo.position.y;
                };
                break;
            }

            case 'estanteria_referencias_apa': {
                // REFERENCIAS BIBLIOGRÁFICAS: Torre circular giratoria de 2 niveles con 16 volúmenes deslizantes + foco lector
                const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 0.10, 24), M.wood); base.position.y = 0.05;
                g.add(base);
                const tower = new THREE.Group(); tower.position.y = 0.10;
                const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.18, 18), M.brass); spine.position.y = 0.59;
                tower.add(spine);
                const vols = [];
                const bCols = [M.leatherRed, M.leatherNavy, M.leatherGreen, M.p1, M.p2, M.p3];
                [0.24, 0.76].forEach((ty, tier) => {
                    const shelf = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 24), M.woodLight); shelf.position.y = ty - 0.14;
                    tower.add(shelf);
                    for (let k = 0; k < 8; k++) {
                        const a = (k / 8) * Math.PI * 2 + tier * 0.39;
                        const holder = new THREE.Group(); holder.rotation.y = a; holder.position.y = ty;
                        const bk = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.075), bCols[(k + tier * 3) % bCols.length]);
                        bk.position.x = 0.27;
                        holder.add(bk);
                        tower.add(holder);
                        vols.push({ m: bk, idx: k + tier * 8 });
                    }
                });
                const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.44, 0.14, 24), M.brass); dome.position.y = 1.18;
                tower.add(dome);
                g.add(tower);
                updateFn = (t) => {
                    tower.rotation.y = t * 0.55 * freq;
                    vols.forEach((v) => {
                        v.m.position.x = 0.27 + Math.max(0, Math.sin(t * 2.2 + v.idx * 0.6)) * 0.09;
                    });
                };
                break;
            }

            case 'pendulo_newton_causal': {
                // CAUSA Y EFECTO / FÍSICA: Cuna de Newton monumental en acero y cromo con 5 esferas de impulso real
                const base = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.09, 0.62), M.slate); base.position.y = 0.045;
                g.add(base);
                [-0.24, 0.24].forEach((fz) => {
                    const arch = new THREE.CatmullRomCurve3([
                        new THREE.Vector3(-0.56, 0.08, fz), new THREE.Vector3(-0.52, 1.12, fz),
                        new THREE.Vector3(0.52, 1.12, fz), new THREE.Vector3(0.56, 0.08, fz)
                    ]);
                    g.add(new THREE.Mesh(new THREE.TubeGeometry(arch, 24, 0.024, 10, false), M.brass));
                });
                const balls = [];
                const chromeMat = new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.08, clearcoat: 1.0 });
                for (let k = 0; k < 5; k++) {
                    const piv = new THREE.Group();
                    piv.position.set((k - 2) * 0.185, 1.10, 0);
                    const wire1 = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.68, 6), M.steel);
                    wire1.position.set(0, -0.34, 0.10); wire1.rotation.x = 0.28;
                    const wire2 = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.68, 6), M.steel);
                    wire2.position.set(0, -0.34, -0.10); wire2.rotation.x = -0.28;
                    const sph = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 18), (k === 0 || k === 4) ? glowMat(THREE, M.c1.getHex(), 0.35) : chromeMat);
                    sph.position.y = -0.68;
                    piv.add(wire1, wire2, sph);
                    g.add(piv);
                    balls.push(piv);
                }
                updateFn = (t) => {
                    const s = Math.sin(t * 2.6 * freq + phase);
                    balls[0].rotation.z = s < 0 ? s * 0.62 : 0;
                    balls[4].rotation.z = s > 0 ? s * 0.62 : 0;
                    balls[1].rotation.z = s * 0.03;
                    balls[3].rotation.z = s * 0.03;
                };
                break;
            }

            case 'orbe_sintesis_cristalino': {
                // SÍNTESIS Y CIERRE ESTELAR: Geoda loto de 8 pétalos de latón y cristal que se abre revelando un sol facetado
                const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 0.14, 16), M.brass); ped.position.y = 0.07;
                g.add(ped);
                const lotus = new THREE.Group(); lotus.position.y = 0.68;
                const petals = [];
                for (let k = 0; k < 8; k++) {
                    const a = (k / 8) * Math.PI * 2;
                    const piv = new THREE.Group(); piv.rotation.y = a;
                    const pet = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.56, 4), k % 2 === 0 ? M.p1 : M.p3);
                    pet.position.set(0.18, 0.22, 0);
                    pet.rotation.z = -0.35;
                    piv.add(pet);
                    lotus.add(piv);
                    petals.push(pet);
                }
                const starCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), glowMat(THREE, 0xfacc15, 0.85));
                const laurelA = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.022, 10, 36), M.brass);
                const laurelB = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.018, 10, 36), glowMat(THREE, M.c2.getHex(), 0.55));
                lotus.add(starCore, laurelA, laurelB);
                g.add(lotus);
                updateFn = (t) => {
                    const bloom = (Math.sin(t * 1.25 * freq + phase) * 0.5 + 0.5);
                    petals.forEach((p) => { p.rotation.z = -0.22 - bloom * 0.62; });
                    starCore.rotation.y = t * 1.8;
                    starCore.rotation.x = t * 1.1;
                    laurelA.rotation.x = Math.PI / 3; laurelA.rotation.y = t * 0.7;
                    laurelB.rotation.x = -Math.PI / 3; laurelB.rotation.z = -t * 0.9;
                };
                break;
            }
        }

        const p = actorSpec.pos || [0, -0.46, 0];
        g.position.set(p[0], p[1], p[2]);
        if (actorSpec.rotY) g.rotation.y = actorSpec.rotY;
        if (actorSpec.scale) g.scale.setScalar(actorSpec.scale);

        return { group: g, update: updateFn };
    }

    global.ModularMasterpieceActors = {
        MASTERPIECE_TYPES,
        hasMasterpieceActor,
        createMasterpieceActor
    };
})(window);
