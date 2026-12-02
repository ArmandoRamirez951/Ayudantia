/**
 * catalog/generico.js
 * ============================================================================
 * Escena PBR procedural de respaldo (Fallback) garantizada: si el JSON recibe
 * un tema_catalogo no registrado, construye una escultura arquitectónica limpia
 * con prisma central, anillos de astrolabio de latón, columnas escalonadas y
 * paleta adaptada dinámicamente al JSON visual.
 * ============================================================================
 */
(function (global) {
    'use strict';

    function buildGenerico(THREE, tex, config, registerUpdate) {
        const root = new THREE.Group();
        const palHex = (Array.isArray(config.paleta_visual) && config.paleta_visual.length >= 2)
            ? config.paleta_visual
            : ['#38bdf8', '#10b981', '#f5b316'];

        const c1 = new THREE.Color(palHex[0] || '#38bdf8');
        const c2 = new THREE.Color(palHex[1] || '#10b981');
        const c3 = new THREE.Color(palHex[2] || '#f5b316');

        const baseMat = new THREE.MeshStandardMaterial({
            map: tex.createBrushedMetalTexture('#1f2c40'),
            color: 0x1e293b,
            roughness: 0.34,
            metalness: 0.72
        });
        const brassMat = new THREE.MeshStandardMaterial({
            map: tex.createBrushedMetalTexture('#dfb659'),
            color: c3,
            roughness: 0.24,
            metalness: 0.88
        });

        // Pedestal escalonado
        const p1 = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.54, 0.12, 32), baseMat);
        p1.position.y = -0.58;
        const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.02, 0.10, 32), brassMat);
        p2.position.y = -0.47;
        root.add(p1, p2);

        // Prisma central + astrolabio rotatorio
        const core = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.36, 0),
            new THREE.MeshStandardMaterial({ color: c1, emissive: c1, emissiveIntensity: 0.35, roughness: 0.18, metalness: 0.75 })
        );
        core.position.y = 0.22;
        root.add(core);

        const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.025, 14, 48), brassMat);
        ring1.position.y = 0.22;
        const ring2 = new THREE.Mesh(
            new THREE.TorusGeometry(0.48, 0.02, 14, 42),
            new THREE.MeshStandardMaterial({ color: c2, roughness: 0.22, metalness: 0.85 })
        );
        ring2.position.y = 0.22;
        root.add(ring1, ring2);

        // 4 Columnas periféricas con micro-respiración
        const cols = [];
        for (let i = 0; i < 4; i++) {
            const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
            const col = new THREE.Mesh(
                new THREE.CylinderGeometry(0.08, 0.10, 0.56, 18),
                i % 2 === 0 ? brassMat : baseMat
            );
            col.position.set(Math.cos(a) * 1.12, -0.22, Math.sin(a) * 1.12);
            root.add(col);
            cols.push({ mesh: col, phase: i * 1.1 });
        }

        registerUpdate((t) => {
            core.rotation.y = t * 0.9;
            core.position.y = 0.22 + Math.sin(t * 1.6) * 0.06;
            ring1.rotation.x = t * 0.65;
            ring1.rotation.y = t * 0.45;
            ring2.rotation.y = -t * 0.8;
            ring2.rotation.z = t * 0.5;
            cols.forEach((c) => {
                c.mesh.scale.y = 0.92 + Math.sin(t * 1.9 + c.phase) * 0.10;
            });
        });

        return root;
    }

    global.ModularCatalog = global.ModularCatalog || {};
    global.ModularCatalog.generico = buildGenerico;
})(window);
