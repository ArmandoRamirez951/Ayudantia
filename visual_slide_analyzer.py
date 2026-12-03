#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
visual_slide_analyzer.py
==============================================================================
Módulo de Análisis de Diapositivas con Distinción Estricta:
1. PORTADAS (es_portada = True): Analiza TANTO el texto (título, subtítulo,
   palabras clave) COMO los elementos visuales de la imagen.
2. DEMÁS DIAPOSITIVAS (es_portada = False, SIN texto): NO depende de OCR ni
   busca texto. Analiza ÚNICAMENTE el contenido visual (paleta cromática,
   temperatura de luz, densidad de bordes/diagramas, formas geométricas vs
   orgánicas, contraste y composición espacial con Pillow/OpenCV/NumPy).

Emite siempre un JSON estructurado estricto para alimentar el catálogo 3D
modular en Three.js (sceneBuilder.js + catalog/).
==============================================================================
"""

import base64
import hashlib
import io
import os
import re
import unicodedata

try:
    import numpy as np
    HAS_NP = True
except Exception:
    HAS_NP = False

try:
    from PIL import Image
    HAS_PIL = True
except Exception:
    HAS_PIL = False

try:
    import cv2
    HAS_CV2 = True
except Exception:
    HAS_CV2 = False


CATALOGO_DEFINICIONES = {
    "estudio_clasico": {
        "iluminacion_default": "calida",
        "particulas_default": "polvo_iluminado",
        "objetos_principales": [
            {"tipo": "libro_abierto", "animacion": "hojear_paginas", "velocidad": 0.85},
            {"tipo": "atril_manuscrito", "animacion": "hojear_paginas", "velocidad": 0.78},
            {"tipo": "globo_academico", "animacion": "rotacion_suave", "velocidad": 0.72},
        ],
        "secundarios_pool": [
            {"tipo": "vela", "animacion": "parpadeo_flama"},
            {"tipo": "taza_cafe", "animacion": "vapor_ascendente"},
            {"tipo": "reloj_bolsillo", "animacion": "segundero_continuo"},
            {"tipo": "lampara", "animacion": "micro_balanceo"},
            {"tipo": "pluma_tintero", "animacion": "oscilacion_sutil"},
            {"tipo": "lentes", "animacion": "micro_vibracion"},
            {"tipo": "pila_libros", "animacion": "respiracion_sutil"},
        ],
    },
    "laboratorio": {
        "iluminacion_default": "fria",
        "particulas_default": "vapor",
        "objetos_principales": [
            {"tipo": "microscopio_optico", "animacion": "enfoque_revolver", "velocidad": 0.88},
            {"tipo": "estacion_matraces", "animacion": "ebullicion_reactiva", "velocidad": 0.92},
            {"tipo": "lupa_evidencia", "animacion": "barrido_optico", "velocidad": 0.80},
        ],
        "secundarios_pool": [
            {"tipo": "matraz_erlenmeyer", "animacion": "vapor_ascendente"},
            {"tipo": "gradilla_tubos", "animacion": "onda_niveles"},
            {"tipo": "lupa_mano", "animacion": "oscilacion_sutil"},
            {"tipo": "bitacora_lab", "animacion": "hojear_paginas"},
            {"tipo": "mechero_bunsen", "animacion": "parpadeo_flama"},
            {"tipo": "probeta_graduada", "animacion": "respiracion_sutil"},
            {"tipo": "cronometro_lab", "animacion": "segundero_continuo"},
        ],
    },
    "tecnologia": {
        "iluminacion_default": "fria",
        "particulas_default": "chispas",
        "objetos_principales": [
            {"tipo": "nucleo_procesador", "animacion": "rotacion_orbital", "velocidad": 0.95},
            {"tipo": "tren_engranajes", "animacion": "engranaje_sincrono", "velocidad": 0.90},
            {"tipo": "escaner_volumetrico", "animacion": "barrido_laser", "velocidad": 0.85},
        ],
        "secundarios_pool": [
            {"tipo": "torre_servidor", "animacion": "pulso_datos"},
            {"tipo": "osciloscopio", "animacion": "onda_continua"},
            {"tipo": "brazo_sensor", "animacion": "micro_balanceo"},
            {"tipo": "cubos_analisis", "animacion": "descomposicion_radial"},
            {"tipo": "panel_telemetria", "animacion": "respiracion_sutil"},
            {"tipo": "engranaje_aux", "animacion": "segundero_continuo"},
        ],
    },
    "finanzas": {
        "iluminacion_default": "neutra",
        "particulas_default": "polvo_iluminado",
        "objetos_principales": [
            {"tipo": "grafica_barras_pbr", "animacion": "crecimiento_escalonado", "velocidad": 0.85},
            {"tipo": "balanza_precision", "animacion": "oscilacion_balanza", "velocidad": 0.80},
            {"tipo": "embudo_analitico", "animacion": "cascada_flujo", "velocidad": 0.88},
        ],
        "secundarios_pool": [
            {"tipo": "monedas_apiladas", "animacion": "respiracion_sutil"},
            {"tipo": "reloj_bolsillo", "animacion": "segundero_continuo"},
            {"tipo": "calibrador_metrico", "animacion": "barrido_optico"},
            {"tipo": "libro_mayor", "animacion": "hojear_paginas"},
            {"tipo": "lampara", "animacion": "micro_balanceo"},
            {"tipo": "lentes", "animacion": "micro_vibracion"},
        ],
    },
    "naturaleza": {
        "iluminacion_default": "calida",
        "particulas_default": "polvo_iluminado",
        "objetos_principales": [
            {"tipo": "arbol_conceptual", "animacion": "brisa_organica", "velocidad": 0.78},
            {"tipo": "mesa_dialogo_organica", "animacion": "ondas_dialogo", "velocidad": 0.84},
            {"tipo": "telescopio_campo", "animacion": "barrido_optico", "velocidad": 0.75},
        ],
        "secundarios_pool": [
            {"tipo": "microfono_estudio", "animacion": "oscilacion_sutil"},
            {"tipo": "cuaderno_campo", "animacion": "hojear_paginas"},
            {"tipo": "brujula_laton", "animacion": "segundero_continuo"},
            {"tipo": "taza_cafe", "animacion": "vapor_ascendente"},
            {"tipo": "vela", "animacion": "parpadeo_flama"},
            {"tipo": "cristal_cuarzo", "animacion": "respiracion_sutil"},
        ],
    },
    "generico": {
        "iluminacion_default": "neutra",
        "particulas_default": "polvo_iluminado",
        "objetos_principales": [
            {"tipo": "prisma_arquitectonico", "animacion": "rotacion_suave", "velocidad": 0.82},
        ],
        "secundarios_pool": [
            {"tipo": "brujula_laton", "animacion": "segundero_continuo"},
            {"tipo": "lampara", "animacion": "micro_balanceo"},
            {"tipo": "pila_libros", "animacion": "respiracion_sutil"},
            {"tipo": "lentes", "animacion": "micro_vibracion"},
        ],
    },
}


def _norm(txt: str) -> str:
    if not txt:
        return ""
    nfkd = unicodedata.normalize("NFKD", str(txt))
    asc = "".join(c for c in nfkd if not unicodedata.combining(c))
    return re.sub(r"\s+", " ", asc).strip().lower()


def _cargar_imagen_pil(foto_data_url: str = "", foto_path: str = ""):
    if not HAS_PIL:
        return None
    try:
        if foto_path and os.path.exists(foto_path):
            return Image.open(foto_path).convert("RGB")
        if foto_data_url and "base64," in foto_data_url:
            raw = base64.b64decode(foto_data_url.split("base64,", 1)[1])
            return Image.open(io.BytesIO(raw)).convert("RGB")
    except Exception:
        return None
    return None


def analizar_contenido_visual_sin_ocr(foto_data_url: str = "", foto_path: str = "", seed_extra: int = 0) -> dict:
    """
    Analiza ÚNICAMENTE el contenido visual de la imagen (sin OCR ni lectura de texto):
    - Paleta de colores dominante y temperatura cromática (cálida / fría / neutra)
    - Complejidad de bordes, simetría y densidad de diagramas vs fotografía
    - Distribución de colores característicos (verdes/orgánicos, azules/cian técnicos,
      dorados/ámbar clásicos, alto contraste analítico)
    Devuelve métricas visuales y la inferencia temática visual.
    """
    im = _cargar_imagen_pil(foto_data_url, foto_path)
    if im is None or not HAS_NP:
        return {
            "ok": False,
            "iluminacion": "neutra",
            "temaVisual": "laboratorio",
            "coloresHex": ["#38bdf8", "#10b981", "#f5b316"],
            "estiloVisual": "composicion_academica",
            "densidadBordes": 0.14,
            "calidez": 0.0,
            "ideaVisual": "Composición visual temática de análisis conceptual y síntesis tridimensional."
        }

    small = im.resize((160, 100), Image.Resampling.BILINEAR)
    arr = np.asarray(small, dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    # Temperatura de color promedio (calidez = R - B)
    calidez = float(np.mean(r - b) / 255.0)
    brillo = float(np.mean(0.299 * r + 0.587 * g + 0.114 * b) / 255.0)

    # Proporción de tonos significativos (descartando blanco/negro puros de fondo)
    sat = (np.max(arr, axis=2) - np.min(arr, axis=2)) / (np.max(arr, axis=2) + 1e-5)
    mask_color = sat > 0.22
    ratio_color = float(np.mean(mask_color))

    if np.any(mask_color):
        rc = r[mask_color]
        gc = g[mask_color]
        bc = b[mask_color]
        prop_verde = float(np.mean((gc > rc * 1.08) & (gc > bc * 1.08)))
        prop_azul = float(np.mean((bc > rc * 1.12) & (bc > gc * 0.92)))
        prop_calido = float(np.mean((rc > bc * 1.18) & (rc > 110)))
        prop_morado = float(np.mean((rc > gc * 1.12) & (bc > gc * 1.12)))
    else:
        prop_verde = prop_azul = prop_calido = prop_morado = 0.0

    # Densidad de bordes (diagramas/esquemas vs fotografía suave)
    gray = 0.299 * r + 0.587 * g + 0.114 * b
    gx = np.abs(np.diff(gray, axis=1))
    gy = np.abs(np.diff(gray, axis=0))
    densidad_bordes = float((np.mean(gx > 22) + np.mean(gy > 22)) / 2.0)

    # Extraer 3 colores representativos cuantizados
    pal_im = small.quantize(colors=6).convert("RGB")
    col_counts = sorted(pal_im.getcolors(maxcolors=32) or [], reverse=True)
    colores_hex = []
    for _, rgb_t in col_counts:
        hx = f"#{rgb_t[0]:02x}{rgb_t[1]:02x}{rgb_t[2]:02x}"
        if hx not in colores_hex:
            colores_hex.append(hx)
        if len(colores_hex) >= 3:
            break
    if not colores_hex:
        colores_hex = ["#38bdf8", "#10b981", "#f5b316"]

    # Clasificación de iluminación
    if calidez > 0.06 or prop_calido > 0.42:
        iluminacion = "calida"
    elif calidez < -0.04 or prop_azul > 0.42:
        iluminacion = "fria"
    else:
        iluminacion = "neutra"

    # Inferencia visual pura del tema de catálogo (sin OCR)
    # Combina dominancia cromática, estructura de bordes y huella determinística de la imagen
    huella_img = int(sum(small.resize((16, 10)).tobytes())) + int(seed_extra)
    if prop_verde > 0.28 and densidad_bordes < 0.18:
        tema_visual = "naturaleza"
        idea_visual = "Escena visual orgánica con composición natural, diálogo interpretativo y elementos botánicos."
    elif prop_calido > 0.36 and brillo < 0.78:
        tema_visual = "estudio_clasico"
        idea_visual = "Escena visual de tonalidad cálida enfocada en estudio clásico, lectura analítica y fundamentos."
    elif prop_morado > 0.18 or (prop_azul > 0.35 and densidad_bordes > 0.13):
        tema_visual = "tecnologia"
        idea_visual = "Composición visual de alto contraste técnico con estructura analítica, engranajes y precisión digital."
    elif prop_azul > 0.25 and ratio_color > 0.14:
        tema_visual = "laboratorio"
        idea_visual = "Diagrama visual científico con composición estructurada de observación, experimentación y evidencia."
    elif densidad_bordes > 0.10:
        temas_rot = ["finanzas", "laboratorio", "tecnologia", "naturaleza", "estudio_clasico"]
        tema_visual = temas_rot[huella_img % len(temas_rot)]
        idea_visual = "Esquema visual estructurado de comparación, medición y síntesis conceptual."
    else:
        temas_rot = ["estudio_clasico", "finanzas", "laboratorio", "naturaleza", "tecnologia"]
        tema_visual = temas_rot[huella_img % len(temas_rot)]
        idea_visual = "Composición visual equilibrada de análisis académico y representación conceptual."

    return {
        "ok": True,
        "iluminacion": iluminacion,
        "temaVisual": tema_visual,
        "coloresHex": colores_hex,
        "estiloVisual": "diagrama_estructurado" if densidad_bordes > 0.10 else "ilustracion_organica",
        "densidadBordes": round(densidad_bordes, 4),
        "calidez": round(calidez, 4),
        "brillo": round(brillo, 4),
        "huellaVisual": huella_img,
        "ideaVisual": idea_visual
    }


def inferir_tema_catalogo_desde_texto(texto: str, tema_visual_fallback: str = "estudio_clasico") -> str:
    """
    Para PORTADAS (que sí analizan texto + visuales) o cuando el usuario proporciona
    explícitamente una descripción/idea manual, mapea al tema_catalogo exacto.
    """
    t = _norm(texto)
    if not t:
        return tema_visual_fallback

    reglas = [
        ("laboratorio", [
            "metodo cientifico", "fases del metodo", "microscopio", "experimento", "laboratorio",
            "empiric", "evidencia", "observacion", "hipotesis", "hallazgos", "corregir", "autocorreccion",
            "alcance exploratorio", "exploratorio"
        ]),
        ("finanzas", [
            "cuantitativo", "medirse numericamente", "estadistica", "finanzas", "metricas",
            "balanza", "enfoque mixto", "versus", "comparacion", "generalizar", "probanza",
            "deductivo", "general a lo particular", "alcance de la investigacion"
        ]),
        ("naturaleza", [
            "cualitativo", "significados", "interpretaciones", "social", "entrevista",
            "perspectivas", "naturaleza", "biologia", "salud", "organico", "flexibilidad"
        ]),
        ("tecnologia", [
            "tecnologia", "software", "algoritmo", "servidor", "inteligencia artificial",
            "cognitivos", "elementos constitutivos", "descomponer", "alcance descriptivo",
            "alcance explicativo", "causas directas", "ingenieria", "engranaje"
        ]),
        ("estudio_clasico", [
            "portada", "introduccion academica", "fundamentos", "metodologia", "temario",
            "estructura y temario", "tipos de metodos", "asignatura", "universidad", "libro", "educacion"
        ]),
    ]

    mejor_tema = tema_visual_fallback
    mejor_sc = 0
    for tema, kws in reglas:
        sc = sum(14 if " " in kw else 8 for kw in kws if kw in t)
        if sc > mejor_sc:
            mejor_sc = sc
            mejor_tema = tema
    return mejor_tema


ESCENAS_Y_BASES_UNICAS = [
    ("estudio_clasico_portada", "base_escritorio_caoba", "estudio_clasico", "calida", "ninguna", ["introduccion academica", "fundamentos de metodologia", "portada", "unidad i"]),
    ("mapa_temario_pbr", "base_brujula_octagonal", "estudio_clasico", "neutra", "ninguna", ["estructura y temario", "bases epistemologicas", "temario", "indice", "agenda"]),
    ("arbol_taxonomico_pbr", "base_pedestal_escalonado_madera", "naturaleza", "calida", "ninguna", ["tipos de metodos", "pasos ordenados", "conocimiento veraz", "clasificacion", "tipologia"]),
    ("carrusel_cientifico_pbr", "base_tornamesa_circular_cobre", "laboratorio", "fria", "ninguna", ["el metodo cientifico", "procedimiento riguroso", "reproducible", "ciclo cientifico"]),
    ("microscopio_fases_pbr", "base_mesa_lab_acero", "laboratorio", "fria", "ninguna", ["fases del metodo", "observacion y exploracion", "microscopio", "etapas del metodo"]),
    ("lupa_empirica_pbr", "base_atril_inclinado_vidrio", "laboratorio", "neutra", "ninguna", ["caracteristicas del metodo (1)", "fuente de informacion y referencia", "empiric", "evidencia"]),
    ("autocorreccion_engranajes_pbr", "base_puente_industrial_rieles", "tecnologia", "fria", "ninguna", ["caracteristicas del metodo (2)", "nuevos hallazgos", "corregir", "autocorreccion", "verificable"]),
    ("triada_enfoques_pbr", "base_triangulo_equilatero", "finanzas", "neutra", "ninguna", ["enfoques de investigacion", "tres grandes enfoques"]),
    ("cuantitativo_metricas_pbr", "base_tarima_grafica_graduada", "finanzas", "fria", "ninguna", ["enfoque cuantitativo", "medirse numericamente", "probanza", "logica deductiva", "estadistica", "datos numericos"]),
    ("cualitativo_dialogo_pbr", "base_mesa_redonda_nogal", "naturaleza", "calida", "ninguna", ["enfoque cualitativo", "significados", "interpretaciones", "flexibilidad", "cualitativo"]),
    ("contraste_dual_pbr", "base_plataforma_dual_dividida", "finanzas", "neutra", "ninguna", ["cuantitativo vs", "vs. cualitativo", "medir para generalizar", "palabras", "diferencias", "comparacion"]),
    ("mixto_balanza_pbr", "base_arco_equilibrio", "finanzas", "calida", "ninguna", ["enfoque mixto", "integracion sistematica", "mixto", "triangulacion"]),
    ("deductivo_embudo_pbr", "base_cascada_3_niveles", "finanzas", "fria", "ninguna", ["metodos razonado", "general a lo particular", "estructura analitica", "deductivo", "inductivo"]),
    ("cognitivo_descomposicion_pbr", "base_matriz_hexagonal_flotante", "tecnologia", "fria", "ninguna", ["metodos cognitivos", "partes o elementos", "constitutivos", "descomponer", "analitico", "sintetico"]),
    ("alcance_torre_pbr", "base_ziggurat_profundidad", "finanzas", "neutra", "ninguna", ["alcance de la investigacion", "nivel de profundidad", "determinantes del alcance"]),
    ("exploratorio_telescopio_pbr", "base_observatorio_domo", "laboratorio", "fria", "ninguna", ["alcance exploratorio", "poco estudiados", "brechas de conocimiento", "exploratorio"]),
    ("descriptivo_escaner_pbr", "base_cruz_escaner", "tecnologia", "fria", "ninguna", ["alcance descriptivo", "especificar las propiedades", "perfiles y dinamicas", "descriptivo"]),
    ("explicativo_causa_efecto_pbr", "base_pista_causal_lineal", "tecnologia", "calida", "ninguna", ["alcance explicativo", "causas directas", "nivel mas profundo", "causa y efecto", "explicativo"]),
    ("explicativo_astrolabio_pbr", "base_estrella_sintesis", "generico", "neutra", "ninguna", ["astrolabio", "sintesis profunda", "epistemologia", "paradigma"]),
    # === 10 NUEVAS ESCENAS Y BASES ÚNICAS PARA NUEVAS DIAPOSITIVAS (29 EN TOTAL) ===
    ("correlacional_puente_pbr", "base_correlacion_puente", "finanzas", "fria", "ninguna", ["alcance correlacional", "correlacion", "relacion entre variables", "grado de asociacion", "covariacion", "asociacion"]),
    ("hipotesis_variables_pbr", "base_laboratorio_buretas", "laboratorio", "fria", "ninguna", ["hipotesis", "variable independiente", "variable dependiente", "variables", "hipotesis nula", "contraste de hipotesis", "operacionalizacion"]),
    ("poblacion_muestra_pbr", "base_podio_muestreo", "finanzas", "neutra", "ninguna", ["poblacion y muestra", "muestreo", "muestra", "universo", "probabilistico", "aleatorio", "participantes", "sujetos"]),
    ("instrumentos_encuesta_pbr", "base_escritorio_encuesta", "estudio_clasico", "calida", "ninguna", ["instrumentos de recoleccion", "encuesta", "cuestionario", "entrevista", "recoleccion de datos", "escala likert", "confiabilidad", "validez"]),
    ("marco_teorico_pbr", "base_biblioteca_arco", "estudio_clasico", "calida", "ninguna", ["marco teorico", "estado del arte", "antecedentes", "revision de literatura", "bibliografia", "referencias", "fuentes", "citas"]),
    ("planteamiento_problema_pbr", "base_laberinto_problema", "tecnologia", "neutra", "ninguna", ["planteamiento del problema", "pregunta de investigacion", "objetivos", "objetivo general", "justificacion", "formulacion del problema", "viabilidad"]),
    ("diseno_experimental_pbr", "base_banco_experimental", "laboratorio", "fria", "ninguna", ["diseno experimental", "grupo control", "grupo experimental", "cuasiexperimental", "no experimental", "manipulacion", "experimento", "disenos de investigacion"]),
    ("etica_investigacion_pbr", "base_pedestal_marmol_etica", "estudio_clasico", "calida", "ninguna", ["etica", "consentimiento informado", "confidencialidad", "plagio", "integridad", "normatividad", "derechos", "bioetica", "valores"]),
    ("cronograma_fases_pbr", "base_tarima_cronograma", "finanzas", "neutra", "ninguna", ["cronograma", "plan de trabajo", "gantt", "calendario", "tiempos", "presupuesto", "actividades", "programacion"]),
    ("resultados_conclusiones_pbr", "base_podio_astrolabio_final", "estudio_clasico", "calida", "ninguna", ["resultados", "conclusiones", "discusion", "hallazgos", "recomendaciones", "informe final", "reporte", "cierre", "gracias", "atencion", "despedida", "agradecimiento"]),
    # === 12 NUEVAS ESCULTURAS ORIGINALES UNIVERSALES (41 ESCENAS ÚNICAS EN TOTAL) ===
    ("tourbillon_precision_pbr", "base_tornamesa_circular_cobre", "tecnologia", "calida", "ninguna", ["precision", "procesos", "sistemas", "eficiencia", "mecanismo", "calidad", "automatizacion", "control", "reloj"]),
    ("biolab_adn_pbr", "base_laboratorio_buretas", "naturaleza", "fria", "ninguna", ["biologia", "genetica", "adn", "celula", "salud", "medicina", "enfermedad", "organismo", "vida", "anatomia"]),
    ("red_neuronal_ia_pbr", "base_matriz_hexagonal_flotante", "tecnologia", "fria", "ninguna", ["inteligencia artificial", "machine learning", "red neuronal", "algoritmo", "software", "datos", "computacion", "tecnologia", "digital", "redes", "programacion"]),
    ("globo_economia_pbr", "base_podio_astrolabio_final", "finanzas", "calida", "ninguna", ["economia", "finanzas", "mercado", "negocios", "comercio", "globalizacion", "inversion", "empresa", "capital", "rentabilidad", "marketing"]),
    ("puente_ingenieria_pbr", "base_puente_industrial_rieles", "tecnologia", "neutra", "ninguna", ["arquitectura", "ingenieria", "infraestructura", "construccion", "estructura", "diseno urbano", "puente", "resistencia", "civil"]),
    ("prisma_optica_pbr", "base_atril_inclinado_vidrio", "laboratorio", "fria", "ninguna", ["optica", "luz", "espectro", "fisica", "perspectivas", "teoria", "creatividad", "colores", "paradigmas", "enfoques teoricos"]),
    ("teatro_comunicacion_pbr", "base_pedestal_marmol_etica", "estudio_clasico", "calida", "ninguna", ["comunicacion", "sociedad", "psicologia", "cultura", "educacion", "discurso", "lenguaje", "pedagogia", "comunidad", "interaccion"]),
    ("energia_renovable_pbr", "base_pedestal_escalonado_madera", "naturaleza", "calida", "ninguna", ["ecologia", "sostenibilidad", "medio ambiente", "energia renovable", "cambio climatico", "naturaleza", "solar", "eolica", "sustentable"]),
    ("estrategia_ajedrez_pbr", "base_plataforma_dual_dividida", "finanzas", "neutra", "ninguna", ["estrategia", "toma de decisiones", "liderazgo", "gestion", "administracion", "tactica", "planeacion estrategica", "competitividad"]),
    ("atomo_molecular_pbr", "base_banco_experimental", "laboratorio", "fria", "ninguna", ["quimica", "atomo", "molecula", "fisica cuantica", "materia", "reaccion", "energia nuclear", "ciencia basica"]),
    ("imprenta_editorial_pbr", "base_escritorio_encuesta", "estudio_clasico", "calida", "ninguna", ["literatura", "redaccion", "publicacion", "tesis", "articulo cientifico", "editorial", "escritura", "documentacion", "historia", "libro"]),
    ("timon_innovacion_pbr", "base_observatorio_domo", "tecnologia", "calida", "ninguna", ["innovacion", "emprendimiento", "vision", "futuro", "startup", "transformacion", "direccion", "rumbo", "liderazgo innovador"]),
    # === 24 NUEVAS OBRAS MAESTRAS 3D SÚPER ORIGINALES (65 ESCENAS TOTALES / 64 ACTIVAS ÚNICAS) ===
    ("cimientos_templo_teorico_pbr", "base_pedestal_marmol_etica", "estudio_clasico", "calida", "ninguna", ["cimientos del estudio", "base solida", "sustento conceptual", "fundamentacion", "teorias", "que es un marco teorico", "perspectiva teorica"]),
    ("faro_orientador_estudio_pbr", "base_observatorio_domo", "laboratorio", "calida", "ninguna", ["funciones del marco teorico", "prevenir errores", "orientar el estudio", "orientar", "guia del estudio", "faro"]),
    ("tamiz_filtrado_critico_pbr", "base_cascada_3_niveles", "laboratorio", "fria", "ninguna", ["filtrado critico", "busqueda del conocimiento", "selectiva", "millones de articulos", "depurar", "seleccion critica", "tamiz"]),
    ("piramide_fuentes_3niveles_pbr", "base_ziggurat_profundidad", "estudio_clasico", "neutra", "ninguna", ["clasificacion de fuentes", "fuentes primarias", "fuentes secundarias", "fuentes terciarias", "tipos de fuentes"]),
    ("diagrama_venn_booleano_pbr", "base_matriz_hexagonal_flotante", "tecnologia", "fria", "ninguna", ["operadores booleanos", "bases de datos", "estrategias de busqueda", "motores cientificos", "palabras clave", "booleano"]),
    ("globo_coordenadas_referencial_pbr", "base_brujula_octagonal", "laboratorio", "calida", "ninguna", ["marco referencial", "coordenadas", "fronteras", "entorno", "normativas", "enfoques disciplinares", "referencial"]),
    ("lentes_macro_micro_pbr", "base_atril_inclinado_vidrio", "tecnologia", "fria", "ninguna", ["ubicando el problema", "delimitacion del entorno", "contexto macro", "macro y micro", "micro", "contexto del problema"]),
    ("reloj_arena_cronologia_pbr", "base_tarima_cronograma", "estudio_clasico", "calida", "ninguna", ["cronologia", "evolucion historica", "proceso para el planteamiento", "etapas historicas", "momento", "tiempo"]),
    ("observatorio_constelacion_citas_pbr", "base_estrella_sintesis", "laboratorio", "fria", "ninguna", ["revision de literatura", "detectar consultar", "obtener bibliografia", "recopilar informacion", "estado del arte"]),
    ("espiral_conocimiento_fibonacci_pbr", "base_tornamesa_circular_cobre", "finanzas", "calida", "ninguna", ["estructura de la unidad", "contenido a desarrollar", "progresion", "ruta de aprendizaje", "secuencia tematica"]),
    ("boveda_archivo_clasificador_pbr", "base_biblioteca_arco", "estudio_clasico", "calida", "ninguna", ["fichas", "archivo", "recopilacion", "extracccion", "catalogo", "repositorio", "documental"]),
    ("catapulta_idea_chispa_pbr", "base_pista_causal_lineal", "tecnologia", "calida", "ninguna", ["idea de investigacion", "buena idea", "primer acercamiento", "chispa", "creatividad", "origen de la investigacion"]),
    ("brujula_criterios_seleccion_pbr", "base_podio_muestreo", "finanzas", "neutra", "ninguna", ["criterios practicos", "eleccion del tema", "delimitando el terreno", "viabilidad practica", "acceso a recursos"]),
    ("embudo_delimitacion_espiral_pbr", "base_cascada_3_niveles", "laboratorio", "fria", "ninguna", ["embudo de la investigacion", "transicion", "delimitacion", "acotar el tema", "enfoque especifico"]),
    ("radar_contexto_organizacional_pbr", "base_cruz_escaner", "tecnologia", "fria", "ninguna", ["contexto organizacional", "diagnostico", "elementos del diagnostico", "organizacion", "entorno empresarial"]),
    ("diana_objetivos_precision_pbr", "base_podio_astrolabio_final", "finanzas", "calida", "ninguna", ["objetivos de investigacion", "que son los objetivos", "clasificacion de objetivos", "objetivo general", "objetivos especificos"]),
    ("escalera_taxonomia_bloom_pbr", "base_pedestal_escalonado_madera", "estudio_clasico", "neutra", "ninguna", ["taxonomia de bloom", "estructura y verbos", "verbos en infinitivo", "niveles cognitivos", "bloom"]),
    ("interrogante_motor_preguntas_pbr", "base_arco_equilibrio", "tecnologia", "calida", "ninguna", ["preguntas de investigacion", "funcion de las preguntas", "requisitos de las preguntas", "motor del estudio"]),
    ("matriz_congruencia_3d_pbr", "base_plataforma_dual_dividida", "finanzas", "fria", "ninguna", ["matriz de congruencia", "congruencia", "coherencia metodologica", "alineacion", "tabla matriz"]),
    ("pilares_justificacion_arco_pbr", "base_pedestal_marmol_etica", "estudio_clasico", "calida", "ninguna", ["justificacion de la investigacion", "criterios de evaluacion", "ackoff", "sampieri", "relevancia social", "valor teorico"]),
    ("taller_mesa_ingenieria_pbr", "base_banco_experimental", "tecnologia", "neutra", "ninguna", ["taller practico", "dinamica de sesion", "planteamiento estructurado", "ejercicio practico", "aplicacion"]),
    ("estanteria_referencias_apa_pbr", "base_biblioteca_arco", "estudio_clasico", "calida", "ninguna", ["referencias bibliograficas", "formato apa", "citas y referencias", "bibliografia unidad", "fuentes consultadas"]),
    ("pendulo_newton_causal_pbr", "base_puente_industrial_rieles", "tecnologia", "fria", "ninguna", ["causa y efecto", "causas directas", "impulso", "reaccion en cadena", "impacto causal", "mecanismo causal"]),
    ("orbe_sintesis_cristalino_pbr", "base_estrella_sintesis", "generico", "calida", "ninguna", ["sintesis final", "integracion global", "cierre academico", "reflexion final", "vision integradora"]),
]

TODAS_LAS_BASES = [
    "base_brujula_octagonal", "base_pedestal_escalonado_madera", "base_tornamesa_circular_cobre",
    "base_mesa_lab_acero", "base_atril_inclinado_vidrio", "base_puente_industrial_rieles",
    "base_triangulo_equilatero", "base_tarima_grafica_graduada", "base_mesa_redonda_nogal",
    "base_plataforma_dual_dividida", "base_arco_equilibrio", "base_cascada_3_niveles",
    "base_matriz_hexagonal_flotante", "base_ziggurat_profundidad", "base_observatorio_domo",
    "base_cruz_escaner", "base_pista_causal_lineal", "base_estrella_sintesis",
    "base_correlacion_puente", "base_laboratorio_buretas", "base_podio_muestreo",
    "base_escritorio_encuesta", "base_biblioteca_arco", "base_laberinto_problema",
    "base_banco_experimental", "base_pedestal_marmol_etica", "base_tarima_cronograma",
    "base_podio_astrolabio_final"
]

ESCENOGRAFIAS_CINETICAS = [
    "museo_vitrina_abierta",
    "anillos_giroscopio",
    "puente_cinetico",
    "pedestal_elevacion_hidraulica",
    "corona_engranajes_basal",
    "arcos_flujo_datos",
    "estacion_luminaria_estudio",
    "pabellon_columnas_clasicas",
    "orbita_astrolabio_doble",
    "columnata_hexagonal_luz",
    "anillos_pendulo_orbital",
    "marco_perspectiva_cinematica",
]

ACABADOS_AUTOR = [
    "oro_veneciano_caoba",
    "cobre_industrial_acero",
    "platino_cristal_zafiro",
    "bronce_botanico_nogal",
    "obsidiana_oro_rosa",
    "marfil_laton_imperial",
    "esmeralda_oro_mate",
    "cobalto_cobre_cepillado",
    "amatista_plata_lunar",
    "terracota_bronce_antiguo",
]


RITMOS_CINEMATICOS = [
    "fluido_armonico",
    "impulso_relojero",
    "oleaje_organico",
    "precision_escalonada",
    "orbital_cinematografico",
]

# ============================================================================
# SINTETIZADOR PROCEDURAL DESDE CERO (10 x 12 x 10 x 8 x 6 x 6 = millones de
# esculturas arquitectónico-cinéticas 100% inéditas construidas en Three.js)
# ============================================================================
ESTRUCTURAS_MACRO_DESDE_CERO = [
    "torre_helice_doble",
    "arco_triunfal_cinetico",
    "obelisco_telescopico",
    "anfiteatro_terrazas",
    "jaula_astrolabio_cardan",
    "pabellon_voladizo",
    "piramide_invertida_levitante",
    "puente_colgante_curvo",
    "catedral_costillas_goticas",
    "espiral_nautilus_dorada",
]

MECANISMOS_CINETICOS_DESDE_CERO = [
    "pistones_radiales",
    "satelites_elipticos",
    "pendulos_contrafase",
    "corona_engranajes_flotante",
    "alas_cineticas_articuladas",
    "anillos_cardan_inclinados",
    "torres_barometricas",
    "arcos_puente_pulso",
    "banderas_placas_giratorias",
    "espejos_heliostato",
]

CORONAS_DESDE_CERO = [
    "estrella_astrolabio",
    "faro_cristal_giratorio",
    "anillo_saturno_doble",
    "diadema_arcos_dorados",
    "cristal_bicono_levitante",
    "veleta_brujula_nautica",
    "cupula_geodesica_abierta",
    "halos_concentricos_pulso",
]

ZOCALOS_DESDE_CERO = [
    "octagono_escalonado",
    "estrella_6_puntas",
    "anillo_flotante_doble",
    "hexagono_biselado",
    "circulo_con_almenas",
    "rombo_arquitectonico",
]

PARES_MATERIALES_DESDE_CERO = [
    "brass_marble",
    "copper_slate",
    "steel_obsidian",
    "gold_walnut",
    "rosegold_ivory",
    "titanium_emerald",
]

NUCLEOS_TEMATICOS_DESDE_CERO = [
    ("lente_investigacion", ["metodologia", "observacion", "empiric", "evidencia", "analisis", "busqueda", "filtrado", "exploratorio", "descriptivo", "investigar", "estudio", "cientific"]),
    ("prisma_teoria_espectro", ["marco teorico", "teoria", "perspectiva", "cimientos", "enfoque", "paradigma", "concepto", "optica", "luz", "fundamento", "sustento"]),
    ("balanza_equilibrio_dual", ["mixto", "comparacion", "contraste", "etica", "justicia", "criterios", "evaluacion", "justificacion", "ackoff", "sampieri", "equilibrio", "derecho", "valores"]),
    ("engranaje_planetario", ["fases", "procesos", "sistemas", "autocorreccion", "metodo cientifico", "ingenieria", "mecanismo", "arquitectura", "taller", "operacion", "estructura", "eficiencia"]),
    ("matriz_datos_viva", ["cuantitativo", "estadistica", "metricas", "poblacion", "muestra", "muestreo", "correlacion", "variables", "hipotesis", "matriz", "congruencia", "encuesta", "numerico", "datos"]),
    ("helice_genoma_organica", ["biologia", "genetica", "adn", "celula", "salud", "medicina", "ecologia", "sostenibilidad", "experimento", "quimica", "fisica", "naturaleza", "organismo", "energia"]),
    ("red_nodos_sinapsis", ["inteligencia artificial", "algoritmo", "software", "tecnologia", "digital", "bases de datos", "booleano", "comunicacion", "cualitativo", "dialogo", "entrevista", "redes", "citas", "social"]),
    ("orbe_cartografico_meridianos", ["marco referencial", "contexto", "entorno", "macro", "micro", "coordenadas", "fronteras", "economia", "finanzas", "mercado", "alcance", "organizacion", "diagnostico", "global"]),
    ("volante_interrogante_problema", ["planteamiento", "problema", "pregunta", "objetivos", "bloom", "idea de investigacion", "delimitacion", "embudo", "estrategia", "decisiones", "viabilidad"]),
    ("reloj_astrolabio_temporal", ["cronograma", "cronologia", "tiempo", "historia", "evolucion", "gantt", "etapas", "planificacion", "calendario", "secuencia"]),
    ("flor_loto_sintesis", ["resultados", "conclusiones", "sintesis", "gracias", "atencion", "cierre", "portada", "resumen", "hallazgos", "integracion", "bienvenida"]),
    ("prensa_pergamino_academico", ["bibliografia", "literatura", "fuentes", "referencias", "apa", "redaccion", "tesis", "libro", "publicacion", "archivo", "fichas", "documental", "revision"]),
]


def sintetizar_plano_desde_cero(
    idea_norm: str,
    semilla: int,
    variante_index: int = 0,
    target_index: int = 0,
    planos_usados: list = None,
    plano_previo: dict = None
) -> dict:
    """
    Construye un plano estructural 3D 100% inédito desde cero (7 capas independientes)
    fiel a la Idea Principal y garantizado único frente a toda la BD y la sesión actual.
    """
    prev = plano_previo if isinstance(plano_previo, dict) else {}
    usados = [p for p in (planos_usados or []) if isinstance(p, dict)]

    # 1. Rankear los 12 núcleos temáticos según la Idea Principal real
    nuc_scores = []
    for idx_n, (nid, kws) in enumerate(NUCLEOS_TEMATICOS_DESDE_CERO):
        sc = sum(36 if " " in k else 16 for k in kws if k in idea_norm)
        nuc_scores.append((sc, (idx_n * 7 + int(semilla)) % 12, nid))
    nuc_scores.sort(key=lambda x: (x[0], x[1]), reverse=True)
    # Top 3 núcleos fieles al tema (o rotación completa si no hubo palabras clave)
    if nuc_scores[0][0] > 0:
        top_nucs = [x[2] for x in nuc_scores[:3]]
    else:
        top_nucs = [x[2] for x in nuc_scores[:6]]
    nucleo_elegido = top_nucs[int(variante_index) % len(top_nucs)]

    # 2. Contar frecuencias previas de cada capa en la BD + sesión
    cnt_macro = {k: 0 for k in ESTRUCTURAS_MACRO_DESDE_CERO}
    cnt_mec = {k: 0 for k in MECANISMOS_CINETICOS_DESDE_CERO}
    cnt_cor = {k: 0 for k in CORONAS_DESDE_CERO}
    cnt_zoc = {k: 0 for k in ZOCALOS_DESDE_CERO}
    cnt_mat = {k: 0 for k in PARES_MATERIALES_DESDE_CERO}
    triples_usados = set()

    for p in usados:
        em = p.get("estructura_macro")
        mc = p.get("mecanismo_cinetico")
        co = p.get("corona_superior")
        zo = p.get("zocalo_forma")
        pm = p.get("par_materiales")
        nu = p.get("nucleo_tematico")
        if em in cnt_macro:
            cnt_macro[em] += 1
        if mc in cnt_mec:
            cnt_mec[mc] += 1
        if co in cnt_cor:
            cnt_cor[co] += 1
        if zo in cnt_zoc:
            cnt_zoc[zo] += 1
        if pm in cnt_mat:
            cnt_mat[pm] += 1
        if em and nu and mc:
            triples_usados.add((em, nu, mc))

    def ordenar_capa(lista, conteo, previo_val, mult):
        opts = [x for x in lista if x != previo_val] or list(lista)
        opts.sort(key=lambda x: (conteo.get(x, 0), (int(semilla) + lista.index(x) * mult + int(target_index) * 3) % 23))
        return opts

    macros_ord = ordenar_capa(ESTRUCTURAS_MACRO_DESDE_CERO, cnt_macro, prev.get("estructura_macro"), 5)
    mecs_ord = ordenar_capa(MECANISMOS_CINETICOS_DESDE_CERO, cnt_mec, prev.get("mecanismo_cinetico"), 7)
    cors_ord = ordenar_capa(CORONAS_DESDE_CERO, cnt_cor, prev.get("corona_superior"), 11)
    zocs_ord = ordenar_capa(ZOCALOS_DESDE_CERO, cnt_zoc, prev.get("zocalo_forma"), 13)
    mats_ord = ordenar_capa(PARES_MATERIALES_DESDE_CERO, cnt_mat, prev.get("par_materiales"), 17)

    # Buscar el primer triple (macro, nucleo, mecanismo) NUNCA visto antes en todo el sistema
    macro_el = macros_ord[0]
    mec_el = mecs_ord[0]
    encontrado = False
    for m_cand in macros_ord:
        for k_cand in mecs_ord:
            if (m_cand, nucleo_elegido, k_cand) not in triples_usados:
                macro_el = m_cand
                mec_el = k_cand
                encontrado = True
                break
        if encontrado:
            break

    cor_el = cors_ord[int(variante_index) % min(3, len(cors_ord))]
    zoc_el = zocs_ord[int(variante_index) % min(3, len(zocs_ord))]
    mat_el = mats_ord[int(variante_index) % min(3, len(mats_ord))]

    num_brazos = 3 + ((int(semilla) + int(variante_index) * 2 + int(target_index)) % 5)
    escala_v = round(0.92 + ((int(semilla) * 3 + int(variante_index) * 7) % 10) * 0.016, 3)
    apertura_r = round(0.94 + ((int(semilla) * 5 + int(variante_index) * 11) % 10) * 0.016, 3)

    firma_raw = f"{macro_el}|{nucleo_elegido}|{mec_el}|{cor_el}|{zoc_el}|{mat_el}|{num_brazos}|{int(semilla)}|{int(variante_index)}"
    firma_hex = hashlib.sha256(firma_raw.encode("utf-8")).hexdigest()[:8]

    def pretty(slug):
        return " ".join(w.capitalize() for w in str(slug).split("_"))

    return {
        "firma_plano": f"dc_{firma_hex}",
        "estructura_macro": macro_el,
        "nucleo_tematico": nucleo_elegido,
        "mecanismo_cinetico": mec_el,
        "corona_superior": cor_el,
        "zocalo_forma": zoc_el,
        "par_materiales": mat_el,
        "num_brazos": num_brazos,
        "escala_vertical": escala_v,
        "apertura_radial": apertura_r,
        "etiqueta_escultura": f"{pretty(macro_el)} • {pretty(nucleo_elegido)}"
    }

# Familias semánticas por Idea Principal: garantizan que al crear, actualizar o pulsar
# "Crear otra animación" se transforme TODO (escultura, base, escenografía, acabado, luz y ritmo)
# manteniéndose SIEMPRE 100% fiel a la Idea Principal (tanto en portadas como en internas).
FAMILIAS_SEMANTICAS_IDEA = [
    (
        "marco_teorico_fuentes_referencial",
        ["marco teorico", "cimientos", "perspectiva teorica", "sustento conceptual", "revision de literatura", "filtrado critico", "busqueda del conocimiento", "clasificacion de fuentes", "fuentes primarias", "fuentes secundarias", "operadores booleanos", "bases de datos", "marco referencial", "coordenadas", "fronteras", "contexto macro", "macro y micro", "referencias bibliograficas", "bibliografia", "antecedentes", "estado del arte", "fichas", "citas"],
        ["cimientos_templo_teorico_pbr", "faro_orientador_estudio_pbr", "tamiz_filtrado_critico_pbr", "piramide_fuentes_3niveles_pbr", "diagrama_venn_booleano_pbr", "globo_coordenadas_referencial_pbr", "lentes_macro_micro_pbr", "observatorio_constelacion_citas_pbr", "boveda_archivo_clasificador_pbr", "estanteria_referencias_apa_pbr", "marco_teorico_pbr", "imprenta_editorial_pbr"],
        ["cuaderno_hojeo", "lupa_optica"]
    ),
    (
        "planteamiento_objetivos_preguntas",
        ["planteamiento del problema", "idea de investigacion", "buena idea", "eleccion del tema", "criterios practicos", "embudo de la investigacion", "contexto del problema", "contexto organizacional", "diagnostico", "objetivos de investigacion", "objetivo general", "taxonomia de bloom", "verbos", "preguntas de investigacion", "matriz de congruencia", "justificacion", "ackoff", "sampieri", "taller practico", "viabilidad"],
        ["planteamiento_problema_pbr", "catapulta_idea_chispa_pbr", "brujula_criterios_seleccion_pbr", "embudo_delimitacion_espiral_pbr", "radar_contexto_organizacional_pbr", "diana_objetivos_precision_pbr", "escalera_taxonomia_bloom_pbr", "interrogante_motor_preguntas_pbr", "matriz_congruencia_3d_pbr", "pilares_justificacion_arco_pbr", "taller_mesa_ingenieria_pbr", "reloj_arena_cronologia_pbr", "espiral_conocimiento_fibonacci_pbr"],
        ["matraz_reactivo", "cuaderno_hojeo"]
    ),
    (
        "metodologia_cientifica",
        ["metodologia", "metodo cientifico", "fases del metodo", "fundamentos", "temario", "estructura de la unidad", "tipos de metodos", "empiric", "evidencia", "autocorreccion", "investigacion cientifica"],
        ["carrusel_cientifico_pbr", "mapa_temario_pbr", "espiral_conocimiento_fibonacci_pbr", "microscopio_fases_pbr", "lupa_empirica_pbr", "arbol_taxonomico_pbr", "autocorreccion_engranajes_pbr", "prisma_optica_pbr", "tourbillon_precision_pbr", "faro_orientador_estudio_pbr"],
        ["matraz_reactivo", "cuaderno_hojeo"]
    ),
    (
        "cuantitativo_datos_medicion",
        ["cuantitativo", "estadistica", "metricas", "medirse numericamente", "muestreo", "poblacion", "muestra", "correlacion", "encuesta", "cuestionario", "datos numericos", "enfoque mixto", "balanza"],
        ["cuantitativo_metricas_pbr", "correlacional_puente_pbr", "poblacion_muestra_pbr", "instrumentos_encuesta_pbr", "mixto_balanza_pbr", "contraste_dual_pbr", "triada_enfoques_pbr", "globo_economia_pbr", "matriz_congruencia_3d_pbr"],
        ["histograma_barras", "balanza_clasica"]
    ),
    (
        "cualitativo_dialogo_social",
        ["cualitativo", "significados", "interpretaciones", "entrevista", "comunicacion", "sociedad", "psicologia", "cultura", "educacion", "pedagogia", "etica", "derechos"],
        ["cualitativo_dialogo_pbr", "teatro_comunicacion_pbr", "instrumentos_encuesta_pbr", "etica_investigacion_pbr", "pilares_justificacion_arco_pbr", "arbol_taxonomico_pbr", "contraste_dual_pbr"],
        ["cuaderno_hojeo", "microfono_ondas"]
    ),
    (
        "alcances_profundidad_causas",
        ["alcance", "exploratorio", "descriptivo", "correlacional", "explicativo", "causas", "causa y efecto", "profundidad", "brechas", "perfiles", "fenomenos"],
        ["explicativo_causa_efecto_pbr", "pendulo_newton_causal_pbr", "alcance_torre_pbr", "exploratorio_telescopio_pbr", "descriptivo_escaner_pbr", "correlacional_puente_pbr", "hipotesis_variables_pbr", "prisma_optica_pbr", "timon_innovacion_pbr", "lentes_macro_micro_pbr"],
        ["matraz_reactivo", "lupa_optica"]
    ),
    (
        "razonamiento_problema_hipotesis",
        ["deductivo", "inductivo", "razonado", "cognitivos", "descomponer", "analitico", "problema", "hipotesis", "variables", "estrategia", "decisiones"],
        ["deductivo_embudo_pbr", "cognitivo_descomposicion_pbr", "planteamiento_problema_pbr", "hipotesis_variables_pbr", "estrategia_ajedrez_pbr", "embudo_delimitacion_espiral_pbr", "matriz_congruencia_3d_pbr", "prisma_optica_pbr"],
        ["matraz_reactivo", "cuaderno_hojeo"]
    ),
    (
        "biologia_salud_ciencia_lab",
        ["biologia", "genetica", "adn", "celula", "salud", "medicina", "anatomia", "quimica", "atomo", "molecula", "fisica", "experimento", "grupo control", "ecologia", "sostenibilidad", "energia"],
        ["biolab_adn_pbr", "diseno_experimental_pbr", "atomo_molecular_pbr", "microscopio_fases_pbr", "energia_renovable_pbr", "pendulo_newton_causal_pbr", "hipotesis_variables_pbr", "prisma_optica_pbr"],
        ["matraz_reactivo"]
    ),
    (
        "tecnologia_ingenieria_innovacion",
        ["inteligencia artificial", "machine learning", "red neuronal", "software", "algoritmo", "tecnologia", "digital", "programacion", "ingenieria", "arquitectura", "puente", "infraestructura", "innovacion", "sistemas", "procesos"],
        ["red_neuronal_ia_pbr", "puente_ingenieria_pbr", "tourbillon_precision_pbr", "timon_innovacion_pbr", "diagrama_venn_booleano_pbr", "radar_contexto_organizacional_pbr", "taller_mesa_ingenieria_pbr", "autocorreccion_engranajes_pbr", "cognitivo_descomposicion_pbr"],
        ["histograma_barras"]
    ),
    (
        "gestion_documentacion_cierre",
        ["redaccion", "tesis", "publicacion", "historia", "libro", "cronograma", "gantt", "resultados", "conclusiones", "finanzas", "economia", "negocios", "gracias", "atencion", "despedida", "cierre", "sintesis"],
        ["resultados_conclusiones_pbr", "orbe_sintesis_cristalino_pbr", "cronograma_fases_pbr", "reloj_arena_cronologia_pbr", "globo_economia_pbr", "imprenta_editorial_pbr", "estanteria_referencias_apa_pbr", "estrategia_ajedrez_pbr", "etica_investigacion_pbr"],
        ["cuaderno_hojeo"]
    ),
]


def construir_json_escena_modular_estricto(
    es_portada: bool,
    idea_principal: str,
    analisis_visual: dict,
    variante_index: int = 0,
    target_index: int = 0,
    paleta_colores: list = None,
    escenas_usadas: set = None,
    bases_usadas: set = None,
    es_actualizacion: bool = False,
    semilla_creativa: int = 0,
    adn_previo: dict = None,
    escena_previa_propia: str = "",
    base_previa_propia: str = "",
    ilum_previa_propia: str = "",
    estilo_previo_propio: str = "",
    escenas_evitadas_sesion: list = None,
    escenografias_usadas: list = None,
    acabados_usados: list = None,
    conteo_escenas_global: dict = None,
    escenas_misma_presentacion: set = None,
    conteo_bases_global: dict = None,
    modo_desde_cero: bool = True,
    planos_usados: list = None,
    plano_previo_propio: dict = None
) -> dict:
    """
    Construye el JSON estricto con 64 esculturas físicas únicas, 29 bases de museo,
    12 escenografías cinéticas, 10 acabados artesanales, 10 familias semánticas y
    anti-repetición ponderada por frecuencia global + presentación (cero repeticiones).
    """
    vis = analisis_visual if isinstance(analisis_visual, dict) else {}
    usadas_esc = set(escenas_usadas or set())
    usadas_bas = set(bases_usadas or set())
    cnt_global = dict(conteo_escenas_global or {})
    for u in usadas_esc:
        if u and cnt_global.get(u, 0) < 1:
            cnt_global[u] = 1
    misma_pres = set(escenas_misma_presentacion or set())
    cnt_bases = dict(conteo_bases_global or {})
    for ub in usadas_bas:
        if ub and cnt_bases.get(ub, 0) < 1:
            cnt_bases[ub] = 1

    evitadas_sesion = set(str(x) for x in (escenas_evitadas_sesion or []) if x)
    if escena_previa_propia:
        evitadas_sesion.add(str(escena_previa_propia))
    t = _norm(idea_principal)
    total_cat = len(ESCENAS_Y_BASES_UNICAS)
    idea_hash = sum(ord(c) * (i + 1) for i, c in enumerate(t[:48]))
    semilla_base = abs(int(semilla_creativa or 0)) + idea_hash
    forzar_cambio = bool(es_actualizacion) or int(variante_index) > 0 or bool(evitadas_sesion)

    # 1. Identificar la familia semántica más exacta de la Idea Principal
    mejor_familia_miembros = set()
    mejor_familia_comps = []
    mejor_fam_sc = 0
    for _, fam_kws, fam_miembros, fam_comps in FAMILIAS_SEMANTICAS_IDEA:
        fsc = sum(24 if " " in k else 12 for k in fam_kws if k in t)
        if fsc > mejor_fam_sc:
            mejor_fam_sc = fsc
            mejor_familia_miembros = set(fam_miembros)
            mejor_familia_comps = list(fam_comps)

    # 2. Puntuar las 64 esculturas físicas contra la Idea Principal con anti-repetición por frecuencia + unidad
    candidatos = []
    for idx, (eid, btipo, tema_cat, ilum_def, part_def, kws) in enumerate(ESCENAS_Y_BASES_UNICAS):
        sc = 0
        if eid == "estudio_clasico_portada":
            sc -= 100000
        kw_hits = 0
        for kw in kws:
            if kw in t:
                sc += 95 if " " in kw else 48
                kw_hits += 1
        if eid in mejor_familia_miembros:
            sc += 150
        # Anti-repetición ponderada por frecuencia global (evita acumulaciones de 3-6x y prioriza las nunca usadas)
        usos_g = int(cnt_global.get(eid, 0))
        sc -= usos_g * 450
        # Penalización severa para no repetir nunca dentro de la misma presentación / unidad
        if eid in misma_pres:
            sc -= 1500
        # Al actualizar o pulsar "Crear otra animación", SIEMPRE cambiar a una escultura distinta
        if forzar_cambio and eid in evitadas_sesion:
            sc -= 2200
        desempate = ((idx * 13 + int(target_index) * 7 + (idea_hash % 37)) % total_cat)
        sc += desempate
        es_alineada = (eid in mejor_familia_miembros) or (kw_hits > 0)
        candidatos.append((sc, idx, eid, btipo, tema_cat, ilum_def, part_def, es_alineada, usos_g))

    candidatos.sort(key=lambda x: x[0], reverse=True)

    # Selección en 3 niveles para garantizar: 1) Fidelidad a la Idea Principal, 2) Cero repeticiones globales y por unidad
    tier1_alineadas_nuevas = [
        c for c in candidatos
        if c[2] != "estudio_clasico_portada" and c[7] and c[8] == 0 and c[2] not in evitadas_sesion and c[2] not in misma_pres
    ]
    tier2_globales_nuevas = [
        c for c in candidatos
        if c[2] != "estudio_clasico_portada" and c[8] == 0 and c[2] not in evitadas_sesion and c[2] not in misma_pres
    ]
    tier3_alineadas_distintas = [
        c for c in candidatos
        if c[2] != "estudio_clasico_portada" and c[7] and c[2] not in evitadas_sesion and c[2] not in misma_pres
    ]

    if tier1_alineadas_nuevas:
        chosen = tier1_alineadas_nuevas[0] if evitadas_sesion else tier1_alineadas_nuevas[int(variante_index) % len(tier1_alineadas_nuevas)]
    elif forzar_cambio and tier3_alineadas_distintas:
        # Al actualizar o pulsar "Crear otra animación", priorizar fidelidad a la familia sin repetir en la unidad
        chosen = tier3_alineadas_distintas[0] if evitadas_sesion else tier3_alineadas_distintas[int(variante_index) % len(tier3_alineadas_distintas)]
    elif tier2_globales_nuevas:
        # Al crear diapositiva nueva, si todas las de su familia ya se usaron, tomar una obra maestra aún SIN USAR (0 repeticiones)
        chosen = tier2_globales_nuevas[0] if evitadas_sesion else tier2_globales_nuevas[int(variante_index) % len(tier2_globales_nuevas)]
    elif tier3_alineadas_distintas:
        chosen = tier3_alineadas_distintas[0] if evitadas_sesion else tier3_alineadas_distintas[int(variante_index) % len(tier3_alineadas_distintas)]
    else:
        # Último respaldo si existen >64 diapositivas y se recorrió toda la familia: evitar escena previa e intra-presentación
        cands_respaldo = [
            c for c in candidatos
            if c[2] != "estudio_clasico_portada" and c[2] != escena_previa_propia and c[2] not in misma_pres
        ] or [c for c in candidatos if c[2] != "estudio_clasico_portada" and c[2] != escena_previa_propia]
        chosen = cands_respaldo[int(variante_index) % min(6, len(cands_respaldo))] if cands_respaldo else candidatos[0]

    _, _, eid, btipo, tema, ilum_def, _, _, _ = chosen

    # 3. Elegir base arquitectónica balanceada por frecuencia global (y siempre distinta a la previa al actualizar/variar)
    bases_cand = [b for b in TODAS_LAS_BASES if not (forzar_cambio and b == base_previa_propia)]
    if not bases_cand:
        bases_cand = list(TODAS_LAS_BASES)
    # Si la base natural de la escena tiene 0 usos y no es la previa, conservarla; si no, elegir la menos usada globalmente
    if cnt_bases.get(btipo, 0) > 0 or (forzar_cambio and btipo == base_previa_propia):
        bases_cand.sort(key=lambda b: (cnt_bases.get(b, 0), (semilla_base + TODAS_LAS_BASES.index(b) * 7 + int(target_index) * 3) % 29))
        btipo = bases_cand[int(variante_index) % min(4, len(bases_cand))]

    # 4. Mutar también iluminación al actualizar o variar
    ilums = ["calida", "fria", "neutra"]
    if forzar_cambio and ilum_previa_propia in ilums:
        ilum_opts = [il for il in ilums if il != ilum_previa_propia]
        ilum_def = ilum_opts[(semilla_base + int(variante_index)) % len(ilum_opts)]

    cfg_tema = CATALOGO_DEFINICIONES.get(tema, CATALOGO_DEFINICIONES["generico"])
    principales = cfg_tema["objetos_principales"]
    obj_principal = dict(principales[(int(target_index) + int(variante_index)) % len(principales)])
    obj_principal["tipo"] = eid

    pool_sec = list(cfg_tema["secundarios_pool"])
    shift = (int(target_index) + int(variante_index)) % max(1, len(pool_sec))
    objetos_secundarios = [dict(s) for s in (pool_sec[shift:] + pool_sec[:shift])[:7]]

    # SÍNTESIS DE COREOGRAFÍA 3D DESDE CERO: 64 ACTORES FÍSICOS ÚNICOS (PARA PORTADAS E INTERNAS)
    mapa_actor_primario = {
        "mapa_temario_pbr": ("brujula_temario", []),
        "arbol_taxonomico_pbr": ("arbol_taxonomico", []),
        "carrusel_cientifico_pbr": ("carrusel_4_estaciones", []),
        "microscopio_fases_pbr": ("microscopio_optico", ["matraz_reactivo"]),
        "lupa_empirica_pbr": ("lupa_optica", []),
        "autocorreccion_engranajes_pbr": ("engranajes_sincronizados", []),
        "triada_enfoques_pbr": ("balanza_clasica", ["histograma_barras", "microfono_ondas"]),
        "cuantitativo_metricas_pbr": ("histograma_barras", []),
        "cualitativo_dialogo_pbr": ("microfono_ondas", ["cuaderno_hojeo"]),
        "contraste_dual_pbr": ("histograma_barras", ["cuaderno_hojeo"]),
        "mixto_balanza_pbr": ("balanza_clasica", []),
        "deductivo_embudo_pbr": ("embudo_deductivo", []),
        "cognitivo_descomposicion_pbr": ("cubo_descomposicion", []),
        "alcance_torre_pbr": ("torre_niveles", []),
        "exploratorio_telescopio_pbr": ("telescopio_explorador", []),
        "descriptivo_escaner_pbr": ("escaner_perfil", []),
        "explicativo_causa_efecto_pbr": ("cadena_causal", []),
        "explicativo_astrolabio_pbr": ("prisma_sintesis", []),
        "correlacional_puente_pbr": ("correlacion_satelites", []),
        "hipotesis_variables_pbr": ("hipotesis_laboratorio", []),
        "poblacion_muestra_pbr": ("muestreo_poblacion", []),
        "instrumentos_encuesta_pbr": ("encuesta_instrumentos", []),
        "marco_teorico_pbr": ("marco_teorico_biblioteca", []),
        "planteamiento_problema_pbr": ("planteamiento_problema", []),
        "diseno_experimental_pbr": ("diseno_experimental", []),
        "etica_investigacion_pbr": ("etica_justicia", []),
        "cronograma_fases_pbr": ("cronograma_reloj", []),
        "resultados_conclusiones_pbr": ("resultados_trofeo_sintesis", []),
        "tourbillon_precision_pbr": ("reloj_mecanismo_tourbillon", []),
        "biolab_adn_pbr": ("celula_adn_biolab", []),
        "red_neuronal_ia_pbr": ("red_neuronal_arquitectura", []),
        "globo_economia_pbr": ("globo_economico_mercadeo", []),
        "puente_ingenieria_pbr": ("puente_arquitectonico_estructura", []),
        "prisma_optica_pbr": ("prisma_optico_espectro", []),
        "teatro_comunicacion_pbr": ("teatro_dialogo_comunicacion", []),
        "energia_renovable_pbr": ("ecosistema_energia_renovable", []),
        "estrategia_ajedrez_pbr": ("tablero_estrategia_ajedrez", []),
        "atomo_molecular_pbr": ("laboratorio_atomo_molecular", []),
        "imprenta_editorial_pbr": ("prensa_imprenta_editorial", []),
        "timon_innovacion_pbr": ("brujula_navegacion_innovacion", []),
        # 24 nuevas obras maestras de catalog/actorMasterpieces.js
        "cimientos_templo_teorico_pbr": ("cimientos_templo_teorico", []),
        "faro_orientador_estudio_pbr": ("faro_orientador_estudio", []),
        "tamiz_filtrado_critico_pbr": ("tamiz_filtrado_critico", []),
        "piramide_fuentes_3niveles_pbr": ("piramide_fuentes_3niveles", []),
        "diagrama_venn_booleano_pbr": ("diagrama_venn_booleano", []),
        "globo_coordenadas_referencial_pbr": ("globo_coordenadas_referencial", []),
        "lentes_macro_micro_pbr": ("lentes_macro_micro", []),
        "reloj_arena_cronologia_pbr": ("reloj_arena_cronologia", []),
        "observatorio_constelacion_citas_pbr": ("observatorio_constelacion_citas", []),
        "espiral_conocimiento_fibonacci_pbr": ("espiral_conocimiento_fibonacci", []),
        "boveda_archivo_clasificador_pbr": ("boveda_archivo_clasificador", []),
        "catapulta_idea_chispa_pbr": ("catapulta_idea_chispa", []),
        "brujula_criterios_seleccion_pbr": ("brujula_criterios_seleccion", []),
        "embudo_delimitacion_espiral_pbr": ("embudo_delimitacion_espiral", []),
        "radar_contexto_organizacional_pbr": ("radar_contexto_organizacional", []),
        "diana_objetivos_precision_pbr": ("diana_objetivos_precision", []),
        "escalera_taxonomia_bloom_pbr": ("escalera_taxonomia_bloom", []),
        "interrogante_motor_preguntas_pbr": ("interrogante_motor_preguntas", []),
        "matriz_congruencia_3d_pbr": ("matriz_congruencia_3d", []),
        "pilares_justificacion_arco_pbr": ("pilares_justificacion_arco", []),
        "taller_mesa_ingenieria_pbr": ("taller_mesa_ingenieria", []),
        "estanteria_referencias_apa_pbr": ("estanteria_referencias_apa", []),
        "pendulo_newton_causal_pbr": ("pendulo_newton_causal", []),
        "orbe_sintesis_cristalino_pbr": ("orbe_sintesis_cristalino", []),
    }

    estilos_coreo = [
        "levitacion_suave",
        "orbita_suave",
        "balanceo_pendular",
        "pulso_respiracion",
        "barrido_panoramico",
        "inclinacion_orbital"
    ]

    # 5. Mutación total de ADN de Originalidad (escenografía, acabado, ritmo cinemático y ángulo de escena)
    prev_adn = adn_previo if isinstance(adn_previo, dict) else {}
    prev_esc = str(prev_adn.get("escenografia_cinetica") or "")
    prev_acab = str(prev_adn.get("acabado_material") or "")
    prev_ritmo = str(prev_adn.get("ritmo_cinematico") or "")
    cnt_esc = {e: (escenografias_usadas or []).count(e) for e in ESCENOGRAFIAS_CINETICAS}
    cnt_acab = {a: (acabados_usados or []).count(a) for a in ACABADOS_AUTOR}

    esc_opts = [e for e in ESCENOGRAFIAS_CINETICAS if not (forzar_cambio and e == prev_esc)]
    esc_opts.sort(key=lambda e: (cnt_esc.get(e, 0), (semilla_base + ESCENOGRAFIAS_CINETICAS.index(e) * 5) % 17))
    escenografia_elegida = esc_opts[int(variante_index) % len(esc_opts)] if esc_opts else ESCENOGRAFIAS_CINETICAS[0]

    acab_opts = [a for a in ACABADOS_AUTOR if not (forzar_cambio and a == prev_acab)]
    acab_opts.sort(key=lambda a: (cnt_acab.get(a, 0), (semilla_base + ACABADOS_AUTOR.index(a) * 7) % 19))
    acabado_elegido = acab_opts[int(variante_index) % len(acab_opts)] if acab_opts else ACABADOS_AUTOR[0]

    ritmo_opts = [r for r in RITMOS_CINEMATICOS if not (forzar_cambio and r == prev_ritmo)]
    ritmo_elegido = ritmo_opts[(semilla_base + int(variante_index) + int(target_index)) % len(ritmo_opts)]
    angulo_escena = round((((semilla_base + int(variante_index) * 11) % 9) - 4) * 0.055, 3)

    adn_originalidad = {
        "firma_unica": f"orig_{(semilla_base + int(variante_index) * 997) % 999999:06d}",
        "escenografia_cinetica": escenografia_elegida,
        "acabado_material": acabado_elegido,
        "ritmo_cinematico": ritmo_elegido,
        "angulo_escena": angulo_escena,
        "es_actualizacion": bool(es_actualizacion),
        "semilla_creativa": int(semilla_base % 1000000)
    }

    prim_tipo, aux_tipos = mapa_actor_primario.get(eid, ("prisma_sintesis", []))
    aux_tipos = list(aux_tipos)

    # Composición dinámica: en internas, variar entre protagonista solo y dúo temático de la misma familia en actualizaciones/variantes
    if not es_portada and not aux_tipos:
        actores_compactos = ("microscopio_optico", "microfono_ondas", "lupa_optica", "prisma_sintesis", "histograma_barras", "balanza_clasica", "telescopio_explorador")
        if prim_tipo in actores_compactos and ((forzar_cambio and (int(variante_index) + (semilla_base % 2)) % 2 == 1) or any(k in t for k in ("experimento", "entrevista", "estadistica", "comparacion"))):
            comp_cand = [c for c in mejor_familia_comps if c != prim_tipo]
            if comp_cand:
                aux_tipos.append(comp_cand[(semilla_base + int(variante_index)) % len(comp_cand)])

    est_opts = [e for e in estilos_coreo if not (forzar_cambio and e == estilo_previo_propio)]
    estilo_mov = est_opts[(int(target_index) + int(variante_index) + (semilla_base % len(est_opts))) % len(est_opts)]

    # SÍNTESIS 3D DESDE CERO: cuando modo_desde_cero=True, ensamblar una escultura 100% inédita desde 0
    # basada en la Idea Principal (nunca repetida en el sistema ni en la sesión).
    plano_desde_cero = None
    if modo_desde_cero:
        plano_desde_cero = sintetizar_plano_desde_cero(
            idea_norm=t,
            semilla=semilla_base + int(target_index) * 313,
            variante_index=int(variante_index),
            target_index=int(target_index),
            planos_usados=planos_usados,
            plano_previo=plano_previo_propio,
        )
        eid = f"desde_cero_{plano_desde_cero['estructura_macro']}_{plano_desde_cero['firma_plano']}"
        obj_principal["tipo"] = eid
        adn_originalidad["modo_desde_cero"] = True
        adn_originalidad["firma_plano"] = plano_desde_cero["firma_plano"]
        actores_lista = [{
            "rol": "principal",
            "tipo": "escultura_desde_cero",
            "plano_desde_cero": plano_desde_cero,
            "pos": [0.0, -0.46, 0.04 if es_portada else 0.0],
            "rotY": angulo_escena if not es_portada else 0.0,
            "scale": 0.80 if es_portada else 1.04,
            "frecuencia": round(1.08 + ((int(target_index) + int(variante_index) + (semilla_base % 3)) % 5) * 0.14, 2),
            "amplitud": 0.04,
            "fase": round((semilla_base % 10) * 0.31, 2)
        }]
    else:
        # Construir coreografia_desde_cero desde el catálogo de 64 actores fijos
        total_actores = 1 if es_portada else (1 + len(aux_tipos[:2]))
        actores_lista = []
        if total_actores == 1:
            actores_lista.append({
                "rol": "principal",
                "tipo": prim_tipo,
                "pos": [0.0, -0.46, 0.04 if es_portada else 0.0],
                "rotY": angulo_escena if not es_portada else 0.0,
                "scale": 0.94 if es_portada else 1.14,
                "frecuencia": round(1.10 + ((int(target_index) + int(variante_index) + (semilla_base % 3)) % 5) * 0.14, 2),
                "amplitud": 0.04,
                "fase": round((semilla_base % 10) * 0.31, 2)
            })
        elif total_actores == 2:
            actores_lista.append({
                "rol": "principal",
                "tipo": prim_tipo,
                "pos": [-0.76, -0.46, 0.04],
                "rotY": 0.22,
                "scale": 0.78,
                "frecuencia": round(1.10 + ((int(target_index) + int(variante_index)) % 5) * 0.14, 2),
                "amplitud": 0.04,
                "fase": 0.0
            })
            actores_lista.append({
                "rol": "complemento_1",
                "tipo": aux_tipos[0],
                "pos": [0.84, -0.46, 0.06],
                "rotY": -0.22,
                "scale": 0.78,
                "frecuencia": 1.32,
                "amplitud": 0.04,
                "fase": 1.1
            })
        else:
            actores_lista.append({
                "rol": "principal",
                "tipo": prim_tipo,
                "pos": [0.0, -0.46, -0.34],
                "rotY": 0.0,
                "scale": 0.76,
                "frecuencia": round(1.10 + ((int(target_index) + int(variante_index)) % 5) * 0.14, 2),
                "amplitud": 0.04,
                "fase": 0.0
            })
            pos_tri = [([-0.94, -0.46, 0.42], 0.28), ([0.94, -0.46, 0.42], -0.28)]
            for i_aux, a_tipo in enumerate(aux_tipos[:2]):
                pos_a, rot_a = pos_tri[i_aux]
                actores_lista.append({
                    "rol": f"complemento_{i_aux + 1}",
                    "tipo": a_tipo,
                    "pos": pos_a,
                    "rotY": rot_a,
                    "scale": 0.62,
                    "frecuencia": round(1.30 + i_aux * 0.22, 2),
                    "amplitud": 0.04,
                    "fase": 1.1 * (i_aux + 1)
                })

    coreografia_desde_cero = {
        "base_tipo": btipo,
        "estilo_movimiento": estilo_mov,
        "velocidad_global": round(0.74 + ((int(target_index) * 7 + int(variante_index) * 3 + (semilla_base % 5)) % 5) * 0.07, 2),
        "actores_3d": actores_lista
    }

    res_json = {
        "es_portada": bool(es_portada),
        "idea_principal": str(idea_principal or vis.get("ideaVisual") or "Representación visual 3D interactiva").strip(),
        "tema_catalogo": tema,
        "escena_unica_id": eid,
        "base_tipo": btipo,
        "iluminacion": ilum_def,
        "objeto_principal": obj_principal,
        "objetos_secundarios": objetos_secundarios if es_portada else [],
        "particulas": "ninguna",
        "micro_movimiento_global": True,
        "coreografia_desde_cero": coreografia_desde_cero,
        "adn_originalidad": adn_originalidad,
        "paleta_visual": list(paleta_colores or vis.get("coloresHex") or ["#38bdf8", "#10b981", "#f5b316"])[:3],
        "variante_index": int(variante_index)
    }
    if plano_desde_cero:
        res_json["plano_desde_cero"] = plano_desde_cero
    return res_json
