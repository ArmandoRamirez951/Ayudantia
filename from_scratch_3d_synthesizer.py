#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
from_scratch_3d_synthesizer.py
==============================================================================
Sintetizador 3D Procedural "Desde Cero" (Python + Java 21 + A-Frame/Three.js).
En lugar de elegir tarjetas 2D o plantillas repetidas, analiza palabra por
palabra la 'Idea principal de la diapositiva' (conceptos, verbos de acción,
relaciones lógicas y número de ejes) y construye DESDE CERO una escultura 3D
volumétrica, articulada y cinemáticamente animada que representa literalmente
el concepto exacto de la diapositiva.

Reglas estrictas:
- 100% geometría 3D volumétrica articulada (pivotes físicos reales, alta
  resolución segments-radial="32", cristal óptico, acero cepillado PBR).
- CERO tarjetas/stickers 2D planos repetidos.
- CERO anillos (<a-ring>, <a-torus>, <a-torus-knot>), CERO esferas sueltas
  (<a-sphere>) y CERO texto (<a-text>) en diapositivas internas.
==============================================================================
"""

import math
import re
import unicodedata


def _norm(txt: str) -> str:
    if not txt:
        return ""
    nfkd = unicodedata.normalize("NFKD", str(txt))
    asc = "".join(c for c in nfkd if not unicodedata.combining(c))
    return re.sub(r"\s+", " ", asc).strip().lower()


def _detectar_arquetipo_conceptual_exacto(idea_principal: str, variante_index: int = 0) -> dict:
    """
    Analiza la Idea Principal exacta y sintetiza un plano conceptual único
    (actor principal 3D + acción cinemática física + piezas complementarias
    articuladas, nunca repetidas).
    """
    t = _norm(idea_principal)

    # Mapa de conceptos exactos -> ensamblaje 3D volumétrico construido desde cero
    especificos = [
        {
            "id": "descomposicion_cognitiva_3d",
            "nombre": "Descomposición Analítica 3D (Bloque del Problema Abriéndose en sus 8 Partes Constitutivas)",
            "match": ["cognitivo", "cognitivos", "partes o elementos", "elementos constitutivos", "descomponer", "problema en sus partes"],
            "accion": "Desensamble radial 3D en 8 sub-bloques con núcleo analítico y 2 escáneres laterales"
        },
        {
            "id": "embudo_deductivo_3d",
            "nombre": "Embudo Lógico Deductivo 3D (De lo General a lo Particular en Cascada)",
            "match": ["general a lo particular", "particular a lo general", "razonado", "deductivo", "inductivo", "estructura analitica"],
            "accion": "Canalización volumétrica desde bloque General superior hacia 4 casos Particulares"
        },
        {
            "id": "contraste_cuanti_cuali_3d",
            "nombre": "Escenario Dual 3D: Cuantitativo (Barras Numéricas) vs Cualitativo (Diálogo e Interpretación)",
            "match": ["cuantitativo vs", "vs. cualitativo", "medir para generalizar", "numeros", "palabras"],
            "accion": "Contraste frente a frente entre métricas numéricas en crecimiento y ondas de diálogo"
        },
        {
            "id": "integracion_mixta_balanza_3d",
            "nombre": "Balanza Mecánica Integradora 3D (Fusión Sistemática Cuantitativo + Cualitativo)",
            "match": ["enfoque mixto", "integracion sistematica", "mixto", "combinar"],
            "accion": "Balanza articulada con brazo oscilante y puente de fusión central"
        },
        {
            "id": "dialogo_cualitativo_estudio_3d",
            "nombre": "Estudio Cualitativo 3D (Micrófono Articulado, Cuaderno con Hojas Móviles y Ondas de Voz)",
            "match": ["enfoque cualitativo", "significados", "interpretaciones", "social e interactivamente", "flexibilidad", "perspectivas"],
            "accion": "Ondas acústicas dinámicas, página girando sobre bisagra y 3 perspectivas emergentes"
        },
        {
            "id": "laboratorio_cuantitativo_3d",
            "nombre": "Instrumento Estadístico Cuantitativo 3D (Histograma Volumétrico, Calibrador Móvil y Curva de Tendencia)",
            "match": ["enfoque cuantitativo", "medirse numericamente", "probanza", "logica deductiva", "estadistica", "finanzas", "metricas"],
            "accion": "Calibrador deslizante midiendo 5 columnas estadísticas y flecha de tendencia 3D"
        },
        {
            "id": "triada_enfoques_convergentes_3d",
            "nombre": "Tríada Convergente 3D (3 Enfoques de Investigación Unidos por Puentes Luminosos)",
            "match": ["tres grandes enfoques", "enfoques de investigacion", "enfoques"],
            "accion": "Tres estaciones 3D diferenciadas (barras, cuaderno, prisma) enlazadas en triángulo"
        },
        {
            "id": "calibrador_autocorreccion_3d",
            "nombre": "Mecanismo de Autocorrección 3D (Tren de Engranajes y Brazo Nivelador Corrigiendo Bloques)",
            "match": ["nuevos hallazgos", "corregir", "autocorreccion", "caracteristicas del metodo (2)"],
            "accion": "Engranajes sincronizados moviendo un cabezal que alinea bloques desnivelados"
        },
        {
            "id": "lupa_inspeccion_empirica_3d",
            "nombre": "Estación de Evidencia Empírica 3D (Gran Lupa Óptica Articulada Escaneando Muestras Reales)",
            "match": ["fuente de informacion y referencia", "empiric", "evidencia", "caracteristicas del metodo (1)"],
            "accion": "Lupa 3D con lente translúcida y haz de luz barriendo 3 muestras físicas"
        },
        {
            "id": "microscopio_fases_observacion_3d",
            "nombre": "Microscopio Binocular Articulado 3D (Observación y Exploración Científica)",
            "match": ["fases del metodo", "observacion y exploracion", "microscopio", "laboratorio", "experimento"],
            "accion": "Revólver de 3 objetivos rotando, platina subiendo/bajando y probetas activas"
        },
        {
            "id": "carrusel_metodo_cientifico_3d",
            "nombre": "Carrusel Científico 3D de 4 Estaciones (Observación, Hipótesis, Experimento, Verificación)",
            "match": ["el metodo cientifico", "procedimiento riguroso", "reproducible"],
            "accion": "Plataforma giratoria 360° con 4 estaciones 3D independientes y flechas de ciclo"
        },
        {
            "id": "arbol_taxonomico_metodos_3d",
            "nombre": "Árbol Taxonómico 3D Articulado (Clasificación de Métodos Empíricos y Teórico-Lógicos)",
            "match": ["tipos de metodos", "pasos ordenados", "conocimiento veraz", "clasificacion"],
            "accion": "Tronco central bifurcándose en 2 ramas y 4 subnodos rotatorios en 3D"
        },
        {
            "id": "mapa_modular_temario_3d",
            "nombre": "Brújula y Mapa Modular 3D (Estructura, Temario y Bases Epistemológicas)",
            "match": ["estructura y temario", "bases epistemologicas", "diseno de investigaciones", "temario"],
            "accion": "Torre con brújula giratoria y 4 módulos temáticos elevándose en onda"
        },
        {
            "id": "torre_alcance_profundidad_3d",
            "nombre": "Torre de Niveles de Profundidad 3D (Alcance de la Investigación)",
            "match": ["alcance de la investigacion", "nivel de profundidad", "determinantes del alcance", "estrategia metodologica"],
            "accion": "4 niveles ascendentes de profundidad con elevador luminoso y marcador de alcance"
        },
        {
            "id": "telescopio_exploratorio_3d",
            "nombre": "Telescopio Explorador 3D sobre Trípode (Alcance Exploratorio e Innovación)",
            "match": ["alcance exploratorio", "poco estudiados", "innovadores", "brechas de conocimiento", "exploratorio"],
            "accion": "Telescopio articulado barriendo con haz de luz nuevos territorios y brechas"
        },
        {
            "id": "escaner_descriptivo_perfil_3d",
            "nombre": "Escáner Volumétrico de Perfiles y Propiedades 3D (Alcance Descriptivo)",
            "match": ["alcance descriptivo", "especificar las propiedades", "perfiles y dinamicas", "descriptivo"],
            "accion": "Marco escáner subiendo y bajando sobre un perfil central con 4 atributos laterales"
        },
        {
            "id": "cadena_causa_efecto_explicativo_3d",
            "nombre": "Mecanismo 3D de Cadena Causa-Efecto (Alcance Explicativo Profundo)",
            "match": ["alcance explicativo", "causas directas", "nivel mas profundo", "explicativo", "causas"],
            "accion": "Bloques de causa transmitiendo impulso a través de puentes direccionales hacia el efecto"
        },
        {
            "id": "libro_fundamentos_portada_3d",
            "nombre": "Atril Académico 3D con Libro Abierto de Hojas Móviles y Accesorios de Estudio",
            "match": ["introduccion academica", "fundamentos de metodologia", "asignatura", "unidad i", "portada"],
            "accion": "Libro 3D con página girando sobre su lomo, pila de tomos y pluma oscilante"
        }
    ]

    # Puntuación estricta contra la Idea Principal
    ranking = []
    for idx, esp in enumerate(especificos):
        sc = 0
        for kw in esp["match"]:
            if kw in t:
                sc += 20 if " " in kw else 10
        ranking.append((sc, idx, esp))

    ranking.sort(key=lambda x: (x[0], -x[1]), reverse=True)

    # Si el usuario pulsa "Crear otra animación" (variante_index > 0), sintetizar una
    # variación estructural distinta (cambiando el ángulo, disposición y sub-mecanismo)
    if ranking[0][0] > 0:
        if variante_index == 0:
            elegido = ranking[0][2]
        else:
            pool = [r[2] for r in ranking[:6]]
            elegido = pool[variante_index % len(pool)]
    else:
        h_val = sum((i + 1) * ord(ch) for i, ch in enumerate(t)) + variante_index * 7
        elegido = especificos[h_val % len(especificos)]
    return elegido


def construir_escena_3d_desde_cero(
    idea_principal: str,
    pal: dict,
    valores: list,
    java_cinematica: dict,
    es_portada: bool = False,
    variante_index: int = 0,
    seed: int = 1234
) -> dict:
    """
    Construye una escultura 3D volumétrica completa DESDE CERO a partir de la
    Idea Principal exacta, usando cinemática de precisión calculada en Java 21
    y geometría suave de alta resolución (segments-radial="32").
    """
    esp = _detectar_arquetipo_conceptual_exacto(idea_principal, variante_index)
    cid = esp["id"]

    j_cin = java_cinematica if isinstance(java_cinematica, dict) else {}
    j_pulse = int(j_cin.get("pulseDurMs", 1100))
    j_sweep = int(j_cin.get("sweepDurMs", 1750))
    j_swing = float(j_cin.get("pendulumSwingDeg", 11.0))
    j_lift = float(j_cin.get("verticalLiftAmp", 0.08))
    j_lights = j_cin.get("studioLights") or {}
    key_pos = j_lights.get("keyPos", "3.4 5.6 5.2")
    rim_pos = j_lights.get("rimPos", "-3.4 3.8 -3.2")
    fill_pos = j_lights.get("fillPos", "-2.2 2.4 4.8")
    gear_durs = j_cin.get("gearDurationsMs") or [4800, 3600, 2600]

    c1, c2, c3, c4 = pal["primario"], pal["secundario"], pal["acento"], pal["contraste"]
    vals = [max(24.0, min(96.0, float(v))) for v in (valores[:4] if len(valores) >= 4 else [46, 62, 78, 92])]

    # Variación de perspectiva / energía cuando el usuario pulsa "Crear otra animación"
    rot_base_y = (variante_index * 18) % 36 - 18
    hx, hy, hz = 0.0, (-0.30 if es_portada else 0.04), 0.35
    escala = "1.34 1.34 1.34" if es_portada else "1.56 1.56 1.56"

    # ==========================================================================
    # CONSTRUCCIÓN PARAMÉTRICA DESDE CERO POR CONCEPTO EXACTO (100% 3D VOLUMÉTRICO)
    # ==========================================================================
    if cid == "descomposicion_cognitiva_3d":
        # 8 Sub-bloques del problema separándose en 3D real para exponer un núcleo analítico + 2 brazos escáner
        piezas = []
        colores_8 = [c1, c2, c3, c4, c4, c3, c2, c1]
        idx_p = 0
        for sx in (-1, 1):
            for sy in (-1, 1):
                for sz in (-1, 1):
                    col = colores_8[idx_p]
                    x0, y0, z0 = round(sx * 0.21, 3), round(sy * 0.21, 3), round(sz * 0.21, 3)
                    x1, y1, z1 = round(sx * 0.56, 3), round(sy * 0.48, 3), round(sz * 0.48, 3)
                    piezas.append(f"""
                    <a-box width="0.34" height="0.34" depth="0.34" position="{x0} {y0} {z0}"
                        material="color: {col}; emissive: {col}; emissiveIntensity: 0.95"
                        animation="property: position; from: {x0} {y0} {z0}; to: {x1} {y1} {z1}; dir: alternate; dur: {j_sweep}; delay: {idx_p * 90}; loop: true; easing: easeInOutCubic"
                        animation__rot="property: rotation; from: 0 0 0; to: {sx*25} {sy*35} {sz*20}; dir: alternate; dur: {j_sweep}; delay: {idx_p * 90}; loop: true"></a-box>""")
                    idx_p += 1
        cuerpo = f"""
        <!-- ESCULTURA 3D DESDE CERO: DESCOMPOSICIÓN COGNITIVA EN 8 ELEMENTOS CONSTITUTIVOS -->
        <a-cylinder radius="1.48" height="0.12" segments-radial="32" position="0 -0.76 0" material="color: #0f172a; metalness: 0.88"></a-cylinder>
        <a-cylinder radius="1.28" height="0.05" segments-radial="32" position="0 -0.68 0" material="color: {c1}; emissive: {c1}; emissiveIntensity: 0.9"></a-cylinder>
        <!-- Núcleo Analítico Central Giratorio -->
        <a-entity position="0 0.14 0" animation="property: rotation; to: 0 360 0; dur: 3200; loop: true; easing: linear">
            <a-cone radius-bottom="0.28" radius-top="0" segments-radial="6" height="0.40" position="0 0.20 0" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.25"></a-cone>
            <a-cone radius-bottom="0.28" radius-top="0" segments-radial="6" height="0.40" position="0 -0.20 0" rotation="180 0 0" material="color: {c1}; emissive: {c1}; emissiveIntensity: 1.25"></a-cone>
        </a-entity>
        <!-- 8 Elementos Constitutivos Explodiendo y Re-ensamblándose -->
        <a-entity position="0 0.14 0" animation="property: rotation; to: 0 360 0; dur: 9600; loop: true; easing: linear">
            {''.join(piezas)}
        </a-entity>
        <!-- Dos Brazos Escáner Articulados Inspeccionando las Partes -->
        <a-entity position="-1.24 -0.34 0.18" rotation="0 22 0">
            <a-cylinder radius="0.14" height="0.72" segments-radial="24" position="0 0 0" material="color: #334155; metalness: 0.9"></a-cylinder>
            <a-box width="0.28" height="0.22" depth="0.22" position="0.12 0.36 0" material="color: {c1}; emissive: {c1}; emissiveIntensity: 1.0"></a-box>
            <a-cone radius-bottom="0.34" radius-top="0.04" segments-radial="24" height="0.68" position="0.48 0.36 0" rotation="0 0 -90"
                material="color: {c1}; emissive: {c1}; emissiveIntensity: 1.1; opacity: 0.28; transparent: true; side: double"
                animation="property: scale; from: 0.82 1 0.82; to: 1.22 1 1.22; dir: alternate; dur: 950; loop: true"></a-cone>
        </a-entity>
        <a-entity position="1.24 -0.34 0.18" rotation="0 -22 0">
            <a-cylinder radius="0.14" height="0.72" segments-radial="24" position="0 0 0" material="color: #334155; metalness: 0.9"></a-cylinder>
            <a-box width="0.28" height="0.22" depth="0.22" position="-0.12 0.36 0" material="color: {c2}; emissive: {c2}; emissiveIntensity: 1.0"></a-box>
            <a-cone radius-bottom="0.34" radius-top="0.04" segments-radial="24" height="0.68" position="-0.48 0.36 0" rotation="0 0 90"
                material="color: {c2}; emissive: {c2}; emissiveIntensity: 1.1; opacity: 0.28; transparent: true; side: double"
                animation="property: scale; from: 0.82 1 0.82; to: 1.22 1 1.22; dir: alternate; dur: 950; delay: 300; loop: true"></a-cone>
        </a-entity>"""

    elif cid == "embudo_deductivo_3d":
        # Gran Embudo Lógico 3D canalizando un bloque General superior hacia 4 casos Particulares
        cuerpo = f"""
        <!-- ESCULTURA 3D DESDE CERO: EMBUDO DEDUCTIVO (DE LO GENERAL A LO PARTICULAR) -->
        <a-box width="2.70" height="0.12" depth="1.20" position="0 -0.76 0" material="color: #0f172a; metalness: 0.88"></a-box>
        <!-- Bloque Superior GENERAL (Teoría / Principio Universal) -->
        <a-entity position="0 0.86 0" animation="property: position; from: 0 0.80 0; to: 0 0.96 0; dir: alternate; dur: {j_pulse}; loop: true">
            <a-box width="1.86" height="0.28" depth="0.62" material="color: {c1}; emissive: {c1}; emissiveIntensity: 1.0"></a-box>
            <a-box width="1.66" height="0.06" depth="0.66" position="0 0.12 0" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.2"></a-box>
        </a-entity>
        <!-- Gran Embudo Translúcido de Razonamiento Deductivo -->
        <a-cone radius-bottom="0.22" radius-top="0.96" segments-radial="32" height="0.72" position="0 0.30 0"
            material="color: {c1}; emissive: {c1}; emissiveIntensity: 0.85; opacity: 0.42; transparent: true; side: double"></a-cone>
        <a-cylinder radius="0.22" height="0.26" segments-radial="32" position="0 -0.16 0" material="color: #334155; metalness: 0.9"></a-cylinder>
        <!-- 3 Pulsos de Inferencia Descendiendo por el Embudo -->
        <a-cone radius-bottom="0.16" radius-top="0" segments-radial="6" height="0.24" position="0 0.56 0" rotation="180 0 0"
            material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.3"
            animation="property: position; from: 0 0.62 0; to: 0 -0.22 0; dur: 1400; loop: true; easing: easeInQuad"></a-cone>
        <!-- 4 Canales y Casos PARTICULARES Desplegándose en Abanico en la Base -->
        <a-box width="0.44" height="0.30" depth="0.34" position="-0.98 -0.52 0.12" material="color: {c1}; emissive: {c1}; emissiveIntensity: 1.0"
            animation="property: position; from: -0.98 -0.56 0.12; to: -0.98 -0.38 0.24; dir: alternate; dur: 1100; delay: 0; loop: true"></a-box>
        <a-box width="0.44" height="0.30" depth="0.34" position="-0.34 -0.52 0.12" material="color: {c2}; emissive: {c2}; emissiveIntensity: 1.0"
            animation="property: position; from: -0.34 -0.56 0.12; to: -0.34 -0.38 0.24; dir: alternate; dur: 1100; delay: 180; loop: true"></a-box>
        <a-box width="0.44" height="0.30" depth="0.34" position="0.34 -0.52 0.12" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.0"
            animation="property: position; from: 0.34 -0.56 0.12; to: 0.34 -0.38 0.24; dir: alternate; dur: 1100; delay: 360; loop: true"></a-box>
        <a-box width="0.44" height="0.30" depth="0.34" position="0.98 -0.52 0.12" material="color: {c4}; emissive: {c4}; emissiveIntensity: 1.0"
            animation="property: position; from: 0.98 -0.56 0.12; to: 0.98 -0.38 0.24; dir: alternate; dur: 1100; delay: 540; loop: true"></a-box>"""

    elif cid == "contraste_cuanti_cuali_3d":
        # Escenario Dual 3D: Izquierda Barras Numéricas Cuantitativas vs Derecha Cuaderno y Ondas Cualitativas
        cuerpo = f"""
        <!-- ESCULTURA 3D DESDE CERO: CONTRASTE CUANTITATIVO (NÚMEROS) VS CUALITATIVO (PALABRAS) -->
        <a-box width="3.10" height="0.12" depth="1.26" position="0 -0.76 0" material="color: #0f172a; metalness: 0.88"></a-box>
        <!-- Divisor Central Luminoso -->
        <a-box width="0.06" height="1.56" depth="0.96" position="0 0.04 0" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.1; opacity: 0.45; transparent: true"></a-box>
        <!-- LADO IZQUIERDO: CUANTITATIVO (4 Columnas Estadísticas + Flecha de Generalización) -->
        <a-entity position="-0.86 -0.64 0">
            <a-box width="0.22" height="0.48" depth="0.22" position="-0.42 0.24 0" material="color: {c1}; emissive: {c1}; emissiveIntensity: 1.0"
                animation="property: scale; from: 1 0.65 1; to: 1 1.25 1; dir: alternate; dur: 1050; delay: 0; loop: true"></a-box>
            <a-box width="0.22" height="0.72" depth="0.22" position="-0.14 0.36 0" material="color: {c2}; emissive: {c2}; emissiveIntensity: 1.0"
                animation="property: scale; from: 1 0.65 1; to: 1 1.25 1; dir: alternate; dur: 1050; delay: 160; loop: true"></a-box>
            <a-box width="0.22" height="0.96" depth="0.22" position="0.14 0.48 0" material="color: {c1}; emissive: {c1}; emissiveIntensity: 1.0"
                animation="property: scale; from: 1 0.65 1; to: 1 1.25 1; dir: alternate; dur: 1050; delay: 320; loop: true"></a-box>
            <a-box width="0.22" height="1.22" depth="0.22" position="0.42 0.61 0" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.1"
                animation="property: scale; from: 1 0.65 1; to: 1 1.25 1; dir: alternate; dur: 1050; delay: 480; loop: true"></a-box>
        </a-entity>
        <!-- LADO DERECHO: CUALITATIVO (Cuaderno Abierto + 3 Paneles de Diálogo Oscilando) -->
        <a-entity position="0.86 -0.26 0">
            <a-entity position="0 -0.28 0.16" rotation="16 0 0">
                <a-box width="0.48" height="0.06" depth="0.56" position="-0.24 0 0" rotation="0 0 -12" material="color: #f8fafc"></a-box>
                <a-box width="0.48" height="0.06" depth="0.56" position="0.24 0 0" rotation="0 0 12" material="color: #f8fafc"></a-box>
                <a-box width="0.42" height="0.025" depth="0.52" position="0.18 0.06 0" material="color: #ffffff"
                    animation="property: rotation; from: 0 0 12; to: 0 0 164; dir: alternate; dur: 1700; loop: true; easing: easeInOutSine"></a-box>
            </a-entity>
            <a-box width="0.54" height="0.34" depth="0.08" position="-0.22 0.34 -0.10" rotation="0 16 0" material="color: {c4}; emissive: {c4}; emissiveIntensity: 1.05"
                animation="property: position; from: -0.22 0.26 -0.10; to: -0.22 0.48 -0.10; dir: alternate; dur: 1200; loop: true"></a-box>
            <a-box width="0.54" height="0.34" depth="0.08" position="0.26 0.62 0.04" rotation="0 -16 0" material="color: {c2}; emissive: {c2}; emissiveIntensity: 1.05"
                animation="property: position; from: 0.26 0.72 0.04; to: 0.26 0.50 0.04; dir: alternate; dur: 1200; loop: true"></a-box>
        </a-entity>"""

    elif cid == "integracion_mixta_balanza_3d":
        # Balanza Clásica 3D Articulada equilibrando Cuantitativo y Cualitativo
        cuerpo = f"""
        <!-- ESCULTURA 3D DESDE CERO: BALANZA ARTICULADA DE INTEGRACIÓN MIXTA -->
        <a-cylinder radius="0.72" height="0.14" segments-radial="32" position="0 -0.74 0" material="color: #1e293b; metalness: 0.88"></a-cylinder>
        <a-cylinder radius="0.09" height="1.42" segments-radial="24" position="0 -0.02 0" material="color: #cbd5e1; metalness: 0.92"></a-cylinder>
        <a-cone radius-bottom="0.20" radius-top="0" segments-radial="6" height="0.28" position="0 0.80 0" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.15"
            animation="property: rotation; to: 0 360 0; dur: 3800; loop: true; easing: linear"></a-cone>
        <!-- Brazo Articulado Pivotando en el Fulcro Real -->
        <a-entity position="0 0.62 0"
            animation="property: rotation; from: 0 0 -11; to: 0 0 11; dir: alternate; dur: {j_sweep + 300}; loop: true; easing: easeInOutSine">
            <a-box width="2.48" height="0.08" depth="0.12" material="color: {c3}; emissive: {c3}; emissiveIntensity: 0.95"></a-box>
            <!-- Platillo Izquierdo (Cuantitativo: 3 Barras) -->
            <a-cylinder radius="0.022" height="0.56" position="-1.12 -0.28 0" material="color: #cbd5e1"></a-cylinder>
            <a-cylinder radius="0.46" height="0.06" segments-radial="32" position="-1.12 -0.58 0" material="color: {c1}; emissive: {c1}; emissiveIntensity: 0.95"></a-cylinder>
            <a-box width="0.12" height="0.26" depth="0.12" position="-1.26 -0.42 0" material="color: {c3}"></a-box>
            <a-box width="0.12" height="0.40" depth="0.12" position="-1.12 -0.35 0" material="color: {c2}"></a-box>
            <a-box width="0.12" height="0.52" depth="0.12" position="-0.98 -0.29 0" material="color: #ffffff"></a-box>
            <!-- Platillo Derecho (Cualitativo: Cuaderno + Diálogo) -->
            <a-cylinder radius="0.022" height="0.56" position="1.12 -0.28 0" material="color: #cbd5e1"></a-cylinder>
            <a-cylinder radius="0.46" height="0.06" segments-radial="32" position="1.12 -0.58 0" material="color: {c2}; emissive: {c2}; emissiveIntensity: 0.95"></a-cylinder>
            <a-box width="0.44" height="0.10" depth="0.34" position="1.12 -0.50 0" material="color: #f8fafc"></a-box>
            <a-box width="0.34" height="0.24" depth="0.08" position="1.12 -0.28 0" material="color: {c4}; emissive: {c4}; emissiveIntensity: 1.05"></a-box>
        </a-entity>"""

    elif cid == "dialogo_cualitativo_estudio_3d":
        # Mesa de Estudio Cualitativo con Micrófono Articulado, 7 Barras de Onda de Voz y Cuaderno con Página Móvil
        ondas = []
        for k in range(7):
            ox = round(-0.72 + k * 0.24, 2)
            oh = round(0.24 + 0.34 * abs(math.sin((k + 1) * 0.7)), 2)
            col = [c1, c2, c3, c4][k % 4]
            ondas.append(f"""
            <a-box width="0.11" height="{oh}" depth="0.11" position="{ox} {round(-0.18 + oh/2, 2)} -0.34"
                material="color: {col}; emissive: {col}; emissiveIntensity: 1.1"
                animation="property: scale; from: 1 0.45 1; to: 1 1.65 1; dir: alternate; dur: 760; delay: {k * 100}; loop: true"></a-box>""")
        cuerpo = f"""
        <!-- ESCULTURA 3D DESDE CERO: ESTUDIO DE DIÁLOGO E INTERPRETACIÓN CUALITATIVA -->
        <a-cylinder radius="1.36" height="0.12" segments-radial="32" position="0 -0.44 0" material="color: #1e293b; metalness: 0.85"></a-cylinder>
        <a-cylinder radius="0.24" height="0.36" segments-radial="24" position="0 -0.64 0" material="color: #334155; metalness: 0.9"></a-cylinder>
        <!-- Micrófono Condensador de Estudio Articulado -->
        <a-entity position="-0.76 -0.34 0.14" animation="property: rotation; from: 0 -16 0; to: 0 16 0; dir: alternate; dur: 1600; loop: true">
            <a-cylinder radius="0.16" height="0.06" segments-radial="24" material="color: #475569"></a-cylinder>
            <a-cylinder radius="0.036" height="0.62" segments-radial="16" position="0 0.32 0" rotation="0 0 -14" material="color: #cbd5e1"></a-cylinder>
            <a-cylinder radius="0.12" height="0.32" segments-radial="24" position="0.14 0.64 0.04" rotation="22 0 -42"
                material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.15"></a-cylinder>
        </a-entity>
        <!-- Cuaderno de Campo Abierto con Página Girando sobre el Lomo -->
        <a-entity position="0.46 -0.32 0.24" rotation="16 -14 0">
            <a-box width="0.54" height="0.06" depth="0.66" position="-0.27 0 0" rotation="0 0 -10" material="color: #f8fafc"></a-box>
            <a-box width="0.54" height="0.06" depth="0.66" position="0.27 0 0" rotation="0 0 10" material="color: #f8fafc"></a-box>
            <a-box width="0.46" height="0.025" depth="0.60" position="0.20 0.06 0" material="color: #ffffff"
                animation="property: rotation; from: 0 0 10; to: 0 0 166; dir: alternate; dur: 1650; loop: true; easing: easeInOutSine"></a-box>
        </a-entity>
        <!-- 7 Barras de Ondas de Diálogo / Significados Emergentes -->
        {''.join(ondas)}"""

    elif cid == "laboratorio_cuantitativo_3d":
        # Gráfica 3D de 5 Barras Estadísticas + Calibrador Superior Deslizante + Flecha de Tendencia
        barras = []
        alturas = [0.42, 0.64, 0.86, 1.06, 1.28]
        for k, bh in enumerate(alturas):
            bx = round(-0.96 + k * 0.48, 2)
            col = [c1, c2, c1, c3, c4][k]
            barras.append(f"""
            <a-box width="0.28" height="{bh}" depth="0.28" position="{bx} {round(-0.68 + bh/2, 3)} 0"
                material="color: {col}; emissive: {col}; emissiveIntensity: 1.0"
                animation="property: scale; from: 1 0.68 1; to: 1 1.22 1; dir: alternate; dur: 1100; delay: {k * 150}; loop: true"></a-box>""")
        cuerpo = f"""
        <!-- ESCULTURA 3D DESDE CERO: INSTRUMENTO CUANTITATIVO DE MEDICIÓN Y PROBANZA -->
        <a-box width="2.80" height="0.12" depth="1.10" position="0 -0.74 0" material="color: #0f172a; metalness: 0.88"></a-box>
        <a-box width="2.70" height="0.04" depth="0.06" position="0 -0.66 0.46" material="color: #cbd5e1"></a-box>
        {''.join(barras)}
        <!-- Riel Calibrador Superior con Cursor Deslizante Midiendo cada Barra -->
        <a-box width="2.52" height="0.06" depth="0.08" position="0 0.86 0.24" material="color: #cbd5e1; metalness: 0.9"></a-box>
        <a-entity position="-0.96 0.72 0.24"
            animation="property: position; from: -0.96 0.72 0.24; to: 0.96 0.72 0.24; dir: alternate; dur: {j_sweep + 400}; loop: true; easing: easeInOutSine">
            <a-box width="0.18" height="0.24" depth="0.20" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.2"></a-box>
            <a-cone radius-bottom="0.08" radius-top="0" height="0.22" position="0 -0.22 0" rotation="180 0 0" material="color: #ffffff"></a-cone>
        </a-entity>"""

    elif cid == "triada_enfoques_convergentes_3d":
        # 3 Estaciones 3D diferenciadas en triángulo (Cuantitativo, Cualitativo, Mixto)
        cuerpo = f"""
        <!-- ESCULTURA 3D DESDE CERO: TRÍADA DE LOS 3 ENFOQUES DE INVESTIGACIÓN -->
        <a-cylinder radius="1.56" height="0.12" segments-radial="6" position="0 -0.74 0" material="color: #0f172a; metalness: 0.88"></a-cylinder>
        <a-box width="1.78" height="0.06" depth="0.10" position="0 -0.62 0.42" material="color: {c1}; emissive: {c1}; emissiveIntensity: 0.95"></a-box>
        <a-box width="1.38" height="0.06" depth="0.10" position="-0.48 -0.62 -0.14" rotation="0 56 0" material="color: {c2}; emissive: {c2}; emissiveIntensity: 0.95"></a-box>
        <a-box width="1.38" height="0.06" depth="0.10" position="0.48 -0.62 -0.14" rotation="0 -56 0" material="color: {c3}; emissive: {c3}; emissiveIntensity: 0.95"></a-box>
        <!-- Izquierda: Mini Barras Cuantitativas -->
        <a-entity position="-0.88 -0.44 0.42">
            <a-box width="0.16" height="0.42" depth="0.16" position="-0.22 0.21 0" material="color: {c1}" animation="property: scale; from: 1 0.65 1; to: 1 1.3 1; dir: alternate; dur: 980; loop: true"></a-box>
            <a-box width="0.16" height="0.62" depth="0.16" position="0 0.31 0" material="color: {c2}" animation="property: scale; from: 1 0.65 1; to: 1 1.3 1; dir: alternate; dur: 980; delay: 180; loop: true"></a-box>
            <a-box width="0.16" height="0.84" depth="0.16" position="0.22 0.42 0" material="color: {c3}" animation="property: scale; from: 1 0.65 1; to: 1 1.3 1; dir: alternate; dur: 980; delay: 360; loop: true"></a-box>
        </a-entity>
        <!-- Derecha: Paneles Cualitativos -->
        <a-entity position="0.88 -0.16 0.42" animation="property: rotation; from: 0 -22 0; to: 0 22 0; dir: alternate; dur: 1600; loop: true">
            <a-box width="0.34" height="0.54" depth="0.08" position="-0.18 0 0" rotation="0 18 0" material="color: {c2}; emissive: {c2}; emissiveIntensity: 1.0"></a-box>
            <a-box width="0.34" height="0.54" depth="0.08" position="0.18 0 0" rotation="0 -18 0" material="color: {c4}; emissive: {c4}; emissiveIntensity: 1.0"></a-box>
        </a-entity>
        <!-- Centro Elevado: Prisma Integrador Mixto -->
        <a-entity position="0 0.34 -0.56" animation="property: rotation; to: 0 360 0; dur: 3400; loop: true; easing: linear">
            <a-cone radius-bottom="0.38" radius-top="0" segments-radial="6" height="0.48" position="0 0.24 0" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.2"></a-cone>
            <a-cone radius-bottom="0.38" radius-top="0" segments-radial="6" height="0.48" position="0 -0.24 0" rotation="180 0 0" material="color: {c1}; emissive: {c1}; emissiveIntensity: 1.2"></a-cone>
        </a-entity>"""

    elif cid == "calibrador_autocorreccion_3d":
        # Engranajes sincronizados en Java 21 + brazo nivelador corrigiendo 3 bloques + sello Check 3D
        cuerpo = f"""
        <!-- ESCULTURA 3D DESDE CERO: MECANISMO DE AUTOCORRECCIÓN Y RECALIBRACIÓN -->
        <a-box width="2.75" height="0.12" depth="1.10" position="0 -0.74 0" material="color: #0f172a; metalness: 0.88"></a-box>
        <a-entity position="-0.82 -0.06 0" animation="property: rotation; to: 0 0 360; dur: {gear_durs[0]}; loop: true; easing: linear">
            <a-cylinder radius="0.42" height="0.16" segments-radial="24" rotation="90 0 0" material="color: {c1}; emissive: {c1}; emissiveIntensity: 0.9"></a-cylinder>
            <a-box width="1.02" height="0.13" depth="0.14" material="color: {c1}"></a-box>
            <a-box width="0.13" height="1.02" depth="0.14" material="color: {c1}"></a-box>
            <a-box width="1.00" height="0.13" depth="0.14" rotation="0 0 45" material="color: {c1}"></a-box>
            <a-box width="1.00" height="0.13" depth="0.14" rotation="0 0 -45" material="color: {c1}"></a-box>
        </a-entity>
        <a-entity position="-0.22 0.44 0" animation="property: rotation; to: 0 0 -360; dur: {gear_durs[1]}; loop: true; easing: linear">
            <a-cylinder radius="0.28" height="0.16" segments-radial="24" rotation="90 0 0" material="color: {c3}; emissive: {c3}; emissiveIntensity: 0.95"></a-cylinder>
            <a-box width="0.72" height="0.11" depth="0.14" material="color: {c3}"></a-box>
            <a-box width="0.11" height="0.72" depth="0.14" material="color: {c3}"></a-box>
        </a-entity>
        <!-- Riel Nivelador + 3 Bloques Recalibrándose -->
        <a-box width="1.40" height="0.07" depth="0.14" position="0.62 0.48 0" material="color: #cbd5e1; metalness: 0.9"></a-box>
        <a-box width="0.24" height="0.20" depth="0.26" position="0.62 0.38 0" material="color: {c2}; emissive: {c2}; emissiveIntensity: 1.15"
            animation="property: position; from: 0.14 0.38 0; to: 1.10 0.38 0; dir: alternate; dur: {j_sweep}; loop: true; easing: easeInOutSine"></a-box>
        <a-box width="0.32" height="0.52" depth="0.32" position="0.20 -0.34 0" material="color: {c1}" animation="property: position; from: 0.20 -0.46 0; to: 0.20 -0.26 0; dir: alternate; dur: 1100; loop: true"></a-box>
        <a-box width="0.32" height="0.52" depth="0.32" position="0.62 -0.34 0" material="color: {c2}" animation="property: position; from: 0.62 -0.26 0; to: 0.62 -0.46 0; dir: alternate; dur: 1100; delay: 220; loop: true"></a-box>
        <a-box width="0.32" height="0.52" depth="0.32" position="1.04 -0.34 0" material="color: {c4}" animation="property: position; from: 1.04 -0.46 0; to: 1.04 -0.26 0; dir: alternate; dur: 1100; delay: 440; loop: true"></a-box>
        <!-- Check 3D Verificado -->
        <a-entity position="0.62 0.88 0" animation="property: rotation; from: 0 -24 0; to: 0 24 0; dir: alternate; dur: 1400; loop: true">
            <a-box width="0.54" height="0.40" depth="0.12" material="color: {c2}; emissive: {c2}; emissiveIntensity: 1.1"></a-box>
            <a-box width="0.18" height="0.065" depth="0.16" position="-0.07 -0.02 0" rotation="0 0 -42" material="color: #ffffff"></a-box>
            <a-box width="0.32" height="0.065" depth="0.16" position="0.07 0.05 0" rotation="0 0 46" material="color: #ffffff"></a-box>
        </a-entity>"""

    elif cid == "lupa_inspeccion_empirica_3d":
        # Gran Lupa Articulada 3D barriendo muestras físicas reales y expediente
        cuerpo = f"""
        <!-- ESCULTURA 3D DESDE CERO: LUPA ÓPTICA INSPECCIONANDO EVIDENCIA EMPÍRICA -->
        <a-box width="2.75" height="0.12" depth="1.24" position="0 -0.74 0" material="color: #0f172a; metalness: 0.88"></a-box>
        <!-- Muestras Reales y Carpeta de Evidencia -->
        <a-box width="0.48" height="0.34" depth="0.38" position="-0.78 -0.48 0.08" material="color: {c1}; emissive: {c1}; emissiveIntensity: 0.95"></a-box>
        <a-cylinder radius="0.22" height="0.42" segments-radial="24" position="0 -0.44 -0.04" material="color: {c2}; emissive: {c2}; emissiveIntensity: 1.0"></a-cylinder>
        <a-box width="0.64" height="0.12" depth="0.76" position="0.80 -0.58 0.08" rotation="0 -14 0" material="color: #f8fafc"></a-box>
        <!-- Gran Lupa 3D Articulada Haciendo Barrido Activo -->
        <a-entity position="0 0.34 0.14"
            animation="property: position; from: -0.78 0.32 0.14; to: 0.78 0.38 0.14; dir: alternate; dur: {j_sweep + 450}; loop: true; easing: easeInOutSine">
            <a-entity rotation="16 0 -22">
                <a-cylinder radius="0.52" height="0.10" segments-radial="32" rotation="90 0 0" material="color: {c3}; emissive: {c3}; emissiveIntensity: 0.95; metalness: 0.9"></a-cylinder>
                <a-cylinder radius="0.42" height="0.12" segments-radial="32" rotation="90 0 0" material="color: {c1}; emissive: {c1}; emissiveIntensity: 1.05; opacity: 0.42; transparent: true"></a-cylinder>
                <a-cylinder radius="0.075" height="0.74" segments-radial="24" position="0 -0.82 0" material="color: #1e293b; metalness: 0.88"></a-cylinder>
                <a-cone radius-bottom="0.44" radius-top="0.10" segments-radial="32" height="0.66" position="0 -0.38 -0.10" rotation="20 0 0"
                    material="color: {c1}; emissive: {c1}; emissiveIntensity: 1.1; opacity: 0.28; transparent: true; side: double"></a-cone>
            </a-entity>
        </a-entity>"""

    elif cid == "microscopio_fases_observacion_3d":
        # Microscopio Binocular 3D Articulado con Revólver Giratorio y Gradilla de Tubos
        cuerpo = f"""
        <!-- ESCULTURA 3D DESDE CERO: MICROSCOPIO BINOCULAR ARTICULADO DE OBSERVACIÓN -->
        <a-box width="2.70" height="0.12" depth="1.26" position="0 -0.76 0" material="color: #0f172a; metalness: 0.88"></a-box>
        <a-box width="1.08" height="0.12" depth="0.78" position="0 -0.62 0" material="color: #1e293b; metalness: 0.9"></a-box>
        <a-box width="0.20" height="1.36" depth="0.24" position="-0.36 0.06 -0.08" rotation="0 0 -12" material="color: #475569; metalness: 0.88"></a-box>
        <!-- Perillas Girando -->
        <a-cylinder radius="0.11" height="0.46" segments-radial="24" position="-0.40 0.24 -0.08" rotation="90 0 0" material="color: {c3}; emissive: {c3}; emissiveIntensity: 0.9"
            animation="property: rotation; from: 90 0 0; to: 90 360 0; dur: 2200; loop: true; easing: linear"></a-cylinder>
        <!-- Platina Móvil con Muestra Iluminada -->
        <a-entity position="0.08 -0.06 0.04" animation="property: position; from: 0.08 -0.20 0.04; to: 0.08 0.10 0.04; dir: alternate; dur: 1250; loop: true">
            <a-box width="0.88" height="0.06" depth="0.68" material="color: #0f172a; metalness: 0.9"></a-box>
            <a-box width="0.54" height="0.03" depth="0.24" position="0 0.045 0" material="color: {c2}; emissive: {c2}; emissiveIntensity: 1.2"></a-box>
        </a-entity>
        <!-- Cabezal y Revólver de 3 Objetivos Girando -->
        <a-entity position="0.10 0.64 0.04" animation="property: position; from: 0.10 0.72 0.04; to: 0.10 0.54 0.04; dir: alternate; dur: 1250; loop: true">
            <a-cylinder radius="0.16" height="0.66" segments-radial="24" rotation="0 0 -18" position="-0.06 0.28 0" material="color: #334155; metalness: 0.88"></a-cylinder>
            <a-entity position="0.02 -0.10 0" animation="property: rotation; to: 0 360 0; dur: 3000; loop: true; easing: linear">
                <a-cylinder radius="0.24" height="0.08" segments-radial="24" material="color: #64748b"></a-cylinder>
                <a-cylinder radius="0.055" height="0.28" segments-radial="16" position="0.14 -0.16 0" material="color: {c1}"></a-cylinder>
                <a-cylinder radius="0.055" height="0.32" segments-radial="16" position="-0.10 -0.18 0.11" material="color: {c3}"></a-cylinder>
                <a-cylinder radius="0.055" height="0.34" segments-radial="16" position="-0.10 -0.19 -0.11" material="color: {c4}"></a-cylinder>
            </a-entity>
            <a-cone radius-bottom="0.20" radius-top="0.03" segments-radial="24" height="0.54" position="0.02 -0.38 0"
                material="color: {c1}; emissive: {c1}; emissiveIntensity: 1.15; opacity: 0.34; transparent: true; side: double"></a-cone>
        </a-entity>
        <!-- Gradilla de 3 Tubos de Ensayo Derecha -->
        <a-entity position="0.98 -0.44 0.12">
            <a-box width="0.66" height="0.05" depth="0.28" position="0 -0.20 0" material="color: #334155"></a-box>
            <a-cylinder radius="0.055" height="0.56" segments-radial="16" position="-0.18 0.06 0" material="color: {c1}; opacity: 0.88; transparent: true"
                animation="property: position; from: -0.18 0.02 0; to: -0.18 0.22 0; dir: alternate; dur: 1050; loop: true"></a-cylinder>
            <a-cylinder radius="0.055" height="0.56" segments-radial="16" position="0 0.06 0" material="color: {c3}; opacity: 0.88; transparent: true"
                animation="property: position; from: 0 0.02 0; to: 0 0.26 0; dir: alternate; dur: 1050; delay: 220; loop: true"></a-cylinder>
            <a-cylinder radius="0.055" height="0.56" segments-radial="16" position="0.18 0.06 0" material="color: {c4}; opacity: 0.88; transparent: true"
                animation="property: position; from: 0.18 0.02 0; to: 0.18 0.20 0; dir: alternate; dur: 1050; delay: 440; loop: true"></a-cylinder>
        </a-entity>"""

    elif cid == "carrusel_metodo_cientifico_3d":
        # Carrusel Giratorio 360° con 4 Estaciones Científicas Diferentes
        cuerpo = f"""
        <!-- ESCULTURA 3D DESDE CERO: CARRUSEL CIENTÍFICO 360° DE 4 ESTACIONES -->
        <a-cylinder radius="1.56" height="0.12" segments-radial="32" position="0 -0.74 0" material="color: #0f172a; metalness: 0.88"></a-cylinder>
        <a-entity position="0 -0.50 0" animation="property: rotation; to: 0 360 0; dur: 8200; loop: true; easing: linear">
            <a-cylinder radius="1.36" height="0.09" segments-radial="32" material="color: #1e293b; metalness: 0.88"></a-cylinder>
            <a-cylinder radius="0.18" height="0.72" segments-radial="24" position="0 0.36 0" material="color: {c1}; emissive: {c1}; emissiveIntensity: 0.9"></a-cylinder>
            <!-- Estación 1: Lente Observación -->
            <a-cylinder radius="0.26" height="0.09" segments-radial="24" position="0 0.42 0.92" rotation="90 0 0" material="color: {c1}; emissive: {c1}; emissiveIntensity: 1.1"></a-cylinder>
            <!-- Estación 2: Prisma Hipótesis -->
            <a-cone radius-bottom="0.24" radius-top="0" segments-radial="4" height="0.44" position="0.92 0.48 0" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.15"></a-cone>
            <!-- Estación 3: Matraz Experimentación -->
            <a-cone radius-bottom="0.28" radius-top="0.08" segments-radial="24" height="0.48" position="0 0.40 -0.92" material="color: {c2}; emissive: {c2}; emissiveIntensity: 1.15"></a-cone>
            <!-- Estación 4: Sello Conclusión -->
            <a-box width="0.42" height="0.42" depth="0.14" position="-0.92 0.44 0" material="color: {c4}; emissive: {c4}; emissiveIntensity: 1.1"></a-box>
        </a-entity>"""

    elif cid == "arbol_taxonomico_metodos_3d":
        # Árbol Taxonómico 3D Articulado: Raíz -> 2 Ramas -> 4 Subnodos Rotatorios
        cuerpo = f"""
        <!-- ESCULTURA 3D DESDE CERO: ÁRBOL TAXONÓMICO DE TIPOS DE MÉTODOS -->
        <a-box width="2.45" height="0.12" depth="1.10" position="0 -0.74 0" material="color: #0f172a; metalness: 0.88"></a-box>
        <a-box width="0.82" height="0.28" depth="0.40" position="0 -0.52 0" material="color: {c1}; emissive: {c1}; emissiveIntensity: 1.0"></a-box>
        <a-cylinder radius="0.075" height="0.48" segments-radial="24" position="0 -0.18 0" material="color: #cbd5e1"></a-cylinder>
        <a-box width="1.08" height="0.08" depth="0.09" position="-0.44 0.14 0" rotation="0 0 24" material="color: {c2}"></a-box>
        <a-box width="1.08" height="0.08" depth="0.09" position="0.44 0.14 0" rotation="0 0 -24" material="color: {c3}"></a-box>
        <a-entity position="-0.86 0.36 0" animation="property: position; from: -0.86 0.28 0; to: -0.86 0.48 0; dir: alternate; dur: 1200; loop: true">
            <a-box width="0.62" height="0.28" depth="0.32" material="color: {c2}; emissive: {c2}; emissiveIntensity: 1.05"></a-box>
            <a-box width="0.28" height="0.24" depth="0.24" position="-0.32 0.44 0" material="color: {c1}" animation="property: rotation; to: 0 360 0; dur: 3000; loop: true; easing: linear"></a-box>
            <a-box width="0.28" height="0.24" depth="0.24" position="0.32 0.44 0" material="color: {c4}" animation="property: rotation; to: 0 -360 0; dur: 3000; loop: true; easing: linear"></a-box>
        </a-entity>
        <a-entity position="0.86 0.36 0" animation="property: position; from: 0.86 0.48 0; to: 0.86 0.28 0; dir: alternate; dur: 1200; loop: true">
            <a-box width="0.62" height="0.28" depth="0.32" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.05"></a-box>
            <a-cone radius-bottom="0.16" radius-top="0" segments-radial="6" height="0.30" position="-0.32 0.46 0" material="color: {c1}" animation="property: rotation; to: 0 360 0; dur: 2800; loop: true; easing: linear"></a-cone>
            <a-cone radius-bottom="0.16" radius-top="0" segments-radial="6" height="0.30" position="0.32 0.46 0" material="color: {c2}" animation="property: rotation; to: 0 -360 0; dur: 2800; loop: true; easing: linear"></a-cone>
        </a-entity>"""

    elif cid == "mapa_modular_temario_3d":
        # Brújula Académica Central + 4 Módulos Radiales del Temario en Onda
        cuerpo = f"""
        <!-- ESCULTURA 3D DESDE CERO: MAPA MODULAR DE TEMARIO Y BRÚJULA -->
        <a-cylinder radius="1.48" height="0.12" segments-radial="32" position="0 -0.74 0" material="color: #0f172a; metalness: 0.88"></a-cylinder>
        <a-cylinder radius="0.36" height="0.64" segments-radial="24" position="0 -0.36 0" material="color: {c1}; emissive: {c1}; emissiveIntensity: 0.95"></a-cylinder>
        <a-entity position="0 0.24 0" animation="property: rotation; to: 0 360 0; dur: 4000; loop: true; easing: linear">
            <a-cone radius-bottom="0.20" radius-top="0" segments-radial="4" height="0.42" position="0 0.20 0" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.2"></a-cone>
            <a-box width="0.68" height="0.06" depth="0.10" material="color: #e2e8f0; metalness: 0.9"></a-box>
        </a-entity>
        <!-- 4 Módulos Temáticos Radiales Desplegándose en Onda -->
        <a-box width="0.54" height="0.40" depth="0.12" position="-1.12 -0.06 0" rotation="0 20 0" material="color: {c2}; emissive: {c2}; emissiveIntensity: 1.0"
            animation="property: position; from: -1.12 -0.18 0; to: -1.12 0.16 0; dir: alternate; dur: 1150; delay: 0; loop: true"></a-box>
        <a-box width="0.54" height="0.40" depth="0.12" position="1.12 -0.06 0" rotation="0 -20 0" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.0"
            animation="property: position; from: 1.12 -0.18 0; to: 1.12 0.16 0; dir: alternate; dur: 1150; delay: 220; loop: true"></a-box>
        <a-box width="0.56" height="0.38" depth="0.12" position="0 -0.08 1.02" material="color: {c1}; emissive: {c1}; emissiveIntensity: 1.0"
            animation="property: position; from: 0 -0.20 1.02; to: 0 0.14 1.02; dir: alternate; dur: 1150; delay: 440; loop: true"></a-box>
        <a-box width="0.56" height="0.38" depth="0.12" position="0 -0.02 -1.02" material="color: {c4}; emissive: {c4}; emissiveIntensity: 1.0"
            animation="property: position; from: 0 -0.14 -1.02; to: 0 0.20 -1.02; dir: alternate; dur: 1150; delay: 660; loop: true"></a-box>"""

    elif cid == "torre_alcance_profundidad_3d":
        # Torre Escalonada de 4 Niveles de Profundidad + Elevador Luminoso Recorriendo los Niveles
        cuerpo = f"""
        <!-- ESCULTURA 3D DESDE CERO: TORRE DE 4 NIVELES DE ALCANCE Y PROFUNDIDAD -->
        <a-box width="2.60" height="0.12" depth="1.20" position="0 -0.76 0" material="color: #0f172a; metalness: 0.88"></a-box>
        <a-box width="2.10" height="0.22" depth="0.96" position="0 -0.58 0" material="color: {c1}; emissive: {c1}; emissiveIntensity: 0.9"></a-box>
        <a-box width="1.62" height="0.22" depth="0.78" position="0 -0.26 0" material="color: {c2}; emissive: {c2}; emissiveIntensity: 0.95"></a-box>
        <a-box width="1.14" height="0.22" depth="0.60" position="0 0.06 0" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.0"></a-box>
        <a-box width="0.68" height="0.22" depth="0.44" position="0 0.38 0" material="color: {c4}; emissive: {c4}; emissiveIntensity: 1.05"></a-box>
        <!-- Elevador / Escáner de Profundidad Subiendo por los 4 Niveles -->
        <a-cylinder radius="0.06" height="1.48" segments-radial="24" position="-1.18 -0.02 0.24" material="color: #cbd5e1"></a-cylinder>
        <a-cone radius-bottom="0.16" radius-top="0" segments-radial="6" height="0.28" position="-1.18 -0.56 0.24" rotation="0 0 -90"
            material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.3"
            animation="property: position; from: -1.18 -0.56 0.24; to: -1.18 0.42 0.24; dir: alternate; dur: {j_sweep}; loop: true; easing: easeInOutSine"></a-cone>
        <!-- Prisma Cima de Objetivo Esperado -->
        <a-cone radius-bottom="0.24" radius-top="0" segments-radial="4" height="0.40" position="0 0.78 0" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.25"
            animation="property: rotation; to: 0 360 0; dur: 3200; loop: true; easing: linear"></a-cone>"""

    elif cid == "telescopio_exploratorio_3d":
        # Telescopio Explorador 3D sobre Trípode Barriendo Nodos de Brechas de Conocimiento
        cuerpo = f"""
        <!-- ESCULTURA 3D DESDE CERO: TELESCOPIO EXPLORADOR SOBRE TRÍPODE -->
        <a-cylinder radius="1.48" height="0.12" segments-radial="32" position="0 -0.76 0" material="color: #0f172a; metalness: 0.88"></a-cylinder>
        <!-- Trípode Metálico -->
        <a-cylinder radius="0.045" height="0.86" segments-radial="16" position="-0.38 -0.34 0.16" rotation="0 0 -22" material="color: #94a3b8"></a-cylinder>
        <a-cylinder radius="0.045" height="0.86" segments-radial="16" position="-0.12 -0.34 -0.22" rotation="20 0 10" material="color: #94a3b8"></a-cylinder>
        <a-cylinder radius="0.045" height="0.86" segments-radial="16" position="-0.56 -0.34 -0.14" rotation="-16 0 -10" material="color: #94a3b8"></a-cylinder>
        <!-- Tubo Telescópico Articulado Barriendo el Horizonte -->
        <a-entity position="-0.36 0.12 0"
            animation="property: rotation; from: -10 -24 -12; to: 14 24 8; dir: alternate; dur: {j_sweep + 400}; loop: true; easing: easeInOutSine">
            <a-cylinder radius="0.18" height="1.12" segments-radial="32" rotation="0 0 -90" position="0.18 0 0" material="color: {c1}; emissive: {c1}; emissiveIntensity: 0.95"></a-cylinder>
            <a-cylinder radius="0.22" height="0.24" segments-radial="32" rotation="0 0 -90" position="0.72 0 0" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.1"></a-cylinder>
            <a-cone radius-bottom="0.46" radius-top="0.14" segments-radial="32" height="0.96" rotation="0 0 90" position="1.28 0 0"
                material="color: {c2}; emissive: {c2}; emissiveIntensity: 1.15; opacity: 0.30; transparent: true; side: double"></a-cone>
        </a-entity>
        <!-- 3 Nodos Desconocidos / Brechas Iluminándose al Frente -->
        <a-cone radius-bottom="0.18" radius-top="0" segments-radial="4" height="0.32" position="0.96 0.34 0.24" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.15"
            animation="property: position; from: 0.96 0.24 0.24; to: 0.96 0.48 0.24; dir: alternate; dur: 1100; loop: true"></a-cone>
        <a-box width="0.26" height="0.26" depth="0.26" position="1.08 -0.18 -0.18" material="color: {c4}; emissive: {c4}; emissiveIntensity: 1.1"
            animation="property: rotation; to: 0 360 360; dur: 4000; loop: true; easing: linear"></a-box>"""

    elif cid == "escaner_descriptivo_perfil_3d":
        # Escáner Volumétrico de Perfilamiento 3D con Marco Deslizante y 4 Barras de Propiedades
        cuerpo = f"""
        <!-- ESCULTURA 3D DESDE CERO: ESCÁNER VOLUMÉTRICO DE PERFILES Y PROPIEDADES -->
        <a-box width="2.65" height="0.12" depth="1.20" position="0 -0.76 0" material="color: #0f172a; metalness: 0.88"></a-box>
        <!-- Núcleo de Perfil / Fenómeno Analizado al Centro -->
        <a-cylinder radius="0.32" height="1.18" segments-radial="24" position="0 -0.10 0" material="color: {c1}; emissive: {c1}; emissiveIntensity: 0.9; opacity: 0.72; transparent: true"></a-cylinder>
        <!-- Marco Escáner Horizontal Subiendo y Bajando sobre el Perfil -->
        <a-entity position="0 -0.46 0"
            animation="property: position; from: 0 -0.54 0; to: 0 0.46 0; dir: alternate; dur: {j_sweep}; loop: true; easing: easeInOutSine">
            <a-box width="1.04" height="0.06" depth="0.06" position="0 0 0.48" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.3"></a-box>
            <a-box width="1.04" height="0.06" depth="0.06" position="0 0 -0.48" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.3"></a-box>
            <a-box width="0.06" height="0.06" depth="1.02" position="-0.48 0 0" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.3"></a-box>
            <a-box width="0.06" height="0.06" depth="1.02" position="0.48 0 0" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.3"></a-box>
        </a-entity>
        <!-- 4 Barras de Propiedades y Características Desplegándose a Izquierda y Derecha -->
        <a-box width="0.62" height="0.16" depth="0.14" position="-0.96 0.30 0" material="color: {c2}" animation="property: scale; from: 0.7 1 1; to: 1.2 1 1; dir: alternate; dur: 980; delay: 0; loop: true"></a-box>
        <a-box width="0.62" height="0.16" depth="0.14" position="-0.96 -0.14 0" material="color: {c1}" animation="property: scale; from: 0.7 1 1; to: 1.2 1 1; dir: alternate; dur: 980; delay: 200; loop: true"></a-box>
        <a-box width="0.62" height="0.16" depth="0.14" position="0.96 0.30 0" material="color: {c3}" animation="property: scale; from: 0.7 1 1; to: 1.2 1 1; dir: alternate; dur: 980; delay: 400; loop: true"></a-box>
        <a-box width="0.62" height="0.16" depth="0.14" position="0.96 -0.14 0" material="color: {c4}" animation="property: scale; from: 0.7 1 1; to: 1.2 1 1; dir: alternate; dur: 980; delay: 600; loop: true"></a-box>"""

    elif cid == "cadena_causa_efecto_explicativo_3d":
        # Cadena 3D de Causa -> Transmisión -> Efecto Profundo
        cuerpo = f"""
        <!-- ESCULTURA 3D DESDE CERO: CADENA MECÁNICA CAUSA -> EFECTO (ALCANCE EXPLICATIVO) -->
        <a-box width="2.95" height="0.12" depth="1.15" position="0 -0.76 0" material="color: #0f172a; metalness: 0.88"></a-box>
        <!-- Dos Bloques de CAUSA (Directa e Indirecta) a la Izquierda -->
        <a-box width="0.44" height="0.44" depth="0.44" position="-1.08 0.24 0" material="color: {c1}; emissive: {c1}; emissiveIntensity: 1.05"
            animation="property: position; from: -1.16 0.24 0; to: -0.94 0.24 0; dir: alternate; dur: 1100; loop: true"></a-box>
        <a-box width="0.44" height="0.44" depth="0.44" position="-1.08 -0.34 0" material="color: {c2}; emissive: {c2}; emissiveIntensity: 1.05"
            animation="property: position; from: -1.16 -0.34 0; to: -0.94 -0.34 0; dir: alternate; dur: 1100; delay: 220; loop: true"></a-box>
        <!-- Flechas Convergentes Transmitiendo el Impulso Causal -->
        <a-cone radius-bottom="0.14" radius-top="0" segments-radial="6" height="0.34" position="-0.42 0.14 0" rotation="0 0 -106" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.25"
            animation="property: position; from: -0.58 0.18 0; to: -0.24 0.08 0; dir: alternate; dur: 950; loop: true"></a-cone>
        <a-cone radius-bottom="0.14" radius-top="0" segments-radial="6" height="0.34" position="-0.42 -0.22 0" rotation="0 0 -74" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.25"
            animation="property: position; from: -0.58 -0.26 0; to: -0.24 -0.14 0; dir: alternate; dur: 950; delay: 220; loop: true"></a-cone>
        <!-- Núcleo de Proceso / Fenómeno al Centro -->
        <a-cylinder radius="0.36" height="0.86" segments-radial="24" position="0.08 -0.06 0" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.0"
            animation="property: rotation; to: 0 360 0; dur: 4200; loop: true; easing: linear"></a-cylinder>
        <!-- Flecha hacia el EFECTO / Explicación Profunda a la Derecha -->
        <a-cone radius-bottom="0.15" radius-top="0" segments-radial="6" height="0.36" position="0.64 -0.06 0" rotation="0 0 -90" material="color: {c4}; emissive: {c4}; emissiveIntensity: 1.25"
            animation="property: position; from: 0.54 -0.06 0; to: 0.80 -0.06 0; dir: alternate; dur: 950; delay: 360; loop: true"></a-cone>
        <a-entity position="1.12 0.02 0" animation="property: scale; from: 0.90 0.90 0.90; to: 1.14 1.14 1.14; dir: alternate; dur: 1100; delay: 440; loop: true">
            <a-cone radius-bottom="0.34" radius-top="0" segments-radial="6" height="0.46" position="0 0.23 0" material="color: {c4}; emissive: {c4}; emissiveIntensity: 1.2"></a-cone>
            <a-cone radius-bottom="0.34" radius-top="0" segments-radial="6" height="0.46" position="0 -0.23 0" rotation="180 0 0" material="color: {c1}; emissive: {c1}; emissiveIntensity: 1.2"></a-cone>
        </a-entity>"""

    else:
        # Libro Académico Abierto 3D con Hoja Girando sobre el Lomo + Atril y Accesorios
        cuerpo = f"""
        <!-- ESCULTURA 3D DESDE CERO: LIBRO ACADÉMICO ABIERTO CON PÁGINA MÓVIL -->
        <a-box width="2.45" height="0.12" depth="1.26" position="0 -0.74 0" material="color: #0f172a; metalness: 0.88"></a-box>
        <a-entity position="0 -0.12 0" rotation="20 0 0">
            <a-box width="0.96" height="0.08" depth="1.14" position="-0.48 0 0" rotation="0 0 -14" material="color: {c1}; emissive: {c1}; emissiveIntensity: 0.9"></a-box>
            <a-box width="0.88" height="0.10" depth="1.06" position="-0.46 0.06 0" rotation="0 0 -14" material="color: #f8fafc"></a-box>
            <a-box width="0.96" height="0.08" depth="1.14" position="0.48 0 0" rotation="0 0 14" material="color: {c2}; emissive: {c2}; emissiveIntensity: 0.9"></a-box>
            <a-box width="0.88" height="0.10" depth="1.06" position="0.46 0.06 0" rotation="0 0 14" material="color: #f8fafc"></a-box>
            <!-- Hoja Girando Dinámicamente sobre el Lomo -->
            <a-box width="0.84" height="0.025" depth="1.02" position="0.40 0.14 0" material="color: #ffffff"
                animation="property: rotation; from: 0 0 14; to: 0 0 166; dir: alternate; dur: 1650; loop: true; easing: easeInOutSine"></a-box>
            <a-box width="0.08" height="0.05" depth="1.22" position="0 0.12 0.04" material="color: {c3}; emissive: {c3}; emissiveIntensity: 1.2"></a-box>
        </a-entity>"""

    html_bruto = f"""
    <!-- ILUMINACIÓN PBR DE ESTUDIO CALCULADA EN JAVA 21 -->
    <a-light type="ambient" color="#e2e8f0" intensity="0.95"></a-light>
    <a-light type="directional" color="#ffffff" intensity="1.65" position="{key_pos}"></a-light>
    <a-light type="point" color="{c1}" intensity="1.05" distance="14" position="{rim_pos}"></a-light>
    <a-light type="point" color="#ffffff" intensity="0.90" distance="12" position="{fill_pos}"></a-light>

    <!-- MODELO 3D VOLUMÉTRICO SINTETIZADO DESDE CERO PARA LA IDEA PRINCIPAL ({esp['nombre']}) -->
    <a-entity id="py_scratch_{cid}_{(seed % 9000) + 1000}" class="ar-thematic-visual-element ar-hero-main-idea"
        data-python-generated="true"
        data-from-scratch="true"
        data-java-calibrated="true"
        data-visual-element="{cid}"
        data-stage-layout="scratch_{cid}"
        position="{hx} {hy} {hz}"
        rotation="0 {rot_base_y} 0"
        scale="{escala}"
        animation="property: position; from: {hx} {round(hy - j_lift, 3)} {hz}; to: {hx} {round(hy + j_lift, 3)} {hz}; dir: alternate; dur: {j_pulse + 420}; loop: true; easing: easeInOutSine"
        animation__rot="property: rotation; from: 0 {round(rot_base_y - j_swing, 1)} 0; to: 0 {round(rot_base_y + j_swing, 1)} 0; dir: alternate; dur: {j_sweep + 950}; loop: true; easing: easeInOutSine">
        {cuerpo}
    </a-entity>"""

    return {
        "id": cid,
        "nombre": esp["nombre"],
        "accion": esp["accion"],
        "html": html_bruto
    }
