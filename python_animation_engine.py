#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
python_animation_engine.py
==============================================================================
Motor Contextual Híbrido de Animaciones 3D/AR y Generación Procedural en Python
para el Sistema de Realidad Virtual (WebAR / MindAR / Three.js / A-Frame) - UABC.

REGLA VISUAL ESTRICTA (PORTADA vs. DIAPOSITIVAS INTERNAS):
- Portada (targetIndex == 0 / primera diapositiva):
  Permite elementos de texto animados (título principal y subtítulo de bienvenida)
  acompañados de su animación de entrada limpia.
- Demás diapositivas (targetIndex > 0 / diapositivas internas):
  CERO TEXTO en la escena AR. Fuerza los campos de texto de la animación a vacío/nulo,
  omite por completo cualquier nodo <a-text>, título, etiqueta, letrero o número
  escrito tanto en la geometría 3D como en las texturas Matplotlib/Pillow. El texto
  extraído de la diapositiva se utiliza exclusivamente como entrada de análisis
  semántico en Python para decidir qué objeto 3D y visualización pura proyectar.
==============================================================================
"""

import os
import re
import sys
import io
import json
import time
import base64
import hashlib
import unicodedata

try:
    from PIL import Image, ImageDraw
    HAS_PILLOW = True
except Exception:
    HAS_PILLOW = False

try:
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    import numpy as np
    HAS_MATPLOTLIB = True
except Exception:
    HAS_MATPLOTLIB = False


BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELOS_AR_DIR = os.path.join(BASE_DIR, "Modelos_AR")
PYTHON_ASSETS_DIR = os.path.join(MODELOS_AR_DIR, "python_assets")
HISTORY_FILE_PATH = os.path.join(MODELOS_AR_DIR, "python_presentation_history.json")
DIAPOSITIVAS_JSON_PATH = os.path.join(BASE_DIR, "diapositivas.json")

os.makedirs(PYTHON_ASSETS_DIR, exist_ok=True)


def normalizar_ascii(texto: str) -> str:
    if not texto:
        return ""
    nfkd = unicodedata.normalize("NFKD", str(texto))
    limpio = "".join(c for c in nfkd if not unicodedata.combining(c))
    limpio = re.sub(r"[^\x20-\x7E\n]", " ", limpio)
    return re.sub(r"[ \t]+", " ", limpio).strip()


def normalizar_minusculas(texto: str) -> str:
    return normalizar_ascii(texto).lower()


def hash_deterministico(texto: str) -> int:
    digest = hashlib.sha256(str(texto or "diapositiva_uabc").encode("utf-8")).hexdigest()
    return int(digest[:8], 16)


def determinar_es_portada(payload: dict) -> bool:
    """
    Determina si la diapositiva corresponde a una portada según la casilla seleccionada
    por el usuario (es_portada / esPortada: true | false), o por defecto si es targetIndex == 0.
    """
    if "es_portada" in payload and payload["es_portada"] is not None:
        val = payload["es_portada"]
        if isinstance(val, str):
            return val.strip().lower() in ("true", "1", "yes", "si")
        return bool(val)

    if "esPortada" in payload and payload["esPortada"] is not None:
        val = payload["esPortada"]
        if isinstance(val, str):
            return val.strip().lower() in ("true", "1", "yes", "si")
        return bool(val)

    if "targetIndex" in payload and payload["targetIndex"] is not None:
        try:
            return int(payload["targetIndex"]) == 0
        except Exception:
            pass

    nombre_diap = normalizar_minusculas(payload.get("nombreDiapositiva") or "")
    id_diap = str(payload.get("id") or "").strip()
    if id_diap == "1" or re.search(r"\b(portada|diapositiva\s*1|lamina\s*1|slide\s*1)\b", nombre_diap):
        return True
    return False


# ==============================================================================
# CATÁLOGO DE DIMENSIONES VISUALES Y ELEMENTOS 3D PROCEDURALES EN PYTHON
# ==============================================================================
PALETAS_CROMATICAS = [
    {
        "id": "pal_cian_esmeralda",
        "nombre": "Cian Cuántico & Esmeralda",
        "primario": "#00f0ff",
        "secundario": "#10b981",
        "acento": "#fbbf24",
        "contraste": "#ec4899",
        "hudBg": "#030712",
        "badgeBg": "#092468"
    },
    {
        "id": "pal_oro_azul_uabc",
        "nombre": "Oro Institucional & Azul UABC",
        "primario": "#f5b316",
        "secundario": "#38bdf8",
        "acento": "#22c55e",
        "contraste": "#a855f7",
        "hudBg": "#061539",
        "badgeBg": "#00843d"
    },
    {
        "id": "pal_purpura_neon",
        "nombre": "Púrpura Cibernético & Cian",
        "primario": "#a855f7",
        "secundario": "#00f0ff",
        "acento": "#f43f5e",
        "contraste": "#fbbf24",
        "hudBg": "#090418",
        "badgeBg": "#3b0764"
    },
    {
        "id": "pal_esmeralda_solar",
        "nombre": "Esmeralda Biomédico & Ámbar Solar",
        "primario": "#10b981",
        "secundario": "#fbbf24",
        "acento": "#38bdf8",
        "contraste": "#f43f5e",
        "hudBg": "#021510",
        "badgeBg": "#065f46"
    },
    {
        "id": "pal_coral_cobalto",
        "nombre": "Coral Energético & Cobalto",
        "primario": "#f43f5e",
        "secundario": "#38bdf8",
        "acento": "#fbbf24",
        "contraste": "#10b981",
        "hudBg": "#160612",
        "badgeBg": "#881337"
    },
    {
        "id": "pal_indigo_aurora",
        "nombre": "Índigo Aurora & Turquesa",
        "primario": "#6366f1",
        "secundario": "#2dd4bf",
        "acento": "#fde047",
        "contraste": "#ec4899",
        "hudBg": "#050b24",
        "badgeBg": "#1e1b4b"
    }
]

DIRECCIONES_ENTRADA = [
    {
        "id": "eje_z_profundidad",
        "etiqueta": "Revelado Multicapa en Eje Z (Profundidad Progresiva)",
        "dx": 0.0, "dy": 0.05, "dz": 0.48,
        "hudAnim": "property: position; from: 0 0.54 0.68; to: 0 0.62 1.02; dir: alternate; dur: 2650; loop: true; easing: easeInOutCubic"
    },
    {
        "id": "cascada_lateral_stagger",
        "etiqueta": "Flujo Direccional Escalonado (Stagger Izquierda -> Derecha)",
        "dx": 0.34, "dy": 0.10, "dz": 0.06,
        "hudAnim": "property: position; from: -0.14 0.58 0.92; to: 0.14 0.64 0.92; dir: alternate; dur: 2850; loop: true; easing: easeInOutSine"
    },
    {
        "id": "ejes_opuestos_alternados",
        "etiqueta": "Entrada Alternada desde Ejes Opuestos con Contraste",
        "dx": -0.32, "dy": -0.14, "dz": 0.10,
        "hudAnim": "property: rotation; from: -3 -5 0; to: 3 5 0; dir: alternate; dur: 3050; loop: true; easing: easeInOutQuad"
    },
    {
        "id": "ascenso_vertical_progresivo",
        "etiqueta": "Elevación Progresiva de Indicadores y Énfasis Numérico",
        "dx": 0.0, "dy": 0.28, "dz": 0.08,
        "hudAnim": "property: position; from: 0 0.44 0.92; to: 0 0.74 0.96; dir: alternate; dur: 2300; loop: true; easing: easeInOutSine"
    },
    {
        "id": "orbita_radial_expansiva",
        "etiqueta": "Despliegue Radial Expansivo alrededor del Marcador",
        "dx": 0.22, "dy": 0.12, "dz": 0.26,
        "hudAnim": "property: scale; from: 0.95 0.95 0.95; to: 1.06 1.06 1.06; dir: alternate; dur: 2500; loop: true; easing: easeInOutCubic"
    }
]

DISPOSICIONES_ESPACIALES = [
    {
        "id": "arco_panoramico",
        "etiqueta": "Arco Panorámico Envolvente",
        "slots": [
            {"pos": [-3.48, 0.78, 0.62], "rot": [0, 24, 0]},
            {"pos": [3.48, 0.78, 0.62], "rot": [0, -24, 0]},
            {"pos": [-1.62, -1.36, 0.94], "rot": [-12, 10, 0]},
            {"pos": [1.62, -1.36, 0.94], "rot": [-12, -10, 0]}
        ],
        "flowY": -0.52,
        "hudPos": [0, 0.58, 0.92]
    },
    {
        "id": "columnas_opuestas_duales",
        "etiqueta": "Torres Gemelas Comparativas en Ejes Opuestos",
        "slots": [
            {"pos": [-3.55, 1.38, 0.72], "rot": [4, 28, 0]},
            {"pos": [3.55, 1.38, 0.72], "rot": [4, -28, 0]},
            {"pos": [-3.55, -0.32, 0.82], "rot": [-6, 28, 0]},
            {"pos": [3.55, -0.32, 0.82], "rot": [-6, -28, 0]}
        ],
        "flowY": -1.28,
        "hudPos": [0, 0.42, 0.95]
    },
    {
        "id": "escalera_diagonal_3d",
        "etiqueta": "Escalera Secuencial Ascendente 3D",
        "slots": [
            {"pos": [-3.52, -0.45, 0.55], "rot": [0, 22, 2]},
            {"pos": [-2.85, 1.42, 0.75], "rot": [4, 18, 0]},
            {"pos": [2.85, 1.42, 0.75], "rot": [4, -18, 0]},
            {"pos": [3.52, -0.45, 0.95], "rot": [0, -22, -2]}
        ],
        "flowY": -0.58,
        "hudPos": [0, 0.52, 0.88]
    },
    {
        "id": "constelacion_multicapa_z",
        "etiqueta": "Profundidad Escalonada en Capas Z",
        "slots": [
            {"pos": [-3.35, 1.15, 0.38], "rot": [6, 20, 0]},
            {"pos": [3.35, 1.15, 1.08], "rot": [6, -20, 0]},
            {"pos": [-1.75, -1.32, 1.18], "rot": [-14, 12, 0]},
            {"pos": [1.75, -1.32, 0.52], "rot": [-14, -12, 0]}
        ],
        "flowY": -0.48,
        "hudPos": [0, 0.62, 0.94]
    },
    {
        "id": "diamante_orbital",
        "etiqueta": "Disposición en Diamante Radial",
        "slots": [
            {"pos": [-3.6, 0.35, 0.78], "rot": [0, 26, 0]},
            {"pos": [3.6, 0.35, 0.78], "rot": [0, -26, 0]},
            {"pos": [0, 2.28, 0.82], "rot": [14, 0, 0]},
            {"pos": [0, -1.48, 0.96], "rot": [-16, 0, 0]}
        ],
        "flowY": -0.55,
        "hudPos": [0, 0.48, 0.90]
    }
]

PATRONES_MOVIMIENTO = [
    {"id": "easeInOutSine", "staggerMs": 260, "durBase": 2100},
    {"id": "easeInOutCubic", "staggerMs": 420, "durBase": 2500},
    {"id": "easeInOutQuad", "staggerMs": 340, "durBase": 1850},
    {"id": "easeOutBack", "staggerMs": 520, "durBase": 2800},
    {"id": "linear", "staggerMs": 300, "durBase": 2300}
]

ARQUETIPOS_ESCENA = [
    {
        "id": "arq_0_lab",
        "indice": 0,
        "nombre": "Variante 1 • Laboratorio Científico Holográfico, Investigador 3D y Torres de Evidencia",
        "descripcion": "Escenario de laboratorio con investigador 3D animado, microscopio láser, doble hélice de ADN y visualización Python-AR.",
        "afinidades": ["ciencia_educacion", "finanzas_metricas"]
    },
    {
        "id": "arq_1_cyber",
        "indice": 1,
        "nombre": "Variante 2 • Centro de Comando Cibernético, Giroscopio Cuántico y Nodos Satelitales",
        "descripcion": "Plataforma radial cibernética con núcleo icosaédrico de triple giroscopio, servidor de telemetría LED y satélites 360°.",
        "afinidades": ["tecnologia_redes_ia", "procesos_operacion"]
    },
    {
        "id": "arq_2_ejecutivo",
        "indice": 2,
        "nombre": "Variante 3 • Escenario Ejecutivo Analítico, Red Global 3D y Balanza Estratégica",
        "descripcion": "Podio institucional con globo terráqueo 3D interconectado, medidores de crecimiento KPI y balanza de precisión.",
        "afinidades": ["finanzas_metricas", "seguridad_normas"]
    },
    {
        "id": "arq_3_aula",
        "indice": 3,
        "nombre": "Variante 4 • Aula Virtual Interactiva, Libro Proyector 3D y Cristales de Conocimiento",
        "descripcion": "Anfiteatro académico con libro 3D gigante que proyecta un haz holográfico y carrusel de cristales geométricos.",
        "afinidades": ["ciencia_educacion", "seguridad_normas"]
    },
    {
        "id": "arq_4_observatorio",
        "indice": 4,
        "nombre": "Variante 5 • Observatorio Cuántico de Métricas, Anillos de Progreso y Contadores 3D",
        "descripcion": "Estación de telemetría cuantitativa con velocímetros circulares 3D, columnas de crecimiento progresivo y cúpula de datos.",
        "afinidades": ["finanzas_metricas", "tecnologia_redes_ia"]
    },
    {
        "id": "arq_5_espiral",
        "indice": 5,
        "nombre": "Variante 6 • Circuito Secuencial en Espiral 3D, Puente de Procesos y Flujo Direccional",
        "descripcion": "Arquitectura de flujo paso a paso con aparición escalonada (stagger), arcos conectores luminosos y turbinas.",
        "afinidades": ["procesos_operacion", "finanzas_metricas"]
    },
    {
        "id": "arq_6_comparativo",
        "indice": 6,
        "nombre": "Variante 7 • Matriz Comparativa Dual en Ejes Opuestos y Hemisferios de Contraste",
        "descripcion": "Escenario dividido en dos alas contrapuestas con entrada alternada desde ejes opuestos y puente de síntesis central.",
        "afinidades": ["seguridad_normas", "ciencia_educacion"]
    },
    {
        "id": "arq_7_multicapa_z",
        "indice": 7,
        "nombre": "Variante 8 • Anfiteatro Holográfico Multicapa en Eje Z y Constelación Conceptual",
        "descripcion": "Composición de profundidad escalonada en el eje Z con portales holográficos concéntricos y red neuronal 3D.",
        "afinidades": ["ciencia_educacion", "tecnologia_redes_ia"]
    }
]

ELEMENTOS_3D_TEMATICOS = [
    {
        "id": "elem_finanzas_barras_flecha",
        "categoriaId": "finanzas_metricas",
        "nombre": "Gráfica de Barras 3D Ascendente y Flecha Tridimensional",
        "subtipo": "barras_flecha"
    },
    {
        "id": "elem_finanzas_anillos_kpi",
        "categoriaId": "finanzas_metricas",
        "nombre": "Anillos Dinámicos de Progreso 3D y Prisma de Crecimiento",
        "subtipo": "anillos_porcentaje"
    },
    {
        "id": "elem_tech_nodos_pulsos",
        "categoriaId": "tecnologia_redes_ia",
        "nombre": "Red de Nodos Interconectados 3D con Pulsos de Energía",
        "subtipo": "nodos_energia"
    },
    {
        "id": "elem_tech_esfera_particulas",
        "categoriaId": "tecnologia_redes_ia",
        "nombre": "Esfera Orbital Cibernética y Flujo de Partículas Dinámicas",
        "subtipo": "esfera_flujo_datos"
    },
    {
        "id": "elem_procesos_engranajes",
        "categoriaId": "procesos_operacion",
        "nombre": "Engranajes 3D Sincronizados Girando en Movimiento",
        "subtipo": "engranajes_sincronizados"
    },
    {
        "id": "elem_procesos_ensamblaje",
        "categoriaId": "procesos_operacion",
        "nombre": "Bloques Geométricos 3D Ensamblándose y Conectores Secuenciales",
        "subtipo": "bloques_ensamblaje"
    },
    {
        "id": "elem_seguridad_escudo_laser",
        "categoriaId": "seguridad_normas",
        "nombre": "Escudo Holográfico 3D con Haz Láser de Escaneo Vertical",
        "subtipo": "escudo_haz_vertical"
    },
    {
        "id": "elem_seguridad_boveda_sello",
        "categoriaId": "seguridad_normas",
        "nombre": "Domo de Protección y Anillos Concéntricos de Seguridad",
        "subtipo": "validador_auditoria"
    },
    {
        "id": "elem_ciencia_atomo_orbital",
        "categoriaId": "ciencia_educacion",
        "nombre": "Estructura Molecular/Atómica 3D en Rotación con Electrones",
        "subtipo": "atomo_molecular"
    },
    {
        "id": "elem_ciencia_capas_z",
        "categoriaId": "ciencia_educacion",
        "nombre": "Ondas Armónicas y Capas Geométricas Desplegables en Eje Z",
        "subtipo": "capas_profundidad_z"
    }
]

ZONAS_ELEMENTO_VISUAL = [
    {
        "id": "zona_corona_superior",
        "etiqueta": "Corona Superior en Relieve 3D sobre el Marcador",
        "pos": [0.0, 2.85, 1.05],
        "rot": [6, 0, 0],
        "escala": [1.18, 1.18, 1.18],
        "panelPythonPos": [0.0, 0.62, 0.92],
        "panelPythonRot": [0, 0, 0]
    },
    {
        "id": "zona_flanco_izquierdo_alto",
        "etiqueta": "Flanco Izquierdo Flotante en Paralelo",
        "pos": [-2.25, 1.65, 1.08],
        "rot": [6, 18, 0],
        "escala": [1.15, 1.15, 1.15],
        "panelPythonPos": [2.25, 1.65, 1.08],
        "panelPythonRot": [6, -18, 0]
    },
    {
        "id": "zona_flanco_derecho_alto",
        "etiqueta": "Flanco Derecho Flotante en Paralelo",
        "pos": [2.25, 1.65, 1.08],
        "rot": [6, -18, 0],
        "escala": [1.15, 1.15, 1.15],
        "panelPythonPos": [-2.25, 1.65, 1.08],
        "panelPythonRot": [6, 18, 0]
    },
    {
        "id": "zona_relieve_frontal_bajo",
        "etiqueta": "Nucleo Central en Relieve Z sobre la Plataforma",
        "pos": [0.0, 0.65, 1.15],
        "rot": [4, 0, 0],
        "escala": [1.22, 1.22, 1.22],
        "panelPythonPos": [0.0, 2.68, 0.96],
        "panelPythonRot": [6, 0, 0]
    }
]


# ==============================================================================
# 1. CLASIFICADOR SEMÁNTICO EN PYTHON
# ==============================================================================
def clasificar_semantica_diapositiva(payload: dict) -> dict:
    nombre_pres = str(payload.get("nombrePresentacion") or "Presentacion").strip()
    nombre_diap = str(payload.get("nombreDiapositiva") or "Diapositiva").strip()
    descripcion = str(payload.get("descripcionConfirmada") or payload.get("analisisSistema") or "").strip()
    texto_total = f"{nombre_pres} {nombre_diap} {descripcion}"
    clean = normalizar_minusculas(texto_total)

    texto_sin_res = re.sub(r"\b\d+\s*[x×]\s*\d+\s*px\b", "", texto_total, flags=re.I)
    texto_sin_res = re.sub(r"\(\d+%\)", "", texto_sin_res)
    hallazgos = re.findall(r"\b\d+(?:[.,]\d+)?%?", texto_sin_res)
    cifras = [c for c in hallazgos if c not in ("1", "2", "3", "4", "5")][:4]

    conceptos_entrada = payload.get("conceptosClave")
    if isinstance(conceptos_entrada, list) and len(conceptos_entrada) >= 2:
        conceptos = [normalizar_ascii(c)[:18] for c in conceptos_entrada if str(c).strip()][:6]
    else:
        stopwords = {
            "para", "como", "este", "esta", "estos", "estas", "sobre", "entre",
            "desde", "hasta", "donde", "cuando", "porque", "unidad", "tema",
            "diapositiva", "presentacion", "clase", "introduccion", "parte",
            "con", "del", "las", "los", "una", "uno", "por", "que", "lamina",
            "captura", "actualizada", "archivo", "datos", "informacion",
            "contenido", "sistema", "analisis", "titulo", "central"
        }
        fuente_limpia = re.sub(r"\bdiapositiva\s*\d*\b", " ", texto_total, flags=re.I)
        palabras = [
            w.capitalize()
            for w in re.findall(r"[a-zA-Z]{4,}", normalizar_ascii(fuente_limpia))
            if w.lower() not in stopwords
        ]
        conceptos = []
        for p in palabras:
            if p.lower() not in [x.lower() for x in conceptos]:
                conceptos.append(p[:18])
            if len(conceptos) >= 6:
                break

    while len(conceptos) < 4:
        defaults = ["Fundamentos", "Analisis", "Evidencia", "Sintesis"]
        cand = defaults[len(conceptos) % len(defaults)]
        if cand not in conceptos:
            conceptos.append(cand)
        else:
            conceptos.append(f"Eje {len(conceptos) + 1}")

    reglas_categorias = [
        {
            "id": "finanzas_metricas",
            "etiqueta": "Finanzas, Métricas y Crecimiento",
            "modoCoreografia": "metricas_datos",
            "etiquetaCoreografia": "Métricas, Barras 3D Ascendentes y Anillos de Progreso",
            "keywords": [
                "finanzas", "financiero", "ventas", "metrica", "metricas", "crecimiento",
                "contabilidad", "contaduria", "costo", "costos", "presupuesto", "balance",
                "activo", "pasivo", "capital", "inversion", "rentabilidad", "ingresos",
                "utilidad", "liquidez", "mercado", "economia", "estadistica", "kpi",
                "porcentaje", "tasa", "grafica", "proyeccion"
            ]
        },
        {
            "id": "tecnologia_redes_ia",
            "etiqueta": "Tecnología, Redes, Nube e Inteligencia Artificial",
            "modoCoreografia": "procesos_secuencias",
            "etiquetaCoreografia": "Red de Nodos Interconectados y Pulsos de Energía",
            "keywords": [
                "tecnologia", "redes", "nube", "cloud", "software", "inteligencia",
                "artificial", "sistema", "sistemas", "programacion", "codigo",
                "algoritmo", "computacion", "informatica", "digital", "servidor",
                "aplicacion", "hardware", "base de datos", "automatizacion",
                "virtual", "realidad", "cibernetico", "plataforma"
            ]
        },
        {
            "id": "procesos_operacion",
            "etiqueta": "Procesos, Operación, Logística e Industria",
            "modoCoreografia": "procesos_secuencias",
            "etiquetaCoreografia": "Engranajes Sincronizados y Conectores Secuenciales",
            "keywords": [
                "proceso", "procesos", "operacion", "operaciones", "logistica",
                "industria", "industrial", "produccion", "cadena", "suministro",
                "manufactura", "flujo", "etapa", "etapas", "paso", "pasos", "ciclo",
                "procedimiento", "implementacion", "ejecucion", "planeacion",
                "organizacion", "administracion", "eficiencia", "ensamblaje"
            ]
        },
        {
            "id": "seguridad_normas",
            "etiqueta": "Seguridad, Normas, Auditoría y Protección",
            "modoCoreografia": "comparativas_listas",
            "etiquetaCoreografia": "Escudo Holográfico 3D con Haz de Escaneo Vertical",
            "keywords": [
                "seguridad", "norma", "normas", "normatividad", "auditoria", "proteccion",
                "control", "calidad", "riesgo", "riesgos", "cumplimiento", "legal",
                "juridico", "fiscal", "impuesto", "regulacion", "privacidad",
                "cifrado", "defensa", "verificacion", "validacion", "certificacion",
                "estandar", "protocolo", "integridad", "etica"
            ]
        },
        {
            "id": "ciencia_educacion",
            "etiqueta": "Ciencia, Educación, Salud y Conceptos Teóricos",
            "modoCoreografia": "conceptos_definiciones",
            "etiquetaCoreografia": "Estructura Orbital Molecular y Ondas Armónicas 3D",
            "keywords": [
                "ciencia", "cientifico", "cientifica", "educacion", "salud", "teoria",
                "teorico", "metodologia", "investigacion", "hipotesis", "experimento",
                "observacion", "laboratorio", "biologia", "medicina", "quimica", "fisica",
                "academico", "universidad", "aprendizaje", "conocimiento", "estudio",
                "epistemologia", "fundamento", "fundamentos", "evidencia", "descubrimiento"
            ]
        }
    ]

    ranking = []
    for r in reglas_categorias:
        score = 0
        for kw in r["keywords"]:
            if kw in clean:
                score += 4 if len(kw) >= 7 else 3
        if r["id"] == "finanzas_metricas" and len(cifras) >= 2:
            score += 6
        ranking.append({**r, "score": score})

    ranking.sort(key=lambda x: x["score"], reverse=True)
    ganador = ranking[0]

    seed = hash_deterministico(texto_total)
    valores_numericos = []
    for idx in range(4):
        if idx < len(cifras):
            num_str = re.sub(r"[^0-9.]", "", cifras[idx].replace(",", "."))
            try:
                val = float(num_str)
                val_norm = max(18.0, min(99.0, val if val <= 100 else (val % 85) + 15))
            except Exception:
                val_norm = float(68 + ((seed >> (idx * 3)) % 28))
        else:
            val_norm = float(64 + (((seed >> idx) * 9 + idx * 11) % 33))
        valores_numericos.append(round(val_norm, 1))

    etiquetas_cifras = [
        cifras[i] if i < len(cifras) else f"{int(valores_numericos[i])}%"
        for i in range(4)
    ]

    return {
        "categoriaId": ganador["id"],
        "etiquetaTema": ganador["etiqueta"],
        "modoCoreografia": ganador["modoCoreografia"],
        "etiquetaCoreografia": ganador["etiquetaCoreografia"],
        "rankingCategorias": [r["id"] for r in ranking],
        "conceptosClave": conceptos[:4],
        "cifrasDetectadas": etiquetas_cifras,
        "valoresNumericos": valores_numericos,
        "seed": seed
    }


# ==============================================================================
# 2. HISTORIAL PERSISTENTE DE PRESENTACIÓN EN PYTHON (ANTI-REPETICIÓN)
# ==============================================================================
def cargar_historial_python() -> list:
    historial = []
    if os.path.exists(HISTORY_FILE_PATH):
        try:
            with open(HISTORY_FILE_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)
                if isinstance(data, list):
                    historial.extend(data)
        except Exception:
            pass

    if os.path.exists(DIAPOSITIVAS_JSON_PATH):
        try:
            with open(DIAPOSITIVAS_JSON_PATH, "r", encoding="utf-8") as f:
                db = json.load(f)
                for item in db.get("diapositivas", []):
                    codigo = str(item.get("codigoAnimacion") or "")
                    id_diapo = str(item.get("id") or item.get("nombreDiapositiva") or "")
                    pres = str(item.get("nombrePresentacion") or "")
                    diap = str(item.get("nombreDiapositiva") or "")
                    m_sig = re.search(r'data-anim-signature="([^"]+)"', codigo)
                    if m_sig:
                        partes = m_sig.group(1).split("|")
                        reg = {
                            "idDiapositiva": id_diapo,
                            "nombrePresentacion": pres,
                            "nombreDiapositiva": diap,
                            "arquetipoId": partes[0] if len(partes) > 0 else "arq_0_lab",
                            "modoCoreografia": partes[1] if len(partes) > 1 else "conceptos_definiciones",
                            "direccionEntrada": partes[2] if len(partes) > 2 else "eje_z_profundidad",
                            "disposicionEspacial": partes[3] if len(partes) > 3 else "arco_panoramico",
                            "patronMovimiento": partes[4] if len(partes) > 4 else "easeInOutSine",
                            "paletaId": partes[5] if len(partes) > 5 else "pal_cian_esmeralda",
                            "elementoVisualId": partes[6] if len(partes) > 6 else "elem_ciencia_atomo_orbital",
                            "zonaElementoId": partes[7] if len(partes) > 7 else "zona_corona_superior",
                            "firma": m_sig.group(1)
                        }
                        idx_exist = next((i for i, h in enumerate(historial) if h.get("idDiapositiva") == id_diapo), -1)
                        if idx_exist >= 0:
                            historial[idx_exist] = reg
                        else:
                            historial.append(reg)
        except Exception:
            pass

    return historial


def guardar_historial_python(historial: list) -> None:
    try:
        os.makedirs(MODELOS_AR_DIR, exist_ok=True)
        with open(HISTORY_FILE_PATH, "w", encoding="utf-8") as f:
            json.dump(historial[-80:], f, indent=2, ensure_ascii=False)
    except Exception:
        pass


def seleccionar_combinacion_unica_python(payload: dict, semantica: dict, offset_variante: int = 0) -> dict:
    historial = cargar_historial_python()
    nombre_pres = str(payload.get("nombrePresentacion") or "Presentacion").strip()
    nombre_diap = str(payload.get("nombreDiapositiva") or "Diapositiva").strip()
    id_actual = str(payload.get("id") or f"{nombre_pres}__{nombre_diap}")
    seed = semantica["seed"]
    cat_id = semantica["categoriaId"]

    hist_pres = [
        h for h in historial
        if h.get("idDiapositiva") != id_actual and normalizar_minusculas(h.get("nombrePresentacion", "")) == normalizar_minusculas(nombre_pres)
    ]
    hist_global = [h for h in historial if h.get("idDiapositiva") != id_actual]
    ultima = hist_pres[-1] if hist_pres else (hist_global[-1] if hist_global else None)

    usados_elem = {h.get("elementoVisualId") for h in hist_pres}
    usados_pal = {h.get("paletaId") for h in hist_pres}
    usados_dir = {h.get("direccionEntrada") for h in hist_pres}
    usados_disp = {h.get("disposicionEspacial") for h in hist_pres}
    usados_arq = {h.get("arquetipoId") for h in hist_pres}
    usados_zona = {h.get("zonaElementoId") for h in hist_pres}

    # 1. Elemento 3D temático (bloqueo estricto contra repetición consecutiva)
    cand_elem = []
    for idx, el in enumerate(ELEMENTOS_3D_TEMATICOS):
        sc = 0
        if el["categoriaId"] == cat_id:
            sc += 70
        elif cat_id in semantica["rankingCategorias"] and el["categoriaId"] == semantica["rankingCategorias"][1]:
            sc += 25
        if el["id"] not in usados_elem:
            sc += 40
        if ultima and ultima.get("elementoVisualId") == el["id"]:
            sc -= 300
        sc += ((seed >> 3) + idx * 17) % 19
        cand_elem.append((sc, el))
    cand_elem.sort(key=lambda x: x[0], reverse=True)
    elemento_elegido = cand_elem[offset_variante % len(cand_elem)][1]

    # 2. Arquetipo Escénico 3D
    cand_arq = []
    for idx, arq in enumerate(ARQUETIPOS_ESCENA):
        sc = 0
        if cat_id in arq["afinidades"]:
            sc += 35
        if arq["id"] not in usados_arq:
            sc += 45
        if ultima and ultima.get("arquetipoId") == arq["id"]:
            sc -= 300
        sc += ((seed >> 5) + idx * 13) % 17
        cand_arq.append((sc, arq))
    cand_arq.sort(key=lambda x: x[0], reverse=True)
    arquetipo_elegido = cand_arq[offset_variante % len(cand_arq)][1]

    # 3. Paleta de colores
    cand_pal = []
    for idx, pal in enumerate(PALETAS_CROMATICAS):
        sc = 0
        if pal["id"] not in usados_pal:
            sc += 45
        if ultima and ultima.get("paletaId") == pal["id"]:
            sc -= 300
        sc += ((seed >> 7) + idx * 11) % 15
        cand_pal.append((sc, pal))
    cand_pal.sort(key=lambda x: x[0], reverse=True)
    paleta_elegida = cand_pal[offset_variante % len(cand_pal)][1]

    # 4. Dirección de entrada
    cand_dir = []
    for idx, d in enumerate(DIRECCIONES_ENTRADA):
        sc = 0
        if d["id"] not in usados_dir:
            sc += 40
        if ultima and ultima.get("direccionEntrada") == d["id"]:
            sc -= 300
        sc += ((seed >> 9) + idx * 7) % 13
        cand_dir.append((sc, d))
    cand_dir.sort(key=lambda x: x[0], reverse=True)
    direccion_elegida = cand_dir[offset_variante % len(cand_dir)][1]

    # 5. Disposición espacial
    cand_disp = []
    for idx, dp in enumerate(DISPOSICIONES_ESPACIALES):
        sc = 0
        if dp["id"] not in usados_disp:
            sc += 40
        if ultima and ultima.get("disposicionEspacial") == dp["id"]:
            sc -= 300
        sc += ((seed >> 11) + idx * 9) % 13
        cand_disp.append((sc, dp))
    cand_disp.sort(key=lambda x: x[0], reverse=True)
    disposicion_elegida = cand_disp[offset_variante % len(cand_disp)][1]

    # 6. Patrón de movimiento (easing/stagger)
    cand_pat = [
        p for p in PATRONES_MOVIMIENTO
        if not ultima or ultima.get("patronMovimiento") != p["id"]
    ] or PATRONES_MOVIMIENTO
    patron_elegido = cand_pat[((seed >> 13) + offset_variante) % len(cand_pat)]

    # 7. Zona espacial equilibrada para el objeto 3D y la textura Python
    cand_zona = []
    for idx, zn in enumerate(ZONAS_ELEMENTO_VISUAL):
        sc = 0
        if zn["id"] not in usados_zona:
            sc += 35
        if ultima and ultima.get("zonaElementoId") == zn["id"]:
            sc -= 250
        sc += ((seed >> 15) + idx * 5) % 11
        cand_zona.append((sc, zn))
    cand_zona.sort(key=lambda x: x[0], reverse=True)
    zona_elegida = cand_zona[offset_variante % len(cand_zona)][1]

    firma = (
        f"{arquetipo_elegido['id']}|{semantica['modoCoreografia']}|"
        f"{direccion_elegida['id']}|{disposicion_elegida['id']}|"
        f"{patron_elegido['id']}|{paleta_elegida['id']}|"
        f"{elemento_elegido['id']}|{zona_elegida['id']}"
    )

    nuevo_reg = {
        "idDiapositiva": id_actual,
        "nombrePresentacion": nombre_pres,
        "nombreDiapositiva": nombre_diap,
        "targetIndex": payload.get("targetIndex", 0),
        "arquetipoId": arquetipo_elegido["id"],
        "modoCoreografia": semantica["modoCoreografia"],
        "direccionEntrada": direccion_elegida["id"],
        "disposicionEspacial": disposicion_elegida["id"],
        "patronMovimiento": patron_elegido["id"],
        "paletaId": paleta_elegida["id"],
        "elementoVisualId": elemento_elegido["id"],
        "zonaElementoId": zona_elegida["id"],
        "firma": firma,
        "timestamp": int(time.time())
    }

    idx_exist = next((i for i, h in enumerate(historial) if h.get("idDiapositiva") == id_actual), -1)
    if idx_exist >= 0:
        historial[idx_exist] = nuevo_reg
    else:
        historial.append(nuevo_reg)
    guardar_historial_python(historial)

    return {
        "arquetipo": arquetipo_elegido,
        "elementoVisual": elemento_elegido,
        "paleta": paleta_elegida,
        "direccion": direccion_elegida,
        "disposicion": disposicion_elegida,
        "patron": patron_elegida_val(patron_elegido),
        "zona": zona_elegida,
        "firma": firma
    }


def patron_elegida_val(p):
    return p


# ==============================================================================
# 3. GENERADOR DE TEXTURAS Y GRÁFICAS HOLOGRÁFICAS CON PYTHON (100% CERO TEXTO)
# ==============================================================================
def generar_textura_holografica_python(payload: dict, semantica: dict, combinacion: dict, es_portada: bool) -> dict:
    """
    Genera una visualización gráfica PNG de alta resolución usando Matplotlib / Pillow
    SIN NINGÚN TEXTO, LETRA NI NÚMERO (100% formas, barras, nodos, radar u ondas puras)
    para que en las diapositivas internas jamás aparezca texto pintado en la textura.
    """
    nombre_pres = normalizar_ascii(payload.get("nombrePresentacion") or "Presentacion")
    nombre_diap = normalizar_ascii(payload.get("nombreDiapositiva") or "Diapositiva")
    slug = re.sub(r"[^a-zA-Z0-9_-]+", "_", f"{nombre_pres}_{nombre_diap}").strip("_")
    pal = combinacion["paleta"]
    cat_id = semantica["categoriaId"]
    valores = semantica["valoresNumericos"]

    filename = f"py_holo_{slug}_{combinacion['paleta']['id']}.png"
    abs_path = os.path.join(PYTHON_ASSETS_DIR, filename)
    rel_path = f"Modelos_AR/python_assets/{filename}"

    png_bytes = None

    if HAS_MATPLOTLIB:
        try:
            fig = plt.figure(figsize=(5.0, 3.0), dpi=130)
            fig.patch.set_facecolor(pal["hudBg"])
            fig.patch.set_alpha(0.90)
            ax = fig.add_subplot(111)
            ax.set_facecolor(pal["hudBg"])

            colores = [pal["primario"], pal["acento"], pal["secundario"], pal["contraste"]]

            if cat_id == "finanzas_metricas":
                # Gráfica visual pura de barras ascendentes + curva luminosa (CERO TEXTO / CERO NÚMEROS)
                x = np.arange(len(valores))
                ax.bar(x, valores, color=colores, width=0.52, edgecolor="#ffffff", linewidth=1.5, alpha=0.92)
                ax.plot(x, [v + 8 for v in valores], color="#ffffff", marker="o", markersize=8, linewidth=2.6, linestyle="-")
                ax.scatter(x, [v + 8 for v in valores], s=140, c=colores, edgecolors="#ffffff", linewidths=1.8, zorder=5)
                ax.set_ylim(0, 118)
                ax.set_xticks([])
                ax.set_yticks([])

            elif cat_id == "tecnologia_redes_ia":
                # Topología de Red Neuronal / Nodos de IA (CERO TEXTO)
                angulos = np.linspace(0, 2 * np.pi, 7, endpoint=False)
                nx = np.cos(angulos) * 0.82
                ny = np.sin(angulos) * 0.72
                for i in range(len(nx)):
                    for j in range(i + 1, len(nx)):
                        ax.plot([nx[i], nx[j]], [ny[i], ny[j]], color=pal["primario"], alpha=0.38, linewidth=1.4)
                    ax.plot([0, nx[i]], [0, ny[i]], color=pal["acento"], alpha=0.82, linewidth=2.0)
                ax.scatter(nx, ny, s=310, c=[colores[i % 4] for i in range(len(nx))], edgecolors="#ffffff", linewidths=1.8, zorder=4)
                ax.scatter([0], [0], s=520, c=pal["primario"], edgecolors="#ffffff", linewidths=2.4, zorder=5)
                ax.set_xlim(-1.15, 1.15)
                ax.set_ylim(-1.05, 1.05)
                ax.axis("off")

            elif cat_id == "procesos_operacion":
                # Diagrama geométrico de bloques de proceso escalonados y curva de flujo (CERO TEXTO)
                y = np.arange(len(valores))
                ax.barh(y, valores, color=colores, height=0.52, edgecolor="#ffffff", linewidth=1.4, alpha=0.92)
                ax.plot(valores, y, color="#ffffff", marker="D", markersize=7, linewidth=2.2)
                ax.set_xlim(0, 115)
                ax.set_xticks([])
                ax.set_yticks([])

            elif cat_id == "seguridad_normas":
                # Radar / Escáner polar geométrico de anillos concéntricos sin etiquetas (CERO TEXTO)
                fig.clf()
                ax = fig.add_subplot(111, polar=True)
                ax.set_facecolor(pal["hudBg"])
                ang = np.linspace(0, 2 * np.pi, len(valores), endpoint=False).tolist()
                vals_cerrados = valores + [valores[0]]
                ang_cerrados = ang + [ang[0]]
                ax.plot(ang_cerrados, vals_cerrados, color=pal["primario"], linewidth=2.6, marker="o", markersize=7)
                ax.fill(ang_cerrados, vals_cerrados, color=pal["secundario"], alpha=0.38)
                ax.set_xticks([])
                ax.set_yticks([25, 50, 75, 100])
                ax.set_yticklabels([])
                ax.grid(color=pal["acento"], alpha=0.45, linewidth=1.2)

            else:
                # Ciencia / Educación / Teoría: Ondas armónicas interferentes puras (CERO TEXTO)
                t_arr = np.linspace(0, 4 * np.pi, 180)
                y1 = np.sin(t_arr) * (valores[0] / 100.0)
                y2 = np.cos(t_arr * 0.85) * (valores[1] / 100.0)
                y3 = np.sin(t_arr * 0.5 + 1.2) * (valores[2] / 110.0)
                ax.plot(t_arr, y1, color=pal["primario"], linewidth=2.8)
                ax.plot(t_arr, y2, color=pal["acento"], linewidth=2.2, linestyle="--")
                ax.plot(t_arr, y3, color=pal["contraste"], linewidth=2.0)
                ax.fill_between(t_arr, y1, y2, color=pal["secundario"], alpha=0.24)
                ax.set_xticks([])
                ax.set_yticks([])

            for spine in ax.spines.values():
                spine.set_color(pal["primario"])
                spine.set_linewidth(1.6)
            ax.tick_params(bottom=False, left=False, labelbottom=False, labelleft=False)

            plt.tight_layout()
            buf = io.BytesIO()
            fig.savefig(buf, format="png", facecolor=fig.get_facecolor(), edgecolor="none")
            plt.close(fig)
            png_bytes = buf.getvalue()
        except Exception:
            png_bytes = None

    if png_bytes is None and HAS_PILLOW:
        try:
            img = Image.new("RGBA", (640, 380), (6, 21, 57, 235))
            draw = ImageDraw.Draw(img)
            draw.rectangle([6, 6, 633, 373], outline=pal["primario"], width=4)
            for idx in range(4):
                val = int(valores[idx])
                y_top = 45 + idx * 80
                draw.rectangle([36, y_top, 36 + int(val * 5.2), y_top + 48], fill=pal["secundario"], outline=pal["acento"], width=3)
            buf = io.BytesIO()
            img.save(buf, format="PNG")
            png_bytes = buf.getvalue()
        except Exception:
            png_bytes = None

    data_uri = ""
    if png_bytes:
        try:
            with open(abs_path, "wb") as f:
                f.write(png_bytes)
            b64 = base64.b64encode(png_bytes).decode("ascii")
            data_uri = f"data:image/png;base64,{b64}"
        except Exception:
            pass

    return {
        "generadoCon": "matplotlib+pillow" if HAS_MATPLOTLIB else ("pillow" if HAS_PILLOW else "procedural_svg"),
        "archivoRelativo": rel_path,
        "dataUri": data_uri
    }


# ==============================================================================
# 4. ENSAMBLADOR DE ELEMENTOS 3D PUROS (SIN TEXTO EN DIAPOSITIVAS INTERNAS)
# ==============================================================================
def construir_elemento_3d_tematico_html(semantica: dict, combinacion: dict, es_portada: bool) -> str:
    """
    Construye el objeto 3D procedural temático referente al contenido de la lámina.
    Si es_portada es False (targetIndex > 0), NO incluye absolutamente ningún <a-text>.
    """
    pal = combinacion["paleta"]
    patron = combinacion["patron"]
    elem = combinacion["elementoVisual"]
    zona = combinacion["zona"]
    zx, zy, zz = zona["pos"]
    rx, ry, rz = zona["rot"]
    sx, sy, sz = zona["escala"]
    uid_elem = f"py_elem_{elem['id']}_{(semantica['seed'] % 9000) + 1000}"

    sub = elem["subtipo"]
    if sub == "barras_flecha":
        geom = f"""
        <a-box width="2.05" height="0.07" depth="0.5" position="0 -0.42 0" material="color: {pal['badgeBg']}; emissive: {pal['primario']}; emissiveIntensity: 0.7"></a-box>
        <a-box width="0.26" height="0.46" depth="0.24" position="-0.64 -0.18 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 0.95"
            animation="property: scale; from: 1 0.25 1; to: 1 1.18 1; dir: alternate; dur: {patron['durBase']}; delay: 0; loop: true; easing: {patron['id']}"></a-box>
        <a-box width="0.26" height="0.68" depth="0.24" position="-0.21 -0.08 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.05"
            animation="property: scale; from: 1 0.3 1; to: 1 1.24 1; dir: alternate; dur: {patron['durBase']}; delay: 240; loop: true; easing: {patron['id']}"></a-box>
        <a-box width="0.26" height="0.88" depth="0.24" position="0.21 0.03 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.15"
            animation="property: scale; from: 1 0.35 1; to: 1 1.28 1; dir: alternate; dur: {patron['durBase']}; delay: 480; loop: true; easing: {patron['id']}"></a-box>
        <a-box width="0.26" height="1.12" depth="0.24" position="0.64 0.14 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.25"
            animation="property: scale; from: 1 0.4 1; to: 1 1.34 1; dir: alternate; dur: {patron['durBase']}; delay: 720; loop: true; easing: {patron['id']}"></a-box>
        <a-entity position="0 0.36 0.2" rotation="0 0 28"
            animation="property: position; from: -0.16 0.22 0.2; to: 0.2 0.5 0.26; dir: alternate; dur: 1550; loop: true; easing: easeInOutSine">
            <a-cylinder radius="0.042" height="1.52" rotation="0 0 -90" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.4"></a-cylinder>
            <a-cone radius-bottom="0.13" radius-top="0" height="0.28" position="0.8 0 0" rotation="0 0 -90" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.5"></a-cone>
        </a-entity>"""
    elif sub == "anillos_porcentaje":
        geom = f"""
        <a-torus radius="0.64" radius-tubular="0.046" arc="295" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.35"
            animation="property: rotation; to: 0 0 360; dur: 5200; loop: true; easing: linear"></a-torus>
        <a-torus radius="0.46" radius-tubular="0.038" arc="235" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.25"
            animation="property: rotation; to: 0 0 -360; dur: 3900; loop: true; easing: linear"></a-torus>
        <a-torus radius="0.3" radius-tubular="0.028" arc="180" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.2"
            animation="property: rotation; to: 360 0 0; dur: 4500; loop: true; easing: linear"></a-torus>
        <a-octahedron radius="0.2" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.4"
            animation="property: scale; from: 0.82 0.82 0.82; to: 1.26 1.26 1.26; dir: alternate; dur: 1300; loop: true"></a-octahedron>"""
    elif sub == "nodos_energia":
        geom = f"""
        <a-icosahedron radius="0.3" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.4"
            animation="property: rotation; to: 360 360 0; dur: 5200; loop: true; easing: linear"></a-icosahedron>
        <a-cylinder radius="0.02" height="1.42" rotation="0 0 60" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.1"></a-cylinder>
        <a-cylinder radius="0.02" height="1.42" rotation="0 0 -60" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.1"></a-cylinder>
        <a-cylinder radius="0.02" height="1.42" rotation="0 0 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.1"></a-cylinder>
        <a-sphere radius="0.13" position="-0.62 0.36 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.4"></a-sphere>
        <a-sphere radius="0.13" position="0.62 0.36 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.4"></a-sphere>
        <a-sphere radius="0.13" position="-0.62 -0.36 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.4"></a-sphere>
        <a-sphere radius="0.13" position="0.62 -0.36 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.4"></a-sphere>
        <a-sphere radius="0.08" position="0 0 0.08" material="color: #ffffff; emissive: {pal['primario']}; emissiveIntensity: 1.8"
            animation="property: position; from: -0.62 -0.36 0.08; to: 0.62 0.36 0.08; dir: alternate; dur: 950; loop: true; easing: easeInOutSine"></a-sphere>
        <a-sphere radius="0.08" position="0 0 0.08" material="color: #ffffff; emissive: {pal['acento']}; emissiveIntensity: 1.8"
            animation="property: position; from: -0.62 0.36 0.08; to: 0.62 -0.36 0.08; dir: alternate; dur: 1100; delay: 280; loop: true; easing: easeInOutSine"></a-sphere>"""
    elif sub == "esfera_flujo_datos":
        geom = f"""
        <a-sphere radius="0.54" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.15; wireframe: true"
            animation="property: rotation; to: 0 360 360; dur: 7200; loop: true; easing: linear"></a-sphere>
        <a-torus radius="0.7" radius-tubular="0.02" rotation="55 25 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.3"
            animation="property: rotation; to: 415 385 0; dur: 4600; loop: true; easing: linear"></a-torus>
        <a-entity animation="property: rotation; to: 0 -360 0; dur: 3100; loop: true; easing: linear">
            <a-box width="0.12" height="0.12" depth="0.12" position="0.72 0.14 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.5"></a-box>
            <a-box width="0.12" height="0.12" depth="0.12" position="-0.72 -0.14 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.5"></a-box>
            <a-box width="0.12" height="0.12" depth="0.12" position="0 0.16 0.72" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.5"></a-box>
        </a-entity>"""
    elif sub == "engranajes_sincronizados":
        geom = f"""
        <a-entity position="-0.4 0.05 0" animation="property: rotation; to: 0 0 -360; dur: 5000; loop: true; easing: linear">
            <a-torus radius="0.36" radius-tubular="0.07" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.2"></a-torus>
            <a-box width="0.9" height="0.12" depth="0.1" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.1"></a-box>
            <a-box width="0.12" height="0.9" depth="0.1" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.1"></a-box>
            <a-box width="0.9" height="0.12" depth="0.1" rotation="0 0 45" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.1"></a-box>
            <a-box width="0.9" height="0.12" depth="0.1" rotation="0 0 -45" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.1"></a-box>
        </a-entity>
        <a-entity position="0.41 -0.08 0" animation="property: rotation; to: 0 0 360; dur: 5000; loop: true; easing: linear">
            <a-torus radius="0.3" radius-tubular="0.06" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.25"></a-torus>
            <a-box width="0.76" height="0.1" depth="0.09" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.1"></a-box>
            <a-box width="0.1" height="0.76" depth="0.09" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.1"></a-box>
            <a-box width="0.76" height="0.1" depth="0.09" rotation="0 0 45" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.1"></a-box>
            <a-box width="0.76" height="0.1" depth="0.09" rotation="0 0 -45" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.1"></a-box>
        </a-entity>"""
    elif sub == "bloques_ensamblaje":
        geom = f"""
        <a-box width="0.4" height="0.34" depth="0.3" position="-0.58 0 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.15"
            animation="property: position; from: -0.86 0 0; to: -0.44 0 0; dir: alternate; dur: 1350; loop: true; easing: easeInOutCubic"></a-box>
        <a-box width="0.4" height="0.34" depth="0.3" position="0 0.1 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.2"
            animation="property: position; from: 0 0.4 0; to: 0 0 0; dir: alternate; dur: 1350; delay: 220; loop: true; easing: easeInOutCubic"></a-box>
        <a-box width="0.4" height="0.34" depth="0.3" position="0.58 0 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.15"
            animation="property: position; from: 0.86 0 0; to: 0.44 0 0; dir: alternate; dur: 1350; delay: 440; loop: true; easing: easeInOutCubic"></a-box>
        <a-cylinder radius="0.03" height="1.75" rotation="0 0 90" position="0 -0.28 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.3"></a-cylinder>"""
    elif sub == "escudo_haz_vertical":
        geom = f"""
        <a-cylinder radius="0.56" height="0.09" segments-radial="6" rotation="90 0 0"
            material="color: {pal['badgeBg']}; emissive: {pal['primario']}; emissiveIntensity: 0.85; opacity: 0.88; transparent: true"></a-cylinder>
        <a-torus radius="0.58" radius-tubular="0.036" segments-tubular="6"
            material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.4"></a-torus>
        <a-octahedron radius="0.24" position="0 0 0.08" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.3"
            animation="property: rotation; to: 0 360 0; dur: 4400; loop: true; easing: linear"></a-octahedron>
        <a-box width="1.24" height="0.05" depth="0.18" position="0 0.44 0.1"
            material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.8; opacity: 0.92; transparent: true"
            animation="property: position; from: 0 -0.46 0.1; to: 0 0.46 0.1; dir: alternate; dur: 1450; loop: true; easing: easeInOutSine"></a-box>"""
    elif sub == "validador_auditoria":
        geom = f"""
        <a-dodecahedron radius="0.5" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.15; wireframe: true"
            animation="property: rotation; to: 360 -360 0; dur: 7000; loop: true; easing: linear"></a-dodecahedron>
        <a-ring radius-inner="0.58" radius-outer="0.68" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.35; side: double"
            animation="property: scale; from: 0.9 0.9 0.9; to: 1.14 1.14 1.14; dir: alternate; dur: 1500; loop: true"></a-ring>
        <a-box width="0.2" height="0.065" depth="0.065" position="-0.09 -0.04 0.12" rotation="0 0 -38" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.5"></a-box>
        <a-box width="0.36" height="0.065" depth="0.065" position="0.11 0.04 0.12" rotation="0 0 46" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.5"></a-box>"""
    elif sub == "capas_profundidad_z":
        geom = f"""
        <a-ring radius-inner="0.38" radius-outer="0.58" position="0 0 -0.24"
            material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.1; opacity: 0.8; transparent: true; side: double"
            animation="property: position; from: 0 0 -0.36; to: 0 0.08 -0.14; dir: alternate; dur: 1900; delay: 0; loop: true; easing: easeInOutCubic"></a-ring>
        <a-ring radius-inner="0.28" radius-outer="0.46" position="0 0 0.0"
            material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.2; opacity: 0.85; transparent: true; side: double"
            animation="property: position; from: 0 0 -0.06; to: 0 0 0.14; dir: alternate; dur: 1900; delay: 240; loop: true; easing: easeInOutCubic"></a-ring>
        <a-octahedron radius="0.22" position="0 0 0.24"
            material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.4"
            animation="property: rotation; to: 360 360 0; dur: 4800; loop: true; easing: linear"></a-octahedron>"""
    else:
        geom = f"""
        <a-sphere radius="0.23" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.45"
            animation="property: scale; from: 0.9 0.9 0.9; to: 1.2 1.2 1.2; dir: alternate; dur: 1350; loop: true"></a-sphere>
        <a-entity rotation="35 20 0" animation="property: rotation; to: 35 380 360; dur: 4200; loop: true; easing: linear">
            <a-torus radius="0.62" radius-tubular="0.018" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.25"></a-torus>
            <a-sphere radius="0.08" position="0.62 0 0" material="color: #ffffff; emissive: {pal['primario']}; emissiveIntensity: 1.7"></a-sphere>
        </a-entity>
        <a-entity rotation="-35 -20 60" animation="property: rotation; to: -35 -380 420; dur: 4800; loop: true; easing: linear">
            <a-torus radius="0.62" radius-tubular="0.018" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.25"></a-torus>
            <a-sphere radius="0.08" position="-0.62 0 0" material="color: #ffffff; emissive: {pal['secundario']}; emissiveIntensity: 1.7"></a-sphere>
        </a-entity>"""

    return f"""
    <!-- ELEMENTO 3D TEMÁTICO GENERADO POR PYTHON ({elem['nombre']}) -->
    <a-entity id="{uid_elem}" class="ar-thematic-visual-element"
        data-python-generated="true"
        data-visual-element="{elem['id']}"
        data-visual-category="{elem['categoriaId']}"
        data-visual-zone="{zona['id']}"
        position="{zx} {zy} {zz}"
        rotation="{rx} {ry} {rz}"
        scale="{sx} {sy} {sz}"
        animation="property: position; from: {zx} {round(zy - 0.1, 2)} {zz}; to: {zx} {round(zy + 0.14, 2)} {round(zz + 0.08, 2)}; dir: alternate; dur: 2250; loop: true; easing: easeInOutSine">
        {geom}
    </a-entity>"""


