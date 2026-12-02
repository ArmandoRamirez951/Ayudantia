document.addEventListener("DOMContentLoaded", () => {
    const sceneEl = document.querySelector('a-scene');
    const uiContainer = document.getElementById('ui-container');
    const scannerText = document.querySelector('.scanner-text');
    const arContent = document.getElementById('ar-content');
    const finishedMsg = document.getElementById('finished-msg');

    // Combina múltiples archivos .mind (formato MsgPack v2 de MindAR) en un solo Blob multi-target
    // devolviendo { url, listaValida } para garantizar alineación estricta 1-a-1 entre targetIndex y dataList.
    async function construirUrlMindMultiTarget(listaDiapositivas) {
        if (!Array.isArray(listaDiapositivas) || listaDiapositivas.length === 0) {
            return { url: '', listaValida: [] };
        }
        if (listaDiapositivas.length === 1) {
            return {
                url: listaDiapositivas[0].mindFile + '?t=' + Date.now(),
                listaValida: [listaDiapositivas[0]]
            };
        }

        const payloadChunks = [];
        const listaValida = [];
        let totalTargets = 0;

        for (const item of listaDiapositivas) {
            if (!item || !item.mindFile) continue;
            try {
                const res = await fetch(item.mindFile + '?t=' + Date.now(), { cache: 'no-store' });
                if (!res.ok) {
                    console.warn("Omitiendo target por error HTTP al cargar .mind:", item.mindFile, res.status);
                    continue;
                }
                const arrayBuf = await res.arrayBuffer();
                const bytes = new Uint8Array(arrayBuf);

                // Cabecera estándar MsgPack de MindAR v2:
                // 82 a1 76 02 a8 64 61 74 61 4c 69 73 74 [arrayHeader]
                if (
                    bytes.length > 14 &&
                    bytes[0] === 0x82 &&
                    bytes[1] === 0xa1 &&
                    bytes[2] === 0x76 &&
                    bytes[4] === 0xa8
                ) {
                    const arrHeader = bytes[13];
                    let countInFile = 1;
                    let offset = 14;

                    if ((arrHeader & 0xf0) === 0x90) {
                        countInFile = arrHeader & 0x0f;
                        offset = 14;
                    } else if (arrHeader === 0xdc && bytes.length > 16) {
                        countInFile = (bytes[14] << 8) | bytes[15];
                        offset = 16;
                    }

                    // Aceptar archivos válidos de 1 target para mantener correspondencia exacta 1-a-1 con targetIndex
                    if (countInFile === 1) {
                        payloadChunks.push(bytes.subarray(offset));
                        listaValida.push(item);
                        totalTargets += 1;
                    } else {
                        console.warn("Omitiendo .mind con cantidad inesperada de targets:", item.mindFile, countInFile);
                    }
                } else {
                    console.warn("Omitiendo .mind con cabecera inválida:", item.mindFile);
                }
            } catch (e) {
                console.warn("No se pudo cargar el archivo .mind:", item.mindFile, e);
            }
        }

        if (totalTargets === 0 || payloadChunks.length === 0) {
            return {
                url: listaDiapositivas[0].mindFile + '?t=' + Date.now(),
                listaValida: [listaDiapositivas[0]]
            };
        }

        // Construir cabecera MsgPack para totalTargets elementos en dataList
        const baseHeader = [0x82, 0xa1, 0x76, 0x02, 0xa8, 0x64, 0x61, 0x74, 0x61, 0x4c, 0x69, 0x73, 0x74];
        let arrayHeaderBytes;
        if (totalTargets <= 15) {
            arrayHeaderBytes = new Uint8Array([0x90 | totalTargets]);
        } else {
            arrayHeaderBytes = new Uint8Array([0xdc, (totalTargets >> 8) & 0xff, totalTargets & 0xff]);
        }

        const combinedParts = [new Uint8Array(baseHeader), arrayHeaderBytes, ...payloadChunks];
        const blob = new Blob(combinedParts, { type: 'application/octet-stream' });
        return { url: URL.createObjectURL(blob), listaValida };
    }

    let firmaCatalogoActual = '';
    let firmaTargetsMindActual = '';
    let urlBlobMindActual = null;
    let recargandoTargets = false;
    let recargaPendiente = false;

    function calcularFirmaCatalogo(lista) {
        return JSON.stringify(
            lista.map(d => ({
                id: d.id,
                mindFile: d.mindFile,
                fecha: d.fechaActualizacion || d.fechaCreacion || '',
                len: (d.codigoAnimacion || '').length
            }))
        );
    }

    function calcularFirmaTargetsMind(lista) {
        return JSON.stringify(
            lista.map(d => ({
                id: d.id,
                mindFile: d.mindFile
            }))
        );
    }

    // Libera recursos WebGL / Three.js (geometrías, materiales y texturas) de un nodo target antes de reemplazarlo o al eliminarlo
    function liberarMemoriaRecursosThreeTarget(targetEl) {
        if (!targetEl || !targetEl.object3D) return;
        try {
            targetEl.object3D.traverse((obj) => {
                if (obj.geometry && typeof obj.geometry.dispose === 'function') {
                    obj.geometry.dispose();
                }
                if (obj.material) {
                    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
                    mats.forEach((m) => {
                        if (!m) return;
                        if (m.map && typeof m.map.dispose === 'function') m.map.dispose();
                        if (m.emissiveMap && typeof m.emissiveMap.dispose === 'function') m.emissiveMap.dispose();
                        if (typeof m.dispose === 'function') m.dispose();
                    });
                }
            });
        } catch (e) {}
    }

    function cambiarVisibilidadHijosTarget(targetEl, visible) {
        if (!targetEl) return;
        const mostrar = Boolean(visible);
        const estadoPrevio = targetEl.getAttribute('data-target-active') === '1';
        targetEl.setAttribute('data-target-active', mostrar ? '1' : '0');

        const hijos = targetEl.children;
        for (let i = 0; i < hijos.length; i++) {
            const hijo = hijos[i];
            if (hijo.object3D) {
                hijo.object3D.visible = mostrar;
            }
            hijo.setAttribute('visible', mostrar ? 'true' : 'false');
        }

        // Pausar o reanudar componentes de animación internos cuando cambia de marcador para ahorrar CPU/GPU
        if (estadoPrevio !== mostrar) {
            const nodosAnimados = targetEl.querySelectorAll('[animation]');
            for (let j = 0; j < nodosAnimados.length; j++) {
                const nodo = nodosAnimados[j];
                try {
                    if (mostrar && typeof nodo.play === 'function') {
                        nodo.play();
                    } else if (!mostrar && typeof nodo.pause === 'function') {
                        nodo.pause();
                    }
                } catch (e) {}
            }
        }
    }

    // Determina si un registro de diapositiva está marcado como portada (es_portada: true / false)
    function resolverEsPortadaDiapositiva(diapoObj, targetIndex) {
        if (diapoObj && typeof diapoObj.es_portada === 'boolean') return diapoObj.es_portada;
        if (diapoObj && typeof diapoObj.esPortada === 'boolean') return diapoObj.esPortada;
        if (diapoObj && diapoObj.pythonCoreografia && typeof diapoObj.pythonCoreografia.es_portada === 'boolean') {
            return diapoObj.pythonCoreografia.es_portada;
        }
        if (diapoObj && diapoObj.pythonCoreografia && typeof diapoObj.pythonCoreografia.esPortada === 'boolean') {
            return diapoObj.pythonCoreografia.esPortada;
        }
        return Number(targetIndex) === 0;
    }

    // Regla estricta Portada vs. Contenido en el visor WebAR:
    // Únicamente cuando esPortada === true se permiten componentes de texto (<a-text>, text="...").
    // Cuando esPortada === false, elimina todo componente de texto y proyecta 100% elementos visuales animados.
    function purgarTextoSegunBanderaPortada(codigoHtml, esPortada) {
        if (esPortada === true) {
            return String(codigoHtml || '');
        }
        return String(codigoHtml || '')
            .replace(/<a-text\b[\s\S]*?<\/a-text>/gi, '')
            .replace(/<a-text\b[^>]*\/\s*>/gi, '')
            .replace(/\s+text="[^"]*"/gi, '');
    }

    // Aísla los IDs internos y metadatos de la animación de cada diapositiva por su targetIndex
    // e inyecta dinámicamente los fragmentos/texturas de pythonCoreografia si el código base aún no los incluye.
    function aislarCodigoPorTargetIndex(codigoHtml, targetIndex, diapoId, pythonCoreografia = null, esPortada = false) {
        let codigo = String(codigoHtml || '');
        if (
            pythonCoreografia &&
            pythonCoreografia.fragmentosAFrame &&
            pythonCoreografia.fragmentosAFrame.panelHolograficoPythonHtml &&
            !codigo.includes('ar-python-hologram-panel')
        ) {
            const cierreIdx = codigo.lastIndexOf('</a-entity>');
            if (cierreIdx !== -1) {
                codigo =
                    codigo.slice(0, cierreIdx) +
                    '\n' +
                    pythonCoreografia.fragmentosAFrame.panelHolograficoPythonHtml +
                    '\n' +
                    codigo.slice(cierreIdx);
            }
        }
        // Aplicar regla estricta: Cero Texto cuando esPortada === false
        codigo = purgarTextoSegunBanderaPortada(codigo, esPortada);

        const sufijo = `_target_${targetIndex}_${String(diapoId || targetIndex).replace(/[^a-zA-Z0-9]/g, '')}`;
        return codigo.replace(/\bid="([^"]+)"/g, (match, idVal) => {
            return `id="${idVal}${sufijo}" data-isolated-target="${targetIndex}"`;
        });
    }

    function aplicarEntidadesTargetEnEscena(lista) {
        // 1. Primera diapositiva en #ar-content (targetIndex: 0)
        // IMPORTANTE: Nunca llamar arContent.setAttribute('visible', 'false') sobre el contenedor mindar-image-target,
        // porque MindAR utiliza el.object3D.visible internamente para emitir targetFound / targetLost.
        const primeraDiapo = lista[0];
        if (arContent && primeraDiapo && primeraDiapo.codigoAnimacion) {
            const esPortada0 = resolverEsPortadaDiapositiva(primeraDiapo, 0);
            const firmaPy0 = primeraDiapo.pythonCoreografia ? (primeraDiapo.pythonCoreografia.firma || 'py') : '';
            const firmaNueva0 = `${primeraDiapo.id || '0'}_${(primeraDiapo.codigoAnimacion || '').length}_${firmaPy0}_${esPortada0}`;
            if (arContent.getAttribute('data-instance-hash') !== firmaNueva0) {
                liberarMemoriaRecursosThreeTarget(arContent);
                arContent.setAttribute('data-target-index', '0');
                arContent.setAttribute('data-slide-id', String(primeraDiapo.id || '0'));
                arContent.setAttribute('data-hue-offset', '0');
                arContent.setAttribute('data-es-portada', esPortada0 ? 'true' : 'false');
                arContent.setAttribute('data-zero-text', esPortada0 ? 'false' : 'true');
                arContent.setAttribute('data-instance-hash', firmaNueva0);
                if (primeraDiapo.pythonCoreografia) {
                    arContent.setAttribute('data-python-engine', primeraDiapo.pythonCoreografia.motor || 'PythonHybridWebAR_v2_ZeroTextInternal');
                }
                arContent.innerHTML = aislarCodigoPorTargetIndex(
                    primeraDiapo.codigoAnimacion,
                    0,
                    primeraDiapo.id,
                    primeraDiapo.pythonCoreografia,
                    esPortada0
                );
                if (!esPortada0) {
                    arContent.querySelectorAll('a-text, [text]').forEach((nodoTexto) => nodoTexto.remove());
                }
            }
            cambiarVisibilidadHijosTarget(arContent, false);
        }

        // 2. Diapositivas adicionales (targetIndex: 1, 2, 3, ...) con instancia y configuración 100% aislada
        for (let i = 1; i < lista.length; i++) {
            const diapoExtra = lista[i];
            const esPortadaI = resolverEsPortadaDiapositiva(diapoExtra, i);
            let extraEntity = document.getElementById(`ar-content-${i}`);
            if (!extraEntity) {
                extraEntity = document.createElement('a-entity');
                extraEntity.setAttribute('id', `ar-content-${i}`);
                extraEntity.setAttribute('mindar-image-target', `targetIndex: ${i}`);
                sceneEl.appendChild(extraEntity);
            }
            const firmaPyI = diapoExtra.pythonCoreografia ? (diapoExtra.pythonCoreografia.firma || 'py') : '';
            const firmaNuevaI = `${diapoExtra.id || i}_${(diapoExtra.codigoAnimacion || '').length}_${firmaPyI}_${esPortadaI}`;
            if (extraEntity.getAttribute('data-instance-hash') !== firmaNuevaI) {
                liberarMemoriaRecursosThreeTarget(extraEntity);
                extraEntity.setAttribute('data-target-index', String(i));
                extraEntity.setAttribute('data-slide-id', String(diapoExtra.id || i));
                extraEntity.setAttribute('data-hue-offset', String((i * 73) % 360));
                extraEntity.setAttribute('data-es-portada', esPortadaI ? 'true' : 'false');
                extraEntity.setAttribute('data-zero-text', esPortadaI ? 'false' : 'true');
                extraEntity.setAttribute('data-instance-hash', firmaNuevaI);
                if (diapoExtra.pythonCoreografia) {
                    extraEntity.setAttribute('data-python-engine', diapoExtra.pythonCoreografia.motor || 'PythonHybridWebAR_v2_ZeroTextInternal');
                }
                extraEntity.innerHTML = aislarCodigoPorTargetIndex(
                    diapoExtra.codigoAnimacion,
                    i,
                    diapoExtra.id,
                    diapoExtra.pythonCoreografia,
                    esPortadaI
                );
                if (!esPortadaI) {
                    extraEntity.querySelectorAll('a-text, [text]').forEach((nodoTexto) => nodoTexto.remove());
                }
            }
            cambiarVisibilidadHijosTarget(extraEntity, false);
        }

        // 3. Limpiar entidades sobrantes y liberar su memoria Three.js si se eliminó alguna diapositiva
        const todosTargets = sceneEl.querySelectorAll('[mindar-image-target]');
        todosTargets.forEach((el) => {
            if (el.id && el.id.startsWith('ar-content-')) {
                const idx = parseInt(el.id.replace('ar-content-', ''), 10);
                if (!isNaN(idx) && idx >= lista.length) {
                    liberarMemoriaRecursosThreeTarget(el);
                    el.remove();
                }
            }
        });

        // 4. Purgar únicamente referencias cuyo elemento DOM (item.el.el) ya no esté conectado al documento
        // NOTA: En mindar-image-system, item.el es la instancia del componente mindar-image-target y item.el.el es el nodo DOM <a-entity>
        const mindarSystem = sceneEl.systems && sceneEl.systems['mindar-image-system'];
        if (mindarSystem && Array.isArray(mindarSystem.anchorEntities)) {
            mindarSystem.anchorEntities = mindarSystem.anchorEntities.filter(
                item => item && item.el && item.el.el && item.el.el.isConnected
            );
        }
    }

    function iniciarMindARConTarget(targetSrcUrl, esActualizacionEnVivo = false) {
        const arrancar = async () => {
            try {
                const mindarSystem = sceneEl.systems && sceneEl.systems['mindar-image-system'];
                if (
                    esActualizacionEnVivo &&
                    mindarSystem &&
                    mindarSystem.controller &&
                    mindarSystem.video &&
                    mindarSystem.video.srcObject
                ) {
                    try {
                        mindarSystem.stop();
                    } catch (eStop) {
                        console.warn("Aviso al detener MindAR para actualizar targets:", eStop);
                    }
                }

                sceneEl.setAttribute(
                    'mindar-image',
                    `imageTargetSrc: ${targetSrcUrl}; autoStart: false; uiScanning: no; uiLoading: no; warmupTolerance: 2; missTolerance: 8;`
                );

                if (mindarSystem) {
                    mindarSystem.imageTargetSrc = targetSrcUrl;
                    setTimeout(() => {
                        try {
                            mindarSystem.start();
                        } catch (errStart) {
                            console.error("Error al iniciar MindAR:", errStart);
                        }
                    }, 150);
                }
            } catch (e) {
                console.error("Error configurando MindAR:", e);
            }
        };

        if (sceneEl.hasLoaded) {
            arrancar();
        } else {
            sceneEl.addEventListener('loaded', arrancar, { once: true });
        }
    }

    // Carga o actualiza en caliente todas las diapositivas desde diapositivas.json sin requerir recarga manual
    async function sincronizarCatalogoDiapositivas(esActualizacionEnVivo = false) {
        if (recargandoTargets) {
            recargaPendiente = true;
            return;
        }
        recargandoTargets = true;
        try {
            const response = await fetch('diapositivas.json?t=' + Date.now(), { cache: 'no-store' });
            const data = await response.json();
            const lista = (data && Array.isArray(data.diapositivas))
                ? data.diapositivas.filter(d => d && d.mindFile && d.codigoAnimacion)
                : [];

            const nuevaFirma = calcularFirmaCatalogo(lista);
            if (esActualizacionEnVivo && nuevaFirma === firmaCatalogoActual) {
                return;
            }
            const nuevaFirmaTargets = calcularFirmaTargetsMind(lista);
            const cambiaronTargetsMind = !esActualizacionEnVivo || (nuevaFirmaTargets !== firmaTargetsMindActual);

            firmaCatalogoActual = nuevaFirma;
            firmaTargetsMindActual = nuevaFirmaTargets;

            if (lista.length === 0) {
                console.warn("No hay diapositivas registradas en diapositivas.json");
                if (scannerText) {
                    scannerText.innerHTML = `
                        <h2>📷 Sin Diapositivas Activas</h2>
                        <p>Crea una diapositiva con su archivo .mind desde el panel de administración</p>
                    `;
                }
                return;
            }

            let listaActiva = lista;
            if (cambiaronTargetsMind) {
                const prevBlobUrl = urlBlobMindActual;
                const { url: targetUrl, listaValida } = await construirUrlMindMultiTarget(lista);
                listaActiva = (Array.isArray(listaValida) && listaValida.length > 0) ? listaValida : lista;
                aplicarEntidadesTargetEnEscena(listaActiva);
                urlBlobMindActual = targetUrl;
                iniciarMindARConTarget(targetUrl, esActualizacionEnVivo);
                if (prevBlobUrl && prevBlobUrl.startsWith('blob:')) {
                    setTimeout(() => {
                        try { URL.revokeObjectURL(prevBlobUrl); } catch (e) {}
                    }, 1500);
                }
            } else {
                aplicarEntidadesTargetEnEscena(listaActiva);
            }

            if (scannerText && esActualizacionEnVivo) {
                scannerText.innerHTML = `
                    <h2>📷 Escanea la Diapositiva</h2>
                    <p>Catálogo actualizado (${listaActiva.length} diapositiva(s) activas)</p>
                `;
            }

            console.log(`Animaciones 3D sincronizadas (${listaActiva.length} diapositiva(s))`);
        } catch (err) {
            console.error("Error sincronizando diapositivas.json:", err);
        } finally {
            recargandoTargets = false;
            if (recargaPendiente) {
                recargaPendiente = false;
                sincronizarCatalogoDiapositivas(true);
            }
        }
    }

    // Carga inicial al abrir camara.html
    sincronizarCatalogoDiapositivas(false);

    // Escuchar notificaciones inmediatas cuando se implementa una nueva diapositiva desde programacion.html
    if (typeof BroadcastChannel !== 'undefined') {
        try {
            const canalSync = new BroadcastChannel('ayudantia_ar_sync');
            canalSync.onmessage = (ev) => {
                if (ev && ev.data && ev.data.tipo === 'CATALOGO_ACTUALIZADO') {
                    sincronizarCatalogoDiapositivas(true);
                }
            };
        } catch (e) {}
    }

    window.addEventListener('storage', (ev) => {
        if (ev.key === 'ayudantia_ar_last_update') {
            sincronizarCatalogoDiapositivas(true);
        }
    });

    // Verificación periódica ligera para dispositivos móviles en red local
    setInterval(() => {
        if (!document.hidden) {
            sincronizarCatalogoDiapositivas(true);
        }
    }, 4500);

    // =========================================================================
    // ENFOQUE EN EL CUADRO GUÍA (.scanner-frame) Y ZOOM MÓVIL REAL EN MINDAR
    // =========================================================================
    const scannerFrame = document.getElementById('scanner-guide-frame') || document.querySelector('.scanner-frame');
    const scannerFocusBadge = document.getElementById('scanner-focus-badge');
    let targetDetectadoActual = null;
    let animacionMostradaEnCuadro = false;

    function obtenerThreeCameraActiva() {
        const aCam = document.querySelector('a-camera');
        if (aCam && typeof aCam.getObject3D === 'function') {
            const camObj = aCam.getObject3D('camera');
            if (camObj) return camObj;
        }
        return sceneEl && sceneEl.camera ? sceneEl.camera : null;
    }

    // Verifica que la cámara enfoque más o menos exacto la diapositiva dentro del cuadro guía (.scanner-frame)
    // Evalúa: 1) Centrado en el recuadro, 2) Tamaño/distancia acorde al recuadro, y 3) Orientación frontal.
    function evaluarEnfoqueExactoEnCuadro(targetEl) {
        if (!targetEl || !scannerFrame) {
            return { enfocado: false, motivo: 'Encuadra la diapositiva aquí' };
        }
        const rect = scannerFrame.getBoundingClientRect();
        if (!rect || rect.width <= 0 || rect.height <= 0) {
            return { enfocado: false, motivo: 'Encuadra la diapositiva aquí' };
        }

        try {
            const obj3D = targetEl.object3D;
            const threeCamera = obtenerThreeCameraActiva();
            if (!obj3D || !obj3D.matrix || !threeCamera || typeof AFRAME === 'undefined') {
                return { enfocado: false, motivo: 'Encuadra la diapositiva aquí' };
            }

            const elms = obj3D.matrix.elements;
            // Si la matriz aún es invisibleMatrix (ceros), NO mostrar la animación hasta tener coordenadas reales
            if (!elms || elms[15] === 0 || (elms[12] === 0 && elms[13] === 0 && elms[14] === 0)) {
                return { enfocado: false, motivo: 'Enfocando diapositiva...' };
            }

            // 1. Proyectar el centro (0,0,0) y los bordes (-0.5..+0.5) de la diapositiva a coordenadas de pantalla
            const THREE_LIB = AFRAME.THREE;
            const mat = obj3D.matrix;
            const proj = threeCamera.projectionMatrix;

            const proyectarPuntoLocal = (lx, ly, lz) => {
                const v = new THREE_LIB.Vector3(lx, ly, lz).applyMatrix4(mat).applyMatrix4(proj);
                return {
                    x: (v.x * 0.5 + 0.5) * window.innerWidth,
                    y: (-v.y * 0.5 + 0.5) * window.innerHeight,
                    z: v.z
                };
            };

            const centro = proyectarPuntoLocal(0, 0, 0);
            if (isNaN(centro.x) || isNaN(centro.y) || centro.z > 1.0) {
                return { enfocado: false, motivo: 'Encuadra la diapositiva aquí' };
            }

            const bordeIzq = proyectarPuntoLocal(-0.5, 0, 0);
            const bordeDer = proyectarPuntoLocal(0.5, 0, 0);
            const bordeArr = proyectarPuntoLocal(0, 0.3, 0);
            const bordeAba = proyectarPuntoLocal(0, -0.3, 0);

            const anchoDiapoPx = Math.hypot(bordeDer.x - bordeIzq.x, bordeDer.y - bordeIzq.y);
            const altoDiapoPx = Math.hypot(bordeArr.x - bordeAba.x, bordeArr.y - bordeAba.y);

            const frameCenterX = rect.left + rect.width * 0.5;
            const frameCenterY = rect.top + rect.height * 0.5;

            // Condición A: El centro de la diapositiva dentro de la zona útil del recuadro guía (tolerante y fluida)
            const factorCentro = animacionMostradaEnCuadro ? 0.56 : 0.46;
            const desvX = Math.abs(centro.x - frameCenterX);
            const desvY = Math.abs(centro.y - frameCenterY);
            const maxDesvX = rect.width * factorCentro;
            const maxDesvY = rect.height * factorCentro;

            if (desvX > maxDesvX || desvY > maxDesvY) {
                return {
                    enfocado: false,
                    motivo: '🎯 Centra la diapositiva dentro del recuadro'
                };
            }

            // Condición B: Rango amplio de distancia (funciona tanto en pantalla cercana como proyector lejano)
            const minAncho = rect.width * (animacionMostradaEnCuadro ? 0.18 : 0.24);
            const maxAncho = rect.width * (animacionMostradaEnCuadro ? 2.20 : 1.95);
            const minAlto = rect.height * (animacionMostradaEnCuadro ? 0.12 : 0.16);

            if (anchoDiapoPx < minAncho || altoDiapoPx < minAlto) {
                return {
                    enfocado: false,
                    motivo: '🔍 Acerca un poco la cámara o usa el Zoom'
                };
            }

            if (anchoDiapoPx > maxAncho) {
                return {
                    enfocado: false,
                    motivo: '📏 Aleja un poco la cámara para encuadrar la diapositiva'
                };
            }

            // Condición C: Orientación tolerante (permite inclinaciones naturales al sostener el celular)
            const nx = elms[8];
            const ny = elms[9];
            const nz = elms[10];
            const normLen = Math.hypot(nx, ny, nz);
            if (normLen > 0.0001) {
                const cosFrontal = Math.abs(nz) / normLen;
                const minCos = animacionMostradaEnCuadro ? 0.20 : 0.28;
                if (cosFrontal < minCos) {
                    return {
                        enfocado: false,
                        motivo: '📐 Enfoca la diapositiva un poco más de frente'
                    };
                }
            }

            return {
                enfocado: true,
                motivo: '✓ Diapositiva enfocada • Animación activa'
            };
        } catch (e) {
            return { enfocado: false, motivo: 'Encuadra la diapositiva aquí' };
        }
    }

    function actualizarVisibilidadPorEnfoqueEnCuadro() {
        const todosLosTargets = sceneEl.querySelectorAll('[mindar-image-target]');
        if (!targetDetectadoActual) {
            todosLosTargets.forEach(el => cambiarVisibilidadHijosTarget(el, false));
            return;
        }

        const evalRes = evaluarEnfoqueExactoEnCuadro(targetDetectadoActual);

        if (evalRes.enfocado) {
            todosLosTargets.forEach(el => {
                cambiarVisibilidadHijosTarget(el, el === targetDetectadoActual);
            });
            if (scannerText) scannerText.style.display = 'none';
            if (scannerFrame) scannerFrame.classList.add('frame-locked');
            if (scannerFocusBadge) scannerFocusBadge.textContent = evalRes.motivo;
            animacionMostradaEnCuadro = true;
        } else {
            todosLosTargets.forEach(el => {
                cambiarVisibilidadHijosTarget(el, false);
            });
            if (scannerFrame) scannerFrame.classList.remove('frame-locked');
            if (scannerText) {
                scannerText.style.display = 'block';
                scannerText.innerHTML = `
                    <h2>🎯 Enfoca la Diapositiva</h2>
                    <p>${evalRes.motivo}</p>
                `;
            }
            if (scannerFocusBadge) scannerFocusBadge.textContent = evalRes.motivo;
            animacionMostradaEnCuadro = false;
        }
    }

    // Motor de cambio de color dinámico a 60 FPS aislado por targetIndex + verificación continua de enfoque en el cuadro guía
    let hueCromatico = 180;
    function animarColoresTexto() {
        hueCromatico = (hueCromatico + 1.2) % 360;

        // Aplicar ciclo cromático independiente por cada contenedor mindar-image-target (targetIndex aislado)
        const targetsEscena = sceneEl ? sceneEl.querySelectorAll('[mindar-image-target]') : [];
        for (let tIdx = 0; tIdx < targetsEscena.length; tIdx++) {
            const targetNode = targetsEscena[tIdx];
            const offsetTarget = parseFloat(targetNode.getAttribute('data-hue-offset') || '0') || 0;
            const hueLocal = (hueCromatico + offsetTarget) % 360;

            const colorFrontal = `hsl(${hueLocal}, 100%, 78%)`;
            const colorGlow = `hsl(${(hueLocal + 50) % 360}, 100%, 60%)`;
            const colorAcento = `hsl(${(hueLocal + 120) % 360}, 100%, 70%)`;

            const textosFrontales = targetNode.querySelectorAll('.texto-color-cambiante');
            for (let i = 0; i < textosFrontales.length; i++) {
                textosFrontales[i].setAttribute('color', colorFrontal);
            }

            const textosGlow = targetNode.querySelectorAll('.texto-glow-cambiante');
            for (let i = 0; i < textosGlow.length; i++) {
                textosGlow[i].setAttribute('color', colorGlow);
            }

            const textosAcento = targetNode.querySelectorAll('.texto-acento-cambiante');
            for (let i = 0; i < textosAcento.length; i++) {
                textosAcento[i].setAttribute('color', colorAcento);
            }
        }

        // Verificar si algún target está actualmente visible para MindAR
        const mindarSystem = sceneEl && sceneEl.systems && sceneEl.systems['mindar-image-system'];
        if (mindarSystem && Array.isArray(mindarSystem.anchorEntities)) {
            let activo = null;
            for (let i = 0; i < mindarSystem.anchorEntities.length; i++) {
                const item = mindarSystem.anchorEntities[i];
                if (item && item.el && item.el.el && item.el.el.object3D && item.el.el.object3D.visible) {
                    activo = item.el.el;
                    break;
                }
            }
            if (activo) {
                targetDetectadoActual = activo;
            }
        }

        if (targetDetectadoActual) {
            actualizarVisibilidadPorEnfoqueEnCuadro();
        }

        // Asegurar que el gancho de zoom en el inputLoader de MindAR esté instalado cuando el controlador esté listo
        instalarHookZoomEnMindARInputLoader();

        requestAnimationFrame(animarColoresTexto);
    }
    requestAnimationFrame(animarColoresTexto);

    // Cuando cualquier diapositiva es detectada por la cámara
    sceneEl.addEventListener("targetFound", event => {
        console.log("¡Diapositiva detectada por MindAR!");
        const nuevoTarget = (event && event.target) ? event.target : arContent;
        // Ocultar de inmediato cualquier otro marcador previo (p. ej. el texto de la portada) para evitar cruces entre diapositivas
        const todosLosTargets = sceneEl.querySelectorAll('[mindar-image-target]');
        todosLosTargets.forEach((el) => {
            if (el !== nuevoTarget) {
                cambiarVisibilidadHijosTarget(el, false);
            }
        });
        // Validar bandera es_portada del marcador detectado: si es false, purgar cualquier nodo de texto residual
        if (nuevoTarget && nuevoTarget.getAttribute('data-es-portada') !== 'true') {
            nuevoTarget.querySelectorAll('a-text, [text]').forEach((nodoTexto) => nodoTexto.remove());
        }
        targetDetectadoActual = nuevoTarget;
        actualizarVisibilidadPorEnfoqueEnCuadro();
        if (finishedMsg) finishedMsg.style.display = 'none';
    });

    // Cuando la diapositiva se pierde de vista
    sceneEl.addEventListener("targetLost", event => {
        console.log("Se perdió la diapositiva de vista.");
        if (event && event.target) {
            cambiarVisibilidadHijosTarget(event.target, false);
        }
        if (!event || !event.target || event.target === targetDetectadoActual) {
            targetDetectadoActual = null;
            animacionMostradaEnCuadro = false;
        }
        if (scannerFrame) scannerFrame.classList.remove('frame-locked');
        if (scannerFocusBadge) scannerFocusBadge.textContent = 'Encuadra la diapositiva aquí';
        if (scannerText) {
            scannerText.style.display = 'block';
            scannerText.innerHTML = `
                <h2>📷 Escanea la Diapositiva</h2>
                <p>Alinea y enfoca la diapositiva dentro del recuadro</p>
            `;
        }
        if (finishedMsg) finishedMsg.style.display = 'none';
    });

    // =========================================================================
    // SOPORTE DE ZOOM DE CÁMARA EN TELÉFONOS MÓVILES (PELLIZCO TÁCTIL + SLIDER)
    // Conecta tanto el zoom de hardware como el recorte central del detector MindAR
    // =========================================================================
    const zoomSlider = document.getElementById('camera-zoom-slider');
    const zoomBadge = document.getElementById('camera-zoom-badge');
    const btnZoomIn = document.getElementById('btn-zoom-in');
    const btnZoomOut = document.getElementById('btn-zoom-out');

    let zoomActual = 1.0;
    let zoomDigitalEfectivo = 1.0;
    const ZOOM_MIN = 1.0;
    const zoomMaxPermitido = 4.0;
    let distanciaPellizcoInicial = null;
    let zoomAlIniciarPellizco = 1.0;
    let aplicandoConstraintZoom = false;

    function obtenerVideoMindAR() {
        const mindarSystem = sceneEl && sceneEl.systems && sceneEl.systems['mindar-image-system'];
        if (mindarSystem && mindarSystem.video) return mindarSystem.video;
        return document.querySelector('video');
    }

    // Intercepta loadInput(video) de MindAR para que cuando exista zoom digital (zoomDigitalEfectivo > 1),
    // MindAR analice exactamente la región central ampliada que el usuario ve en pantalla.
    function instalarHookZoomEnMindARInputLoader() {
        const mindarSystem = sceneEl && sceneEl.systems && sceneEl.systems['mindar-image-system'];
        const loader = mindarSystem && mindarSystem.controller && mindarSystem.controller.inputLoader;
        if (!loader || loader.__zoomHookInstalado || !loader.context || !loader.context.canvas) {
            return;
        }

        const ctx = loader.context;
        const origDrawImage = ctx.drawImage.bind(ctx);

        ctx.drawImage = function (img, ...args) {
            const z = zoomDigitalEfectivo;
            if (z > 1.01 && img && (img.videoWidth || img.width)) {
                const srcW = img.videoWidth || img.width;
                const srcH = img.videoHeight || img.height;
                const cropW = srcW / z;
                const cropH = srcH / z;
                const cropX = (srcW - cropW) / 2;
                const cropY = (srcH - cropH) / 2;

                if (args.length === 2) {
                    // Caso rotado 90 grados: drawImage(t, -t.width/2, -t.height/2)
                    return origDrawImage(img, cropX, cropY, cropW, cropH, args[0], args[1], img.width || srcW, img.height || srcH);
                } else if (args.length === 4) {
                    // Caso normal: drawImage(t, 0, 0, t.width, t.height)
                    return origDrawImage(img, cropX, cropY, cropW, cropH, args[0], args[1], args[2], args[3]);
                }
            }
            return origDrawImage(img, ...args);
        };

        loader.__zoomHookInstalado = true;
        console.log("Hook de Zoom óptico/digital instalado en el detector de MindAR.");
    }

    function aplicarZoomVisualInmediato(escalaDigital) {
        zoomDigitalEfectivo = Math.max(1.0, escalaDigital);
        const videoEl = obtenerVideoMindAR();
        if (videoEl) {
            videoEl.style.transformOrigin = 'center center';
            videoEl.style.transform = zoomDigitalEfectivo > 1.01 ? `scale(${zoomDigitalEfectivo})` : '';
        }
    }

    function aplicarZoomCamara(nuevoZoom) {
        const z = Math.min(zoomMaxPermitido, Math.max(ZOOM_MIN, Math.round(nuevoZoom * 100) / 100));
        zoomActual = z;

        if (zoomSlider) zoomSlider.value = String(z);
        if (zoomBadge) zoomBadge.textContent = `${z.toFixed(1)}x`;

        // 1. Aplicar respuesta visual inmediata a 60 FPS y recorte sincronizado en el detector de MindAR
        aplicarZoomVisualInmediato(z);
        instalarHookZoomEnMindARInputLoader();

        // 2. Si la cámara del teléfono soporta zoom óptico nativo por hardware, sincronizarlo sin bloquear la UI
        const videoEl = obtenerVideoMindAR();
        if (!aplicandoConstraintZoom && videoEl && videoEl.srcObject && typeof videoEl.srcObject.getVideoTracks === 'function') {
            const tracks = videoEl.srcObject.getVideoTracks();
            if (tracks && tracks.length > 0) {
                const track = tracks[0];
                try {
                    if (typeof track.getCapabilities === 'function') {
                        const caps = track.getCapabilities();
                        if (caps && typeof caps.zoom === 'object' && caps.zoom.max > caps.zoom.min) {
                            const hwMin = caps.zoom.min || 1;
                            const hwMax = caps.zoom.max || 4;
                            const hwTarget = Math.min(hwMax, Math.max(hwMin, z));
                            aplicandoConstraintZoom = true;
                            track.applyConstraints({ advanced: [{ zoom: hwTarget }] })
                                .then(() => {
                                    const settings = typeof track.getSettings === 'function' ? track.getSettings() : {};
                                    const realHwZoom = (settings && typeof settings.zoom === 'number' && settings.zoom >= 1)
                                        ? settings.zoom
                                        : 1.0;
                                    // Si el lente físico ya aplicó parte o todo el zoom, compensar la escala digital restante
                                    aplicarZoomVisualInmediato(zoomActual / realHwZoom);
                                })
                                .catch(() => {
                                    aplicarZoomVisualInmediato(zoomActual);
                                })
                                .finally(() => {
                                    aplicandoConstraintZoom = false;
                                });
                        }
                    }
                } catch (e) {
                    aplicandoConstraintZoom = false;
                }
            }
        }
    }

    if (zoomSlider) {
        zoomSlider.addEventListener('input', (e) => {
            aplicarZoomCamara(parseFloat(e.target.value) || 1.0);
        });
        zoomSlider.addEventListener('change', (e) => {
            aplicarZoomCamara(parseFloat(e.target.value) || 1.0);
        });
    }
    if (btnZoomIn) {
        btnZoomIn.addEventListener('click', (e) => {
            e.stopPropagation();
            aplicarZoomCamara(zoomActual + 0.3);
        });
    }
    if (btnZoomOut) {
        btnZoomOut.addEventListener('click', (e) => {
            e.stopPropagation();
            aplicarZoomCamara(zoomActual - 0.3);
        });
    }
    if (zoomBadge) {
        zoomBadge.addEventListener('click', (e) => {
            e.stopPropagation();
            aplicarZoomCamara(1.0);
        });
    }

    // Gestos táctiles de pellizco (Pinch-to-Zoom) con 2 dedos en fase de captura (capture: true, passive: false)
    // para que el canvas WebGL de A-Frame no bloquee el gesto en teléfonos móviles.
    function calcularDistanciaEntreDedos(touches) {
        const dx = touches[0].clientX - touches[1].clientX;
        const dy = touches[0].clientY - touches[1].clientY;
        return Math.hypot(dx, dy);
    }

    document.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches.length === 2) {
            distanciaPellizcoInicial = calcularDistanciaEntreDedos(e.touches);
            zoomAlIniciarPellizco = zoomActual;
        }
    }, { passive: false, capture: true });

    document.addEventListener('touchmove', (e) => {
        if (e.touches && e.touches.length === 2 && distanciaPellizcoInicial > 8) {
            if (e.cancelable) e.preventDefault();
            const distanciaActual = calcularDistanciaEntreDedos(e.touches);
            const factor = distanciaActual / distanciaPellizcoInicial;
            aplicarZoomCamara(zoomAlIniciarPellizco * factor);
        }
    }, { passive: false, capture: true });

    document.addEventListener('touchend', (e) => {
        if (!e.touches || e.touches.length < 2) {
            distanciaPellizcoInicial = null;
        }
    }, { passive: true, capture: true });

    document.addEventListener('touchcancel', () => {
        distanciaPellizcoInicial = null;
    }, { passive: true, capture: true });

    // Soporte adicional con rueda del mouse en escritorio para pruebas rápidas de zoom
    window.addEventListener('wheel', (e) => {
        if (e.target && e.target.closest && e.target.closest('#camera-zoom-controls')) return;
        const delta = e.deltaY < 0 ? 0.2 : -0.2;
        aplicarZoomCamara(zoomActual + delta);
    }, { passive: true });
});
