/**
 * sceneBuilder.js
 * ============================================================================
 * Arquitectura Modular JSON + Catálogo 3D PBR en Three.js (Opción A).
 * - Lee el JSON estructurado emitido por Python (es_portada, idea_principal,
 *   tema_catalogo, iluminacion, objeto_principal, objetos_secundarios,
 *   particulas, micro_movimiento_global).
 * - Configura ACESFilmicToneMapping + PCFSoftShadowMap manteniendo alpha: true
 *   para transparencia WebAR (cámara visible detrás de los objetos 3D).
 * - Instancia el módulo correspondiente de window.ModularCatalog (con fallback
 *   automático a 'generico' si el tema no está registrado).
 * - Administra partículas orgánicas (polvo_iluminado, vapor, chispas) y el
 *   bucle update(elapsedTime, delta) en TODOS los elementos.
 * - Registra el componente A-Frame 'modular-three-scene' para funcionar sin
 *   romper MindAR (.mind) ni las vistas previas de programacion.html.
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

    function addStudioLighting(THREE, root, iluminacion) {
        const lightRig = new THREE.Group();
        if (iluminacion === 'calida') {
            lightRig.add(new THREE.AmbientLight(0xfff1db, 0.72));
            lightRig.add(new THREE.HemisphereLight(0xffe4b5, 0x1e140c, 0.85));
            const key = new THREE.DirectionalLight(0xffdfad, 1.55);
            key.position.set(2.8, 4.5, 3.6);
            key.castShadow = true;
            lightRig.add(key);
            const rim = new THREE.PointLight(0xffa94d, 0.95, 10);
            rim.position.set(-2.6, 2.2, -2.2);
            lightRig.add(rim);
        } else if (iluminacion === 'fria') {
            lightRig.add(new THREE.AmbientLight(0xdbeafe, 0.78));
            lightRig.add(new THREE.HemisphereLight(0x7dd3fc, 0x0f172a, 0.90));
            const key = new THREE.DirectionalLight(0xf0f9ff, 1.65);
            key.position.set(3.0, 4.8, 4.0);
            key.castShadow = true;
            lightRig.add(key);
            const rim = new THREE.PointLight(0x38bdf8, 1.1, 10);
            rim.position.set(-2.8, 2.4, -2.4);
            lightRig.add(rim);
        } else {
            lightRig.add(new THREE.AmbientLight(0xf1f5f9, 0.80));
            lightRig.add(new THREE.HemisphereLight(0xe2e8f0, 0x1e293b, 0.85));
            const key = new THREE.DirectionalLight(0xffffff, 1.55);
            key.position.set(2.6, 4.6, 3.8);
            key.castShadow = true;
            lightRig.add(key);
            const rim = new THREE.PointLight(0xfbbf24, 0.85, 10);
            rim.position.set(-2.5, 2.2, -2.0);
            lightRig.add(rim);
        }
        root.add(lightRig);
    }

    function addAmbientParticles(THREE, tex, root, tipoParticulas, registerUpdate) {
        if (!tipoParticulas || tipoParticulas === 'ninguna') return;
        const count = tipoParticulas === 'chispas' ? 38 : 30;
        const positions = new Float32Array(count * 3);
        const seeds = [];
        for (let i = 0; i < count; i++) {
            const x = (Math.random() - 0.5) * 3.1;
            const y = -0.35 + Math.random() * 1.85;
            const z = (Math.random() - 0.5) * 1.9;
            positions[i * 3] = x;
            positions[i * 3 + 1] = y;
            positions[i * 3 + 2] = z;
            seeds.push({ x, y, z, phase: Math.random() * Math.PI * 2, speed: 0.25 + Math.random() * 0.45 });
        }
        const geom = new THREE.BufferGeometry();
        geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const colMap = {
            polvo_iluminado: 0xffe4a8,
            vapor: 0xbae6fd,
            chispas: 0x38bdf8
        };
        const mat = new THREE.PointsMaterial({
            color: colMap[tipoParticulas] || 0xffe4a8,
            map: tex.createSoftGlowTexture('#ffffff', 'rgba(255,255,255,0)'),
            size: tipoParticulas === 'vapor' ? 0.16 : 0.09,
            transparent: true,
            opacity: tipoParticulas === 'vapor' ? 0.52 : 0.78,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        const points = new THREE.Points(geom, mat);
        root.add(points);

        registerUpdate((t) => {
            const attr = geom.attributes.position;
            for (let i = 0; i < count; i++) {
                const s = seeds[i];
                const driftY = tipoParticulas === 'polvo_iluminado'
                    ? s.y + Math.sin(t * s.speed + s.phase) * 0.16
                    : -0.35 + ((s.y + 0.35 + t * s.speed * 0.55) % 1.9);
                const driftX = s.x + Math.sin(t * 0.7 + s.phase) * 0.10;
                attr.setXYZ(i, driftX, driftY, s.z);
            }
            attr.needsUpdate = true;
        });
    }

    function buildSceneFromJSON(configInput) {
        const THREE = getTHREE();
        if (!THREE) return null;

        const config = (configInput && typeof configInput === 'object') ? configInput : {};
        const tex = global.ModularProceduralTextures;
        const catalog = global.ModularCatalog || {};

        const root = new THREE.Group();
        const updaters = [];
        const registerUpdate = (fn) => {
            if (typeof fn === 'function') updaters.push(fn);
        };

        // 1. Iluminación PBR realista según JSON (calida | fria | neutra)
        addStudioLighting(THREE, root, config.iluminacion || 'calida');

        // 2. Construir escena DESDE CERO a partir de coreografia_desde_cero (actores PBR + base única + coreografía propia)
        const tema = String(config.tema_catalogo || 'generico').trim();
        const coreo0 = config.coreografia_desde_cero;
        const escenaUnicaId = String(config.escena_unica_id || '').trim();
        let diorama;

        if (!config.es_portada && coreo0 && Array.isArray(coreo0.actores_3d) && coreo0.actores_3d.length > 0 && global.ModularActorLibrary) {
            diorama = new THREE.Group();
            if (global.ModularUniqueBases && typeof global.ModularUniqueBases.buildUniqueBase === 'function') {
                diorama.add(global.ModularUniqueBases.buildUniqueBase(THREE, tex, coreo0.base_tipo || config.base_tipo, config.paleta_visual));
            }
            coreo0.actores_3d.forEach((spec) => {
                const built = global.ModularActorLibrary.createActor(THREE, tex, spec, config.paleta_visual);
                if (built && built.group) {
                    diorama.add(built.group);
                    if (typeof built.update === 'function') registerUpdate(built.update);
                }
            });
        } else if (escenaUnicaId && escenaUnicaId !== 'estudio_clasico_portada' && global.ModularUniqueScenes && typeof global.ModularUniqueScenes.buildUniqueScene === 'function') {
            diorama = global.ModularUniqueScenes.buildUniqueScene(THREE, tex, config, registerUpdate);
        } else {
            const builderFn = catalog[tema] || catalog.generico;
            diorama = builderFn ? builderFn(THREE, tex, config, registerUpdate) : new THREE.Group();
        }
        root.add(diorama);

        // 3. Partículas ambientales suaves compatibles con fondo transparente WebAR
        addAmbientParticles(THREE, tex, root, config.particulas || 'polvo_iluminado', registerUpdate);

        // 4. Coreografía global diferenciada por diapositiva (para que no se muevan igual)
        const globalMicro = config.micro_movimiento_global !== false;
        if (globalMicro) {
            const estiloMov = (coreo0 && coreo0.estilo_movimiento) || 'levitacion_suave';
            const velG = (coreo0 && Number(coreo0.velocidad_global)) || 0.85;
            registerUpdate((t) => {
                if (estiloMov === 'orbita_suave') {
                    diorama.rotation.y = t * 0.28 * velG;
                    diorama.position.y = Math.sin(t * 1.1) * 0.022;
                } else if (estiloMov === 'balanceo_pendular') {
                    diorama.rotation.z = Math.sin(t * 1.15 * velG) * 0.065;
                    diorama.rotation.y = Math.cos(t * 0.55) * 0.14;
                } else if (estiloMov === 'pulso_respiracion') {
                    const s = 1.0 + Math.sin(t * 1.45 * velG) * 0.032;
                    diorama.scale.set(s, s, s);
                    diorama.rotation.y = Math.sin(t * 0.45) * 0.12;
                } else if (estiloMov === 'barrido_panoramico') {
                    diorama.rotation.y = Math.sin(t * 0.65 * velG) * 0.26;
                    diorama.position.x = Math.sin(t * 0.65 * velG) * 0.04;
                } else if (estiloMov === 'inclinacion_orbital') {
                    diorama.rotation.x = Math.sin(t * 0.9 * velG) * 0.055;
                    diorama.rotation.y = Math.cos(t * 0.5 * velG) * 0.18;
                } else {
                    diorama.position.y = Math.sin(t * 0.95 * velG) * 0.030;
                    diorama.rotation.y = Math.sin(t * 0.42) * 0.12;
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

    // Configurar renderer de A-Frame/Three.js con ACESFilmicToneMapping + PCFSoftShadowMap preservando alpha: true
    function configureRendererPBR(sceneEl) {
        const THREE = getTHREE();
        if (!THREE || !sceneEl || !sceneEl.renderer) return;
        try {
            const renderer = sceneEl.renderer;
            if (typeof THREE.ACESFilmicToneMapping !== 'undefined') {
                renderer.toneMapping = THREE.ACESFilmicToneMapping;
                renderer.toneMappingExposure = 1.15;
            }
            if (renderer.shadowMap && typeof THREE.PCFSoftShadowMap !== 'undefined') {
                renderer.shadowMap.enabled = true;
                renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            }
        } catch (e) {}
    }

    // Registro del componente A-Frame 'modular-three-scene' para camara.html y programacion.html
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
                    particulas: 'polvo_iluminado',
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
