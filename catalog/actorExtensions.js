/**
 * catalog/actorExtensions.js
 * ============================================================================
 * 10 Actores 3D PBR Hiper-Detallados Adicionales para Diapositivas Nuevas:
 * Cubren temas clave de metodología, ciencia, gestión y presentaciones:
 *  1. correlacion_satelites     -> Alcance Correlacional / Relación entre variables
 *  2. hipotesis_laboratorio     -> Hipótesis y Variables (X -> Y / H0 vs H1)
 *  3. muestreo_poblacion        -> Población y Muestra / Muestreo estadístico
 *  4. encuesta_instrumentos     -> Instrumentos de Recolección / Encuestas / Entrevista
 *  5. marco_teorico_biblioteca  -> Marco Teórico / Estado del Arte / Bibliografía
 *  6. planteamiento_problema    -> Planteamiento del Problema / Pregunta y Objetivos
 *  7. diseno_experimental       -> Diseño Experimental / Grupo Control vs Experimental
 *  8. etica_justicia            -> Ética de la Investigación / Normatividad / Derechos
 *  9. cronograma_reloj          -> Cronograma / Fases / Plan de Trabajo / Tiempo
 * 10. resultados_trofeo_sintesis-> Resultados / Conclusiones / Discusión / Hallazgos
 * ============================================================================
 */
