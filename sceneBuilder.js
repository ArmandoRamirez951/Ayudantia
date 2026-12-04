/**
 * sceneBuilder.js
 * ============================================================================
 * Arquitectura Modular JSON + Catálogo 3D PBR en Three.js + GSAP 3:
 * - Lee el JSON estructurado emitido por Python (es_portada, idea_principal,
 *   tema_catalogo, iluminacion, coreografia_desde_cero, paleta_visual).
 * - Configura ACESFilmicToneMapping + PCFSoftShadowMap + PMREM Studio Softbox
 *   manteniendo alpha: true para transparencia WebAR.
 * - Balancea automáticamente composiciones multi-actor (2 o 3 actores) para
 *   evitar solapamientos y lograr encuadre de galería.
 * - Aplica entrada coreografiada escalonada con GSAP 3 (y respaldo nativo
 *   offline) sin interferir con la coreografía continua.
 * - Registra el componente A-Frame 'modular-three-scene' para camara.html y
 *   programacion.html.
 * ============================================================================
 */
(function (global) {
    'use strict';

    function getTHREE() {
        return global.THREE || (global.AFRAME && global.AFRAME.THREE) || null;
    }

    function decodeConfigBase64(b64) {
        if (!b64) return null;
        try {
            const binStr = atob(String(b64).trim());
            const bytes = new Uint8Array(binStr.length);
            for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
            const jsonStr = new TextDecoder('utf-8').decode(bytes);
            return JSON.parse(jsonStr);
        } catch (e) {
            try {
                return JSON.parse(atob(String(b64).trim()));
            } catch (err) {
                console.warn('[sceneBuilder] No se pudo decodificar configB64:', err);
                return null;
            }
        }
    }

    function configureKeyLightShadow(key) {
        key.castShadow = true;
        if (key.shadow) {
            key.shadow.mapSize.width = 1024;
            key.shadow.mapSize.height = 1024;
            key.shadow.bias = -0.0004;
            key.shadow.normalBias = 0.02;
            if (key.shadow.camera) {
                key.shadow.camera.near = 0.5;
                key.shadow.camera.far = 16;
                key.shadow.camera.left = -2.8;
                key.shadow.camera.right = 2.8;
                key.shadow.camera.top = 2.8;
                key.shadow.camera.bottom = -2.2;
            }
        }
    }

    function addStudioLighting(THREE, root, iluminacion) {
        const lightRig = new THREE.Group();
        if (iluminacion === 'calida') {
            lightRig.add(new THREE.AmbientLight(0xfff5e6, 1.22));
            lightRig.add(new THREE.HemisphereLight(0xfff1d6, 0x3b2a1e, 1.15));
            const key = new THREE.DirectionalLight(0xffe6bd, 2.05);
            key.position.set(2.8, 5.2, 4.8);
            configureKeyLightShadow(key);
            lightRig.add(key);
            const fill = new THREE.DirectionalLight(0xcfe8ff, 0.55);
            fill.position.set(-3.2, 2.2, 3.0);
            lightRig.add(fill);
            const rim = new THREE.DirectionalLight(0xffbe76, 1.05);
            rim.position.set(-2.6, 3.4, -3.6);
            lightRig.add(rim);
        } else if (iluminacion === 'fria') {
            lightRig.add(new THREE.AmbientLight(0xe8f4ff, 1.25));
            lightRig.add(new THREE.HemisphereLight(0xdbeafe, 0x334155, 1.18));
            const key = new THREE.DirectionalLight(0xffffff, 2.10);
            key.position.set(2.8, 5.4, 5.0);
            configureKeyLightShadow(key);
            lightRig.add(key);
            const fill = new THREE.DirectionalLight(0xfde68a, 0.50);
            fill.position.set(-3.2, 2.2, 2.8);
            lightRig.add(fill);
            const rim = new THREE.DirectionalLight(0x7dd3fc, 1.10);
            rim.position.set(-2.6, 3.6, -3.6);
            lightRig.add(rim);
        } else {
            lightRig.add(new THREE.AmbientLight(0xf8fafc, 1.25));
            lightRig.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.18));
            const key = new THREE.DirectionalLight(0xffffff, 2.05);
            key.position.set(2.7, 5.2, 4.9);
            configureKeyLightShadow(key);
            lightRig.add(key);
            const fill = new THREE.DirectionalLight(0xe0f2fe, 0.52);
            fill.position.set(-3.0, 2.0, 3.0);
            lightRig.add(fill);
            const rim = new THREE.DirectionalLight(0xfde68a, 1.00);
            rim.position.set(-2.6, 3.4, -3.4);
            lightRig.add(rim);
        }
        root.add(lightRig);
    }

    function addAmbientParticles() {
        // Desactivado para mantener escenas 3D 100% limpias, sin puntos luminosos ni brillos de relleno
        return;
    }

    /**
     * Balancea posiciones y escalas cuando hay 2 o 3 actores para que nunca se encimen ni queden cargados a un solo lado.
     */
    function normalizeMultiActorSpecs(actoresRaw) {
        const list = (actoresRaw || []).map((a) => Object.assign({}, a));
        if (list.length === 2) {
            // Dos actores: encuadre simétrico izquierda / derecha sin solapamiento
            const isLegacyOverlap = list[0].pos && Math.abs(list[0].pos[0]) < 0.15;
            if (isLegacyOverlap || !list[0].pos) {
                list[0].pos = [-0.76, -0.46, 0.04];
                list[0].rotY = 0.22;
                list[0].scale = Math.min(Number(list[0].scale || 0.80), 0.78);
                list[1].pos = [0.84, -0.46, 0.06];
                list[1].rotY = -0.22;
                list[1].scale = Math.min(Number(list[1].scale || 0.80), 0.78);
            }
        } else if (list.length >= 3) {
            // Tres actores: triángulo de galería (principal centro-fondo, complementos frente-izq y frente-der)
            const isLegacyFlat = list[0].pos && Math.abs(list[0].pos[2]) < 0.10;
            if (isLegacyFlat || !list[0].pos) {
                list[0].pos = [0.0, -0.46, -0.34];
                list[0].rotY = 0.0;
                list[0].scale = Math.min(Number(list[0].scale || 0.78), 0.76);
                list[1].pos = [-0.94, -0.46, 0.42];
                list[1].rotY = 0.28;
                list[1].scale = Math.min(Number(list[1].scale || 0.64), 0.62);
                list[2].pos = [0.94, -0.46, 0.42];
                list[2].rotY = -0.28;
                list[2].scale = Math.min(Number(list[2].scale || 0.64), 0.62);
            }
        }
        return list;
    }

    /**
     * Entrada escalonada cinematográfica con GSAP 3 (y respaldo nativo en tick si no hay conexión al CDN).
     */
    function animateEntrance(entryNodes, registerUpdate) {
        if (!entryNodes || entryNodes.length === 0) return;
        const gsapRef = global.gsap;
        if (gsapRef && typeof gsapRef.fromTo === 'function') {
            entryNodes.forEach((node, idx) => {
                node.scale.setScalar(0.01);
                node.position.y = -0.24;
                gsapRef.to(node.scale, {
                    x: 1, y: 1, z: 1,
                    duration: idx === 0 ? 0.70 : 0.82,
                    delay: idx * 0.13,
                    ease: 'back.out(1.35)'
                });
                gsapRef.to(node.position, {
                    y: 0,
                    duration: idx === 0 ? 0.65 : 0.78,
                    delay: idx * 0.13,
                    ease: 'power3.out'
                });
            });
            return;
        }
        // Respaldo nativo sin dependencias externas
        const craft = global.ModularMaterialCraft;
        entryNodes.forEach((node) => { node.scale.setScalar(0.01); node.position.y = -0.24; });
        let done = false;
        registerUpdate((t) => {
            if (done) return;
            let allDone = true;
            entryNodes.forEach((node, idx) => {
                const localT = (t - idx * 0.13) / 0.75;
                if (localT < 1) allDone = false;
                const p = Math.max(0, Math.min(1, localT));
                const s = craft && craft.easeOutBack ? Math.max(0.01, craft.easeOutBack(p)) : (0.01 + p * 0.99);
                const e = craft && craft.easeOutCubic ? craft.easeOutCubic(p) : p;
                node.scale.setScalar(s);
                node.position.y = -0.24 * (1 - e);
            });
            if (allDone) done = true;
        });
    }

    function buildSceneFromJSON(configInput) {
        const THREE = getTHREE();
        if (!THREE) return null;

        const config = (configInput && typeof configInput === 'object') ? configInput : {};
        const tex = global.ModularProceduralTextures;
        const craft = global.ModularMaterialCraft;
        const catalog = global.ModularCatalog || {};

        const root = new THREE.Group();
        const updaters = [];
        const registerUpdate = (fn) => {
            if (typeof fn === 'function') updaters.push(fn);
        };

        // 1. Iluminación PBR de estudio con sombras suaves
        addStudioLighting(THREE, root, config.iluminacion || 'calida');

        // 2. Construir escena modular de alto detalle
        const tema = String(config.tema_catalogo || 'generico').trim();
        const coreo0 = config.coreografia_desde_cero;
        const escenaUnicaId = String(config.escena_unica_id || '').trim();
        let diorama;
        const entryNodes = [];

        if (config.es_portada && global.ModularPortadaAnimada && typeof global.ModularPortadaAnimada.buildPortadaAnimada === 'function') {
            // PORTADA CON TEXTO: Escenario súper animado y colorido con marquesina 3D viva y elementos del título
            const coverRoot = global.ModularPortadaAnimada.buildPortadaAnimada(THREE, tex, config, registerUpdate);
            diorama = new THREE.Group();
            const coverWrap = new THREE.Group();
            coverWrap.add(coverRoot);
            diorama.add(coverWrap);
            entryNodes.push(coverWrap);
        } else if (!config.es_portada && coreo0 && Array.isArray(coreo0.actores_3d) && coreo0.actores_3d.length > 0 && global.ModularActorLibrary) {
            diorama = new THREE.Group();
            const origEng = global.ModularOriginalityEngine;
            const palEfectiva = (origEng && typeof origEng.resolveArtisanPalette === 'function')
                ? origEng.resolveArtisanPalette(config)
                : config.paleta_visual;
            if (global.ModularUniqueBases && typeof global.ModularUniqueBases.buildUniqueBase === 'function') {
                const baseWrap = new THREE.Group();
                baseWrap.add(global.ModularUniqueBases.buildUniqueBase(THREE, tex, coreo0.base_tipo || config.base_tipo, palEfectiva));
                diorama.add(baseWrap);
                entryNodes.push(baseWrap);
            }
            const balancedSpecs = normalizeMultiActorSpecs(coreo0.actores_3d);
            balancedSpecs.forEach((spec) => {
                const built = global.ModularActorLibrary.createActor(THREE, tex, spec, palEfectiva);
                if (built && built.group) {
                    const actorWrap = new THREE.Group();
                    actorWrap.add(built.group);
                    diorama.add(actorWrap);
                    entryNodes.push(actorWrap);
                    if (typeof built.update === 'function') registerUpdate(built.update);
                }
            });
            // Agregar capa de micro-elementos temáticos de alto detalle fieles a la Idea Principal
            if (global.ModularThemeDetailProps && typeof global.ModularThemeDetailProps.buildThemeDetailProps === 'function') {
                const primSpec = balancedSpecs[0] || {};
                const nucleoMap = {
                    lente_investigacion: 'lupa_optica',
                    prisma_teoria_espectro: 'prisma_sintesis',
                    balanza_equilibrio_dual: 'balanza_clasica',
                    engranaje_planetario: 'engranajes_sincronizados',
                    matriz_datos_viva: 'histograma_barras',
                    helice_genoma_organica: 'microscopio_optico',
                    red_nodos_sinapsis: 'microfono_ondas',
                    orbe_cartografico_meridianos: 'brujula_temario',
                    volante_interrogante_problema: 'planteamiento_problema',
                    reloj_astrolabio_temporal: 'cronograma_reloj',
                    flor_loto_sintesis: 'resultados_trofeo_sintesis',
                    prensa_pergamino_academico: 'marco_teorico_biblioteca'
                };
                const tipoProps = (primSpec.tipo === 'escultura_desde_cero' && primSpec.plano_desde_cero)
                    ? (nucleoMap[primSpec.plano_desde_cero.nucleo_tematico] || 'prisma_sintesis')
                    : primSpec.tipo;
                const tiposAll = balancedSpecs.map((s) => (s.tipo === 'escultura_desde_cero' ? tipoProps : s.tipo));
                const propsGroup = global.ModularThemeDetailProps.buildThemeDetailProps(
                    THREE, tex, tipoProps, tiposAll, palEfectiva, registerUpdate, primSpec.frecuencia
                );
                if (propsGroup) {
                    const propsWrap = new THREE.Group();
                    propsWrap.add(propsGroup);
                    diorama.add(propsWrap);
                    entryNodes.push(propsWrap);
                }
            }
            // Escenografía cinética de autor única por diapositiva (vitrina, giroscopio, puente aéreo, pistones, engranajes, obeliscos, etc.)
            if (origEng && typeof origEng.buildKineticStaging === 'function') {
                const stagingGroup = origEng.buildKineticStaging(THREE, tex, config, palEfectiva, registerUpdate);
                if (stagingGroup) {
                    const stageWrap = new THREE.Group();
                    stageWrap.add(stagingGroup);
                    diorama.add(stageWrap);
                    entryNodes.push(stageWrap);
                }
            }
        } else if (global.ModularActorLibrary && typeof global.ModularActorLibrary.createActor === 'function') {
            diorama = new THREE.Group();
            const builtFallback = global.ModularActorLibrary.createActor(
                THREE, tex, { tipo: 'prisma_sintesis', pos: [0, -0.46, 0], scale: 1.0 }, config.paleta_visual
            );
            if (builtFallback && builtFallback.group) {
                diorama.add(builtFallback.group);
                entryNodes.push(builtFallback.group);
                if (typeof builtFallback.update === 'function') registerUpdate(builtFallback.update);
            }
        } else {
            diorama = new THREE.Group();
        }

        if (craft && typeof craft.enableShadows === 'function') {
            craft.enableShadows(diorama);
        }
        root.add(diorama);

        // 3. Entrada coreografiada escalonada (GSAP 3 + fallback nativo)
        animateEntrance(entryNodes, registerUpdate);

        // 4. Sin partículas de relleno
        addAmbientParticles(THREE, tex, root, config.particulas || 'ninguna', registerUpdate);

        // 5. Coreografía global diferenciada por diapositiva (6 estilos x 5 ritmos cinemáticos + ángulo de autor)
        const globalMicro = config.micro_movimiento_global !== false;
        if (globalMicro) {
            const estiloMov = (coreo0 && coreo0.estilo_movimiento) || 'levitacion_suave';
            const velG = (coreo0 && Number(coreo0.velocidad_global)) || 0.85;
            const adnCfg = (config && config.adn_originalidad) || {};
            const ritmoCin = String(adnCfg.ritmo_cinematico || 'fluido_armonico');
            const angBase = Number(adnCfg.angulo_escena || 0) * (config.es_portada ? 0.35 : 0.75);
            registerUpdate((t) => {
                // Curva temporal según ritmo cinemático para que cada variante se sienta con cadencia propia
                let phase = t;
                if (ritmoCin === 'impulso_relojero') {
                    // Pulso mecánico de relojería con pausas breves y micro-impulsos nítidos
                    phase = t + Math.sin(t * 2.4) * 0.18;
                } else if (ritmoCin === 'oleaje_organico') {
                    // Doble armónico suave tipo marea orgánica
                    phase = t + Math.sin(t * 0.75) * 0.32 + Math.cos(t * 1.5) * 0.08;
                } else if (ritmoCin === 'precision_escalonada') {
                    // Giro escalonado de plataforma expositiva con detenciones suaves
                    phase = Math.floor(t * 0.5) * 2.0 + Math.pow((t * 0.5) % 1, 2) * (3 - 2 * ((t * 0.5) % 1)) * 2.0;
                } else if (ritmoCin === 'orbital_cinematografico') {
                    // Cadencia cinematográfica amplia
                    phase = t * 1.08 + Math.sin(t * 0.45) * 0.22;
                }

                diorama.rotation.x = 0;
                diorama.rotation.z = 0;
                if (estiloMov === 'orbita_suave') {
                    diorama.rotation.y = angBase + Math.sin(phase * 0.34 * velG) * 0.34;
                    diorama.position.y = Math.sin(phase * 1.05) * 0.018;
                } else if (estiloMov === 'balanceo_pendular') {
                    diorama.rotation.z = Math.sin(phase * 0.95 * velG) * 0.045;
                    diorama.rotation.y = angBase + Math.cos(phase * 0.45) * 0.14;
                } else if (estiloMov === 'pulso_respiracion') {
                    const s = 1.0 + Math.sin(phase * 1.25 * velG) * 0.024;
                    diorama.scale.set(s, s, s);
                    diorama.rotation.y = angBase + Math.sin(phase * 0.42) * 0.14;
                } else if (estiloMov === 'barrido_panoramico') {
                    diorama.rotation.y = angBase + Math.sin(phase * 0.55 * velG) * 0.24;
                    diorama.position.x = Math.sin(phase * 0.55 * velG) * 0.032;
                } else if (estiloMov === 'inclinacion_orbital') {
                    diorama.rotation.x = Math.sin(phase * 0.82 * velG) * 0.042;
                    diorama.rotation.y = angBase + Math.cos(phase * 0.45 * velG) * 0.18;
                } else {
                    diorama.position.y = Math.sin(phase * 0.90 * velG) * 0.022;
                    diorama.rotation.y = angBase + Math.sin(phase * 0.38) * 0.12;
                }

                // Acento extra del ritmo orbital cinematográfico (sutil figura-8 en X/Z)
                if (ritmoCin === 'orbital_cinematografico') {
                    diorama.rotation.x += Math.sin(t * 0.62) * 0.018;
                }
            });
        }

        const clock = new THREE.Clock();

        return {
            group: root,
            update(elapsedTime, delta) {
                const t = typeof elapsedTime === 'number' ? elapsedTime : clock.getElapsedTime();
                const dt = typeof delta === 'number' ? delta : clock.getDelta();
                for (let i = 0; i < updaters.length; i++) {
                    try {
                        updaters[i](t, dt);
                    } catch (e) {}
                }
            },
            dispose() {
                if (global.gsap && typeof global.gsap.killTweensOf === 'function') {
                    entryNodes.forEach((n) => {
                        global.gsap.killTweensOf(n.scale);
                        global.gsap.killTweensOf(n.position);
                    });
                }
                root.traverse((obj) => {
                    if (obj.geometry && typeof obj.geometry.dispose === 'function') obj.geometry.dispose();
                    if (obj.material) {
                        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
                        mats.forEach((m) => {
                            if (m && typeof m.dispose === 'function') m.dispose();
                        });
                    }
                });
            }
        };
    }

    // Configurar renderer de A-Frame/Three.js con ACESFilmicToneMapping + PCFSoftShadowMap + PMREM Studio Softbox 4 paneles
    function configureRendererPBR(sceneEl) {
        const THREE = getTHREE();
        if (!THREE || !sceneEl || !sceneEl.renderer) return;
        try {
            const renderer = sceneEl.renderer;
            if (typeof THREE.ACESFilmicToneMapping !== 'undefined') {
                renderer.toneMapping = THREE.ACESFilmicToneMapping;
                renderer.toneMappingExposure = 1.20;
            }
            if (renderer.shadowMap && typeof THREE.PCFSoftShadowMap !== 'undefined') {
                renderer.shadowMap.enabled = true;
                renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            }
            if (sceneEl.object3D && !sceneEl.object3D.environment && typeof THREE.PMREMGenerator === 'function') {
                const pmrem = new THREE.PMREMGenerator(renderer);
                const envScene = new THREE.Scene();
                envScene.background = new THREE.Color(0x1b273d);
                const topPanel = new THREE.Mesh(
                    new THREE.PlaneGeometry(16, 16),
                    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
                );
                topPanel.position.set(0, 6.5, 0);
                topPanel.rotation.x = Math.PI / 2;
                const warmStrip = new THREE.Mesh(
                    new THREE.PlaneGeometry(11, 5),
                    new THREE.MeshBasicMaterial({ color: 0xffe6b8, side: THREE.DoubleSide })
                );
                warmStrip.position.set(6.5, 2.2, 4.2);
                warmStrip.lookAt(0, 0, 0);
                const coolStrip = new THREE.Mesh(
                    new THREE.PlaneGeometry(11, 5),
                    new THREE.MeshBasicMaterial({ color: 0xbae6fd, side: THREE.DoubleSide })
                );
                coolStrip.position.set(-6.5, 2.2, -4.0);
                coolStrip.lookAt(0, 0, 0);
                const frontBounce = new THREE.Mesh(
                    new THREE.PlaneGeometry(10, 4),
                    new THREE.MeshBasicMaterial({ color: 0xf1f5f9, side: THREE.DoubleSide })
                );
                frontBounce.position.set(0, 1.5, 7.0);
                frontBounce.lookAt(0, 0, 0);
                envScene.add(topPanel, warmStrip, coolStrip, frontBounce);
                sceneEl.object3D.environment = pmrem.fromScene(envScene, 0.04).texture;
                pmrem.dispose();
            }
        } catch (e) {}
    }

    // Registro del componente A-Frame 'modular-three-scene'
    if (global.AFRAME && !global.AFRAME.components['modular-three-scene']) {
        global.AFRAME.registerComponent('modular-three-scene', {
            schema: {
                configB64: { type: 'string', default: '' }
            },
            init: function () {
                this.controller = null;
                this.elapsed = 0;
                const sceneEl = this.el.sceneEl;
                if (sceneEl) {
                    if (sceneEl.hasLoaded) {
                        configureRendererPBR(sceneEl);
                    } else {
                        sceneEl.addEventListener('renderstart', () => configureRendererPBR(sceneEl), { once: true });
                    }
                }
                const cfg = decodeConfigBase64(this.data.configB64) || {
                    tema_catalogo: 'estudio_clasico',
                    iluminacion: 'calida',
                    particulas: 'ninguna',
                    micro_movimiento_global: true
                };
                this.controller = buildSceneFromJSON(cfg);
                if (this.controller && this.controller.group) {
                    this.el.setObject3D('mesh', this.controller.group);
                }
            },
            tick: function (time, timeDelta) {
                if (!this.controller) return;
                const dt = Math.min(0.1, (timeDelta || 16) / 1000);
                this.elapsed += dt;
                this.controller.update(this.elapsed, dt);
            },
            remove: function () {
                if (this.controller) {
                    this.controller.dispose();
                    this.controller = null;
                }
                this.el.removeObject3D('mesh');
            }
        });
    }

    global.ModularSceneBuilder = {
        buildSceneFromJSON,
        decodeConfigBase64,
        configureRendererPBR
    };
})(window);
