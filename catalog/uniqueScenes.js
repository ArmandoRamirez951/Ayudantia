/**
 * catalog/uniqueScenes.js
 * ============================================================================
 * 18 Escenas 3D PBR COMPLETAMENTE ÚNICAS (más estudioClasico.js para portada =
 * 19 escenas irrepetibles), cada una acoplada a su propia base única de
 * catalog/uniqueBases.js, con materiales PBR, texturas procedurales y
 * micro-animaciones orgánicas en TODOS los elementos.
 * ============================================================================
 */
(function (global) {
    'use strict';

    function makeMaterials(THREE, tex, palColors) {
        const c1 = new THREE.Color((palColors && palColors[0]) || '#38bdf8');
        const c2 = new THREE.Color((palColors && palColors[1]) || '#10b981');
        const c3 = new THREE.Color((palColors && palColors[2]) || '#f5b316');
        return {
            c1, c2, c3,
            p1: new THREE.MeshStandardMaterial({ color: c1, emissive: c1, emissiveIntensity: 0.28, roughness: 0.24, metalness: 0.70 }),
            p2: new THREE.MeshStandardMaterial({ color: c2, emissive: c2, emissiveIntensity: 0.28, roughness: 0.26, metalness: 0.66 }),
            p3: new THREE.MeshStandardMaterial({ color: c3, emissive: c3, emissiveIntensity: 0.30, roughness: 0.22, metalness: 0.80 }),
            brass: new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#dfb659'), color: 0xebc260, roughness: 0.22, metalness: 0.90 }),
            steel: new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#cbd5e1'), color: 0xdce6f2, roughness: 0.22, metalness: 0.90 }),
            slate: new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#1f2c40'), color: 0x1e293b, roughness: 0.36, metalness: 0.68 }),
            wood: new THREE.MeshStandardMaterial({ map: tex.createWoodTexture('#6b4226', '#3d2210'), roughness: 0.45, metalness: 0.08 }),
            paper: new THREE.MeshStandardMaterial({ map: tex.createParchmentTexture('script'), roughness: 0.84, side: THREE.DoubleSide }),
            diag: new THREE.MeshStandardMaterial({ map: tex.createParchmentTexture('diagram'), roughness: 0.80, side: THREE.DoubleSide }),
            glass: new THREE.MeshPhysicalMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.34, roughness: 0.06, metalness: 0.1 })
        };
    }

    function buildUniqueScene(THREE, tex, config, registerUpdate) {
        const root = new THREE.Group();
        const id = config.escena_unica_id || '';
        const baseTipo = config.base_tipo || 'base_brujula_octagonal';
        const vel = (config.objeto_principal && config.objeto_principal.velocidad) || 0.85;
        const M = makeMaterials(THREE, tex, config.paleta_visual);

        // 1. Base arquitectónica única (nunca repetida)
        if (global.ModularUniqueBases && typeof global.ModularUniqueBases.buildUniqueBase === 'function') {
            root.add(global.ModularUniqueBases.buildUniqueBase(THREE, tex, baseTipo, config.paleta_visual));
        }

        // 2. Escultura 3D PBR única por Idea Principal
        if (id === 'mapa_temario_pbr') {
            // Brújula cartográfica central + 4 tableros del temario desplegándose en onda
            const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.56, 20), M.p1);
            tower.position.y = -0.20;
            const needleGroup = new THREE.Group();
            needleGroup.position.y = 0.18;
            const n1 = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.58, 4), M.brass);
            n1.rotation.z = -Math.PI / 2;
            n1.position.x = 0.24;
            const n2 = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.58, 4), M.p2);
            n2.rotation.z = Math.PI / 2;
            n2.position.x = -0.24;
            needleGroup.add(n1, n2);
            root.add(tower, needleGroup);

            const boards = [];
            [[-1.08, 0.16, 0, 0.3], [1.08, 0.16, 0, -0.3], [0, 0.16, 0.92, 0], [0, 0.24, -0.92, 0]].forEach(([x, y, z, ry], i) => {
                const b = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.42, 0.08), i % 2 === 0 ? M.paper : M.diag);
                b.position.set(x, y, z);
                b.rotation.y = ry;
                root.add(b);
                boards.push({ mesh: b, baseY: y, phase: i * 1.1 });
            });
            registerUpdate((t) => {
                needleGroup.rotation.y = t * 0.9 * vel;
                boards.forEach((b) => {
                    b.mesh.position.y = b.baseY + Math.sin(t * 1.8 + b.phase) * 0.10;
                    b.mesh.rotation.z = Math.sin(t * 1.3 + b.phase) * 0.06;
                });
            });

        } else if (id === 'arbol_taxonomico_pbr') {
            // Árbol taxonómico de bronce bifurcándose en 2 ramas y 4 prismas de clasificación
            const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.64, 18), M.wood);
            trunk.position.y = -0.18;
            const bL = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 0.92, 14), M.brass);
            bL.position.set(-0.40, 0.26, 0); bL.rotation.z = 0.62;
            const bR = bL.clone();
            bR.position.x = 0.40; bR.rotation.z = -0.62;
            root.add(trunk, bL, bR);

            const nodes = [];
            [[-0.86, 0.62, 0.16, M.p1], [-0.46, 0.78, -0.14, M.p2], [0.46, 0.78, -0.14, M.p3], [0.86, 0.62, 0.16, M.brass]].forEach(([x, y, z, mat], i) => {
                const m = new THREE.Mesh(i % 2 === 0 ? new THREE.OctahedronGeometry(0.20, 0) : new THREE.DodecahedronGeometry(0.18, 0), mat);
                m.position.set(x, y, z);
                root.add(m);
                nodes.push({ mesh: m, baseY: y, phase: i * 0.9 });
            });
            registerUpdate((t) => {
                nodes.forEach((n) => {
                    n.mesh.rotation.y = t * (0.9 + n.phase * 0.15);
                    n.mesh.position.y = n.baseY + Math.sin(t * 1.9 + n.phase) * 0.08;
                });
            });

        } else if (id === 'carrusel_cientifico_pbr') {
            // Tornamesa giratoria 360° con 4 estaciones (Lente, Bombilla, Matraz, Check)
            const carousel = new THREE.Group();
            carousel.position.y = -0.44;
            const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.76, 20), M.steel);
            hub.position.y = 0.38;
            carousel.add(hub);
            const stations = [];
            // 1. Lente
            const st1 = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.04, 12, 24), M.brass);
            st1.position.set(0, 0.42, 0.98);
            // 2. Prisma Hipótesis
            const st2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), M.p3);
            st2.position.set(0.98, 0.44, 0);
            // 3. Matraz
            const st3 = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.44, 20), M.glass);
            st3.position.set(0, 0.38, -0.98);
            // 4. Bloque Verificación
            const st4 = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.14), M.p2);
            st4.position.set(-0.98, 0.42, 0);
            [st1, st2, st3, st4].forEach((st, i) => { carousel.add(st); stations.push({ mesh: st, baseY: st.position.y, phase: i * 1.5 }); });
            root.add(carousel);
            registerUpdate((t) => {
                carousel.rotation.y = t * 0.55 * vel;
                stations.forEach((s) => { s.mesh.position.y = s.baseY + Math.sin(t * 2.2 + s.phase) * 0.09; });
            });

        } else if (id === 'microscopio_fases_pbr') {
            // Microscopio binocular de precisión + gradilla de tubos
            if (global.ModularCatalog && global.ModularCatalog.laboratorio) {
                const lab = global.ModularCatalog.laboratorio(THREE, tex, config, registerUpdate);
                lab.children.slice(2).forEach((c) => root.add(c));
            }

        } else if (id === 'lupa_empirica_pbr') {
            // Gran lupa óptica de latón barriendo 3 muestras físicas + carpeta de pergamino
            const folder = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.85), M.paper);
            folder.position.set(0.54, -0.46, 0.06);
            folder.rotation.y = -0.22;
            const sample1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.20, 0), M.p1);
            sample1.position.set(-0.82, -0.34, 0.12);
            const sample2 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 0.34, 16), M.p2);
            sample2.position.set(-0.22, -0.34, -0.16);
            root.add(folder, sample1, sample2);

            const loupe = new THREE.Group();
            loupe.position.set(0, 0.34, 0.10);
            const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 16, 36), M.brass);
            const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.40, 0.40, 0.04, 32), M.glass);
            lens.rotation.x = Math.PI / 2;
            const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.68, 16), M.wood);
            handle.position.set(0, -0.74, 0);
            loupe.add(rim, lens, handle);
            loupe.rotation.z = -0.32;
            root.add(loupe);

            registerUpdate((t) => {
                loupe.position.x = Math.sin(t * 1.15 * vel) * 0.82;
                loupe.rotation.y = Math.sin(t * 1.4) * 0.28;
                sample1.rotation.y = t * 0.8;
                sample2.position.y = -0.34 + Math.sin(t * 2.1) * 0.05;
            });

        } else if (id === 'autocorreccion_engranajes_pbr') {
            // 3 Engranajes sincronizados + carro nivelador corrigiendo 3 bloques
            const mkGear = (r, teeth, mat) => {
                const gg = new THREE.Group();
                const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.10, 24), mat);
                d.rotation.x = Math.PI / 2;
                gg.add(d);
                for (let k = 0; k < teeth; k++) {
                    const a = (k / teeth) * Math.PI * 2;
                    const tMesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.09), mat);
                    tMesh.position.set(Math.cos(a) * (r + 0.05), Math.sin(a) * (r + 0.05), 0);
                    tMesh.rotation.z = a + Math.PI / 2;
                    gg.add(tMesh);
                }
                return gg;
            };
            const g1 = mkGear(0.32, 12, M.steel); g1.position.set(-0.92, 0.06, 0);
            const g2 = mkGear(0.22, 8, M.brass); g2.position.set(-0.42, 0.42, 0);
            const slider = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.20, 0.26), M.p3);
            slider.position.set(0.62, 0.48, 0);
            const blocks = [];
            [0.22, 0.62, 1.02].forEach((bx, idx) => {
                const blk = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.46, 0.28), idx === 1 ? M.p2 : M.p1);
                blk.position.set(bx, -0.26, 0);
                root.add(blk);
                blocks.push({ mesh: blk, phase: idx * 1.2 });
            });
            root.add(g1, g2, slider);
            registerUpdate((t) => {
                g1.rotation.z = t * 0.9 * vel;
                g2.rotation.z = -t * 0.9 * vel * 1.5;
                slider.position.x = 0.62 + Math.sin(t * 1.5) * 0.44;
                blocks.forEach((b) => { b.mesh.position.y = -0.26 + Math.sin(t * 2.1 + b.phase) * 0.12; });
            });

        } else if (id === 'triada_enfoques_pbr') {
            // 3 Estaciones en triángulo: Barras (izq), Cuaderno (der), Prisma Mixto (cima)
            const bars = [];
            for (let i = 0; i < 3; i++) {
                const b = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34 + i * 0.18, 0.14), i === 2 ? M.p3 : M.p1);
                b.position.set(-1.02 + i * 0.20, -0.32 + i * 0.09, 0.42);
                root.add(b); bars.push(b);
            }
            const book = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.12, 0.52), M.paper);
            book.position.set(0.84, -0.44, 0.42);
            const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), M.brass);
            prism.position.set(0, 0.42, -0.62);
            root.add(book, prism);
            registerUpdate((t) => {
                bars.forEach((b, i) => { b.scale.y = 0.8 + (0.5 + 0.5 * Math.sin(t * 2.0 + i)) * 0.4; });
                book.rotation.y = Math.sin(t * 1.2) * 0.25;
                prism.rotation.y = t * 1.1;
                prism.position.y = 0.42 + Math.sin(t * 1.7) * 0.10;
            });

        } else if (id === 'cuantitativo_metricas_pbr') {
            // Histograma 5 columnas + curva metálica + calibrador deslizante
            const hs = [0.34, 0.56, 0.80, 1.02, 1.24];
            const bars = [];
            hs.forEach((h, i) => {
                const geom = new THREE.BoxGeometry(0.24, h, 0.24);
                geom.translate(0, h / 2, 0);
                const m = new THREE.Mesh(geom, i % 2 === 0 ? M.p1 : M.p2);
                m.position.set(-0.88 + i * 0.44, -0.52, 0);
                root.add(m); bars.push({ mesh: m, phase: i * 0.5 });
            });
            const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.28), M.brass);
            caliper.position.set(0, 0.84, 0.16);
            root.add(caliper);
            registerUpdate((t) => {
                bars.forEach((b) => { b.mesh.scale.y = 0.82 + (0.5 + 0.5 * Math.sin(t * 1.8 * vel + b.phase)) * 0.32; });
                caliper.position.x = Math.sin(t * 1.3) * 0.88;
            });

        } else if (id === 'cualitativo_dialogo_pbr') {
            // Micrófono condensador de latón + 7 ondas de voz + cuaderno abierto
            const micStand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.72, 14), M.brass);
            micStand.position.set(-0.76, -0.14, 0.14);
            const micHead = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.28, 20), M.p3);
            micHead.position.set(-0.76, 0.30, 0.14);
            const waves = [];
            for (let i = 0; i < 7; i++) {
                const w = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.32, 0.09), i % 2 === 0 ? M.p2 : M.p1);
                w.position.set(-0.36 + i * 0.20, -0.16, -0.26);
                root.add(w); waves.push({ mesh: w, phase: i * 0.55 });
            }
            const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.58), M.paper);
            leaf.geometry.rotateX(-Math.PI / 2); leaf.geometry.translate(0.23, 0, 0);
            leaf.position.set(0.46, -0.44, 0.32);
            root.add(micStand, micHead, leaf);
            registerUpdate((t) => {
                micHead.rotation.y = Math.sin(t * 1.4) * 0.25;
                waves.forEach((w) => { w.mesh.scale.y = 0.45 + (0.5 + 0.5 * Math.sin(t * 3.8 + w.phase)) * 1.35; });
                leaf.rotation.z = 0.12 + (0.5 - 0.5 * Math.cos(t * 1.1)) * (Math.PI - 0.28);
            });

        } else if (id === 'contraste_dual_pbr') {
            // Dos islas opuestas: Izquierda métricas frías vs Derecha diálogo cálido
            const leftCols = [];
            for (let i = 0; i < 3; i++) {
                const c = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42 + i * 0.24, 0.18), M.p1);
                c.position.set(-1.18 + i * 0.26, -0.32 + i * 0.12, 0);
                root.add(c); leftCols.push(c);
            }
            const rightCards = [];
            for (let i = 0; i < 3; i++) {
                const card = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.32, 0.06), i === 1 ? M.p3 : M.paper);
                card.position.set(0.88, -0.18 + i * 0.34, -0.16 + i * 0.16);
                card.rotation.y = -0.24;
                root.add(card); rightCards.push({ mesh: card, baseY: card.position.y, phase: i * 1.1 });
            }
            registerUpdate((t) => {
                leftCols.forEach((c, i) => { c.scale.y = 0.8 + (0.5 + 0.5 * Math.sin(t * 2.1 + i)) * 0.36; });
                rightCards.forEach((c) => { c.mesh.position.y = c.baseY + Math.sin(t * 1.6 + c.phase) * 0.07; });
            });

        } else if (id === 'mixto_balanza_pbr') {
            // Balanza clásica de latón integrando barras + cuaderno
            const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.16, 18), M.brass);
            pillar.position.y = 0.08;
            const beam = new THREE.Group();
            beam.position.y = 0.66;
            const bar = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.06, 0.08), M.brass);
            const panL = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.30, 0.06, 24), M.p1);
            panL.position.set(-0.96, -0.46, 0);
            const panR = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.30, 0.06, 24), M.p2);
            panR.position.set(0.96, -0.46, 0);
            beam.add(bar, panL, panR);
            root.add(pillar, beam);
            registerUpdate((t) => {
                beam.rotation.z = Math.sin(t * 1.45 * vel) * 0.20;
            });

        } else if (id === 'deductivo_embudo_pbr') {
            // Gran embudo de cristal + bloque General arriba -> 4 Particulares abajo
            const topGeneral = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.24, 0.54), M.p1);
            topGeneral.position.y = 0.86;
            const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.16, 0.72, 28, 1, true), M.glass);
            funnel.position.y = 0.32;
            const drop = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 6), M.brass);
            drop.rotation.x = Math.PI;
            drop.position.y = 0.54;
            const parts = [];
            [-0.92, -0.32, 0.32, 0.92].forEach((px, i) => {
                const pb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.32), i % 2 === 0 ? M.p2 : M.p3);
                pb.position.set(px, -0.34, 0.16);
                root.add(pb); parts.push({ mesh: pb, phase: i * 0.7 });
            });
            root.add(topGeneral, funnel, drop);
            registerUpdate((t) => {
                const ph = (t * 0.75) % 1.0;
                drop.position.y = 0.64 - ph * 0.86;
                topGeneral.position.y = 0.86 + Math.sin(t * 1.4) * 0.05;
                parts.forEach((p) => { p.mesh.position.y = -0.34 + Math.sin(t * 2.1 + p.phase) * 0.08; });
            });

        } else if (id === 'cognitivo_descomposicion_pbr') {
            // 8 Sub-bloques explodiendo radialmente alrededor de un cristal central
            const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), M.brass);
            core.position.y = 0.24;
            const grp = new THREE.Group();
            grp.position.y = 0.24;
            const cubes = [];
            let idx = 0;
            for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
                const m = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), idx % 2 === 0 ? M.p1 : M.p2);
                grp.add(m); cubes.push({ mesh: m, sx, sy, sz, phase: idx * 0.45 }); idx++;
            }
            root.add(core, grp);
            registerUpdate((t) => {
                grp.rotation.y = t * 0.45 * vel;
                core.rotation.y = -t * 1.2;
                cubes.forEach((c) => {
                    const d = 0.18 + (0.5 + 0.5 * Math.sin(t * 1.5 + c.phase)) * 0.26;
                    c.mesh.position.set(c.sx * d, c.sy * d, c.sz * d);
                });
            });

        } else if (id === 'alcance_torre_pbr') {
            // Torre de 4 niveles de profundidad con elevador vertical
            const levels = [];
            for (let i = 0; i < 4; i++) {
                const lvl = new THREE.Mesh(new THREE.BoxGeometry(1.7 - i * 0.34, 0.18, 0.9 - i * 0.16), i % 2 === 0 ? M.p1 : M.p2);
                lvl.position.y = -0.34 + i * 0.28;
                root.add(lvl); levels.push(lvl);
            }
            const pointer = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 6), M.brass);
            pointer.rotation.z = -Math.PI / 2;
            pointer.position.set(-1.08, -0.34, 0.18);
            root.add(pointer);
            registerUpdate((t) => {
                pointer.position.y = 0.08 + Math.sin(t * 1.5 * vel) * 0.46;
                levels.forEach((l, i) => { l.rotation.y = Math.sin(t * 0.8 + i * 0.5) * 0.08; });
            });

        } else if (id === 'exploratorio_telescopio_pbr') {
            // Telescopio de latón sobre trípode barriendo nodos desconocidos
            const pivot = new THREE.Group();
            pivot.position.set(-0.34, 0.18, 0);
            const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.18, 24), M.brass);
            tube.rotation.z = -Math.PI / 2;
            tube.position.x = 0.24;
            const beam = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.92, 24, 1, true), M.glass);
            beam.rotation.z = Math.PI / 2;
            beam.position.x = 1.24;
            pivot.add(tube, beam);
            const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.86, 12), M.steel);
            leg1.position.set(-0.34, -0.22, 0);
            const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), M.p3);
            star.position.set(1.12, 0.32, 0.20);
            root.add(pivot, leg1, star);
            registerUpdate((t) => {
                pivot.rotation.y = Math.sin(t * 1.1 * vel) * 0.45;
                pivot.rotation.z = Math.cos(t * 0.9) * 0.16;
                star.rotation.y = t * 1.4;
                star.position.y = 0.32 + Math.sin(t * 2.1) * 0.10;
            });

        } else if (id === 'descriptivo_escaner_pbr') {
            // Escáner volumétrico de perfiles con marco deslizante y 4 barras de atributos
            const profile = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.12, 24), M.glass);
            profile.position.y = 0.04;
            const frame = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.035, 10, 4), M.brass);
            frame.rotation.x = Math.PI / 2;
            const attrs = [];
            [[-0.98, 0.32], [-0.98, -0.10], [0.98, 0.32], [0.98, -0.10]].forEach(([x, y], i) => {
                const a = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.14), i % 2 === 0 ? M.p1 : M.p2);
                a.position.set(x, y, 0);
                root.add(a); attrs.push({ mesh: a, phase: i * 0.8 });
            });
            root.add(profile, frame);
            registerUpdate((t) => {
                frame.position.y = 0.04 + Math.sin(t * 1.8 * vel) * 0.48;
                frame.rotation.z = t * 0.5;
                attrs.forEach((a) => { a.mesh.scale.x = 0.72 + (0.5 + 0.5 * Math.sin(t * 2.2 + a.phase)) * 0.48; });
            });

        } else if (id === 'explicativo_causa_efecto_pbr') {
            // Cadena mecánica Causa -> Rotor -> Efecto
            const cA = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), M.p1); cA.position.set(-1.12, 0.22, 0);
            const cB = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), M.p2); cB.position.set(-1.12, -0.26, 0);
            const rotor = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.82, 20), M.brass); rotor.position.set(0.0, 0.0, 0);
            const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.38, 6), M.p3); arrow.rotation.z = -Math.PI / 2; arrow.position.set(0.62, 0.0, 0);
            const effect = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), M.p3); effect.position.set(1.18, 0.06, 0);
            root.add(cA, cB, rotor, arrow, effect);
            registerUpdate((t) => {
                cA.position.x = -1.12 + Math.sin(t * 2.0) * 0.12;
                cB.position.x = -1.12 + Math.sin(t * 2.0 + 1.0) * 0.12;
                rotor.rotation.y = t * 1.4 * vel;
                arrow.position.x = 0.62 + Math.sin(t * 2.6) * 0.12;
                effect.rotation.y = -t * 1.2;
                effect.scale.setScalar(0.92 + Math.sin(t * 2.4) * 0.12);
            });

        } else {
            // explicativo_astrolabio_pbr (y cualquier diapositiva adicional): Astrolabio Causal de 3 Anillos y Faro Central
            const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.032, 14, 48), M.brass); r1.position.y = 0.24;
            const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.50, 0.026, 14, 42), M.p1); r2.position.y = 0.24;
            const r3 = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.022, 12, 36), M.p2); r3.position.y = 0.24;
            const gem = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), M.p3); gem.position.y = 0.24;
            root.add(r1, r2, r3, gem);
            registerUpdate((t) => {
                r1.rotation.x = t * 0.65 * vel; r1.rotation.y = t * 0.45;
                r2.rotation.y = -t * 0.85 * vel; r2.rotation.z = t * 0.55;
                r3.rotation.z = -t * 1.05 * vel; r3.rotation.x = t * 0.70;
                gem.rotation.y = t * 1.5;
            });
        }

        return root;
    }

    global.ModularUniqueScenes = { buildUniqueScene };
})(window);