def construir_panel_holografico_python_html(recurso_python: dict, combinacion: dict, semantica: dict, es_portada: bool) -> str:
    """
    Construye el panel holográfico con la visualización Matplotlib/Pillow generada por Python.
    En diapositivas internas (es_portada == False) NO contiene ninguna etiqueta <a-text>.
    """
    src_img = recurso_python.get("archivoRelativo") or recurso_python.get("dataUri") or ""
    if not src_img:
        return ""
    pal = combinacion["paleta"]
    zona = combinacion["zona"]
    px, py, pz = zona["panelPythonPos"]
    prx, pry, prz = zona["panelPythonRot"]

    return f"""
    <!-- HOLOGRAMA VISUAL CIENTÍFICO PURO RENDERIZADO POR PYTHON (Cero Texto) -->
    <a-entity id="python_holo_chart_{semantica['seed'] % 9999}" class="ar-python-hologram-panel"
        position="{px} {py} {pz}" rotation="{prx} {pry} {prz}"
        animation="property: position; from: {px} {round(py - 0.08, 2)} {pz}; to: {px} {round(py + 0.12, 2)} {round(pz + 0.06, 2)}; dir: alternate; dur: 2450; loop: true; easing: easeInOutSine">
        <a-plane width="2.24" height="1.38" position="0 0 -0.02"
            material="color: {pal['hudBg']}; opacity: 0.9; transparent: true; side: double"></a-plane>
        <a-box width="2.28" height="0.038" depth="0.03" position="0 0.69 0"
            material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.35"></a-box>
        <a-box width="2.28" height="0.038" depth="0.03" position="0 -0.69 0"
            material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.2"></a-box>
        <a-image src="{src_img}" width="2.14" height="1.24" position="0 0 0.015"></a-image>
    </a-entity>"""


