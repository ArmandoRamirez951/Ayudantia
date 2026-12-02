/**
 * catalog/proceduralTextures.js
 * ============================================================================
 * Generador HD (512x512) de texturas PBR procedurales y mapas de relieve
 * (bumpMap) sobre HTML5 Canvas para Three.js:
 * - Madera vetada + mapa de relieve (bump)
 * - Mármol Carrara con vetas minerales
 * - Metal / latón cepillado radial y lineal
 * - Pergamino manuscrito, diagrama técnico, plano azul (blueprint),
 *   cuadrícula estadística con ejes, rosa de los vientos, transportador 360°,
 *   carta estelar, lista de verificación (encuesta), regla graduada,
 *   cuero repujado con nervios dorados, carátula de reloj, osciloscopio,
 *   sombra de contacto suave y sprites de brillo/vapor.
 * ============================================================================
 */
(function (global) {
    'use strict';

    const cache = {};

    function getTHREE() {
        return global.THREE || (global.AFRAME && global.AFRAME.THREE) || null;
    }

    function makeCanvas(w, h) {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        return c;
    }

    function wrapTexture(canvas, repeatX = 1, repeatY = 1, isDataMap = false) {
        const THREE = getTHREE();
        if (!THREE) return null;
        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
        tex.anisotropy = 4;
        if (!isDataMap && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        return tex;
    }

    function createWoodTexture(baseHex = '#5a3822', grainHex = '#3a2112') {
        const key = `wood_hd_${baseHex}_${grainHex}`;
        if (cache[key]) return cache[key];
        const c = makeCanvas(512, 512);
        const ctx = c.getContext('2d');
        const bg = ctx.createLinearGradient(0, 0, 512, 512);
        bg.addColorStop(0, baseHex);
        bg.addColorStop(0.5, baseHex);
        bg.addColorStop(1, grainHex);
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, 512, 512);

        for (let y = 0; y < 512; y += 2) {
            const wave = Math.sin(y * 0.045) * 18 + Math.cos(y * 0.017) * 12;
            ctx.strokeStyle = y % 8 === 0 ? grainHex : (y % 4 === 0 ? 'rgba(255,224,185,0.09)' : 'rgba(25,12,4,0.12)');
            ctx.lineWidth = y % 12 === 0 ? 2.8 : 1.2;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.bezierCurveTo(170, y + wave * 0.55, 340, y - wave * 0.55, 512, y);
            ctx.stroke();
        }
        // Nudos orgánicos de veta
        [[155, 190, 56], [378, 340, 44]].forEach(([kx, ky, kr]) => {
            const grad = ctx.createRadialGradient(kx, ky, 4, kx, ky, kr);
            grad.addColorStop(0, 'rgba(26,12,5,0.42)');
            grad.addColorStop(0.55, 'rgba(42,20,8,0.18)');
            grad.addColorStop(1, 'rgba(30,15,6,0)');
            ctx.fillStyle = grad;
            ctx.fillRect(kx - kr, ky - kr, kr * 2, kr * 2);
        });
        cache[key] = wrapTexture(c, 2, 2);
        return cache[key];
    }

    function createWoodBumpTexture() {
        const key = 'wood_bump_hd';
        if (cache[key]) return cache[key];
        const c = makeCanvas(256, 256);
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#808080';
        ctx.fillRect(0, 0, 256, 256);
        for (let y = 0; y < 256; y += 2) {
            const wave = Math.sin(y * 0.08) * 10;
            ctx.strokeStyle = y % 6 === 0 ? '#4a4a4a' : '#a8a8a8';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.bezierCurveTo(85, y + wave, 170, y - wave, 256, y);
            ctx.stroke();
        }
        cache[key] = wrapTexture(c, 2, 2, true);
        return cache[key];
    }

    function createMarbleTexture(baseHex = '#f1f5f9', veinHex = '#94a3b8') {
        const key = `marble_${baseHex}_${veinHex}`;
        if (cache[key]) return cache[key];
        const c = makeCanvas(512, 512);
        const ctx = c.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 512, 512);
        g.addColorStop(0, baseHex);
        g.addColorStop(0.5, '#ffffff');
        g.addColorStop(1, baseHex);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 512, 512);

        // Nubes suaves minerales
        for (let i = 0; i < 18; i++) {
            const rx = (i * 97) % 512;
            const ry = (i * 151) % 512;
            const gr = ctx.createRadialGradient(rx, ry, 8, rx, ry, 110);
            gr.addColorStop(0, 'rgba(148,163,184,0.12)');
            gr.addColorStop(1, 'rgba(148,163,184,0)');
            ctx.fillStyle = gr;
            ctx.fillRect(0, 0, 512, 512);
        }
        // Vetas orgánicas
        ctx.strokeStyle = veinHex;
        for (let v = 0; v < 9; v++) {
            ctx.globalAlpha = 0.14 + (v % 3) * 0.08;
            ctx.lineWidth = 1.0 + (v % 3) * 1.1;
            ctx.beginPath();
            let x = (v * 68) % 512;
            let y = 0;
            ctx.moveTo(x, y);
            for (let step = 0; step < 26; step++) {
                y += 22;
                x += Math.sin(step * 0.55 + v * 1.4) * 24 + 7;
                ctx.lineTo(x % 512, y);
            }
            ctx.stroke();
        }
        ctx.globalAlpha = 1.0;
        cache[key] = wrapTexture(c, 1, 1);
        return cache[key];
    }

    function createParchmentTexture(variant = 'script') {
        const key = `parchment_hd_${variant}`;
        if (cache[key]) return cache[key];
        const c = makeCanvas(512, 512);
        const ctx = c.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 512, 512);
        g.addColorStop(0, '#faf3e0');
        g.addColorStop(0.5, '#f4e6c7');
        g.addColorStop(1, '#e6d2a8');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 512, 512);

        // Marco editorial doble con esquinas ornamentales
        ctx.strokeStyle = 'rgba(138, 102, 58, 0.42)';
        ctx.lineWidth = 3;
        ctx.strokeRect(22, 22, 468, 468);
        ctx.lineWidth = 1.4;
        ctx.strokeRect(32, 32, 448, 448);

        if (variant === 'diagram') {
            ctx.strokeStyle = 'rgba(55, 42, 30, 0.72)';
            ctx.lineWidth = 2.6;
            // Esquema geométrico + círculos concéntricos + cotas
            ctx.beginPath(); ctx.arc(256, 178, 86, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(256, 178, 54, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(148, 178); ctx.lineTo(364, 178);
            ctx.moveTo(256, 70); ctx.lineTo(256, 286);
            ctx.stroke();
            // Puntos de control dorados
            ctx.fillStyle = '#b45309';
            [[170, 178], [342, 178], [256, 92], [256, 264]].forEach(([px, py]) => {
                ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
            });
            // Gráfico de barras editorial en la mitad inferior
            const cols = [62, 94, 118, 146, 128];
            cols.forEach((h, i) => {
                ctx.fillStyle = i % 2 === 0 ? 'rgba(30, 64, 175, 0.55)' : 'rgba(180, 115, 36, 0.58)';
                ctx.fillRect(72 + i * 76, 448 - h, 48, h);
                ctx.strokeStyle = 'rgba(45, 32, 20, 0.6)';
                ctx.strokeRect(72 + i * 76, 448 - h, 48, h);
            });
        } else if (variant === 'flowchart') {
            // Diagrama de flujo metodológico (nodos conectados sin texto)
            ctx.strokeStyle = 'rgba(45, 65, 95, 0.72)';
            ctx.lineWidth = 3.2;
            const boxes = [[196, 62, 120, 56], [76, 198, 130, 58], [306, 198, 130, 58], [186, 356, 140, 62]];
            ctx.beginPath();
            ctx.moveTo(256, 118); ctx.lineTo(141, 198);
            ctx.moveTo(256, 118); ctx.lineTo(371, 198);
            ctx.moveTo(141, 256); ctx.lineTo(256, 356);
            ctx.moveTo(371, 256); ctx.lineTo(256, 356);
            ctx.stroke();
            boxes.forEach(([x, y, w, h], i) => {
                ctx.fillStyle = i === 0 ? 'rgba(180,83,9,0.28)' : (i === 3 ? 'rgba(16,120,85,0.28)' : 'rgba(30,64,175,0.22)');
                ctx.fillRect(x, y, w, h);
                ctx.strokeRect(x, y, w, h);
                ctx.fillStyle = 'rgba(40,32,24,0.55)';
                ctx.fillRect(x + 16, y + 20, w - 32, 6);
                ctx.fillRect(x + 24, y + 34, w - 48, 5);
            });
        } else if (variant === 'checklist') {
            // Lista de verificación / instrumento de encuesta con casillas y palomitas
            for (let row = 0; row < 6; row++) {
                const y = 78 + row * 64;
                ctx.strokeStyle = '#334155';
                ctx.lineWidth = 3;
                ctx.strokeRect(66, y, 36, 36);
                if (row < 4) {
                    ctx.strokeStyle = '#059669';
                    ctx.lineWidth = 5;
                    ctx.beginPath();
                    ctx.moveTo(73, y + 18);
                    ctx.lineTo(82, y + 28);
                    ctx.lineTo(98, y + 8);
                    ctx.stroke();
                }
                ctx.fillStyle = 'rgba(51,65,85,0.65)';
                ctx.fillRect(124, y + 8, 280 - (row % 3) * 40, 8);
                ctx.fillStyle = 'rgba(100,116,139,0.45)';
                ctx.fillRect(124, y + 23, 210 + (row % 2) * 35, 6);
            }
        } else {
            // Manuscrito clásico con letra capitular ornamentada y trazos orgánicos
            ctx.fillStyle = 'rgba(153, 45, 36, 0.80)';
            ctx.fillRect(54, 58, 58, 58);
            ctx.strokeStyle = '#d9a441';
            ctx.lineWidth = 3;
            ctx.strokeRect(58, 62, 50, 50);
            ctx.strokeStyle = 'rgba(58, 42, 28, 0.58)';
            ctx.lineWidth = 3.2;
            for (let y = 72; y < 448; y += 24) {
                const startX = y < 126 ? 128 : 54;
                const endX = 446 - ((y * 23) % 68);
                ctx.beginPath();
                ctx.moveTo(startX, y);
                for (let x = startX; x < endX; x += 18) {
                    ctx.lineTo(x + 9, y + Math.sin(x * 0.25 + y) * 2.8);
                }
                ctx.stroke();
            }
        }
        cache[key] = wrapTexture(c, 1, 1);
        return cache[key];
    }

    function createBlueprintTexture(accentHex = '#38bdf8') {
        const key = `blueprint_${accentHex}`;
        if (cache[key]) return cache[key];
        const c = makeCanvas(512, 512);
        const ctx = c.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 512, 512);
        g.addColorStop(0, '#0c2342');
        g.addColorStop(1, '#102f59');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 512, 512);

        // Cuadrícula fina y mayor
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.14)';
        ctx.lineWidth = 1;
        for (let p = 0; p <= 512; p += 16) {
            ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 512); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(512, p); ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.30)';
        ctx.lineWidth = 1.6;
        for (let p = 0; p <= 512; p += 64) {
            ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 512); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(512, p); ctx.stroke();
        }
        // Silueta de cotas técnicas y perfil anatómico/arquitectónico
        ctx.strokeStyle = accentHex;
        ctx.lineWidth = 2.8;
        ctx.strokeRect(24, 24, 464, 464);
        ctx.beginPath();
        ctx.arc(256, 224, 118, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.moveTo(64, 224); ctx.lineTo(448, 224);
        ctx.moveTo(256, 64); ctx.lineTo(256, 448);
        ctx.stroke();
        ctx.setLineDash([]);
        // Marcas de cota
        ctx.fillStyle = '#e0f2fe';
        for (let i = 0; i < 6; i++) {
            ctx.fillRect(62 + i * 68, 412, 42, 6);
        }
        cache[key] = wrapTexture(c, 1, 1);
        return cache[key];
    }

    function createChartGridTexture(accentHex = '#38bdf8') {
        const key = `chart_grid_${accentHex}`;
        if (cache[key]) return cache[key];
        const c = makeCanvas(512, 320);
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#0f1b33';
        ctx.fillRect(0, 0, 512, 320);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.lineWidth = 1.2;
        for (let x = 40; x < 490; x += 44) {
            ctx.beginPath(); ctx.moveTo(x, 22); ctx.lineTo(x, 286); ctx.stroke();
        }
        for (let y = 32; y <= 286; y += 42) {
            ctx.beginPath(); ctx.moveTo(36, y); ctx.lineTo(492, y); ctx.stroke();
        }
        // Ejes dorados graduados
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(40, 22); ctx.lineTo(40, 286); ctx.lineTo(490, 286);
        ctx.stroke();
        // Curva normal gaussiana de referencia
        ctx.strokeStyle = accentHex;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        for (let x = 52; x <= 478; x += 6) {
            const u = (x - 265) / 96;
            const y = 278 - Math.exp(-0.5 * u * u) * 215;
            if (x === 52) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        cache[key] = wrapTexture(c, 1, 1);
        return cache[key];
    }

    function createStarChartTexture() {
        const key = 'star_chart_hd';
        if (cache[key]) return cache[key];
        const c = makeCanvas(512, 512);
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(256, 256, 20, 256, 256, 250);
        g.addColorStop(0, '#132a52');
        g.addColorStop(1, '#081326');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 512, 512);
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
        ctx.lineWidth = 2;
        [75, 145, 215].forEach((r) => {
            ctx.beginPath(); ctx.arc(256, 256, r, 0, Math.PI * 2); ctx.stroke();
        });
        for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            ctx.beginPath(); ctx.moveTo(256, 256); ctx.lineTo(256 + Math.cos(a) * 224, 256 + Math.sin(a) * 224); ctx.stroke();
        }
        // Constelación trazada
        const stars = [[130, 165], [198, 128], [268, 186], [352, 146], [386, 258], [295, 326], [190, 345]];
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        stars.forEach(([sx, sy], i) => { if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy); });
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        stars.forEach(([sx, sy]) => {
            ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.fill();
        });
        cache[key] = wrapTexture(c, 1, 1);
        return cache[key];
    }

    function createProtractorTexture() {
        const key = 'protractor_360_hd';
        if (cache[key]) return cache[key];
        const c = makeCanvas(512, 512);
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(256, 256, 16, 256, 256, 248);
        g.addColorStop(0, '#f5d787');
        g.addColorStop(0.75, '#d4a644');
        g.addColorStop(1, '#9c7221');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(256, 256, 248, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#291c08';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(256, 256, 232, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(256, 256, 188, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 72; i++) {
            const a = (i / 72) * Math.PI * 2;
            const r0 = i % 6 === 0 ? 188 : (i % 3 === 0 ? 204 : 216);
            ctx.lineWidth = i % 6 === 0 ? 3.5 : 1.6;
            ctx.beginPath();
            ctx.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0);
            ctx.lineTo(256 + Math.cos(a) * 232, 256 + Math.sin(a) * 232);
            ctx.stroke();
        }
        cache[key] = wrapTexture(c, 1, 1);
        return cache[key];
    }

    function createRulerTexture() {
        const key = 'ruler_graduated_hd';
        if (cache[key]) return cache[key];
        const c = makeCanvas(512, 128);
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#e5be65';
        ctx.fillRect(0, 0, 512, 128);
        ctx.strokeStyle = '#2b1d07';
        for (let i = 0; i <= 40; i++) {
            const x = 16 + i * 12;
            const h = i % 5 === 0 ? 52 : 28;
            ctx.lineWidth = i % 5 === 0 ? 3 : 1.6;
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }
        cache[key] = wrapTexture(c, 1, 1);
        return cache[key];
    }

    function createLeatherTexture(baseHex = '#5b1e24', goldHex = '#d4a94a') {
        const key = `leather_hd_${baseHex}_${goldHex}`;
        if (cache[key]) return cache[key];
        const c = makeCanvas(512, 512);
        const ctx = c.getContext('2d');
        ctx.fillStyle = baseHex;
        ctx.fillRect(0, 0, 512, 512);
        for (let i = 0; i < 1600; i++) {
            const x = (i * 73) % 512;
            const y = (i * 139) % 512;
            ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.06)';
            ctx.fillRect(x, y, 4, 4);
        }
        ctx.strokeStyle = goldHex;
        ctx.lineWidth = 7;
        ctx.strokeRect(22, 22, 468, 468);
        ctx.lineWidth = 2.5;
        ctx.strokeRect(38, 38, 436, 436);
        // Ornamento central dorado
        ctx.beginPath(); ctx.arc(256, 256, 62, 0, Math.PI * 2); ctx.stroke();
        cache[key] = wrapTexture(c, 1, 1);
        return cache[key];
    }

    function createBrushedMetalTexture(baseHex = '#b8c4d0') {
        const key = `metal_hd_${baseHex}`;
        if (cache[key]) return cache[key];
        const c = makeCanvas(256, 256);
        const ctx = c.getContext('2d');
        ctx.fillStyle = baseHex;
        ctx.fillRect(0, 0, 256, 256);
        for (let y = 0; y < 256; y++) {
            const a = ((y * 37) % 10) / 100;
            ctx.fillStyle = y % 2 === 0 ? `rgba(255,255,255,${0.05 + a})` : `rgba(0,0,0,${0.04 + a})`;
            ctx.fillRect(0, y, 256, 1);
        }
        cache[key] = wrapTexture(c, 2, 2);
        return cache[key];
    }

    function createClockFaceTexture() {
        const key = 'clock_face_hd';
        if (cache[key]) return cache[key];
        const c = makeCanvas(512, 512);
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(256, 256, 20, 256, 256, 244);
        g.addColorStop(0, '#fffdf5');
        g.addColorStop(0.85, '#f0e2c0');
        g.addColorStop(1, '#bfa165');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(256, 256, 244, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#3b2c1a';
        ctx.lineWidth = 7;
        ctx.beginPath(); ctx.arc(256, 256, 222, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(256, 256, 194, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 60; i++) {
            const a = (i / 60) * Math.PI * 2;
            const isHr = i % 5 === 0;
            const r0 = isHr ? 168 : 202;
            ctx.lineWidth = isHr ? (i % 15 === 0 ? 9 : 5.5) : 2;
            ctx.beginPath();
            ctx.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0);
            ctx.lineTo(256 + Math.cos(a) * 214, 256 + Math.sin(a) * 214);
            ctx.stroke();
        }
        cache[key] = wrapTexture(c, 1, 1);
        return cache[key];
    }

    function createOscilloscopeTexture(accentHex = '#38bdf8') {
        const key = `osc_hd_${accentHex}`;
        if (cache[key]) return cache[key];
        const c = makeCanvas(512, 320);
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#061224';
        ctx.fillRect(0, 0, 512, 320);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.lineWidth = 1.5;
        for (let x = 0; x <= 512; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 320); ctx.stroke(); }
        for (let y = 0; y <= 320; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke(); }
        ctx.strokeStyle = accentHex;
        ctx.lineWidth = 5;
        ctx.beginPath();
        for (let x = 0; x < 512; x += 6) {
            const y = 160 + Math.sin(x * 0.045) * 72 * Math.cos(x * 0.01);
            if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        cache[key] = wrapTexture(c, 1, 1);
        return cache[key];
    }

    function createSoftGlowTexture(innerHex = '#ffdf9e', outerRgba = 'rgba(255,160,60,0)') {
        const key = `glow_${innerHex}_${outerRgba}`;
        if (cache[key]) return cache[key];
        const c = makeCanvas(128, 128);
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
        g.addColorStop(0, innerHex);
        g.addColorStop(0.45, 'rgba(255,210,130,0.42)');
        g.addColorStop(1, outerRgba);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 128, 128);
        cache[key] = wrapTexture(c, 1, 1);
        return cache[key];
    }

    function createContactShadowTexture() {
        const key = 'contact_shadow_radial';
        if (cache[key]) return cache[key];
        const c = makeCanvas(256, 256);
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(128, 128, 16, 128, 128, 124);
        g.addColorStop(0, 'rgba(4, 8, 18, 0.56)');
        g.addColorStop(0.55, 'rgba(4, 8, 18, 0.28)');
        g.addColorStop(1, 'rgba(4, 8, 18, 0.0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 256, 256);
        cache[key] = wrapTexture(c, 1, 1);
        return cache[key];
    }

    function createSteamPuffTexture() {
        const key = 'steam_puff';
        if (cache[key]) return cache[key];
        const c = makeCanvas(128, 128);
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 58);
        g.addColorStop(0, 'rgba(255,255,255,0.52)');
        g.addColorStop(0.55, 'rgba(235,242,255,0.22)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 128, 128);
        cache[key] = wrapTexture(c, 1, 1);
        return cache[key];
    }

    function createCompassRoseTexture() {
        const key = 'compass_rose_hd';
        if (cache[key]) return cache[key];
        const c = makeCanvas(512, 512);
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(256, 256, 24, 256, 256, 248);
        g.addColorStop(0, '#fffdf5');
        g.addColorStop(0.78, '#f3e5c3');
        g.addColorStop(1, '#c5a059');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(256, 256, 248, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#3b2c1a'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(256, 256, 230, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(256, 256, 186, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 72; i++) {
            const a = (i / 72) * Math.PI * 2;
            const r0 = i % 18 === 0 ? 168 : (i % 6 === 0 ? 192 : 210);
            ctx.lineWidth = i % 18 === 0 ? 6 : (i % 6 === 0 ? 3 : 1.5);
            ctx.beginPath();
            ctx.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0);
            ctx.lineTo(256 + Math.cos(a) * 228, 256 + Math.sin(a) * 228);
            ctx.stroke();
        }
        // Estrella de 16 puntas de rosa náutica clásica
        for (let k = 0; k < 16; k++) {
            const a = (k / 16) * Math.PI * 2;
            const rTip = k % 4 === 0 ? 164 : (k % 2 === 0 ? 122 : 84);
            ctx.fillStyle = k % 4 === 0 ? '#1e3a8a' : (k % 2 === 0 ? '#b45309' : '#64748b');
            ctx.beginPath();
            ctx.moveTo(256, 256);
            ctx.lineTo(256 + Math.cos(a - 0.14) * 32, 256 + Math.sin(a - 0.14) * 32);
            ctx.lineTo(256 + Math.cos(a) * rTip, 256 + Math.sin(a) * rTip);
            ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = '#eab308';
        ctx.beginPath(); ctx.arc(256, 256, 20, 0, Math.PI * 2); ctx.fill();
        cache[key] = wrapTexture(c, 1, 1);
        return cache[key];
    }

    global.ModularProceduralTextures = {
        createWoodTexture,
        createWoodBumpTexture,
        createMarbleTexture,
        createParchmentTexture,
        createBlueprintTexture,
        createChartGridTexture,
        createStarChartTexture,
        createProtractorTexture,
        createRulerTexture,
        createLeatherTexture,
        createBrushedMetalTexture,
        createClockFaceTexture,
        createCompassRoseTexture,
        createOscilloscopeTexture,
        createSoftGlowTexture,
        createContactShadowTexture,
        createSteamPuffTexture
    };
})(window);
