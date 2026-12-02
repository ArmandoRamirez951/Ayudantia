/**
 * catalog/proceduralTextures.js
 * ============================================================================
 * Generador reutilizable de texturas PBR procedurales sobre HTML5 Canvas para
 * Three.js (madera con veta, papel pergamino con trazos/diagramas, cuero
 * repujado, metal/latón cepillado, carátula de reloj, osciloscopio y sprites
 * aditivos de brillo/vapor) sin depender de archivos externos pesados.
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

    function wrapTexture(canvas, repeatX = 1, repeatY = 1) {
        const THREE = getTHREE();
        if (!THREE) return null;
        const tex = new THREE.CanvasTexture(canvas);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
        if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        return tex;
    }

    function createWoodTexture(baseHex = '#5a3822', grainHex = '#3a2112') {
        const key = `wood_${baseHex}_${grainHex}`;
        if (cache[key]) return cache[key];
        const c = makeCanvas(256, 256);
        const ctx = c.getContext('2d');
        ctx.fillStyle = baseHex;
        ctx.fillRect(0, 0, 256, 256);
        for (let y = 0; y < 256; y += 2) {
            const wave = Math.sin(y * 0.09) * 14 + Math.cos(y * 0.03) * 8;
            ctx.strokeStyle = y % 6 === 0 ? grainHex : 'rgba(255,220,180,0.08)';
            ctx.lineWidth = y % 8 === 0 ? 2.2 : 1.1;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.bezierCurveTo(85, y + wave * 0.5, 170, y - wave * 0.5, 256, y);
            ctx.stroke();
        }
        // Veta de nudo sutil
        const grad = ctx.createRadialGradient(148, 128, 4, 148, 128, 42);
        grad.addColorStop(0, 'rgba(30,15,6,0.38)');
        grad.addColorStop(1, 'rgba(30,15,6,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 256);
        cache[key] = wrapTexture(c, 2, 2);
        return cache[key];
    }

    function createParchmentTexture(variant = 'script') {
        const key = `parchment_${variant}`;
        if (cache[key]) return cache[key];
        const c = makeCanvas(256, 256);
        const ctx = c.getContext('2d');
        const g = ctx.createLinearGradient(0, 0, 256, 256);
        g.addColorStop(0, '#f7eed8');
        g.addColorStop(0.5, '#f2e4c4');
        g.addColorStop(1, '#e6d3ab');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 256, 256);

        // Marco fino editorial
        ctx.strokeStyle = 'rgba(138, 102, 58, 0.35)';
        ctx.lineWidth = 2;
        ctx.strokeRect(14, 14, 228, 228);

        if (variant === 'diagram') {
            // Diagrama geométrico/científico dibujado a tinta sin letras legibles
            ctx.strokeStyle = 'rgba(65, 48, 32, 0.65)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(128, 102, 46, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(72, 102); ctx.lineTo(184, 102);
            ctx.moveTo(128, 46); ctx.lineTo(128, 158);
            ctx.stroke();
            ctx.fillStyle = 'rgba(180, 120, 40, 0.45)';
            ctx.fillRect(46, 178, 28, 34);
            ctx.fillRect(88, 166, 28, 46);
            ctx.fillRect(130, 154, 28, 58);
            ctx.fillRect(172, 142, 28, 70);
        } else {
            // Líneas estilizadas de manuscrito clásico
            ctx.fillStyle = 'rgba(145, 52, 38, 0.72)';
            ctx.fillRect(28, 30, 28, 28);
            ctx.strokeStyle = 'rgba(58, 42, 28, 0.55)';
            ctx.lineWidth = 2.2;
            for (let y = 38; y < 224; y += 14) {
                const startX = y < 64 ? 66 : 28;
                const endX = 216 - ((y * 17) % 34);
                ctx.beginPath();
                ctx.moveTo(startX, y);
                for (let x = startX; x < endX; x += 12) {
                    ctx.lineTo(x + 6, y + Math.sin(x * 0.4 + y) * 1.8);
                }
                ctx.stroke();
            }
        }
        cache[key] = wrapTexture(c, 1, 1);
        return cache[key];
    }

    function createLeatherTexture(baseHex = '#5b1e24', goldHex = '#d4a94a') {
        const key = `leather_${baseHex}_${goldHex}`;
        if (cache[key]) return cache[key];
        const c = makeCanvas(256, 256);
        const ctx = c.getContext('2d');
        ctx.fillStyle = baseHex;
        ctx.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 650; i++) {
            const x = (i * 73) % 256;
            const y = (i * 139) % 256;
            ctx.fillStyle = i % 2 === 0 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.06)';
            ctx.fillRect(x, y, 3, 3);
        }
        ctx.strokeStyle = goldHex;
        ctx.lineWidth = 4;
        ctx.strokeRect(12, 12, 232, 232);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(20, 20, 216, 216);
        cache[key] = wrapTexture(c, 1, 1);
        return cache[key];
    }

    function createBrushedMetalTexture(baseHex = '#b8c4d0') {
        const key = `metal_${baseHex}`;
        if (cache[key]) return cache[key];
        const c = makeCanvas(128, 128);
        const ctx = c.getContext('2d');
        ctx.fillStyle = baseHex;
        ctx.fillRect(0, 0, 128, 128);
        for (let y = 0; y < 128; y++) {
            ctx.fillStyle = y % 2 === 0 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.09)';
            ctx.fillRect(0, y, 128, 1);
        }
        cache[key] = wrapTexture(c, 2, 2);
        return cache[key];
    }

    function createClockFaceTexture() {
        const key = 'clock_face';
        if (cache[key]) return cache[key];
        const c = makeCanvas(256, 256);
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 122);
        g.addColorStop(0, '#fffdf5');
        g.addColorStop(0.85, '#f0e2c0');
        g.addColorStop(1, '#bfa165');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(128, 128, 122, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3b2c1a';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(128, 128, 110, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 12; i++) {
            const a = (i / 12) * Math.PI * 2;
            const r0 = i % 3 === 0 ? 84 : 94;
            ctx.lineWidth = i % 3 === 0 ? 5 : 2.5;
            ctx.beginPath();
            ctx.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0);
            ctx.lineTo(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106);
            ctx.stroke();
        }
        cache[key] = wrapTexture(c, 1, 1);
        return cache[key];
    }

    function createOscilloscopeTexture(accentHex = '#38bdf8') {
        const key = `osc_${accentHex}`;
        if (cache[key]) return cache[key];
        const c = makeCanvas(256, 160);
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#061224';
        ctx.fillRect(0, 0, 256, 160);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.lineWidth = 1;
        for (let x = 0; x <= 256; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 160); ctx.stroke(); }
        for (let y = 0; y <= 160; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
        ctx.strokeStyle = accentHex;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let x = 0; x < 256; x += 4) {
            const y = 80 + Math.sin(x * 0.08) * 34 * Math.cos(x * 0.018);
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
        const key = 'compass_rose';
        if (cache[key]) return cache[key];
        const c = makeCanvas(256, 256);
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
        g.addColorStop(0, '#fffdf5');
        g.addColorStop(0.80, '#f3e5c3');
        g.addColorStop(1, '#c5a059');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(128, 128, 124, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#3b2c1a'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(128, 128, 114, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(128, 128, 92, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 36; i++) {
            const a = (i / 36) * Math.PI * 2;
            const r0 = i % 9 === 0 ? 86 : (i % 3 === 0 ? 96 : 104);
            ctx.lineWidth = i % 9 === 0 ? 3.5 : 1.5;
            ctx.beginPath();
            ctx.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0);
            ctx.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112);
            ctx.stroke();
        }
        // Estrella de 8 puntas de la rosa de los vientos
        for (let k = 0; k < 8; k++) {
            const a = (k / 8) * Math.PI * 2;
            const rTip = k % 2 === 0 ? 78 : 52;
            ctx.fillStyle = k % 2 === 0 ? '#1e3a8a' : '#b45309';
            ctx.beginPath();
            ctx.moveTo(128, 128);
            ctx.lineTo(128 + Math.cos(a - 0.16) * 20, 128 + Math.sin(a - 0.16) * 20);
            ctx.lineTo(128 + Math.cos(a) * rTip, 128 + Math.sin(a) * rTip);
            ctx.closePath(); ctx.fill();
        }
        cache[key] = wrapTexture(c, 1, 1);
        return cache[key];
    }

    global.ModularProceduralTextures = {
        createWoodTexture,
        createParchmentTexture,
        createLeatherTexture,
        createBrushedMetalTexture,
        createClockFaceTexture,
        createCompassRoseTexture,
        createOscilloscopeTexture,
        createSoftGlowTexture,
        createSteamPuffTexture
    };
})(window);
