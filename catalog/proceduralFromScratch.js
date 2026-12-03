/**
 * catalog/proceduralFromScratch.js
 * ============================================================================
 * Sintetizador Procedural de Esculturas 3D PBR Desde Cero (Three.js):
 * - En lugar de repetir modelos fijos de una lista finita, ensambla en tiempo
 *   real una escultura arquitectónico-cinética 100% INÉDITA a partir del plano
 *   estructural (`plano_desde_cero`) emitido por Python según la Idea Principal.
 * - Combina 7 capas estructurales independientes:
 *     1) Armazón arquitectónico macro (10 siluetas escultóricas)
 *     2) Núcleo temático vivo fiel a la Idea Principal (12 núcleos animados)
 *     3) Mecanismo cinético periférico articulado (10 sistemas móviles)
 *     4) Corona / remate superior distintivo (8 coronas)
 *     5) Zócalo geométrico propio (6 perfiles)
 *     6) Par de materiales artesanales PBR + paleta cromática única
 *     7) Proporciones paramétricas (brazos 3..7, altura, apertura, cadencia)
 * - Garantiza miles de millones de esculturas genuinamente distintas entre sí,
 *   suaves a 60 FPS, sin texto en internas y sin partículas borrosas de relleno.
 * ============================================================================
 */
