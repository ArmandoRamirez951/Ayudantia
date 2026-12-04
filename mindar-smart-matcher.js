/**
 * mindar-smart-matcher.js
 * Motor paralelo multi-núcleo de reconocimiento MindAR para todas las presentaciones simultáneamente:
 *  1) Distribuye todas las diapositivas en W Web Workers paralelos (1 por núcleo disponible, hasta 6).
 *  2) Evalúa el mejor puntaje de coincidencia (máximo de inliers homográficos) evitando que una diapositiva
 *     anterior con encabezado compartido "robe" la detección de otra diapositiva diferente.
 *  3) Detecta automáticamente diapositivas visualmente idénticas (doble correlación luminancia + bordes)
 *     y resuelve cualquier empate/conflicto eligiendo siempre la PRIMERA animación (menor targetIndex).
 *  4) Optimiza dummyRun() para compilar cada shader WebGL una sola vez por resolución única (~25x más rápido).
 */
(function (global) {
    'use strict';

    // 1. Capturar el código fuente del Worker embebido por MindAR 1.2.5 sin duplicar archivos externos
    const NativeBlob = global.Blob;
    let capturedWorkerSource = null;
    let cachedSmartWorkerSource = null;

    function obtenerCodigoWorkerParalelo() {
        if (cachedSmartWorkerSource) return cachedSmartWorkerSource;
        if (capturedWorkerSource) {
            cachedSmartWorkerSource = construirCodigoWorkerParalelo(capturedWorkerSource);
        }
        return cachedSmartWorkerSource;
    }

    if (typeof NativeBlob === 'function') {
        function SmartCaptureBlob(parts, options) {
            try {
                if (
                    !capturedWorkerSource &&
                    Array.isArray(parts) &&
                    parts.length === 1 &&
                    typeof parts[0] === 'string' &&
                    parts[0].indexOf('matchDetection') !== -1 &&
                    parts[0].indexOf('matchingDataList') !== -1
                ) {
                    capturedWorkerSource = parts[0];
                    // Restaurar Blob nativo inmediatamente una vez capturado el worker de MindAR
                    global.Blob = NativeBlob;
                }
            } catch (e) {}
            return new NativeBlob(parts, options);
        }
        SmartCaptureBlob.prototype = NativeBlob.prototype;
        try {
            Object.setPrototypeOf(SmartCaptureBlob, NativeBlob);
        } catch (e) {}
        global.Blob = SmartCaptureBlob;
    }

    // 2. Transformar el worker de MindAR para búsqueda paralela con puntaje de inliers + orden middle-out de escalas
    function construirCodigoWorkerParalelo(rawSrc) {
        if (!rawSrc || typeof rawSrc !== 'string') return null;

        const matchCaseRegex = /case"match":const e=n\.targetIndexes;let t=-1,s=null,r=null;for\(let f=0;f<e\.length;f\+\+\)\{const g=e\[f\],\{keyframeIndex:a,screenCoords:j,worldCoords:w,debugExtra:y\}=Gt\.matchDetection\(Kt\[g\],n\.featurePoints\);if\(r=y,a!==-1\)\{const m=St\.estimate\(\{screenCoords:j,worldCoords:w\}\);m&&\(t=g,s=m\);break\}\}postMessage\(\{type:"matchDone",targetIndex:t,modelViewTransform:s,debugExtra:r\}\);break;/;
        const geMethodNeedle = 'matchDetection(n,e){';

        if (!matchCaseRegex.test(rawSrc) || rawSrc.indexOf(geMethodNeedle) === -1) {
            return null;
        }

        // Orden middle-out de keyframes: evalúa primero las escalas medias (distancia real de aula)
        // y corta al instante si un keyframe obtiene >= 34 inliers sólidos; cubre el 100% de escalas si hace falta.
        const fastMethodCode =
            'matchDetectionFast(n,e){' +
                'let s=null;' +
                'const len=n.length;' +
                'const mid=len>>1;' +
                'for(let step=0;step<len;step++){' +
                    'const off=(step&1)?-((step+1)>>1):(step>>1);' +
                    'const l=mid+off;' +
                    'if(l<0||l>=len)continue;' +
                    'const{H:u,matches:f}=Je({keyframe:n[l],querypoints:e,querywidth:this.queryWidth,queryheight:this.queryHeight,debugMode:!1});' +
                    'if(u&&(s===null||s.matches.length<f.length)){' +
                        's={keyframeIndex:l,H:u,matches:f};' +
                        'if(f.length>=34)break;' +
                    '}' +
                '}' +
                'if(s===null)return{keyframeIndex:-1,inliers:0};' +
                'const r=[],i=[],h=n[s.keyframeIndex];' +
                'for(let l=0;l<s.matches.length;l++){' +
                    'const u=s.matches[l].querypoint,f=s.matches[l].keypoint;' +
                    'r.push({x:u.x,y:u.y});' +
                    'i.push({x:(f.x+.5)/h.scale,y:(f.y+.5)/h.scale,z:0});' +
                '}' +
                'return{screenCoords:r,worldCoords:i,keyframeIndex:s.keyframeIndex,inliers:s.matches.length};' +
            '}';

        const geIdx = rawSrc.indexOf(geMethodNeedle);
        let patched = rawSrc.slice(0, geIdx) + fastMethodCode + rawSrc.slice(geIdx);

        const smartMatchCase =
            'case"match":{' +
                'const e=n.targetIndexes||[];' +
                'if(!n.smartBestMatch){' +
                    'let t=-1,s=null,r=null;' +
                    'for(let f=0;f<e.length;f++){' +
                        'const g=e[f],{keyframeIndex:a,screenCoords:j,worldCoords:w,debugExtra:y}=Gt.matchDetection(Kt[g],n.featurePoints);' +
                        'if(r=y,a!==-1){const m=St.estimate({screenCoords:j,worldCoords:w});m&&(t=g,s=m);break}' +
                    '}' +
                    'postMessage({type:"matchDone",targetIndex:t,modelViewTransform:s,debugExtra:r});' +
                    'break;' +
                '}' +
                'const candidates=[];' +
                'for(let f=0;f<e.length;f++){' +
                    'const entry=e[f];' +
                    'const localIdx=typeof entry==="number"?entry:entry.local;' +
                    'const globalIdx=typeof entry==="number"?entry:entry.global;' +
                    'const kd=Kt[localIdx];' +
                    'if(!kd)continue;' +
                    'const res=Gt.matchDetectionFast(kd,n.featurePoints);' +
                    'if(res.keyframeIndex!==-1){' +
                        'const m=St.estimate({screenCoords:res.screenCoords,worldCoords:res.worldCoords});' +
                        'if(m)candidates.push({targetIndex:globalIdx,inliers:res.inliers,modelViewTransform:m});' +
                    '}' +
                '}' +
                'postMessage({type:"smartMatchDone",jobId:n.jobId,candidates});' +
                'break;' +
            '}';

        patched = patched.replace(matchCaseRegex, smartMatchCase);
        return patched;
    }

    // 3. Detector rápido (~50 ms) de diapositivas visualmente idénticas para unificarlas hacia la PRIMERA animación
    function detectarDuplicadosVisuales(trackingDataList) {
        const total = Array.isArray(trackingDataList) ? trackingDataList.length : 0;
        const canonico = new Int32Array(total);
        for (let i = 0; i < total; i++) canonico[i] = i;
        if (total < 2) return canonico;

        const W = 48;
        const H = 27;
        const N = W * H;
        const feats = new Array(total);

        const normalizar = (arr, suma) => {
            const media = suma / N;
            let s2 = 0;
            for (let k = 0; k < N; k++) {
                const v = arr[k] - media;
                arr[k] = v;
                s2 += v * v;
            }
            const inv = 1 / (Math.sqrt(s2) || 1);
            for (let k = 0; k < N; k++) arr[k] *= inv;
            return arr;
        };

        for (let i = 0; i < total; i++) {
            const td = trackingDataList[i];
            if (!Array.isArray(td) || td.length === 0) {
                feats[i] = null;
                continue;
            }
            const img = td[td.length - 1];
            if (!img || !img.data || !img.width || !img.height) {
                feats[i] = null;
                continue;
            }
            const lum = new Float32Array(N);
            let sumL = 0;
            for (let y = 0; y < H; y++) {
                const sy = Math.min(img.height - 1, Math.floor((y + 0.5) * img.height / H));
                const rowOff = sy * img.width;
                for (let x = 0; x < W; x++) {
                    const sx = Math.min(img.width - 1, Math.floor((x + 0.5) * img.width / W));
                    const val = img.data[rowOff + sx];
                    lum[y * W + x] = val;
                    sumL += val;
                }
            }
            const edg = new Float32Array(N);
            let sumE = 0;
            for (let y = 0; y < H; y++) {
                for (let x = 0; x < W; x++) {
                    const idx = y * W + x;
                    const gx = x > 0 ? Math.abs(lum[idx] - lum[idx - 1]) : 0;
                    const gy = y > 0 ? Math.abs(lum[idx] - lum[idx - W]) : 0;
                    const ev = gx + gy;
                    edg[idx] = ev;
                    sumE += ev;
                }
            }
            feats[i] = { lum: normalizar(lum, sumL), edg: normalizar(edg, sumE) };
        }

        // Comparar solo contra diapositivas anteriores ya canónicas para asignar siempre la PRIMERA coincidencia idéntica
        for (let j = 1; j < total; j++) {
            const fj = feats[j];
            if (!fj) continue;
            for (let i = 0; i < j; i++) {
                if (canonico[i] !== i) continue;
                const fi = feats[i];
                if (!fi) continue;
                let dotL = 0;
                let dotE = 0;
                const al = fi.lum, bl = fj.lum, ae = fi.edg, be = fj.edg;
                for (let k = 0; k < N; k++) {
                    dotL += al[k] * bl[k];
                    dotE += ae[k] * be[k];
                }
                // Umbral estricto (img >= 0.88 Y bordes >= 0.85): une diapositivas prácticamente idénticas
                // (p. ej. "Gracias por su atención." repetida en varias unidades) sin tocar portadas ni láminas distintas.
                if (dotL >= 0.88 && dotE >= 0.85) {
                    canonico[j] = i;
                    break;
                }
            }
        }
        return canonico;
    }

    // 4. Instalar el motor paralelo en window.MINDAR.IMAGE.Controller
    function instalarMotorParaleloMindAR() {
        const Controller = global.MINDAR && global.MINDAR.IMAGE && global.MINDAR.IMAGE.Controller;
        if (!Controller || !Controller.prototype || Controller.prototype.__smartMatcherInstalado) {
            return;
        }
        Controller.prototype.__smartMatcherInstalado = true;

        const origAddImageTargetsFromBuffer = Controller.prototype.addImageTargetsFromBuffer;
        const origWorkerMatch = Controller.prototype._workerMatch;
        const origDispose = Controller.prototype.dispose;

        function liberarPoolWorkers(ctrl) {
            if (!ctrl) return;
            if (Array.isArray(ctrl.__smartWorkers)) {
                for (let i = 0; i < ctrl.__smartWorkers.length; i++) {
                    const entry = ctrl.__smartWorkers[i];
                    try {
                        entry.worker.postMessage({ type: 'dispose' });
                        entry.worker.terminate();
                    } catch (e) {}
                }
                ctrl.__smartWorkers = null;
            }
            if (ctrl.__smartPending && typeof ctrl.__smartPending.forEach === 'function') {
                ctrl.__smartPending.forEach((resolve) => {
                    try { resolve([]); } catch (e) {}
                });
                ctrl.__smartPending.clear();
            }
            if (ctrl.__smartWorkerUrl) {
                try { URL.revokeObjectURL(ctrl.__smartWorkerUrl); } catch (e) {}
                ctrl.__smartWorkerUrl = null;
            }
        }

        Controller.prototype.addImageTargetsFromBuffer = function (buffer) {
            const result = origAddImageTargetsFromBuffer.call(this, buffer);

            // Optimizar tracker.dummyRun para calentar solo 1 vez por resolución única de shader (evita congelar el inicio)
            if (this.tracker && Array.isArray(this.tracker.trackingKeyframeList) && !this.tracker.__fastDummyPatched) {
                const tr = this.tracker;
                tr.__fastDummyPatched = true;
                tr.dummyRun = function (inputT) {
                    const dummyPose = [[1, 1, 1, 1], [1, 1, 1, 1], [1, 1, 1, 1]];
                    const vistos = new Set();
                    for (let s = 0; s < this.featurePointsListT.length; s++) {
                        const kf = this.trackingKeyframeList[s];
                        const key = kf ? `${kf.width}-${kf.height}-${kf.scale}` : String(s);
                        if (vistos.has(key)) continue;
                        vistos.add(key);
                        this.track(inputT, dummyPose, s);
                    }
                };
            }

            // Construir pool paralelo de Web Workers si pudimos parchear el worker nativo de MindAR
            liberarPoolWorkers(this);
            const matchingDataList = result && result.matchingDataList;
            const trackingDataList = result && result.trackingDataList;
            const smartWorkerSrc = obtenerCodigoWorkerParalelo();

            if (!smartWorkerSrc || !Array.isArray(matchingDataList) || matchingDataList.length <= 1) {
                return result;
            }

            try {
                // Unificar diapositivas visualmente idénticas hacia su primera aparición
                const canonico = detectarDuplicadosVisuales(trackingDataList);
                const activosUnicos = [];
                let plegados = 0;
                for (let i = 0; i < matchingDataList.length; i++) {
                    if (canonico[i] === i) {
                        activosUnicos.push(i);
                    } else {
                        plegados++;
                    }
                }
                this.__smartCanonicalMap = canonico;
                this.__smartActiveSet = new Set(activosUnicos);

                const hwCores = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) ? navigator.hardwareConcurrency : 4;
                const numWorkers = Math.min(6, Math.max(2, Math.min(activosUnicos.length, hwCores)));

                const workerBlob = new NativeBlob([smartWorkerSrc], { type: 'text/javascript;charset=utf-8' });
                const workerUrl = URL.createObjectURL(workerBlob);
                this.__smartWorkerUrl = workerUrl;
                this.__smartPending = new Map();
                this.__smartJobSeq = 1;
                this.__smartWorkers = [];

                for (let w = 0; w < numWorkers; w++) {
                    const sliceData = [];
                    const sliceIndexMap = new Map(); // globalIdx -> localIdx
                    for (let k = w; k < activosUnicos.length; k += numWorkers) {
                        const globalIdx = activosUnicos[k];
                        sliceIndexMap.set(globalIdx, sliceData.length);
                        sliceData.push(matchingDataList[globalIdx]);
                    }
                    if (sliceData.length === 0) continue;

                    const worker = new Worker(workerUrl, { name: `mindar-smart-${w}` });
                    const workerEntry = { worker, sliceIndexMap, pendingJobIds: new Set() };
                    worker.onmessage = (ev) => {
                        const d = ev && ev.data;
                        if (d && d.type === 'smartMatchDone') {
                            workerEntry.pendingJobIds.delete(d.jobId);
                            const resolver = this.__smartPending && this.__smartPending.get(d.jobId);
                            if (resolver) {
                                this.__smartPending.delete(d.jobId);
                                resolver(Array.isArray(d.candidates) ? d.candidates : []);
                            }
                        }
                    };
                    worker.onerror = (err) => {
                        console.warn('[MindAR SmartMatcher] Error en worker paralelo:', err);
                        workerEntry.pendingJobIds.forEach((jid) => {
                            const resolver = this.__smartPending && this.__smartPending.get(jid);
                            if (resolver) {
                                this.__smartPending.delete(jid);
                                resolver([]);
                            }
                        });
                        workerEntry.pendingJobIds.clear();
                    };

                    worker.postMessage({
                        type: 'setup',
                        inputWidth: this.inputWidth,
                        inputHeight: this.inputHeight,
                        projectionTransform: this.projectionTransform,
                        debugMode: false,
                        matchingDataList: sliceData
                    });

                    this.__smartWorkers.push(workerEntry);
                }

                // Reducir memoria del worker original (solo queda libre para trackUpdate)
                try {
                    this.worker.postMessage({
                        type: 'setup',
                        inputWidth: this.inputWidth,
                        inputHeight: this.inputHeight,
                        projectionTransform: this.projectionTransform,
                        debugMode: false,
                        matchingDataList: []
                    });
                } catch (e) {}

                console.log(
                    `[MindAR SmartMatcher] Activo: ${activosUnicos.length} objetivos únicos en ${this.__smartWorkers.length} núcleos paralelos` +
                    (plegados > 0 ? ` (${plegados} duplicadas idénticas unificadas a su primera animación)` : '')
                );
            } catch (errPool) {
                console.warn('[MindAR SmartMatcher] Usando modo estándar por respaldo:', errPool);
                liberarPoolWorkers(this);
            }

            return result;
        };

        Controller.prototype._workerMatch = function (featurePoints, targetIndexes) {
            if (!Array.isArray(this.__smartWorkers) || this.__smartWorkers.length === 0) {
                return origWorkerMatch.call(this, featurePoints, targetIndexes);
            }
            if (!Array.isArray(featurePoints) || featurePoints.length < 6 || !Array.isArray(targetIndexes) || targetIndexes.length === 0) {
                return Promise.resolve({ targetIndex: -1, modelViewTransform: null, debugExtra: null });
            }

            const activeSet = this.__smartActiveSet;
            const tareas = [];

            for (let w = 0; w < this.__smartWorkers.length; w++) {
                const workerEntry = this.__smartWorkers[w];
                const { worker, sliceIndexMap } = workerEntry;
                const batch = [];
                for (let i = 0; i < targetIndexes.length; i++) {
                    const gIdx = targetIndexes[i];
                    if (activeSet && !activeSet.has(gIdx)) continue;
                    const localIdx = sliceIndexMap.get(gIdx);
                    if (localIdx !== undefined) {
                        batch.push({ local: localIdx, global: gIdx });
                    }
                }
                if (batch.length === 0) continue;

                tareas.push(new Promise((resolve) => {
                    const jobId = this.__smartJobSeq++;
                    this.__smartPending.set(jobId, resolve);
                    if (workerEntry.pendingJobIds) workerEntry.pendingJobIds.add(jobId);
                    worker.postMessage({
                        type: 'match',
                        featurePoints,
                        targetIndexes: batch,
                        smartBestMatch: true,
                        jobId
                    });
                }));
            }

            if (tareas.length === 0) {
                return Promise.resolve({ targetIndex: -1, modelViewTransform: null, debugExtra: null });
            }

            return Promise.all(tareas).then((listas) => {
                const candidates = [];
                for (let i = 0; i < listas.length; i++) {
                    const arr = listas[i];
                    for (let j = 0; j < arr.length; j++) {
                        candidates.push(arr[j]);
                    }
                }

                if (candidates.length === 0) {
                    return { targetIndex: -1, modelViewTransform: null, debugExtra: null };
                }

                if (candidates.length === 1) {
                    return {
                        targetIndex: candidates[0].targetIndex,
                        modelViewTransform: candidates[0].modelViewTransform,
                        debugExtra: null
                    };
                }

                // Mejor coincidencia por inliers + desempate por similitud hacia la PRIMERA animación (menor targetIndex)
                let maxInliers = 0;
                for (let i = 0; i < candidates.length; i++) {
                    if (candidates[i].inliers > maxInliers) maxInliers = candidates[i].inliers;
                }

                // Si dos o más diapositivas son muy similares (dentro del 72% del mejor puntaje o <= 4 pts de diferencia),
                // se consideran en conflicto visual y gana siempre la PRIMERA animación registrada.
                const umbralConflicto = Math.max(6, Math.min(maxInliers - 4, Math.floor(maxInliers * 0.72)));
                let ganador = null;
                for (let i = 0; i < candidates.length; i++) {
                    const c = candidates[i];
                    if (c.inliers >= umbralConflicto) {
                        if (!ganador || c.targetIndex < ganador.targetIndex) {
                            ganador = c;
                        }
                    }
                }
                if (!ganador) ganador = candidates[0];

                return {
                    targetIndex: ganador.targetIndex,
                    modelViewTransform: ganador.modelViewTransform,
                    debugExtra: null
                };
            });
        };

        Controller.prototype.dispose = function () {
            liberarPoolWorkers(this);
            return origDispose.call(this);
        };
    }

    global.__MindARSmartMatcher = {
        install: instalarMotorParaleloMindAR,
        isReady: () => Boolean(capturedWorkerSource)
    };

    // Instalar automáticamente en cuanto el DOM o los scripts estén listos
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', instalarMotorParaleloMindAR);
    } else {
        instalarMotorParaleloMindAR();
    }
    global.addEventListener('load', instalarMotorParaleloMindAR);
})(window);
