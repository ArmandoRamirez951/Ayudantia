/**
 * catalog/uniqueBases.js
 * ============================================================================
 * 29 Bases / Pedestales Arquitectónicos 3D PBR de Calidad de Museo:
 * - Molduras escalonadas con zócalo de latón, patas torneadas, remaches de
 *   esquina, incrustaciones de mármol, planos técnicos, brújula grabada,
 *   cuadrículas estadísticas y sombra de contacto de estudio.
 * - Incluye las 19 bases actuales mejoradas + 10 bases nuevas diseñadas para
 *   diapositivas futuras sin repetir nunca la misma silueta.
 * ============================================================================
 */
(function (global) {
    'use strict';

    function addCornerBolts(THREE, g, hw, hz, y, mat) {
        [[-hw, -hz], [hw, -hz], [-hw, hz], [hw, hz]].forEach(([bx, bz]) => {
            const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.05, 8), mat);
            bolt.position.set(bx, y, bz);
            g.add(bolt);
        });
    }

    function addTurnedFeet(THREE, g, hw, hz, y, mat) {
        [[-hw, -hz], [hw, -hz], [-hw, hz], [hw, hz]].forEach(([fx, fz]) => {
            const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.045, 0.08, 12), mat);
            foot.position.set(fx, y, fz);
            g.add(foot);
        });
    }

    function buildUniqueBase(THREE, tex, baseTipo, palColors) {
        const g = new THREE.Group();
        const craft = global.ModularMaterialCraft;
        const c1 = new THREE.Color((palColors && palColors[0]) || '#38bdf8');
        const c2 = new THREE.Color((palColors && palColors[1]) || '#10b981');
        const c3 = new THREE.Color((palColors && palColors[2]) || '#f5b316');

        const woodBump = tex && tex.createWoodBumpTexture ? tex.createWoodBumpTexture() : null;
        const woodDark = new THREE.MeshStandardMaterial({ map: tex.createWoodTexture('#6b3f22', '#3d200e'), bumpMap: woodBump, bumpScale: 0.014, roughness: 0.44, metalness: 0.06 });
        const woodLight = new THREE.MeshStandardMaterial({ map: tex.createWoodTexture('#a67046', '#6e4524'), bumpMap: woodBump, bumpScale: 0.012, roughness: 0.42, metalness: 0.06 });
        const marble = new THREE.MeshPhysicalMaterial({ map: tex.createMarbleTexture ? tex.createMarbleTexture() : null, color: 0xf8fafc, roughness: 0.24, metalness: 0.05, clearcoat: 0.35 });
        const slate = new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#3b485c'), color: 0x3b485c, roughness: 0.38, metalness: 0.38 });
        const steel = new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#cbd5e1'), color: 0xe2e8f0, roughness: 0.26, metalness: 0.56 });
        const brass = new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#eab308'), color: 0xf5c84c, roughness: 0.24, metalness: 0.68 });
        const copper = new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#d97745'), color: 0xea8c55, roughness: 0.26, metalness: 0.62 });
        const accent = new THREE.MeshPhysicalMaterial({ color: c1, emissive: c1, emissiveIntensity: 0.22, roughness: 0.28, metalness: 0.32, clearcoat: 0.45 });
        const accent2 = new THREE.MeshPhysicalMaterial({ color: c2, emissive: c2, emissiveIntensity: 0.22, roughness: 0.28, metalness: 0.32, clearcoat: 0.45 });
        const accent3 = new THREE.MeshPhysicalMaterial({ color: c3, emissive: c3, emissiveIntensity: 0.22, roughness: 0.26, metalness: 0.40, clearcoat: 0.45 });
        const glass = new THREE.MeshPhysicalMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.42, roughness: 0.06, metalness: 0.08, clearcoat: 1.0 });
        const compassMat = new THREE.MeshStandardMaterial({ map: tex.createCompassRoseTexture ? tex.createCompassRoseTexture() : tex.createClockFaceTexture(), roughness: 0.36, metalness: 0.25 });
        const blueprintMat = new THREE.MeshStandardMaterial({ map: tex.createBlueprintTexture ? tex.createBlueprintTexture('#38bdf8') : tex.createParchmentTexture('diagram'), roughness: 0.55 });
        const starMat = new THREE.MeshStandardMaterial({ map: tex.createStarChartTexture ? tex.createStarChartTexture() : tex.createCompassRoseTexture(), roughness: 0.42 });

        // Sombra de contacto suave bajo todas las bases
        if (craft && craft.createContactShadow) {
            const shadow = craft.createContactShadow(THREE, tex, 2.05, 1.45, -0.71);
            if (shadow) g.add(shadow);
        }

        switch (baseTipo) {
            case 'base_brujula_octagonal': {
                const sub = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.84, 0.08, 8), woodDark); sub.position.y = -0.65;
                const b = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.68, 0.12, 8), slate); b.position.y = -0.56;
                const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.44, 1.48, 0.045, 8), brass); rim.position.y = -0.49;
                const inlay = new THREE.Mesh(new THREE.CircleGeometry(1.36, 32), compassMat); inlay.rotation.x = -Math.PI / 2; inlay.position.y = -0.464;
                g.add(sub, b, rim, inlay);
                for (let i = 0; i < 8; i++) {
                    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
                    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), brass);
                    stud.position.set(Math.cos(a) * 1.50, -0.48, Math.sin(a) * 1.50);
                    g.add(stud);
                }
                break;
            }
            case 'base_pedestal_escalonado_madera': {
                const s1 = new THREE.Mesh(new THREE.BoxGeometry(3.14, 0.09, 1.84), woodDark); s1.position.y = -0.66;
                const trim1 = new THREE.Mesh(new THREE.BoxGeometry(3.20, 0.03, 1.90), brass); trim1.position.y = -0.69;
                const s2 = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.09, 1.42), woodLight); s2.position.y = -0.57;
                const s3 = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.06, 1.06), marble); s3.position.y = -0.50;
                const trim3 = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.025, 1.12), brass); trim3.position.y = -0.525;
                g.add(s1, trim1, s2, s3, trim3);
                addCornerBolts(THREE, g, 1.42, 0.78, -0.61, brass);
                break;
            }
            case 'base_tornamesa_circular_cobre': {
                const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.82, 1.92, 0.09, 36), woodDark); plinth.position.y = -0.65;
                const b = new THREE.Mesh(new THREE.CylinderGeometry(1.66, 1.74, 0.12, 36), slate); b.position.y = -0.56;
                const ring = new THREE.Mesh(new THREE.TorusGeometry(1.58, 0.048, 14, 48), copper); ring.rotation.x = Math.PI / 2; ring.position.y = -0.50;
                const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.024, 10, 36), brass); innerRing.rotation.x = Math.PI / 2; innerRing.position.y = -0.495;
                g.add(plinth, b, ring, innerRing);
                for (let k = 0; k < 12; k++) {
                    const a = (k / 12) * Math.PI * 2;
                    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.03), brass);
                    tick.position.set(Math.cos(a) * 1.32, -0.49, Math.sin(a) * 1.32);
                    tick.rotation.y = -a;
                    g.add(tick);
                }
                break;
            }
            case 'base_mesa_lab_acero': {
                const top = new THREE.Mesh(new THREE.BoxGeometry(3.28, 0.10, 1.88), steel); top.position.y = -0.58;
                const lip = new THREE.Mesh(new THREE.BoxGeometry(3.34, 0.04, 1.94), slate); lip.position.y = -0.64;
                const trayL = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.045, 1.48), slate); trayL.position.set(-0.96, -0.51, 0);
                const trayR = trayL.clone(); trayR.position.x = 0.96;
                const centerGrid = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.46), blueprintMat);
                centerGrid.rotation.x = -Math.PI / 2; centerGrid.position.set(0, -0.525, 0);
                g.add(top, lip, trayL, trayR, centerGrid);
                addCornerBolts(THREE, g, 1.54, 0.84, -0.52, brass);
                addTurnedFeet(THREE, g, 1.46, 0.78, -0.68, steel);
                break;
            }
            case 'base_atril_inclinado_vidrio': {
                const baseWood = new THREE.Mesh(new THREE.BoxGeometry(3.08, 0.07, 1.78), woodDark); baseWood.position.y = -0.64;
                const frame = new THREE.Mesh(new THREE.BoxGeometry(2.98, 0.05, 1.70), brass); frame.position.y = -0.58;
                const glassTop = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.06, 1.58), glass); glassTop.position.y = -0.52;
                const underMap = new THREE.Mesh(new THREE.PlaneGeometry(2.68, 1.42), blueprintMat); underMap.rotation.x = -Math.PI / 2; underMap.position.y = -0.552;
                g.add(baseWood, frame, glassTop, underMap);
                addCornerBolts(THREE, g, 1.42, 0.78, -0.51, brass);
                addTurnedFeet(THREE, g, 1.38, 0.76, -0.69, brass);
                break;
            }
            case 'base_puente_industrial_rieles': {
                const deck = new THREE.Mesh(new THREE.BoxGeometry(3.16, 0.08, 1.48), steel); deck.position.y = -0.58;
                const subDeck = new THREE.Mesh(new THREE.BoxGeometry(3.30, 0.06, 1.62), slate); subDeck.position.y = -0.64;
                const r1 = new THREE.Mesh(new THREE.BoxGeometry(3.30, 0.11, 0.22), slate); r1.position.set(0, -0.54, -0.62);
                const r2 = r1.clone(); r2.position.z = 0.62;
                const cap1 = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.025, 0.14), copper); cap1.position.set(0, -0.48, -0.62);
                const cap2 = cap1.clone(); cap2.position.z = 0.62;
                g.add(deck, subDeck, r1, r2, cap1, cap2);
                for (let x = -1.35; x <= 1.36; x += 0.45) {
                    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 1.12), brass);
                    tie.position.set(x, -0.53, 0);
                    g.add(tie);
                }
                break;
            }
            case 'base_triangulo_equilatero': {
                const sub = new THREE.Mesh(new THREE.CylinderGeometry(2.02, 2.12, 0.08, 3), woodDark); sub.position.y = -0.65;
                const tri = new THREE.Mesh(new THREE.CylinderGeometry(1.86, 1.94, 0.12, 3), slate); tri.position.y = -0.56;
                const triRim = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.60, 0.045, 3), brass); triRim.position.y = -0.49;
                const centerMed = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.50, 0.055, 24), accent); centerMed.position.y = -0.48;
                g.add(sub, tri, triRim, centerMed);
                for (let k = 0; k < 3; k++) {
                    const a = (k / 3) * Math.PI * 2 + Math.PI / 6;
                    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.16, 16), brass);
                    pillar.position.set(Math.cos(a) * 1.52, -0.52, Math.sin(a) * 1.52);
                    g.add(pillar);
                }
                break;
            }
            case 'base_tarima_grafica_graduada': {
                const sub = new THREE.Mesh(new THREE.BoxGeometry(3.30, 0.07, 1.80), woodDark); sub.position.y = -0.66;
                const p = new THREE.Mesh(new THREE.BoxGeometry(3.18, 0.12, 1.68), slate); p.position.y = -0.57;
                const backWall = new THREE.Mesh(new THREE.BoxGeometry(3.18, 0.22, 0.08), brass); backWall.position.set(0, -0.44, -0.80);
                const frontRule = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.035, 0.14), new THREE.MeshStandardMaterial({ map: tex.createRulerTexture ? tex.createRulerTexture() : null, color: 0xeab308, roughness: 0.3, metalness: 0.5 }));
                frontRule.position.set(0, -0.50, 0.72);
                g.add(sub, p, backWall, frontRule);
                for (let i = -2; i <= 2; i++) {
                    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.018, 1.38), accent);
                    tick.position.set(i * 0.62, -0.505, -0.04);
                    g.add(tick);
                }
                break;
            }
            case 'base_mesa_redonda_nogal': {
                const top = new THREE.Mesh(new THREE.CylinderGeometry(1.64, 1.58, 0.11, 40), woodLight); top.position.y = -0.54;
                const brassRim = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.032, 12, 48), brass); brassRim.rotation.x = Math.PI / 2; brassRim.position.y = -0.52;
                const centerInlay = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.012, 36), woodDark); centerInlay.position.y = -0.482;
                const stemPts = [new THREE.Vector2(0, -0.92), new THREE.Vector2(0.84, -0.92), new THREE.Vector2(0.76, -0.85), new THREE.Vector2(0.32, -0.78), new THREE.Vector2(0.22, -0.60), new THREE.Vector2(0.36, -0.55)];
                const stem = new THREE.Mesh(new THREE.LatheGeometry(stemPts, 28), woodDark);
                const footRing = new THREE.Mesh(new THREE.TorusGeometry(0.80, 0.032, 10, 32), brass); footRing.rotation.x = Math.PI / 2; footRing.position.y = -0.89;
                g.add(top, brassRim, centerInlay, stem, footRing);
                break;
            }
            case 'base_plataforma_dual_dividida': {
                const leftIsland = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.14, 1.66), slate); leftIsland.position.set(-0.92, -0.57, 0);
                const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.035, 1.70), accent); leftTrim.position.set(-0.92, -0.64, 0);
                const rightIsland = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.14, 1.66), woodLight); rightIsland.position.set(0.92, -0.57, 0);
                const rightTrim = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.035, 1.70), brass); rightTrim.position.set(0.92, -0.64, 0);
                const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.07, 0.56), brass); bridge.position.set(0, -0.57, 0);
                const vsMedal = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.09, 24), copper); vsMedal.position.set(0, -0.54, 0);
                g.add(leftIsland, leftTrim, rightIsland, rightTrim, bridge, vsMedal);
                break;
            }
            case 'base_arco_equilibrio': {
                const footBar = new THREE.Mesh(new THREE.BoxGeometry(3.16, 0.07, 1.48), woodDark); footBar.position.y = -0.68;
                const pillarL = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.26, 0.22, 20), marble); pillarL.position.set(-1.18, -0.59, 0);
                const pillarR = pillarL.clone(); pillarR.position.x = 1.18;
                const arch = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.10, 1.32), woodLight); arch.position.y = -0.52;
                const brassEdge = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.04, 1.38), brass); brassEdge.position.y = -0.56;
                g.add(footBar, pillarL, pillarR, arch, brassEdge);
                addCornerBolts(THREE, g, 1.38, 0.58, -0.46, brass);
                break;
            }
            case 'base_cascada_3_niveles': {
                const baseSub = new THREE.Mesh(new THREE.BoxGeometry(3.34, 0.06, 1.62), slate); baseSub.position.y = -0.69;
                const t1 = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.14, 1.46), slate); t1.position.set(-1.12, -0.54, -0.08);
                const t2 = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.16, 1.54), woodLight); t2.position.set(0.0, -0.56, 0.0);
                const t3 = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.14, 1.46), slate); t3.position.set(1.12, -0.54, 0.08);
                const rL = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.03, 1.48), brass); rL.position.set(-1.12, -0.47, -0.08);
                const rC = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.03, 1.56), accent3); rC.position.set(0.0, -0.48, 0.0);
                const rR = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.03, 1.48), accent2); rR.position.set(1.12, -0.47, 0.08);
                g.add(baseSub, t1, t2, t3, rL, rC, rR);
                break;
            }
            case 'base_matriz_hexagonal_flotante': {
                const hexCoords = [[0, 0], [0.96, 0], [-0.96, 0], [0.48, 0.82], [-0.48, 0.82], [0.48, -0.82], [-0.48, -0.82]];
                hexCoords.forEach(([hx, hz], idx) => {
                    const hgt = 0.14 + (idx === 0 ? 0.04 : (idx % 2) * 0.02);
                    const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.49, hgt, 6), idx === 0 ? woodDark : (idx % 2 === 0 ? slate : steel));
                    hex.position.set(hx, -0.57 + (idx === 0 ? 0.02 : 0), hz * 0.74);
                    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.02, 6), idx === 0 ? brass : accent);
                    rim.position.set(hx, hex.position.y + hgt / 2 + 0.01, hz * 0.74);
                    g.add(hex, rim);
                });
                break;
            }
            case 'base_ziggurat_profundidad': {
                for (let k = 0; k < 4; k++) {
                    const r = 1.76 - k * 0.25;
                    const step = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.07, 0.075, 12), k % 2 === 0 ? slate : marble);
                    step.position.y = -0.68 + k * 0.065;
                    const trim = new THREE.Mesh(new THREE.TorusGeometry(r + 0.02, 0.016, 8, 24), brass);
                    trim.rotation.x = Math.PI / 2; trim.position.y = step.position.y + 0.036;
                    g.add(step, trim);
                }
                break;
            }
            case 'base_observatorio_domo': {
                const sub = new THREE.Mesh(new THREE.CylinderGeometry(1.66, 1.76, 0.08, 32), woodDark); sub.position.y = -0.65;
                const base = new THREE.Mesh(new THREE.CylinderGeometry(1.50, 1.60, 0.14, 32), slate); base.position.y = -0.56;
                const brassTrack = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.038, 12, 42), brass); brassTrack.rotation.x = Math.PI / 2; brassTrack.position.y = -0.485;
                const starDisk = new THREE.Mesh(new THREE.CircleGeometry(1.36, 36), starMat); starDisk.rotation.x = -Math.PI / 2; starDisk.position.y = -0.486;
                g.add(sub, base, brassTrack, starDisk);
                break;
            }
            case 'base_cruz_escaner': {
                const armX = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.12, 0.84), slate); armX.position.y = -0.58;
                const armZ = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.12, 2.12), slate); armZ.position.y = -0.58;
                const brassX = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.035, 0.88), brass); brassX.position.y = -0.64;
                const center = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.14, 32), marble); center.position.y = -0.55;
                const ring = new THREE.Mesh(new THREE.TorusGeometry(0.70, 0.026, 10, 32), brass); ring.rotation.x = Math.PI / 2; ring.position.y = -0.48;
                g.add(armX, armZ, brassX, center, ring);
                break;
            }
            case 'base_pista_causal_lineal': {
                const sub = new THREE.Mesh(new THREE.BoxGeometry(3.56, 0.07, 1.34), woodDark); sub.position.y = -0.65;
                const track = new THREE.Mesh(new THREE.BoxGeometry(3.46, 0.12, 1.22), slate); track.position.y = -0.56;
                const railTop = new THREE.Mesh(new THREE.BoxGeometry(3.34, 0.045, 0.09), copper); railTop.position.set(0, -0.49, -0.50);
                const railBot = railTop.clone(); railBot.position.z = 0.50;
                g.add(sub, track, railTop, railBot);
                addCornerBolts(THREE, g, 1.62, 0.52, -0.49, brass);
                break;
            }
            case 'base_estrella_sintesis': {
                const core = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.28, 0.14, 10), slate); core.position.y = -0.58;
                const topDisk = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.06, 0.04, 24), marble); topDisk.position.y = -0.49;
                for (let i = 0; i < 5; i++) {
                    const a = (i / 5) * Math.PI * 2;
                    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.82, 4), i % 2 === 0 ? brass : accent);
                    tip.rotation.z = -Math.PI / 2; tip.rotation.y = -a;
                    tip.position.set(Math.cos(a) * 1.32, -0.57, Math.sin(a) * 1.32);
                    g.add(tip);
                }
                g.add(core, topDisk);
                break;
            }
            // === 10 NUEVAS BASES DE MUSEO PARA FUTURAS DIAPOSITIVAS ===
            case 'base_correlacion_puente': {
                const pL = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.84, 0.14, 24), slate); pL.position.set(-0.96, -0.57, 0);
                const pR = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.84, 0.14, 24), slate); pR.position.set(0.96, -0.57, 0);
                const rL = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.028, 10, 28), accent); rL.rotation.x = Math.PI / 2; rL.position.set(-0.96, -0.50, 0);
                const rR = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.028, 10, 28), accent2); rR.rotation.x = Math.PI / 2; rR.position.set(0.96, -0.50, 0);
                const span = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.08, 0.44), brass); span.position.set(0, -0.57, 0);
                g.add(pL, pR, rL, rR, span);
                break;
            }
            case 'base_laboratorio_buretas': {
                const bench = new THREE.Mesh(new THREE.BoxGeometry(3.24, 0.12, 1.76), marble); bench.position.y = -0.57;
                const trim = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.05, 1.84), steel); trim.position.y = -0.64;
                const well = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.04, 28), accent); well.position.set(0, -0.50, 0);
                g.add(bench, trim, well);
                addCornerBolts(THREE, g, 1.50, 0.78, -0.50, brass);
                break;
            }
            case 'base_podio_muestreo': {
                const ringOuter = new THREE.Mesh(new THREE.CylinderGeometry(1.68, 1.78, 0.12, 36), woodDark); ringOuter.position.y = -0.59;
                const ringMid = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.46, 0.06, 36), slate); ringMid.position.y = -0.52;
                const brassRing = new THREE.Mesh(new THREE.TorusGeometry(1.44, 0.032, 10, 42), brass); brassRing.rotation.x = Math.PI / 2; brassRing.position.y = -0.49;
                const samplePad = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.56, 0.08, 24), brass); samplePad.position.set(0.86, -0.48, 0.24);
                g.add(ringOuter, ringMid, brassRing, samplePad);
                break;
            }
            case 'base_escritorio_encuesta': {
                const top = new THREE.Mesh(new THREE.BoxGeometry(3.22, 0.12, 1.84), woodLight); top.position.y = -0.57;
                const mat = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.03, 1.38), new THREE.MeshStandardMaterial({ color: 0x164e3f, roughness: 0.72 })); mat.position.y = -0.50;
                const trim = new THREE.Mesh(new THREE.BoxGeometry(3.30, 0.04, 1.92), brass); trim.position.y = -0.64;
                g.add(top, mat, trim);
                addCornerBolts(THREE, g, 1.50, 0.80, -0.50, brass);
                break;
            }
            case 'base_biblioteca_arco': {
                const sub = new THREE.Mesh(new THREE.CylinderGeometry(1.74, 1.86, 0.10, 28, 1, false, -Math.PI * 0.7, Math.PI * 1.4), woodDark); sub.position.y = -0.62;
                const floor = new THREE.Mesh(new THREE.CylinderGeometry(1.62, 1.68, 0.10, 32), woodLight); floor.position.y = -0.56;
                const inlay = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.035, 10, 36), brass); inlay.rotation.x = Math.PI / 2; inlay.position.y = -0.50;
                g.add(sub, floor, inlay);
                break;
            }
            case 'base_laberinto_problema': {
                const slab = new THREE.Mesh(new THREE.BoxGeometry(3.18, 0.12, 1.96), slate); slab.position.y = -0.57;
                const bp = new THREE.Mesh(new THREE.PlaneGeometry(2.96, 1.76), blueprintMat); bp.rotation.x = -Math.PI / 2; bp.position.y = -0.505;
                const frame = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.045, 2.04), brass); frame.position.y = -0.64;
                g.add(slab, bp, frame);
                break;
            }
            case 'base_banco_experimental': {
                const slab = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.12, 1.76), steel); slab.position.y = -0.57;
                const zoneA = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.04, 1.44), slate); zoneA.position.set(-0.84, -0.50, 0);
                const zoneB = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.04, 1.44), slate); zoneB.position.set(0.84, -0.50, 0);
                const div = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.56), copper); div.position.set(0, -0.49, 0);
                g.add(slab, zoneA, zoneB, div);
                addTurnedFeet(THREE, g, 1.52, 0.74, -0.66, steel);
                break;
            }
            case 'base_pedestal_marmol_etica': {
                const p1 = new THREE.Mesh(new THREE.CylinderGeometry(1.66, 1.78, 0.10, 24), marble); p1.position.y = -0.63;
                const p2 = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.52, 0.09, 24), marble); p2.position.y = -0.54;
                const goldTrim = new THREE.Mesh(new THREE.TorusGeometry(1.46, 0.032, 10, 36), brass); goldTrim.rotation.x = Math.PI / 2; goldTrim.position.y = -0.495;
                g.add(p1, p2, goldTrim);
                break;
            }
            case 'base_tarima_cronograma': {
                const rail = new THREE.Mesh(new THREE.BoxGeometry(3.46, 0.12, 1.48), woodDark); rail.position.y = -0.58;
                const track = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.04, 0.24), brass); track.position.set(0, -0.51, 0.42);
                const rim = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.04, 1.54), copper); rim.position.y = -0.65;
                g.add(rail, track, rim);
                for (let m = 0; m < 4; m++) {
                    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 16), m % 2 === 0 ? accent : accent2);
                    dot.position.set(-1.14 + m * 0.76, -0.49, 0.42);
                    g.add(dot);
                }
                break;
            }
            case 'base_podio_astrolabio_final': {
                const s1 = new THREE.Mesh(new THREE.CylinderGeometry(1.68, 1.82, 0.10, 32), slate); s1.position.y = -0.63;
                const s2 = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.48, 0.08, 32), woodDark); s2.position.y = -0.54;
                const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.034, 12, 42), brass); ring1.rotation.x = Math.PI / 2; ring1.position.y = -0.495;
                const dial = new THREE.Mesh(new THREE.CircleGeometry(1.32, 36), compassMat); dial.rotation.x = -Math.PI / 2; dial.position.y = -0.496;
                g.add(s1, s2, ring1, dial);
                break;
            }
            default: {
                const desk = new THREE.Mesh(new THREE.BoxGeometry(3.28, 0.12, 1.88), woodDark); desk.position.y = -0.58;
                const trim = new THREE.Mesh(new THREE.BoxGeometry(3.36, 0.045, 1.96), brass); trim.position.y = -0.64;
                g.add(desk, trim);
                addCornerBolts(THREE, g, 1.54, 0.84, -0.51, brass);
                break;
            }
        }
        return g;
    }

    global.ModularUniqueBases = { buildUniqueBase };
})(window);