def procesar_diapositiva_en_python(payload: dict) -> dict:
    """
    Punto de entrada principal del motor Python:
    - Si es_portada (targetIndex == 0): habilita textoAnimado (título principal y subtítulo de bienvenida).
    - Si NO es portada (targetIndex > 0): fuerza textoAnimado = None, mostrarTextoEnAR = False y genera
      exclusivamente objetos 3D y gráficos procedurales sin una sola letra ni etiqueta de texto.
    """
    offset = int(payload.get("varianteIndex") or 0)
    es_portada = determinar_es_portada(payload)
    target_index = int(payload.get("targetIndex") or 0)

    semantica = clasificar_semantica_diapositiva(payload)
    combinacion = seleccionar_combinacion_unica_python(payload, semantica, offset)
    recurso_python = generar_textura_holografica_python(payload, semantica, combinacion, es_portada)

    elemento_3d_html = construir_elemento_3d_tematico_html(semantica, combinacion, es_portada)
    panel_python_html = construir_panel_holografico_python_html(recurso_python, combinacion, semantica, es_portada)

    if es_portada:
        nombre_pres = normalizar_ascii(payload.get("nombrePresentacion") or "Presentacion Interactiva")
        nombre_diap = normalizar_ascii(payload.get("nombreDiapositiva") or "Portada")
        texto_animado = {
            "tituloPrincipal": f"Bienvenidos a {nombre_pres}",
            "subtituloBienvenida": "  |  ".join(semantica["conceptosClave"][:4]),
            "insigniaPortada": f"{nombre_diap.upper()} - {nombre_pres.upper()}"[:36]
        }
    else:
        # REGLA ESTRICTA DE CERO TEXTO CUANDO es_portada == False
        texto_animado = None

    coreografia_json = {
        "motor": "PythonHybridWebAR_v2_ZeroTextInternal",
        "targetIndex": target_index,
        "es_portada": es_portada,
        "esPortada": es_portada,
        "mostrarTextoEnAR": es_portada,
        "textoAnimado": texto_animado,
        "categoriaTematica": semantica["categoriaId"],
        "etiquetaTema": semantica["etiquetaTema"],
        "modoCoreografia": semantica["modoCoreografia"],
        "etiquetaCoreografia": semantica["etiquetaCoreografia"],
        "conceptosClave": semantica["conceptosClave"],
        "cifrasDetectadas": semantica["cifrasDetectadas"],
        "valoresNumericos": semantica["valoresNumericos"],
        "arquetipoId": combinacion["arquetipo"]["id"],
        "arquetipoIndice": combinacion["arquetipo"]["indice"],
        "arquetipoNombre": combinacion["arquetipo"]["nombre"],
        "elementoVisualId": combinacion["elementoVisual"]["id"],
        "elementoVisualNombre": combinacion["elementoVisual"]["nombre"],
        "zonaElementoId": combinacion["zona"]["id"],
        "zonaElementoEtiqueta": combinacion["zona"]["etiqueta"],
        "paleta": combinacion["paleta"],
        "direccionEntrada": combinacion["direccion"]["id"],
        "direccionEtiqueta": combinacion["direccion"]["etiqueta"],
        "disposicionEspacial": combinacion["disposicion"]["id"],
        "disposicionEtiqueta": combinacion["disposicion"]["etiqueta"],
        "patronMovimiento": combinacion["patron"]["id"],
        "staggerMs": combinacion["patron"]["staggerMs"],
        "durBase": combinacion["patron"]["durBase"],
        "firma": combinacion["firma"],
        "recursoVisualPython": {
            "generadoCon": recurso_python["generadoCon"],
            "archivoRelativo": recurso_python["archivoRelativo"]
        },
        "fragmentosAFrame": {
            "elemento3DTematicoHtml": elemento_3d_html,
            "panelHolograficoPythonHtml": panel_python_html
        }
    }

    return {
        "ok": True,
        "coreografia": coreografia_json
    }


def main():
    try:
        raw_input = sys.stdin.read()
        payload = json.loads(raw_input) if raw_input.strip() else {}
        resultado = procesar_diapositiva_en_python(payload)
        sys.stdout.write(json.dumps(resultado, ensure_ascii=False))
    except Exception as exc:
        err_res = {
            "ok": False,
            "error": str(exc)
        }
        sys.stdout.write(json.dumps(err_res, ensure_ascii=False))
        sys.exit(1)


if __name__ == "__main__":
    main()
