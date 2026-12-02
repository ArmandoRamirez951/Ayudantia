/**
 * catalog/materialCraft.js
 * ============================================================================
 * Biblioteca de Artesanía 3D PBR y Física de Animación para Three.js:
 * - Constructores de geometría de precisión (engranajes extruidos reales con
 *   bisel, placas redondeadas, páginas arqueadas con pivote en el lomo,
 *   gotas torneadas LatheGeometry, resortes helicoidales, libros en miniatura,
 *   sombra de contacto suave de estudio).
 * - Funciones matemáticas de interpolación y física (easeInOutCubic,
 *   easeOutBack, easeInQuad, dwellStep, smoothStep) para movimientos precisos
 *   sin robotismo lineal.
 * - Paleta PBR rica con clearcoat, bumpMap de madera y mármol Carrara.
 * ============================================================================
 */
(function (global) {
    'use strict';

    // --- Curvas de física y suavizado ---
    function clamp01(v) {
        return v < 0 ? 0 : (v > 1 ? 1 : v);
    }
    function easeInQuad(t) {
        const x = clamp01(t);
        return x * x;
    }
    function easeOutCubic(t) {
        const x = clamp01(t);
        return 1 - Math.pow(1 - x, 3);
    }
    function easeInOutCubic(t) {
        const x = clamp01(t);
        return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    }
    function easeOutBack(t) {
        const x = clamp01(t);
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    }
    /**
     * Movimiento por estaciones discretas con pausa suave en cada parada (ideal para elevadores, calibradores y etapas).
     */
    function dwellStep(phase01, stops) {
        const n = Math.max(2, stops || 4);
        const scaled = (phase01 % 1) * n;
        const idx = Math.floor(scaled);
        const frac = scaled - idx;
        // 55% de pausa en la estación + 45% de transición cúbica
        const move = frac < 0.55 ? 0 : easeInOutCubic((frac - 0.55) / 0.45);
        return (idx + move) % n;
    }

    // --- Paleta PBR de alta artesanía ---
    function createCraftMaterials(THREE, tex, palColors) {
        const c1 = new THREE.Color((palColors && palColors[0]) || '#38bdf8');
        const c2 = new THREE.Color((palColors && palColors[1]) || '#10b981');
        const c3 = new THREE.Color((palColors && palColors[2]) || '#f5b316');
        const woodBump = tex && tex.createWoodBumpTexture ? tex.createWoodBumpTexture() : null;

        return {
            c1, c2, c3,
            p1: new THREE.MeshPhysicalMaterial({ color: c1, emissive: c1, emissiveIntensity: 0.16, roughness: 0.24, metalness: 0.36, clearcoat: 0.45, clearcoatRoughness: 0.18 }),
            p2: new THREE.MeshPhysicalMaterial({ color: c2, emissive: c2, emissiveIntensity: 0.16, roughness: 0.26, metalness: 0.34, clearcoat: 0.42, clearcoatRoughness: 0.20 }),
            p3: new THREE.MeshPhysicalMaterial({ color: c3, emissive: c3, emissiveIntensity: 0.20, roughness: 0.22, metalness: 0.46, clearcoat: 0.52, clearcoatRoughness: 0.16 }),
            brass: new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#eab308'), color: 0xf7cb4d, roughness: 0.22, metalness: 0.78 }),
            copper: new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#d97745'), color: 0xe88952, roughness: 0.24, metalness: 0.74 }),
            steel: new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#cbd5e1'), color: 0xe6edf6, roughness: 0.20, metalness: 0.76 }),
            iron: new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#334155'), color: 0x334155, roughness: 0.42, metalness: 0.58 }),
            slate: new THREE.MeshStandardMaterial({ map: tex.createBrushedMetalTexture('#475569'), color: 0x475569, roughness: 0.36, metalness: 0.38 }),
            wood: new THREE.MeshStandardMaterial({ map: tex.createWoodTexture('#7c4c2a', '#492912'), bumpMap: woodBump, bumpScale: 0.015, roughness: 0.44, metalness: 0.06 }),
            woodLight: new THREE.MeshStandardMaterial({ map: tex.createWoodTexture('#a97449', '#6e4524'), bumpMap: woodBump, bumpScale: 0.012, roughness: 0.42, metalness: 0.05 }),
            marble: new THREE.MeshPhysicalMaterial({ map: tex.createMarbleTexture ? tex.createMarbleTexture() : null, color: 0xf8fafc, roughness: 0.24, metalness: 0.04, clearcoat: 0.35 }),
            ivory: new THREE.MeshStandardMaterial({ color: 0xfaf3e0, roughness: 0.28, metalness: 0.05 }),
            leatherRed: new THREE.MeshStandardMaterial({ map: tex.createLeatherTexture('#691e26', '#e0b85c'), roughness: 0.54, metalness: 0.10 }),
            leatherNavy: new THREE.MeshStandardMaterial({ map: tex.createLeatherTexture('#1a2c4e', '#d6b058'), roughness: 0.54, metalness: 0.10 }),
            leatherGreen: new THREE.MeshStandardMaterial({ map: tex.createLeatherTexture('#1c4632', '#d6b058'), roughness: 0.54, metalness: 0.10 }),
            paper: new THREE.MeshStandardMaterial({ map: tex.createParchmentTexture('script'), roughness: 0.82, side: THREE.DoubleSide }),
            diag: new THREE.MeshStandardMaterial({ map: tex.createParchmentTexture('diagram'), roughness: 0.78, side: THREE.DoubleSide }),
            flow: new THREE.MeshStandardMaterial({ map: tex.createParchmentTexture('flowchart'), roughness: 0.78, side: THREE.DoubleSide }),
            check: new THREE.MeshStandardMaterial({ map: tex.createParchmentTexture('checklist'), roughness: 0.78, side: THREE.DoubleSide }),
            blueprint: new THREE.MeshStandardMaterial({ map: tex.createBlueprintTexture ? tex.createBlueprintTexture('#38bdf8') : tex.createParchmentTexture('diagram'), roughness: 0.65, side: THREE.DoubleSide }),
            chartGrid: new THREE.MeshStandardMaterial({ map: tex.createChartGridTexture ? tex.createChartGridTexture('#38bdf8') : tex.createOscilloscopeTexture('#38bdf8'), roughness: 0.45, side: THREE.DoubleSide }),
            starChart: new THREE.MeshStandardMaterial({ map: tex.createStarChartTexture ? tex.createStarChartTexture() : tex.createCompassRoseTexture(), roughness: 0.42, side: THREE.DoubleSide }),
            protractor: new THREE.MeshStandardMaterial({ map: tex.createProtractorTexture ? tex.createProtractorTexture() : tex.createCompassRoseTexture(), roughness: 0.28, metalness: 0.52 }),
            ruler: new THREE.MeshStandardMaterial({ map: tex.createRulerTexture ? tex.createRulerTexture() : tex.createBrushedMetalTexture('#eab308'), roughness: 0.30, metalness: 0.48 }),
            glass: new THREE.MeshPhysicalMaterial({ color: 0xe6f9ff, transparent: true, opacity: 0.34, roughness: 0.05, metalness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.04 }),
            emerald: new THREE.MeshPhysicalMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.25, roughness: 0.18, metalness: 0.25, clearcoat: 0.7 }),
            crimson: new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.46, metalness: 0.12 }),
            darkInk: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.15 })
        };
    }

    /**
     * Engranaje real extruido con dientes biselados y barreno central (ExtrudeGeometry).
     */
    function createExtrudedGear(THREE, outerR, teeth, thickness, mat, holeR) {
        const shape = new THREE.Shape();
        const tCount = Math.max(6, teeth || 12);
        const innerR = outerR * 0.80;
        const step = (Math.PI * 2) / tCount;
        for (let i = 0; i < tCount; i++) {
            const a0 = i * step;
            const a1 = a0 + step * 0.22;
            const a2 = a0 + step * 0.32;
            const a3 = a0 + step * 0.62;
            const a4 = a0 + step * 0.72;
            if (i === 0) shape.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
            else shape.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
            shape.lineTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
            shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
            shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
            shape.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
        }
        shape.closePath();

        const rHole = typeof holeR === 'number' ? holeR : outerR * 0.24;
        if (rHole > 0.01) {
            const hole = new THREE.Path();
            hole.absarc(0, 0, rHole, 0, Math.PI * 2, true);
            shape.holes.push(hole);
        }

        const geom = new THREE.ExtrudeGeometry(shape, {
            depth: thickness || 0.08,
            bevelEnabled: true,
            bevelThickness: 0.012,
            bevelSize: 0.010,
            bevelSegments: 2
        });
        geom.center();
        return new THREE.Mesh(geom, mat);
    }

    /**
     * Placa / tablero rectangular con esquinas redondeadas y bisel suave.
     */
    function createBeveledPlaque(THREE, w, h, depth, radius, mat) {
        const s = new THREE.Shape();
        const hw = w / 2, hh = h / 2;
        const r = Math.min(radius || 0.04, hw * 0.45, hh * 0.45);
        s.moveTo(-hw + r, -hh);
        s.lineTo(hw - r, -hh);
        s.quadraticCurveTo(hw, -hh, hw, -hh + r);
        s.lineTo(hw, hh - r);
        s.quadraticCurveTo(hw, hh, hw - r, hh);
        s.lineTo(-hw + r, hh);
        s.quadraticCurveTo(-hw, hh, -hw, hh - r);
        s.lineTo(-hw, -hh + r);
        s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
        const geom = new THREE.ExtrudeGeometry(s, {
            depth: depth || 0.05,
            bevelEnabled: true,
            bevelThickness: 0.012,
            bevelSize: 0.010,
            bevelSegments: 2
        });
        geom.center();
        return new THREE.Mesh(geom, mat);
    }

    /**
     * Página curvada orgánicamente con pivote físico exacto en el lomo (x = 0).
     */
    function createCurvedPage(THREE, width, depth, mat) {
        const geom = new THREE.PlaneGeometry(width, depth, 14, 4);
        const pos = geom.attributes.position;
        for (let i = 0; i < pos.count; i++) {
            const x = pos.getX(i);
            const u = (x + width / 2) / width;
            pos.setZ(i, Math.sin(u * Math.PI) * 0.075);
        }
        geom.rotateX(-Math.PI / 2);
        geom.translate(width / 2, 0, 0);
        geom.computeVertexNormals();
        return new THREE.Mesh(geom, mat);
    }

    /**
     * Gota líquida estilizada torneada (LatheGeometry).
     */
    function createTeardrop(THREE, radius, height, mat) {
        const r = radius || 0.06;
        const h = height || 0.16;
        const pts = [
            new THREE.Vector2(0, 0),
            new THREE.Vector2(r * 0.72, h * 0.10),
            new THREE.Vector2(r, h * 0.34),
            new THREE.Vector2(r * 0.74, h * 0.62),
            new THREE.Vector2(r * 0.28, h * 0.85),
            new THREE.Vector2(0, h)
        ];
        return new THREE.Mesh(new THREE.LatheGeometry(pts, 18), mat);
    }

    /**
     * Resorte helicoidal real (TubeGeometry).
     */
    function createCoiledSpring(THREE, radius, height, turns, tubeR, mat) {
        const pts = [];
        const segs = Math.max(24, (turns || 4) * 14);
        for (let i = 0; i <= segs; i++) {
            const f = i / segs;
            const a = f * Math.PI * 2 * (turns || 4);
            pts.push(new THREE.Vector3(Math.cos(a) * radius, (f - 0.5) * height, Math.sin(a) * radius));
        }
        return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), segs, tubeR || 0.014, 8, false), mat);
    }

    /**
     * Libro en miniatura de tapa dura de cuero con lomo curvo, hojas crema y esquineras de latón.
     */
    function createMiniatureBook(THREE, w, h, d, coverMat, pageMat, brassMat) {
        const bg = new THREE.Group();
        const cover = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), coverMat);
        const pages = new THREE.Mesh(new THREE.BoxGeometry(w * 0.90, h * 0.78, d * 0.92), pageMat);
        pages.position.x = w * 0.04;
        const spine = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.52, h * 0.52, d, 12, 1, false, 0, Math.PI), coverMat);
        spine.rotation.x = Math.PI / 2;
        spine.rotation.z = Math.PI;
        spine.position.x = -w * 0.50;
        bg.add(cover, pages, spine);
        if (brassMat) {
            [[w * 0.46, d * 0.46], [w * 0.46, -d * 0.46]].forEach(([cx, cz]) => {
                const corner = new THREE.Mesh(new THREE.BoxGeometry(w * 0.14, h * 1.08, d * 0.14), brassMat);
                corner.position.set(cx, 0, cz);
                bg.add(corner);
            });
        }
        return bg;
    }

    /**
     * Sombra de contacto radial debajo del pedestal para aterrizar el diorama en el estudio / WebAR.
     */
    function createContactShadow(THREE, tex, rx, rz, yPos) {
        if (!tex || !tex.createContactShadowTexture) return null;
        const plane = new THREE.Mesh(
            new THREE.PlaneGeometry(rx * 2, rz * 2),
            new THREE.MeshBasicMaterial({
                map: tex.createContactShadowTexture(),
                transparent: true,
                opacity: 0.72,
                depthWrite: false
            })
        );
        plane.rotation.x = -Math.PI / 2;
        plane.position.y = typeof yPos === 'number' ? yPos : -0.69;
        return plane;
    }

    /**
     * Activa sombras proyectadas y recibidas en mallas sólidas del diorama.
     */
    function enableShadows(group) {
        if (!group || typeof group.traverse !== 'function') return;
        group.traverse((obj) => {
            if (obj && obj.isMesh && obj.material) {
                const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
                const isTransparent = !!(mat && mat.transparent);
                obj.castShadow = !isTransparent;
                obj.receiveShadow = true;
            }
        });
    }

    global.ModularMaterialCraft = {
        clamp01,
        easeInQuad,
        easeOutCubic,
        easeInOutCubic,
        easeOutBack,
        dwellStep,
        createCraftMaterials,
        createExtrudedGear,
        createBeveledPlaque,
        createCurvedPage,
        createTeardrop,
        createCoiledSpring,
        createMiniatureBook,
        createContactShadow,
        enableShadows
    };
})(window);
