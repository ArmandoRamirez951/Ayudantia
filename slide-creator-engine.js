/**
 * slide-creator-engine.js
 * ============================================================================
 * Capa de Lógica de Negocio separada de los componentes visuales:
 *  1. SlideCreationStateMachine : Máquina de estados explícita
 *     (idle, form, loading_mind, review_mind, loading_animation,
 *      select_animation, implementing, completed)
 *  2. SlideAnalyzerEngine       : Analizador profundo de diapositivas (OCR
 *     local con preprocesamiento de alto contraste + inspección multi-zona
 *     por Canvas 2D + clasificación semántica de coreografía visual)
 *  3. SlideAnimationGenerator   : Motor generador de escenas 3D A-Frame
 *     impulsado por el análisis de texto + Sistema Anti-Repetición
 *     (animacionesUsadas) que garantiza que cada diapositiva tenga una
 *     composición, coreografía, dirección de entrada, disposición espacial,
 *     ritmo (easing/stagger) y paleta únicos.
 * ============================================================================
 */
(function (global) {
    'use strict';

    // =========================================================================
    // 1. MÁQUINA DE ESTADOS EXPLÍCITA (SlideCreationStateMachine)
    // =========================================================================
    const STATES = Object.freeze({
        IDLE: 'idle',
        FORM: 'form',
        LOADING_MIND: 'loading_mind',
        REVIEW_MIND: 'review_mind',
        LOADING_ANIMATION: 'loading_animation',
        SELECT_ANIMATION: 'select_animation',
        IMPLEMENTING: 'implementing',
        COMPLETED: 'completed'
    });

    const ALLOWED_TRANSITIONS = Object.freeze({
        idle: ['form'],
        form: ['loading_mind', 'idle'],
        loading_mind: ['review_mind', 'form', 'idle'],
        review_mind: ['loading_animation', 'idle'],
        loading_animation: ['select_animation', 'review_mind', 'idle'],
        select_animation: ['loading_animation', 'implementing', 'idle'],
        implementing: ['completed', 'select_animation', 'idle'],
        completed: ['idle']
    });

    function crearContextoInicial() {
        return {
            runId: 0,
            nombrePresentacion: '',
            nombreDiapositiva: '',
            archivoFoto: null,
            fotoDataUrl: '',
            mindFile: null,
            nombreArchivoMind: '',
            analisisSistema: '',
            descripcionEditableSugerida: '',
            descripcionConfirmada: '',
            modoInformacionManual: false,
            textoExtraidoOCR: '',
            lineasDetectadasOCR: [],
            bloquesInformacion: [],
            tituloDetectadoEnImagen: '',
            deQueTrataLaDiapositiva: '',
            informacionQueProporciona: [],
            temaDetectado: '',
            subtemasDetectados: [],
            datosClaveDetectados: [],
            cifrasDetectadas: [],
            modoCoreografiaDetectado: '',
            categoriaVisualDetectada: '',
            conceptoVisualPrincipal: '',
            metadatosVisualesSemanticos: null,
            conceptosClave: [],
            pasosFlujo: [],
            metricasVisuales: null,
            codigoAnimacionGenerado: '',
            pythonCoreografiaActual: null,
            esPortada: false,
            es_portada: false,
            varianteIndex: 0,
            nombreVarianteActual: '',
            firmaAnimacionActual: '',
            registroGuardado: null,
            errorActual: null
        };
    }

    class SlideCreationStateMachine {
        constructor() {
            this.currentState = STATES.IDLE;
            this.context = crearContextoInicial();
            this.listeners = [];
        }

        getStates() {
            return STATES;
        }

        getState() {
            return this.currentState;
        }

        getContext() {
            return this.context;
        }

        updateContext(partial) {
            if (partial && typeof partial === 'object') {
                Object.assign(this.context, partial);
            }
            return this.context;
        }

        canTransitionTo(nextState) {
            const allowed = ALLOWED_TRANSITIONS[this.currentState] || [];
            return allowed.includes(nextState);
        }

        transitionTo(nextState, payload = {}) {
            if (!this.canTransitionTo(nextState)) {
                console.warn(
                    `[StateMachine] Transición bloqueada: ${this.currentState} -> ${nextState}`
                );
                return false;
            }
            const previousState = this.currentState;
            this.updateContext(payload);
            this.currentState = nextState;

            this.listeners.forEach((fn) => {
                try {
                    fn(this.currentState, previousState, this.context);
                } catch (err) {
                    console.error('[StateMachine] Error en listener:', err);
                }
            });
            return true;
        }

        reset() {
            const nextRunId = (this.context.runId || 0) + 1;
            const prevState = this.currentState;
            this.context = crearContextoInicial();
            this.context.runId = nextRunId;
            this.currentState = STATES.IDLE;

            this.listeners.forEach((fn) => {
                try {
                    fn(this.currentState, prevState, this.context);
                } catch (err) {
                    console.error('[StateMachine] Error en listener durante reset:', err);
                }
            });
            return true;
        }

        onStateChange(listener) {
            if (typeof listener === 'function') {
                this.listeners.push(listener);
            }
        }
    }

    // =========================================================================
    // 2. ANALIZADOR PROFUNDO DE DIAPOSITIVAS (SlideAnalyzerEngine)
    // =========================================================================
    const DOMINIOS_TEMATICOS = [
        {
            id: 'investigacion',
            nombre: 'Metodología de la Investigación y Ciencia Aplicada',
            keywords: [
                'metodologia', 'investigacion', 'cientifico', 'ciencia', 'hipotesis',
                'experimento', 'observacion', 'metodo', 'estudio', 'analisis',
                'teoria', 'muestra', 'cualitativa', 'cuantitativa', 'exploratoria',
                'descriptiva', 'laboratorio', 'evidencia', 'fundamentos', 'variables',
                'problema', 'marco', 'teorico', 'instrumento', 'validacion', 'campo'
            ],
            conceptosDefault: ['Observacion', 'Hipotesis', 'Experimentacion', 'Evidencia'],
            subtemasDefault: [
                'Planteamiento del problema y delimitación del objeto de estudio',
                'Formulación de hipótesis y definición de variables de investigación',
                'Diseño metodológico: enfoque cuantitativo, cualitativo y mixto',
                'Recolección de datos, validación empírica y conclusiones científicas'
            ],
            datosClaveDefault: [
                'Rigor Metodológico: Validación sistemática basada en evidencia verificable',
                'Estructura Empírica: Control de variables e instrumentos de medición confiables',
                'Ciclo Científico: Observación -> Hipótesis -> Experimentación -> Conclusión',
                'Impacto Académico: Generación de conocimiento reproducible y objetivo'
            ],
            pasosDefault: ['1. Observar', '2. Hipotesis', '3. Experimento', '4. Conclusion'],
            proposito: 'Exponer de manera estructurada los fundamentos del método científico, las fases de validación empírica, la clasificación metodológica y el análisis riguroso de evidencia dentro del proceso de investigación.'
        },
        {
            id: 'sistemas',
            nombre: 'Sistemas de Información, Arquitectura de Software y Tecnología',
            keywords: [
                'sistema', 'sistemas', 'software', 'programacion', 'datos', 'base',
                'red', 'redes', 'arquitectura', 'codigo', 'algoritmo', 'computacion',
                'informatica', 'digital', 'servidor', 'nube', 'seguridad', 'tecnologia',
                'web', 'aplicacion', 'desarrollo', 'ia', 'virtual', 'realidad',
                'hardware', 'interfaz', 'cliente', 'api', 'procesamiento', 'automatizacion'
            ],
            conceptosDefault: ['Arquitectura', 'Procesamiento', 'Datos', 'Innovacion'],
            subtemasDefault: [
                'Arquitectura de componentes y flujo de entrada/procesamiento/salida',
                'Gestión de bases de datos, almacenamiento e integridad de la información',
                'Infraestructura de red, comunicación cliente-servidor y servicios en la nube',
                'Automatización de procesos, seguridad informática y experiencia de usuario'
            ],
            datosClaveDefault: [
                'Flujo Operativo: Entrada de datos -> Procesamiento lógico -> Salida de información',
                'Escalabilidad: Diseño modular de alta disponibilidad y rendimiento',
                'Integración Digital: Interconexión entre capas de interfaz, lógica y persistencia',
                'Seguridad y Control: Trazabilidad de transacciones y protección de activos'
            ],
            pasosDefault: ['1. Entrada', '2. Proceso', '3. Almacen', '4. Salida'],
            proposito: 'Representar la arquitectura lógica y física del sistema tecnológico, detallando cómo interactúan sus módulos, el flujo de transformación de datos y los mecanismos de automatización.'
        },
        {
            id: 'finanzas',
            nombre: 'Contabilidad, Finanzas Corporativas y Análisis Económico',
            keywords: [
                'contabilidad', 'contaduria', 'finanzas', 'financiero', 'costo', 'costos',
                'presupuesto', 'balance', 'activo', 'pasivo', 'capital', 'impuesto',
                'fiscal', 'auditoria', 'economia', 'inversion', 'rentabilidad', 'ingresos',
                'estados', 'flujo', 'efectivo', 'mercado', 'credito', 'liquidez', 'utilidad'
            ],
            conceptosDefault: ['Balance', 'Rentabilidad', 'Liquidez', 'Patrimonio'],
            subtemasDefault: [
                'Estructura del balance general: relación entre activos, pasivos y capital contable',
                'Estado de resultados, análisis de ingresos, costos operativos y márgenes de utilidad',
                'Indicadores financieros de liquidez, solvencia, endeudamiento y rentabilidad',
                'Planeación presupuestaria, auditoría fiscal y toma de decisiones de inversión'
            ],
            datosClaveDefault: [
                'Ecuación Contable: Activo Total = Pasivo + Capital Contable',
                'Indicadores KPI: Evaluación de liquidez, flujo de efectivo y retorno (ROI)',
                'Control Presupuestal: Optimización de costos y maximización del valor patrimonial',
                'Normatividad: Cumplimiento de normas de información financiera y transparencia'
            ],
            pasosDefault: ['1. Registro', '2. Clasificar', '3. Balance', '4. Reporte'],
            proposito: 'Analizar la situación financiera y contable de la organización, facilitando la interpretación de estados financieros, razones de rentabilidad y decisiones estratégicas de asignación de capital.'
        },
        {
            id: 'administracion',
            nombre: 'Administración Estratégica, Gestión y Desarrollo Organizacional',
            keywords: [
                'administracion', 'gestion', 'empresa', 'organizacion', 'estrategia',
                'planeacion', 'liderazgo', 'recursos', 'humanos', 'operaciones',
                'calidad', 'proceso', 'procesos', 'proyecto', 'objetivos', 'metas',
                'direccion', 'control', 'marketing', 'mercadotecnia', 'negocios', 'foda'
            ],
            conceptosDefault: ['Planeacion', 'Organizacion', 'Direccion', 'Control'],
            subtemasDefault: [
                'Planeación estratégica: definición de misión, visión, objetivos y metas medibles',
                'Diseño organizacional: asignación eficiente de recursos, funciones y talento humano',
                'Dirección y liderazgo: coordinación de equipos, comunicación y toma de decisiones',
                'Control y mejora continua: evaluación de indicadores de desempeño y calidad'
            ],
            datosClaveDefault: [
                'Proceso Administrativo: Planear -> Organizar -> Dirigir -> Controlar',
                'Eficiencia Operativa: Optimización de recursos para alcanzar metas institucionales',
                'Gestión del Talento: Liderazgo colaborativo y alineación con la cultura organizacional',
                'Mejora Continua: Monitoreo de KPIs y retroalimentación estratégica'
            ],
            pasosDefault: ['1. Planear', '2. Organizar', '3. Dirigir', '4. Controlar'],
            proposito: 'Ilustrar las fases del proceso administrativo y la gestión estratégica de recursos para lograr la competitividad, eficiencia operativa y cumplimiento de objetivos en la organización.'
        },
        {
            id: 'estadistica',
            nombre: 'Estadística Aplicada, Métricas y Visualización de Datos',
            keywords: [
                'estadistica', 'grafica', 'metricas', 'probabilidad', 'tendencia',
                'indicadores', 'kpi', 'resultados', 'encuesta', 'poblacion',
                'frecuencia', 'media', 'varianza', 'correlacion', 'proyeccion',
                'evaluacion', 'medicion', 'reporte', 'distribucion', 'porcentaje'
            ],
            conceptosDefault: ['Muestreo', 'Tendencia', 'Metricas', 'Proyeccion'],
            subtemasDefault: [
                'Recolección y depuración de datos muestrales representativos de la población',
                'Análisis estadístico descriptivo: medidas de tendencia central y dispersión',
                'Representación visual mediante gráficas comparativas, histogramas y series',
                'Interpretación de correlaciones, proyecciones e inferencia para toma de decisiones'
            ],
            datosClaveDefault: [
                'Muestreo y Datos: Representatividad estadística y confiabilidad cuantitativa',
                'Tendencias Centrales: Comportamiento de media, mediana, varianza y desviación',
                'Visualización Analítica: Conversión de datos crudos en patrones interpretables',
                'Modelado Predictivo: Proyección de escenarios basada en evidencia histórica'
            ],
            pasosDefault: ['1. Recolectar', '2. Procesar', '3. Graficar', '4. Interpretar'],
            proposito: 'Comprender el comportamiento cuantitativo de los fenómenos estudiados a través del análisis estadístico, gráficas comparativas e interpretación de tendencias y métricas.'
        }
    ];

    function normalizarASCII(str) {
        return String(str || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^\x20-\x7E\n]/g, '')
            .trim();
    }

    function normalizarMinusculas(str) {
        return normalizarASCII(str).toLowerCase();
    }

    // Hash determinístico FNV-1a de 32 bits para sembrar variaciones únicas por texto de diapositiva
    function hashTextoDeterministico(str) {
        const s = String(str || 'diapositiva_uabc');
        let h = 0x811c9dc5;
        for (let i = 0; i < s.length; i++) {
            h ^= s.charCodeAt(i);
            h = Math.imul(h, 0x01000193);
        }
        return h >>> 0;
    }

    function clasificarNombreColorRGB(r, g, b) {
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const sat = max === 0 ? 0 : (max - min) / max;

        if (lum > 225 && sat < 0.15) return 'Blanco / Gris Muy Claro';
        if (lum < 38) return 'Negro / Azul Noche Profundo';
        if (sat < 0.18) return lum > 135 ? 'Gris Plata' : 'Gris Pizarra';

        if (b > r + 25 && b > g + 15) {
            return lum < 100 ? 'Azul Marino Institucional' : 'Azul Celeste / Cian';
        }
        if (g > r + 15 && g >= b) {
            return lum < 110 ? 'Verde Esmeralda Institucional' : 'Verde Neón / Menta';
        }
        if (r > b + 35 && g > b + 25) {
            return r > g + 35 ? 'Naranja Ámbar' : 'Dorado / Amarillo Ocre';
        }
        if (r > g + 30 && r > b + 20) {
            return 'Rojo Carmesí / Coral';
        }
        if (r > g + 20 && b > g + 20) {
            return 'Púrpura / Magenta';
        }
        return 'Azul Corporativo';
    }

    function analizarEstructuraVisualProfundaCanvas(imgObj) {
        const w = 360;
        const h = 202;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(imgObj, 0, 0, w, h);
        const data = ctx.getImageData(0, 0, w, h).data;

        let sumLum = 0;
        let sumLumSq = 0;
        let colorfulPixels = 0;
        const conteoColores = {};

        let edgesHeader = 0;
        let edgesLeft = 0;
        let edgesCenter = 0;
        let edgesRight = 0;
        let edgesFooter = 0;
        let bloquesGraficosColor = 0;

        const lum = new Float32Array(w * h);
        const satMap = new Float32Array(w * h);

        for (let i = 0; i < w * h; i++) {
            const r = data[i * 4];
            const g = data[i * 4 + 1];
            const b = data[i * 4 + 2];
            const l = 0.299 * r + 0.587 * g + 0.114 * b;
            lum[i] = l;
            sumLum += l;
            sumLumSq += l * l;

            const maxC = Math.max(r, g, b);
            const minC = Math.min(r, g, b);
            const delta = maxC - minC;
            satMap[i] = maxC > 0 ? delta / maxC : 0;

            if (delta > 42) {
                colorfulPixels++;
            }

            if (i % 9 === 0) {
                const nombreColor = clasificarNombreColorRGB(r, g, b);
                conteoColores[nombreColor] = (conteoColores[nombreColor] || 0) + 1;
            }
        }

        for (let y = 2; y < h - 2; y++) {
            for (let x = 2; x < w - 2; x++) {
                const idx = y * w + x;
                const gx = Math.abs(lum[idx + 1] - lum[idx - 1]);
                const gy = Math.abs(lum[idx + w] - lum[idx - w]);
                const grad = gx + gy;

                if (grad > 36) {
                    if (y < h * 0.25) {
                        edgesHeader++;
                    } else if (y > h * 0.82) {
                        edgesFooter++;
                    } else {
                        if (x < w * 0.34) edgesLeft++;
                        else if (x < w * 0.67) edgesCenter++;
                        else edgesRight++;
                    }
                }
                if (satMap[idx] > 0.35 && grad > 28) {
                    bloquesGraficosColor++;
                }
            }
        }

        const totalPix = w * h;
        const avgLum = sumLum / totalPix;
        const varianceLum = Math.max(0, (sumLumSq / totalPix) - (avgLum * avgLum));
        const stdContrast = Math.sqrt(varianceLum);
        const ratioColor = Math.round((colorfulPixels / totalPix) * 100);
        const totalEdges = edgesHeader + edgesLeft + edgesCenter + edgesRight + edgesFooter;

        const paletaOrdenada = Object.entries(conteoColores)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 4)
            .map(([nombre, cuenta]) => {
                const pct = Math.max(1, Math.round((cuenta / (totalPix / 9)) * 100));
                return `${nombre} (${pct}%)`;
            });

        const fondoTipo = avgLum > 155
            ? 'fondo claro de alta legibilidad'
            : (avgLum > 85 ? 'fondo intermedio contrastado' : 'fondo oscuro / modo presentación de alto impacto');

        const nivelContraste = stdContrast > 62
            ? 'Alto (óptimo para detección inmediata por cámara AR)'
            : (stdContrast > 38 ? 'Medio-Alto (adecuado para seguimiento estable en cámara AR)' : 'Moderado');

        const elementosDetectados = [];
        let layoutDetectado = 'central';
        if (edgesHeader > 320) {
            elementosDetectados.push('Franja superior con título principal y encabezado jerárquico resaltado');
        }
        if (edgesLeft > 380 && edgesRight > 380 && edgesCenter > 300) {
            elementosDetectados.push('Retícula de 3 bloques o matriz conceptual distribuida en izquierda, centro y derecha');
            layoutDetectado = 'matriz_triple';
        } else if (edgesLeft > 420 && edgesRight > 420) {
            elementosDetectados.push('Diseño comparativo en 2 columnas principales (bloques informativos izquierdo y derecho)');
            layoutDetectado = 'columnas_comparativas';
        } else if (edgesCenter > 450) {
            elementosDetectados.push('Composición central focalizada con listado de conceptos o esquema nuclear');
            layoutDetectado = 'nuclear_central';
        } else {
            elementosDetectados.push('Estructura expositiva con bloques de síntesis textual');
        }

        if (bloquesGraficosColor > 650 || ratioColor >= 18) {
            elementosDetectados.push('Presencia de diagramas cromáticos, recuadros ilustrados, iconos o gráficos de apoyo visual');
        }
        if (edgesFooter > 220) {
            elementosDetectados.push('Franja inferior con notas de cierre, referencias o indicadores de pie de lámina');
        }

        return {
            anchoOriginal: imgObj.naturalWidth || imgObj.width || 1280,
            altoOriginal: imgObj.naturalHeight || imgObj.height || 720,
            aspectRatio: ((imgObj.naturalWidth || 16) / (imgObj.naturalHeight || 9)).toFixed(2),
            fondoTipo,
            nivelContraste,
            stdContrast: Math.round(stdContrast),
            ratioColor,
            totalEdges,
            layoutDetectado,
            paletaDominante: paletaOrdenada,
            elementosDetectados,
            zonas: {
                encabezado: edgesHeader,
                izquierda: edgesLeft,
                centro: edgesCenter,
                derecha: edgesRight,
                pie: edgesFooter
            }
        };
    }

    function crearDataUrlPreprocesadaParaOCR(imgObj) {
        try {
            const rawW = imgObj.naturalWidth || imgObj.width || 960;
            const rawH = imgObj.naturalHeight || imgObj.height || 540;
            const targetW = Math.min(1280, Math.max(780, rawW));
            const targetH = Math.max(200, Math.round((rawH * targetW) / rawW));

            const canvas = document.createElement('canvas');
            canvas.width = targetW;
            canvas.height = targetH;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(imgObj, 0, 0, targetW, targetH);

            const imgData = ctx.getImageData(0, 0, targetW, targetH);
            const d = imgData.data;

            let sumL = 0;
            const nPix = targetW * targetH;
            for (let i = 0; i < nPix; i++) {
                sumL += 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
            }
            const avgL = sumL / nPix;
            const invertir = avgL < 115;

            for (let i = 0; i < nPix; i++) {
                const off = i * 4;
                let l = 0.299 * d[off] + 0.587 * d[off + 1] + 0.114 * d[off + 2];
                if (invertir) {
                    l = 255 - l;
                }
                const contrast = 1.35;
                let c = (l - 128) * contrast + 128;
                c = Math.max(0, Math.min(255, Math.round(c)));
                d[off] = c;
                d[off + 1] = c;
                d[off + 2] = c;
            }
            ctx.putImageData(imgData, 0, 0);
            return canvas.toDataURL('image/png');
        } catch (e) {
            return null;
        }
    }

    async function asegurarTesseractYEjecutarOCR(imgObj, fallbackDataUrl) {
        if (typeof document !== 'undefined' && (!global.Tesseract || typeof global.Tesseract.recognize !== 'function')) {
            try {
                await new Promise((resolve) => {
                    const existing = document.querySelector('script[data-tesseract-ocr="1"]');
                    if (existing) {
                        existing.addEventListener('load', resolve, { once: true });
                        existing.addEventListener('error', resolve, { once: true });
                        setTimeout(resolve, 2500);
                        return;
                    }
                    const sc = document.createElement('script');
                    sc.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
                    sc.async = true;
                    sc.setAttribute('data-tesseract-ocr', '1');
                    sc.onload = resolve;
                    sc.onerror = resolve;
                    document.head.appendChild(sc);
                    setTimeout(resolve, 2800);
                });
            } catch (e) {}
        }

        if (!global.Tesseract || typeof global.Tesseract.recognize !== 'function') {
            return '';
        }

        try {
            const srcParaOCR = crearDataUrlPreprocesadaParaOCR(imgObj) || fallbackDataUrl;
            const ocrPromise = global.Tesseract.recognize(srcParaOCR, 'spa+eng');
            const timeoutPromise = new Promise((resolve) => setTimeout(() => resolve(null), 5500));
            const result = await Promise.race([ocrPromise, timeoutPromise]);
            if (result && result.data && result.data.text) {
                return String(result.data.text)
                    .replace(/[^\x20-\x7E\xA1-\xFF\n]/g, ' ')
                    .trim();
            }
        } catch (e) {}
        return '';
    }

    function detectarDominioTematico(textoCombinado) {
        const clean = normalizarMinusculas(textoCombinado);
        let mejorDominio = null;
        let maxScore = 0;

        for (const dom of DOMINIOS_TEMATICOS) {
            let score = 0;
            for (const kw of dom.keywords) {
                if (clean.includes(kw)) {
                    score += kw.length >= 7 ? 3 : 2;
                }
            }
            if (score > maxScore) {
                maxScore = score;
                mejorDominio = dom;
            }
        }

        if (!mejorDominio) {
            return {
                id: 'academico',
                nombre: 'Presentación Académica y Desarrollo Conceptual Universitario (UABC)',
                conceptosDefault: ['Analisis', 'Conceptos', 'Aplicacion', 'Sintesis'],
                subtemasDefault: [
                    'Introducción conceptual y definición del tema central de la unidad',
                    'Estructura teórica, clasificación de componentes y características principales',
                    'Análisis comparativo de casos, evidencias y elementos gráficos de la lámina',
                    'Aplicación práctica, conclusiones académicas y síntesis del aprendizaje'
                ],
                datosClaveDefault: [
                    'Eje Temático: Estructura conceptual alineada al programa de la asignatura',
                    'Metodología Expositiva: Integración de definiciones clave y esquemas visuales',
                    'Síntesis Visual: Organización jerárquica para facilitar la retención en 3D',
                    'Objetivo Didáctico: Comprensión integral de los fundamentos presentados'
                ],
                pasosDefault: ['1. Introduccion', '2. Desarrollo', '3. Analisis', '4. Conclusion'],
                proposito: 'Presentar de manera estructurada los conceptos fundamentales, subtemas y relaciones clave de la unidad académica para facilitar su comprensión interactiva en Realidad Aumentada.'
            };
        }
        return mejorDominio;
    }

    // =========================================================================
    // CLASIFICADOR SEMÁNTICO DE COREOGRAFÍA VISUAL SEGÚN EL ANÁLISIS DE TEXTO
    // Categorías:
    //  - 'metricas_datos'         : Datos, cifras, porcentajes, indicadores, KPIs
    //  - 'procesos_secuencias'    : Procesos, pasos, etapas, flujos secuenciales
    //  - 'conceptos_definiciones' : Conceptos clave, definiciones, teorías, fundamentos
    //  - 'comparativas_listas'    : Comparativas, clasificaciones, tipos, listas duales
    // =========================================================================
    function analizarCoreografiaPorTexto(textoCompleto, metricasVisuales) {
        const clean = normalizarMinusculas(textoCompleto);

        // Extraer cifras, porcentajes o valores numéricos presentes en el texto de la diapositiva
        const matchesCifras = String(textoCompleto || '')
            .replace(/\b\d+\s*[x×]\s*\d+\s*px\b/gi, '') // ignorar resolución de imagen
            .replace(/\(\d+%\)/g, '') // ignorar porcentajes de paleta del reporte
            .match(/\b\d+(?:[.,]\d+)?%?/g) || [];
        const cifrasReales = matchesCifras.filter((n) => !['1', '2', '3', '4', '5'].includes(n)).slice(0, 4);

        let scoreMetricas = cifrasReales.length * 4;
        let scoreProcesos = 0;
        let scoreConceptos = 0;
        let scoreComparativas = 0;

        const kwMetricas = ['porcentaje', 'cifra', 'tasa', 'indicador', 'kpi', 'estadistica', 'grafica', 'medicion', 'crecimiento', 'resultado', 'costo', 'presupuesto', 'balance', 'probabilidad', 'frecuencia', 'muestra', 'total', 'promedio'];
        const kwProcesos = ['proceso', 'paso', 'pasos', 'etapa', 'etapas', 'fase', 'fases', 'secuencia', 'flujo', 'ciclo', 'procedimiento', 'metodo', 'metodologia', 'implementacion', 'desarrollo', 'seguimiento', 'ruta', 'primero', 'segundo'];
        const kwConceptos = ['concepto', 'definicion', 'fundamento', 'teoria', 'principio', 'significado', 'que es', 'introduccion', 'estudio', 'ciencia', 'modelo', 'arquitectura', 'naturaleza', 'objetivo', 'importancia'];
        const kwComparativas = ['comparacion', 'comparativa', 'diferencia', 'vs', 'tipos', 'clasificacion', 'cualitativa', 'cuantitativa', 'ventajas', 'desventajas', 'caracteristicas', 'elementos', 'categorias', 'lista', 'columnas', 'enfoques'];

        kwMetricas.forEach((k) => { if (clean.includes(k)) scoreMetricas += 3; });
        kwProcesos.forEach((k) => { if (clean.includes(k)) scoreProcesos += 3; });
        kwConceptos.forEach((k) => { if (clean.includes(k)) scoreConceptos += 3; });
        kwComparativas.forEach((k) => { if (clean.includes(k)) scoreComparativas += 3; });

        if (metricasVisuales && metricasVisuales.layoutDetectado === 'columnas_comparativas') {
            scoreComparativas += 4;
        } else if (metricasVisuales && metricasVisuales.layoutDetectado === 'matriz_triple') {
            scoreProcesos += 3;
        }

        const ranking = [
            { modo: 'metricas_datos', score: scoreMetricas, etiqueta: 'Métricas, Cifras e Indicadores Progresivos' },
            { modo: 'procesos_secuencias', score: scoreProcesos, etiqueta: 'Secuencia Escalonada (Stagger) y Flujo Direccional' },
            { modo: 'comparativas_listas', score: scoreComparativas, etiqueta: 'Comparativa Dual con Entrada desde Ejes Opuestos' },
            { modo: 'conceptos_definiciones', score: scoreConceptos, etiqueta: 'Revelado Multicapa en Eje Z y Despliegue Conceptual' }
        ].sort((a, b) => b.score - a.score);

        return {
            modoPrincipal: ranking[0].modo,
            etiquetaCoreografia: ranking[0].etiqueta,
            rankingModos: ranking.map((r) => r.modo),
            cifrasDetectadas: cifrasReales
        };
    }

    // =========================================================================
    // INTÉRPRETE SEMÁNTICO DE CONCEPTO VISUAL PRINCIPAL POR TEMA DE DIAPOSITIVA
    // Clasifica el tema y extrae el concepto visual 3D que mejor representa la lámina:
    //  1. 'finanzas_metricas'    : Finanzas, ventas, métricas, contabilidad o crecimiento
    //  2. 'tecnologia_redes_ia'  : Tecnología, redes, nube, software, datos o IA
    //  3. 'procesos_operacion'   : Procesos, operación, logística, gestión o industria
    //  4. 'seguridad_normas'     : Seguridad, normas, auditoría, leyes o protección
    //  5. 'ciencia_educacion'    : Ciencia, educación, salud, metodología o teoría
    //  6. 'insignia_conceptual'  : Otros temas específicos (composición e insignia dinámica)
    // =========================================================================
    function interpretarConceptoVisualSemantico(textoCompleto, dominio, conceptosClave, cifrasDetectadas) {
        const clean = normalizarMinusculas(textoCompleto);
        const cifras = Array.isArray(cifrasDetectadas) ? cifrasDetectadas : [];

        const reglasVisuales = [
            {
                categoriaId: 'finanzas_metricas',
                etiquetaTema: 'Finanzas, Ventas, Métricas y Crecimiento',
                conceptoVisualBase: 'Gráfica de Barras 3D en Crecimiento, Flechas Ascendentes y Anillo de Porcentaje',
                keywords: [
                    'finanzas', 'financiero', 'ventas', 'metrica', 'metricas', 'crecimiento',
                    'contabilidad', 'contaduria', 'costo', 'costos', 'presupuesto', 'balance',
                    'activo', 'pasivo', 'capital', 'inversion', 'rentabilidad', 'ingresos',
                    'utilidad', 'liquidez', 'mercado', 'economia', 'estadistica', 'kpi',
                    'porcentaje', 'tasa', 'grafica', 'proyeccion', 'ganancia', 'valor'
                ],
                bonusDominio: ['finanzas', 'estadistica']
            },
            {
                categoriaId: 'tecnologia_redes_ia',
                etiquetaTema: 'Tecnología, Redes, Nube, Software e Inteligencia Artificial',
                conceptoVisualBase: 'Red Neuronal de Nodos Interconectados con Pulsos de Energía y Esfera de Datos',
                keywords: [
                    'tecnologia', 'redes', 'nube', 'cloud', 'software', 'inteligencia',
                    'artificial', 'sistema', 'sistemas', 'programacion', 'codigo',
                    'algoritmo', 'computacion', 'informatica', 'digital', 'servidor',
                    'aplicacion', 'hardware', 'base de datos', 'automatizacion',
                    'virtual', 'realidad', 'cibernetico', 'plataforma'
                ],
                bonusDominio: ['sistemas']
            },
            {
                categoriaId: 'procesos_operacion',
                etiquetaTema: 'Procesos, Operación, Logística e Industria',
                conceptoVisualBase: 'Tren de Engranajes Sincronizados 3D, Bloques de Ensamblaje y Flujo Secuencial',
                keywords: [
                    'proceso', 'procesos', 'operacion', 'operaciones', 'logistica',
                    'industria', 'industrial', 'produccion', 'cadena', 'suministro',
                    'manufactura', 'flujo', 'etapa', 'etapas', 'paso', 'pasos', 'ciclo',
                    'procedimiento', 'implementacion', 'ejecucion', 'planeacion',
                    'organizacion', 'administracion', 'eficiencia', 'planta', 'ensamblaje'
                ],
                bonusDominio: ['administracion']
            },
            {
                categoriaId: 'seguridad_normas',
                etiquetaTema: 'Seguridad, Normas, Auditoría y Protección',
                conceptoVisualBase: 'Escudo Holográfico 3D con Haz Láser de Escaneo Vertical y Sello de Validación',
                keywords: [
                    'seguridad', 'norma', 'normas', 'normatividad', 'auditoria', 'proteccion',
                    'control', 'calidad', 'riesgo', 'riesgos', 'cumplimiento', 'legal',
                    'juridico', 'fiscal', 'impuesto', 'regulacion', 'privacidad',
                    'cifrado', 'defensa', 'verificacion', 'validacion', 'certificacion',
                    'estandar', 'protocolo', 'integridad', 'etica'
                ],
                bonusDominio: []
            },
            {
                categoriaId: 'ciencia_educacion',
                etiquetaTema: 'Ciencia, Educación, Salud y Conceptos Teóricos',
                conceptoVisualBase: 'Estructura Orbital Atómica/Molecular 3D con Capas Desplegables en Eje Z',
                keywords: [
                    'ciencia', 'cientifico', 'cientifica', 'educacion', 'salud', 'teoria',
                    'teorico', 'metodologia', 'investigacion', 'hipotesis', 'experimento',
                    'observacion', 'laboratorio', 'biologia', 'medicina', 'quimica', 'fisica',
                    'academico', 'universidad', 'aprendizaje', 'conocimiento', 'estudio',
                    'epistemologia', 'fundamento', 'fundamentos', 'evidencia', 'descubrimiento'
                ],
                bonusDominio: ['investigacion', 'academico']
            }
        ];

        const puntuaciones = reglasVisuales.map((regla) => {
            let score = 0;
            regla.keywords.forEach((kw) => {
                if (clean.includes(kw)) {
                    score += kw.length >= 7 ? 4 : 3;
                }
            });
            if (dominio && regla.bonusDominio.includes(dominio.id)) {
                score += 3;
            }
            if (regla.categoriaId === 'finanzas_metricas' && cifras.length >= 2) {
                score += 5;
            }
            return { ...regla, score };
        }).sort((a, b) => b.score - a.score);

        const mejor = puntuaciones[0];
        const conceptoNuclear = (Array.isArray(conceptosClave) && conceptosClave.length > 0)
            ? conceptosClave[0]
            : 'Concepto';

        // Si ningún tema específico alcanzó umbral claro, usar la fábrica de Insignia Conceptual Dinámica ("Otros temas específicos")
        if (!mejor || mejor.score < 3) {
            return {
                categoriaId: 'insignia_conceptual',
                etiquetaTema: 'Composición Conceptual e Insignia Holográfica Dinámica',
                conceptoVisualPrincipal: `Insignia Holográfica 3D para "${conceptoNuclear}"`,
                rankingCategorias: ['insignia_conceptual', ...puntuaciones.map((p) => p.categoriaId)],
                entidadesClave: Array.isArray(conceptosClave) ? conceptosClave.slice(0, 4) : ['Concepto', 'Síntesis'],
                cifraDestacada: cifras[0] || '100%'
            };
        }

        return {
            categoriaId: mejor.categoriaId,
            etiquetaTema: mejor.etiquetaTema,
            conceptoVisualPrincipal: `${mejor.conceptoVisualBase} (${conceptoNuclear})`,
            rankingCategorias: [mejor.categoriaId, ...puntuaciones.filter((p) => p.categoriaId !== mejor.categoriaId).map((p) => p.categoriaId), 'insignia_conceptual'],
            entidadesClave: Array.isArray(conceptosClave) ? conceptosClave.slice(0, 4) : ['Concepto', 'Síntesis'],
            cifraDestacada: cifras[0] || '+94%'
        };
    }

    function extraerConceptosClaveDeTexto(nombrePres, nombreDiap, textoExtra, dominio) {
        const stopwords = new Set([
            'para', 'como', 'este', 'esta', 'estos', 'estas', 'sobre', 'entre',
            'desde', 'hasta', 'donde', 'cuando', 'porque', 'unidad', 'tema',
            'diapositiva', 'presentacion', 'clase', 'introduccion', 'parte',
            'con', 'del', 'las', 'los', 'una', 'uno', 'unos', 'unas', 'por',
            'que', 'lamina', 'captura', 'actualizada', 'archivo', 'datos',
            'informacion', 'contenido', 'sistema', 'analisis', 'titulo',
            'central', 'clasificacion', 'disciplinar', 'subtemas', 'estructura'
        ]);

        const fuenteLimpia = `${textoExtra || ''} ${nombreDiap} ${nombrePres}`
            .replace(/\bdiapositiva\s*\d*\b/gi, ' ')
            .replace(/\bunidad\s*[ivxlcdm0-9]+\b/gi, ' ');

        const palabras = normalizarASCII(fuenteLimpia)
            .replace(/[^a-zA-Z0-9\s]/g, ' ')
            .split(/\s+/)
            .filter((w) => w.length >= 4 && !/^\d+$/.test(w) && !stopwords.has(w.toLowerCase()));

        const unicas = [];
        for (const p of palabras) {
            const cap = p.charAt(0).toUpperCase() + p.slice(1).toLowerCase();
            if (!unicas.some((u) => u.toLowerCase() === cap.toLowerCase())) {
                unicas.push(cap);
            }
            if (unicas.length >= 6) break;
        }

        let idxFallback = 0;
        while (unicas.length < 4) {
            const fallback = dominio.conceptosDefault[idxFallback++] || 'Conocimiento';
            if (!unicas.some((u) => u.toLowerCase() === fallback.toLowerCase())) {
                unicas.push(fallback);
            } else if (idxFallback > 6) {
                unicas.push('Sintesis');
            }
        }
        return unicas.slice(0, 6);
    }

    function estructurarLineasOCR(textoOCR, nombrePresentacion, nombreDiapositiva, dominio, conceptosClave) {
        const lineasCrudas = String(textoOCR || '')
            .split(/\r?\n/)
            .map((l) => l.replace(/\s+/g, ' ').trim())
            .filter((l) => {
                const letras = (l.match(/[a-zA-ZáéíóúÁÉÍÓÚñÑ]/g) || []).length;
                return letras >= 4 && l.length >= 5;
            });

        const tituloDetectadoEnImagen = lineasCrudas.length > 0
            ? lineasCrudas[0]
            : `${nombreDiapositiva} (${nombrePresentacion})`;

        const subtemasExtraidos = [];
        for (let i = 0; i < lineasCrudas.length && subtemasExtraidos.length < 4; i++) {
            const lin = lineasCrudas[i];
            if (lin.length >= 8 && lin.length <= 120) {
                subtemasExtraidos.push(lin);
            }
        }
        let sIdx = 0;
        while (subtemasExtraidos.length < 4) {
            const fallbackSub = dominio.subtemasDefault[sIdx++] || `Análisis de ${conceptosClave[subtemasExtraidos.length] || 'conceptos'}`;
            subtemasExtraidos.push(fallbackSub);
        }

        const datosClave = [];
        if (lineasCrudas.length > 1) {
            lineasCrudas.slice(1, 5).forEach((l, idx) => {
                datosClave.push(`Dato detectado #${idx + 1} en lámina: "${l}"`);
            });
        }
        let dIdx = 0;
        while (datosClave.length < 4) {
            datosClave.push(dominio.datosClaveDefault[dIdx++] || `Concepto clave: ${conceptosClave[dIdx] || 'Síntesis'}`);
        }

        return {
            tituloDetectadoEnImagen,
            lineasDetectadasOCR: lineasCrudas,
            subtemas: subtemasExtraidos.slice(0, 4),
            datosClave: datosClave.slice(0, 4)
        };
    }

    async function llamarEndpointPythonConFallbackLocalhost(ruta, payload) {
        if (typeof fetch !== 'function') return null;
        const bodyStr = JSON.stringify(payload || {});
        const urls = [ruta];
        if (typeof window !== 'undefined' && window.location && window.location.port !== '3000') {
            urls.push(`http://localhost:3000${ruta}`);
        } else {
            urls.push(`http://localhost:3000${ruta}`);
        }
        for (const url of urls) {
            try {
                const resp = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: bodyStr
                });
                if (resp && resp.ok) {
                    const data = await resp.json();
                    if (data && data.ok) return data;
                }
            } catch (eUrl) {
                // Intentar siguiente URL
            }
        }
        return null;
    }

    class SlideAnalyzerEngine {
        static async analizarDiapositiva(archivoFoto, nombrePresentacion, nombreDiapositiva) {
            return new Promise((resolve) => {
                const reader = new FileReader();
                reader.onload = function (ev) {
                    const dataUrl = ev.target.result;
                    const img = new Image();
                    img.onload = async function () {
                        const metricas = analizarEstructuraVisualProfundaCanvas(img);

                        // 1. Intentar primero el análisis profundo en Python + Windows Native Runtime OCR (es-MX) + OpenCV 2x Cubic/CLAHE
                        try {
                            const pyData = await llamarEndpointPythonConFallbackLocalhost('/api/python/analizar-diapositiva', {
                                nombrePresentacion,
                                nombreDiapositiva,
                                fotoDataUrl: dataUrl,
                                metricasVisuales: metricas
                            });
                            if (pyData && pyData.ok && pyData.analisisSistema) {
                                const domLocal = detectarDominioTematico(
                                    `${pyData.textoExtraidoOCR || ''} ${pyData.deQueTrataLaDiapositiva || ''} ${nombrePresentacion} ${nombreDiapositiva}`
                                );
                                return resolve({
                                    fotoDataUrl: dataUrl,
                                    analisisSistema: pyData.analisisSistema,
                                    descripcionEditableSugerida: pyData.descripcionEditableSugerida || pyData.analisisSistema,
                                    textoExtraidoOCR: pyData.textoExtraidoOCR || '',
                                    lineasDetectadasOCR: Array.isArray(pyData.lineasDetectadasOCR) ? pyData.lineasDetectadasOCR : [],
                                    bloquesInformacion: Array.isArray(pyData.bloquesInformacion) ? pyData.bloquesInformacion : [],
                                    tituloDetectadoEnImagen: pyData.tituloDetectadoEnImagen || nombreDiapositiva,
                                    subtituloDetectado: pyData.subtituloDetectado || nombrePresentacion,
                                    deQueTrataLaDiapositiva: pyData.deQueTrataLaDiapositiva || '',
                                    informacionQueProporciona: Array.isArray(pyData.informacionQueProporciona) ? pyData.informacionQueProporciona : [],
                                    temaDetectado: pyData.temaDetectado || domLocal.nombre,
                                    subtemasDetectados: Array.isArray(pyData.subtemasDetectados) && pyData.subtemasDetectados.length > 0
                                        ? pyData.subtemasDetectados
                                        : domLocal.subtemasDefault,
                                    datosClaveDetectados: Array.isArray(pyData.datosClaveDetectados) && pyData.datosClaveDetectados.length > 0
                                        ? pyData.datosClaveDetectados
                                        : domLocal.datosClaveDefault,
                                    cifrasDetectadas: Array.isArray(pyData.cifrasDetectadas) ? pyData.cifrasDetectadas : [],
                                    modoCoreografiaDetectado: pyData.modoCoreografiaDetectado || 'conceptos_definiciones',
                                    categoriaVisualDetectada: pyData.categoriaVisualDetectada || 'ciencia_investigacion',
                                    conceptoVisualPrincipal: pyData.conceptoVisualPrincipal || '',
                                    metadatosVisualesSemanticos: null,
                                    dominioId: domLocal.id,
                                    conceptosClave: Array.isArray(pyData.conceptosClave) && pyData.conceptosClave.length > 0
                                        ? pyData.conceptosClave
                                        : domLocal.conceptosDefault,
                                    pasosFlujo: domLocal.pasosDefault.slice(0, 4),
                                    metricasVisuales: metricas
                                });
                            }
                        } catch (ePyAnalyze) {
                            // Continuar con el motor OCR en navegador si se ejecuta offline
                        }

                        // 2. Fallback local (Tesseract.js en navegador + analizador semántico local)
                        const textoOCR = await asegurarTesseractYEjecutarOCR(img, dataUrl);
                        const nombreArchivo = archivoFoto && archivoFoto.name ? archivoFoto.name.replace(/\.[^.]+$/, '') : '';

                        const textoBase = `${textoOCR} ${nombrePresentacion} ${nombreDiapositiva} ${nombreArchivo}`;
                        const dominio = detectarDominioTematico(textoBase);
                        const conceptosClave = extraerConceptosClaveDeTexto(
                            nombrePresentacion,
                            nombreDiapositiva,
                            textoOCR,
                            dominio
                        );

                        const estructurado = estructurarLineasOCR(
                            textoOCR,
                            nombrePresentacion,
                            nombreDiapositiva,
                            dominio,
                            conceptosClave
                        );

                        const coreografiaInfo = analizarCoreografiaPorTexto(
                            `${nombreDiapositiva} ${textoOCR} ${estructurado.subtemas.join(' ')}`,
                            metricas
                        );

                        const interpretacionVisual = interpretarConceptoVisualSemantico(
                            `${nombrePresentacion} ${nombreDiapositiva} ${textoOCR} ${estructurado.subtemas.join(' ')}`,
                            dominio,
                            conceptosClave,
                            coreografiaInfo.cifrasDetectadas
                        );

                        const seccionTextoLiteral = estructurado.lineasDetectadasOCR.length > 0
                            ? [
                                `   • Total de líneas de texto leídas en la imagen: ${estructurado.lineasDetectadasOCR.length} línea(s):`,
                                ...estructurado.lineasDetectadasOCR.map((l, idx) => `     [${idx + 1}] "${l}"`)
                            ]
                            : [
                                `   • Título y contexto identificados: "${estructurado.tituloDetectadoEnImagen}"`,
                                `   • Conceptos detectados: ${conceptosClave.join(', ')}`
                            ];

                        const deQueTrataLocal = estructurado.lineasDetectadasOCR.length > 0
                            ? `La diapositiva aborda el tema "${estructurado.tituloDetectadoEnImagen}" dentro de "${nombrePresentacion}", exponiendo: ${estructurado.lineasDetectadasOCR.slice(0, 3).join(' ')}`
                            : dominio.proposito;

                        const infoProporcionaLocal = estructurado.lineasDetectadasOCR.length > 0
                            ? estructurado.lineasDetectadasOCR
                            : estructurado.subtemas;

                        const analisisSistema = [
                            `📝 1. TEXTO EXTRAÍDO DE LA DIAPOSITIVA (LECTURA LITERAL COMPLETA)`,
                            ...seccionTextoLiteral,
                            ``,
                            `📖 2. ¿DE QUÉ TRATA LA DIAPOSITIVA? (SÍNTESIS TEMÁTICA DEL CONTENIDO)`,
                            `   • Título / Tema central detectado: "${estructurado.tituloDetectadoEnImagen}"`,
                            `   • Presentación / Unidad: "${nombrePresentacion}" (Diapositiva: "${nombreDiapositiva}")`,
                            `   • Área / Clasificación disciplinar: ${dominio.nombre}`,
                            `   • Síntesis temática: ${deQueTrataLocal}`,
                            ``,
                            `💡 3. INFORMACIÓN Y CONOCIMIENTO QUE PROPORCIONA LA DIAPOSITIVA`,
                            `   • Conceptos nucleares identificados en el texto: ${conceptosClave.join(' • ')}`,
                            ...infoProporcionaLocal.slice(0, 6).map((sub, i) => `   ${i + 1}. ${sub}`),
                            ``,
                            `🎬 4. ANIMACIÓN 3D (JAVA 21 + PYTHON 3.11) BASADA EN ESTE TEXTO E INFORMACIÓN`,
                            `   • Objeto Protagonista 3D (Hero Object): ${interpretacionVisual.conceptoVisualPrincipal}`,
                            `   • Coreografía y movimiento: ${coreografiaInfo.etiquetaCoreografia}`,
                            ``,
                            `🖼️ 5. COMPOSICIÓN VISUAL DE LA IMAGEN Y PATRÓN AR (.MIND)`,
                            `   • Dimensiones y formato: ${metricas.anchoOriginal} × ${metricas.altoOriginal} px (Relación ${metricas.aspectRatio}:1) sobre ${metricas.fondoTipo}`,
                            `   • Contraste y calidad de rastreo AR: ${metricas.nivelContraste} (Desviación lumínica: ${metricas.stdContrast}, Bordes FREAK: ${metricas.totalEdges})`,
                            `   • Paleta cromática dominante: ${metricas.paletaDominante.join(', ')}`,
                            ...metricas.elementosDetectados.map((el) => `   • Estructura visual: ${el}`)
                        ].join('\n');

                        resolve({
                            fotoDataUrl: dataUrl,
                            analisisSistema,
                            descripcionEditableSugerida: analisisSistema,
                            textoExtraidoOCR: estructurado.lineasDetectadasOCR.join('\n'),
                            lineasDetectadasOCR: estructurado.lineasDetectadasOCR,
                            bloquesInformacion: estructurado.lineasDetectadasOCR,
                            tituloDetectadoEnImagen: estructurado.tituloDetectadoEnImagen,
                            deQueTrataLaDiapositiva: deQueTrataLocal,
                            informacionQueProporciona: infoProporcionaLocal,
                            temaDetectado: dominio.nombre,
                            subtemasDetectados: estructurado.subtemas,
                            datosClaveDetectados: estructurado.datosClave,
                            cifrasDetectadas: coreografiaInfo.cifrasDetectadas,
                            modoCoreografiaDetectado: coreografiaInfo.modoPrincipal,
                            categoriaVisualDetectada: interpretacionVisual.categoriaId,
                            conceptoVisualPrincipal: interpretacionVisual.conceptoVisualPrincipal,
                            metadatosVisualesSemanticos: interpretacionVisual,
                            dominioId: dominio.id,
                            conceptosClave,
                            pasosFlujo: dominio.pasosDefault.slice(0, 4),
                            metricasVisuales: metricas
                        });
                    };
                    img.onerror = function () {
                        const dominio = detectarDominioTematico(`${nombrePresentacion} ${nombreDiapositiva}`);
                        const conceptosClave = dominio.conceptosDefault.slice(0, 4);
                        const coreografiaInfo = analizarCoreografiaPorTexto(`${nombrePresentacion} ${nombreDiapositiva}`, null);
                        const interpretacionVisual = interpretarConceptoVisualSemantico(
                            `${nombrePresentacion} ${nombreDiapositiva}`,
                            dominio,
                            conceptosClave,
                            coreografiaInfo.cifrasDetectadas
                        );
                        const analisisSistema = [
                            `📌 1. TEMA PRINCIPAL Y CONTEXTO ACADÉMICO`,
                            `   • Tema central: "${nombreDiapositiva}" dentro de "${nombrePresentacion}"`,
                            `   • Área disciplinar: ${dominio.nombre}`,
                            `   • Coreografía visual recomendada: ${coreografiaInfo.etiquetaCoreografia}`,
                            ``,
                            `📑 2. SUBTEMAS Y ESTRUCTURA DE CONTENIDO`,
                            ...dominio.subtemasDefault.map((sub, i) => `   ${i + 1}. ${sub}`),
                            ``,
                            `📊 3. DATOS CLAVE Y CONCEPTOS DETECTADOS`,
                            `   • Conceptos nucleares: ${conceptosClave.join(' • ')}`,
                            ...dominio.datosClaveDefault.map((d) => `   • ${d}`),
                            ``,
                            `🎯 5. PROPÓSITO DE LA DIAPOSITIVA`,
                            `   • ${dominio.proposito}`
                        ].join('\n');

                        resolve({
                            fotoDataUrl: dataUrl || '',
                            analisisSistema,
                            descripcionEditableSugerida: analisisSistema,
                            temaDetectado: dominio.nombre,
                            tituloDetectadoEnImagen: nombreDiapositiva,
                            subtemasDetectados: dominio.subtemasDefault,
                            datosClaveDetectados: dominio.datosClaveDefault,
                            cifrasDetectadas: coreografiaInfo.cifrasDetectadas,
                            modoCoreografiaDetectado: coreografiaInfo.modoPrincipal,
                            categoriaVisualDetectada: interpretacionVisual.categoriaId,
                            conceptoVisualPrincipal: interpretacionVisual.conceptoVisualPrincipal,
                            metadatosVisualesSemanticos: interpretacionVisual,
                            dominioId: dominio.id,
                            conceptosClave,
                            pasosFlujo: dominio.pasosDefault.slice(0, 4),
                            metricasVisuales: null
                        });
                    };
                    img.src = dataUrl;
                };
                reader.readAsDataURL(archivoFoto);
            });
        }
    }

    // =========================================================================
    // 3. SISTEMA ANTI-REPETICIÓN (animacionesUsadas) Y GENERADOR COREOGRÁFICO 3D
    // =========================================================================
    const STORAGE_KEY_HISTORIAL = 'ayudantia_ar_animaciones_usadas_v2';
    const animacionesUsadas = [];

    function cargarHistorialPersistido() {
        try {
            if (typeof localStorage !== 'undefined') {
                const raw = localStorage.getItem(STORAGE_KEY_HISTORIAL);
                if (raw) {
                    const arr = JSON.parse(raw);
                    if (Array.isArray(arr)) {
                        arr.forEach((item) => {
                            if (item && item.firma && !animacionesUsadas.some((x) => x.idDiapositiva === item.idDiapositiva && x.firma === item.firma)) {
                                animacionesUsadas.push(item);
                            }
                        });
                    }
                }
            }
        } catch (e) {}
    }

    function guardarHistorialPersistido() {
        try {
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem(STORAGE_KEY_HISTORIAL, JSON.stringify(animacionesUsadas.slice(-60)));
            }
        } catch (e) {}
    }

    cargarHistorialPersistido();

    // Extrae la huella / firma visual de un código A-Frame existente en diapositivas.json
    function extraerHuellaDeCodigoExistente(itemDiapo) {
        const codigo = String((itemDiapo && itemDiapo.codigoAnimacion) || '');
        const pres = String((itemDiapo && itemDiapo.nombrePresentacion) || '').trim();
        const diap = String((itemDiapo && itemDiapo.nombreDiapositiva) || '').trim();
        const id = String((itemDiapo && itemDiapo.id) || diap);

        const matchSig = codigo.match(/data-anim-signature="([^"]+)"/);
        const matchObj = codigo.match(/data-visual-element="([^"]+)"/);
        const matchPosObj = codigo.match(/data-visual-zone="([^"]+)"/);
        if (matchSig && matchSig[1]) {
            const partes = matchSig[1].split('|');
            return {
                idDiapositiva: id,
                nombrePresentacion: pres,
                nombreDiapositiva: diap,
                arquetipoId: partes[0] || 'arq_0',
                modoCoreografia: partes[1] || 'conceptos_definiciones',
                direccionEntrada: partes[2] || 'eje_z_profundidad',
                disposicionEspacial: partes[3] || 'arco_panoramico',
                ritmoEasing: partes[4] || 'easeInOutSine',
                paletaId: partes[5] || 'pal_cian_oro',
                elementoVisualId: partes[6] || (matchObj && matchObj[1]) || 'elem_orbital_atomo',
                zonaElementoId: partes[7] || (matchPosObj && matchPosObj[1]) || 'zona_corona_superior',
                firma: matchSig[1]
            };
        }

        // Inferir huella de diapositivas legadas sin atributo data-anim-signature
        let arquetipoId = 'arq_0_lab';
        if (codigo.includes('escena_comando_cyber')) arquetipoId = 'arq_1_cyber';
        else if (codigo.includes('escena_ejecutiva_uabc')) arquetipoId = 'arq_2_ejecutivo';
        else if (codigo.includes('escena_aula_virtual')) arquetipoId = 'arq_3_aula';

        const firmaLegada = `${arquetipoId}|conceptos_definiciones|vertical_alternado|lateral_simetrico|easeInOutSine|pal_0|elem_orbital_atomo|zona_corona_superior`;
        return {
            idDiapositiva: id,
            nombrePresentacion: pres,
            nombreDiapositiva: diap,
            arquetipoId,
            modoCoreografia: 'conceptos_definiciones',
            direccionEntrada: 'vertical_alternado',
            disposicionEspacial: 'lateral_simetrico',
            ritmoEasing: 'easeInOutSine',
            paletaId: 'pal_0',
            elementoVisualId: 'elem_orbital_atomo',
            zonaElementoId: 'zona_corona_superior',
            firma: firmaLegada
        };
    }

    // Catálogo de Elementos Visuales 3D Animados por Tema (2 variantes procedurales por categoría para máxima diversidad)
    const CATALOGO_ELEMENTOS_VISUALES = [
        // 1. Finanzas, ventas, métricas o crecimiento
        {
            id: 'elem_finanzas_barras_flecha',
            categoriaId: 'finanzas_metricas',
            nombre: 'Gráfica de Barras 3D Progresiva con Flecha Ascendente',
            subtipo: 'barras_flecha'
        },
        {
            id: 'elem_finanzas_anillos_kpi',
            categoriaId: 'finanzas_metricas',
            nombre: 'Anillos Dinámicos de Porcentaje 3D y Prisma de Crecimiento',
            subtipo: 'anillos_porcentaje'
        },
        // 2. Tecnología, redes, nube, software o IA
        {
            id: 'elem_tech_nodos_pulsos',
            categoriaId: 'tecnologia_redes_ia',
            nombre: 'Red de Nodos Interconectados 3D con Pulsos de Energía',
            subtipo: 'nodos_energia'
        },
        {
            id: 'elem_tech_esfera_particulas',
            categoriaId: 'tecnologia_redes_ia',
            nombre: 'Esfera de Red Cibernética Giratoria y Flujo de Partículas de Datos',
            subtipo: 'esfera_flujo_datos'
        },
        // 3. Procesos, operación, logística o industria
        {
            id: 'elem_procesos_engranajes',
            categoriaId: 'procesos_operacion',
            nombre: 'Sistema de Engranajes Sincronizados 3D en Movimiento',
            subtipo: 'engranajes_sincronizados'
        },
        {
            id: 'elem_procesos_ensamblaje',
            categoriaId: 'procesos_operacion',
            nombre: 'Bloques Modulares 3D Ensamblándose con Conectores de Flujo',
            subtipo: 'bloques_ensamblaje'
        },
        // 4. Seguridad, normas, auditoría o protección
        {
            id: 'elem_seguridad_escudo_laser',
            categoriaId: 'seguridad_normas',
            nombre: 'Escudo Holográfico 3D con Haz de Escaneo Vertical',
            subtipo: 'escudo_haz_vertical'
        },
        {
            id: 'elem_seguridad_boveda_sello',
            categoriaId: 'seguridad_normas',
            nombre: 'Domo de Auditoría y Anillo Validador de Normatividad',
            subtipo: 'validador_auditoria'
        },
        // 5. Ciencia, educación, salud o conceptos teóricos
        {
            id: 'elem_ciencia_atomo_orbital',
            categoriaId: 'ciencia_educacion',
            nombre: 'Estructura Orbital Atómica/Molecular 3D con Electrones en Movimiento',
            subtipo: 'atomo_molecular'
        },
        {
            id: 'elem_ciencia_capas_z',
            categoriaId: 'ciencia_educacion',
            nombre: 'Capas Conceptuales Desplegables en Profundidad Eje Z y Hélice Teórica',
            subtipo: 'capas_profundidad_z'
        },
        // 6. Otros temas específicos (Insignia/Composición dinámica por palabras clave)
        {
            id: 'elem_insignia_holografica',
            categoriaId: 'insignia_conceptual',
            nombre: 'Insignia Holográfica 3D Dinámica de Palabras Clave',
            subtipo: 'insignia_estelar'
        },
        {
            id: 'elem_insignia_totem_prisma',
            categoriaId: 'insignia_conceptual',
            nombre: 'Tótem Prismático Conceptual con Satélites Temáticos',
            subtipo: 'totem_conceptual'
        }
    ];

    // Zonas de Ubicación Espacial sobre el Escenario Central del Marcador .mind (a nivel visual sobre pedestal, nunca enterradas ni flotando en el cielo)
    const ZONAS_ELEMENTO_VISUAL = [
        {
            id: 'zona_corona_superior',
            etiqueta: 'Pedestal Central Protagonista sobre Escenario',
            pos: [0, -0.14, 0.72],
            rot: [3, 0, 0],
            escala: [1.32, 1.32, 1.32]
        },
        {
            id: 'zona_flanco_izquierdo_alto',
            etiqueta: 'Escenario Central con Perspectiva Izquierda',
            pos: [0, -0.14, 0.74],
            rot: [3, 12, 0],
            escala: [1.32, 1.32, 1.32]
        },
        {
            id: 'zona_flanco_derecho_alto',
            etiqueta: 'Escenario Central con Perspectiva Derecha',
            pos: [0, -0.14, 0.74],
            rot: [3, -12, 0],
            escala: [1.32, 1.32, 1.32]
        },
        {
            id: 'zona_relieve_frontal_bajo',
            etiqueta: 'Podio Central en Primer Plano sobre Plataforma',
            pos: [0, -0.12, 0.78],
            rot: [2, 0, 0],
            escala: [1.35, 1.35, 1.35]
        }
    ];

    // Catálogo de 8 Arquetipos Escénicos 3D distintos
    const ARQUETIPOS_ESCENA = [
        {
            id: 'arq_0_lab',
            indice: 0,
            nombre: 'Variante 1 • Laboratorio Científico Holográfico, Investigador 3D y Torres de Evidencia',
            descripcion: 'Escenario de laboratorio con investigador 3D animado, microscopio láser, doble hélice de ADN y visualización adaptada a la coreografía del texto.',
            afinidades: ['conceptos_definiciones', 'metricas_datos']
        },
        {
            id: 'arq_1_cyber',
            indice: 1,
            nombre: 'Variante 2 • Centro de Comando Cibernético, Giroscopio Cuántico y Nodos Satelitales',
            descripcion: 'Plataforma radial cibernética con núcleo icosaédrico de triple giroscopio, servidor de telemetría LED, radar de onda y satélites orbitales 360°.',
            afinidades: ['procesos_secuencias', 'conceptos_definiciones']
        },
        {
            id: 'arq_2_ejecutivo',
            indice: 2,
            nombre: 'Variante 3 • Escenario Ejecutivo Analítico, Red Global 3D y Balanza Estratégica',
            descripcion: 'Podio institucional con globo terráqueo 3D interconectado, medidores de crecimiento KPI, balanza de precisión estratégica y paneles ejecutivos.',
            afinidades: ['metricas_datos', 'comparativas_listas']
        },
        {
            id: 'arq_3_aula',
            indice: 3,
            nombre: 'Variante 4 • Aula Virtual Interactiva, Libro Proyector 3D y Cristales de Conocimiento',
            descripcion: 'Anfiteatro académico con libro 3D gigante que proyecta un haz holográfico, corona estelar y carrusel de cristales geométricos.',
            afinidades: ['conceptos_definiciones', 'comparativas_listas']
        },
        {
            id: 'arq_4_observatorio',
            indice: 4,
            nombre: 'Variante 5 • Observatorio Cuántico de Métricas, Anillos de Progreso y Contadores 3D',
            descripcion: 'Estación de telemetría cuantitativa con velocímetros circulares 3D, columnas de crecimiento progresivo, contadores numéricos flotantes y cúpula de datos.',
            afinidades: ['metricas_datos', 'procesos_secuencias']
        },
        {
            id: 'arq_5_espiral',
            indice: 5,
            nombre: 'Variante 6 • Circuito Secuencial en Espiral 3D, Puente de Procesos y Flujo Direccional',
            descripcion: 'Arquitectura de flujo paso a paso con aparición escalonada (stagger), arcos conectores luminosos, turbinas de avance y nodos progresivos.',
            afinidades: ['procesos_secuencias', 'metricas_datos']
        },
        {
            id: 'arq_6_comparativo',
            indice: 6,
            nombre: 'Variante 7 • Matriz Comparativa Dual en Ejes Opuestos y Hemisferios de Contraste',
            descripcion: 'Escenario dividido en dos alas contrapuestas con entrada alternada desde ejes opuestos, torres gemelas de contraste y puente de síntesis central.',
            afinidades: ['comparativas_listas', 'conceptos_definiciones']
        },
        {
            id: 'arq_7_multicapa_z',
            indice: 7,
            nombre: 'Variante 8 • Anfiteatro Holográfico Multicapa en Eje Z y Constelación Conceptual',
            descripcion: 'Composición de profundidad escalonada en el eje Z con portales holográficos concéntricos, tarjetas desplegándose desde el marcador y red neuronal 3D.',
            afinidades: ['conceptos_definiciones', 'procesos_secuencias']
        }
    ];

    // 5 Direcciones de Entrada y Coreografía de Movimiento
    const DIRECCIONES_MOVIMIENTO = [
        {
            id: 'eje_z_profundidad',
            etiqueta: 'Revelado Multicapa en Eje Z (Profundidad Progresiva)',
            cardOffsetLeft: (x, y, z) => ({ fromPos: `${x} ${y} ${(z - 0.55).toFixed(2)}`, toPos: `${x} ${y} ${(z + 0.12).toFixed(2)}` }),
            cardOffsetRight: (x, y, z) => ({ fromPos: `${x} ${y} ${(z - 0.55).toFixed(2)}`, toPos: `${x} ${y} ${(z + 0.12).toFixed(2)}` }),
            hudAnim: 'property: position; from: 0 0.54 0.62; to: 0 0.62 1.02; dir: alternate; dur: 2700; loop: true; easing: easeInOutCubic'
        },
        {
            id: 'cascada_lateral_stagger',
            etiqueta: 'Flujo Direccional Escalonado (Stagger Izquierda → Derecha)',
            cardOffsetLeft: (x, y, z) => ({ fromPos: `${(x - 0.35).toFixed(2)} ${y} ${z}`, toPos: `${(x + 0.12).toFixed(2)} ${(y + 0.1).toFixed(2)} ${z}` }),
            cardOffsetRight: (x, y, z) => ({ fromPos: `${(x - 0.25).toFixed(2)} ${y} ${z}`, toPos: `${(x + 0.15).toFixed(2)} ${(y + 0.1).toFixed(2)} ${z}` }),
            hudAnim: 'property: position; from: -0.14 0.58 0.92; to: 0.14 0.64 0.92; dir: alternate; dur: 2900; loop: true; easing: easeInOutSine'
        },
        {
            id: 'ejes_opuestos_alternados',
            etiqueta: 'Entrada Alternada desde Ejes Opuestos con Contraste',
            cardOffsetLeft: (x, y, z) => ({ fromPos: `${(x - 0.32).toFixed(2)} ${(y + 0.16).toFixed(2)} ${z}`, toPos: `${(x + 0.1).toFixed(2)} ${(y - 0.08).toFixed(2)} ${z}` }),
            cardOffsetRight: (x, y, z) => ({ fromPos: `${(x + 0.32).toFixed(2)} ${(y - 0.16).toFixed(2)} ${z}`, toPos: `${(x - 0.1).toFixed(2)} ${(y + 0.08).toFixed(2)} ${z}` }),
            hudAnim: 'property: rotation; from: -3 -5 0; to: 3 5 0; dir: alternate; dur: 3100; loop: true; easing: easeInOutQuad'
        },
        {
            id: 'ascenso_vertical_progresivo',
            etiqueta: 'Elevación Progresiva de Indicadores y Énfasis Numérico',
            cardOffsetLeft: (x, y, z) => ({ fromPos: `${x} ${(y - 0.24).toFixed(2)} ${z}`, toPos: `${x} ${(y + 0.18).toFixed(2)} ${z}` }),
            cardOffsetRight: (x, y, z) => ({ fromPos: `${x} ${(y - 0.24).toFixed(2)} ${z}`, toPos: `${x} ${(y + 0.18).toFixed(2)} ${z}` }),
            hudAnim: 'property: position; from: 0 0.44 0.92; to: 0 0.74 0.96; dir: alternate; dur: 2300; loop: true; easing: easeInOutSine'
        },
        {
            id: 'orbita_radial_expansiva',
            etiqueta: 'Despliegue Radial Expansivo alrededor del Marcador',
            cardOffsetLeft: (x, y, z) => ({ fromPos: `${(x * 0.85).toFixed(2)} ${y} ${(z - 0.2).toFixed(2)}`, toPos: `${(x * 1.05).toFixed(2)} ${(y + 0.12).toFixed(2)} ${(z + 0.14).toFixed(2)}` }),
            cardOffsetRight: (x, y, z) => ({ fromPos: `${(x * 0.85).toFixed(2)} ${y} ${(z - 0.2).toFixed(2)}`, toPos: `${(x * 1.05).toFixed(2)} ${(y + 0.12).toFixed(2)} ${(z + 0.14).toFixed(2)}` }),
            hudAnim: 'property: scale; from: 0.95 0.95 0.95; to: 1.06 1.06 1.06; dir: alternate; dur: 2500; loop: true; easing: easeInOutCubic'
        }
    ];

    // 5 Disposiciones Espaciales de Tarjetas y Bloques 3D (Coordenadas 3D completamente distintas)
    const DISPOSICIONES_ESPACIALES = [
        {
            id: 'arco_panoramico',
            etiqueta: 'Arco Panorámico Envolvente',
            slots: [
                { pos: [-3.48, 0.78, 0.62], rot: [0, 24, 0] },
                { pos: [3.48, 0.78, 0.62], rot: [0, -24, 0] },
                { pos: [-1.62, -1.36, 0.94], rot: [-12, 10, 0] },
                { pos: [1.62, -1.36, 0.94], rot: [-12, -10, 0] }
            ],
            flowY: -0.52,
            hudPos: [0, 0.58, 0.92]
        },
        {
            id: 'columnas_opuestas_duales',
            etiqueta: 'Torres Gemelas Comparativas en Ejes Opuestos',
            slots: [
                { pos: [-3.55, 1.38, 0.72], rot: [4, 28, 0] },
                { pos: [3.55, 1.38, 0.72], rot: [4, -28, 0] },
                { pos: [-3.55, -0.32, 0.82], rot: [-6, 28, 0] },
                { pos: [3.55, -0.32, 0.82], rot: [-6, -28, 0] }
            ],
            flowY: -1.28,
            hudPos: [0, 0.42, 0.95]
        },
        {
            id: 'escalera_diagonal_3d',
            etiqueta: 'Escalera Secuencial Ascendente 3D',
            slots: [
                { pos: [-3.52, -0.45, 0.55], rot: [0, 22, 2] },
                { pos: [-2.85, 1.42, 0.75], rot: [4, 18, 0] },
                { pos: [2.85, 1.42, 0.75], rot: [4, -18, 0] },
                { pos: [3.52, -0.45, 0.95], rot: [0, -22, -2] }
            ],
            flowY: -0.58,
            hudPos: [0, 0.52, 0.88]
        },
        {
            id: 'constelacion_multicapa_z',
            etiqueta: 'Profundidad Escalonada en Capas Z',
            slots: [
                { pos: [-3.35, 1.15, 0.38], rot: [6, 20, 0] },
                { pos: [3.35, 1.15, 1.08], rot: [6, -20, 0] },
                { pos: [-1.75, -1.32, 1.18], rot: [-14, 12, 0] },
                { pos: [1.75, -1.32, 0.52], rot: [-14, -12, 0] }
            ],
            flowY: -0.48,
            hudPos: [0, 0.62, 0.94]
        },
        {
            id: 'diamante_orbital',
            etiqueta: 'Disposición en Diamante Radial',
            slots: [
                { pos: [-3.6, 0.35, 0.78], rot: [0, 26, 0] },
                { pos: [3.6, 0.35, 0.78], rot: [0, -26, 0] },
                { pos: [0, 2.28, 0.82], rot: [14, 0, 0] },
                { pos: [0, -1.48, 0.96], rot: [-16, 0, 0] }
            ],
            flowY: -0.55,
            hudPos: [0, 0.48, 0.9]
        }
    ];

    // 5 Ritmos de Easing y Stagger
    const RITMOS_EASING = [
        { id: 'easeInOutSine', staggerMs: 260, durBase: 2100 },
        { id: 'easeInOutCubic', staggerMs: 420, durBase: 2500 },
        { id: 'easeInOutQuad', staggerMs: 340, durBase: 1850 },
        { id: 'easeOutBack', staggerMs: 520, durBase: 2800 },
        { id: 'linear', staggerMs: 300, durBase: 2300 }
    ];

    // 6 Paletas Cromáticas de Alto Contraste para diferenciar visualmente cada diapositiva
    const PALETAS_CROMATICAS = [
        {
            id: 'pal_cian_esmeralda',
            nombre: 'Cian Cuántico & Esmeralda',
            primario: '#00f0ff',
            secundario: '#10b981',
            acento: '#fbbf24',
            contraste: '#ec4899',
            hudBg: '#030712',
            badgeBg: '#092468'
        },
        {
            id: 'pal_oro_azul_uabc',
            nombre: 'Oro Institucional & Azul UABC',
            primario: '#f5b316',
            secundario: '#38bdf8',
            acento: '#22c55e',
            contraste: '#a855f7',
            hudBg: '#061539',
            badgeBg: '#00843d'
        },
        {
            id: 'pal_purpura_neon',
            nombre: 'Púrpura Cibernético & Cian',
            primario: '#a855f7',
            secundario: '#00f0ff',
            acento: '#f43f5e',
            contraste: '#fbbf24',
            hudBg: '#090418',
            badgeBg: '#3b0764'
        },
        {
            id: 'pal_esmeralda_solar',
            nombre: 'Esmeralda Biomédico & Ámbar Solar',
            primario: '#10b981',
            secundario: '#fbbf24',
            acento: '#38bdf8',
            contraste: '#f43f5e',
            hudBg: '#021510',
            badgeBg: '#065f46'
        },
        {
            id: 'pal_coral_cobalto',
            nombre: 'Coral Energético & Cobalto',
            primario: '#f43f5e',
            secundario: '#38bdf8',
            acento: '#fbbf24',
            contraste: '#10b981',
            hudBg: '#160612',
            badgeBg: '#881337'
        },
        {
            id: 'pal_indigo_aurora',
            nombre: 'Índigo Aurora & Turquesa',
            primario: '#6366f1',
            secundario: '#2dd4bf',
            acento: '#fde047',
            contraste: '#ec4899',
            hudBg: '#050b24',
            badgeBg: '#1e1b4b'
        }
    ];

    // Selecciona una combinación 100% inédita consultando animacionesUsadas y el análisis semántico de la diapositiva
    function seleccionarCombinacionAntiRepeticion(context, descripcionConfirmada, offsetentoVariante = 0) {
        const nombrePres = String((context && context.nombrePresentacion) || 'Presentacion').trim();
        const nombreDiap = String((context && context.nombreDiapositiva) || 'Diapositiva').trim();
        const idActual = String((context && context.id) || `${nombrePres}__${nombreDiap}`);
        const textoSemilla = `${nombrePres}|${nombreDiap}|${descripcionConfirmada || ''}`;
        const seed = hashTextoDeterministico(textoSemilla);

        // 1. Determinar coreografía semántica a partir del texto confirmado
        const analisisCoreo = analizarCoreografiaPorTexto(
            `${nombreDiap} ${descripcionConfirmada || ''}`,
            context && context.metricasVisuales
        );
        const modoCoreografia = (offsetentoVariante === 0 && context && context.modoCoreografiaDetectado)
            ? context.modoCoreografiaDetectado
            : analisisCoreo.rankingModos[offsetentoVariante % analisisCoreo.rankingModos.length];

        // 2. Consultar historial de animaciones ya usadas en esta presentación y la última diapositiva global
        const historialPresentacion = animacionesUsadas.filter(
            (h) => h.idDiapositiva !== idActual &&
                   normalizarMinusculas(h.nombrePresentacion) === normalizarMinusculas(nombrePres)
        );
        const historialGlobal = animacionesUsadas.filter((h) => h.idDiapositiva !== idActual);
        const ultimaDiapo = historialPresentacion.length > 0
            ? historialPresentacion[historialPresentacion.length - 1]
            : (historialGlobal.length > 0 ? historialGlobal[historialGlobal.length - 1] : null);

        const arquetiposUsadosPres = new Set(historialPresentacion.map((h) => h.arquetipoId));
        const direccionesUsadasPres = new Set(historialPresentacion.map((h) => h.direccionEntrada));
        const disposicionesUsadasPres = new Set(historialPresentacion.map((h) => h.disposicionEspacial));
        const paletasUsadasPres = new Set(historialPresentacion.map((h) => h.paletaId));
        const elementosUsadosPres = new Set(historialPresentacion.map((h) => h.elementoVisualId).filter(Boolean));
        const zonasUsadasPres = new Set(historialPresentacion.map((h) => h.zonaElementoId).filter(Boolean));
        const firmasUsadasGlobal = new Set(historialGlobal.map((h) => h.firma));

        // 2.5 Interpretar semánticamente el contenido de la diapositiva para determinar el elemento visual 3D ideal
        const dominioSem = detectarDominioTematico(`${nombrePres} ${nombreDiap} ${descripcionConfirmada || ''}`);
        const conceptosSem = extraerConceptosClaveDeTexto(nombrePres, nombreDiap, descripcionConfirmada || '', dominioSem);
        const semVisual = interpretarConceptoVisualSemantico(
            `${nombrePres} ${nombreDiap} ${descripcionConfirmada || ''}`,
            dominioSem,
            conceptosSem,
            analisisCoreo.cifrasDetectadas
        );
        const categoriaPreferida = (offsetentoVariante === 0 && context && context.categoriaVisualDetectada)
            ? context.categoriaVisualDetectada
            : semVisual.categoriaId;

        // Seleccionar Elemento Visual 3D Animado coherente con el tema y que NO repita el de la diapositiva anterior
        const candidatosElemento = CATALOGO_ELEMENTOS_VISUALES.map((elem, idx) => {
            let score = 0;
            if (elem.categoriaId === categoriaPreferida) score += 65;
            else if (semVisual.rankingCategorias && semVisual.rankingCategorias.indexOf(elem.categoriaId) === 1) score += 22;
            if (!elementosUsadosPres.has(elem.id)) score += 38;
            if (ultimaDiapo && ultimaDiapo.elementoVisualId === elem.id) score -= 240; // Bloqueo estricto contra consecutivo idéntico
            score += ((seed >> 4) + idx * 19) % 17;
            return { elem, score };
        }).sort((a, b) => b.score - a.score);

        const elementoVisualElegido = candidatosElemento[offsetentoVariante % candidatosElemento.length].elem;

        // Seleccionar Zona Espacial equilibrada que no obstruya el texto y alterne respecto a la diapositiva anterior
        const candidatosZona = ZONAS_ELEMENTO_VISUAL.map((z, idx) => {
            let score = 0;
            if (!zonasUsadasPres.has(z.id)) score += 30;
            if (ultimaDiapo && ultimaDiapo.zonaElementoId === z.id) score -= 160;
            score += ((seed >> 7) + idx * 11) % 13;
            return { z, score };
        }).sort((a, b) => b.score - a.score);

        const zonaElementoElegida = candidatosZona[offsetentoVariante % candidatosZona.length].z;

        // 3. Ordenar los 8 arquetipos priorizando:
        //    a) Afinidad con modoCoreografia
        //    b) No haber sido usado en la diapositiva inmediatamente anterior (regla estricta)
        //    c) No haber sido usado aún en la presentación actual
        const candidatosArquetipo = ARQUETIPOS_ESCENA.map((arq, idx) => {
            let score = 0;
            if (arq.afinidades.includes(modoCoreografia)) score += 25;
            if (!arquetiposUsadosPres.has(arq.id)) score += 40;
            if (ultimaDiapo && ultimaDiapo.arquetipoId === arq.id) score -= 200; // Bloqueo estricto contra consecutivo idéntico
            // Desempate determinístico basado en el contenido único de la diapositiva
            score += ((seed + idx * 17) % 19);
            return { arq, score };
        }).sort((a, b) => b.score - a.score);

        const arqElegido = candidatosArquetipo[offsetentoVariante % candidatosArquetipo.length].arq;

        // 4. Seleccionar Dirección de Movimiento coherente con la coreografía y distinta a la diapositiva anterior
        const mapaDireccionPreferida = {
            metricas_datos: 'ascenso_vertical_progresivo',
            procesos_secuencias: 'cascada_lateral_stagger',
            conceptos_definiciones: 'eje_z_profundidad',
            comparativas_listas: 'ejes_opuestos_alternados'
        };
        const dirPreferidaId = mapaDireccionPreferida[modoCoreografia] || 'orbita_radial_expansiva';

        const candidatosDir = DIRECCIONES_MOVIMIENTO.map((d, idx) => {
            let score = 0;
            if (d.id === dirPreferidaId) score += 30;
            if (!direccionesUsadasPres.has(d.id)) score += 35;
            if (ultimaDiapo && ultimaDiapo.direccionEntrada === d.id) score -= 180;
            score += ((seed >> 3) + idx * 13) % 17;
            return { d, score };
        }).sort((a, b) => b.score - a.score);

        const direccionElegida = candidatosDir[offsetentoVariante % candidatosDir.length].d;

        // 5. Seleccionar Disposición Espacial distinta a la diapositiva anterior
        const candidatosDisp = DISPOSICIONES_ESPACIALES.map((disp, idx) => {
            let score = 0;
            if (modoCoreografia === 'comparativas_listas' && disp.id === 'columnas_opuestas_duales') score += 30;
            if (modoCoreografia === 'procesos_secuencias' && disp.id === 'escalera_diagonal_3d') score += 30;
            if (modoCoreografia === 'conceptos_definiciones' && disp.id === 'constelacion_multicapa_z') score += 30;
            if (!disposicionesUsadasPres.has(disp.id)) score += 35;
            if (ultimaDiapo && ultimaDiapo.disposicionEspacial === disp.id) score -= 180;
            score += ((seed >> 6) + idx * 11) % 15;
            return { disp, score };
        }).sort((a, b) => b.score - a.score);

        const disposicionElegida = candidatosDisp[offsetentoVariante % candidatosDisp.length].disp;

        // 6. Seleccionar Ritmo (Easing/Stagger) y Paleta Cromática distintos a la diapositiva anterior
        const candidatosRitmo = RITMOS_EASING.filter(
            (r) => !ultimaDiapo || ultimaDiapo.ritmoEasing !== r.id
        );
        const ritmoElegido = candidatosRitmo[((seed >> 9) + offsetentoVariante) % candidatosRitmo.length] || RITMOS_EASING[0];

        const candidatosPaleta = PALETAS_CROMATICAS.map((pal, idx) => {
            let score = 0;
            if (!paletasUsadasPres.has(pal.id)) score += 40;
            if (ultimaDiapo && ultimaDiapo.paletaId === pal.id) score -= 180;
            score += ((seed >> 12) + idx * 7) % 13;
            return { pal, score };
        }).sort((a, b) => b.score - a.score);

        const paletaElegida = candidatosPaleta[offsetentoVariante % candidatosPaleta.length].pal;

        let firma = `${arqElegido.id}|${modoCoreografia}|${direccionElegida.id}|${disposicionElegida.id}|${ritmoElegido.id}|${paletaElegida.id}|${elementoVisualElegido.id}|${zonaElementoElegida.id}`;
        if (firmasUsadasGlobal.has(firma)) {
            const altDisp = candidatosDisp[(offsetentoVariante + 1) % candidatosDisp.length].disp;
            const altPal = candidatosPaleta[(offsetentoVariante + 1) % candidatosPaleta.length].pal;
            const altElem = candidatosElemento[(offsetentoVariante + 1) % candidatosElemento.length].elem;
            firma = `${arqElegido.id}|${modoCoreografia}|${direccionElegida.id}|${altDisp.id}|${ritmoElegido.id}|${altPal.id}|${altElem.id}|${zonaElementoElegida.id}`;
        }

        return {
            arquetipo: arqElegido,
            modoCoreografia,
            etiquetaCoreografia: analisisCoreo.etiquetaCoreografia,
            cifrasDetectadas: analisisCoreo.cifrasDetectadas,
            direccion: direccionElegida,
            disposicion: disposicionElegida,
            ritmo: ritmoElegido,
            paleta: paletaElegida,
            elementoVisual: elementoVisualElegido,
            zonaElemento: zonaElementoElegida,
            interpretacionVisual: semVisual,
            seed,
            firma
        };
    }

    function registrarAnimacionEnHistorial(context, combinacion) {
        if (!combinacion || !combinacion.firma) return;
        const nombrePres = String((context && context.nombrePresentacion) || 'Presentacion').trim();
        const nombreDiap = String((context && context.nombreDiapositiva) || 'Diapositiva').trim();
        const idActual = String((context && context.id) || `${nombrePres}__${nombreDiap}`);

        // Actualizar si ya existía registro para esta misma diapositiva
        const idxExistente = animacionesUsadas.findIndex((x) => x.idDiapositiva === idActual);
        const nuevoRegistro = {
            idDiapositiva: idActual,
            nombrePresentacion: nombrePres,
            nombreDiapositiva: nombreDiap,
            arquetipoId: combinacion.arquetipo.id,
            modoCoreografia: combinacion.modoCoreografia,
            direccionEntrada: combinacion.direccion.id,
            disposicionEspacial: combinacion.disposicion.id,
            ritmoEasing: combinacion.ritmo.id,
            paletaId: combinacion.paleta.id,
            elementoVisualId: combinacion.elementoVisual ? combinacion.elementoVisual.id : 'elem_ciencia_atomo_orbital',
            zonaElementoId: combinacion.zonaElemento ? combinacion.zonaElemento.id : 'zona_corona_superior',
            firma: combinacion.firma,
            timestamp: Date.now()
        };

        if (idxExistente !== -1) {
            animacionesUsadas[idxExistente] = nuevoRegistro;
        } else {
            animacionesUsadas.push(nuevoRegistro);
        }
        guardarHistorialPersistido();
    }

    function envolverLineasHUD(texto, maxCharsPorLinea, maxLineas) {
        const limpio = normalizarASCII(texto)
            .replace(/["'<>]/g, '')
            .replace(/\s+/g, ' ')
            .trim();

        if (!limpio) {
            return ['Presentacion Interactiva', 'Sistema de Realidad Aumentada', 'FCA - UABC'];
        }

        const palabras = limpio.split(' ');
        const lineas = [];
        let lineaActual = '';

        for (const palabra of palabras) {
            const candidato = lineaActual ? `${lineaActual} ${palabra}` : palabra;
            if (candidato.length <= maxCharsPorLinea) {
                lineaActual = candidato;
            } else {
                if (lineaActual) lineas.push(lineaActual);
                lineaActual = palabra.slice(0, maxCharsPorLinea);
                if (lineas.length >= maxLineas - 1) break;
            }
        }
        if (lineaActual && lineas.length < maxLineas) {
            lineas.push(lineaActual);
        }
        return lineas.slice(0, maxLineas);
    }

    function extraerDatosParaEscena3D(context, descripcionConfirmada, combinacion) {
        const textoFinal = String(descripcionConfirmada || (context && context.analisisSistema) || '').trim();
        const nombrePres = String((context && context.nombrePresentacion) || 'Presentacion');
        const nombreDiap = String((context && context.nombreDiapositiva) || 'Diapositiva');
        const textoOCRReal = String((context && context.textoExtraidoOCR) || '').trim();
        const deQueTrataReal = String((context && context.deQueTrataLaDiapositiva) || '').trim();
        const infoReal = (context && Array.isArray(context.informacionQueProporciona)) ? context.informacionQueProporciona : [];
        const bloquesReales = (context && Array.isArray(context.bloquesInformacion)) ? context.bloquesInformacion : [];

        const dominio = detectarDominioTematico(`${nombrePres} ${nombreDiap} ${textoOCRReal} ${deQueTrataReal} ${textoFinal}`);

        const conceptos = (context && Array.isArray(context.conceptosClave) && context.conceptosClave.length >= 2 && !(context && context.modoInformacionManual))
            ? context.conceptosClave.slice(0, 6)
            : extraerConceptosClaveDeTexto(nombrePres, nombreDiap, `${textoOCRReal} ${textoFinal}`, dominio);

        const tituloDetectado = String((context && context.tituloDetectadoEnImagen) || nombreDiap).trim();
        const badgeRaw = normalizarASCII(`${tituloDetectado} | ${nombrePres}`).toUpperCase();
        const badgeTexto = badgeRaw.length > 36 ? badgeRaw.slice(0, 36) : (badgeRaw || 'DIAPOSITIVA AR - UABC');

        const lineasSustantivas = textoFinal
            .split(/\r?\n/)
            .map((linea) =>
                linea
                    .replace(/^[📝📖💡🎬🖼️📌📑📊🎯•\-\s]+/, '')
                    .replace(/^\d+\.\s*(TEXTO EXTRAIDO|TEXTO EXTRAÍDO|¿DE QUE TRATA|¿DE QUÉ TRATA|INFORMACION Y CONOCIMIENTO|INFORMACIÓN Y CONOCIMIENTO|ANIMACION 3D|ANIMACIÓN 3D|COMPOSICION VISUAL|COMPOSICIÓN VISUAL|TEMA PRINCIPAL|SUBTEMAS|DATOS CLAVE|ELEMENTOS VISUALES|PROPOSITO|PROPÓSITO).*$/i, '')
                    .replace(/^(Total de bloques[^:]*|Total de lineas[^:]*|Total de líneas[^:]*|Titulo \/ Tema central detectado|Título \/ Tema central detectado|Titulo \/ Tema central|Título \/ Tema central|Tema central|Tema identificado|Presentacion \/ Unidad|Presentación \/ Unidad|Area \/ Clasificacion disciplinar|Área \/ Clasificación disciplinar|Clasificacion disciplinar|Clasificación disciplinar|Sintesis tematica|Síntesis temática|Coreografia visual recomendada|Coreografía visual recomendada|Conceptos nucleares[^:]*|Conceptos centrales detectados|Texto leido directamente[^:]*|Texto leído directamente[^:]*|Objeto Protagonista 3D[^:]*|Elementos Secundarios 3D[^:]*|Coreografia y movimiento|Coreografía y movimiento|Calibracion Java 21[^:]*|Calibración Java 21[^:]*|Dimensiones y formato|Contraste y calidad[^:]*|Paleta cromatica dominante|Paleta cromática dominante|Estructura visual|Dato detectado #\d+ en lamina|Dato detectado #\d+ en lámina|Proposito de la diapositiva|Propósito de la diapositiva|Explicacion central|Explicación central)\s*:\s*/i, '')
                    .replace(/^\[\d+\]\s*/, '')
                    .replace(/^-\s*/, '')
                    .replace(/["'<>]/g, '')
                    .trim()
            )
            .filter((l) =>
                l.length > 6 &&
                !/^\d+\s*[x×]\s*\d+\s*px/i.test(l) &&
                !/^(Alto|Medio-Alto|Moderado)\s*\(/i.test(l) &&
                !/\(\d+%\)/.test(l) &&
                !/^Franja (superior|inferior)/i.test(l) &&
                !/^Cinematica de 64 bits/i.test(normalizarASCII(l))
            );

        const frasePrincipal = (!(context && context.modoInformacionManual) && bloquesReales.length > 0)
            ? bloquesReales.slice(0, 2).join(' - ')
            : (lineasSustantivas.length > 0
                ? lineasSustantivas.slice(0, 2).join(' - ')
                : `${tituloDetectado}: ${conceptos.slice(0, 4).join(', ')}`);

        const lineasHUD = envolverLineasHUD(frasePrincipal, 32, 3);
        const valorHUD = lineasHUD.join('\\n');
        const subtituloHUD = conceptos.slice(0, 4).join('  |  ');

        const bloquesFuente = (context && context.modoInformacionManual && lineasSustantivas.length > 0)
            ? lineasSustantivas
            : (infoReal.length >= 2
                ? infoReal
                : (bloquesReales.length >= 2
                    ? bloquesReales
                    : (context && Array.isArray(context.subtemasDetectados) && context.subtemasDetectados.length >= 2
                        ? context.subtemasDetectados
                        : (lineasSustantivas.length >= 2 ? lineasSustantivas : dominio.subtemasDefault))));

        const cifras = (combinacion && combinacion.cifrasDetectadas && combinacion.cifrasDetectadas.length > 0)
            ? combinacion.cifrasDetectadas
            : [];

        const prefijoPorModo = {
            metricas_datos: ['METRICA 01', 'METRICA 02', 'INDICADOR 03', 'PROYECCION 04'],
            procesos_secuencias: ['FASE 01', 'FASE 02', 'FASE 03', 'FASE 04'],
            comparativas_listas: ['EJE A-1', 'EJE B-1', 'EJE A-2', 'EJE B-2'],
            conceptos_definiciones: ['CONCEPTO 01', 'CONCEPTO 02', 'NUCLEO 03', 'SINTESIS 04']
        };
        const etiquetasModo = prefijoPorModo[(combinacion && combinacion.modoCoreografia) || 'conceptos_definiciones'] || prefijoPorModo.conceptos_definiciones;

        const seedVal = (combinacion && combinacion.seed) || 17;
        const tarjetasInformativas = [];
        for (let i = 0; i < 4; i++) {
            const conceptoTitulo = normalizarASCII(conceptos[i] || dominio.conceptosDefault[i] || `Bloque ${i + 1}`).toUpperCase().slice(0, 16);
            const textoDetalleRaw = bloquesFuente[i] || dominio.datosClaveDefault[i] || dominio.proposito;
            const lineasDetalle = envolverLineasHUD(textoDetalleRaw, 24, 3);
            const cifraTexto = cifras[i]
                ? normalizarASCII(cifras[i]).slice(0, 8)
                : `${72 + (((seedVal >> i) * 7 + i * 9) % 27)}%`;
            tarjetasInformativas.push({
                etiqueta: `${etiquetasModo[i]} | ${conceptoTitulo}`,
                conceptoCorto: normalizarASCII(conceptos[i] || `Clave ${i + 1}`).slice(0, 12),
                detalle3Lineas: lineasDetalle.join('\\n'),
                indicador: cifraTexto
            });
        }

        const pasos = dominio.pasosDefault.slice(0, 4);
        for (let i = 0; i < Math.min(4, conceptos.length); i++) {
            const c = normalizarASCII(conceptos[i]).slice(0, 11);
            if (c.length >= 3) {
                pasos[i] = `${i + 1}. ${c}`;
            }
        }

        return {
            badgeTexto,
            valorHUD,
            subtituloHUD,
            conceptos: conceptos.slice(0, 4),
            tarjetasInformativas,
            pasos,
            dominio
        };
    }

    // Construye las 4 tarjetas holográficas aplicando la Disposición Espacial, Dirección de Movimiento, Stagger y Paleta únicos de la diapositiva
    function construirTarjetasCoreografiadas(datos, combinacion) {
        const t = datos.tarjetasInformativas;
        const disp = combinacion.disposicion;
        const dir = combinacion.direccion;
        const ritmo = combinacion.ritmo;
        const pal = combinacion.paleta;
        const coloresBorde = [pal.primario, pal.acento, pal.secundario, pal.contraste];

        return disp.slots.map((slot, idx) => {
            const [x, y, z] = slot.pos;
            const [rx, ry, rz] = slot.rot;
            const esIzquierda = x <= 0;
            const mov = esIzquierda ? dir.cardOffsetLeft(x, y, z) : dir.cardOffsetRight(x, y, z);
            const delay = idx * ritmo.staggerMs;
            const dur = ritmo.durBase + idx * 180;
            const colorBorde = coloresBorde[idx % coloresBorde.length];
            const card = t[idx];

            // Si la coreografía es de métricas, añadir un badge lateral con el indicador numérico
            const badgeMetricaExtra = combinacion.modoCoreografia === 'metricas_datos'
                ? `<a-box width="0.58" height="0.22" depth="0.03" position="0.72 -0.36 0.025" material="color: ${colorBorde}; emissive: ${colorBorde}; emissiveIntensity: 0.9">
                       <a-text value="${card.indicador}" align="center" color="#030712" width="1.9" position="0 0 0.02"></a-text>
                   </a-box>`
                : '';

            return `
    <!-- Tarjeta Coreografiada #${idx + 1} (${disp.id} | ${dir.id} | stagger ${delay}ms) -->
    <a-entity position="${mov.fromPos}" rotation="${rx} ${ry} ${rz}"
        animation="property: position; from: ${mov.fromPos}; to: ${mov.toPos}; dir: alternate; dur: ${dur}; delay: ${delay}; loop: true; easing: ${ritmo.id}">
        <a-plane width="2.18" height="1.08" material="color: ${pal.hudBg}; opacity: 0.89; transparent: true; side: double"></a-plane>
        <a-box width="2.22" height="0.036" depth="0.03" position="0 0.53 0.01" material="color: ${colorBorde}; emissive: ${colorBorde}; emissiveIntensity: 1.35"></a-box>
        <a-box width="2.22" height="0.036" depth="0.03" position="0 -0.53 0.01" material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 1.0"></a-box>
        <a-box width="2.04" height="0.22" depth="0.02" position="0 0.37 0.015" material="color: ${pal.badgeBg}; emissive: ${colorBorde}; emissiveIntensity: 0.45">
            <a-text value="${card.etiqueta}" align="center" color="#ffffff" width="2.38" position="0 0 0.02"></a-text>
        </a-box>
        <a-text value="${card.detalle3Lineas}" align="center" color="#f8fafc" width="2.32" line-height="56" position="0 -0.07 0.02"></a-text>
        ${badgeMetricaExtra}
    </a-entity>`;
        }).join('\n');
    }

    // Construye el módulo inferior/medio adaptado específicamente al Modo Coreográfico detectado en el texto
    function construirModuloCoreograficoInferior(datos, combinacion) {
        const [p1, p2, p3, p4] = datos.pasos;
        const t = datos.tarjetasInformativas;
        const pal = combinacion.paleta;
        const ritmo = combinacion.ritmo;
        const flowY = combinacion.disposicion.flowY;

        if (combinacion.modoCoreografia === 'metricas_datos') {
            // Coreografía de Métricas, Cifras y Contadores Progresivos
            return `
    <!-- COREOGRAFÍA DE MÉTRICAS Y CIFRAS PROGRESIVAS (Stagger numérico) -->
    <a-entity position="0 ${flowY} 0.96">
        <a-entity position="-1.74 0 0"
            animation="property: scale; from: 0.82 0.35 0.82; to: 1.08 1.12 1.08; dir: alternate; dur: ${ritmo.durBase}; delay: 0; loop: true; easing: ${ritmo.id}">
            <a-box width="0.98" height="0.34" depth="0.06" material="color: ${pal.badgeBg}; emissive: ${pal.primario}; emissiveIntensity: 0.65"></a-box>
            <a-text value="${t[0].indicador} | ${t[0].conceptoCorto}" align="center" color="#ffffff" width="2.15" position="0 0 0.04"></a-text>
        </a-entity>
        <a-entity position="-0.58 0 0"
            animation="property: scale; from: 0.82 0.35 0.82; to: 1.08 1.12 1.08; dir: alternate; dur: ${ritmo.durBase}; delay: 320; loop: true; easing: ${ritmo.id}">
            <a-box width="0.98" height="0.34" depth="0.06" material="color: ${pal.badgeBg}; emissive: ${pal.acento}; emissiveIntensity: 0.65"></a-box>
            <a-text value="${t[1].indicador} | ${t[1].conceptoCorto}" align="center" color="#ffffff" width="2.15" position="0 0 0.04"></a-text>
        </a-entity>
        <a-entity position="0.58 0 0"
            animation="property: scale; from: 0.82 0.35 0.82; to: 1.08 1.12 1.08; dir: alternate; dur: ${ritmo.durBase}; delay: 640; loop: true; easing: ${ritmo.id}">
            <a-box width="0.98" height="0.34" depth="0.06" material="color: ${pal.badgeBg}; emissive: ${pal.secundario}; emissiveIntensity: 0.65"></a-box>
            <a-text value="${t[2].indicador} | ${t[2].conceptoCorto}" align="center" color="#ffffff" width="2.15" position="0 0 0.04"></a-text>
        </a-entity>
        <a-entity position="1.74 0 0"
            animation="property: scale; from: 0.82 0.35 0.82; to: 1.08 1.12 1.08; dir: alternate; dur: ${ritmo.durBase}; delay: 960; loop: true; easing: ${ritmo.id}">
            <a-box width="0.98" height="0.34" depth="0.06" material="color: ${pal.badgeBg}; emissive: ${pal.contraste}; emissiveIntensity: 0.65"></a-box>
            <a-text value="${t[3].indicador} | ${t[3].conceptoCorto}" align="center" color="#ffffff" width="2.15" position="0 0 0.04"></a-text>
        </a-entity>
    </a-entity>`;
        }

        if (combinacion.modoCoreografia === 'comparativas_listas') {
            // Coreografía Comparativa con Entrada Alternada desde Ejes Opuestos
            return `
    <!-- COREOGRAFÍA COMPARATIVA CON ENTRADA ALTERNADA DESDE EJES OPUESTOS -->
    <a-entity position="0 ${flowY} 0.96">
        <a-entity position="-1.85 0.06 0"
            animation="property: position; from: -2.25 0.06 0; to: -1.68 0.06 0.12; dir: alternate; dur: ${ritmo.durBase}; delay: 0; loop: true; easing: ${ritmo.id}">
            <a-box width="1.02" height="0.3" depth="0.05" material="color: ${pal.badgeBg}; emissive: ${pal.primario}; emissiveIntensity: 0.7"></a-box>
            <a-text value="A1: ${t[0].conceptoCorto}" align="center" color="#ffffff" width="2.2" position="0 0 0.03"></a-text>
        </a-entity>
        <a-entity position="-0.62 -0.06 0"
            animation="property: position; from: -0.62 -0.28 0; to: -0.62 0.12 0.12; dir: alternate; dur: ${ritmo.durBase}; delay: 280; loop: true; easing: ${ritmo.id}">
            <a-box width="1.02" height="0.3" depth="0.05" material="color: ${pal.badgeBg}; emissive: ${pal.secundario}; emissiveIntensity: 0.7"></a-box>
            <a-text value="A2: ${t[1].conceptoCorto}" align="center" color="#ffffff" width="2.2" position="0 0 0.03"></a-text>
        </a-entity>
        <a-octahedron radius="0.11" position="0 0 0.08" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.4"
            animation="property: rotation; to: 0 360 360; dur: 3200; loop: true; easing: linear"></a-octahedron>
        <a-entity position="0.62 0.06 0"
            animation="property: position; from: 0.62 0.28 0; to: 0.62 -0.12 0.12; dir: alternate; dur: ${ritmo.durBase}; delay: 280; loop: true; easing: ${ritmo.id}">
            <a-box width="1.02" height="0.3" depth="0.05" material="color: ${pal.badgeBg}; emissive: ${pal.acento}; emissiveIntensity: 0.7"></a-box>
            <a-text value="B1: ${t[2].conceptoCorto}" align="center" color="#ffffff" width="2.2" position="0 0 0.03"></a-text>
        </a-entity>
        <a-entity position="1.85 -0.06 0"
            animation="property: position; from: 2.25 -0.06 0; to: 1.68 -0.06 0.12; dir: alternate; dur: ${ritmo.durBase}; delay: 0; loop: true; easing: ${ritmo.id}">
            <a-box width="1.02" height="0.3" depth="0.05" material="color: ${pal.badgeBg}; emissive: ${pal.contraste}; emissiveIntensity: 0.7"></a-box>
            <a-text value="B2: ${t[3].conceptoCorto}" align="center" color="#ffffff" width="2.2" position="0 0 0.03"></a-text>
        </a-entity>
    </a-entity>`;
        }

        // Coreografía Secuencial (Stagger) y Conectores Progresivos
        return `
    <!-- COREOGRAFÍA SECUENCIAL ESCALONADA (STAGGER) CON CONECTORES PROGRESIVOS -->
    <a-entity position="0 ${flowY} 0.96">
        <a-entity position="-1.72 0 0"
            animation="property: scale; from: 0.92 0.92 0.92; to: 1.1 1.1 1.1; dir: alternate; dur: 950; delay: 0; loop: true; easing: ${ritmo.id}">
            <a-box width="0.96" height="0.29" depth="0.05" material="color: ${pal.badgeBg}; emissive: ${pal.primario}; emissiveIntensity: 0.6"></a-box>
            <a-text value="${p1}" align="center" color="#ffffff" width="2.2" position="0 0 0.03"></a-text>
        </a-entity>
        <a-cone radius-bottom="0.075" radius-top="0" height="0.17" position="-1.14 0 0.03" rotation="0 0 -90"
            material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.3"
            animation="property: position; from: -1.18 0 0.03; to: -1.06 0 0.03; dir: alternate; dur: 580; delay: 0; loop: true; easing: easeInOutSine"></a-cone>

        <a-entity position="-0.58 0 0"
            animation="property: scale; from: 0.92 0.92 0.92; to: 1.1 1.1 1.1; dir: alternate; dur: 950; delay: 380; loop: true; easing: ${ritmo.id}">
            <a-box width="0.96" height="0.29" depth="0.05" material="color: ${pal.badgeBg}; emissive: ${pal.acento}; emissiveIntensity: 0.6"></a-box>
            <a-text value="${p2}" align="center" color="#ffffff" width="2.2" position="0 0 0.03"></a-text>
        </a-entity>
        <a-cone radius-bottom="0.075" radius-top="0" height="0.17" position="0 0 0.03" rotation="0 0 -90"
            material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.3"
            animation="property: position; from: -0.04 0 0.03; to: 0.08 0 0.03; dir: alternate; dur: 580; delay: 190; loop: true; easing: easeInOutSine"></a-cone>

        <a-entity position="0.58 0 0"
            animation="property: scale; from: 0.92 0.92 0.92; to: 1.1 1.1 1.1; dir: alternate; dur: 950; delay: 760; loop: true; easing: ${ritmo.id}">
            <a-box width="0.96" height="0.29" depth="0.05" material="color: ${pal.badgeBg}; emissive: ${pal.contraste}; emissiveIntensity: 0.6"></a-box>
            <a-text value="${p3}" align="center" color="#ffffff" width="2.2" position="0 0 0.03"></a-text>
        </a-entity>
        <a-cone radius-bottom="0.075" radius-top="0" height="0.17" position="1.14 0 0.03" rotation="0 0 -90"
            material="color: ${pal.contraste}; emissive: ${pal.contraste}; emissiveIntensity: 1.3"
            animation="property: position; from: 1.10 0 0.03; to: 1.22 0 0.03; dir: alternate; dur: 580; delay: 380; loop: true; easing: easeInOutSine"></a-cone>

        <a-entity position="1.72 0 0"
            animation="property: scale; from: 0.92 0.92 0.92; to: 1.1 1.1 1.1; dir: alternate; dur: 950; delay: 1140; loop: true; easing: ${ritmo.id}">
            <a-box width="0.96" height="0.29" depth="0.05" material="color: ${pal.badgeBg}; emissive: ${pal.secundario}; emissiveIntensity: 0.6"></a-box>
            <a-text value="${p4}" align="center" color="#ffffff" width="2.2" position="0 0 0.03"></a-text>
        </a-entity>
    </a-entity>`;
    }

    // Construye el Panel HUD Central personalizado con la paleta, posición y animación de la combinación única
    function construirPanelHUDCoreografiado(datos, combinacion) {
        const pal = combinacion.paleta;
        const [hx, hy, hz] = combinacion.disposicion.hudPos;
        return `
    <!-- PANEL HUD CENTRAL PERSONALIZADO (${pal.nombre} | ${combinacion.direccion.id}) -->
    <a-entity position="${hx} ${hy} ${hz}"
        animation="${combinacion.direccion.hudAnim}">
        <a-plane width="4.42" height="2.02" position="0 0.08 -0.06"
            material="color: ${pal.hudBg}; opacity: 0.89; transparent: true; roughness: 0.35; side: double">
        </a-plane>
        <a-box width="4.46" height="0.045" depth="0.04" position="0 1.09 -0.04"
            material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.45"></a-box>
        <a-box width="4.46" height="0.045" depth="0.04" position="0 -0.93 -0.04"
            material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 1.45"></a-box>

        <a-box width="3.92" height="0.34" depth="0.03" position="0 0.94 0.01"
            material="color: ${pal.badgeBg}; emissive: ${pal.primario}; emissiveIntensity: 0.48">
            <a-text value="${datos.badgeTexto}" align="center" color="#ffffff" width="3.82" position="0 0 0.025"></a-text>
        </a-box>

        <a-text class="texto-glow-cambiante"
            value="${datos.valorHUD}"
            color="${pal.primario}" align="center" width="4.32" line-height="62" position="0.02 0.22 -0.01">
        </a-text>
        <a-text class="texto-color-cambiante"
            value="${datos.valorHUD}"
            color="#ffffff" align="center" width="4.16" line-height="62" position="0 0.22 0.02">
        </a-text>
        <a-text class="texto-acento-cambiante"
            value="${datos.subtituloHUD}"
            color="${pal.acento}" align="center" width="3.55" position="0 -0.52 0.02">
        </a-text>
    </a-entity>`;
    }

    // Construye los elementos 3D exclusivos de cada uno de los 8 Arquetipos Escénicos
    function construirEscenarioPorArquetipo(datos, combinacion) {
        const [c1, c2, c3, c4] = datos.conceptos;
        const t = datos.tarjetasInformativas;
        const pal = combinacion.paleta;
        const arqId = combinacion.arquetipo.id;

        if (arqId === 'arq_0_lab') {
            return `
    <!-- ARQUETIPO 1: LABORATORIO CIENTÍFICO HOLOGRÁFICO E INVESTIGADOR 3D -->
    <a-entity position="-3.4 -1.45 0.35" rotation="0 24 0">
        <a-box width="2.25" height="0.08" depth="0.75" material="color: #0f172a; metalness: 0.7"></a-box>
        <a-text value="METRICAS: ${normalizarASCII(c1).toUpperCase().slice(0, 12)}" align="center" color="${pal.primario}" width="2.4" position="0 1.2 -0.3"></a-text>
        <a-entity position="-0.72 0.04 0" animation="property: scale; from: 1 0.3 1; to: 1 1 1; dir: alternate; dur: 2100; loop: true">
            <a-box width="0.26" height="0.58" depth="0.24" position="0 0.29 0" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 0.85"></a-box>
        </a-entity>
        <a-entity position="-0.24 0.04 0" animation="property: scale; from: 1 0.35 1; to: 1 1 1; dir: alternate; dur: 2100; delay: 300; loop: true">
            <a-box width="0.26" height="0.82" depth="0.24" position="0 0.41 0" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 0.85"></a-box>
        </a-entity>
        <a-entity position="0.24 0.04 0" animation="property: scale; from: 1 0.3 1; to: 1 1 1; dir: alternate; dur: 2100; delay: 600; loop: true">
            <a-box width="0.26" height="0.7" depth="0.24" position="0 0.35 0" material="color: ${pal.contraste}; emissive: ${pal.contraste}; emissiveIntensity: 0.85"></a-box>
        </a-entity>
        <a-entity position="0.72 0.04 0" animation="property: scale; from: 1 0.4 1; to: 1 1 1; dir: alternate; dur: 2100; delay: 900; loop: true">
            <a-box width="0.26" height="0.98" depth="0.24" position="0 0.49 0" material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 0.9"></a-box>
        </a-entity>
    </a-entity>
    <!-- Investigador 3D saludando -->
    <a-entity position="3.15 -1.05 0.4" rotation="0 -24 0"
        animation="property: position; to: 3.15 -0.95 0.4; dir: alternate; dur: 2000; loop: true; easing: easeInOutSine">
        <a-sphere radius="0.22" position="0 1.22 0" material="color: #fed7aa"></a-sphere>
        <a-sphere radius="0.23" position="0 1.28 -0.04" material="color: #332414"></a-sphere>
        <a-cylinder radius="0.26" height="0.75" position="0 0.68 0" material="color: #f8fafc"></a-cylinder>
        <a-box width="0.12" height="0.38" depth="0.03" position="0 0.75 0.24" material="color: ${pal.primario}"></a-box>
        <a-entity position="0.28 0.88 0" animation="property: rotation; to: 0 0 -35; dir: alternate; dur: 650; loop: true">
            <a-cylinder radius="0.06" height="0.48" position="0.16 0.16 0.05" rotation="0 0 -45" material="color: #f8fafc"></a-cylinder>
            <a-sphere radius="0.075" position="0.34 0.34 0.05" material="color: #fed7aa"></a-sphere>
        </a-entity>
        <a-cylinder radius="0.085" height="0.65" position="-0.11 0.05 0" material="color: #1e293b"></a-cylinder>
        <a-cylinder radius="0.085" height="0.65" position="0.11 0.05 0" material="color: #1e293b"></a-cylinder>
    </a-entity>
    <!-- Doble Hélice ADN -->
    <a-entity position="-3.25 2.05 0.2" animation="property: rotation; to: 0 360 0; dur: 7500; loop: true; easing: linear">
        <a-cylinder radius="0.03" height="0.85" position="0 0.45 0" rotation="0 0 90" material="color: #94a3b8"></a-cylinder>
        <a-sphere radius="0.11" position="-0.42 0.45 0" material="color: ${pal.contraste}; emissive: ${pal.contraste}; emissiveIntensity: 0.9"></a-sphere>
        <a-sphere radius="0.11" position="0.42 0.45 0" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 0.9"></a-sphere>
        <a-cylinder radius="0.03" height="0.85" position="0 0.1 0" rotation="0 45 90" material="color: #94a3b8"></a-cylinder>
        <a-sphere radius="0.11" position="-0.3 0.1 0.3" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 0.9"></a-sphere>
        <a-sphere radius="0.11" position="0.3 0.1 -0.3" material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 0.9"></a-sphere>
    </a-entity>`;
        }

        if (arqId === 'arq_1_cyber') {
            return `
    <!-- ARQUETIPO 2: CENTRO DE COMANDO CIBERNÉTICO Y NÚCLEO GIROSCÓPICO 360° -->
    <a-entity position="0 2.72 0.15">
        <a-icosahedron radius="0.46" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.3; metalness: 0.8"
            animation="property: rotation; to: 360 360 0; dur: 8500; loop: true; easing: linear"></a-icosahedron>
        <a-torus radius="0.76" radius-tubular="0.022" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.2"
            animation="property: rotation; to: 360 180 0; dur: 5200; loop: true; easing: linear"></a-torus>
        <a-torus radius="0.96" radius-tubular="0.018" material="color: ${pal.contraste}; emissive: ${pal.contraste}; emissiveIntensity: 1.2"
            animation="property: rotation; to: -360 0 360; dur: 6800; loop: true; easing: linear"></a-torus>
    </a-entity>
    <!-- Torre Servidor LED -->
    <a-entity position="-3.6 -1.1 -0.3" rotation="0 25 0">
        <a-box width="1.1" height="1.9" depth="0.7" material="color: #0f172a; metalness: 0.85"></a-box>
        <a-box width="0.9" height="0.2" depth="0.05" position="0 0.58 0.36" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.2"
            animation="property: material.emissiveIntensity; from: 0.4; to: 1.5; dir: alternate; dur: 700; loop: true"></a-box>
        <a-box width="0.9" height="0.2" depth="0.05" position="0 0.18 0.36" material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 1.2"
            animation="property: material.emissiveIntensity; from: 0.4; to: 1.5; dir: alternate; dur: 900; delay: 250; loop: true"></a-box>
        <a-text value="${normalizarASCII(c1).toUpperCase().slice(0, 12)}" align="center" color="${pal.primario}" width="2.3" position="0 1.15 0"></a-text>
    </a-entity>
    <!-- Satélites conceptuales 360° -->
    <a-entity position="0 1.75 0" animation="property: rotation; to: 0 360 0; dur: 20000; loop: true; easing: linear">
        <a-entity position="3.45 0.35 0">
            <a-box width="1.35" height="0.34" depth="0.06" material="color: ${pal.badgeBg}; emissive: ${pal.primario}; emissiveIntensity: 0.7"></a-box>
            <a-text value="${normalizarASCII(c1).slice(0, 14)}" align="center" color="#ffffff" width="2.6" position="0 0 0.04"></a-text>
        </a-entity>
        <a-entity position="-3.45 0.35 0" rotation="0 180 0">
            <a-box width="1.35" height="0.34" depth="0.06" material="color: ${pal.badgeBg}; emissive: ${pal.secundario}; emissiveIntensity: 0.7"></a-box>
            <a-text value="${normalizarASCII(c2).slice(0, 14)}" align="center" color="#ffffff" width="2.6" position="0 0 0.04"></a-text>
        </a-entity>
    </a-entity>`;
        }

        if (arqId === 'arq_2_ejecutivo') {
            return `
    <!-- ARQUETIPO 3: ESCENARIO EJECUTIVO ANALÍTICO, RED GLOBAL Y BALANZA ESTRATÉGICA -->
    <a-entity position="0 2.75 0.15" animation="property: rotation; to: 0 360 0; dur: 14000; loop: true; easing: linear">
        <a-sphere radius="0.6" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 0.7; wireframe: true"></a-sphere>
        <a-sphere radius="0.44" material="color: ${pal.badgeBg}; opacity: 0.78; transparent: true"></a-sphere>
        <a-torus radius="0.82" radius-tubular="0.018" rotation="45 0 0" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.2"></a-torus>
    </a-entity>
    <!-- Columnas KPI -->
    <a-entity position="-3.45 -1.45 0.3" rotation="0 22 0">
        <a-box width="2.1" height="0.1" depth="0.7" material="color: ${pal.badgeBg}; metalness: 0.8"></a-box>
        <a-text value="KPI: ${normalizarASCII(c1).toUpperCase().slice(0, 12)}" align="center" color="${pal.acento}" width="2.5" position="0 1.48 -0.2"></a-text>
        <a-cylinder radius="0.15" height="0.65" position="-0.6 0.35 0" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 0.9"
            animation="property: scale; from: 1 0.4 1; to: 1 1.18 1; dir: alternate; dur: 1700; loop: true"></a-cylinder>
        <a-cylinder radius="0.15" height="0.95" position="-0.2 0.5 0" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 0.9"
            animation="property: scale; from: 1 0.5 1; to: 1 1.22 1; dir: alternate; dur: 1700; delay: 300; loop: true"></a-cylinder>
        <a-cylinder radius="0.15" height="1.22" position="0.2 0.64 0" material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 0.95"
            animation="property: scale; from: 1 0.5 1; to: 1 1.25 1; dir: alternate; dur: 1700; delay: 600; loop: true"></a-cylinder>
        <a-cylinder radius="0.15" height="1.42" position="0.6 0.74 0" material="color: ${pal.contraste}; emissive: ${pal.contraste}; emissiveIntensity: 0.95"
            animation="property: scale; from: 1 0.6 1; to: 1 1.25 1; dir: alternate; dur: 1700; delay: 900; loop: true"></a-cylinder>
    </a-entity>
    <!-- Balanza Estratégica -->
    <a-entity position="3.45 -1.35 0.3" rotation="0 -22 0">
        <a-cylinder radius="0.45" height="0.12" material="color: ${pal.acento}; metalness: 0.9"></a-cylinder>
        <a-cylinder radius="0.065" height="1.35" position="0 0.7 0" material="color: #e2e8f0; metalness: 0.9"></a-cylinder>
        <a-entity position="0 1.32 0" animation="property: rotation; from: 0 0 -12; to: 0 0 12; dir: alternate; dur: 2200; loop: true; easing: easeInOutSine">
            <a-box width="1.45" height="0.06" depth="0.06" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 0.8"></a-box>
            <a-sphere radius="0.21" position="-0.66 -0.32 0" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1"></a-sphere>
            <a-sphere radius="0.21" position="0.66 -0.32 0" material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 1"></a-sphere>
        </a-entity>
    </a-entity>`;
        }

        if (arqId === 'arq_3_aula') {
            return `
    <!-- ARQUETIPO 4: AULA VIRTUAL INTERACTIVA, LIBRO PROYECTOR 3D Y CRISTALES -->
    <a-entity position="0 -1.88 0.15" rotation="18 0 0">
        <a-cylinder radius="0.1" height="2.1" position="0 0 -0.05" rotation="90 0 0" material="color: ${pal.acento}; metalness: 0.9"></a-cylinder>
        <a-box width="1.65" height="0.08" depth="2.0" position="-0.8 0.08 0" rotation="0 0 12" material="color: #fffbeb"></a-box>
        <a-box width="1.72" height="0.05" depth="2.08" position="-0.82 0.02 0" rotation="0 0 12" material="color: ${pal.badgeBg}"></a-box>
        <a-box width="1.65" height="0.08" depth="2.0" position="0.8 0.08 0" rotation="0 0 -12" material="color: #fffbeb"></a-box>
        <a-box width="1.72" height="0.05" depth="2.08" position="0.82 0.02 0" rotation="0 0 -12" material="color: ${pal.secundario}"></a-box>
        <a-cone radius-bottom="1.2" radius-top="3.4" height="2.5" open-ended="true" position="0 1.35 0"
            material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 0.8; opacity: 0.12; transparent: true; side: double"></a-cone>
    </a-entity>
    <a-entity position="0 1.65 0" animation="property: rotation; to: 0 -360 0; dur: 15000; loop: true; easing: linear">
        <a-octahedron radius="0.33" position="3.5 0.35 0" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.2"
            animation="property: rotation; to: 360 360 0; dur: 4000; loop: true; easing: linear"></a-octahedron>
        <a-dodecahedron radius="0.33" position="-3.5 0.35 0" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.2"
            animation="property: rotation; to: 360 360 0; dur: 4000; loop: true; easing: linear"></a-dodecahedron>
        <a-icosahedron radius="0.33" position="0 0.35 3.5" material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 1.2"
            animation="property: rotation; to: 360 360 0; dur: 4000; loop: true; easing: linear"></a-icosahedron>
        <a-octahedron radius="0.33" position="0 0.35 -3.5" material="color: ${pal.contraste}; emissive: ${pal.contraste}; emissiveIntensity: 1.2"
            animation="property: rotation; to: 360 360 0; dur: 4000; loop: true; easing: linear"></a-octahedron>
    </a-entity>
    <a-entity position="0 2.75 0.1" animation="property: position; to: 0 2.98 0.1; dir: alternate; dur: 2000; loop: true">
        <a-torus-knot radius="0.4" radius-tubular="0.06" p="2" q="3" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.1"
            animation="property: rotation; to: 360 360 0; dur: 8000; loop: true; easing: linear"></a-torus-knot>
    </a-entity>`;
        }

        if (arqId === 'arq_4_observatorio') {
            return `
    <!-- ARQUETIPO 5: OBSERVATORIO CUÁNTICO DE MÉTRICAS, MEDIDORES CIRCULARES Y CONTADORES 3D -->
    <!-- Medidor Circular Izquierdo -->
    <a-entity position="-3.35 2.05 0.35" rotation="0 18 0">
        <a-ring radius-inner="0.48" radius-outer="0.62" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.2; side: double"
            animation="property: rotation; to: 0 0 360; dur: 8000; loop: true; easing: linear"></a-ring>
        <a-ring radius-inner="0.32" radius-outer="0.42" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.1; side: double"
            animation="property: scale; from: 0.88 0.88 0.88; to: 1.14 1.14 1.14; dir: alternate; dur: 1400; loop: true"></a-ring>
        <a-text value="${t[0].indicador}" align="center" color="#ffffff" width="3.2" position="0 0 0.04"></a-text>
        <a-text value="${t[0].conceptoCorto}" align="center" color="${pal.primario}" width="2.4" position="0 -0.78 0.04"></a-text>
    </a-entity>
    <!-- Medidor Circular Derecho -->
    <a-entity position="3.35 2.05 0.35" rotation="0 -18 0">
        <a-ring radius-inner="0.48" radius-outer="0.62" material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 1.2; side: double"
            animation="property: rotation; to: 0 0 -360; dur: 8000; loop: true; easing: linear"></a-ring>
        <a-ring radius-inner="0.32" radius-outer="0.42" material="color: ${pal.contraste}; emissive: ${pal.contraste}; emissiveIntensity: 1.1; side: double"
            animation="property: scale; from: 0.88 0.88 0.88; to: 1.14 1.14 1.14; dir: alternate; dur: 1400; delay: 350; loop: true"></a-ring>
        <a-text value="${t[1].indicador}" align="center" color="#ffffff" width="3.2" position="0 0 0.04"></a-text>
        <a-text value="${t[1].conceptoCorto}" align="center" color="${pal.secundario}" width="2.4" position="0 -0.78 0.04"></a-text>
    </a-entity>
    <!-- Cúpula Observatorio Central -->
    <a-entity position="0 2.75 0.12">
        <a-dodecahedron radius="0.52" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.0; wireframe: true"
            animation="property: rotation; to: 360 -360 0; dur: 11000; loop: true; easing: linear"></a-dodecahedron>
        <a-sphere radius="0.28" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.4"
            animation="property: scale; from: 0.85 0.85 0.85; to: 1.2 1.2 1.2; dir: alternate; dur: 1500; loop: true"></a-sphere>
    </a-entity>`;
        }

        if (arqId === 'arq_5_espiral') {
            return `
    <!-- ARQUETIPO 6: CIRCUITO SECUENCIAL EN ESPIRAL 3D Y PUENTE DE PROCESOS -->
    <!-- Arco de Energía Progresivo Superior -->
    <a-entity position="0 2.35 0.15">
        <a-torus radius="1.55" radius-tubular="0.03" arc="180" rotation="0 0 0"
            material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.3"></a-torus>
        <a-sphere radius="0.16" position="-1.55 0 0" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.5"
            animation="property: scale; from: 0.8 0.8 0.8; to: 1.35 1.35 1.35; dir: alternate; dur: 900; delay: 0; loop: true"></a-sphere>
        <a-sphere radius="0.16" position="-0.78 1.34 0" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.5"
            animation="property: scale; from: 0.8 0.8 0.8; to: 1.35 1.35 1.35; dir: alternate; dur: 900; delay: 300; loop: true"></a-sphere>
        <a-sphere radius="0.16" position="0.78 1.34 0" material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 1.5"
            animation="property: scale; from: 0.8 0.8 0.8; to: 1.35 1.35 1.35; dir: alternate; dur: 900; delay: 600; loop: true"></a-sphere>
        <a-sphere radius="0.16" position="1.55 0 0" material="color: ${pal.contraste}; emissive: ${pal.contraste}; emissiveIntensity: 1.5"
            animation="property: scale; from: 0.8 0.8 0.8; to: 1.35 1.35 1.35; dir: alternate; dur: 900; delay: 900; loop: true"></a-sphere>
    </a-entity>
    <!-- Turbinas Secuenciales Laterales -->
    <a-entity position="-3.4 -1.3 0.4" animation="property: rotation; to: 0 0 -360; dur: 6000; loop: true; easing: linear">
        <a-torus radius="0.45" radius-tubular="0.04" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.1"></a-torus>
        <a-box width="0.85" height="0.08" depth="0.05" material="color: ${pal.acento}"></a-box>
        <a-box width="0.08" height="0.85" depth="0.05" material="color: ${pal.acento}"></a-box>
    </a-entity>
    <a-entity position="3.4 -1.3 0.4" animation="property: rotation; to: 0 0 360; dur: 6000; loop: true; easing: linear">
        <a-torus radius="0.45" radius-tubular="0.04" material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 1.1"></a-torus>
        <a-box width="0.85" height="0.08" depth="0.05" material="color: ${pal.contraste}"></a-box>
        <a-box width="0.08" height="0.85" depth="0.05" material="color: ${pal.contraste}"></a-box>
    </a-entity>`;
        }

        if (arqId === 'arq_6_comparativo') {
            return `
    <!-- ARQUETIPO 7: MATRIZ COMPARATIVA DUAL EN EJES OPUESTOS Y HEMISFERIOS DE CONTRASTE -->
    <!-- Polo A (Izquierda) -->
    <a-entity position="-2.35 2.45 0.25"
        animation="property: position; from: -2.65 2.45 0.25; to: -2.05 2.45 0.25; dir: alternate; dur: 2100; loop: true; easing: easeInOutSine">
        <a-octahedron radius="0.42" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.3"
            animation="property: rotation; to: 0 360 0; dur: 6000; loop: true; easing: linear"></a-octahedron>
        <a-text value="POLO A: ${normalizarASCII(c1).toUpperCase().slice(0, 10)}" align="center" color="${pal.primario}" width="2.6" position="0 -0.62 0"></a-text>
    </a-entity>
    <!-- Puente de Contraste Central -->
    <a-entity position="0 2.45 0.25">
        <a-cylinder radius="0.035" height="3.2" rotation="0 0 90" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.2"></a-cylinder>
        <a-torus radius="0.32" radius-tubular="0.03" material="color: #ffffff; emissive: ${pal.acento}; emissiveIntensity: 1.4"
            animation="property: rotation; to: 360 360 0; dur: 4500; loop: true; easing: linear"></a-torus>
    </a-entity>
    <!-- Polo B (Derecha) -->
    <a-entity position="2.35 2.45 0.25"
        animation="property: position; from: 2.65 2.45 0.25; to: 2.05 2.45 0.25; dir: alternate; dur: 2100; loop: true; easing: easeInOutSine">
        <a-dodecahedron radius="0.42" material="color: ${pal.contraste}; emissive: ${pal.contraste}; emissiveIntensity: 1.3"
            animation="property: rotation; to: 0 -360 0; dur: 6000; loop: true; easing: linear"></a-dodecahedron>
        <a-text value="POLO B: ${normalizarASCII(c2).toUpperCase().slice(0, 10)}" align="center" color="${pal.contraste}" width="2.6" position="0 -0.62 0"></a-text>
    </a-entity>`;
        }

        // arq_7_multicapa_z: Anfiteatro Holográfico Multicapa en Eje Z y Constelación Conceptual
        return `
    <!-- ARQUETIPO 8: ANFITEATRO HOLOGRÁFICO MULTICAPA EN EJE Z Y CONSTELACIÓN CONCEPTUAL -->
    <!-- Portales Concéntricos en Profundidad Z -->
    <a-entity position="0 0.55 0.1">
        <a-ring radius-inner="2.85" radius-outer="2.95" position="0 0 -0.45"
            material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.1; opacity: 0.45; transparent: true; side: double"
            animation="property: position; from: 0 0 -0.65; to: 0 0 0.15; dir: alternate; dur: 2600; delay: 0; loop: true; easing: easeInOutCubic"></a-ring>
        <a-ring radius-inner="3.25" radius-outer="3.35" position="0 0 -0.15"
            material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 1.1; opacity: 0.45; transparent: true; side: double"
            animation="property: position; from: 0 0 -0.35; to: 0 0 0.45; dir: alternate; dur: 2600; delay: 400; loop: true; easing: easeInOutCubic"></a-ring>
    </a-entity>
    <!-- Nodos de Constelación Superior -->
    <a-entity position="0 2.68 0.35"
        animation="property: position; from: 0 2.58 0.1; to: 0 2.82 0.65; dir: alternate; dur: 2400; loop: true; easing: easeInOutCubic">
        <a-icosahedron radius="0.38" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.3"
            animation="property: rotation; to: 360 360 0; dur: 7000; loop: true; easing: linear"></a-icosahedron>
        <a-sphere radius="0.14" position="-1.25 -0.15 0.25" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.4"></a-sphere>
        <a-sphere radius="0.14" position="1.25 -0.15 0.25" material="color: ${pal.contraste}; emissive: ${pal.contraste}; emissiveIntensity: 1.4"></a-sphere>
        <a-cylinder radius="0.02" height="2.5" rotation="0 0 90" position="0 -0.08 0.12" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1"></a-cylinder>
    </a-entity>`;
    }

    // =========================================================================
    // 4. FÁBRICA DE ELEMENTOS VISUALES ANIMADOS 3D PROCEDURALES POR TEMA
    //    Construye un objeto 3D procedural / holograma dinámico directamente
    //    relacionado con el tema específico de la diapositiva, ubicado en una
    //    zona equilibrada que no obstruye ni tapa el texto principal.
    // =========================================================================
    function construirElementoVisualTematico3D(datos, combinacion) {
        const pal = combinacion.paleta;
        const ritmo = combinacion.ritmo;
        const elem = combinacion.elementoVisual || CATALOGO_ELEMENTOS_VISUALES[0];
        const zona = combinacion.zonaElemento || ZONAS_ELEMENTO_VISUAL[0];
        const [zx, zy, zz] = zona.pos;
        const [rx, ry, rz] = zona.rot;
        const [sx, sy, sz] = zona.escala;
        const [c1, c2, c3, c4] = datos.conceptos;
        const t = datos.tarjetasInformativas;
        const conceptoTag = normalizarASCII(c1 || 'CONCEPTO').toUpperCase().slice(0, 14);
        const conceptoSec = normalizarASCII(c2 || 'ANALISIS').toUpperCase().slice(0, 14);
        const cifraTag = normalizarASCII((t[0] && t[0].indicador) || '+95%').slice(0, 8);
        const uidElem = `holograma_${elem.id}_${(combinacion.seed % 9000) + 1000}`;

        let geometriaTematicaHtml = '';

        // 1. FINANZAS, VENTAS, MÉTRICAS O CRECIMIENTO
        if (elem.subtipo === 'barras_flecha') {
            geometriaTematicaHtml = `
        <!-- ELEMENTO TEMÁTICO: GRÁFICA DE BARRAS 3D PROGRESIVA Y FLECHA ASCENDENTE -->
        <a-box width="1.95" height="0.06" depth="0.45" position="0 -0.42 0" material="color: ${pal.badgeBg}; emissive: ${pal.primario}; emissiveIntensity: 0.6"></a-box>
        <a-box width="0.24" height="0.44" depth="0.22" position="-0.62 -0.18 0" material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 0.95"
            animation="property: scale; from: 1 0.25 1; to: 1 1.15 1; dir: alternate; dur: ${ritmo.durBase}; delay: 0; loop: true; easing: ${ritmo.id}"></a-box>
        <a-box width="0.24" height="0.64" depth="0.22" position="-0.21 -0.08 0" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.05"
            animation="property: scale; from: 1 0.3 1; to: 1 1.2 1; dir: alternate; dur: ${ritmo.durBase}; delay: 240; loop: true; easing: ${ritmo.id}"></a-box>
        <a-box width="0.24" height="0.86" depth="0.22" position="0.21 0.03 0" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.15"
            animation="property: scale; from: 1 0.35 1; to: 1 1.25 1; dir: alternate; dur: ${ritmo.durBase}; delay: 480; loop: true; easing: ${ritmo.id}"></a-box>
        <a-box width="0.24" height="1.08" depth="0.22" position="0.62 0.14 0" material="color: ${pal.contraste}; emissive: ${pal.contraste}; emissiveIntensity: 1.25"
            animation="property: scale; from: 1 0.4 1; to: 1 1.3 1; dir: alternate; dur: ${ritmo.durBase}; delay: 720; loop: true; easing: ${ritmo.id}"></a-box>
        <!-- Flecha Ascendente 3D de Crecimiento -->
        <a-entity position="0 0.32 0.18" rotation="0 0 28"
            animation="property: position; from: -0.15 0.22 0.18; to: 0.18 0.46 0.24; dir: alternate; dur: 1550; loop: true; easing: easeInOutSine">
            <a-cylinder radius="0.038" height="1.45" rotation="0 0 -90" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.4"></a-cylinder>
            <a-cone radius-bottom="0.12" radius-top="0" height="0.26" position="0.76 0 0" rotation="0 0 -90" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.5"></a-cone>
        </a-entity>
        <a-text value="${cifraTag} • ${conceptoTag}" align="center" color="#ffffff" width="2.4" position="0 -0.62 0.08"></a-text>`;
        } else if (elem.subtipo === 'anillos_porcentaje') {
            geometriaTematicaHtml = `
        <!-- ELEMENTO TEMÁTICO: ANILLOS DINÁMICOS DE PORCENTAJE 3D E INDICADOR FINANCIERO -->
        <a-torus radius="0.58" radius-tubular="0.042" arc="290" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.35"
            animation="property: rotation; to: 0 0 360; dur: 5400; loop: true; easing: linear"></a-torus>
        <a-torus radius="0.42" radius-tubular="0.034" arc="230" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.25"
            animation="property: rotation; to: 0 0 -360; dur: 4100; loop: true; easing: linear"></a-torus>
        <a-octahedron radius="0.2" material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 1.3"
            animation="property: scale; from: 0.85 0.85 0.85; to: 1.22 1.22 1.22; dir: alternate; dur: 1300; loop: true"></a-octahedron>
        <a-text value="${cifraTag}" align="center" color="#ffffff" width="3.1" position="0 0 0.24"></a-text>
        <a-text value="KPI: ${conceptoTag}" align="center" color="${pal.acento}" width="2.35" position="0 -0.74 0.08"></a-text>`;
        }
        // 2. TECNOLOGÍA, REDES, NUBE, SOFTWARE O IA
        else if (elem.subtipo === 'nodos_energia') {
            geometriaTematicaHtml = `
        <!-- ELEMENTO TEMÁTICO: RED DE NODOS INTERCONECTADOS CON PULSOS DE ENERGÍA -->
        <a-icosahedron radius="0.28" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.4; wireframe: false"
            animation="property: rotation; to: 360 360 0; dur: 5200; loop: true; easing: linear"></a-icosahedron>
        <!-- Enlaces de Red -->
        <a-cylinder radius="0.018" height="1.35" rotation="0 0 60" material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 1.1"></a-cylinder>
        <a-cylinder radius="0.018" height="1.35" rotation="0 0 -60" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.1"></a-cylinder>
        <a-cylinder radius="0.018" height="1.35" rotation="0 0 0" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.1"></a-cylinder>
        <!-- Nodos Periféricos y Pulsos de Energía Viajeros -->
        <a-sphere radius="0.12" position="-0.58 0.34 0" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.4"></a-sphere>
        <a-sphere radius="0.12" position="0.58 0.34 0" material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 1.4"></a-sphere>
        <a-sphere radius="0.12" position="-0.58 -0.34 0" material="color: ${pal.contraste}; emissive: ${pal.contraste}; emissiveIntensity: 1.4"></a-sphere>
        <a-sphere radius="0.12" position="0.58 -0.34 0" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.4"></a-sphere>
        <a-sphere radius="0.075" position="0 0 0.08" material="color: #ffffff; emissive: ${pal.primario}; emissiveIntensity: 1.8"
            animation="property: position; from: -0.58 -0.34 0.08; to: 0.58 0.34 0.08; dir: alternate; dur: 950; loop: true; easing: easeInOutSine"></a-sphere>
        <a-sphere radius="0.075" position="0 0 0.08" material="color: #ffffff; emissive: ${pal.acento}; emissiveIntensity: 1.8"
            animation="property: position; from: -0.58 0.34 0.08; to: 0.58 -0.34 0.08; dir: alternate; dur: 1150; delay: 300; loop: true; easing: easeInOutSine"></a-sphere>
        <a-text value="RED IA • ${conceptoTag}" align="center" color="${pal.primario}" width="2.4" position="0 -0.68 0.08"></a-text>`;
        } else if (elem.subtipo === 'esfera_flujo_datos') {
            geometriaTematicaHtml = `
        <!-- ELEMENTO TEMÁTICO: ESFERA DE RED GIRATORIA Y FLUJO DE PARTÍCULAS DE DATOS -->
        <a-sphere radius="0.5" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.1; wireframe: true"
            animation="property: rotation; to: 0 360 360; dur: 7500; loop: true; easing: linear"></a-sphere>
        <a-torus radius="0.66" radius-tubular="0.018" rotation="55 25 0" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.3"
            animation="property: rotation; to: 415 385 0; dur: 4600; loop: true; easing: linear"></a-torus>
        <!-- Flujo de Partículas de Datos Orbitando -->
        <a-entity animation="property: rotation; to: 0 -360 0; dur: 3200; loop: true; easing: linear">
            <a-box width="0.11" height="0.11" depth="0.11" position="0.68 0.12 0" material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 1.5"></a-box>
            <a-box width="0.11" height="0.11" depth="0.11" position="-0.68 -0.12 0" material="color: ${pal.contraste}; emissive: ${pal.contraste}; emissiveIntensity: 1.5"></a-box>
            <a-box width="0.11" height="0.11" depth="0.11" position="0 0.18 0.68" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.5"></a-box>
        </a-entity>
        <a-text value="CLOUD/DATA • ${conceptoTag}" align="center" color="#ffffff" width="2.4" position="0 -0.76 0.08"></a-text>`;
        }
        // 3. PROCESOS, OPERACIÓN, LOGÍSTICA O INDUSTRIA
        else if (elem.subtipo === 'engranajes_sincronizados') {
            geometriaTematicaHtml = `
        <!-- ELEMENTO TEMÁTICO: ENGRANAJES 3D SINCRONIZADOS EN MOVIMIENTO -->
        <!-- Engranaje Maestro Izquierdo (giro horario) -->
        <a-entity position="-0.38 0.05 0" animation="property: rotation; to: 0 0 -360; dur: 5200; loop: true; easing: linear">
            <a-torus radius="0.34" radius-tubular="0.065" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.2; metalness: 0.85"></a-torus>
            <a-box width="0.86" height="0.11" depth="0.09" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.1"></a-box>
            <a-box width="0.11" height="0.86" depth="0.09" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.1"></a-box>
            <a-box width="0.86" height="0.11" depth="0.09" rotation="0 0 45" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.1"></a-box>
            <a-box width="0.86" height="0.11" depth="0.09" rotation="0 0 -45" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.1"></a-box>
            <a-cylinder radius="0.13" height="0.14" rotation="90 0 0" material="color: ${pal.hudBg}"></a-cylinder>
        </a-entity>
        <!-- Engranaje Secundario Derecho (giro antihorario sincronizado) -->
        <a-entity position="0.39 -0.08 0" animation="property: rotation; to: 0 0 360; dur: 5200; loop: true; easing: linear">
            <a-torus radius="0.28" radius-tubular="0.055" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.25; metalness: 0.85"></a-torus>
            <a-box width="0.72" height="0.095" depth="0.08" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.1"></a-box>
            <a-box width="0.095" height="0.72" depth="0.08" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.1"></a-box>
            <a-box width="0.72" height="0.095" depth="0.08" rotation="0 0 45" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.1"></a-box>
            <a-box width="0.72" height="0.095" depth="0.08" rotation="0 0 -45" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.1"></a-box>
            <a-cylinder radius="0.1" height="0.13" rotation="90 0 0" material="color: ${pal.hudBg}"></a-cylinder>
        </a-entity>
        <a-text value="PROCESO • ${conceptoTag}" align="center" color="#ffffff" width="2.4" position="0 -0.68 0.08"></a-text>`;
        } else if (elem.subtipo === 'bloques_ensamblaje') {
            geometriaTematicaHtml = `
        <!-- ELEMENTO TEMÁTICO: BLOQUES MODULARES 3D ENSAMBLÁNDOSE Y FLUJO SECUENCIAL -->
        <a-box width="0.38" height="0.32" depth="0.28" position="-0.56 0 0" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.15"
            animation="property: position; from: -0.82 0 0; to: -0.44 0 0; dir: alternate; dur: 1350; loop: true; easing: easeInOutCubic"></a-box>
        <a-box width="0.38" height="0.32" depth="0.28" position="0 0.08 0" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.2"
            animation="property: position; from: 0 0.36 0; to: 0 0 0; dir: alternate; dur: 1350; delay: 220; loop: true; easing: easeInOutCubic"></a-box>
        <a-box width="0.38" height="0.32" depth="0.28" position="0.56 0 0" material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 1.15"
            animation="property: position; from: 0.82 0 0; to: 0.44 0 0; dir: alternate; dur: 1350; delay: 440; loop: true; easing: easeInOutCubic"></a-box>
        <a-cylinder radius="0.025" height="1.65" rotation="0 0 90" position="0 -0.26 0" material="color: ${pal.contraste}; emissive: ${pal.contraste}; emissiveIntensity: 1.3"></a-cylinder>
        <a-text value="OPERACION • ${conceptoTag}" align="center" color="${pal.acento}" width="2.4" position="0 -0.58 0.08"></a-text>`;
        }
        // 4. SEGURIDAD, NORMAS, AUDITORÍA O PROTECCIÓN
        else if (elem.subtipo === 'escudo_haz_vertical') {
            geometriaTematicaHtml = `
        <!-- ELEMENTO TEMÁTICO: ESCUDO HOLOGRÁFICO 3D CON HAZ LÁSER DE ESCANEO VERTICAL -->
        <!-- Cuerpo Hexagonal/Escudo Protector -->
        <a-cylinder radius="0.52" height="0.08" segments-radial="6" rotation="90 0 0"
            material="color: ${pal.badgeBg}; emissive: ${pal.primario}; emissiveIntensity: 0.85; opacity: 0.88; transparent: true"></a-cylinder>
        <a-torus radius="0.54" radius-tubular="0.032" segments-tubular="6"
            material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.4"></a-torus>
        <a-octahedron radius="0.22" position="0 0 0.08" material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 1.3"
            animation="property: rotation; to: 0 360 0; dur: 4500; loop: true; easing: linear"></a-octahedron>
        <!-- Haz Láser de Escaneo Vertical -->
        <a-box width="1.18" height="0.045" depth="0.16" position="0 0.42 0.09"
            material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.8; opacity: 0.92; transparent: true"
            animation="property: position; from: 0 -0.44 0.09; to: 0 0.44 0.09; dir: alternate; dur: 1450; loop: true; easing: easeInOutSine"></a-box>
        <a-text value="VALIDADO • ${conceptoTag}" align="center" color="#ffffff" width="2.4" position="0 -0.74 0.08"></a-text>`;
        } else if (elem.subtipo === 'validador_auditoria') {
            geometriaTematicaHtml = `
        <!-- ELEMENTO TEMÁTICO: DOMO DE AUDITORÍA Y ANILLO VALIDADOR DE NORMATIVIDAD -->
        <a-dodecahedron radius="0.46" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.15; wireframe: true"
            animation="property: rotation; to: 360 -360 0; dur: 7000; loop: true; easing: linear"></a-dodecahedron>
        <a-ring radius-inner="0.54" radius-outer="0.64" material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 1.35; side: double"
            animation="property: scale; from: 0.9 0.9 0.9; to: 1.12 1.12 1.12; dir: alternate; dur: 1500; loop: true"></a-ring>
        <!-- Indicador Check 3D Central -->
        <a-box width="0.18" height="0.06" depth="0.06" position="-0.08 -0.04 0.12" rotation="0 0 -38" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.5"></a-box>
        <a-box width="0.34" height="0.06" depth="0.06" position="0.10 0.04 0.12" rotation="0 0 46" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.5"></a-box>
        <a-text value="NORMA/CONTROL • ${conceptoTag}" align="center" color="${pal.secundario}" width="2.4" position="0 -0.78 0.08"></a-text>`;
        }
        // 5. Ciencia, educación, salud o conceptos teóricos (Microscopio articulado + Matraces con burbujas + Molécula enlazada)
        else if (elem.subtipo === 'atomo_molecular') {
            geometriaTematicaHtml = `
        <!-- HERO: MICROSCOPIO ÓPTICO ARTICULADO + MATRAZ CON BURBUJAS + MOLÉCULA ENLAZADA -->
        <a-cylinder radius="0.56" height="0.1" position="0 -0.62 0" material="color: ${pal.badgeBg}; metalness: 0.85"></a-cylinder>
        <a-box width="0.16" height="1.15" depth="0.2" position="-0.3 -0.02 -0.06" rotation="0 0 -12" material="color: #334155; metalness: 0.85"></a-box>
        <a-entity position="0.05 -0.1 0.04"
            animation="property: position; from: 0.05 -0.2 0.04; to: 0.05 0.04 0.04; dir: alternate; dur: ${ritmo.durBase}; loop: true; easing: ${ritmo.id}">
            <a-box width="0.74" height="0.05" depth="0.6" material="color: #0f172a; metalness: 0.9"></a-box>
            <a-ring radius-inner="0.06" radius-outer="0.2" position="0 0.04 0" rotation="-90 0 0"
                material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.5; side: double"
                animation="property: scale; from: 0.75 0.75 0.75; to: 1.3 1.3 1.3; dir: alternate; dur: 1100; loop: true"></a-ring>
        </a-entity>
        <a-entity position="0.06 0.48 0.04"
            animation="property: position; from: 0.06 0.56 0.04; to: 0.06 0.4 0.04; dir: alternate; dur: ${ritmo.durBase}; loop: true; easing: ${ritmo.id}">
            <a-cylinder radius="0.12" height="0.54" rotation="0 0 -18" position="-0.05 0.22 0" material="color: #1e293b; metalness: 0.85"></a-cylinder>
            <a-cone radius-bottom="0.22" radius-top="0.03" height="0.5" position="0.02 -0.34 0"
                material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.4; opacity: 0.35; transparent: true; side: double"></a-cone>
        </a-entity>
        <!-- Secundario 1: Matraz Erlenmeyer con burbujas ascendentes -->
        <a-entity position="-0.92 -0.25 0.18">
            <a-cone radius-bottom="0.3" radius-top="0.09" height="0.44" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 0.7; opacity: 0.48; transparent: true"></a-cone>
            <a-cone radius-bottom="0.26" radius-top="0.14" height="0.22" position="0 -0.1 0" material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 1.3; opacity: 0.88; transparent: true"></a-cone>
            <a-sphere radius="0.045" position="-0.04 -0.05 0" material="color: #ffffff; emissive: ${pal.acento}; emissiveIntensity: 1.8"
                animation="property: position; from: -0.04 -0.08 0; to: -0.02 0.44 0; dur: 1200; loop: true; easing: easeInQuad"></a-sphere>
            <a-sphere radius="0.038" position="0.05 -0.05 0.03" material="color: #ffffff; emissive: ${pal.contraste}; emissiveIntensity: 1.8"
                animation="property: position; from: 0.05 -0.08 0.03; to: 0.02 0.48 0.02; dur: 1450; delay: 400; loop: true; easing: easeInQuad"></a-sphere>
        </a-entity>
        <!-- Secundario 2: Molécula tetraédrica enlazada en órbita -->
        <a-entity position="0.92 0.15 0.18" animation="property: rotation; to: 360 360 0; dur: 4800; loop: true; easing: linear">
            <a-sphere radius="0.13" material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.4"></a-sphere>
            <a-cylinder radius="0.02" height="0.42" position="0 0.21 0" material="color: #e2e8f0"></a-cylinder>
            <a-sphere radius="0.09" position="0 0.42 0" material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.4"></a-sphere>
            <a-cylinder radius="0.02" height="0.42" position="-0.18 -0.11 0.1" rotation="0 0 -58" material="color: #e2e8f0"></a-cylinder>
            <a-sphere radius="0.09" position="-0.36 -0.22 0.18" material="color: ${pal.contraste}; emissive: ${pal.contraste}; emissiveIntensity: 1.4"></a-sphere>
        </a-entity>
        <a-text value="CIENCIA • ${conceptoTag}" align="center" color="#ffffff" width="2.4" position="0 -0.82 0.08"></a-text>`;
        } else if (elem.subtipo === 'capas_profundidad_z') {
            geometriaTematicaHtml = `
        <!-- ELEMENTO TEMÁTICO: CAPAS DESPLEGABLES EN PROFUNDIDAD EJE Z -->
        <a-plane width="1.15" height="0.62" position="0 0 -0.22"
            material="color: ${pal.badgeBg}; emissive: ${pal.secundario}; emissiveIntensity: 0.7; opacity: 0.75; transparent: true; side: double"
            animation="property: position; from: 0 0 -0.34; to: 0 0.08 -0.14; dir: alternate; dur: 1900; delay: 0; loop: true; easing: easeInOutCubic">
            <a-text value="${conceptoSec}" align="center" color="${pal.secundario}" width="2.2" position="0 0.16 0.02"></a-text>
        </a-plane>
        <a-plane width="1.15" height="0.62" position="0 0 0"
            material="color: ${pal.hudBg}; emissive: ${pal.acento}; emissiveIntensity: 0.8; opacity: 0.82; transparent: true; side: double"
            animation="property: position; from: 0 0 -0.06; to: 0 0 0.12; dir: alternate; dur: 1900; delay: 260; loop: true; easing: easeInOutCubic">
            <a-text value="${normalizarASCII(c3 || 'TEORIA').toUpperCase().slice(0, 14)}" align="center" color="${pal.acento}" width="2.2" position="0 0 0.02"></a-text>
        </a-plane>
        <a-plane width="1.15" height="0.62" position="0 0 0.22"
            material="color: ${pal.badgeBg}; emissive: ${pal.primario}; emissiveIntensity: 0.95; opacity: 0.9; transparent: true; side: double"
            animation="property: position; from: 0 -0.06 0.16; to: 0 -0.1 0.38; dir: alternate; dur: 1900; delay: 520; loop: true; easing: easeInOutCubic">
            <a-text value="${conceptoTag}" align="center" color="#ffffff" width="2.3" position="0 -0.12 0.02"></a-text>
        </a-plane>
        <a-text value="MODELO TEORICO • CAPAS Z" align="center" color="${pal.primario}" width="2.4" position="0 -0.58 0.22"></a-text>`;
        }
        // 6. OTROS TEMAS ESPECÍFICOS (INSIGNIA / TÓTEM HOLOGRÁFICO POR PALABRAS CLAVE)
        else {
            geometriaTematicaHtml = `
        <!-- ELEMENTO TEMÁTICO: INSIGNIA HOLOGRÁFICA 3D DINÁMICA DE PALABRAS CLAVE -->
        <a-torus-knot radius="0.34" radius-tubular="0.048" p="2" q="3"
            material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 1.3; metalness: 0.8"
            animation="property: rotation; to: 360 360 0; dur: 6500; loop: true; easing: linear"></a-torus-knot>
        <a-ring radius-inner="0.52" radius-outer="0.58"
            material="color: ${pal.acento}; emissive: ${pal.acento}; emissiveIntensity: 1.25; side: double"
            animation="property: rotation; to: 0 0 -360; dur: 9000; loop: true; easing: linear"></a-ring>
        <a-entity animation="property: rotation; to: 0 360 0; dur: 5800; loop: true; easing: linear">
            <a-octahedron radius="0.09" position="0.64 0 0" material="color: ${pal.secundario}; emissive: ${pal.secundario}; emissiveIntensity: 1.5"></a-octahedron>
            <a-octahedron radius="0.09" position="-0.64 0 0" material="color: ${pal.contraste}; emissive: ${pal.contraste}; emissiveIntensity: 1.5"></a-octahedron>
        </a-entity>
        <a-text value="${conceptoTag} • ${conceptoSec}" align="center" color="#ffffff" width="2.4" position="0 -0.74 0.08"></a-text>`;
        }

        return `
    <!-- ELEMENTO VISUAL 3D ANIMADO TEMÁTICO (${elem.nombre} | Zona: ${zona.etiqueta}) -->
    <a-entity id="${uidElem}" class="ar-thematic-visual-element"
        data-visual-element="${elem.id}"
        data-visual-category="${elem.categoriaId}"
        data-visual-zone="${zona.id}"
        position="${zx} ${zy} ${zz}"
        rotation="${rx} ${ry} ${rz}"
        scale="${sx} ${sy} ${sz}"
        animation="property: position; from: ${zx} ${(zy - 0.1).toFixed(2)} ${zz}; to: ${zx} ${(zy + 0.14).toFixed(2)} ${(zz + 0.08).toFixed(2)}; dir: alternate; dur: 2250; loop: true; easing: easeInOutSine">
        ${geometriaTematicaHtml}
    </a-entity>`;
    }

    // Determina si el contexto corresponde a una Portada según la casilla seleccionada por el usuario (es_portada / esPortada)
    // o por defecto si es la primera diapositiva (targetIndex === 0).
    function esDiapositivaPortada(context, pythonCoreo = null) {
        if (pythonCoreo && typeof pythonCoreo.es_portada === 'boolean') {
            return pythonCoreo.es_portada;
        }
        if (pythonCoreo && typeof pythonCoreo.esPortada === 'boolean') {
            return pythonCoreo.esPortada;
        }
        if (context && typeof context.es_portada === 'boolean') {
            return context.es_portada;
        }
        if (context && typeof context.esPortada === 'boolean') {
            return context.esPortada;
        }
        if (context && typeof context.targetIndex === 'number') {
            return context.targetIndex === 0;
        }
        const idStr = String((context && context.id) || '').trim();
        const nombreDiap = normalizarMinusculas((context && context.nombreDiapositiva) || '');
        if (idStr === '1' || /\b(portada|diapositiva\s*1|lamina\s*1|slide\s*1)\b/.test(nombreDiap)) {
            return true;
        }
        return false;
    }

    // Purga estrictamente cualquier nodo de texto (<a-text>, atributos text="...", TextGeometry)
    // para garantizar que las diapositivas posteriores a la portada proyecten 0% texto y 100% elementos visuales 3D.
    function eliminarTodoTextoDeEscenaAFrame(htmlEscena) {
        return String(htmlEscena || '')
            .replace(/<a-text\b[\s\S]*?<\/a-text>/gi, '')
            .replace(/<a-text\b[^>]*\/\s*>/gi, '')
            .replace(/\s+text="[^"]*"/gi, '');
    }

    // Calibra los materiales A-Frame hacia sombreado físico PBR realista (metalness + roughness + emisión controlada)
    // para que las luces direccionales y puntuales proyecten volumen 3D real, sombras y reflejos especulares.
    function calibrarMaterialesPBRRealistasJS(htmlEscena) {
        return String(htmlEscena || '').replace(/material="([^"]+)"/gi, (full, inner) => {
            let ajustado = inner.replace(/emissiveIntensity\s*:\s*([0-9.]+)/gi, (m, valStr) => {
                const v = parseFloat(valStr);
                if (isNaN(v)) return m;
                const nuevo = Math.min(0.38, Math.round(v * 0.25 * 100) / 100);
                return `emissiveIntensity: ${nuevo}`;
            });
            if (!/metalness\s*:/i.test(ajustado) && !/wireframe\s*:\s*true/i.test(ajustado)) {
                ajustado = ajustado.replace(/;\s*$/, '') + '; metalness: 0.74; roughness: 0.22';
            }
            return `material="${ajustado}"`;
        });
    }

    // Construye elementos laterales 3D coherentes con el tema real de la diapositiva (sin texto) cuando se opera sin servidor Python
    function construirConstelacionGeometricaSinTexto(combinacion, datos) {
        const pal = combinacion.paleta;
        const ritmo = combinacion.ritmo;
        const colores = [pal.primario, pal.acento, pal.secundario, pal.contraste];
        const textoContexto = normalizarMinusculas(
            `${(datos && datos.valorHUD) || ''} ${(datos && datos.subtituloHUD) || ''} ${(datos && datos.conceptos && datos.conceptos.join(' ')) || ''}`
        );
        const esBiologia = /\b(biologia|adn|genetica|celula|celular|salud|medicina)\b/.test(textoContexto);

        // Pedestales laterales y central para que ningún objeto flote desconectado en el aire
        const pedestalesHtml = `
        <a-cylinder radius="0.92" height="0.14" position="0 -1.12 0.74" material="color: #1e293b; metalness: 0.85; roughness: 0.2"></a-cylinder>
        <a-torus radius="0.94" radius-tubular="0.022" rotation="90 0 0" position="0 -1.05 0.74" material="color: ${pal.primario}; metalness: 0.8; roughness: 0.2; emissive: ${pal.primario}; emissiveIntensity: 0.3"></a-torus>
        <a-cylinder radius="0.68" height="0.12" position="-2.25 -1.12 0.48" material="color: #1e293b; metalness: 0.85; roughness: 0.2"></a-cylinder>
        <a-torus radius="0.70" radius-tubular="0.018" rotation="90 0 0" position="-2.25 -1.06 0.48" material="color: ${pal.acento}; metalness: 0.8; roughness: 0.2; emissive: ${pal.acento}; emissiveIntensity: 0.28"></a-torus>
        <a-cylinder radius="0.68" height="0.12" position="2.25 -1.12 0.48" material="color: #1e293b; metalness: 0.85; roughness: 0.2"></a-cylinder>
        <a-torus radius="0.70" radius-tubular="0.018" rotation="90 0 0" position="2.25 -1.06 0.48" material="color: ${pal.secundario}; metalness: 0.8; roughness: 0.2; emissive: ${pal.secundario}; emissiveIntensity: 0.28"></a-torus>
        <a-box width="1.45" height="0.035" depth="0.08" position="-1.12 -1.06 0.60" rotation="0 -10 0" material="color: ${pal.primario}; metalness: 0.85; roughness: 0.2"></a-box>
        <a-box width="1.45" height="0.035" depth="0.08" position="1.12 -1.06 0.60" rotation="0 10 0" material="color: ${pal.secundario}; metalness: 0.85; roughness: 0.2"></a-box>`;

        // Flanco Izquierdo: Libro Abierto 3D de Metodología/Marco Conceptual sobre Atril (o ADN SOLO si la diapositiva es de Biología/Salud)
        let flancoIzquierdoHtml = '';
        if (esBiologia) {
            flancoIzquierdoHtml = `<a-entity position="-2.25 -0.25 0.48" animation="property: rotation; to: 0 360 0; dur: 8800; loop: true; easing: linear">`;
            for (let r = 0; r < 10; r++) {
                const theta = r * (Math.PI / 4.2);
                const ry = (-0.75 + r * 0.16).toFixed(3);
                const x1 = (0.32 * Math.cos(theta)).toFixed(3);
                const z1 = (0.32 * Math.sin(theta)).toFixed(3);
                const rotY = (-theta * 180 / Math.PI).toFixed(2);
                const cA = colores[r % colores.length];
                const cB = colores[(r + 1) % colores.length];
                flancoIzquierdoHtml += `
                <a-sphere radius="0.062" position="${x1} ${ry} ${z1}" material="color: ${cA}; metalness: 0.72; roughness: 0.2; emissive: ${cA}; emissiveIntensity: 0.28"></a-sphere>
                <a-sphere radius="0.062" position="${(-x1).toFixed ? (-parseFloat(x1)).toFixed(3) : -x1} ${ry} ${(-parseFloat(z1)).toFixed(3)}" material="color: ${cB}; metalness: 0.72; roughness: 0.2; emissive: ${cB}; emissiveIntensity: 0.28"></a-sphere>
                <a-cylinder radius="0.016" height="0.62" position="0 ${ry} 0" rotation="0 ${rotY} 90" material="color: #cbd5e1; metalness: 0.85; roughness: 0.2"></a-cylinder>`;
            }
            flancoIzquierdoHtml += `</a-entity>`;
        } else {
            // Libro Abierto 3D de Marco Conceptual y Estudio Teórico sobre Pedestal Izquierdo
            flancoIzquierdoHtml = `
            <a-entity position="-2.25 -0.42 0.48" rotation="22 22 0"
                animation="property: position; from: -2.25 -0.46 0.48; to: -2.25 -0.34 0.48; dir: alternate; dur: 2600; loop: true; easing: easeInOutSine">
                <a-cylinder radius="0.055" height="0.95" rotation="90 0 0" material="color: ${pal.acento}; metalness: 0.85; roughness: 0.2"></a-cylinder>
                <a-box width="0.68" height="0.05" depth="0.92" position="-0.33 0.04 0" rotation="0 0 12" material="color: #f8fafc; roughness: 0.55; metalness: 0.1"></a-box>
                <a-box width="0.72" height="0.04" depth="0.96" position="-0.35 0.00 0" rotation="0 0 12" material="color: ${pal.badgeBg}; metalness: 0.75; roughness: 0.25"></a-box>
                <a-box width="0.68" height="0.05" depth="0.92" position="0.33 0.04 0" rotation="0 0 -12" material="color: #f8fafc; roughness: 0.55; metalness: 0.1"></a-box>
                <a-box width="0.72" height="0.04" depth="0.96" position="0.35 0.00 0" rotation="0 0 -12" material="color: ${pal.badgeBg}; metalness: 0.75; roughness: 0.25"></a-box>
                <a-torus radius="0.32" radius-tubular="0.018" position="0 0.42 0" rotation="68 0 0" material="color: ${pal.primario}; metalness: 0.8; roughness: 0.2; emissive: ${pal.primario}; emissiveIntensity: 0.3"
                    animation="property: rotation; to: 68 360 0; dur: 5400; loop: true; easing: linear"></a-torus>
            </a-entity>`;
        }

        // Flanco Derecho: Balanza Analítica de Clasificación Dual (Empíricos vs. Teórico-Lógicos / Análisis Comparativo)
        const flancoDerechoHtml = `
        <a-entity position="2.25 -0.48 0.48" rotation="0 -22 0">
            <a-cylinder radius="0.36" height="0.10" position="0 -0.52 0" material="color: #1e293b; metalness: 0.85; roughness: 0.2"></a-cylinder>
            <a-cylinder radius="0.052" height="1.10" position="0 0.02 0" material="color: #94a3b8; metalness: 0.9; roughness: 0.15"></a-cylinder>
            <a-sphere radius="0.085" position="0 0.58 0" material="color: ${pal.acento}; metalness: 0.85; roughness: 0.18"></a-sphere>
            <a-entity position="0 0.58 0" animation="property: rotation; from: 0 0 -10; to: 0 0 10; dir: alternate; dur: ${ritmo.durBase}; loop: true; easing: easeInOutSine">
                <a-cylinder radius="0.026" height="1.24" rotation="0 0 90" material="color: ${pal.acento}; metalness: 0.85; roughness: 0.2"></a-cylinder>
                <a-cylinder radius="0.012" height="0.44" position="-0.58 -0.22 0" material="color: #e2e8f0; metalness: 0.8"></a-cylinder>
                <a-cylinder radius="0.20" height="0.04" position="-0.58 -0.44 0" material="color: ${pal.primario}; metalness: 0.75; roughness: 0.2"></a-cylinder>
                <a-dodecahedron radius="0.11" position="-0.58 -0.33 0" material="color: ${pal.primario}; metalness: 0.65; roughness: 0.2; emissive: ${pal.primario}; emissiveIntensity: 0.3"></a-dodecahedron>
                <a-cylinder radius="0.012" height="0.44" position="0.58 -0.22 0" material="color: #e2e8f0; metalness: 0.8"></a-cylinder>
                <a-cylinder radius="0.20" height="0.04" position="0.58 -0.44 0" material="color: ${pal.secundario}; metalness: 0.75; roughness: 0.2"></a-cylinder>
                <a-octahedron radius="0.12" position="0.58 -0.32 0" material="color: ${pal.secundario}; metalness: 0.65; roughness: 0.2; emissive: ${pal.secundario}; emissiveIntensity: 0.3"></a-octahedron>
            </a-entity>
        </a-entity>`;

        // Frente Central: Escalera Progresiva de 5 Pasos/Niveles del Método o Temario (1.1 -> 1.5)
        let escaleraPasosHtml = `<a-entity position="0 -1.04 1.16">`;
        for (let st = 0; st < 5; st++) {
            const sx = (-1.20 + st * 0.60).toFixed(2);
            const sh = (0.10 + st * 0.075).toFixed(3);
            const sy = (parseFloat(sh) / 2.0).toFixed(3);
            const sCol = colores[st % colores.length];
            escaleraPasosHtml += `
            <a-box width="0.46" height="${sh}" depth="0.34" position="${sx} ${sy} 0" material="color: ${sCol}; metalness: 0.8; roughness: 0.2; emissive: ${sCol}; emissiveIntensity: 0.26"></a-box>`;
        }
        escaleraPasosHtml += `
            <a-sphere radius="0.085" position="-1.20 0.24 0" material="color: #ffffff; metalness: 0.6; roughness: 0.15; emissive: ${pal.acento}; emissiveIntensity: 0.45"
                animation="property: position; from: -1.20 0.22 0; to: 1.20 0.52 0; dir: alternate; dur: 3200; loop: true; easing: easeInOutSine"></a-sphere>
        </a-entity>`;

        return `${pedestalesHtml}\n${flancoIzquierdoHtml}\n${flancoDerechoHtml}\n${escaleraPasosHtml}`;
    }

    // Ensamblador maestro que construye la escena 3D completa única para la diapositiva
    // - Si es Portada (targetIndex === 0): incluye HUD de bienvenida y tarjetas animadas.
    // - Si NO es Portada (targetIndex > 0): aplica la regla estricta de CERO TEXTO en AR,
    //   proyectando exclusivamente la micro-escena 3D articulada (Java 21 + Python 3.11) sin elementos decorativos inconexos.
    function ensamblarEscenaCoreografiadaUnica(datos, combinacion, pythonCoreo = null, esPortada = false) {
        const pal = combinacion.paleta;
        const uid = (combinacion.seed % 90000) + 10000;
        const rootId = `${combinacion.arquetipo.id}_${uid}`;

        const tieneEscenaCompuestaPython = Boolean(
            pythonCoreo && pythonCoreo.fragmentosAFrame && pythonCoreo.fragmentosAFrame.elemento3DTematicoHtml
        );

        // En diapositivas internas (esPortada === false) NUNCA se agrega construirEscenarioPorArquetipo
        // para evitar arcos flotantes, ruedas o figuras decorativas ajenas al tema de la lámina.
        const escenarioRaw = esPortada
            ? construirEscenarioPorArquetipo(datos, combinacion)
            : '';
        const elementoVisualRaw = tieneEscenaCompuestaPython
            ? pythonCoreo.fragmentosAFrame.elemento3DTematicoHtml
            : construirElementoVisualTematico3D(datos, combinacion);
        const panelPythonRaw = (pythonCoreo && pythonCoreo.fragmentosAFrame && pythonCoreo.fragmentosAFrame.panelHolograficoPythonHtml)
            ? pythonCoreo.fragmentosAFrame.panelHolograficoPythonHtml
            : '';

        const escenarioArquetipoHtml = esPortada ? escenarioRaw : '';
        const elementoVisualTematicoHtml = esPortada ? elementoVisualRaw : eliminarTodoTextoDeEscenaAFrame(elementoVisualRaw);
        const panelHolograficoPythonHtml = esPortada ? panelPythonRaw : eliminarTodoTextoDeEscenaAFrame(panelPythonRaw);

        const bloquesComplementariosHtml = esPortada
            ? `${construirTarjetasCoreografiadas(datos, combinacion)}\n${construirModuloCoreograficoInferior(datos, combinacion)}\n${construirPanelHUDCoreografiado(datos, combinacion)}`
            : (tieneEscenaCompuestaPython ? '' : construirConstelacionGeometricaSinTexto(combinacion, datos));

        const elemId = combinacion.elementoVisual ? combinacion.elementoVisual.id : 'elem_ciencia_atomo_orbital';
        const zonaId = combinacion.zonaElemento ? combinacion.zonaElemento.id : 'zona_corona_superior';
        const attrPythonAsset = (pythonCoreo && pythonCoreo.recursoVisualPython && pythonCoreo.recursoVisualPython.archivoRelativo)
            ? ` data-python-asset="${pythonCoreo.recursoVisualPython.archivoRelativo}"`
            : '';
        const attrZeroText = esPortada ? ' data-slide-role="portada"' : ' data-slide-role="contenido-visual-puro" data-zero-text="true"';

        const escenaCompleta = `<a-entity id="${rootId}" data-anim-signature="${combinacion.firma}" data-choreography="${combinacion.modoCoreografia}" data-visual-element="${elemId}" data-visual-zone="${zonaId}"${attrPythonAsset}${attrZeroText} position="0 0 0" scale="0.12 0.12 0.12">

    <!-- 1. RIG DE ILUMINACIÓN PBR DE ESTUDIO A 4 PUNTOS (${pal.nombre}) -->
    <a-light type="ambient" color="#cbd5e1" intensity="0.65"></a-light>
    <a-light type="hemisphere" color="${pal.primario}" groundColor="#091326" intensity="0.78"></a-light>
    <a-light type="directional" color="#ffffff" intensity="1.45" position="3.5 7.5 6.0"></a-light>
    <a-light type="point" color="${pal.acento}" intensity="0.95" distance="14" position="-3.5 3.2 3.5"></a-light>

    <!-- 2. PLATAFORMA HOLOGRÁFICA DE ANCLAJE AL TARGET .MIND -->
    <a-entity position="0 -2.0 0">
        <a-cylinder radius="4.15" height="0.12" position="0 -0.06 0"
            material="color: #0f172a; metalness: 0.88; roughness: 0.18">
        </a-cylinder>
        <a-circle radius="4.25" rotation="-90 0 0" position="0 0.01 0"
            material="color: ${pal.badgeBg}; opacity: 0.45; transparent: true; roughness: 0.15; metalness: 0.9; side: double">
        </a-circle>
        <a-cone radius-bottom="3.55" radius-top="4.25" height="2.45" open-ended="true" position="0 1.2 0"
            material="color: ${pal.primario}; emissive: ${pal.primario}; emissiveIntensity: 0.22; opacity: 0.06; transparent: true; side: double"
            animation="property: material.opacity; from: 0.03; to: 0.09; dir: alternate; dur: ${combinacion.ritmo.durBase}; loop: true; easing: ${combinacion.ritmo.id}">
        </a-cone>
        <a-torus radius="3.72" radius-tubular="0.045" rotation="90 0 0" position="0 0.03 0"
            material="color: ${pal.primario}; metalness: 0.85; roughness: 0.18; emissive: ${pal.primario}; emissiveIntensity: 0.32"
            animation="property: rotation; to: 90 360 0; dur: 22000; loop: true; easing: linear">
        </a-torus>
        <a-torus radius="2.64" radius-tubular="0.036" rotation="90 0 0" position="0 0.03 0"
            material="color: ${pal.acento}; metalness: 0.85; roughness: 0.18; emissive: ${pal.acento}; emissiveIntensity: 0.28"
            animation="property: rotation; to: 90 -360 0; dur: 16000; loop: true; easing: linear">
        </a-torus>
        <a-torus radius="1.56" radius-tubular="0.032" rotation="90 0 0" position="0 0.03 0"
            material="color: ${pal.secundario}; metalness: 0.85; roughness: 0.18; emissive: ${pal.secundario}; emissiveIntensity: 0.30"
            animation="property: scale; to: 1.08 1.08 1.08; dir: alternate; dur: 1650; loop: true; easing: ${combinacion.ritmo.id}">
        </a-torus>
    </a-entity>

    ${escenarioArquetipoHtml}

    ${elementoVisualTematicoHtml}

    ${panelHolograficoPythonHtml}

    ${bloquesComplementariosHtml}

</a-entity>`;

        const escenaPBR = calibrarMaterialesPBRRealistasJS(escenaCompleta);
        return esPortada ? escenaPBR : eliminarTodoTextoDeEscenaAFrame(escenaPBR);
    }

    function aplicarOverridesDePythonEnCombinacion(combinacionBase, pythonCoreo) {
        if (!pythonCoreo || typeof pythonCoreo !== 'object') return combinacionBase;
        const comb = Object.assign({}, combinacionBase);
        if (pythonCoreo.arquetipoId) {
            const arqMatch = ARQUETIPOS_ESCENA.find((a) => a.id === pythonCoreo.arquetipoId);
            if (arqMatch) comb.arquetipo = arqMatch;
        }
        if (pythonCoreo.paleta && pythonCoreo.paleta.id) {
            const palMatch = PALETAS_CROMATICAS.find((p) => p.id === pythonCoreo.paleta.id);
            if (palMatch) comb.paleta = palMatch;
        }
        if (pythonCoreo.direccionEntrada) {
            const dirMatch = DIRECCIONES_MOVIMIENTO.find((d) => d.id === pythonCoreo.direccionEntrada);
            if (dirMatch) comb.direccion = dirMatch;
        }
        if (pythonCoreo.disposicionEspacial) {
            const dispMatch = DISPOSICIONES_ESPACIALES.find((d) => d.id === pythonCoreo.disposicionEspacial);
            if (dispMatch) comb.disposicion = dispMatch;
        }
        if (pythonCoreo.patronMovimiento) {
            const patMatch = RITMOS_EASING.find((r) => r.id === pythonCoreo.patronMovimiento);
            if (patMatch) comb.ritmo = patMatch;
        }
        if (pythonCoreo.elementoVisualId) {
            const elemMatch = CATALOGO_ELEMENTOS_VISUALES.find((e) => e.id === pythonCoreo.elementoVisualId);
            if (elemMatch) {
                comb.elementoVisual = elemMatch;
            } else {
                comb.elementoVisual = {
                    id: pythonCoreo.elementoVisualId,
                    categoriaId: pythonCoreo.categoriaTematica || 'ciencia_investigacion',
                    nombre: pythonCoreo.elementoVisualNombre || pythonCoreo.elementoVisualId,
                    subtipo: pythonCoreo.elementoVisualId
                };
            }
        }
        if (pythonCoreo.zonaElementoId) {
            const zonaMatch = ZONAS_ELEMENTO_VISUAL.find((z) => z.id === pythonCoreo.zonaElementoId);
            if (zonaMatch) {
                comb.zonaElemento = zonaMatch;
            } else {
                comb.zonaElemento = {
                    id: pythonCoreo.zonaElementoId,
                    etiqueta: pythonCoreo.zonaElementoEtiqueta || pythonCoreo.zonaElementoId,
                    pos: [0, 1.55, 1.08],
                    rot: [0, 0, 0],
                    escala: [1, 1, 1]
                };
            }
        }
        if (pythonCoreo.modoCoreografia) {
            comb.modoCoreografia = pythonCoreo.modoCoreografia;
        }
        if (pythonCoreo.etiquetaCoreografia) {
            comb.etiquetaCoreografia = pythonCoreo.etiquetaCoreografia;
        }
        if (Array.isArray(pythonCoreo.cifrasDetectadas) && pythonCoreo.cifrasDetectadas.length > 0) {
            comb.cifrasDetectadas = pythonCoreo.cifrasDetectadas;
        }
        if (pythonCoreo.firma) {
            comb.firma = pythonCoreo.firma;
        }
        return comb;
    }

    class SlideAnimationGenerator {
        static obtenerVariantesDisponibles() {
            return ARQUETIPOS_ESCENA;
        }

        static obtenerCatalogoElementosVisuales() {
            return CATALOGO_ELEMENTOS_VISUALES;
        }

        static obtenerHistorialAnimacionesUsadas() {
            return animacionesUsadas.slice();
        }

        // Sincroniza animacionesUsadas con las diapositivas existentes en diapositivas.json (dbData)
        static sincronizarHistorialDesdeCatalogo(listaDiapositivas) {
            if (!Array.isArray(listaDiapositivas)) return;
            listaDiapositivas.forEach((item) => {
                if (!item || !item.codigoAnimacion) return;
                const huella = extraerHuellaDeCodigoExistente(item);
                const idx = animacionesUsadas.findIndex((x) => x.idDiapositiva === huella.idDiapositiva);
                if (idx !== -1) {
                    animacionesUsadas[idx] = huella;
                } else {
                    animacionesUsadas.push(huella);
                }
            });
            guardarHistorialPersistido();
        }

        // Determina el índice inicial evitando repetir el arquetipo de las diapositivas anteriores
        static determinarIndiceInicialPorDominio(dominioId, contextoOpcional = null) {
            const comb = seleccionarCombinacionAntiRepeticion(
                contextoOpcional || { nombrePresentacion: '', nombreDiapositiva: dominioId || '' },
                dominioId || '',
                0
            );
            return comb.arquetipo.indice;
        }

        static generarAnimacion3D(context, descripcionConfirmada, varianteIndex = 0, pythonCoreoOpcional = null) {
            const offset = typeof varianteIndex === 'number' && varianteIndex >= 0 ? varianteIndex : 0;
            const esPortada = esDiapositivaPortada(context, pythonCoreoOpcional);
            const combinacionLocal = seleccionarCombinacionAntiRepeticion(context, descripcionConfirmada, offset);
            const combinacion = aplicarOverridesDePythonEnCombinacion(combinacionLocal, pythonCoreoOpcional);
            const datos = extraerDatosParaEscena3D(context, descripcionConfirmada, combinacion);
            const codigo = ensamblarEscenaCoreografiadaUnica(datos, combinacion, pythonCoreoOpcional, esPortada);

            registrarAnimacionEnHistorial(context, combinacion);

            const elemNombre = combinacion.elementoVisual ? combinacion.elementoVisual.nombre : 'Holograma Conceptual 3D';
            const zonaNombre = combinacion.zonaElemento ? combinacion.zonaElemento.etiqueta : 'Corona Superior';
            const etiquetaModoTexto = esPortada ? 'Portada con Texto Animado' : 'Diapositiva Interna • 100% Elementos Visuales (Cero Texto)';
            const etiquetaMotor = (pythonCoreoOpcional && pythonCoreoOpcional.motorJavaActivo)
                ? ' • Calibración Exacta: Java 21 + Python 3.11'
                : ((pythonCoreoOpcional && pythonCoreoOpcional.recursoVisualPython)
                    ? ` • Motor Python: ${pythonCoreoOpcional.recursoVisualPython.generadoCon}`
                    : '');
            const nombreCompuesto = `${combinacion.arquetipo.nombre} — [${combinacion.etiquetaCoreografia}]`;
            const descripcionCompuesta = `${etiquetaModoTexto} • Micro-Escena: ${elemNombre} (${zonaNombre})${etiquetaMotor} • Movimiento: ${combinacion.direccion.etiqueta} • Paleta: ${combinacion.paleta.nombre}.`;

            return {
                codigoAnimacion: codigo,
                es_portada: esPortada,
                esPortada,
                mostrarTextoEnAR: esPortada,
                varianteIndex: offset,
                arquetipoIndice: combinacion.arquetipo.indice,
                nombreVariante: nombreCompuesto,
                descripcionVariante: descripcionCompuesta,
                firmaAnimacion: combinacion.firma,
                modoCoreografia: combinacion.modoCoreografia,
                elementoVisualId: combinacion.elementoVisual ? combinacion.elementoVisual.id : '',
                elementoVisualNombre: elemNombre,
                zonaElementoId: combinacion.zonaElemento ? combinacion.zonaElemento.id : '',
                pythonCoreografia: pythonCoreoOpcional || null,
                datosAplicados: datos
            };
        }

        // Método híbrido asíncrono: invoca al motor Python (/api/python/generar-animacion) para procesar
        // el contenido de la diapositiva, generar la textura Matplotlib/Pillow y combinarla con la escena 3D WebAR.
        static async generarAnimacionHibridaPython3D(context, descripcionConfirmada, varianteIndex = 0) {
            const offset = typeof varianteIndex === 'number' && varianteIndex >= 0 ? varianteIndex : 0;
            const esPortada = esDiapositivaPortada(context, null);
            const targetIdx = (context && typeof context.targetIndex === 'number') ? context.targetIndex : (esPortada ? 0 : 1);
            let pythonCoreo = null;

            try {
                const data = await llamarEndpointPythonConFallbackLocalhost('/api/python/generar-animacion', {
                    id: context && context.id ? context.id : undefined,
                    nombrePresentacion: (context && context.nombrePresentacion) || 'Presentacion',
                    nombreDiapositiva: (context && context.nombreDiapositiva) || 'Diapositiva',
                    descripcionConfirmada: descripcionConfirmada || (context && context.analisisSistema) || '',
                    textoExtraidoOCR: (context && !context.modoInformacionManual && context.textoExtraidoOCR) ? context.textoExtraidoOCR : '',
                    bloquesInformacion: (context && !context.modoInformacionManual && Array.isArray(context.bloquesInformacion)) ? context.bloquesInformacion : [],
                    deQueTrataLaDiapositiva: (context && !context.modoInformacionManual && context.deQueTrataLaDiapositiva) ? context.deQueTrataLaDiapositiva : '',
                    informacionQueProporciona: (context && !context.modoInformacionManual && Array.isArray(context.informacionQueProporciona)) ? context.informacionQueProporciona : [],
                    subtemasDetectados: (context && Array.isArray(context.subtemasDetectados)) ? context.subtemasDetectados : [],
                    datosClaveDetectados: (context && Array.isArray(context.datosClaveDetectados)) ? context.datosClaveDetectados : [],
                    conceptosClave: (context && Array.isArray(context.conceptosClave)) ? context.conceptosClave : [],
                    cifrasDetectadas: (context && Array.isArray(context.cifrasDetectadas)) ? context.cifrasDetectadas : [],
                    targetIndex: targetIdx,
                    es_portada: esPortada,
                    esPortada,
                    varianteIndex: offset
                });
                if (data && data.ok && data.coreografia) {
                    pythonCoreo = data.coreografia;
                }
            } catch (ePy) {
                // Fallback limpio al motor procedural local si se ejecuta offline en GitHub Pages
            }

            return SlideAnimationGenerator.generarAnimacion3D(context, descripcionConfirmada, offset, pythonCoreo);
        }
    }

    // Exponer módulos de negocio de forma limpia en el objeto global
    global.SlideCreatorEngine = {
        STATES,
        SlideCreationStateMachine,
        SlideAnalyzerEngine,
        SlideAnimationGenerator
    };
})(window);
