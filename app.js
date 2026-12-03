document.addEventListener("DOMContentLoaded", () => {
    const sceneEl = document.querySelector('a-scene');
    const uiContainer = document.getElementById('ui-container');
    const scannerText = document.querySelector('.scanner-text');
    const arContent = document.getElementById('ar-content');
    const finishedMsg = document.getElementById('finished-msg');
    const unitSelect = document.getElementById('camera-unit-select');
    const unitHint = document.getElementById('camera-unit-hint');

    const STORAGE_KEY_UNIT = 'ayudantia_ar_unidad_activa_v1';

    // Agrupa nombres de presentación equivalentes (p. ej. "Unidad I_..._Actualizada" junto con "Unidad I_...")
    // sin modificar diapositivas.json, para que portada + diapositivas internas de cada Unidad vayan siempre juntas.
    function normalizarGrupoPresentacion(nombrePres) {
        const raw = String(nombrePres || 'Sin Unidad').trim();
        return raw.replace(/_Actualizada$/i, '').replace(/\s+/g, ' ').trim();
    }

    function obtenerEtiquetaCortaUnidad(grupoKey) {
        return String(grupoKey || 'Unidad').replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
    }

    function actualizarSelectorUnidades(listaCompleta) {
        if (!unitSelect) return 'ALL';
        const gruposMap = new Map();
        for (const item of listaCompleta) {
            const key = normalizarGrupoPresentacion(item.nombrePresentacion);
            if (!gruposMap.has(key)) gruposMap.set(key, []);
            gruposMap.get(key).push(item);
        }

        let unidadGuardada = 'ALL';
        try {
            unidadGuardada = localStorage.getItem(STORAGE_KEY_UNIT) || 'ALL';
        } catch (e) {}
        if (unidadGuardada !== 'ALL' && !gruposMap.has(unidadGuardada)) {
            unidadGuardada = 'ALL';
        }

        const firmaOpciones = JSON.stringify(
            Array.from(gruposMap.entries()).map(([k, arr]) => [k, arr.length])
        );
        if (unitSelect.dataset.optionsSig !== firmaOpciones) {
            unitSelect.innerHTML = '';
            const optAll = document.createElement('option');
            optAll.value = 'ALL';
            optAll.textContent = `Todas las Unidades (${listaCompleta.length} diapositivas)`;
            unitSelect.appendChild(optAll);

            for (const [key, arr] of gruposMap.entries()) {
                const opt = document.createElement('option');
                opt.value = key;
                opt.textContent = `${obtenerEtiquetaCortaUnidad(key)} (${arr.length})`;
                unitSelect.appendChild(opt);
            }
            unitSelect.dataset.optionsSig = firmaOpciones;
        }
        unitSelect.value = unidadGuardada;

        if (unitHint) {
            if (unidadGuardada === 'ALL' && listaCompleta.length > 35) {
                unitHint.textContent = 'Tip: elige una Unidad para detección 5× más rápida y sin cruces';
                unitHint.style.display = 'block';
            } else {
                unitHint.style.display = 'none';
            }
        }
        return unidadGuardada;
    }

    // Descarga en paralelo por lotes (12 simultáneos) y combina los .mind (MsgPack v2) en un Blob multi-target
    // manteniendo correspondencia estricta 1-a-1 entre targetIndex y listaValida.
    async function construirUrlMindMultiTarget(listaDiapositivas, onProgress = null) {
        if (!Array.isArray(listaDiapositivas) || listaDiapositivas.length === 0) {
            return { url: '', listaValida: [] };
        }
        if (listaDiapositivas.length === 1) {
            return {
                url: listaDiapositivas[0].mindFile + '?t=' + Date.now(),
                listaValida: [listaDiapositivas[0]]
            };
        }

        const total = listaDiapositivas.length;
        const resultados = new Array(total).fill(null);
        const cacheBust = Date.now();
        let completados = 0;
        const BATCH_SIZE = 12;

        for (let start = 0; start < total; start += BATCH_SIZE) {
            const slice = listaDiapositivas.slice(start, start + BATCH_SIZE);
            await Promise.all(slice.map(async (item, offsetIdx) => {
                const idx = start + offsetIdx;
                if (!item || !item.mindFile) {
                    completados++;
                    return;
                }
                try {
                    const res = await fetch(item.mindFile + '?t=' + cacheBust, { cache: 'no-store' });
                    if (!res.ok) {
                        console.warn("Omitiendo target por error HTTP al cargar .mind:", item.mindFile, res.status);
                        return;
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

                        if (countInFile === 1) {
                            resultados[idx] = { chunk: bytes.subarray(offset), item };
                        } else {
                            console.warn("Omitiendo .mind con cantidad inesperada de targets:", item.mindFile, countInFile);
                        }
                    } else {
                        console.warn("Omitiendo .mind con cabecera inválida:", item.mindFile);
                    }
                } catch (e) {
                    console.warn("No se pudo cargar el archivo .mind:", item.mindFile, e);
                } finally {
                    completados++;
                    if (typeof onProgress === 'function') {
                        onProgress(completados, total);
                    }
                }
            }));
        }

        const payloadChunks = [];
        const listaValida = [];
        for (let i = 0; i < resultados.length; i++) {
            if (resultados[i]) {
                payloadChunks.push(resultados[i].chunk);
                listaValida.push(resultados[i].item);
            }
        }
        const totalTargets = payloadChunks.length;

        if (totalTargets === 0) {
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
    let ultimaListaCompleta = [];

    // Mapa ligero targetEl -> { diapo, targetIndex } para montaje perezoso (Lazy Mount) de 1 sola escena 3D activa
    const mapaDatosPorTarget = new Map();
    let targetMontadoActual = null;
    let timerDesmontajeGracia = null;

    function calcularFirmaCatalogo(lista, unidadKey) {
        return JSON.stringify({
            u: unidadKey,
            items: lista.map(d => ({
                id: d.id,
                mindFile: d.mindFile,
                fecha: d.fechaActualizacion || d.fechaCreacion || '',
                len: (d.codigoAnimacion || '').length
            }))
        });
    }

    function calcularFirmaTargetsMind(lista, unidadKey) {
        return JSON.stringify({
            u: unidadKey,
            items: lista.map(d => ({
                id: d.id,
                mindFile: d.mindFile
            }))
        });
    }

    // Libera recursos WebGL / Three.js (geometrías, materiales y texturas) de un nodo target antes de desmontarlo
    function liberarMemoriaRecursosThreeTarget(targetEl) {
        if (!targetEl) return;
        try {
            // Invocar dispose() de cualquier componente modular-three-scene hijo antes de limpiar el DOM
            const modNodes = targetEl.querySelectorAll('[modular-three-scene]');
            modNodes.forEach((mn) => {
                try {
                    const comp = mn.components && mn.components['modular-three-scene'];
                    if (comp && comp.controller && typeof comp.controller.dispose === 'function') {
                        comp.controller.dispose();
                        comp.controller = null;
                    }
                } catch (e) {}
            });
            if (targetEl.object3D) {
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
            }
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

        if (estadoPrevio !== mostrar && hijos.length > 0) {
            const nodosAnimados = targetEl.querySelectorAll('[animation]');
            for (let j = 0; j < nodosAnimados.length; j++) {
                const nodo = nodosAnimados[j];
                try {
                    if (mostrar && typeof nodo.play === 'function') nodo.play();
                    else if (!mostrar && typeof nodo.pause === 'function') nodo.pause();
                } catch (e) {}
            }
        }
    }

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

    function purgarTextoSegunBanderaPortada(codigoHtml, esPortada) {
        if (esPortada === true) {
            return String(codigoHtml || '');
        }
        return String(codigoHtml || '')
            .replace(/<a-text\b[\s\S]*?<\/a-text>/gi, '')
            .replace(/<a-text\b[^>]*\/\s*>/gi, '')
            .replace(/\s+text="[^"]*"/gi, '');
    }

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
        codigo = purgarTextoSegunBanderaPortada(codigo, esPortada);

        const sufijo = `_target_${targetIndex}_${String(diapoId || targetIndex).replace(/[^a-zA-Z0-9]/g, '')}`;
        return codigo.replace(/\bid="([^"]+)"/g, (match, idVal) => {
            return `id="${idVal}${sufijo}" data-isolated-target="${targetIndex}"`;
        });
    }

    // Desmonta la animación 3D de un target para mantener siempre 0-1 escenas WebGL activas (cero sobrecarga GPU)
    function desmontarAnimacionDeTarget(targetEl) {
        if (!targetEl) return;
        cambiarVisibilidadHijosTarget(targetEl, false);
        if (targetEl.childElementCount > 0) {
            liberarMemoriaRecursosThreeTarget(targetEl);
            targetEl.innerHTML = '';
        }
        targetEl.removeAttribute('data-mounted-hash');
        targetEl.dataset.hasLegacyText = '0';
        if (targetMontadoActual === targetEl) {
            targetMontadoActual = null;
        }
    }

    // Monta únicamente la animación 3D del target recién detectado (desmontando al instante cualquier otro anterior)
    function montarAnimacionEnTarget(targetEl) {
        if (!targetEl) return;
        const meta = mapaDatosPorTarget.get(targetEl);
        if (!meta || !meta.diapo || !meta.diapo.codigoAnimacion) return;

        // Si había otra diapositiva montada, desmontarla inmediatamente para evitar cruces y liberar luces/sombras WebGL
        if (targetMontadoActual && targetMontadoActual !== targetEl) {
            desmontarAnimacionDeTarget(targetMontadoActual);
        }

        const diapo = meta.diapo;
        const idx = meta.targetIndex;
        const esPortada = resolverEsPortadaDiapositiva(diapo, idx);
        const firmaPy = diapo.pythonCoreografia ? (diapo.pythonCoreografia.firma || 'py') : '';
        const firmaNueva = `${diapo.id || idx}_${(diapo.codigoAnimacion || '').length}_${firmaPy}_${esPortada}`;

        if (targetEl.getAttribute('data-mounted-hash') !== firmaNueva || targetEl.childElementCount === 0) {
            if (targetEl.childElementCount > 0) {
                liberarMemoriaRecursosThreeTarget(targetEl);
            }
            targetEl.innerHTML = aislarCodigoPorTargetIndex(
                diapo.codigoAnimacion,
                idx,
                diapo.id,
                diapo.pythonCoreografia,
                esPortada
            );
            if (!esPortada) {
                targetEl.querySelectorAll('a-text, [text]').forEach((nodoTexto) => nodoTexto.remove());
            }
            targetEl.setAttribute('data-mounted-hash', firmaNueva);
            targetEl.dataset.hasLegacyText = targetEl.querySelector('.texto-color-cambiante, .texto-glow-cambiante, .texto-acento-cambiante') ? '1' : '0';
        }
        targetMontadoActual = targetEl;
    }

    // Crea únicamente los anclajes livianos mindar-image-target (VACÍOS hasta que la cámara detecte la diapositiva)
    function aplicarEntidadesTargetEnEscena(lista) {
        if (timerDesmontajeGracia) {
            clearTimeout(timerDesmontajeGracia);
            timerDesmontajeGracia = null;
        }
        if (targetMontadoActual) {
            desmontarAnimacionDeTarget(targetMontadoActual);
        }
        mapaDatosPorTarget.clear();

        // 1. Primera diapositiva en #ar-content (targetIndex: 0)
        const primeraDiapo = lista[0];
        if (arContent && primeraDiapo) {
            const esPortada0 = resolverEsPortadaDiapositiva(primeraDiapo, 0);
            desmontarAnimacionDeTarget(arContent);
            arContent.setAttribute('data-target-index', '0');
            arContent.setAttribute('data-slide-id', String(primeraDiapo.id || '0'));
            arContent.setAttribute('data-hue-offset', '0');
            arContent.setAttribute('data-es-portada', esPortada0 ? 'true' : 'false');
            arContent.setAttribute('data-zero-text', esPortada0 ? 'false' : 'true');
            mapaDatosPorTarget.set(arContent, { diapo: primeraDiapo, targetIndex: 0 });
        }

        // 2. Contenedores ligeros para diapositivas 1..N-1 (sin geometrías ni luces hasta targetFound)
        for (let i = 1; i < lista.length; i++) {
            const diapoExtra = lista[i];
            const esPortadaI = resolverEsPortadaDiapositiva(diapoExtra, i);
            let extraEntity = document.getElementById(`ar-content-${i}`);
            if (!extraEntity) {
                extraEntity = document.createElement('a-entity');
                extraEntity.setAttribute('id', `ar-content-${i}`);
                extraEntity.setAttribute('mindar-image-target', `targetIndex: ${i}`);
                sceneEl.appendChild(extraEntity);
            } else {
                desmontarAnimacionDeTarget(extraEntity);
            }
            extraEntity.setAttribute('data-target-index', String(i));
            extraEntity.setAttribute('data-slide-id', String(diapoExtra.id || i));
            extraEntity.setAttribute('data-hue-offset', String((i * 73) % 360));
            extraEntity.setAttribute('data-es-portada', esPortadaI ? 'true' : 'false');
            extraEntity.setAttribute('data-zero-text', esPortadaI ? 'false' : 'true');
            mapaDatosPorTarget.set(extraEntity, { diapo: diapoExtra, targetIndex: i });
        }

        // 3. Eliminar contenedores sobrantes cuando se filtra por una Unidad más pequeña
        const todosTargets = sceneEl.querySelectorAll('[mindar-image-target]');
        todosTargets.forEach((el) => {
            if (el.id && el.id.startsWith('ar-content-')) {
                const idx = parseInt(el.id.replace('ar-content-', ''), 10);
                if (!isNaN(idx) && idx >= lista.length) {
                    desmontarAnimacionDeTarget(el);
                    el.remove();
                }
            }
        });

        // 4. Sincronizar anchorEntities de MindAR conservando solo nodos conectados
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

                // warmupTolerance: 1 y missTolerance: 4 permiten enganche inmediato y cambio ágil de una diapositiva a otra
                sceneEl.setAttribute(
                    'mindar-image',
                    `imageTargetSrc: ${targetSrcUrl}; autoStart: false; uiScanning: no; uiLoading: no; warmupTolerance: 1; missTolerance: 4; filterMinCF: 0.001; filterBeta: 0.01;`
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

    // Carga o actualiza el catálogo desde diapositivas.json (respetando la Unidad seleccionada)
    async function sincronizarCatalogoDiapositivas(esActualizacionEnVivo = false, forzarRecargaUnidad = false) {
        if (recargandoTargets) {
            recargaPendiente = true;
            return;
        }
        recargandoTargets = true;
        try {
            let listaCompleta = ultimaListaCompleta;
            if (!forzarRecargaUnidad || listaCompleta.length === 0) {
                const response = await fetch('diapositivas.json?t=' + Date.now(), { cache: 'no-store' });
                const data = await response.json();
                listaCompleta = (data && Array.isArray(data.diapositivas))
                    ? data.diapositivas.filter(d => d && d.mindFile && d.codigoAnimacion)
                    : [];
                ultimaListaCompleta = listaCompleta;
            }

            const unidadActiva = actualizarSelectorUnidades(listaCompleta);
            const lista = (unidadActiva === 'ALL')
                ? listaCompleta
                : listaCompleta.filter(d => normalizarGrupoPresentacion(d.nombrePresentacion) === unidadActiva);

            const nuevaFirma = calcularFirmaCatalogo(lista, unidadActiva);
            if (esActualizacionEnVivo && !forzarRecargaUnidad && nuevaFirma === firmaCatalogoActual) {
                return;
            }
            const nuevaFirmaTargets = calcularFirmaTargetsMind(lista, unidadActiva);
            const cambiaronTargetsMind = !esActualizacionEnVivo || forzarRecargaUnidad || (nuevaFirmaTargets !== firmaTargetsMindActual);

            firmaCatalogoActual = nuevaFirma;
            firmaTargetsMindActual = nuevaFirmaTargets;

            if (lista.length === 0) {
                console.warn("No hay diapositivas registradas en diapositivas.json");
                if (scannerText) {
                    scannerText.style.display = 'block';
                    scannerText.innerHTML = `
                        <h2>📷 Sin Diapositivas Activas</h2>
                        <p>Crea una diapositiva con su archivo .mind desde el panel de administración</p>
                    `;
                }
                return;
            }

            // Limpiar cualquier detección previa antes de recargar targets
            targetDetectadoActual = null;
            animacionMostradaEnCuadro = false;

            let listaActiva = lista;
            if (cambiaronTargetsMind) {
                if (scannerText) {
                    scannerText.style.display = 'block';
                    scannerText.innerHTML = `
                        <h2>⏳ Preparando Cámara AR</h2>
                        <p>Cargando marcadores: 0 / ${lista.length}...</p>
                    `;
                }
                const prevBlobUrl = urlBlobMindActual;
                const { url: targetUrl, listaValida } = await construirUrlMindMultiTarget(lista, (done, tot) => {
                    if (scannerText && (done === tot || done % 6 === 0)) {
                        const pEl = scannerText.querySelector('p');
                        if (pEl) pEl.textContent = `Cargando marcadores: ${done} / ${tot}...`;
                    }
                });
                listaActiva = (Array.isArray(listaValida) && listaValida.length > 0) ? listaValida : lista;
                aplicarEntidadesTargetEnEscena(listaActiva);
                urlBlobMindActual = targetUrl;
                iniciarMindARConTarget(targetUrl, esActualizacionEnVivo || forzarRecargaUnidad);
                if (prevBlobUrl && prevBlobUrl.startsWith('blob:')) {
                    setTimeout(() => {
                        try { URL.revokeObjectURL(prevBlobUrl); } catch (e) {}
                    }, 1500);
                }
            } else {
                aplicarEntidadesTargetEnEscena(listaActiva);
            }

            if (scannerText) {
                const etiquetaU = unidadActiva === 'ALL'
                    ? `${listaActiva.length} diapositivas activas`
                    : `${obtenerEtiquetaCortaUnidad(unidadActiva)} • ${listaActiva.length} diapositivas`;
                scannerText.style.display = 'block';
                scannerText.innerHTML = `
                    <h2>📷 Escanea la Diapositiva</h2>
                    <p>${etiquetaU}</p>
                `;
            }

            console.log(`Cámara AR lista (${listaActiva.length} diapositiva(s), modo Lazy Mount 1-escena)`);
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

    if (unitSelect) {
        unitSelect.addEventListener('change', () => {
            const nuevaUnidad = unitSelect.value || 'ALL';
            try {
                localStorage.setItem(STORAGE_KEY_UNIT, nuevaUnidad);
            } catch (e) {}
            sincronizarCatalogoDiapositivas(true, true);
        });
    }

    // Carga inicial al abrir camara.html
    sincronizarCatalogoDiapositivas(false);

    // Sincronización en tiempo real al guardar/editar en programacion.html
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

    // Verificación periódica ligera solo cuando no se está mostrando activamente una diapositiva
    setInterval(() => {
        if (!document.hidden && !targetDetectadoActual && !recargandoTargets) {
            sincronizarCatalogoDiapositivas(true);
        }
    }, 15000);

    // =========================================================================
    // ENFOQUE ÁGIL Y CAMBIO INSTANTÁNEO ENTRE DIAPOSITIVAS + ZOOM MÓVIL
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

    // Evaluación tolerante: una vez que MindAR engancha la diapositiva, la animación sale de inmediato
    // evitando que ángulos naturales o distancias de proyector oculten una diapositiva ya reconocida.
    function evaluarEnfoqueExactoEnCuadro(targetEl) {
        if (!targetEl) {
            return { enfocado: false, motivo: 'Encuadra la diapositiva aquí' };
        }
        const meta = mapaDatosPorTarget.get(targetEl);
        const nombreEtiqueta = meta && meta.diapo
            ? `✓ ${meta.diapo.nombreDiapositiva || 'Diapositiva'}`
            : '✓ Diapositiva detectada';

        if (!scannerFrame) {
            return { enfocado: true, motivo: nombreEtiqueta };
        }
        const rect = scannerFrame.getBoundingClientRect();
        if (!rect || rect.width <= 0 || rect.height <= 0) {
            return { enfocado: true, motivo: nombreEtiqueta };
        }

        try {
            const obj3D = targetEl.object3D;
            const threeCamera = obtenerThreeCameraActiva();
            if (!obj3D || !obj3D.matrix || !threeCamera || typeof AFRAME === 'undefined') {
                return { enfocado: true, motivo: nombreEtiqueta };
            }

            const elms = obj3D.matrix.elements;
            if (!elms || elms[15] === 0 || (elms[12] === 0 && elms[13] === 0 && elms[14] === 0)) {
                return { enfocado: false, motivo: 'Enfocando diapositiva...' };
            }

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
            if (isNaN(centro.x) || isNaN(centro.y) || centro.z > 1.05) {
                return { enfocado: false, motivo: 'Encuadra la diapositiva aquí' };
            }

            // Permitir encuadre amplio natural en toda la pantalla visible del escáner
            const margenX = Math.max(rect.width * 0.90, window.innerWidth * 0.44);
            const margenY = Math.max(rect.height * 0.95, window.innerHeight * 0.44);
            const frameCenterX = rect.left + rect.width * 0.5;
            const frameCenterY = rect.top + rect.height * 0.5;

            if (Math.abs(centro.x - frameCenterX) > margenX || Math.abs(centro.y - frameCenterY) > margenY) {
                return {
                    enfocado: false,
                    motivo: '🎯 Centra un poco la diapositiva en pantalla'
                };
            }

            const bordeIzq = proyectarPuntoLocal(-0.5, 0, 0);
            const bordeDer = proyectarPuntoLocal(0.5, 0, 0);
            const anchoDiapoPx = Math.hypot(bordeDer.x - bordeIzq.x, bordeDer.y - bordeIzq.y);

            if (anchoDiapoPx < rect.width * 0.12) {
                return {
                    enfocado: false,
                    motivo: '🔍 Acerca un poco la cámara o usa el Zoom'
                };
            }

            return {
                enfocado: true,
                motivo: nombreEtiqueta
            };
        } catch (e) {
            return { enfocado: true, motivo: nombreEtiqueta };
        }
    }

    function actualizarVisibilidadPorEnfoqueEnCuadro() {
        if (!targetDetectadoActual) {
            if (targetMontadoActual) {
                cambiarVisibilidadHijosTarget(targetMontadoActual, false);
            }
            return;
        }

        const evalRes = evaluarEnfoqueExactoEnCuadro(targetDetectadoActual);

        if (evalRes.enfocado) {
            montarAnimacionEnTarget(targetDetectadoActual);
            cambiarVisibilidadHijosTarget(targetDetectadoActual, true);
            if (scannerText) scannerText.style.display = 'none';
            if (scannerFrame) scannerFrame.classList.add('frame-locked');
            if (scannerFocusBadge) scannerFocusBadge.textContent = evalRes.motivo;
            animacionMostradaEnCuadro = true;
        } else {
            cambiarVisibilidadHijosTarget(targetDetectadoActual, false);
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

    function activarTargetDetectado(nuevoTarget) {
        if (!nuevoTarget) return;
        if (timerDesmontajeGracia) {
            clearTimeout(timerDesmontajeGracia);
            timerDesmontajeGracia = null;
        }
        // Si cambiamos a OTRA diapositiva, desmontar la anterior al instante para cambio inmediato y limpio
        if (targetMontadoActual && targetMontadoActual !== nuevoTarget) {
            desmontarAnimacionDeTarget(targetMontadoActual);
        }
        targetDetectadoActual = nuevoTarget;
        montarAnimacionEnTarget(nuevoTarget);
        actualizarVisibilidadPorEnfoqueEnCuadro();
        if (finishedMsg) finishedMsg.style.display = 'none';
    }

    // Bucle liviano a 60 FPS: CERO querySelectorAll sobre 116 targets; solo inspecciona el target activo
    let hueCromatico = 180;
    function bucleSeguimientoLigero() {
        // 1. Detectar cambios inmediatos de target visible en MindAR (respaldo si targetFound/targetLost llegan juntos al cambiar rápido)
        const mindarSystem = sceneEl && sceneEl.systems && sceneEl.systems['mindar-image-system'];
        if (mindarSystem && Array.isArray(mindarSystem.anchorEntities)) {
            let activoVisible = null;
            for (let i = 0; i < mindarSystem.anchorEntities.length; i++) {
                const item = mindarSystem.anchorEntities[i];
                if (item && item.el && item.el.el && item.el.el.object3D && item.el.el.object3D.visible) {
                    activoVisible = item.el.el;
                    if (activoVisible !== targetDetectadoActual) {
                        break;
                    }
                }
            }
            if (activoVisible && activoVisible !== targetDetectadoActual) {
                activarTargetDetectado(activoVisible);
            } else if (!activoVisible && targetDetectadoActual && targetDetectadoActual.object3D && !targetDetectadoActual.object3D.visible) {
                // Respaldo: MindAR ocultó el anclaje al cambiar de lámina
                manejarTargetPerdido(targetDetectadoActual);
            }
        }

        // 2. Actualizar visibilidad y (solo si existiera texto legacy A-Frame) colores únicamente del target activo
        if (targetDetectadoActual) {
            actualizarVisibilidadPorEnfoqueEnCuadro();
            if (targetDetectadoActual.dataset.hasLegacyText === '1') {
                hueCromatico = (hueCromatico + 1.2) % 360;
                const offsetTarget = parseFloat(targetDetectadoActual.getAttribute('data-hue-offset') || '0') || 0;
                const hueLocal = (hueCromatico + offsetTarget) % 360;
                targetDetectadoActual.querySelectorAll('.texto-color-cambiante').forEach(n => n.setAttribute('color', `hsl(${hueLocal}, 100%, 78%)`));
                targetDetectadoActual.querySelectorAll('.texto-glow-cambiante').forEach(n => n.setAttribute('color', `hsl(${(hueLocal + 50) % 360}, 100%, 60%)`));
                targetDetectadoActual.querySelectorAll('.texto-acento-cambiante').forEach(n => n.setAttribute('color', `hsl(${(hueLocal + 120) % 360}, 100%, 70%)`));
            }
        }

        instalarHookZoomEnMindARInputLoader();
        requestAnimationFrame(bucleSeguimientoLigero);
    }
    requestAnimationFrame(bucleSeguimientoLigero);

    function manejarTargetPerdido(targetEl) {
        if (targetEl) {
            cambiarVisibilidadHijosTarget(targetEl, false);
        }
        if (!targetEl || targetEl === targetDetectadoActual) {
            const saliente = targetDetectadoActual;
            targetDetectadoActual = null;
            animacionMostradaEnCuadro = false;

            // Desmontar tras 900 ms de gracia (si reaparece la misma lámina por temblor de mano se cancela;
            // si aparece otra lámina, activarTargetDetectado la desmonta al instante).
            if (timerDesmontajeGracia) clearTimeout(timerDesmontajeGracia);
            timerDesmontajeGracia = setTimeout(() => {
                timerDesmontajeGracia = null;
                if (saliente && saliente !== targetDetectadoActual) {
                    desmontarAnimacionDeTarget(saliente);
                }
            }, 900);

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
        }
    }

    // Evento MindAR cuando cualquier diapositiva es detectada
    sceneEl.addEventListener("targetFound", event => {
        const nuevoTarget = (event && event.target) ? event.target : arContent;
        const meta = mapaDatosPorTarget.get(nuevoTarget);
        console.log("¡Diapositiva detectada!", meta ? `${meta.diapo.nombrePresentacion} / ${meta.diapo.nombreDiapositiva}` : nuevoTarget.id);
        activarTargetDetectado(nuevoTarget);
    });

    // Evento MindAR cuando la diapositiva sale de cuadro o se cambia a otra
    sceneEl.addEventListener("targetLost", event => {
        manejarTargetPerdido(event && event.target ? event.target : null);
    });

    // =========================================================================
    // SOPORTE DE ZOOM DE CÁMARA EN TELÉFONOS MÓVILES (PELLIZCO TÁCTIL + SLIDER)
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
                    return origDrawImage(img, cropX, cropY, cropW, cropH, args[0], args[1], img.width || srcW, img.height || srcH);
                } else if (args.length === 4) {
                    return origDrawImage(img, cropX, cropY, cropW, cropH, args[0], args[1], args[2], args[3]);
                }
            }
            return origDrawImage(img, ...args);
        };

        loader.__zoomHookInstalado = true;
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

        aplicarZoomVisualInmediato(z);
        instalarHookZoomEnMindARInputLoader();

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
        zoomSlider.addEventListener('input', (e) => aplicarZoomCamara(parseFloat(e.target.value) || 1.0));
        zoomSlider.addEventListener('change', (e) => aplicarZoomCamara(parseFloat(e.target.value) || 1.0));
    }
    if (btnZoomIn) {
        btnZoomIn.addEventListener('click', (e) => { e.stopPropagation(); aplicarZoomCamara(zoomActual + 0.3); });
    }
    if (btnZoomOut) {
        btnZoomOut.addEventListener('click', (e) => { e.stopPropagation(); aplicarZoomCamara(zoomActual - 0.3); });
    }
    if (zoomBadge) {
        zoomBadge.addEventListener('click', (e) => { e.stopPropagation(); aplicarZoomCamara(1.0); });
    }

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
        if (!e.touches || e.touches.length < 2) distanciaPellizcoInicial = null;
    }, { passive: true, capture: true });

    document.addEventListener('touchcancel', () => {
        distanciaPellizcoInicial = null;
    }, { passive: true, capture: true });

    window.addEventListener('wheel', (e) => {
        if (e.target && e.target.closest && (e.target.closest('#camera-zoom-controls') || e.target.closest('#camera-unit-selector'))) return;
        const delta = e.deltaY < 0 ? 0.2 : -0.2;
        aplicarZoomCamara(zoomActual + delta);
    }, { passive: true });
});