(function (global) {
    'use strict';

    const EXTENDED_TYPES = new Set([
        'correlacion_satelites',
        'hipotesis_laboratorio',
        'muestreo_poblacion',
        'encuesta_instrumentos',
        'marco_teorico_biblioteca',
        'planteamiento_problema',
        'diseno_experimental',
        'etica_justicia',
        'cronograma_reloj',
        'resultados_trofeo_sintesis'
    ]);

    function hasActor(tipo) {
        return EXTENDED_TYPES.has(String(tipo || ''));
    }

    function createExtendedActor(THREE, tex, actorSpec, M, craft) {
        const g = new THREE.Group();
        const tipo = String(actorSpec.tipo || '');
        const freq = Number(actorSpec.frecuencia || 1.3);
        const phase = Number(actorSpec.fase || 0);
        let updateFn = () => {};

        switch (tipo) {
            case 'correlacion_satelites': {
                // ALCANCE CORRELACIONAL: Dos variables sincronizadas (2 engranajes/péndulos enlazados por puente graduado + nube 3D de puntos de dispersión alineados sobre una línea de regresión de latón)
                const colL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.96, 18), M.steel); colL.position.set(-0.92, 0.48, 0);
                const colR = colL.clone(); colR.position.x = 0.92;
                const gearL = craft.createExtrudedGear(THREE, 0.28, 12, 0.08, M.p1, 0.07); gearL.position.set(-0.92, 0.88, 0.08);
                const gearR = craft.createExtrudedGear(THREE, 0.28, 12, 0.08, M.p2, 0.07); gearR.position.set(0.92, 0.88, 0.08);

                // Correa / varilla elástica de enlace entre variable X y variable Y
                const linkSpring = craft.createCoiledSpring(THREE, 0.055, 1.72, 12, 0.012, M.brass);
                linkSpring.rotation.z = Math.PI / 2; linkSpring.position.set(0, 0.88, 0.08);

                // Plano cartesiano central con 7 puntos de dispersión y recta de tendencia ascendente
                const scatterFrame = craft.createBeveledPlaque(THREE, 1.24, 0.86, 0.05, 0.04, M.slate); scatterFrame.position.set(0, 0.46, -0.24);
                const regLine = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.12, 12), M.brass);
                regLine.rotation.z = -0.96; regLine.position.set(0, 0.46, -0.16);
                const dots = [];
                for (let d = 0; d < 7; d++) {
                    const fx = -0.44 + d * 0.145;
                    const fy = 0.20 + d * 0.092 + (d % 2 === 0 ? 0.04 : -0.04);
                    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 14), d % 2 === 0 ? M.p1 : M.p2);
                    dot.position.set(fx, fy, -0.14);
                    g.add(dot); dots.push({ m: dot, baseY: fy, idx: d });
                }

                // Dos indicadores flotantes sincronizados mostrando covariación positiva
                const orbX = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), M.p1); orbX.position.set(-0.92, 1.32, 0);
                const orbY = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), M.p2); orbY.position.set(0.92, 1.32, 0);

                g.add(colL, colR, gearL, gearR, linkSpring, scatterFrame, regLine, orbX, orbY);
                updateFn = (t) => {
                    const cov = Math.sin(t * 1.25 * freq + phase);
                    gearL.rotation.z = t * 1.1 * freq;
                    gearR.rotation.z = t * 1.1 * freq; // misma fase = correlación directa!
                    orbX.position.y = 1.28 + cov * 0.18;
                    orbY.position.y = 1.28 + cov * 0.18;
                    orbX.rotation.y = t * 1.2; orbY.rotation.y = t * 1.2;
                    dots.forEach((d) => { d.m.position.y = d.baseY + cov * 0.04 * (d.idx - 3) * 0.35; });
                };
                break;
            }

            case 'hipotesis_laboratorio': {
                // HIPÓTESIS Y VARIABLES: Dos buretas graduadas (Variable Independiente X y Mediadora) goteando hacia una esfera central de reacción (Variable Dependiente Y) + manómetro analógico de contraste H0 / H1
                const archFrame = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.036, 12, 36, Math.PI), M.steel);
                archFrame.position.set(0, 0.56, -0.08);
                const colL = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.64, 12), M.steel); colL.position.set(-0.84, 0.32, -0.08);
                const colR = colL.clone(); colR.position.x = 0.84;

                // Buretas izquierda y derecha
                [-0.56, 0.56].forEach((bx, idx) => {
                    const bGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.075, 0.72, 20), M.glass);
                    bGlass.position.set(bx, 0.96, 0);
                    const bLiq = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.062, 0.42, 18), idx === 0 ? M.p1 : M.p2);
                    bLiq.position.set(bx, 0.84, 0);
                    const valve = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.04), M.brass);
                    valve.position.set(bx, 0.62, 0);
                    g.add(bGlass, bLiq, valve);
                });

                // Matraz esférico central de contraste + gotas cayendo
                const sphereFlask = new THREE.Mesh(new THREE.SphereGeometry(0.30, 28, 24), M.glass); sphereFlask.position.set(0, 0.34, 0);
                const coreMat = new THREE.MeshPhysicalMaterial({ color: M.c3, emissive: M.c3, emissiveIntensity: 0.35, roughness: 0.16, clearcoat: 0.8 });
                const coreLiq = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 20), coreMat); coreLiq.position.set(0, 0.30, 0);
                const dropL = craft.createTeardrop(THREE, 0.038, 0.10, M.p1);
                const dropR = craft.createTeardrop(THREE, 0.038, 0.10, M.p2);

                // Manómetro de decisión H0 <-> H1 coronando el arco
                const gauge = new THREE.Group(); gauge.position.set(0, 1.38, 0.04);
                gauge.add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 28), M.brass).rotateX(Math.PI / 2));
                const gFace = new THREE.Mesh(new THREE.CircleGeometry(0.20, 26), M.protractor); gFace.position.z = 0.044;
                const gNeedle = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.17, 0.015), M.crimson); gNeedle.geometry.translate(0, 0.07, 0); gNeedle.position.z = 0.055;
                gauge.add(gFace, gNeedle);

                g.add(archFrame, colL, colR, sphereFlask, coreLiq, dropL, dropR, gauge);
                updateFn = (t) => {
                    const p1 = (t * 0.72 * freq + phase) % 1.0;
                    const p2 = (t * 0.72 * freq + 0.5 + phase) % 1.0;
                    dropL.position.set(-0.56 * (1 - p1), 0.60 - craft.easeInQuad(p1) * 0.28, 0);
                    dropR.position.set(0.56 * (1 - p2), 0.60 - craft.easeInQuad(p2) * 0.28, 0);
                    gNeedle.rotation.z = Math.sin(t * 1.45 * freq) * 1.05;
                    coreLiq.scale.setScalar(0.92 + (0.5 + 0.5 * Math.sin(t * 2.8)) * 0.16);
                    coreMat.emissiveIntensity = 0.25 + (0.5 + 0.5 * Math.sin(t * 2.8)) * 0.65;
                };
                break;
            }

            case 'muestreo_poblacion': {
                // POBLACIÓN Y MUESTRA: Universo de 18 figuritas estilizadas en cuadrícula circular + brazo extractor de cristal/latón seleccionando 3 sujetos representativos hacia la bandeja de muestra
                const popGroup = new THREE.Group(); popGroup.position.set(-0.26, 0.04, 0);
                const figs = [];
                for (let r = 0; r < 2; r++) {
                    const count = r === 0 ? 6 : 12;
                    const rad = r === 0 ? 0.34 : 0.68;
                    for (let k = 0; k < count; k++) {
                        const a = (k / count) * Math.PI * 2;
                        const isSelected = (k % 5 === 0);
                        const fg = new THREE.Group();
                        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.068, 0.22, 12), isSelected ? M.p3 : M.steel); body.position.y = 0.11;
                        const head = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), isSelected ? M.brass : M.slate); head.position.y = 0.27;
                        fg.add(body, head);
                        fg.position.set(Math.cos(a) * rad, 0, Math.sin(a) * rad);
                        popGroup.add(fg);
                        if (isSelected) figs.push({ m: fg, baseY: 0, idx: figs.length });
                    }
                }

                // Campana de selección óptica de latón y vidrio sobre la población
                const domeRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.026, 12, 32), M.brass); domeRing.rotation.x = Math.PI / 2; domeRing.position.set(-0.26, 0.88, 0);
                const domeGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.52, 24, 1, true), M.glass); domeGlass.position.set(-0.26, 0.62, 0);

                // Bandeja de muestra representativa a la derecha con 3 sujetos extraídos
                const sampleTray = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.08, 24), M.brass); sampleTray.position.set(0.88, 0.06, 0.22);
                const sampleUnits = [];
                for (let s = 0; s < 3; s++) {
                    const a = (s / 3) * Math.PI * 2;
                    const su = new THREE.Group();
                    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 0.26, 14), s === 0 ? M.p1 : (s === 1 ? M.p2 : M.p3)); b.position.y = 0.13;
                    const h = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 14), M.brass); h.position.y = 0.31;
                    su.add(b, h);
                    su.position.set(0.88 + Math.cos(a) * 0.18, 0.10, 0.22 + Math.sin(a) * 0.18);
                    g.add(su); sampleUnits.push({ m: su, ph: s * 1.1 });
                }

                // Arco conector Población -> Muestra
                const arc = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.26, 0.90, 0), new THREE.Vector3(0.32, 1.18, 0.12), new THREE.Vector3(0.88, 0.56, 0.22)]);
                const arcTube = new THREE.Mesh(new THREE.TubeGeometry(arc, 24, 0.02, 10, false), M.brass);
                const travelingOrb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 14), M.p3);

                g.add(popGroup, domeRing, domeGlass, sampleTray, arcTube, travelingOrb);
                updateFn = (t) => {
                    const ph = (t * 0.42 * freq + phase) % 1.0;
                    const pt = arc.getPoint(craft.easeInOutCubic(ph));
                    travelingOrb.position.copy(pt);
                    domeRing.position.y = 0.88 + Math.sin(t * 1.8) * 0.05;
                    domeGlass.position.y = 0.62 + Math.sin(t * 1.8) * 0.05;
                    figs.forEach((f) => { f.m.position.y = Math.max(0, Math.sin(t * 2.2 + f.idx * 1.5)) * 0.16; });
                    sampleUnits.forEach((s) => { s.m.position.y = 0.10 + Math.sin(t * 2.0 + s.ph) * 0.04; });
                };
                break;
            }

            case 'encuesta_instrumentos': {
                // INSTRUMENTOS DE RECOLECCIÓN: Tabla portapapeles de caoba con hoja de encuesta HD, clip de latón, lápiz animado marcando casillas + contador mecánico de respuestas
                const boardGrp = new THREE.Group(); boardGrp.position.set(-0.24, 0.64, 0); boardGrp.rotation.set(-0.26, 0.18, 0);
                boardGrp.add(craft.createBeveledPlaque(THREE, 0.92, 1.16, 0.06, 0.05, M.wood));
                const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.98), M.check); sheet.position.z = 0.045;
                const clip = craft.createBeveledPlaque(THREE, 0.36, 0.14, 0.09, 0.03, M.brass); clip.position.set(0, 0.54, 0.04);
                // Lápiz moviéndose por las filas del cuestionario
                const penGrp = new THREE.Group();
                const penBody = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.54, 8), M.p3); penBody.rotation.z = -0.6; penBody.position.set(0.18, 0.18, 0.14);
                const penTip = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.09, 8), M.darkInk); penTip.rotation.z = Math.PI - 0.6; penTip.position.set(0.02, 0.02, 0.14);
                penGrp.add(penBody, penTip);
                boardGrp.add(sheet, clip, penGrp);

                // Contador mecánico de latón a la derecha con 3 tambores giratorios
                const counterGrp = new THREE.Group(); counterGrp.position.set(0.84, 0.24, 0.18); counterGrp.rotation.y = -0.28;
                counterGrp.add(craft.createBeveledPlaque(THREE, 0.62, 0.36, 0.34, 0.04, M.iron));
                const drums = [];
                [-0.16, 0, 0.16].forEach((dx, i) => {
                    const dr = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 18), i === 2 ? M.p3 : M.ivory);
                    dr.rotation.z = Math.PI / 2; dr.position.set(dx, 0.02, 0.06);
                    counterGrp.add(dr); drums.push(dr);
                });
                const clickBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.12, 16), M.brass); clickBtn.position.set(0, 0.24, 0);
                counterGrp.add(clickBtn);

                g.add(boardGrp, counterGrp);
                updateFn = (t) => {
                    const row = craft.dwellStep(t * 0.28 * freq + phase, 5);
                    penGrp.position.set(-0.22 + Math.sin(t * 5.2) * 0.06, 0.32 - (row / 4) * 0.64, 0);
                    const press = Math.max(0, Math.sin(t * 4.5));
                    clickBtn.position.y = 0.24 - press * 0.04;
                    drums[2].rotation.x = t * 2.4;
                    drums[1].rotation.x = t * 0.6;
                    drums[0].rotation.x = t * 0.15;
                };
                break;
            }

            case 'marco_teorico_biblioteca': {
                // MARCO TEÓRICO / BIBLIOGRAFÍA: Librero curvo de caoba con 9 tomos encuadernados en cuero + 3 arcos dorados de citas convergiendo en el manuscrito central abierto
                const shelfArc = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.20, 0.96, 24, 1, true, Math.PI * 0.62, Math.PI * 0.76), M.wood);
                shelfArc.position.set(0, 0.50, -0.05);
                const bookMats = [M.leatherRed, M.leatherNavy, M.leatherGreen];
                const books = [];
                for (let b = 0; b < 7; b++) {
                    const a = Math.PI * 0.72 + (b / 6) * Math.PI * 0.56;
                    const bk = craft.createMiniatureBook(THREE, 0.12, 0.42 + (b % 3) * 0.05, 0.30, bookMats[b % 3], M.paper, M.brass);
                    bk.position.set(Math.cos(a) * 0.96, 0.30, Math.sin(a) * 0.96);
                    bk.rotation.y = -a + Math.PI / 2;
                    g.add(bk); books.push({ m: bk, r: 0.96, a, idx: b });
                }

                // Manuscrito central de tesis en atril de latón
                const lectern = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.20, 0.44, 20), M.brass); lectern.position.set(0, 0.22, 0.28);
                const thesis = new THREE.Group(); thesis.position.set(0, 0.48, 0.28); thesis.rotation.x = 0.24;
                thesis.add(craft.createBeveledPlaque(THREE, 0.76, 0.05, 0.54, 0.03, M.leatherRed));
                const pg = craft.createCurvedPage(THREE, 0.34, 0.48, M.paper); pg.position.y = 0.04;
                thesis.add(pg);

                // 3 Arcos dorados de citación conectando libros con el manuscrito
                const citeOrbs = [];
                const citeCurves = [];
                [-0.78, 0, 0.78].forEach((cx, i) => {
                    const cv = new THREE.CatmullRomCurve3([
                        new THREE.Vector3(cx, 0.64, -0.56),
                        new THREE.Vector3(cx * 0.45, 1.08, -0.10),
                        new THREE.Vector3(0, 0.62, 0.28)
                    ]);
                    g.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 20, 0.014, 8, false), M.brass));
                    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), M.p3);
                    g.add(orb);
                    citeCurves.push(cv); citeOrbs.push({ m: orb, off: i * 0.33 });
                });

                g.add(shelfArc, lectern, thesis);
                updateFn = (t) => {
                    const cyc = (t * 0.35 * freq + phase) % 1.0;
                    pg.rotation.z = 0.12 + craft.easeInOutCubic(Math.min(1, cyc * 1.4)) * (Math.PI - 0.26);
                    citeOrbs.forEach((o, i) => {
                        const f = (t * 0.48 * freq + o.off) % 1.0;
                        o.m.position.copy(citeCurves[i].getPoint(craft.easeInOutCubic(f)));
                    });
                    books.forEach((b) => {
                        const pull = Math.max(0, Math.sin(t * 1.3 - b.idx * 0.8)) * 0.08;
                        b.m.position.set(Math.cos(b.a) * (b.r - pull), 0.30, Math.sin(b.a) * (b.r - pull));
                    });
                };
                break;
            }

            case 'planteamiento_problema': {
                // PLANTEAMIENTO DEL PROBLEMA: Escultura 3D de signo de interrogación en latón sobre laberinto en plano técnico + esfera dorada resolviendo la ruta hacia una diana objetivo
                const qCurve = new THREE.CatmullRomCurve3([
                    new THREE.Vector3(-0.22, 1.06, 0), new THREE.Vector3(-0.18, 1.34, 0),
                    new THREE.Vector3(0.14, 1.38, 0), new THREE.Vector3(0.24, 1.12, 0),
                    new THREE.Vector3(0.02, 0.88, 0), new THREE.Vector3(0.0, 0.66, 0)
                ]);
                const qGrp = new THREE.Group(); qGrp.position.set(-0.42, 0, 0);
                qGrp.add(new THREE.Mesh(new THREE.TubeGeometry(qCurve, 32, 0.072, 16, false), M.brass));
                const qDot = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 18), M.copper); qDot.position.y = 0.42;
                qGrp.add(qDot);

                // Muros bajos de laberinto + ruta dorada saliendo hacia la diana (objetivo)
                const walls = [
                    [-0.10, 0.36, 0.72, 0.06], [0.32, -0.28, 0.06, 0.78], [0.58, 0.16, 0.66, 0.06]
                ];
                walls.forEach(([wx, wz, ww, wd]) => {
                    const wm = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.16, wd), M.slate);
                    wm.position.set(wx, 0.08, wz); g.add(wm);
                });

                const pathCurve = new THREE.CatmullRomCurve3([
                    new THREE.Vector3(-0.42, 0.12, 0.0), new THREE.Vector3(0.08, 0.12, 0.04),
                    new THREE.Vector3(0.16, 0.12, -0.44), new THREE.Vector3(0.66, 0.12, -0.34),
                    new THREE.Vector3(0.96, 0.38, 0.06)
                ]);
                g.add(new THREE.Mesh(new THREE.TubeGeometry(pathCurve, 32, 0.022, 10, false), M.p3));
                const seeker = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 16), M.p1);

                // Diana objetivo 3D (Objetivos de investigación) a la derecha
                const targetG = new THREE.Group(); targetG.position.set(0.98, 0.56, 0.06); targetG.rotation.y = -0.35;
                targetG.add(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 28).rotateZ(Math.PI / 2), M.ivory));
                targetG.add(new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 10, 28).rotateY(Math.PI / 2), M.crimson));
                targetG.add(new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.028, 10, 24).rotateY(Math.PI / 2), M.p1));
                targetG.add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 14), M.brass));
                const tStand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.56, 12), M.steel); tStand.position.set(0.98, 0.28, 0.06);

                g.add(qGrp, seeker, targetG, tStand);
                updateFn = (t) => {
                    qGrp.rotation.y = Math.sin(t * 0.9 * freq + phase) * 0.38;
                    qGrp.position.y = Math.sin(t * 1.5) * 0.05;
                    const ph = (t * 0.35 * freq + phase) % 1.0;
                    seeker.position.copy(pathCurve.getPoint(craft.easeInOutCubic(ph)));
                };
                break;
            }

            case 'diseno_experimental': {
                // DISEÑO EXPERIMENTAL: Dos cámaras cilíndricas de vidrio (Grupo Control vs Grupo Experimental) + puente gotero automatizado aplicando estímulo al grupo experimental y provocando crecimiento diferencial
                const chL = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.72, 28), M.glass); chL.position.set(-0.78, 0.40, 0);
                const capL = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.028, 10, 28), M.steel); capL.rotation.x = Math.PI / 2; capL.position.set(-0.78, 0.76, 0);
                const ctrlCol = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.32, 20), M.slate); ctrlCol.position.set(-0.78, 0.20, 0);

                const chR = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.72, 28), M.glass); chR.position.set(0.78, 0.40, 0);
                const capR = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.028, 10, 28), M.brass); capR.rotation.x = Math.PI / 2; capR.position.set(0.78, 0.76, 0);
                const expGeom = new THREE.CylinderGeometry(0.16, 0.16, 0.56, 20); expGeom.translate(0, 0.28, 0);
                const expCol = new THREE.Mesh(expGeom, M.emerald); expCol.position.set(0.78, 0.05, 0);

                // Brazo pipeta automatizado dispensando estímulo sobre la cámara experimental
                const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.92, 12), M.steel); bridge.rotation.z = Math.PI / 2; bridge.position.set(0, 1.12, 0);
                const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.14, 12), M.iron); postL.position.set(-1.18, 0.57, 0);
                const postR = postL.clone(); postR.position.x = 1.18;
                const dropper = new THREE.Group(); dropper.position.set(0.78, 1.04, 0);
                dropper.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.02, 0.26, 16), M.brass));
                const drop = craft.createTeardrop(THREE, 0.042, 0.11, M.p3);

                g.add(chL, capL, ctrlCol, chR, capR, expCol, bridge, postL, postR, dropper, drop);
                updateFn = (t) => {
                    const cyc = (t * 0.55 * freq + phase) % 1.0;
                    drop.position.set(0.78, 0.90 - craft.easeInQuad(cyc) * 0.52, 0);
                    expCol.scale.y = 0.52 + (0.5 + 0.5 * Math.sin(t * 1.4 + phase)) * 0.52;
                };
                break;
            }

            case 'etica_justicia': {
                // ÉTICA DE LA INVESTIGACIÓN: Columna clásica de mármol + escudo de latón con rama/corona dorada + mazo ceremonial y carta sellada con lacre carmesí
                const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.92, 16), M.marble); pillar.position.set(0, 0.46, -0.10);
                const capTop = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.09, 0.66), M.marble); capTop.position.set(0, 0.96, -0.10);

                // Escudo ético flotando sobre la columna
                const shieldGrp = new THREE.Group(); shieldGrp.position.set(0, 1.24, -0.10);
                shieldGrp.add(craft.createBeveledPlaque(THREE, 0.46, 0.56, 0.08, 0.14, M.brass));
                const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), M.emerald); emblem.position.z = 0.08;
                const halo = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.02, 10, 32), M.copper);
                shieldGrp.add(emblem, halo);

                // Carta ética sellada con lacre carmesí + mazo de madera y latón
                const charter = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.04, 0.54), M.paper); charter.position.set(-0.62, 0.04, 0.34); charter.rotation.y = 0.22;
                const waxSeal = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.085, 0.03, 18), M.crimson); waxSeal.position.set(-0.44, 0.075, 0.48);

                const gavelPiv = new THREE.Group(); gavelPiv.position.set(0.68, 0.14, 0.28);
                const gHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.54, 12), M.wood); gHandle.rotation.z = Math.PI / 2; gHandle.position.x = -0.18;
                const gHead = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.30, 18), M.wood); gHead.rotation.x = Math.PI / 2; gHead.position.x = -0.40;
                const gBand = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.06, 18), M.brass); gBand.rotation.x = Math.PI / 2; gBand.position.x = -0.40;
                gavelPiv.add(gHandle, gHead, gBand);
                const soundBlock = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.06, 20), M.woodLight); soundBlock.position.set(0.28, 0.03, 0.28);

                g.add(pillar, capTop, shieldGrp, charter, waxSeal, gavelPiv, soundBlock);
                updateFn = (t) => {
                    shieldGrp.rotation.y = Math.sin(t * 0.9 * freq + phase) * 0.45;
                    shieldGrp.position.y = 1.24 + Math.sin(t * 1.6) * 0.045;
                    const tap = Math.pow(Math.max(0, Math.sin(t * 1.5 + phase)), 6);
                    gavelPiv.rotation.z = -0.35 + tap * 0.35;
                };
                break;
            }

            case 'cronograma_reloj': {
                // CRONOGRAMA / PLAN DE TRABAJO: Reloj de arena clásico de latón y vidrio con arena dorada cayendo + línea temporal de 4 hitos con marcador deslizante
                const hgGrp = new THREE.Group(); hgGrp.position.set(-0.76, 0.04, 0);
                hgGrp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.07, 24), M.brass).translateY(0.035));
                hgGrp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.07, 24), M.brass).translateY(1.06));
                for (let p = 0; p < 3; p++) {
                    const a = (p / 3) * Math.PI * 2;
                    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.00, 10), M.brass);
                    col.position.set(Math.cos(a) * 0.26, 0.55, Math.sin(a) * 0.26);
                    hgGrp.add(col);
                }
                const hgPts = [
                    new THREE.Vector2(0.0, 0.08), new THREE.Vector2(0.24, 0.14), new THREE.Vector2(0.24, 0.34),
                    new THREE.Vector2(0.035, 0.55), new THREE.Vector2(0.24, 0.76), new THREE.Vector2(0.24, 0.96), new THREE.Vector2(0.0, 1.02)
                ];
                hgGrp.add(new THREE.Mesh(new THREE.LatheGeometry(hgPts, 28), M.glass));
                const sandTop = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.24, 20), M.p3); sandTop.rotation.x = Math.PI; sandTop.position.y = 0.70;
                const sandBot = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.26, 20), M.p3); sandBot.position.y = 0.22;
                const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.38, 8), M.brass); stream.position.y = 0.42;
                hgGrp.add(sandTop, sandBot, stream);

                // Línea de tiempo 3D de 4 etapas (Gantt arquitectónico) a la derecha
                const rail = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.05, 0.08), M.steel); rail.position.set(0.46, 0.58, 0);
                const bars = [];
                for (let m = 0; m < 4; m++) {
                    const bar = craft.createBeveledPlaque(THREE, 0.36, 0.12, 0.12, 0.02, m % 2 === 0 ? M.p1 : M.p2);
                    bar.position.set(-0.04 + m * 0.34, 0.24 + m * 0.22, -0.10);
                    g.add(bar); bars.push(bar);
                }
                const cursor = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.20, 8), M.crimson); cursor.rotation.x = Math.PI; cursor.position.set(-0.18, 0.74, 0);

                g.add(hgGrp, rail, cursor);
                updateFn = (t) => {
                    const cyc = (t * 0.24 * freq + phase) % 1.0;
                    sandTop.scale.setScalar(Math.max(0.18, 1 - cyc * 0.8));
                    sandBot.scale.setScalar(0.25 + cyc * 0.85);
                    const stop = craft.dwellStep(cyc, 4);
                    cursor.position.x = -0.04 + (stop / 3) * 1.02;
                };
                break;
            }

            case 'resultados_trofeo_sintesis': {
                // RESULTADOS / CONCLUSIONES / SÍNTESIS: Informe final encuadernado coronado por un planetario/astrolabio de 3 anillos convergentes y prisma radiante
                const report = craft.createMiniatureBook(THREE, 0.96, 0.14, 0.74, M.leatherNavy, M.paper, M.brass);
                report.position.set(0, 0.08, 0.10);
                const pedPts = [new THREE.Vector2(0, 0.15), new THREE.Vector2(0.32, 0.15), new THREE.Vector2(0.16, 0.34), new THREE.Vector2(0.22, 0.52), new THREE.Vector2(0, 0.54)];
                const ped = new THREE.Mesh(new THREE.LatheGeometry(pedPts, 28), M.brass);

                const orrery = new THREE.Group(); orrery.position.y = 1.02;
                const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.026, 12, 42), M.brass);
                const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.022, 12, 36), M.p1);
                const r3 = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.018, 10, 30), M.p2);
                const gemMat = new THREE.MeshPhysicalMaterial({ color: M.c3, emissive: M.c3, emissiveIntensity: 0.55, roughness: 0.12, metalness: 0.3, clearcoat: 1.0 });
                const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.19, 0), gemMat);
                const halo = new THREE.Sprite(new THREE.SpriteMaterial({
                    map: tex.createSoftGlowTexture('#fff2b2', 'rgba(255,190,40,0)'),
                    blending: THREE.AdditiveBlending, transparent: true, opacity: 0.42, depthWrite: false
                }));
                halo.scale.set(0.85, 0.85, 1);
                orrery.add(r1, r2, r3, prism, halo);

                g.add(report, ped, orrery);
                updateFn = (t) => {
                    r1.rotation.y = t * 0.65 * freq; r1.rotation.x = 0.42;
                    r2.rotation.x = -t * 0.95 * freq; r2.rotation.y = 0.55;
                    r3.rotation.z = t * 1.35 * freq; r3.rotation.x = 0.8;
                    prism.rotation.y = t * 1.6;
                    prism.position.y = Math.sin(t * 2.0) * 0.04;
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

    global.ModularActorExtensions = { hasActor, createExtendedActor };
})(window);