(function (global) {
    'use strict';

    function glowMat(THREE, hex, inten) {
        return new THREE.MeshPhysicalMaterial({
            color: hex,
            emissive: hex,
            emissiveIntensity: inten != null ? inten : 0.48,
            roughness: 0.16,
            metalness: 0.24,
            clearcoat: 0.85
        });
    }

    function glassTintMat(THREE, hex, opacity) {
        return new THREE.MeshPhysicalMaterial({
            color: hex,
            transparent: true,
            opacity: opacity != null ? opacity : 0.34,
            roughness: 0.08,
            metalness: 0.12,
            clearcoat: 1.0,
            side: THREE.DoubleSide
        });
    }

    function pickMaterialPair(M, pairName) {
        switch (pairName) {
            case 'copper_slate': return { prim: M.copper, sec: M.slate, trim: M.brass };
            case 'steel_obsidian': return { prim: M.steel, sec: M.iron, trim: M.p1 };
            case 'gold_walnut': return { prim: M.brass, sec: M.wood, trim: M.copper };
            case 'rosegold_ivory': return { prim: M.copper, sec: M.ivory, trim: M.p3 };
            case 'titanium_emerald': return { prim: M.steel, sec: M.emerald, trim: M.brass };
            default: return { prim: M.brass, sec: M.marble, trim: M.copper };
        }
    }

    /**
     * CAPA 5: Zócalo geométrico propio de la escultura
     */
    function buildZocalo(THREE, forma, matPair, M) {
        const g = new THREE.Group();
        if (forma === 'estrella_6_puntas') {
            const shape = new THREE.Shape();
            for (let i = 0; i < 12; i++) {
                const a = (i / 12) * Math.PI * 2;
                const r = i % 2 === 0 ? 0.62 : 0.38;
                if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
                else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
            }
            shape.closePath();
            const geom = new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 });
            geom.rotateX(Math.PI / 2);
            const m = new THREE.Mesh(geom, matPair.sec); m.position.y = 0.09;
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.018, 10, 32), matPair.prim);
            ring.rotation.x = Math.PI / 2; ring.position.y = 0.10;
            g.add(m, ring);
        } else if (forma === 'anillo_flotante_doble') {
            const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.036, 12, 36), matPair.prim);
            r1.rotation.x = Math.PI / 2; r1.position.y = 0.05;
            const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.40, 0.024, 10, 32), M.p1);
            r2.rotation.x = Math.PI / 2; r2.position.y = 0.11;
            const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.07, 24), matPair.sec);
            disc.position.y = 0.05;
            g.add(r1, r2, disc);
        } else if (forma === 'hexagono_biselado') {
            const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.64, 0.08, 6), matPair.sec); b1.position.y = 0.04;
            const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.50, 0.06, 6), matPair.prim); b2.position.y = 0.11;
            g.add(b1, b2);
        } else if (forma === 'circulo_con_almenas') {
            const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.60, 0.08, 32), matPair.sec); disc.position.y = 0.04;
            g.add(disc);
            for (let k = 0; k < 8; k++) {
                const a = (k / 8) * Math.PI * 2;
                const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, 0.07), matPair.prim);
                merlon.position.set(Math.cos(a) * 0.50, 0.11, Math.sin(a) * 0.50);
                merlon.rotation.y = -a;
                g.add(merlon);
            }
        } else if (forma === 'rombo_arquitectonico') {
            const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.60, 0.68, 0.07, 4), matPair.sec); b1.position.y = 0.035;
            const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 0.06, 4), matPair.prim); b2.position.y = 0.10; b2.rotation.y = Math.PI / 4;
            g.add(b1, b2);
        } else {
            // octagono_escalonado
            const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.65, 0.07, 8), matPair.sec); b1.position.y = 0.035;
            const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.06, 8), matPair.prim); b2.position.y = 0.10;
            g.add(b1, b2);
        }
        return g;
    }

    /**
     * CAPA 1: Armazón arquitectónico macro (10 siluetas escultóricas radicalmente distintas)
     */
    function buildMacroArchitecture(THREE, estilo, arms, hScale, rScale, matPair, M) {
        const g = new THREE.Group();
        const animFns = [];
        const n = Math.max(3, Math.min(7, Number(arms) || 4));
        const H = 1.18 * (Number(hScale) || 1.0);
        const R = 0.52 * (Number(rScale) || 1.0);

        switch (estilo) {
            case 'torre_helice_doble': {
                // Dos columnas helicoidales entrelazadas con puentes volados
                [0, Math.PI].forEach((off, idx) => {
                    const pts = [];
                    for (let i = 0; i <= 24; i++) {
                        const f = i / 24;
                        const a = off + f * Math.PI * 2.1;
                        const r = R * (1.0 - f * 0.25);
                        pts.push(new THREE.Vector3(Math.cos(a) * r, 0.12 + f * H, Math.sin(a) * r));
                    }
                    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 42, 0.032, 10, false), idx === 0 ? matPair.prim : matPair.trim));
                });
                for (let k = 1; k <= 5; k++) {
                    const f = k / 6;
                    const a = f * Math.PI * 2.1;
                    const r = R * (1.0 - f * 0.25);
                    const p1 = new THREE.Vector3(Math.cos(a) * r, 0.12 + f * H, Math.sin(a) * r);
                    const p2 = new THREE.Vector3(-Math.cos(a) * r, 0.12 + f * H, -Math.sin(a) * r);
                    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(p1, p2), 4, 0.015, 8, false), matPair.sec));
                }
                animFns.push((t) => { g.rotation.y = t * 0.28; });
                break;
            }

            case 'arco_triunfal_cinetico': {
                // Doble arco parabólico monumental cruzado en bóveda abierta
                for (let k = 0; k < 2; k++) {
                    const pts = [];
                    for (let i = 0; i <= 20; i++) {
                        const f = i / 20;
                        const x = (f - 0.5) * 2 * (R * 1.15);
                        const y = 0.12 + Math.sin(f * Math.PI) * (H * 1.02);
                        pts.push(new THREE.Vector3(x, y, 0));
                    }
                    const arch = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.042, 12, false), k === 0 ? matPair.prim : matPair.sec);
                    arch.rotation.y = k * (Math.PI / 2);
                    g.add(arch);
                }
                const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 0.85, 0.02, 10, 32), matPair.trim);
                ring.rotation.x = Math.PI / 2; ring.position.y = 0.12 + H * 0.52;
                g.add(ring);
                animFns.push((t) => { ring.rotation.z = t * 0.6; });
                break;
            }

            case 'obelisco_telescopico': {
                // 4 Bloques facetados concéntricos que se abren y cierran telescópicamente
                const segs = [];
                for (let k = 0; k < 4; k++) {
                    const rBot = R * (0.78 - k * 0.13);
                    const rTop = R * (0.66 - k * 0.13);
                    const sh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, 0.18, n), k % 2 === 0 ? matPair.sec : matPair.prim);
                    const baseY = 0.22 + k * 0.24;
                    sh.position.y = baseY;
                    const edge = new THREE.Mesh(new THREE.TorusGeometry(rBot * 1.02, 0.015, 8, n), M.p1);
                    edge.rotation.x = Math.PI / 2; edge.position.y = -0.08;
                    sh.add(edge);
                    g.add(sh);
                    segs.push({ m: sh, baseY, k });
                }
                animFns.push((t) => {
                    const breath = (Math.sin(t * 1.35) * 0.5 + 0.5);
                    segs.forEach((s) => {
                        s.m.position.y = s.baseY + breath * s.k * 0.065;
                        s.m.rotation.y = t * (0.22 + s.k * 0.12) * (s.k % 2 === 0 ? 1 : -1);
                    });
                });
                break;
            }

            case 'anfiteatro_terrazas': {
                // 4 Terrazas en herradura escalonadas tipo observatorio
                const decks = [];
                for (let k = 0; k < 4; k++) {
                    const r = R * (1.12 - k * 0.18);
                    const y = 0.18 + k * 0.22;
                    const arc = new THREE.Mesh(new THREE.TorusGeometry(r, 0.042, 10, 24, Math.PI * 1.35), k % 2 === 0 ? matPair.sec : matPair.prim);
                    arc.rotation.x = Math.PI / 2;
                    arc.rotation.z = Math.PI * 0.82 + k * 0.25;
                    arc.position.y = y;
                    g.add(arc);
                    decks.push({ m: arc, k });
                }
                animFns.push((t) => {
                    decks.forEach((d) => { d.m.rotation.z = Math.PI * 0.82 + d.k * 0.25 + Math.sin(t * 0.9 + d.k) * 0.22; });
                });
                break;
            }

            case 'jaula_astrolabio_cardan': {
                // 3 Aros cardán anidados en rotación giroscópica real
                const cage = new THREE.Group(); cage.position.y = 0.12 + H * 0.56;
                const r1 = new THREE.Mesh(new THREE.TorusGeometry(R * 1.12, 0.026, 12, 42), matPair.prim);
                const r2 = new THREE.Mesh(new THREE.TorusGeometry(R * 0.92, 0.022, 10, 36), matPair.trim);
                const r3 = new THREE.Mesh(new THREE.TorusGeometry(R * 0.72, 0.018, 10, 32), M.p1);
                cage.add(r1, r2, r3);
                const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.055, 0.22, 14), matPair.sec);
                mast.position.y = 0.14;
                g.add(mast, cage);
                animFns.push((t) => {
                    r1.rotation.y = t * 0.52;
                    r2.rotation.x = t * 0.78; r2.rotation.z = 0.4;
                    r3.rotation.y = -t * 1.05; r3.rotation.x = Math.PI / 3;
                });
                break;
            }

            case 'pabellon_voladizo': {
                // Vigas en voladizo asimétricas balanceadas sobre fulcro inclinado
                const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.14, H * 0.92, 0.14), matPair.sec);
                pylon.position.set(-0.22, 0.12 + H * 0.44, 0);
                pylon.rotation.z = -0.18;
                g.add(pylon);
                const wings = [];
                for (let k = 0; k < 3; k++) {
                    const len = 0.86 - k * 0.14;
                    const w = new THREE.Mesh(new THREE.BoxGeometry(len, 0.055, 0.22 - k * 0.03), k === 1 ? matPair.prim : matPair.trim);
                    const y = 0.36 + k * 0.30;
                    w.position.set(0.08 + k * 0.06, y, 0);
                    g.add(w);
                    wings.push({ m: w, k });
                }
                animFns.push((t) => {
                    wings.forEach((w) => { w.m.rotation.z = Math.sin(t * 1.2 + w.k * 0.9) * 0.06; });
                });
                break;
            }

            case 'piramide_invertida_levitante': {
                // Dos pirámides facetadas enfrentadas punta con punta en levitación
                const pBot = new THREE.Mesh(new THREE.ConeGeometry(R * 0.92, H * 0.44, n), matPair.sec);
                pBot.position.y = 0.12 + H * 0.22;
                const pTop = new THREE.Mesh(new THREE.ConeGeometry(R * 0.82, H * 0.44, n), glassTintMat(THREE, M.c1.getHex(), 0.38));
                pTop.rotation.x = Math.PI;
                pTop.position.y = 0.12 + H * 0.78;
                const wireTop = new THREE.Mesh(
                    new THREE.ConeGeometry(R * 0.84, H * 0.45, n),
                    new THREE.MeshStandardMaterial({ color: M.c3.getHex(), wireframe: true })
                );
                wireTop.rotation.x = Math.PI;
                wireTop.position.y = pTop.position.y;
                g.add(pBot, pTop, wireTop);
                animFns.push((t) => {
                    const bob = Math.sin(t * 1.6) * 0.055;
                    pTop.position.y = 0.12 + H * 0.78 + bob;
                    wireTop.position.y = pTop.position.y;
                    pTop.rotation.y = t * 0.65;
                    wireTop.rotation.y = t * 0.65;
                });
                break;
            }

            case 'puente_colgante_curvo': {
                // Arco atirantado con 2 pilonos inclinados y cables tensores
                [-1, 1].forEach((sgn) => {
                    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.055, H * 0.95, 12), matPair.prim);
                    tower.position.set(sgn * R * 0.98, 0.12 + H * 0.45, 0);
                    tower.rotation.z = sgn * 0.12;
                    g.add(tower);
                    for (let c = 1; c <= 4; c++) {
                        const f = c / 5;
                        const crv = new THREE.LineCurve3(
                            new THREE.Vector3(sgn * R * 0.92, 0.12 + H * 0.88, 0),
                            new THREE.Vector3(sgn * R * (0.85 - f * 0.82), 0.24 + Math.sin(f * Math.PI) * 0.12, 0)
                        );
                        g.add(new THREE.Mesh(new THREE.TubeGeometry(crv, 4, 0.008, 6, false), matPair.trim));
                    }
                });
                const deckCurve = new THREE.CatmullRomCurve3([
                    new THREE.Vector3(-R * 1.05, 0.22, 0), new THREE.Vector3(0, 0.34, 0), new THREE.Vector3(R * 1.05, 0.22, 0)
                ]);
                g.add(new THREE.Mesh(new THREE.TubeGeometry(deckCurve, 24, 0.034, 10, false), matPair.sec));
                break;
            }

            case 'catedral_costillas_goticas': {
                // Costillas góticas paramétricas convergiendo en una linterna abierta superior
                for (let k = 0; k < n; k++) {
                    const a = (k / n) * Math.PI * 2;
                    const pts = [
                        new THREE.Vector3(Math.cos(a) * R * 1.04, 0.12, Math.sin(a) * R * 1.04),
                        new THREE.Vector3(Math.cos(a) * R * 1.12, 0.12 + H * 0.46, Math.sin(a) * R * 1.12),
                        new THREE.Vector3(Math.cos(a) * R * 0.62, 0.12 + H * 0.84, Math.sin(a) * R * 0.62),
                        new THREE.Vector3(Math.cos(a) * 0.14, 0.12 + H * 1.02, Math.sin(a) * 0.14)
                    ];
                    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.026, 8, false), k % 2 === 0 ? matPair.prim : matPair.sec));
                }
                const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 10, 24), matPair.trim);
                crownRing.rotation.x = Math.PI / 2; crownRing.position.y = 0.12 + H * 1.02;
                g.add(crownRing);
                animFns.push((t) => { g.rotation.y = Math.sin(t * 0.45) * 0.25; });
                break;
            }

            default: {
                // espiral_nautilus_dorada: costillas en proporción áurea abriéndose en abanico ascendente
                const ribs = [];
                for (let k = 0; k < 10; k++) {
                    const f = k / 9;
                    const a = f * Math.PI * 2.2;
                    const r = 0.16 + f * R * 0.92;
                    const rib = new THREE.Mesh(new THREE.BoxGeometry(r, 0.036, 0.11), k % 2 === 0 ? matPair.prim : matPair.sec);
                    rib.position.set(Math.cos(a) * (r * 0.45), 0.16 + f * (H * 0.88), Math.sin(a) * (r * 0.45));
                    rib.rotation.y = -a;
                    g.add(rib);
                    ribs.push(rib);
                }
                animFns.push((t) => { g.rotation.y = t * 0.35; });
                break;
            }
        }

        return { group: g, update: (t) => animFns.forEach((fn) => fn(t)) };
    }

    /**
     * CAPA 2: Núcleo temático vivo fiel a la Idea Principal (12 núcleos distintos)
     */
    function buildThematicCore(THREE, nucleo, M, craft, freq) {
        const g = new THREE.Group();
        g.position.y = 0.70;
        let upd = (t) => { g.rotation.y = t * 0.9 * freq; };

        switch (nucleo) {
            case 'lente_investigacion': {
                const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 12, 32), M.brass);
                const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 28), glassTintMat(THREE, M.c1.getHex(), 0.42));
                lens.rotation.x = Math.PI / 2;
                const inner = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.014, 8, 24), glowMat(THREE, M.c3.getHex(), 0.75));
                g.add(rim, lens, inner);
                upd = (t) => {
                    g.rotation.y = Math.sin(t * 1.1 * freq) * 0.65;
                    g.rotation.x = Math.cos(t * 0.9) * 0.25;
                    inner.scale.setScalar(0.88 + Math.sin(t * 3.0) * 0.16);
                };
                break;
            }
            case 'prisma_teoria_espectro': {
                const prism = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.44, 3), glassTintMat(THREE, 0xffffff, 0.48));
                const edge = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.45, 3), new THREE.MeshStandardMaterial({ color: 0xfacc15, wireframe: true }));
                g.add(prism, edge);
                const rays = [];
                [M.c1.getHex(), M.c2.getHex(), M.c3.getHex()].forEach((col, i) => {
                    const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.028, 0.56, 10), glowMat(THREE, col, 0.85));
                    ray.rotation.z = Math.PI / 2 - (i - 1) * 0.28;
                    ray.position.set(0.32, (i - 1) * 0.10, 0);
                    g.add(ray); rays.push(ray);
                });
                upd = (t) => {
                    g.rotation.y = t * 0.85 * freq;
                    rays.forEach((r, i) => { r.scale.y = 0.85 + Math.sin(t * 2.8 + i) * 0.22; });
                };
                break;
            }
            case 'balanza_equilibrio_dual': {
                const piv = new THREE.Group();
                const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.68, 12), M.brass);
                bar.rotation.z = Math.PI / 2;
                const panL = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), glowMat(THREE, M.c1.getHex(), 0.65)); panL.position.set(-0.32, -0.14, 0);
                const panR = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), glowMat(THREE, M.c2.getHex(), 0.65)); panR.position.set(0.32, -0.14, 0);
                piv.add(bar, panL, panR);
                g.add(piv);
                upd = (t) => {
                    piv.rotation.z = Math.sin(t * 1.5 * freq) * 0.28;
                    g.rotation.y = t * 0.45;
                };
                break;
            }
            case 'engranaje_planetario': {
                const sun = craft.createExtrudedGear(THREE, 0.19, 12, 0.06, M.brass);
                g.add(sun);
                const planets = [];
                for (let k = 0; k < 3; k++) {
                    const a = (k / 3) * Math.PI * 2;
                    const pl = craft.createExtrudedGear(THREE, 0.11, 8, 0.055, k % 2 === 0 ? M.copper : M.p1);
                    pl.position.set(Math.cos(a) * 0.30, Math.sin(a) * 0.30, 0);
                    g.add(pl); planets.push(pl);
                }
                upd = (t) => {
                    sun.rotation.z = t * 1.4 * freq;
                    planets.forEach((p) => { p.rotation.z = -t * 2.1 * freq; });
                    g.rotation.y = Math.sin(t * 0.55) * 0.35;
                };
                break;
            }
            case 'matriz_datos_viva': {
                const bars = [];
                for (let ix = -1; ix <= 1; ix++) {
                    for (let iz = -1; iz <= 1; iz++) {
                        const col = (ix + iz) % 2 === 0 ? M.c1.getHex() : M.c2.getHex();
                        const b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.34, 0.09), glowMat(THREE, col, 0.45));
                        b.position.set(ix * 0.14, 0, iz * 0.14);
                        g.add(b); bars.push({ m: b, ix, iz });
                    }
                }
                upd = (t) => {
                    g.rotation.y = t * 0.65 * freq;
                    bars.forEach((b) => {
                        const sc = 0.45 + (Math.sin(t * 2.2 + b.ix * 1.1 + b.iz * 0.9) * 0.5 + 0.5) * 1.05;
                        b.m.scale.y = sc;
                    });
                };
                break;
            }
            case 'helice_genoma_organica': {
                for (let k = 0; k < 9; k++) {
                    const a = k * 0.68;
                    const y = (k - 4) * 0.075;
                    const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), glowMat(THREE, M.c1.getHex(), 0.65));
                    s1.position.set(Math.cos(a) * 0.19, y, Math.sin(a) * 0.19);
                    const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), glowMat(THREE, M.c2.getHex(), 0.65));
                    s2.position.set(-Math.cos(a) * 0.19, y, -Math.sin(a) * 0.19);
                    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 8), M.brass);
                    rung.position.y = y; rung.rotation.z = Math.PI / 2; rung.rotation.y = -a;
                    g.add(s1, s2, rung);
                }
                upd = (t) => { g.rotation.y = t * 1.35 * freq; g.position.y = 0.70 + Math.sin(t * 1.8) * 0.04; };
                break;
            }
            case 'red_nodos_sinapsis': {
                const pts = [
                    new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.24, 0.16, 0.10), new THREE.Vector3(-0.24, 0.14, 0.12),
                    new THREE.Vector3(0.18, -0.18, -0.16), new THREE.Vector3(-0.20, -0.16, -0.14), new THREE.Vector3(0, 0.26, -0.14)
                ];
                const orbs = [];
                pts.forEach((v, i) => {
                    const nd = new THREE.Mesh(new THREE.IcosahedronGeometry(i === 0 ? 0.095 : 0.062, 0), glowMat(THREE, i % 2 === 0 ? M.c1.getHex() : M.c3.getHex(), 0.75));
                    nd.position.copy(v); g.add(nd); orbs.push(nd);
                });
                [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 5], [2, 5], [3, 4]].forEach(([a, b]) => {
                    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(pts[a], pts[b]), 4, 0.012, 6, false), M.brass));
                });
                upd = (t) => {
                    g.rotation.y = t * 0.95 * freq;
                    orbs.forEach((o, i) => { o.scale.setScalar(0.88 + Math.sin(t * 3.2 + i) * 0.22); });
                };
                break;
            }
            case 'orbe_cartografico_meridianos': {
                const sp = new THREE.Mesh(new THREE.SphereGeometry(0.20, 20, 18), M.p2);
                const m1 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.016, 8, 28), M.brass);
                const m2 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.016, 8, 28), M.brass); m2.rotation.y = Math.PI / 2;
                const eq = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.018, 8, 32), glowMat(THREE, M.c3.getHex(), 0.65)); eq.rotation.x = Math.PI / 2;
                g.add(sp, m1, m2, eq);
                upd = (t) => { g.rotation.y = t * 1.05 * freq; eq.rotation.z = -t * 1.4; };
                break;
            }
            case 'volante_interrogante_problema': {
                const qCurve = new THREE.CatmullRomCurve3([
                    new THREE.Vector3(-0.14, 0.16, 0), new THREE.Vector3(-0.08, 0.28, 0), new THREE.Vector3(0.10, 0.28, 0),
                    new THREE.Vector3(0.16, 0.16, 0), new THREE.Vector3(0.02, 0.02, 0), new THREE.Vector3(0, -0.08, 0)
                ]);
                const qMesh = new THREE.Mesh(new THREE.TubeGeometry(qCurve, 24, 0.046, 12, false), glowMat(THREE, M.c3.getHex(), 0.72));
                const dot = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), glowMat(THREE, M.c1.getHex(), 0.85)); dot.position.y = -0.22;
                const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.018, 10, 32), M.brass);
                g.add(qMesh, dot, ring);
                upd = (t) => {
                    qMesh.rotation.y = Math.sin(t * 1.3 * freq) * 0.55;
                    dot.rotation.y = t * 2.4;
                    ring.rotation.y = t * 0.8;
                };
                break;
            }
            case 'reloj_astrolabio_temporal': {
                const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.036, 28), M.ivory);
                dial.rotation.x = Math.PI / 2;
                const rim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.024, 10, 32), M.brass);
                const h1 = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.18, 0.02), M.iron); h1.position.set(0, 0.07, 0.03);
                const h2 = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.22, 0.02), M.crimson); h2.position.set(0, 0.09, 0.04);
                const p1 = new THREE.Group(); p1.add(h1);
                const p2 = new THREE.Group(); p2.add(h2);
                g.add(dial, rim, p1, p2);
                upd = (t) => { p2.rotation.z = -t * 1.8 * freq; p1.rotation.z = -t * 0.35 * freq; g.rotation.y = Math.sin(t * 0.6) * 0.35; };
                break;
            }
            case 'flor_loto_sintesis': {
                const petals = [];
                for (let k = 0; k < 6; k++) {
                    const a = (k / 6) * Math.PI * 2;
                    const piv = new THREE.Group(); piv.rotation.y = a;
                    const pet = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 4), k % 2 === 0 ? M.p1 : M.p3);
                    pet.position.set(0.13, 0.12, 0); pet.rotation.z = -0.45;
                    piv.add(pet); g.add(piv); petals.push(pet);
                }
                const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), glowMat(THREE, 0xfacc15, 0.85));
                g.add(core);
                upd = (t) => {
                    const b = Math.sin(t * 1.5 * freq) * 0.5 + 0.5;
                    petals.forEach((p) => { p.rotation.z = -0.25 - b * 0.55; });
                    core.rotation.y = t * 2.0;
                    g.rotation.y = t * 0.45;
                };
                break;
            }
            default: {
                // prensa_pergamino_academico: rodillos de latón + folio iluminado ondulante
                const rL = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.46, 14), M.brass); rL.position.x = -0.22;
                const rR = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.46, 14), M.brass); rR.position.x = 0.22;
                const page = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.40, 8, 2), M.paper);
                const sigil = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), glowMat(THREE, M.c1.getHex(), 0.72)); sigil.position.z = 0.10;
                g.add(rL, rR, page, sigil);
                upd = (t) => {
                    g.rotation.y = Math.sin(t * 0.8 * freq) * 0.42;
                    sigil.rotation.y = t * 2.2;
                    sigil.position.y = Math.sin(t * 2.5) * 0.06;
                };
                break;
            }
        }
        return { group: g, update: upd };
    }

    /**
     * CAPA 3: Mecanismo cinético periférico (10 sistemas articulados reales)
     */
    function buildKineticMechanism(THREE, mec, arms, matPair, M, craft, freq) {
        const g = new THREE.Group();
        const n = Math.max(3, Math.min(6, Number(arms) || 4));
        let upd = () => {};

        switch (mec) {
            case 'pistones_radiales': {
                const rods = [];
                for (let k = 0; k < n; k++) {
                    const a = (k / n) * Math.PI * 2;
                    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.28, 12), matPair.sec);
                    cyl.position.set(Math.cos(a) * 0.64, 0.24, Math.sin(a) * 0.64);
                    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.34, 10), matPair.prim);
                    p.position.set(Math.cos(a) * 0.64, 0.44, Math.sin(a) * 0.64);
                    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), glowMat(THREE, M.c1.getHex(), 0.65));
                    tip.position.y = 0.18; p.add(tip);
                    g.add(cyl, p); rods.push({ m: p, k });
                }
                upd = (t) => { rods.forEach((r) => { r.m.position.y = 0.42 + Math.sin(t * 2.4 * freq + r.k * 1.2) * 0.14; }); };
                break;
            }
            case 'satelites_elipticos': {
                const track = new THREE.Mesh(new THREE.TorusGeometry(0.70, 0.014, 8, 40), matPair.trim);
                track.rotation.x = Math.PI / 2 + 0.28; track.position.y = 0.72;
                g.add(track);
                const sats = [];
                for (let k = 0; k < 3; k++) {
                    const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), glowMat(THREE, [M.c1, M.c2, M.c3][k].getHex(), 0.72));
                    g.add(s); sats.push({ m: s, a0: (k / 3) * Math.PI * 2 });
                }
                upd = (t) => {
                    sats.forEach((s) => {
                        const a = t * 1.25 * freq + s.a0;
                        s.m.position.set(Math.cos(a) * 0.70, 0.72 + Math.sin(a) * 0.20, Math.sin(a) * 0.67);
                        s.m.rotation.y = t * 2.5;
                    });
                };
                break;
            }
            case 'pendulos_contrafase': {
                const pends = [];
                for (let k = 0; k < 4; k++) {
                    const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
                    const piv = new THREE.Group();
                    piv.position.set(Math.cos(a) * 0.62, 1.06, Math.sin(a) * 0.62);
                    piv.rotation.y = -a;
                    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.42, 8), matPair.prim); rod.position.y = -0.21;
                    const bob = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 12), k % 2 === 0 ? M.p1 : M.p3); bob.position.y = -0.44;
                    piv.add(rod, bob); g.add(piv); pends.push({ m: piv, sgn: k % 2 === 0 ? 1 : -1 });
                }
                upd = (t) => { pends.forEach((p) => { p.m.rotation.z = Math.sin(t * 2.0 * freq) * 0.34 * p.sgn; }); };
                break;
            }
            case 'corona_engranajes_flotante': {
                const gA = craft.createExtrudedGear(THREE, 0.66, 20, 0.036, matPair.prim);
                gA.rotation.x = Math.PI / 2; gA.position.y = 0.22;
                const gB = craft.createExtrudedGear(THREE, 0.54, 16, 0.032, matPair.trim);
                gB.rotation.x = Math.PI / 2; gB.position.y = 1.18;
                g.add(gA, gB);
                upd = (t) => { gA.rotation.z = t * 0.75 * freq; gB.rotation.z = -t * 0.95 * freq; };
                break;
            }
            case 'alas_cineticas_articuladas': {
                const vanes = [];
                for (let k = 0; k < 6; k++) {
                    const a = (k / 6) * Math.PI * 2;
                    const piv = new THREE.Group(); piv.rotation.y = a; piv.position.y = 0.64;
                    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.032, 0.11), k % 2 === 0 ? M.p1 : matPair.prim);
                    fin.position.x = 0.64;
                    piv.add(fin); g.add(piv); vanes.push({ m: fin, k });
                }
                upd = (t) => {
                    vanes.forEach((v) => {
                        v.m.rotation.z = Math.sin(t * 2.2 * freq + v.k * 1.05) * 0.45;
                        v.m.position.y = Math.cos(t * 2.2 * freq + v.k * 1.05) * 0.08;
                    });
                };
                break;
            }
            case 'anillos_cardan_inclinados': {
                const rA = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.018, 10, 40), matPair.prim); rA.position.y = 0.70;
                const rB = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.015, 10, 36), glowMat(THREE, M.c2.getHex(), 0.55)); rB.position.y = 0.70;
                g.add(rA, rB);
                upd = (t) => { rA.rotation.x = t * 0.7 * freq; rA.rotation.y = t * 0.45; rB.rotation.z = -t * 0.85 * freq; rB.rotation.x = 0.8; };
                break;
            }
            case 'torres_barometricas': {
                const cols = [];
                for (let k = 0; k < 4; k++) {
                    const a = (k / 4) * Math.PI * 2 + 0.4;
                    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.52, 14), M.glass);
                    tube.position.set(Math.cos(a) * 0.64, 0.38, Math.sin(a) * 0.64);
                    const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.36, 12), glowMat(THREE, k % 2 === 0 ? M.c1.getHex() : M.c2.getHex(), 0.65));
                    liq.position.set(Math.cos(a) * 0.64, 0.30, Math.sin(a) * 0.64);
                    g.add(tube, liq); cols.push({ m: liq, k });
                }
                upd = (t) => { cols.forEach((c) => { const s = 0.45 + (Math.sin(t * 2.1 * freq + c.k * 1.4) * 0.5 + 0.5) * 0.85; c.m.scale.y = s; }); };
                break;
            }
            case 'arcos_puente_pulso': {
                const beads = [];
                for (let k = 0; k < 4; k++) {
                    const a = (k / 4) * Math.PI * 2;
                    const crv = new THREE.CatmullRomCurve3([
                        new THREE.Vector3(Math.cos(a) * 0.66, 0.14, Math.sin(a) * 0.66),
                        new THREE.Vector3(Math.cos(a) * 0.78, 0.74, Math.sin(a) * 0.78),
                        new THREE.Vector3(Math.cos(a) * 0.42, 1.24, Math.sin(a) * 0.42)
                    ]);
                    g.add(new THREE.Mesh(new THREE.TubeGeometry(crv, 18, 0.012, 8, false), matPair.trim));
                    const bd = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), glowMat(THREE, M.c3.getHex(), 0.85));
                    g.add(bd); beads.push({ m: bd, crv, off: k * 0.25 });
                }
                upd = (t) => { beads.forEach((b) => { b.m.position.copy(b.crv.getPoint((t * 0.45 * freq + b.off) % 1.0)); }); };
                break;
            }
            case 'banderas_placas_giratorias': {
                const louvers = [];
                for (let k = 0; k < 6; k++) {
                    const a = (k / 6) * Math.PI * 2;
                    const pl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.025), k % 2 === 0 ? M.p1 : M.p3);
                    pl.position.set(Math.cos(a) * 0.66, 0.62, Math.sin(a) * 0.66);
                    g.add(pl); louvers.push({ m: pl, a, k });
                }
                upd = (t) => { louvers.forEach((l) => { l.m.rotation.y = -l.a + Math.sin(t * 1.8 * freq + l.k) * 0.9; }); };
                break;
            }
            default: {
                // espejos_heliostato: 5 espejos orientables siguiendo el núcleo central
                const mirrors = [];
                for (let k = 0; k < 5; k++) {
                    const a = (k / 5) * Math.PI * 2;
                    const piv = new THREE.Group(); piv.position.set(Math.cos(a) * 0.66, 0.34, Math.sin(a) * 0.66); piv.rotation.y = -a;
                    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 16), M.steel);
                    disc.rotation.z = 0.6;
                    piv.add(disc); g.add(piv); mirrors.push({ m: disc, k });
                }
                upd = (t) => { mirrors.forEach((mr) => { mr.m.rotation.z = 0.55 + Math.sin(t * 1.9 * freq + mr.k) * 0.35; }); };
                break;
            }
        }
        return { group: g, update: upd };
    }

    /**
     * CAPA 4: Corona / remate superior (8 coronas escultóricas)
     */
    function buildCrown(THREE, corona, yTop, matPair, M, freq) {
        const g = new THREE.Group();
        g.position.y = yTop;
        let upd = (t) => { g.rotation.y = t * 1.2 * freq; };

        if (corona === 'estrella_astrolabio') {
            const c1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), glowMat(THREE, M.c3.getHex(), 0.8));
            const c2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), matPair.prim); c2.rotation.y = Math.PI / 4; c2.rotation.x = Math.PI / 4;
            g.add(c1, c2);
            upd = (t) => { g.rotation.y = t * 1.4 * freq; g.position.y = yTop + Math.sin(t * 2.2) * 0.04; };
        } else if (corona === 'faro_cristal_giratorio') {
            const core = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), glowMat(THREE, 0xfef08a, 0.95));
            const bMat = new THREE.MeshBasicMaterial({ color: M.c1.getHex(), transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false });
            const b1 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.56, 14, 1, true), bMat); b1.rotation.z = Math.PI / 2; b1.position.x = 0.30;
            const b2 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.56, 14, 1, true), bMat); b2.rotation.z = -Math.PI / 2; b2.position.x = -0.30;
            g.add(core, b1, b2);
            upd = (t) => { g.rotation.y = t * 1.8 * freq; };
        } else if (corona === 'anillo_saturno_doble') {
            const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), glowMat(THREE, M.c1.getHex(), 0.65));
            const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 10, 28), matPair.prim); r1.rotation.x = 1.1;
            const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.012, 8, 28), matPair.trim); r2.rotation.x = -1.1;
            g.add(orb, r1, r2);
            upd = (t) => { r1.rotation.z = t * 1.2; r2.rotation.z = -t * 1.5; g.position.y = yTop + Math.sin(t * 2.0) * 0.035; };
        } else if (corona === 'diadema_arcos_dorados') {
            for (let k = 0; k < 3; k++) {
                const a = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.016, 8, 24, Math.PI), matPair.prim);
                a.rotation.y = (k / 3) * Math.PI; g.add(a);
            }
            const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), glowMat(THREE, M.c2.getHex(), 0.85)); gem.position.y = 0.14;
            g.add(gem);
        } else if (corona === 'veleta_brujula_nautica') {
            const needle = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.44, 4), glowMat(THREE, M.c3.getHex(), 0.72));
            needle.rotation.z = -Math.PI / 2; needle.position.x = 0.12;
            const tail = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.30, 4), M.p1);
            tail.rotation.z = Math.PI / 2; tail.position.x = -0.10;
            g.add(needle, tail);
            upd = (t) => { g.rotation.y = Math.sin(t * 1.3 * freq) * 1.1; };
        } else if (corona === 'cupula_geodesica_abierta') {
            const dome = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 0), new THREE.MeshStandardMaterial({ color: M.c1.getHex(), emissive: M.c1.getHex(), emissiveIntensity: 0.45, wireframe: true }));
            const inner = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), glowMat(THREE, M.c3.getHex(), 0.85));
            g.add(dome, inner);
            upd = (t) => { dome.rotation.y = t * 1.1; dome.rotation.x = t * 0.7; };
        } else if (corona === 'halos_concentricos_pulso') {
            const hs = [];
            [0.14, 0.22, 0.30].forEach((r, i) => {
                const h = new THREE.Mesh(new THREE.TorusGeometry(r, 0.014, 8, 28), i === 1 ? glowMat(THREE, M.c1.getHex(), 0.75) : matPair.prim);
                h.rotation.x = Math.PI / 2; h.position.y = i * 0.05;
                g.add(h); hs.push(h);
            });
            upd = (t) => { hs.forEach((h, i) => { h.position.y = i * 0.05 + Math.sin(t * 2.5 + i * 0.9) * 0.03; }); };
        } else {
            // cristal_bicono_levitante
            const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), glowMat(THREE, M.c1.getHex(), 0.75));
            c.scale.set(0.8, 1.35, 0.8);
            g.add(c);
            upd = (t) => { c.rotation.y = t * 1.9 * freq; c.position.y = Math.sin(t * 2.4) * 0.045; };
        }
        return { group: g, update: upd };
    }

    function hasProceduralActor(tipo) {
        return tipo === 'escultura_desde_cero';
    }

    function createProceduralFromScratchActor(THREE, tex, actorSpec, M, craft) {
        const plano = (actorSpec && actorSpec.plano_desde_cero) || {};
        const freq = Number(actorSpec.frecuencia || 1.20);
        const matPair = pickMaterialPair(M, plano.par_materiales || 'brass_marble');
        const root = new THREE.Group();

        const zocalo = buildZocalo(THREE, plano.zocalo_forma || 'octagono_escalonado', matPair, M);
        const macro = buildMacroArchitecture(
            THREE,
            plano.estructura_macro || 'torre_helice_doble',
            plano.num_brazos || 4,
            plano.escala_vertical || 1.0,
            plano.apertura_radial || 1.0,
            matPair,
            M
        );
        const core = buildThematicCore(THREE, plano.nucleo_tematico || 'prisma_teoria_espectro', M, craft, freq);
        const mec = buildKineticMechanism(THREE, plano.mecanismo_cinetico || 'satelites_elipticos', plano.num_brazos || 4, matPair, M, craft, freq);
        const yCrown = 1.24 * (Number(plano.escala_vertical) || 1.0) + 0.14;
        const crown = buildCrown(THREE, plano.corona_superior || 'estrella_astrolabio', yCrown, matPair, M, freq);

        root.add(zocalo, macro.group, core.group, mec.group, crown.group);

        const p = actorSpec.pos || [0, -0.46, 0];
        root.position.set(p[0], p[1], p[2]);
        if (actorSpec.rotY) root.rotation.y = actorSpec.rotY;
        if (actorSpec.scale) root.scale.setScalar(actorSpec.scale);

        const update = (t) => {
            macro.update(t);
            core.update(t);
            mec.update(t);
            crown.update(t);
        };

        return { group: root, update };
    }

    global.ModularProceduralFromScratch = {
        hasProceduralActor,
        createProceduralFromScratchActor
    };
})(window);
