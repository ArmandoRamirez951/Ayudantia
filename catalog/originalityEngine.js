/**
 * catalog/originalityEngine.js
 * ============================================================================
 * Motor de Originalidad y ADN Creativo para Escenas 3D PBR (Three.js):
 * - Asegura que CADA diapositiva (y especialmente cada diapositiva nueva o
 *   actualizada) tenga identidad visual irrepetible mediante:
 *   1) 6 Acabados de Autor (armonías cromáticas PBR con Chroma.js)
 *   2) 8 Escenografías Cinéticas Únicas (vitrina de museo con cordones,
 *      aros giroscópicos, puente cinético con carro aéreo, pistones
 *      hidráulicos, corona basal de engranajes suizos, arcos de flujo,
 *      reflectores articulados de estudio y pabellón de obeliscos clásicos).
 *   3) Variación determinística o dirigida por adn_originalidad desde Python.
 * ============================================================================
 */
(function (global) {
    'use strict';

    const ESCENOGRAFIAS = [
        'museo_vitrina_abierta',
        'anillos_giroscopio',
        'puente_cinetico',
        'pedestal_elevacion_hidraulica',
        'corona_engranajes_basal',
        'arcos_flujo_datos',
        'estacion_luminaria_estudio',
        'pabellon_columnas_clasicas',
        'orbita_astrolabio_doble',
        'columnata_hexagonal_luz',
        'anillos_pendulo_orbital',
        'marco_perspectiva_cinematica'
    ];

    const ACABADOS = {
        oro_veneciano_caoba: ['#38bdf8', '#10b981', '#f5b316'],
        cobre_industrial_acero: ['#3b82f6', '#f97316', '#facc15'],
        platino_cristal_zafiro: ['#06b6d4', '#6366f1', '#38bdf8'],
        bronce_botanico_nogal: ['#10b981', '#84cc16', '#f59e0b'],
        obsidiana_oro_rosa: ['#ec4899', '#8b5cf6', '#fbbf24'],
        marfil_laton_imperial: ['#0ea5e9', '#e11d48', '#eab308'],
        esmeralda_oro_mate: ['#14b8a6', '#22c55e', '#fbbf24'],
        cobalto_cobre_cepillado: ['#2563eb', '#f97316', '#38bdf8'],
        amatista_plata_lunar: ['#a855f7', '#06b6d4', '#f472b6'],
        terracota_bronce_antiguo: ['#ea580c', '#eab308', '#10b981']
    };
    const ACABADOS_KEYS = Object.keys(ACABADOS);

    function hashString(str) {
        const s = String(str || '');
        let h = 2166136261;
        for (let i = 0; i < s.length; i++) {
            h ^= s.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return Math.abs(h >>> 0);
    }

    function resolveADN(config) {
        const cfg = config || {};
        if (cfg.adn_originalidad && typeof cfg.adn_originalidad === 'object') {
            return cfg.adn_originalidad;
        }
        // Para diapositivas ya guardadas: asignar ADN único determinístico sin repetir escenografías contiguas
        const key = `${cfg.escena_unica_id || ''}|${cfg.base_tipo || ''}|${cfg.variante_index || 0}`;
        const h = hashString(key);
        return {
            firma_unica: 'auto_' + (h % 99999),
            escenografia_cinetica: ESCENOGRAFIAS[h % ESCENOGRAFIAS.length],
            acabado_material: ACABADOS_KEYS[(h >> 3) % ACABADOS_KEYS.length],
            semilla_creativa: h
        };
    }

    function resolveArtisanPalette(config) {
        const adn = resolveADN(config);
        const basePal = ACABADOS[adn.acabado_material] || ACABADOS.oro_veneciano_caoba;
        const raw = Array.isArray(config && config.paleta_visual) ? config.paleta_visual : [];
        // Mezclar suavemente con chroma-js si está disponible para mantener armonía viva y alta saturación
        if (global.chroma && raw.length >= 2) {
            try {
                const c0 = global.chroma(raw[0]);
                // Si el color extraído de la diapositiva es demasiado oscuro o apagado (gris/negro de fondo), priorizar acabado de autor
                if (c0.luminance() < 0.08 || c0.get('hsl.s') < 0.20) {
                    return basePal.slice();
                }
                return [
                    global.chroma.mix(raw[0], basePal[0], 0.45, 'lab').saturate(0.8).hex(),
                    global.chroma.mix(raw[1], basePal[1], 0.45, 'lab').saturate(0.8).hex(),
                    basePal[2]
                ];
            } catch (e) {}
        }
        return basePal.slice();
    }

    function buildKineticStaging(THREE, tex, config, palColors, registerUpdate) {
        const craft = global.ModularMaterialCraft;
        if (!craft || !craft.createCraftMaterials) return null;
        const adn = resolveADN(config);
        const estilo = adn.escenografia_cinetica || 'anillos_giroscopio';
        const M = craft.createCraftMaterials(THREE, tex, palColors);
        const g = new THREE.Group();
        const yBase = -0.56;

        switch (estilo) {
            case 'museo_vitrina_abierta': {
                // 4 Postes torneados de latón en las esquinas unidos por cordones curvos de terciopelo + placa dorada frontal
                const corners = [[-1.62, 0.94], [1.62, 0.94], [1.62, -0.94], [-1.62, -0.94]];
                const cordMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.65, metalness: 0.08 });
                corners.forEach(([cx, cz]) => {
                    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.036, 0.36, 14), M.brass);
                    post.position.set(cx, yBase + 0.18, cz);
                    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), M.copper);
                    knob.position.set(cx, yBase + 0.38, cz);
                    g.add(post, knob);
                });
                // Cordones curvos en catenaria en los costados y el fondo
                [[0, 3], [1, 2], [2, 3]].forEach(([a, b]) => {
                    const p0 = new THREE.Vector3(corners[a][0], yBase + 0.33, corners[a][1]);
                    const p1 = new THREE.Vector3(corners[b][0], yBase + 0.33, corners[b][1]);
                    const mid = p0.clone().add(p1).multiplyScalar(0.5);
                    mid.y -= 0.11;
                    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p0, mid, p1]), 16, 0.015, 8, false), cordMat));
                });
                const plaque = craft.createBeveledPlaque(THREE, 0.72, 0.14, 0.04, 0.02, M.brass);
                plaque.position.set(0, yBase + 0.12, 1.02); plaque.rotation.x = -0.35;
                g.add(plaque);
                break;
            }

            case 'anillos_giroscopio': {
                // Dos aros giroscópicos finos de latón y zafiro enmarcando la escena por detrás con gemas orbitales
                const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.018, 10, 56, Math.PI * 1.25), M.brass);
                ringOuter.position.set(0, 0.24, -0.58);
                ringOuter.rotation.z = -0.38;
                const ringInner = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.014, 10, 48, Math.PI * 1.15), M.p1);
                ringInner.position.set(0, 0.24, -0.52);
                ringInner.rotation.z = 0.22;
                const bead1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), M.p3);
                const bead2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), M.p2);
                g.add(ringOuter, ringInner, bead1, bead2);
                registerUpdate((t) => {
                    ringOuter.rotation.y = Math.sin(t * 0.45) * 0.24;
                    ringInner.rotation.y = -Math.sin(t * 0.60) * 0.28;
                    const a1 = -0.2 + (0.5 + 0.5 * Math.sin(t * 0.75)) * (Math.PI * 1.15);
                    bead1.position.set(Math.cos(a1) * 1.78, 0.24 + Math.sin(a1) * 1.78, -0.58);
                    bead1.rotation.y = t * 2.0;
                    const a2 = 0.2 + (0.5 + 0.5 * Math.cos(t * 0.85)) * (Math.PI * 1.05);
                    bead2.position.set(Math.cos(a2) * 1.52, 0.24 + Math.sin(a2) * 1.52, -0.52);
                    bead2.rotation.y = -t * 2.0;
                });
                break;
            }

            case 'puente_cinetico': {
                // Arco pórtico aéreo con carro óptico deslizándose suavemente por encima del diorama
                const archCurve = new THREE.CatmullRomCurve3([
                    new THREE.Vector3(-1.58, yBase + 0.06, -0.56),
                    new THREE.Vector3(-1.32, 1.38, -0.56),
                    new THREE.Vector3(0.0, 1.62, -0.56),
                    new THREE.Vector3(1.32, 1.38, -0.56),
                    new THREE.Vector3(1.58, yBase + 0.06, -0.56)
                ]);
                g.add(new THREE.Mesh(new THREE.TubeGeometry(archCurve, 40, 0.028, 12, false), M.steel));
                const shuttle = new THREE.Group();
                shuttle.add(craft.createBeveledPlaque(THREE, 0.22, 0.12, 0.16, 0.02, M.brass));
                const eye = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), M.p3); eye.position.y = -0.07;
                shuttle.add(eye);
                g.add(shuttle);
                registerUpdate((t) => {
                    const f = 0.14 + (0.5 + 0.5 * Math.sin(t * 0.65)) * 0.72;
                    shuttle.position.copy(archCurve.getPoint(f));
                });
                break;
            }

            case 'pedestal_elevacion_hidraulica': {
                // 4 Pistones hidráulicos torneados en las esquinas latiendo en ola mecánica precisa
                const pistons = [];
                [[-1.56, 0.82], [1.56, 0.82], [-1.56, -0.82], [1.56, -0.82]].forEach(([px, pz], i) => {
                    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.28, 16), M.iron);
                    sleeve.position.set(px, yBase + 0.14, pz);
                    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.014, 8, 18), M.copper);
                    collar.rotation.x = Math.PI / 2; collar.position.set(px, yBase + 0.28, pz);
                    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.34, 14), M.steel);
                    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.04, 16), M.brass);
                    const pGrp = new THREE.Group(); pGrp.position.set(px, yBase + 0.34, pz);
                    cap.position.y = 0.17; pGrp.add(rod, cap);
                    g.add(sleeve, collar, pGrp);
                    pistons.push({ m: pGrp, idx: i });
                });
                registerUpdate((t) => {
                    pistons.forEach((p) => {
                        p.m.position.y = yBase + 0.30 + (0.5 + 0.5 * Math.sin(t * 1.9 + p.idx * 1.57)) * 0.12;
                    });
                });
                break;
            }

            case 'corona_engranajes_basal': {
                // 6 Engranajes extruidos de relojería suiza girando sincronizados en el perímetro de la base
                const gears = [];
                for (let i = 0; i < 6; i++) {
                    const a = (i / 6) * Math.PI * 2 + 0.25;
                    const gr = craft.createExtrudedGear(THREE, 0.19, 10, 0.045, i % 2 === 0 ? M.brass : M.copper, 0.05);
                    gr.rotation.x = Math.PI / 2;
                    gr.position.set(Math.cos(a) * 1.66, yBase + 0.04, Math.sin(a) * 1.06);
                    g.add(gr);
                    gears.push({ m: gr, dir: i % 2 === 0 ? 1 : -1 });
                }
                registerUpdate((t) => {
                    gears.forEach((gr) => { gr.m.rotation.z = t * 1.15 * gr.dir; });
                });
                break;
            }

            case 'arcos_flujo_datos': {
                // 3 Arcos parabólicos traseros de flujo dinámico con cuentas luminosas recorriendo las trayectorias
                const beads = [];
                const curves = [];
                [-0.36, 0.0, 0.36].forEach((zOff, i) => {
                    const cv = new THREE.CatmullRomCurve3([
                        new THREE.Vector3(-1.58, yBase + 0.14, -0.44 + zOff * 0.4),
                        new THREE.Vector3(0, 1.18 + i * 0.18, -0.78 + zOff * 0.3),
                        new THREE.Vector3(1.58, yBase + 0.14, -0.44 + zOff * 0.4)
                    ]);
                    g.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 32, 0.014, 8, false), i === 1 ? M.brass : (i === 0 ? M.p1 : M.p2)));
                    const b = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), i === 1 ? M.p3 : (i === 0 ? M.p1 : M.p2));
                    g.add(b); curves.push(cv); beads.push({ m: b, off: i * 0.33 });
                });
                registerUpdate((t) => {
                    beads.forEach((b, i) => {
                        const f = (t * 0.42 + b.off) % 1.0;
                        b.m.position.copy(curves[i].getPoint(craft.easeInOutCubic(f)));
                    });
                });
                break;
            }

            case 'estacion_luminaria_estudio': {
                // Dos lámparas articuladas de estudio con cuello de cisne enfocando el modelo protagonista
                const heads = [];
                [-1, 1].forEach((sgn, idx) => {
                    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 0.06, 16), M.iron);
                    base.position.set(sgn * 1.56, yBase + 0.03, 0.56);
                    const neck = new THREE.CatmullRomCurve3([
                        new THREE.Vector3(sgn * 1.56, yBase + 0.05, 0.56),
                        new THREE.Vector3(sgn * 1.66, yBase + 0.62, 0.54),
                        new THREE.Vector3(sgn * 1.38, yBase + 1.06, 0.44)
                    ]);
                    g.add(base, new THREE.Mesh(new THREE.TubeGeometry(neck, 20, 0.02, 10, false), M.brass));
                    const head = new THREE.Group(); head.position.set(sgn * 1.38, yBase + 1.06, 0.44);
                    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 16, 1, true), M.iron);
                    hood.rotation.z = sgn * 1.05;
                    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 12), new THREE.MeshBasicMaterial({ color: idx === 0 ? 0xfff0b8 : 0xbae6fd }));
                    bulb.position.set(-sgn * 0.05, -0.04, 0);
                    head.add(hood, bulb);
                    g.add(head); heads.push({ m: head, sgn });
                });
                registerUpdate((t) => {
                    heads.forEach((h) => { h.m.rotation.y = Math.sin(t * 1.1) * 0.24 * h.sgn; });
                });
                break;
            }

            case 'pabellon_columnas_clasicas': {
                // 4 Obeliscos clásicos de mármol y latón en las esquinas coronados por cristales giratorios
                const gems = [];
                [[-1.56, -0.78], [1.56, -0.78], [-1.56, 0.78], [1.56, 0.78]].forEach(([cx, cz], i) => {
                    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.18), M.brass); plinth.position.set(cx, yBase + 0.04, cz);
                    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.072, 0.48, 8), M.marble); shaft.position.set(cx, yBase + 0.32, cz);
                    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.055, 0.05, 8), M.brass); cap.position.set(cx, yBase + 0.58, cz);
                    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.072, 0), i % 2 === 0 ? M.p1 : M.p3);
                    gem.position.set(cx, yBase + 0.72, cz);
                    g.add(plinth, shaft, cap, gem);
                    gems.push({ m: gem, idx: i });
                });
                registerUpdate((t) => {
                    gems.forEach((gm) => {
                        gm.m.rotation.y = t * (1.3 + gm.idx * 0.2);
                        gm.m.position.y = yBase + 0.72 + Math.sin(t * 2.0 + gm.idx * 1.4) * 0.04;
                    });
                });
                break;
            }

            case 'orbita_astrolabio_doble': {
                // Dos grandes aros de astrolabio inclinado rodeando la pieza con 2 satélites dorados opuestos
                const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.024, 12, 48), M.brass);
                ringA.position.y = yBase + 0.66; ringA.rotation.x = 1.18;
                const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.018, 10, 44), M.p1);
                ringB.position.y = yBase + 0.66; ringB.rotation.x = -1.18;
                const satA = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), M.p3);
                const satB = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), M.p2);
                g.add(ringA, ringB, satA, satB);
                registerUpdate((t) => {
                    ringA.rotation.z = t * 0.45;
                    ringB.rotation.z = -t * 0.58;
                    satA.position.set(Math.cos(t * 0.9) * 1.52, yBase + 0.72 + Math.sin(t * 1.8) * 0.16, Math.sin(t * 0.9) * 0.85);
                    satB.position.set(Math.cos(-t * 1.1 + 2.4) * 1.40, yBase + 0.62 + Math.cos(t * 1.6) * 0.14, Math.sin(-t * 1.1 + 2.4) * 0.82);
                    satA.rotation.y = t * 2.2; satB.rotation.y = -t * 2.0;
                });
                break;
            }

            case 'columnata_hexagonal_luz': {
                // 6 Balizas hexagonales perimetrales con aros luminosos pulsantes en onda circular
                const beacons = [];
                for (let k = 0; k < 6; k++) {
                    const a = (k / 6) * Math.PI * 2 + 0.26;
                    const cx = Math.cos(a) * 1.66;
                    const cz = Math.sin(a) * 0.96;
                    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.056, 0.34, 6), M.slate);
                    col.position.set(cx, yBase + 0.17, cz);
                    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.014, 8, 18), k % 2 === 0 ? M.p1 : M.p3);
                    ring.rotation.x = Math.PI / 2; ring.position.set(cx, yBase + 0.38, cz);
                    g.add(col, ring);
                    beacons.push({ m: ring, k });
                }
                registerUpdate((t) => {
                    beacons.forEach((b) => {
                        b.m.position.y = yBase + 0.38 + Math.sin(t * 2.4 + b.k * 1.04) * 0.06;
                        b.m.rotation.z = t * 1.4;
                    });
                });
                break;
            }

            case 'anillos_pendulo_orbital': {
                // Dos arcos laterales en media luna con péndulos gemelos balanceándose en contrafase
                const pends = [];
                [-1, 1].forEach((sgn) => {
                    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.022, 10, 32, Math.PI), M.copper);
                    arch.position.set(sgn * 1.46, yBase + 0.56, 0);
                    arch.rotation.z = sgn * 0.16;
                    const piv = new THREE.Group(); piv.position.set(sgn * 1.46, yBase + 1.18, 0);
                    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.44, 8), M.brass); wire.position.y = -0.22;
                    const bob = new THREE.Mesh(new THREE.OctahedronGeometry(0.082, 0), sgn < 0 ? M.p1 : M.p2); bob.position.y = -0.46;
                    piv.add(wire, bob);
                    g.add(arch, piv);
                    pends.push({ m: piv, sgn });
                });
                registerUpdate((t) => {
                    pends.forEach((p) => { p.m.rotation.z = Math.sin(t * 1.75) * 0.34 * p.sgn; });
                });
                break;
            }

            case 'marco_perspectiva_cinematica': {
                // Marco escultórico trasero en L invertida doble con rieles de latón y prisma guía deslizante
                const railPts = [
                    new THREE.Vector3(-1.58, yBase + 0.04, -0.82),
                    new THREE.Vector3(-1.58, yBase + 1.38, -0.82),
                    new THREE.Vector3(1.58, yBase + 1.38, -0.82),
                    new THREE.Vector3(1.58, yBase + 0.04, -0.82)
                ];
                g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 36, 0.026, 10, false), M.brass));
                const runner = new THREE.Mesh(new THREE.OctahedronGeometry(0.092, 0), M.p3);
                runner.position.set(0, yBase + 1.38, -0.82);
                const cornerL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.18), M.iron); cornerL.position.set(-1.58, yBase + 0.04, -0.82);
                const cornerR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.18), M.iron); cornerR.position.set(1.58, yBase + 0.04, -0.82);
                g.add(runner, cornerL, cornerR);
                registerUpdate((t) => {
                    runner.position.x = Math.sin(t * 0.95) * 1.36;
                    runner.rotation.y = t * 2.4;
                });
                break;
            }
        }

        return g;
    }

    global.ModularOriginalityEngine = {
        ESCENOGRAFIAS,
        ACABADOS_KEYS,
        resolveADN,
        resolveArtisanPalette,
        buildKineticStaging
    };
})(window);
