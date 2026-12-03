/**
 * catalog/portadaAnimada.js
 * ============================================================================
 * Escenario 3D Súper Animado y Colorido para Portadas (Diapositivas con Texto)
 * — SIN LIBRO FIJO:
 * - El protagonista central de CADA portada se construye dinámicamente desde
 *   ModularActorLibrary a partir de la Idea Principal y el Título (p. ej.
 *   Carrusel Científico / Brújula / Microscopio para Metodología; Red Neuronal
 *   para IA; Doble Hélice ADN para Biología; Globo Económico para Finanzas;
 *   Puente Atirantado para Ingeniería; Prisma Óptico para Física; Imprenta o
 *   Biblioteca solo si el título trata de literatura/libros).
 * - Marquesina 3D HD (1024x384) multicolor viva sin recortes + escenario
 *   arquitectónico variable (circular, octagonal, estrellado o escalonado) +
 *   6 mini-elementos coloridos extraídos del título + cintas 3D festivas.
 * - Al actualizar la portada o pulsar "Crear otra animación", cambia por
 *   completo el protagonista central, la plataforma, el estilo de marquesina,
 *   la paleta cromática y la composición manteniendo 100% fidelidad al título.
 * ============================================================================
 */
(function (global) {
    'use strict';

    function normText(s) {
        return String(s || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase();
    }

    function parseCoverTexts(config) {
        let rawIdea = String(config.idea_principal || 'Presentación Interactiva 3D').trim();
        rawIdea = rawIdea.replace(/^["'“”«\s]+|["'“”»\s]+$/g, '').replace(/^Introducci[oó]n acad[eé]mica a\s+/i, '').trim();

        let badge = String(config.insignia_portada || '').trim().replace(/^["'“”«\s]+|["'“”»\s]+$/g, '');
        const parenMatch = rawIdea.match(/\(([^)]{4,70})\)\.?$/);
        if (parenMatch) {
            if (!badge) badge = parenMatch[1].trim();
            rawIdea = rawIdea.slice(0, parenMatch.index).trim();
        }
        if (!badge) badge = 'PRESENTACIÓN INTERACTIVA 3D';

        let title = String(config.titulo_portada || '').trim()
            .replace(/^["'“”«\s]+|["'“”»\s]+$/g, '')
            .replace(/^Introducci[oó]n acad[eé]mica a\s+/i, '').trim();
        let subtitle = String(config.subtitulo_portada || '').trim()
            .replace(/^["'“”«\s]+|["'“”»\s]+$/g, '');

        if (!title) {
            const colonIdx = rawIdea.indexOf(':');
            const subSplit = rawIdea.match(/\s+(M[eé]todos,|Enfoques,|Unidad\s|Cap[ií]tulo\s|Temas:|Contenido:)/i);
            if (colonIdx > 8 && colonIdx < 68) {
                title = rawIdea.slice(0, colonIdx).trim();
                subtitle = subtitle || rawIdea.slice(colonIdx + 1).trim();
            } else if (subSplit && subSplit.index > 10) {
                title = rawIdea.slice(0, subSplit.index).trim();
                subtitle = subtitle || rawIdea.slice(subSplit.index).trim();
            } else if (rawIdea.length > 52) {
                const words = rawIdea.split(/\s+/);
                let acc = '';
                let splitAt = 0;
                for (let i = 0; i < words.length; i++) {
                    if ((acc + ' ' + words[i]).trim().length > 48 && acc.length > 12) break;
                    acc = (acc + ' ' + words[i]).trim();
                    splitAt = i + 1;
                }
                title = acc || rawIdea.slice(0, 48);
                subtitle = subtitle || words.slice(splitAt).join(' ').trim();
            } else {
                title = rawIdea;
            }
        }
        title = title.replace(/[.,;:\s]+$/, '');
        subtitle = subtitle.replace(/[.\s]+$/, '');
        return { title, subtitle, badge };
    }

    function wrapLines(ctx, text, maxWidth, maxLines) {
        const words = String(text || '').split(/\s+/).filter(Boolean);
        const lines = [];
        let cur = '';
        for (let i = 0; i < words.length; i++) {
            const test = cur ? (cur + ' ' + words[i]) : words[i];
            if (ctx.measureText(test).width > maxWidth && cur) {
                lines.push(cur);
                cur = words[i];
                if (lines.length >= maxLines - 1) {
                    const rest = [cur].concat(words.slice(i + 1)).join(' ');
                    lines.push(rest);
                    return lines;
                }
            } else {
                cur = test;
            }
        }
        if (cur) lines.push(cur);
        return lines;
    }

    function roundRectPath(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }

    function vibrantColor(hueDeg, sat, light) {
        if (global.chroma) {
            try {
                return global.chroma.hsl(hueDeg % 360, sat, light).hex();
            } catch (e) {}
        }
        return `hsl(${Math.round(hueDeg % 360)}, ${Math.round(sat * 100)}%, ${Math.round(light * 100)}%)`;
    }

    /**
     * Elige dinámicamente el protagonista 3D central de la portada a partir del título y variante (CERO libro fijo).
     */
    function resolveDynamicCoverHeroSpec(config, texts) {
        const coreo0 = config && config.coreografia_desde_cero;
        if (coreo0 && Array.isArray(coreo0.actores_3d) && coreo0.actores_3d.length > 0 && coreo0.actores_3d[0].tipo) {
            const isProc = coreo0.actores_3d[0].tipo === 'escultura_desde_cero';
            return Object.assign({}, coreo0.actores_3d[0], {
                pos: [0, -0.46, 0.04],
                scale: isProc ? 0.80 : 0.86
            });
        }

        const t = normText((texts.title || '') + ' ' + (texts.subtitle || '') + ' ' + (config.idea_principal || ''));
        const varIdx = Number((config && config.variante_index) || 0);
        const seed = Number((config && config.adn_originalidad && config.adn_originalidad.semilla_creativa) || 0);
        const families = [
            [['inteligencia artificial', 'ia', 'software', 'robot', 'datos', 'algoritmo', 'redes', 'computacion', 'tecnologia'],
             ['red_neuronal_arquitectura', 'reloj_mecanismo_tourbillon', 'cubo_descomposicion', 'engranajes_sincronizados']],
            [['biologia', 'genetica', 'adn', 'celula', 'salud', 'medicina', 'anatomia', 'organismo'],
             ['celula_adn_biolab', 'microscopio_optico', 'laboratorio_atomo_molecular', 'ecosistema_energia_renovable']],
            [['finanzas', 'economia', 'mercado', 'negocios', 'comercio', 'empresa', 'administracion', 'marketing'],
             ['globo_economico_mercadeo', 'tablero_estrategia_ajedrez', 'histograma_barras', 'balanza_clasica']],
            [['ingenieria', 'arquitectura', 'puente', 'construccion', 'infraestructura', 'estructura', 'civil'],
             ['puente_arquitectonico_estructura', 'reloj_mecanismo_tourbillon', 'engranajes_sincronizados', 'torre_niveles']],
            [['ecologia', 'sostenibilidad', 'energia', 'clima', 'ambiente', 'naturaleza', 'solar', 'eolica'],
             ['ecosistema_energia_renovable', 'arbol_taxonomico', 'globo_economico_mercadeo', 'celula_adn_biolab']],
            [['fisica', 'quimica', 'optica', 'atomo', 'molecula', 'luz', 'astronomia', 'universo'],
             ['prisma_optico_espectro', 'laboratorio_atomo_molecular', 'telescopio_explorador', 'carrusel_4_estaciones']],
            [['comunicacion', 'psicologia', 'sociedad', 'cultura', 'educacion', 'pedagogia', 'etica', 'derecho'],
             ['teatro_dialogo_comunicacion', 'etica_justicia', 'microfono_ondas', 'balanza_clasica']],
            [['literatura', 'redaccion', 'editorial', 'imprenta', 'historia', 'libro', 'bibliografia'],
             ['prensa_imprenta_editorial', 'marco_teorico_biblioteca', 'cuaderno_hojeo', 'brujula_temario']],
            [['metodologia', 'investigacion', 'cientific', 'metodo', 'enfoque', 'alcance', 'tipologia', 'hipotesis'],
             ['carrusel_4_estaciones', 'brujula_temario', 'microscopio_optico', 'prisma_optico_espectro', 'balanza_clasica', 'telescopio_explorador']]
        ];

        let pool = ['carrusel_4_estaciones', 'prisma_optico_espectro', 'brujula_navegacion_innovacion', 'reloj_mecanismo_tourbillon', 'globo_economico_mercadeo'];
        let bestScore = 0;
        families.forEach(([kws, actors]) => {
            const sc = kws.reduce((acc, k) => acc + (t.includes(k) ? (k.includes(' ') ? 3 : 1) : 0), 0);
            if (sc > bestScore) {
                bestScore = sc;
                pool = actors;
            }
        });

        const chosen = pool[(varIdx + (seed % pool.length)) % pool.length];
        return {
            tipo: chosen,
            pos: [0, -0.46, 0.04],
            rotY: 0,
            scale: 0.86,
            frecuencia: 1.25,
            amplitud: 0.04,
            fase: 0
        };
    }

    /**
     * Marquesina 3D con texto súper animado y colorido renderizado en CanvasTexture HD (1024x384).
     */
    function createAnimatedMarquee(THREE, texts, craft, M, hueOffset, bgStyleIdx) {
        const canvas = document.createElement('canvas');
        canvas.width = 1024;
        canvas.height = 384;
        const ctx = canvas.getContext('2d');
        const cTex = new THREE.CanvasTexture(canvas);
        if (THREE.SRGBColorSpace) cTex.colorSpace = THREE.SRGBColorSpace;
        cTex.anisotropy = 4;

        const bgThemes = [
            ['#0f1c3f', '#191b4c', '#10294a'],
            ['#1b103f', '#2b1354', '#0e2847'],
            ['#082538', '#0f3847', '#1a2352'],
            ['#261233', '#3b1540', '#142147']
        ];
        const bgT = bgThemes[bgStyleIdx % bgThemes.length];

        function redraw(t) {
            const hue = (hueOffset + t * 48) % 360;
            const cA = vibrantColor(hue, 0.94, 0.62);
            const cB = vibrantColor(hue + 72, 0.94, 0.60);
            const cC = vibrantColor(hue + 150, 0.92, 0.64);
            const cD = vibrantColor(hue + 225, 0.92, 0.64);

            ctx.clearRect(0, 0, 1024, 384);

            const bg = ctx.createLinearGradient(0, 0, 1024, 384);
            bg.addColorStop(0, bgT[0]);
            bg.addColorStop(0.5, bgT[1]);
            bg.addColorStop(1, bgT[2]);
            roundRectPath(ctx, 14, 14, 996, 356, 34);
            ctx.fillStyle = bg;
            ctx.fill();

            const sweepX = ((t * 290) % 1400) - 220;
            ctx.save();
            roundRectPath(ctx, 14, 14, 996, 356, 34);
            ctx.clip();
            const sheen = ctx.createLinearGradient(sweepX - 110, 0, sweepX + 110, 384);
            sheen.addColorStop(0, 'rgba(255,255,255,0)');
            sheen.addColorStop(0.5, 'rgba(255,255,255,0.16)');
            sheen.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = sheen;
            ctx.fillRect(0, 0, 1024, 384);
            ctx.restore();

            const borderGrad = ctx.createLinearGradient(0, 0, 1024, 384);
            borderGrad.addColorStop(0, cA);
            borderGrad.addColorStop(0.35, cB);
            borderGrad.addColorStop(0.7, cC);
            borderGrad.addColorStop(1, cD);
            roundRectPath(ctx, 16, 16, 992, 352, 32);
            ctx.lineWidth = 9;
            ctx.strokeStyle = borderGrad;
            ctx.stroke();

            const badgeText = '★  ' + texts.badge.toUpperCase().slice(0, 48) + '  ★';
            ctx.font = 'bold 24px "Segoe UI", Arial, sans-serif';
            const bw = Math.min(780, ctx.measureText(badgeText).width + 64);
            const bx = (1024 - bw) / 2;
            const badgeGrad = ctx.createLinearGradient(bx, 34, bx + bw, 76);
            badgeGrad.addColorStop(0, cA);
            badgeGrad.addColorStop(1, cB);
            roundRectPath(ctx, bx, 34, bw, 44, 22);
            ctx.fillStyle = badgeGrad;
            ctx.fill();
            ctx.fillStyle = '#0a1026';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(badgeText, 512, 57);

            const titleFontSize = texts.title.length > 36 ? 48 : 56;
            ctx.font = `900 ${titleFontSize}px "Segoe UI", Arial, sans-serif`;
            const titleLines = wrapLines(ctx, texts.title, 900, 2);
            const titleGrad = ctx.createLinearGradient(90, 100, 934, 240);
            titleGrad.addColorStop(0, '#fff7cc');
            titleGrad.addColorStop(0.30, cA);
            titleGrad.addColorStop(0.65, '#ffffff');
            titleGrad.addColorStop(1, cC);

            const startY = titleLines.length === 1 ? 168 : 140;
            const lineStep = titleFontSize + 12;
            titleLines.forEach((ln, idx) => {
                const y = startY + idx * lineStep;
                ctx.save();
                ctx.shadowColor = cB;
                ctx.shadowBlur = 18;
                ctx.fillStyle = titleGrad;
                ctx.fillText(ln, 512, y);
                ctx.restore();
            });

            const barW = 460 + Math.sin(t * 3.0) * 65;
            const barGrad = ctx.createLinearGradient(512 - barW / 2, 0, 512 + barW / 2, 0);
            barGrad.addColorStop(0, 'rgba(255,255,255,0)');
            barGrad.addColorStop(0.25, cA);
            barGrad.addColorStop(0.5, '#ffffff');
            barGrad.addColorStop(0.75, cC);
            barGrad.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = barGrad;
            ctx.fillRect(512 - barW / 2, 252, barW, 6);

            if (texts.subtitle) {
                ctx.font = 'bold 27px "Segoe UI", Arial, sans-serif';
                const subLines = wrapLines(ctx, texts.subtitle, 890, 2);
                ctx.fillStyle = '#e0f2fe';
                subLines.forEach((sl, idx) => {
                    ctx.fillText(sl, 512, 294 + idx * 34);
                });
            }

            [[54, 54], [970, 54], [54, 330], [970, 330]].forEach(([sx, sy], i) => {
                const sc = 8 + Math.sin(t * 4.5 + i * 1.4) * 4;
                ctx.fillStyle = i % 2 === 0 ? cA : cC;
                ctx.beginPath();
                ctx.arc(sx, sy, sc, 0, Math.PI * 2);
                ctx.fill();
            });

            cTex.needsUpdate = true;
        }

        redraw(0);

        const group = new THREE.Group();
        const frame = craft.createBeveledPlaque(THREE, 3.62, 1.38, 0.08, 0.12, M.brass);
        frame.position.z = -0.05;
        const screen = new THREE.Mesh(
            new THREE.PlaneGeometry(3.48, 1.30),
            new THREE.MeshBasicMaterial({ map: cTex, transparent: true, side: THREE.DoubleSide })
        );
        screen.position.z = 0.01;
        group.add(frame, screen);

        const cornerGems = [];
        const cornerCols = [0x38bdf8, 0xf43f5e, 0xfacc15, 0x10b981];
        [[-1.82, 0.68], [1.82, 0.68], [-1.82, -0.68], [1.82, -0.68]].forEach(([cx, cy], i) => {
            const gem = new THREE.Mesh(
                new THREE.OctahedronGeometry(0.11, 0),
                new THREE.MeshPhysicalMaterial({ color: cornerCols[(i + bgStyleIdx) % 4], emissive: cornerCols[(i + bgStyleIdx) % 4], emissiveIntensity: 0.75, roughness: 0.15, clearcoat: 1.0 })
            );
            gem.position.set(cx, cy, 0.04);
            group.add(gem);
            cornerGems.push(gem);
        });

        const pennants = [];
        [-1, 1].forEach((sgn, idx) => {
            const pGeom = new THREE.PlaneGeometry(0.56, 0.24, 8, 2);
            const colHex = cornerCols[(idx + bgStyleIdx + 1) % 4];
            const pMat = new THREE.MeshPhysicalMaterial({
                color: colHex,
                emissive: colHex,
                emissiveIntensity: 0.48,
                roughness: 0.28,
                side: THREE.DoubleSide
            });
            const pMesh = new THREE.Mesh(pGeom, pMat);
            pMesh.position.set(sgn * 2.08, 0.0, -0.02);
            group.add(pMesh);
            pennants.push({ mesh: pMesh, geom: pGeom, sgn });
        });

        let lastDraw = -1;
        const update = (t) => {
            if (t - lastDraw >= 0.045 || lastDraw < 0) {
                redraw(t);
                lastDraw = t;
            }
            group.position.y = 1.72 + Math.sin(t * 1.65) * 0.08;
            group.rotation.y = Math.sin(t * 0.75) * 0.09;
            group.rotation.z = Math.cos(t * 1.1) * 0.022;
            cornerGems.forEach((gm, i) => {
                gm.rotation.y = t * (2.2 + i * 0.3);
                gm.rotation.x = t * 1.4;
                gm.scale.setScalar(0.90 + Math.sin(t * 3.8 + i) * 0.22);
            });
            pennants.forEach((p) => {
                const pos = p.geom.attributes.position;
                for (let k = 0; k < pos.count; k++) {
                    const x = pos.getX(k);
                    pos.setZ(k, Math.sin(t * 5.2 + x * 6.5 * p.sgn) * 0.055);
                }
                pos.needsUpdate = true;
            });
        };

        return { group, update };
    }

    function buildColorfulTitleProp(THREE, tex, craft, M, kind, accentHex, accentHex2) {
        const g = new THREE.Group();
        const matA = new THREE.MeshPhysicalMaterial({ color: accentHex, emissive: accentHex, emissiveIntensity: 0.28, roughness: 0.20, metalness: 0.35, clearcoat: 0.75 });
        const matB = new THREE.MeshPhysicalMaterial({ color: accentHex2, emissive: accentHex2, emissiveIntensity: 0.28, roughness: 0.20, metalness: 0.35, clearcoat: 0.75 });
        let upd = () => {};

        if (kind === 'microscopio_color') {
            const base = craft.createBeveledPlaque(THREE, 0.54, 0.08, 0.42, 0.06, matA); base.position.y = 0.04;
            const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.18, 0.08, 0), new THREE.Vector3(-0.30, 0.36, 0), new THREE.Vector3(-0.22, 0.68, 0), new THREE.Vector3(0.04, 0.76, 0)]);
            const arm = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.048, 12, false), M.brass);
            const stage = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.04, 0.32), M.iron); stage.position.set(0.06, 0.34, 0);
            const slide = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.02, 0.12), matB); slide.position.set(0.06, 0.37, 0);
            const eye = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.26, 16), matA); eye.position.set(0.10, 0.86, 0); eye.rotation.z = -0.32;
            const rev = new THREE.Group(); rev.position.set(0.06, 0.64, 0);
            rev.add(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 18), M.brass));
            [0, 2.09, 4.18].forEach((a, i) => {
                const l = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.16, 12), i === 0 ? matB : M.steel);
                l.position.set(Math.cos(a) * 0.07, -0.09, Math.sin(a) * 0.07); rev.add(l);
            });
            g.add(base, arm, stage, slide, eye, rev);
            upd = (t) => { rev.rotation.y = t * 1.4; stage.position.y = 0.34 + Math.sin(t * 2.2) * 0.04; slide.position.y = stage.position.y + 0.03; };
        } else if (kind === 'matraz_burbujas') {
            const pts = [new THREE.Vector2(0, 0), new THREE.Vector2(0.24, 0), new THREE.Vector2(0.08, 0.38), new THREE.Vector2(0.08, 0.60), new THREE.Vector2(0.11, 0.62)];
            g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 24), M.glass));
            const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.21, 0.22, 20), matA); liq.position.y = 0.12;
            const bubs = [];
            for (let i = 0; i < 4; i++) {
                const b = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), i % 2 === 0 ? matB : M.ivory);
                g.add(b); bubs.push({ m: b, off: i * 0.25 });
            }
            g.add(liq);
            upd = (t) => {
                liq.scale.y = 0.88 + Math.sin(t * 3.0) * 0.15;
                bubs.forEach((b, i) => {
                    const p = (t * 0.95 + b.off) % 1.0;
                    b.m.position.set(Math.sin(t * 4 + i * 2) * 0.06, 0.10 + p * 0.48, Math.cos(t * 3 + i) * 0.05);
                });
            };
        } else if (kind === 'balanza_color') {
            const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 0.78, 16), M.brass); pil.position.y = 0.39;
            const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 0.06, 20), matA); foot.position.y = 0.03;
            const beam = new THREE.Group(); beam.position.y = 0.76;
            beam.add(new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.04, 0.05), M.brass));
            const pL = new THREE.Group(); pL.position.set(-0.42, 0, 0);
            pL.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.04, 18), matA).translateY(-0.30));
            pL.add(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.30, 6), M.steel).translateY(-0.15));
            const pR = new THREE.Group(); pR.position.set(0.42, 0, 0);
            pR.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.04, 18), matB).translateY(-0.30));
            pR.add(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.30, 6), M.steel).translateY(-0.15));
            beam.add(pL, pR);
            g.add(foot, pil, beam);
            upd = (t) => { const a = Math.sin(t * 1.9) * 0.22; beam.rotation.z = a; pL.rotation.z = -a; pR.rotation.z = -a; };
        } else if (kind === 'grafica_color') {
            const cols = [0x38bdf8, 0x10b981, 0xfacc15, 0xf43f5e];
            const bars = [];
            cols.forEach((hex, i) => {
                const h = 0.26 + i * 0.14;
                const geom = new THREE.BoxGeometry(0.13, h, 0.13); geom.translate(0, h / 2, 0);
                const m = new THREE.Mesh(geom, new THREE.MeshPhysicalMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.32, roughness: 0.22, clearcoat: 0.7 }));
                m.position.set(-0.27 + i * 0.18, 0.04, 0);
                g.add(m); bars.push({ m, ph: i * 0.7 });
            });
            const base = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.05, 0.28), M.slate); base.position.y = 0.025;
            g.add(base);
            upd = (t) => { bars.forEach((b) => { b.m.scale.y = 0.65 + (0.5 + 0.5 * Math.sin(t * 2.6 + b.ph)) * 0.55; }); };
        } else if (kind === 'telescopio_color') {
            const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.045, 0.56, 12), M.brass); stand.position.y = 0.28;
            const piv = new THREE.Group(); piv.position.y = 0.58;
            const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.052, 0.72, 20), matA); tube.rotation.z = -Math.PI / 2;
            const rim = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.018, 10, 22), M.brass); rim.rotation.y = Math.PI / 2; rim.position.x = 0.36;
            const beam = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.58, 16, 1, true), new THREE.MeshBasicMaterial({ color: accentHex2, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
            beam.rotation.z = Math.PI / 2; beam.position.x = 0.66;
            piv.add(tube, rim, beam);
            g.add(stand, piv);
            upd = (t) => { piv.rotation.y = Math.sin(t * 1.3) * 0.55; piv.rotation.z = 0.25 + Math.cos(t * 1.6) * 0.12; };
        } else if (kind === 'engranajes_color') {
            const g1 = craft.createExtrudedGear(THREE, 0.24, 12, 0.07, matA, 0.06); g1.position.set(-0.18, 0.34, 0);
            const g2 = craft.createExtrudedGear(THREE, 0.18, 9, 0.07, matB, 0.05); g2.position.set(0.16, 0.52, 0);
            const g3 = craft.createExtrudedGear(THREE, 0.16, 8, 0.07, M.brass, 0.04); g3.position.set(0.18, 0.20, 0.08);
            g.add(g1, g2, g3);
            upd = (t) => { g1.rotation.z = t * 1.4; g2.rotation.z = -t * 1.4 * (12 / 9); g3.rotation.z = t * 1.4 * (12 / 8); };
        } else if (kind === 'brujula_color') {
            const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.26, 18), M.brass); ped.position.y = 0.13;
            const dial = new THREE.Group(); dial.position.y = 0.38; dial.rotation.x = 0.65;
            dial.add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.07, 28), matA));
            const face = new THREE.Mesh(new THREE.CircleGeometry(0.23, 28), new THREE.MeshStandardMaterial({ map: tex.createCompassRoseTexture ? tex.createCompassRoseTexture() : null, roughness: 0.3 }));
            face.rotation.x = -Math.PI / 2; face.position.y = 0.038;
            const ndl = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.24, 4), M.crimson); ndl.rotation.z = -Math.PI / 2; ndl.position.set(0.08, 0.055, 0);
            dial.add(face, ndl);
            g.add(ped, dial);
            upd = (t) => { ndl.rotation.y = t * 1.8; };
        } else if (kind === 'adn_color') {
            const dnaG = new THREE.Group(); dnaG.position.y = 0.08;
            const cPalette = [0x38bdf8, 0xf43f5e, 0x10b981, 0xfacc15];
            for (let i = 0; i < 10; i++) {
                const a = i * 0.65;
                const y = i * 0.09;
                const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), matA); s1.position.set(Math.cos(a) * 0.18, y, Math.sin(a) * 0.18);
                const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 12), matB); s2.position.set(-Math.cos(a) * 0.18, y, -Math.sin(a) * 0.18);
                const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.34, 8), new THREE.MeshStandardMaterial({ color: cPalette[i % 4], emissive: cPalette[i % 4], emissiveIntensity: 0.45 }));
                rung.rotation.z = Math.PI / 2; rung.rotation.y = -a; rung.position.y = y;
                dnaG.add(s1, s2, rung);
            }
            g.add(dnaG);
            upd = (t) => { dnaG.rotation.y = t * 1.4; };
        } else if (kind === 'lupa_color') {
            const st = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.05, 0.36, 12), M.brass); st.position.y = 0.18;
            const lp = new THREE.Group(); lp.position.y = 0.56;
            lp.add(new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 12, 28), matA));
            const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.024, 22), M.glass); lg.rotation.x = Math.PI / 2; lp.add(lg);
            g.add(st, lp);
            upd = (t) => { lp.rotation.y = Math.sin(t * 1.6) * 0.6; };
        } else {
            const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), matA); core.position.y = 0.44;
            const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.02, 10, 28), matB); r1.position.y = 0.44;
            const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.02, 10, 28), M.brass); r2.position.y = 0.44; r2.rotation.x = Math.PI / 3;
            g.add(core, r1, r2);
            upd = (t) => { core.rotation.y = t * 1.8; r1.rotation.x = t * 1.5; r2.rotation.y = -t * 1.6; };
        }

        return { group: g, update: upd };
    }

    function selectPropsFromTitle(ideaText, varIdx) {
        const t = normText(ideaText);
        const picks = [];
        const rules = [
            ['microscopio_color', ['cientific', 'metodo', 'laboratorio', 'biolog', 'salud', 'medicin', 'observacion', 'investigacion', 'fase']],
            ['balanza_color', ['enfoque', 'mixto', 'etica', 'derecho', 'justicia', 'equilibrio', 'comparacion', 'finanzas', 'economia']],
            ['grafica_color', ['cuantitativ', 'estadist', 'datos', 'finanzas', 'economia', 'enfoque', 'investigacion', 'metrica', 'mercado']],
            ['telescopio_color', ['alcance', 'explor', 'astron', 'fisic', 'futuro', 'vision', 'horizonte', 'universo']],
            ['engranajes_color', ['tecnolog', 'software', 'ingenier', 'sistema', 'tipolog', 'metodo', 'proceso', 'robot', 'ia', 'algoritmo']],
            ['brujula_color', ['fundamento', 'temario', 'mapa', 'historia', 'geograf', 'guia', 'estructura', 'investigacion']],
            ['matraz_burbujas', ['quimic', 'experiment', 'cientific', 'laboratorio', 'biolog', 'fase']],
            ['adn_color', ['biolog', 'genet', 'salud', 'medicin', 'naturaleza', 'vida', 'celula']],
            ['lupa_color', ['analisis', 'evidencia', 'descriptiv', 'empiric', 'investigacion', 'auditoria']],
            ['atomo_color', ['ciencia', 'fisica', 'innovacion', 'teoria', 'cuantic', 'energia']]
        ];
        rules.forEach(([kind, kws]) => {
            if (kws.some((k) => t.includes(k))) picks.push(kind);
        });
        const allPool = ['microscopio_color', 'balanza_color', 'grafica_color', 'telescopio_color', 'engranajes_color', 'matraz_burbujas', 'brujula_color', 'lupa_color', 'atomo_color', 'adn_color'];
        allPool.forEach((d) => { if (!picks.includes(d)) picks.push(d); });
        // Rotar suavemente la selección al cambiar variante para que los accesorios también se renueven
        const shift = (Number(varIdx || 0) * 2) % Math.max(1, picks.length);
        const rotated = picks.slice(shift).concat(picks.slice(0, shift));
        return rotated.slice(0, 4);
    }

    function buildPortadaAnimada(THREE, tex, config, registerUpdate) {
        const craft = global.ModularMaterialCraft;
        const origEng = global.ModularOriginalityEngine;
        const palEfectiva = (origEng && typeof origEng.resolveArtisanPalette === 'function')
            ? origEng.resolveArtisanPalette(config)
            : ['#38bdf8', '#f43f5e', '#facc15'];
        const M = craft && craft.createCraftMaterials
            ? craft.createCraftMaterials(THREE, tex, palEfectiva)
            : {};
        const root = new THREE.Group();
        const texts = parseCoverTexts(config || {});
        const varIdx = Number((config && config.variante_index) || 0);
        const adn = (config && config.adn_originalidad) || {};
        const seed = Number(adn.semilla_creativa || 0);
        const hueOffset = ((varIdx * 78) + (seed % 360)) % 360;

        // 1. Plataforma escénica variable (usa la base única elegida o varía silueta poligonal + aro LED multicolor)
        if (craft && craft.createContactShadow) {
            const sh = craft.createContactShadow(THREE, tex, 2.35, 1.75, -0.71);
            if (sh) root.add(sh);
        }
        const sidesOpt = [48, 8, 6, 12];
        const segs = sidesOpt[(varIdx + (seed % 4)) % sidesOpt.length];
        const stageBot = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 2.18, 0.12, segs), M.slate); stageBot.position.y = -0.63;
        const stageTop = new THREE.Mesh(new THREE.CylinderGeometry(1.82, 1.90, 0.09, segs), varIdx % 2 === 0 ? M.wood : M.marble); stageTop.position.y = -0.53;
        const ledRingMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.25, roughness: 0.2 });
        const ledRing = new THREE.Mesh(new THREE.TorusGeometry(1.94, 0.038, 12, Math.max(segs, 24)), ledRingMat);
        ledRing.rotation.x = Math.PI / 2; ledRing.position.y = -0.55;
        const brassTrim = new THREE.Mesh(new THREE.TorusGeometry(1.82, 0.025, 10, Math.max(segs, 24)), M.brass);
        brassTrim.rotation.x = Math.PI / 2; brassTrim.position.y = -0.485;
        root.add(stageBot, stageTop, ledRing, brassTrim);

        // 2. PROTAGONISTA CENTRAL DINÁMICO DESDE LA IDEA PRINCIPAL (CERO LIBRO FIJO)
        const heroSpec = resolveDynamicCoverHeroSpec(config, texts);
        if (global.ModularActorLibrary && typeof global.ModularActorLibrary.createActor === 'function') {
            const heroBuilt = global.ModularActorLibrary.createActor(THREE, tex, heroSpec, palEfectiva);
            if (heroBuilt && heroBuilt.group) {
                root.add(heroBuilt.group);
                if (typeof heroBuilt.update === 'function') registerUpdate(heroBuilt.update);
            }
        }

        // 3. 4 Elementos Temáticos Coloridos extraídos del TÍTULO flanqueando al protagonista central sin estorbarlo
        const propKinds = selectPropsFromTitle(texts.title + ' ' + texts.subtitle + ' ' + (config.idea_principal || ''), varIdx);
        const vividPairs = [
            [0x38bdf8, 0x10b981],
            [0xf43f5e, 0xfacc15],
            [0xa855f7, 0x38bdf8],
            [0xf97316, 0xec4899]
        ];
        const slots = [
            [-1.46, -0.46, 0.34, 0.42, 0.78],
            [1.46, -0.46, 0.34, -0.42, 0.78],
            [-1.32, -0.46, -0.78, 0.56, 0.74],
            [1.32, -0.46, -0.78, -0.56, 0.74]
        ];
        const propUpdaters = [];
        propKinds.forEach((kind, i) => {
            const [px, py, pz, ry, sc] = slots[i];
            const [cA, cB] = vividPairs[(i + varIdx) % vividPairs.length];
            const built = buildColorfulTitleProp(THREE, tex, craft, M, kind, cA, cB);
            built.group.position.set(px, py, pz);
            built.group.rotation.y = ry;
            built.group.scale.setScalar(sc);
            root.add(built.group);
            propUpdaters.push({ fn: built.update, group: built.group, baseY: py, idx: i });
        });

        // 4. Dos arcos festivos de cintas 3D coloridas detrás del escenario
        const ribbonArcs = [];
        [0, 1].forEach((idx) => {
            const pts = [];
            for (let s = 0; s <= 28; s++) {
                const f = s / 28;
                const a = Math.PI * 0.14 + f * Math.PI * 0.72;
                const r = 1.98 + idx * 0.18;
                pts.push(new THREE.Vector3(Math.cos(a) * r, -0.36 + Math.sin(f * Math.PI) * (1.88 + idx * 0.25), -Math.sin(a) * r * 0.58 - 0.14));
            }
            const arcMat = new THREE.MeshStandardMaterial({
                color: idx === 0 ? 0x38bdf8 : 0xf43f5e,
                emissive: idx === 0 ? 0x0ea5e9 : 0xe11d48,
                emissiveIntensity: 0.75,
                roughness: 0.25
            });
            const arcMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 42, 0.026, 10, false), arcMat);
            root.add(arcMesh);
            ribbonArcs.push(arcMat);
        });

        // 5. Marquesina 3D Súper Animada y Colorida con el Título completo de la Portada
        const marquee = createAnimatedMarquee(THREE, texts, craft, M, hueOffset, varIdx + (seed % 4));
        marquee.group.position.set(0, 1.72, 0.18);
        root.add(marquee.group);

        // 6. Luces puntuales dinámicas de colores
        const partyLightA = new THREE.PointLight(0x38bdf8, 1.25, 6.0); partyLightA.position.set(-1.6, 1.4, 1.4);
        const partyLightB = new THREE.PointLight(0xf43f5e, 1.25, 6.0); partyLightB.position.set(1.6, 1.4, 1.4);
        root.add(partyLightA, partyLightB);

        const tmpColA = new THREE.Color();
        const tmpColB = new THREE.Color();

        registerUpdate((t) => {
            const baseH = ((hueOffset / 360) + t * 0.11) % 1.0;
            tmpColA.setHSL(baseH, 0.90, 0.58);
            tmpColB.setHSL((baseH + 0.42) % 1.0, 0.90, 0.58);
            ledRingMat.color.copy(tmpColA); ledRingMat.emissive.copy(tmpColA);
            ribbonArcs[0].color.copy(tmpColA); ribbonArcs[0].emissive.copy(tmpColA);
            ribbonArcs[1].color.copy(tmpColB); ribbonArcs[1].emissive.copy(tmpColB);
            partyLightA.color.copy(tmpColA);
            partyLightB.color.copy(tmpColB);

            propUpdaters.forEach((p) => {
                p.fn(t);
                p.group.position.y = p.baseY + Math.sin(t * 2.0 + p.idx * 1.1) * 0.032;
            });

            marquee.update(t);
        });

        return root;
    }

    global.ModularPortadaAnimada = { buildPortadaAnimada };
})(window);
