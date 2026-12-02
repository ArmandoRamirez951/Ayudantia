/**
 * catalog/uniqueBases.js
 * ============================================================================
 * 19 Bases / Plataformas Arquitectónicas 3D PBR COMPLETAMENTE DISTINTAS para
 * que ninguna diapositiva repita la misma base ni silueta inferior.
 * ============================================================================
 */
(function (global) {
    'use strict';

    function buildUniqueBase(THREE, tex, baseTipo, palColors) {
        const g = new THREE.Group();
        const c1 = new THREE.Color((palColors && palColors[0]) || '#38bdf8');
        const c2 = new THREE.Color((palColors && palColors[1]) || '#10b981');
        const c3 = new THREE.Color((palColors && palColors[2]) || '#f5b316');

        const woodDark = new THREE.MeshStandardMaterial({ map: tex.createWoodTexture('#7a4b2c', '#4d2b16'), roughness: 0.48, metalness: 0.08 });
        const woodLight = new THREE.MeshStandardMaterial({ map: tex.createWoodTexture('#a67046', '#6e4524'), roughness: 0.46, metalness: 0.06 });
        const slate = new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#475569'), color: 0x475569, roughness: 0.44, metalness: 0.28 });
        const steel = new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#cbd5e1'), color: 0xe2e8f0, roughness: 0.34, metalness: 0.42 });
        const brass = new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#eab308'), color: 0xfacc15, roughness: 0.32, metalness: 0.45 });
        const copper = new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#d97745'), color: 0xea8c55, roughness: 0.34, metalness: 0.42 });
        const accent = new THREE.MeshStandardMaterial({ color: c1, emissive: c1, emissiveIntensity: 0.25, roughness: 0.35, metalness: 0.28 });
        const accent2 = new THREE.MeshStandardMaterial({ color: c2, emissive: c2, emissiveIntensity: 0.25, roughness: 0.35, metalness: 0.28 });
        const glass = new THREE.MeshPhysicalMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.44, roughness: 0.08, metalness: 0.08 });

        switch (baseTipo) {
            case 'base_brujula_octagonal': {
                const b = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.68, 0.14, 8), slate);
                b.position.y = -0.58;
                const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.46, 0.05, 8), brass);
                rim.position.y = -0.50;
                g.add(b, rim);
                for (let i = 0; i < 4; i++) {
                    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.025, 0.06), brass);
                    bar.position.y = -0.47;
                    bar.rotation.y = (i * Math.PI) / 4;
                    g.add(bar);
                }
                break;
            }
            case 'base_pedestal_escalonado_madera': {
                const s1 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.10, 1.7), woodDark);
                s1.position.y = -0.66;
                const s2 = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.10, 1.3), woodLight);
                s2.position.y = -0.56;
                const s3 = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.06, 0.96), brass);
                s3.position.y = -0.49;
                g.add(s1, s2, s3);
                break;
            }
            case 'base_tornamesa_circular_cobre': {
                const b = new THREE.Mesh(new THREE.CylinderGeometry(1.66, 1.76, 0.14, 36), slate);
                b.position.y = -0.60;
                const ring = new THREE.Mesh(new THREE.TorusGeometry(1.56, 0.045, 12, 42), copper);
                ring.rotation.x = Math.PI / 2;
                ring.position.y = -0.52;
                g.add(b, ring);
                break;
            }
            case 'base_mesa_lab_acero': {
                const top = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.10, 1.8), steel);
                top.position.y = -0.58;
                const trayL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 1.4), slate);
                trayL.position.set(-1.05, -0.51, 0);
                const trayR = trayL.clone();
                trayR.position.x = 1.05;
                g.add(top, trayL, trayR);
                break;
            }
            case 'base_atril_inclinado_vidrio': {
                const glassTop = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.08, 1.65), glass);
                glassTop.position.y = -0.56;
                const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.45, 12), brass);
                legL.position.set(-1.1, -0.74, 0);
                legL.rotation.z = 0.25;
                const legR = legL.clone();
                legR.position.x = 1.1;
                legR.rotation.z = -0.25;
                const frame = new THREE.Mesh(new THREE.BoxGeometry(2.98, 0.04, 1.72), slate);
                frame.position.y = -0.61;
                g.add(glassTop, legL, legR, frame);
                break;
            }
            case 'base_puente_industrial_rieles': {
                const r1 = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.12, 0.34), slate);
                r1.position.set(0, -0.58, -0.48);
                const r2 = r1.clone();
                r2.position.z = 0.48;
                const deck = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.07, 1.1), steel);
                deck.position.y = -0.58;
                g.add(r1, r2, deck);
                for (let x = -1.2; x <= 1.2; x += 0.6) {
                    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.05, 1.38), brass);
                    tie.position.set(x, -0.53, 0);
                    g.add(tie);
                }
                break;
            }
            case 'base_triangulo_equilatero': {
                const tri = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.95, 0.14, 3), slate);
                tri.position.y = -0.58;
                const triRim = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.56, 0.06, 3), accent);
                triRim.position.y = -0.49;
                g.add(tri, triRim);
                break;
            }
            case 'base_tarima_grafica_graduada': {
                const p = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.14, 1.65), slate);
                p.position.y = -0.60;
                const backWall = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.24, 0.08), brass);
                backWall.position.set(0, -0.46, -0.78);
                g.add(p, backWall);
                for (let i = -2; i <= 2; i++) {
                    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 1.55), accent);
                    tick.position.set(i * 0.62, -0.52, 0);
                    g.add(tick);
                }
                break;
            }
            case 'base_mesa_redonda_nogal': {
                const top = new THREE.Mesh(new THREE.CylinderGeometry(1.56, 1.50, 0.10, 32), woodLight);
                top.position.y = -0.54;
                const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.34, 24), woodDark);
                stem.position.y = -0.74;
                const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.84, 0.08, 28), brass);
                foot.position.y = -0.90;
                g.add(top, stem, foot);
                break;
            }
            case 'base_plataforma_dual_dividida': {
                const leftIsland = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.14, 1.55), slate);
                leftIsland.position.set(-0.92, -0.58, 0);
                const rightIsland = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.14, 1.55), woodDark);
                rightIsland.position.set(0.92, -0.58, 0);
                const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.38), brass);
                bridge.position.set(0, -0.58, 0);
                g.add(leftIsland, rightIsland, bridge);
                break;
            }
            case 'base_arco_equilibrio': {
                const pillarL = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 0.32, 16), slate);
                pillarL.position.set(-1.18, -0.68, 0);
                const pillarR = pillarL.clone();
                pillarR.position.x = 1.18;
                const arch = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.10, 1.25), brass);
                arch.position.y = -0.52;
                g.add(pillarL, pillarR, arch);
                break;
            }
            case 'base_cascada_3_niveles': {
                const t1 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 1.45), accent);
                t1.position.set(-1.10, -0.44, -0.10);
                const t2 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 1.45), slate);
                t2.position.set(0.0, -0.58, 0.0);
                const t3 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 1.45), accent2);
                t3.position.set(1.10, -0.72, 0.10);
                g.add(t1, t2, t3);
                break;
            }
            case 'base_matriz_hexagonal_flotante': {
                const hexCoords = [[0, 0], [0.96, 0], [-0.96, 0], [0.48, 0.82], [-0.48, 0.82], [0.48, -0.82], [-0.48, -0.82]];
                hexCoords.forEach(([hx, hz], idx) => {
                    const hex = new THREE.Mesh(
                        new THREE.CylinderGeometry(0.48, 0.50, 0.12 + (idx % 3) * 0.04, 6),
                        idx === 0 ? accent : (idx % 2 === 0 ? slate : steel)
                    );
                    hex.position.set(hx, -0.58 + (idx === 0 ? 0.04 : 0), hz * 0.72);
                    g.add(hex);
                });
                break;
            }
            case 'base_ziggurat_profundidad': {
                for (let k = 0; k < 4; k++) {
                    const r = 1.72 - k * 0.28;
                    const step = new THREE.Mesh(
                        new THREE.CylinderGeometry(r, r + 0.06, 0.08, 12),
                        k % 2 === 0 ? slate : brass
                    );
                    step.position.y = -0.68 + k * 0.07;
                    g.add(step);
                }
                break;
            }
            case 'base_observatorio_domo': {
                const base = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.65, 0.18, 28), slate);
                base.position.y = -0.60;
                const brassTrack = new THREE.Mesh(new THREE.TorusGeometry(1.30, 0.035, 10, 36), brass);
                brassTrack.rotation.x = Math.PI / 2;
                brassTrack.position.y = -0.50;
                g.add(base, brassTrack);
                break;
            }
            case 'base_cruz_escaner': {
                const armX = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 0.74), slate);
                armX.position.y = -0.58;
                const armZ = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.12, 2.1), slate);
                armZ.position.y = -0.58;
                const center = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.16, 24), accent);
                center.position.y = -0.55;
                g.add(armX, armZ, center);
                break;
            }
            case 'base_pista_causal_lineal': {
                const track = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.12, 1.15), slate);
                track.position.y = -0.58;
                const railTop = new THREE.Mesh(new THREE.BoxGeometry(3.30, 0.04, 0.10), copper);
                railTop.position.set(0, -0.50, -0.44);
                const railBot = railTop.clone();
                railBot.position.z = 0.44;
                g.add(track, railTop, railBot);
                break;
            }
            case 'base_estrella_sintesis': {
                const core = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.24, 0.14, 5), slate);
                core.position.y = -0.58;
                for (let i = 0; i < 5; i++) {
                    const a = (i / 5) * Math.PI * 2;
                    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.85, 4), i % 2 === 0 ? brass : accent);
                    tip.rotation.z = -Math.PI / 2;
                    tip.rotation.y = -a;
                    tip.position.set(Math.cos(a) * 1.32, -0.58, Math.sin(a) * 1.32);
                    g.add(tip);
                }
                g.add(core);
                break;
            }
            default: {
                const desk = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.12, 1.85), woodDark);
                desk.position.y = -0.58;
                const trim = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.045, 1.92), brass);
                trim.position.y = -0.64;
                g.add(desk, trim);
                break;
            }
        }
        return g;
    }

    global.ModularUniqueBases = { buildUniqueBase };
})(window);
