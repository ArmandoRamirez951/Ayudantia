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


def construir_json_escena_modular_estricto(
    es_portada: bool,
    idea_principal: str,
    analisis_visual: dict,
    variante_index: int = 0,
    target_index: int = 0,
    paleta_colores: list = None
) -> dict:
    """
    Construye el JSON estricto con el contrato exacto requerido para alimentar
    el catálogo modular Three.js (sceneBuilder.js + catalog/):
    {
      "es_portada": bool,
      "idea_principal": str,
      "tema_catalogo": "estudio_clasico | laboratorio | tecnologia | naturaleza | finanzas | generico",
      "iluminacion": "calida | fria | neutra",
      "objeto_principal": { "tipo": str, "animacion": str, "velocidad": float },
      "objetos_secundarios": [ { "tipo": str, "animacion": str }, ... ],
      "particulas": "polvo_iluminado | vapor | chispas | ninguna",
      "micro_movimiento_global": true
    }
    """
    vis = analisis_visual if isinstance(analisis_visual, dict) else {}
    tema_visual = vis.get("temaVisual", "estudio_clasico")

    if es_portada:
        # Portadas: analizan texto + elementos visuales (default estudio_clasico de escritorio de lectura)
        tema = inferir_tema_catalogo_desde_texto(idea_principal, "estudio_clasico")
    else:
        # Diapositivas internas: priorizar análisis visual + afinidad conceptual si hay contexto sin depender de OCR
        tema = inferir_tema_catalogo_desde_texto(idea_principal, tema_visual) if idea_principal else tema_visual

    # Si el usuario pulsa "Crear otra animación" (variante_index > 0), rotar tema/objeto para variedad real
    orden_temas = ["estudio_clasico", "laboratorio", "finanzas", "tecnologia", "naturaleza", "generico"]
    if variante_index > 0:
        base_idx = orden_temas.index(tema) if tema in orden_temas else 0
        # En variantes 1..2 cambia el objeto principal dentro del tema; en 3+ explora otros temas del catálogo
        if variante_index >= 2:
            tema = orden_temas[(base_idx + variante_index - 1) % len(orden_temas)]

    if tema not in CATALOGO_DEFINICIONES:
        tema = "generico"

    cfg_tema = CATALOGO_DEFINICIONES[tema]
    principales = cfg_tema["objetos_principales"]
    idx_obj = (int(target_index) + int(variante_index)) % len(principales)
    obj_principal = dict(principales[idx_obj])

    # Para portadas con tema estudio_clasico en variante 0, siempre usar el estándar de referencia: libro_abierto
    if es_portada and tema == "estudio_clasico" and variante_index == 0:
        obj_principal = {"tipo": "libro_abierto", "animacion": "hojear_paginas", "velocidad": 0.85}

    # Seleccionar todos los objetos secundarios del tema (para máximo nivel de detalle y vida orgánica)
    pool_sec = list(cfg_tema["secundarios_pool"])
    if variante_index > 0 and len(pool_sec) > 3:
        shift = variante_index % len(pool_sec)
        pool_sec = pool_sec[shift:] + pool_sec[:shift]
    objetos_secundarios = [dict(s) for s in pool_sec[:7]]

    iluminacion = vis.get("iluminacion") or cfg_tema["iluminacion_default"]
    if iluminacion not in ("calida", "fria", "neutra"):
        iluminacion = cfg_tema["iluminacion_default"]
    if es_portada and tema == "estudio_clasico":
        iluminacion = "calida"

    particulas = cfg_tema["particulas_default"]
    if particulas not in ("polvo_iluminado", "vapor", "chispas", "ninguna"):
        particulas = "polvo_iluminado"

    return {
        "es_portada": bool(es_portada),
        "idea_principal": str(idea_principal or vis.get("ideaVisual") or "Representación visual 3D interactiva").strip(),
        "tema_catalogo": tema,
        "iluminacion": iluminacion,
        "objeto_principal": obj_principal,
        "objetos_secundarios": objetos_secundarios,
        "particulas": particulas,
        "micro_movimiento_global": True,
        "paleta_visual": list(paleta_colores or vis.get("coloresHex") or ["#38bdf8", "#10b981", "#f5b316"])[:3],
        "variante_index": int(variante_index)
    }
