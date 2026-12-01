#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
python_animation_engine.py
==============================================================================
Motor Contextual Híbrido de Animaciones 3D/AR, Extracción Semántica Profunda (NLP)
y Ensamblador Procedural de Micro-Escenas Compuestas (Python + Three.js / A-Frame).

CARACTERÍSTICAS TÉCNICAS:
1. Extracción Semántica Profunda (Del Texto al Concepto Visual):
   - Extrae sustantivos clave, acciones/verbos, herramientas/instrumentos,
     metáforas visuales, cifras y contexto disciplinar de cada diapositiva.
   - Construye un descriptor JSON rico (`descriptorEscenaCompuesta`) que define:
     * Objeto Protagonista articulado (`heroObject`)
     * De 2 a 3 Elementos Secundarios complementarios (`secondaryElements`) con
       movimientos independientes pero coordinados
     * Jerarquía espacial (`spatialLayout`), ángulo de entrada (`entryAngle`),
       materiales/paleta cromática y ritmo de coreografía.
2. Biblioteca Procedural de Micro-Escenas Compuestas (7 Familias, 14 Hero Objects +
   21 Elementos Secundarios articulados):
   - Ciencia / Investigación / Método Científico: Microscopio articulado (con
     tubo óptico y platina móviles) + matraces con burbujas ascendentes +
     moléculas enlazadas + anillos atómicos orbitales.
   - Tecnología / Software / IA / Redes: Núcleo procesador / servidor cuántico
     con haces de luz pulsantes + paquetes de datos viajando por rutas hacia
     nodos satélite + ondas de escaneo.
   - Ingeniería / Manufactura / Logística / Procesos: Sistema de engranajes
     dentados interconectados girando en sentidos opuestos + brazos robóticos
     articulados + bloques ensamblándose sobre línea de flujo.
   - Finanzas / Ventas / Métricas / Crecimiento: Gráfica de barras 3D
     escalonadas creciendo a distintos ritmos + línea de tendencia ascendente
     luminosa + partículas de impulso.
   - Seguridad / Auditoría / Leyes / Protección: Escudo multicapa translúcido
     con anillo de escaneo láser vertical + candado/nodo central protegido +
     barreras concéntricas.
   - Salud / Biología / Medio Ambiente: Doble hélice de ADN rotando con pulsos
     de energía + estructura celular orgánica con membrana + ecosistema orbital.
   - Estrategia / Negocios / Educación / Temas Personalizados: Composición
     arquitectónica original con plataformas escalonadas, brújula/balanza
     estratégica, nodos conectores y trayectorias orbitales.
3. Regla Estricta de Portada (`es_portada`):
   - `es_portada == True`: Incluye texto animado de bienvenida.
   - `es_portada == False`: CERO TEXTO (0 nodos `<a-text>`, 0 etiquetas en
     texturas Matplotlib/Pillow). Toda la comunicación es 100% visual 3D.
4. Registro Global Anti-Repetición por Presentación:
   - Registra y bloquea cualquier `heroObjectId`, combinación de
     `secondaryElements`, `spatialLayout`, `entryAngle` y `paletaId` ya usados
     en la presentación para forzar composiciones 100% inéditas en cada lámina.
==============================================================================
"""

import os
import re
import sys
import io
import json
import time
import shutil
import base64
import hashlib
import tempfile
import subprocess
import unicodedata

try:
    import cv2
    HAS_CV2 = True
except Exception:
    HAS_CV2 = False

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
JAVA_CLASS_NAME = "JavaAnimationPrecisionEngine"
JAVA_SOURCE_PATH = os.path.join(BASE_DIR, f"{JAVA_CLASS_NAME}.java")
JAVA_CLASS_PATH = os.path.join(BASE_DIR, f"{JAVA_CLASS_NAME}.class")

os.makedirs(PYTHON_ASSETS_DIR, exist_ok=True)


def localizar_ejecutable_java(nombre_bin: str = "java") -> str:
    """
    Localiza el ejecutable java / javac en el PATH del sistema o en las instalaciones
    locales de OpenJDK 21 (JetBrains Runtime / Antigravity JRE).
    """
    en_path = shutil.which(nombre_bin)
    if en_path:
        return en_path

    ext = ".exe" if os.name == "nt" else ""
    candidatos = [
        rf"C:\Program Files\JetBrains\PyCharm 2025.3.2.1\jbr\bin\{nombre_bin}{ext}",
        os.path.expanduser(rf"~\.antigravity\extensions\redhat.java-1.55.0-win32-x64\jre\21.0.11-win32-x86_64\bin\{nombre_bin}{ext}"),
        os.path.expanduser(rf"~\.antigravity\extensions\redhat.java-1.54.0-win32-x64\jre\21.0.10-win32-x86_64\bin\{nombre_bin}{ext}")
    ]
    for c in candidatos:
        if os.path.exists(c):
            return c
    return ""


def invocar_motor_precision_java(semantica: dict, combinacion: dict, target_index: int) -> dict:
    """
    Ejecuta JavaAnimationPrecisionEngine (OpenJDK 21) desde Python para calcular
    con precisión de 64 bits:
    - Resolución de colisiones espaciales (Bounding Sphere Solver)
    - Relaciones exactas de transmisión de engranajes (omega_2 = -omega_1 * R1/R2)
    - Períodos orbitales de la 3ra Ley de Kepler
    - Alturas hidrostáticas y ángulo atan2(dY, dX) de la línea de tendencia financiera
    - Corona de telemetría Vernier de 12 marcadores y vectores de enlace energético
    """
    java_bin = localizar_ejecutable_java("java")
    if not java_bin:
        return {"ok": False}

    if not os.path.exists(JAVA_CLASS_PATH) and os.path.exists(JAVA_SOURCE_PATH):
        javac_bin = localizar_ejecutable_java("javac")
        if javac_bin:
            try:
                subprocess.run(
                    [javac_bin, "-encoding", "UTF-8", JAVA_SOURCE_PATH],
                    cwd=BASE_DIR,
                    timeout=6,
                    check=False
                )
            except Exception:
                pass

    if not os.path.exists(JAVA_CLASS_PATH):
        return {"ok": False}

    pal = combinacion["paleta"]
    req_java = {
        "categoriaId": semantica["categoriaId"],
        "heroId": combinacion["heroObject"]["id"],
        "layoutId": combinacion["disposicion"]["id"],
        "primario": pal["primario"],
        "secundario": pal["secundario"],
        "acento": pal["acento"],
        "contraste": pal["contraste"],
        "seed": int(semantica["seed"]),
        "targetIndex": int(target_index),
        "valoresNumericos": semantica["valoresNumericos"]
    }

    try:
        proc = subprocess.run(
            [java_bin, "-cp", BASE_DIR, JAVA_CLASS_NAME],
            input=json.dumps(req_java),
            capture_output=True,
            text=True,
            encoding="utf-8",
            cwd=BASE_DIR,
            timeout=4
        )
        if proc.returncode == 0 and proc.stdout.strip():
            parsed = json.loads(proc.stdout.strip())
            if isinstance(parsed, dict) and parsed.get("ok"):
                return parsed
    except Exception:
        pass
    return {"ok": False}


def normalizar_ascii(texto: str) -> str:
    if not texto:
        return ""
    nfkd = unicodedata.normalize("NFKD", str(texto))
    limpio = "".join(c for c in nfkd if not unicodedata.combining(c))
    limpio = re.sub(r"[^\x20-\x7E\n]", " ", limpio)
    return re.sub(r"[ \t]+", " ", limpio).strip()


def normalizar_minusculas(texto: str) -> str:
    return normalizar_ascii(texto).lower()


def limpiar_artefactos_ocr_linea(linea: str) -> str:
    """
    Limpia artefactos frecuentes de OCR en español académico (ligaduras, viñetas,
    confusión l/I en artículos 'eI' -> 'el', y caracteres sueltos de logotipos).
    """
    if not linea:
        return ""
    s = str(linea).strip()
    reemplazos = [
        (r"\beI\b", "el"),
        (r"\bEI\b", "El"),
        (r"\bLa\s+indagaci", "la indagaci"),
        (r"\bConvrM1der\b", "Comprender"),
        (r"\bEstucfio\b", "Estudio"),
        (r"\bBemal\b", "Bernal"),
        (r"\bMetodol\*\s*", "Metodología: "),
        (r"\bT[ée]cnu\s*:", "Técnica:"),
        (r"\bEm[#úu]icos\s*:", "Empíricos:"),
        (r"\bEmpmcos\s*:", "Empíricos:"),
        (r"\bespecifica\b", "específica"),
        (r"^[•·\-\*]+\s*", "• "),
    ]
    for pat, rep in reemplazos:
        s = re.sub(pat, rep, s)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def es_ruido_ocr_linea(linea: str) -> bool:
    """
    Descarta ruido de bordes o fragmentos de logotipos de 1-3 caracteres sin sentido.
    """
    if not linea:
        return True
    s = linea.strip()
    letras = re.findall(r"[a-zA-ZáéíóúÁÉÍÓÚñÑ]", s)
    if len(letras) < 3:
        return True
    if len(s) <= 3 and s.lower() not in ("ia", "3d", "ar", "ti", "rh", "kpi", "roi"):
        return True
    if s.lower() in ("(0", "aga", "ano", "oo", "iii"):
        return True
    return False


def extraer_texto_ocr_alta_precision_python(foto_data_url: str = "", foto_path: str = "") -> dict:
    """
    Extrae el texto literal completo de la imagen de la diapositiva combinando:
    1. Escalado bicúbico 2x con OpenCV / Pillow para máxima nitidez tipográfica.
    2. Realce de contraste adaptativo CLAHE para texto dentro de tarjetas de color.
    3. Motor OCR nativo de Windows Runtime (Windows.Media.Ocr.OcrEngine es-MX).
    4. Ordenamiento espacial por coordenadas (y, x) y reconstrucción de párrafos/viñetas.
    """
    img_abs_path = ""
    archivos_temporales = []

    try:
        if foto_path:
            cand = foto_path if os.path.isabs(foto_path) else os.path.join(BASE_DIR, foto_path)
            if os.path.exists(cand):
                img_abs_path = cand

        if not img_abs_path and foto_data_url and "base64," in foto_data_url:
            b64_part = foto_data_url.split("base64,", 1)[1]
            raw_bytes = base64.b64decode(b64_part)
            fd, tmp_in = tempfile.mkstemp(suffix=".png", prefix="slide_in_")
            os.close(fd)
            with open(tmp_in, "wb") as f:
                f.write(raw_bytes)
            img_abs_path = tmp_in
            archivos_temporales.append(tmp_in)

        if not img_abs_path or not os.path.exists(img_abs_path):
            return {"ok": False, "lineas": [], "bloques": [], "textoCompleto": ""}

        pass1_path = img_abs_path
        pass2_path = ""

        if HAS_CV2:
            img_cv = cv2.imread(img_abs_path)
            if img_cv is not None:
                h, w = img_cv.shape[:2]
                escala = 2 if max(w, h) <= 1600 else 1
                up = cv2.resize(img_cv, (w * escala, h * escala), interpolation=cv2.INTER_CUBIC) if escala > 1 else img_cv
                fd1, p1 = tempfile.mkstemp(suffix=".png", prefix="slide_ocr_p1_")
                os.close(fd1)
                cv2.imwrite(p1, up)
                pass1_path = p1
                archivos_temporales.append(p1)

                gray = cv2.cvtColor(up, cv2.COLOR_BGR2GRAY)
                clahe = cv2.createCLAHE(clipLimit=2.2, tileGridSize=(8, 8)).apply(gray)
                fd2, p2 = tempfile.mkstemp(suffix=".png", prefix="slide_ocr_p2_")
                os.close(fd2)
                cv2.imwrite(p2, clahe)
                pass2_path = p2
                archivos_temporales.append(p2)
        elif HAS_PILLOW:
            with Image.open(img_abs_path) as pil_im:
                pil_rgb = pil_im.convert("RGB")
                w, h = pil_rgb.size
                if max(w, h) <= 1600:
                    pil_up = pil_rgb.resize((w * 2, h * 2), Image.Resampling.LANCZOS)
                    fd1, p1 = tempfile.mkstemp(suffix=".png", prefix="slide_ocr_p1_")
                    os.close(fd1)
                    pil_up.save(p1, "PNG")
                    pass1_path = p1
                    archivos_temporales.append(p1)

        rutas_ocr = [p for p in [pass1_path, pass2_path] if p and os.path.exists(p)]
        if not rutas_ocr:
            return {"ok": False, "lineas": [], "bloques": [], "textoCompleto": ""}

        rutas_ps_array = ", ".join(f"'{p.replace(chr(39), chr(39)*2)}'" for p in rutas_ocr)
        ps_script = f"""
        [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
        Add-Type -AssemblyName System.Runtime.WindowsRuntime
        $asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {{ $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' }})[0]
        Function Await($WinRtTask, $ResultType) {{
            $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
            $netTask = $asTask.Invoke($null, @($WinRtTask))
            $netTask.Wait(-1) | Out-Null
            $netTask.Result
        }}
        [Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime] | Out-Null
        [Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics,ContentType=WindowsRuntime] | Out-Null
        [Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime] | Out-Null
        $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()

        $out = @{{ pass1 = @(); pass2 = @() }}
        $paths = @({rutas_ps_array})
        for ($i = 0; $i -lt $paths.Count; $i++) {{
            $key = if ($i -eq 0) {{ 'pass1' }} else {{ 'pass2' }}
            $p = $paths[$i]
            $file = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($p)) ([Windows.Storage.StorageFile])
            $stream = Await ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
            $decoder = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
            $bitmap = Await ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
            $res = Await ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
            foreach ($line in $res.Lines) {{
                $y = ($line.Words | ForEach-Object {{ $_.BoundingRect.Y }} | Measure-Object -Average).Average
                $x = ($line.Words | ForEach-Object {{ $_.BoundingRect.X }} | Measure-Object -Minimum).Minimum
                $hLine = ($line.Words | ForEach-Object {{ $_.BoundingRect.Height }} | Measure-Object -Average).Average
                $out[$key] += @{{ text = $line.Text; y = [math]::Round($y, 1); x = [math]::Round($x, 1); h = [math]::Round($hLine, 1) }}
            }}
            $stream.Dispose()
        }}
        $out | ConvertTo-Json -Depth 5 -Compress
        """

        proc = subprocess.run(
            ["powershell", "-NoProfile", "-Command", ps_script],
            capture_output=True,
            text=True,
            encoding="utf-8",
            timeout=10
        )
        if proc.returncode != 0 or not proc.stdout.strip():
            return {"ok": False, "lineas": [], "bloques": [], "textoCompleto": ""}

        raw_out = json.loads(proc.stdout.strip())
        pass1_items = raw_out.get("pass1") or []
        pass2_items = raw_out.get("pass2") or []
        if isinstance(pass1_items, dict):
            pass1_items = [pass1_items]
        if isinstance(pass2_items, dict):
            pass2_items = [pass2_items]

        # Tomar pass1 como base y completar o reparar con pass2 si pass2 tiene línea en una Y no cubierta
        items_combinados = []
        for it in pass1_items:
            txt = limpiar_artefactos_ocr_linea(it.get("text", ""))
            if not es_ruido_ocr_linea(txt):
                items_combinados.append({
                    "text": txt,
                    "y": float(it.get("y", 0.0)),
                    "x": float(it.get("x", 0.0)),
                    "h": float(it.get("h", 24.0))
                })

        for it2 in pass2_items:
            txt2 = limpiar_artefactos_ocr_linea(it2.get("text", ""))
            if es_ruido_ocr_linea(txt2):
                continue
            y2 = float(it2.get("y", 0.0))
            existe_cercano = any(abs(it1["y"] - y2) < 18.0 for it1 in items_combinados)
            if not existe_cercano:
                items_combinados.append({
                    "text": txt2,
                    "y": y2,
                    "x": float(it2.get("x", 0.0)),
                    "h": float(it2.get("h", 24.0))
                })

        items_combinados.sort(key=lambda item: (round(item["y"] / 14.0), item["x"]))
        lineas_limpias = [it["text"] for it in items_combinados]

        # Reconstruir bloques lógicos (uniendo renglones continuos de un mismo párrafo o viñeta)
        bloques = []
        for it in items_combinados:
            txt = it["text"]
            if not bloques:
                bloques.append({"text": txt, "y_end": it["y"], "x": it["x"], "h": it["h"]})
                continue

            prev = bloques[-1]
            dy = it["y"] - prev["y_end"]
            continua_frase = prev["text"].endswith(",") or (len(txt) > 0 and txt[0].islower())
            es_encabezado_inst = any(
                prev["text"].lower().startswith(inst)
                for inst in ("universidad autónoma", "universidad autonoma", "facultad de")
            )
            es_nuevo_bloque = (
                es_encabezado_inst
                or dy > max(62.0, prev["h"] * 2.25)
                or txt.startswith("•")
                or bool(re.match(r"^\d+(\.\d+)*\s+", txt))
                or txt.startswith("¿")
                or bool(re.match(r"^[A-ZÁÉÍÓÚÑ][a-záéíóúñA-ZÁÉÍÓÚÑ\-]{2,22}\s*:", txt))
                or prev["text"].endswith(".")
                or prev["text"].endswith("?")
                or prev["text"].endswith("!")
                or (len(prev["text"].split()) <= 4 and not continua_frase)
            )
            if (continua_frase or not es_nuevo_bloque) and not es_encabezado_inst and abs(it["x"] - prev["x"]) <= 55.0:
                prev["text"] = f"{prev['text']} {txt}".strip()
                prev["y_end"] = it["y"]
            else:
                bloques.append({"text": txt, "y_end": it["y"], "x": it["x"], "h": it["h"]})

        bloques_texto = [b["text"] for b in bloques]
        texto_completo = "\n".join(bloques_texto)
        return {
            "ok": len(lineas_limpias) > 0,
            "lineas": lineas_limpias,
            "bloques": bloques_texto,
            "textoCompleto": texto_completo
        }
    except Exception:
        return {"ok": False, "lineas": [], "bloques": [], "textoCompleto": ""}
    finally:
        for tmp_f in archivos_temporales:
            try:
                if os.path.exists(tmp_f):
                    os.remove(tmp_f)
            except Exception:
                pass


def hash_deterministico(texto: str) -> int:
    digest = hashlib.sha256(str(texto or "diapositiva_uabc").encode("utf-8")).hexdigest()
    return int(digest[:8], 16)


def determinar_es_portada(payload: dict) -> bool:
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
# CATÁLOGO DE DIMENSIONES VISUALES, COMPOSICIONES Y MICRO-ESCENAS COMPUESTAS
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
        "etiqueta": "Revelado Multicapa desde Profundidad Z",
        "fromOffset": [0.0, 0.0, -0.55],
        "toOffset": [0.0, 0.14, 0.14]
    },
    {
        "id": "cascada_lateral_stagger",
        "etiqueta": "Despliegue Lateral Escalonado (Stagger Direccional)",
        "fromOffset": [-0.36, -0.08, 0.0],
        "toOffset": [0.16, 0.12, 0.08]
    },
    {
        "id": "ejes_opuestos_alternados",
        "etiqueta": "Convergencia desde Ejes Opuestos en Contraste",
        "fromOffset": [0.34, 0.14, -0.12],
        "toOffset": [-0.14, -0.06, 0.12]
    },
    {
        "id": "ascenso_vertical_progresivo",
        "etiqueta": "Emergencia Vertical desde la Plataforma Base",
        "fromOffset": [0.0, -0.38, 0.0],
        "toOffset": [0.0, 0.22, 0.1]
    },
    {
        "id": "orbita_radial_expansiva",
        "etiqueta": "Expansión Radial desde el Núcleo del Marcador",
        "fromOffset": [-0.22, -0.14, -0.25],
        "toOffset": [0.22, 0.16, 0.18]
    }
]

DISPOSICIONES_ESPACIALES = [
    {
        "id": "arco_panoramico",
        "etiqueta": "Central con Satélites en Arco Panorámico sobre Pedestales",
        "heroPos": [0.0, -0.15, 0.72],
        "secSlots": [
            {"pos": [-2.25, -0.25, 0.48], "rot": [3, 22, 0]},
            {"pos": [2.25, -0.25, 0.48], "rot": [3, -22, 0]},
            {"pos": [0.0, 1.22, 0.22], "rot": [6, 0, 0]}
        ],
        "panelPythonPos": [0.0, 1.35, -0.55],
        "panelPythonRot": [6, 0, 0]
    },
    {
        "id": "columnas_opuestas_duales",
        "etiqueta": "Diorama Comparativo en Flancos Opuestos sobre Escenario",
        "heroPos": [0.0, -0.18, 0.76],
        "secSlots": [
            {"pos": [-2.32, -0.22, 0.56], "rot": [3, 24, 0]},
            {"pos": [2.32, -0.22, 0.56], "rot": [3, -24, 0]},
            {"pos": [0.0, 1.26, 0.28], "rot": [6, 0, 0]}
        ],
        "panelPythonPos": [0.0, 1.38, -0.52],
        "panelPythonRot": [5, 0, 0]
    },
    {
        "id": "escalera_diagonal_3d",
        "etiqueta": "Flujo Progresivo Escalonado en 3 Pedestales",
        "heroPos": [0.0, -0.12, 0.74],
        "secSlots": [
            {"pos": [-2.35, -0.42, 0.52], "rot": [0, 22, 0]},
            {"pos": [2.35, 0.12, 0.52], "rot": [4, -22, 0]},
            {"pos": [0.0, 1.24, 0.24], "rot": [6, 0, 0]}
        ],
        "panelPythonPos": [0.0, 1.36, -0.54],
        "panelPythonRot": [6, 0, 0]
    },
    {
        "id": "constelacion_multicapa_z",
        "etiqueta": "Capas de Profundidad Z sobre Plataforma",
        "heroPos": [0.0, -0.10, 0.82],
        "secSlots": [
            {"pos": [-2.20, -0.20, 0.38], "rot": [4, 20, 0]},
            {"pos": [2.20, -0.20, 0.38], "rot": [4, -20, 0]},
            {"pos": [0.0, 1.28, 0.18], "rot": [7, 0, 0]}
        ],
        "panelPythonPos": [0.0, 1.40, -0.58],
        "panelPythonRot": [6, 0, 0]
    },
    {
        "id": "diamante_orbital",
        "etiqueta": "Formación Simétrica en Escenario 360°",
        "heroPos": [0.0, -0.14, 0.75],
        "secSlots": [
            {"pos": [-2.28, -0.18, 0.50], "rot": [4, 21, 0]},
            {"pos": [2.28, -0.18, 0.50], "rot": [4, -21, 0]},
            {"pos": [0.0, 1.25, 0.25], "rot": [6, 0, 0]}
        ],
        "panelPythonPos": [0.0, 1.36, -0.52],
        "panelPythonRot": [5, 0, 0]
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
        "nombre": "Variante 1 • Laboratorio Científico Articulado, Microscopio Óptico y Matraces Reactivos",
        "descripcion": "Micro-escena de laboratorio con microscopio articulado en movimiento, matraces con burbujas ascendentes y enlaces moleculares.",
        "afinidades": ["ciencia_investigacion", "salud_biologia"]
    },
    {
        "id": "arq_1_cyber",
        "indice": 1,
        "nombre": "Variante 2 • Núcleo Procesador de IA, Servidor Cuántico y Rutas de Paquetes de Datos",
        "descripcion": "Micro-escena tecnológica con procesador central pulsante, paquetes de datos viajando hacia satélites y ondas de escaneo.",
        "afinidades": ["tecnologia_redes_ia", "ingenieria_procesos"]
    },
    {
        "id": "arq_2_ejecutivo",
        "indice": 2,
        "nombre": "Variante 3 • Escenario Analítico de Finanzas, Barras 3D Escalonadas y Tendencia Luminosa",
        "descripcion": "Micro-escena financiera con torres de métricas creciendo a distintos ritmos, curva de tendencia ascendente y partículas de impulso.",
        "afinidades": ["finanzas_metricas", "estrategia_educacion"]
    },
    {
        "id": "arq_3_aula",
        "indice": 3,
        "nombre": "Variante 4 • Composición Arquitectónica Conceptual, Brújula Estratégica y Nodos Conectores",
        "descripcion": "Micro-escena conceptual con plataformas escalonadas, giroscopio estratégico, libro proyector y satélites orbitales.",
        "afinidades": ["estrategia_educacion", "ciencia_investigacion"]
    },
    {
        "id": "arq_4_observatorio",
        "indice": 4,
        "nombre": "Variante 5 • Observatorio Cuántico de Telemetría, Anillos KPI y Balanza de Precisión",
        "descripcion": "Micro-escena de medición con anillos concéntricos de progreso, balanza articulada y columnas cuantitativas.",
        "afinidades": ["finanzas_metricas", "tecnologia_redes_ia"]
    },
    {
        "id": "arq_5_espiral",
        "indice": 5,
        "nombre": "Variante 6 • Complejo Industrial de Engranajes Sincronizados, Brazo Articulado y Línea de Flujo",
        "descripcion": "Micro-escena de ingeniería con tren de engranajes dentados en rotación opuesta, brazo robótico y cinta de ensamblaje.",
        "afinidades": ["ingenieria_procesos", "tecnologia_redes_ia"]
    },
    {
        "id": "arq_6_comparativo",
        "indice": 6,
        "nombre": "Variante 7 • Bóveda de Ciberseguridad, Escudo Multicapa con Escáner Láser y Candado 3D",
        "descripcion": "Micro-escena de seguridad y auditoría con escudo translúcido, haz láser vertical, candado cuántico y barreras concéntricas.",
        "afinidades": ["seguridad_normas", "estrategia_educacion"]
    },
    {
        "id": "arq_7_multicapa_z",
        "indice": 7,
        "nombre": "Variante 8 • Ecosistema Biomédico, Doble Hélice de ADN Pulsante y Estructura Celular",
        "descripcion": "Micro-escena biológica con cadena de ADN articulada, célula orgánica translúcida con núcleo y esporas de energía flotantes.",
        "afinidades": ["salud_biologia", "ciencia_investigacion"]
    }
]

# Catálogo creativo de 20 escenas 3D únicas vinculadas directamente a la Idea Principal (cero clones, cero relleno)
CATALOGO_HERO_OBJECTS = [
    {
        "id": "hero_mapa_temario_modular",
        "categoriaId": "estructura_pasos",
        "nombre": "Mapa Modular 3D de Estructura, Temario y Ruta Conceptual",
        "keywordsDirectas": ["temario", "estructura y temario", "mapa", "indice", "unidades", "epistemologicas", "contenidos", "temas del curso"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_arbol_taxonomico_metodos",
        "categoriaId": "clasificacion_comparativa",
        "nombre": "Árbol Taxonómico 3D de Tipos y Clasificación de Métodos",
        "keywordsDirectas": ["tipos de metodos", "tipos de", "clasificacion", "taxonomia", "tipologia", "metodologia, metodo, tecnica", "empiricos", "teorico-logicos"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_ciclo_metodo_cientifico",
        "categoriaId": "ciencia_investigacion",
        "nombre": "Ciclo Articulado 3D del Método Científico (4 Estaciones)",
        "keywordsDirectas": ["el metodo cientifico", "procedimiento riguroso", "logico y reproducible", "reproducible", "ciclo cientifico", "riguroso"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_microscopio_articulado",
        "categoriaId": "ciencia_investigacion",
        "nombre": "Estación de Microscopio Binocular, Matraz y Tubos de Ensayo",
        "keywordsDirectas": ["fases del metodo", "observacion y exploracion", "observacion", "microscopio", "laboratorio", "muestra", "hipotesis"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_estacion_matraces_lab",
        "categoriaId": "ciencia_investigacion",
        "nombre": "Mesa Experimental 3D con Matraz, Vaso Agitador y Mechero",
        "keywordsDirectas": ["experimento", "experimentacion", "matraz", "quimica", "reactivo", "prueba experimental", "ensayo"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_lupa_evidencia_empirica",
        "categoriaId": "ciencia_investigacion",
        "nombre": "Lupa Científica 3D Inspeccionando Evidencia y Realidad Empírica",
        "keywordsDirectas": ["fuente de informacion", "referencia es la", "evidencia", "factico", "empirica", "caracteristicas del metodo (1)", "hechos reales", "realidad"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_mecanismo_autocorreccion",
        "categoriaId": "estrategia_educacion",
        "nombre": "Mecanismo Calibrador 3D de Autocorrección y Nuevos Hallazgos",
        "keywordsDirectas": ["nuevos hallazgos", "incorporar", "corregir", "autocorrectivo", "caracteristicas del metodo (2)", "retroalimentacion", "verificable", "perfectible"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_triada_enfoques_3d",
        "categoriaId": "clasificacion_comparativa",
        "nombre": "Tríada 3D de los Tres Grandes Enfoques de Investigación",
        "keywordsDirectas": ["enfoques de investigacion", "tres grandes enfoques", "tres enfoques", "mixto", "perspectivas de investigacion"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_grafica_barras_tendencia",
        "categoriaId": "finanzas_metricas",
        "nombre": "Estación Cuantitativa 3D: Gráfica de Barras, Ejes y Tendencia",
        "keywordsDirectas": ["cuantitativo", "medirse numericamente", "numericamente", "estadistica", "finanzas", "ventas", "metricas", "kpi", "porcentaje", "muestreo", "deductiva"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_mesa_dialogo_cualitativo",
        "categoriaId": "clasificacion_comparativa",
        "nombre": "Mesa Interpretativa 3D de Investigación Cualitativa y Social",
        "keywordsDirectas": ["cualitativo", "construye social", "interactivamente", "significados", "interpretaciones", "entrevista", "flexibilidad", "circular", "perspectivas"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_balanza_comparativa",
        "categoriaId": "clasificacion_comparativa",
        "nombre": "Balanza Analítica 3D de Contraste y Equilibrio",
        "keywordsDirectas": ["balanza", "comparacion", "comparativa", "ventajas", "desventajas", "versus", "contraste", "diferencia"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_columnas_comparativas",
        "categoriaId": "clasificacion_comparativa",
        "nombre": "Columnas Comparativas Duales 3D de Atributos",
        "keywordsDirectas": ["dual", "dos columnas", "paralelo", "dicotomia", "comparar", "contraste"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_escalera_etapas",
        "categoriaId": "estructura_pasos",
        "nombre": "Escalera Progresiva 3D de Alcances y Etapas Secuenciales",
        "keywordsDirectas": ["alcances", "exploratorio", "descriptivo", "correlacional", "explicativo", "escalera", "niveles", "etapas"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_tren_engranajes_industriales",
        "categoriaId": "ingenieria_procesos",
        "nombre": "Sistema Mecánico de 3 Engranajes Dentados y Banda",
        "keywordsDirectas": ["engranaje", "ingenieria", "manufactura", "produccion", "operacion", "industrial", "maquinaria", "logistica"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_celda_manufactura_robotica",
        "categoriaId": "ingenieria_procesos",
        "nombre": "Brazo Robótico Articulado de Precisión Operativa",
        "keywordsDirectas": ["robot", "automatizacion", "ensamblaje", "celda", "planta", "cadena de suministro"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_servidor_holografico_cloud",
        "categoriaId": "tecnologia_redes_ia",
        "nombre": "Torre Servidor Blade 3D con LEDs y Turbina",
        "keywordsDirectas": ["servidor", "nube", "cloud", "redes", "software", "base de datos", "programacion", "algoritmo", "inteligencia artificial", "tecnologia"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_escudo_multicapa_laser",
        "categoriaId": "seguridad_normas",
        "nombre": "Escudo Hexagonal 3D con Candado Blindado y Verificación",
        "keywordsDirectas": ["seguridad", "norma", "normatividad", "auditoria", "ley", "legal", "proteccion", "riesgo", "cumplimiento", "privacidad", "cifrado"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_doble_helice_adn",
        "categoriaId": "salud_biologia",
        "nombre": "Doble Hélice de ADN 3D sobre Soporte de Laboratorio",
        "keywordsDirectas": ["adn", "genetica", "biologia", "salud", "medicina", "celula", "clinico", "anatomia"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_libro_academico_abierto",
        "categoriaId": "estrategia_educacion",
        "nombre": "Libro Académico Abierto 3D con Página Móvil y Accesorios",
        "keywordsDirectas": ["introduccion", "fundamentos", "asignatura", "universidad", "educacion", "aprendizaje", "marco teorico", "lectura", "conocimiento"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_arquitectura_estrategica",
        "categoriaId": "estrategia_educacion",
        "nombre": "Templete Conceptual 3D de 4 Pilares y Síntesis",
        "keywordsDirectas": ["pilares", "estrategia", "planeacion", "administracion", "organizacion", "principios", "objetivo general"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_piramide_deductiva_inductiva",
        "categoriaId": "estructura_pasos",
        "nombre": "Pirámide Lógica Deductiva 3D (De lo General a lo Particular)",
        "keywordsDirectas": ["razonado", "razonados", "general a lo particular", "particular a lo general", "deductivo", "inductivo", "estructura analitica", "silogismo", "premisa"],
        "secundariosCompatibles": []
    },
    {
        "id": "hero_matriz_descomposicion_cognitiva",
        "categoriaId": "ciencia_investigacion",
        "nombre": "Matriz Cognitiva 3D de Descomposición Analítica en Partes",
        "keywordsDirectas": ["cognitivos", "cognitivo", "partes o elementos", "elementos constitutivos", "descomponer", "analitico", "sintetico", "problema en sus partes"],
        "secundariosCompatibles": []
    }
]


# ==============================================================================
# 1. EXTRACCIÓN SEMÁNTICA PROFUNDA EN PYTHON (NLP DEL TEXTO AL CONCEPTO VISUAL)
# ==============================================================================
def limpiar_plantilla_reporte(texto: str) -> str:
    """
    Elimina encabezados de plantilla del reporte del sistema para que el análisis
    semántico se enfoque 100% en el texto real y la información de la diapositiva.
    """
    if not texto:
        return ""
    lineas_utiles = []
    patrones_ignorar = [
        r"^[⭐📝📖💡🎬🖼️📌📑📊🎯]+\s*\d*\.?",
        r"^(Dimensiones y formato|Contraste y calidad|Paleta crom[aá]tica dominante|Estructura visual|Motor de generaci[oó]n|Objeto Protagonista 3D|Elementos Secundarios 3D|Modelo 3D principal|Coreograf[ií]a y movimiento|Calibraci[oó]n Java 21)\s*:",
        r"^\d+\s*[x×]\s*\d+\s*px",
    ]
    for lin in str(texto).splitlines():
        l_strip = lin.strip()
        if not l_strip:
            continue
        l_sin_bullet = re.sub(r"^[•\-\*]+\s*", "", l_strip).strip()
        if any(re.search(pat, l_sin_bullet, flags=re.I) for pat in patrones_ignorar):
            continue
        l_limpia = re.sub(
            r"^(Idea principal de la diapositiva|T[ií]tulo\s*/?\s*Tema central detectado|T[ií]tulo\s*/?\s*Tema central|Presentaci[oó]n\s*/?\s*Unidad|[ÁA]rea\s*/?\s*Clasificaci[oó]n disciplinar|Clasificaci[oó]n disciplinar|Coreograf[ií]a visual recomendada|Conceptos nucleares|S[ií]ntesis tem[aá]tica|Informaci[oó]n principal que proporciona|Dato detectado #\d+ en l[aá]mina)\s*:\s*",
            "",
            l_sin_bullet,
            flags=re.I
        ).strip()
        if l_limpia:
            lineas_utiles.append(l_limpia)
    return "\n".join(lineas_utiles)


def corregir_typos_ocr_semantico(texto: str) -> str:
    """
    Corrige errores frecuentes de OCR en diapositivas académicas en español para
    que tanto la 'Idea principal' mostrada como la clasificación semántica detecten
    con precisión todos los conceptos clave reales.
    """
    if not texto:
        return ""
    s = str(texto)
    reemplazos = [
        (r"\bCuantitatwo\b", "Cuantitativo"),
        (r"\bcuantitatwo\b", "cuantitativo"),
        (r"\bCientffica\b", "Científica"),
        (r"\bcientffica\b", "científica"),
        (r"\breaEdad\b", "realidad"),
        (r"\bReaEdad\b", "Realidad"),
        (r"\bhcorporar\b", "incorporar"),
        (r"\bHcorporar\b", "Incorporar"),
        (r"\bcorre\$", "corregir"),
        (r"\bCorre\$", "Corregir"),
        (r"\bsigrificados\b", "significados"),
        (r"\bSigrificados\b", "Significados"),
        (r"\biltervetaciones\b", "interpretaciones"),
        (r"\bIltervetaciones\b", "Interpretaciones"),
        (r"\bFbxNdad\b", "Flexibilidad"),
        (r"\bfbxndad\b", "flexibilidad"),
        (r"\bCirctiar\b", "Circular"),
        (r"\bcirctiar\b", "circular"),
        (r"T[ée]c[±\+\*]+as\s*de", "Técnicas de"),
        (r"t[ée]c[±\+\*]+as\s*de", "técnicas de"),
        (r"T[ée]c[±\+\*]+as\b", "Técnicas"),
        (r"t[ée]c[±\+\*]+as\b", "técnicas"),
        (r"\bConvrM1der\b", "Comprender"),
        (r"\bEstucfio\b", "Estudio"),
        (r"\bEm[#úu]icos\b", "Empíricos"),
        (r"\bEmpmcos\b", "Empíricos"),
        (r"\bMetodol\*\s*", "Metodología: "),
        (r"\bgeneraKzar\b", "generalizar"),
        (r"\bAnaEtica\b", "Analítica"),
        (r"\bAna[üu]tica\b", "Analítica"),
        (r"\bEjenvlo\b", "Ejemplo"),
        (r"\bmplo\b", "Ejemplo"),
        (r"\bDe\s+10\s+general\s+a\s+10\s+particular\b", "De lo general a lo particular"),
        (r"\beI\b", "el"),
        (r"\bEI\b", "El"),
    ]
    for pat, rep in reemplazos:
        s = re.sub(pat, rep, s)
    return s


def resolver_ruta_foto_diapositiva(payload: dict) -> str:
    """
    Si el payload no incluye fotoPath, busca la ruta de imagen en diapositivas.json
    a partir del id o nombreDiapositiva.
    """
    foto_path = str(payload.get("fotoPath") or payload.get("foto") or "").strip()
    if foto_path:
        cand = foto_path if os.path.isabs(foto_path) else os.path.join(BASE_DIR, foto_path)
        if os.path.exists(cand):
            return cand

    id_buscado = str(payload.get("id") or "").strip()
    diap_buscada = normalizar_minusculas(payload.get("nombreDiapositiva") or "")
    if os.path.exists(DIAPOSITIVAS_JSON_PATH) and (id_buscado or diap_buscada):
        try:
            with open(DIAPOSITIVAS_JSON_PATH, "r", encoding="utf-8") as f:
                db = json.load(f)
                for item in db.get("diapositivas", []):
                    if (id_buscado and str(item.get("id")) == id_buscado) or (
                        diap_buscada and normalizar_minusculas(item.get("nombreDiapositiva") or "") == diap_buscada
                    ):
                        f_rel = str(item.get("foto") or "").strip()
                        if f_rel:
                            cand = os.path.join(BASE_DIR, f_rel)
                            if os.path.exists(cand):
                                return cand
        except Exception:
            pass
    return ""


def sintetizar_informacion_diapositiva_python(
    ocr_data: dict,
    nombre_pres: str,
    nombre_diap: str,
    texto_alternativo: str = ""
) -> dict:
    """
    Analiza el texto extraído de la diapositiva para determinar con precisión:
    1. El texto íntegro y bloques de lectura de la lámina.
    2. ¿De qué trata la diapositiva? (Síntesis temática real basada en su texto).
    3. ¿Qué información proporciona? (Definiciones, objetivos, subtemas, clasificaciones y datos).
    4. Conceptos clave reales extraídos del texto de la diapositiva.
    """
    lineas_ocr = [corregir_typos_ocr_semantico(l) for l in (ocr_data.get("lineas") or [])]
    bloques = [corregir_typos_ocr_semantico(b) for b in (ocr_data.get("bloques") or [])]

    if not bloques and texto_alternativo:
        texto_limpio_alt = corregir_typos_ocr_semantico(limpiar_plantilla_reporte(texto_alternativo))
        bloques = [l.strip() for l in texto_limpio_alt.splitlines() if len(l.strip()) >= 4]
        if not lineas_ocr:
            lineas_ocr = list(bloques)

    # Identificar título principal y subtítulo real en el texto extraído
    titulo_detectado = nombre_diap or "Diapositiva"
    subtitulo_detectado = nombre_pres or ""
    definiciones_y_puntos = []
    encabezados_seccion = []
    parrafos_explicativos = []

    instituciones_prefijo = ("universidad autónoma", "universidad autonoma", "uabc", "facultad de")
    candidatos_titulo = [
        b for b in bloques
        if not any(b.lower().startswith(inst) for inst in instituciones_prefijo)
    ]
    if candidatos_titulo:
        titulo_detectado = re.sub(r"^[•\-\*]+\s*", "", candidatos_titulo[0]).strip()
        if len(candidatos_titulo) > 1:
            subtitulo_detectado = re.sub(r"^[•\-\*]+\s*", "", candidatos_titulo[1]).strip()
    elif bloques:
        titulo_detectado = re.sub(r"^[•\-\*]+\s*", "", bloques[0]).strip()

    for b in bloques:
        b_clean = re.sub(r"^[•\-\*]+\s*", "", b).strip()
        if not b_clean:
            continue
        # Detectar puntos numerados (1.1 ..., 1.2 ...), definiciones (Concepto: ...), preguntas (¿Qué es...?) o párrafos
        if re.match(r"^\d+(\.\d+)+\s+", b_clean) or ":" in b_clean:
            definiciones_y_puntos.append(b_clean)
        elif b_clean.startswith("¿") and b_clean.endswith("?"):
            encabezados_seccion.append(b_clean)
        elif len(b_clean.split()) >= 6:
            parrafos_explicativos.append(b_clean)
        elif b_clean != titulo_detectado:
            encabezados_seccion.append(b_clean)

    # Construir "¿De qué trata la diapositiva?" basado directamente en el texto leído
    if bloques:
        resumen_partes = []
        if any( any(b.lower().startswith(inst) for inst in instituciones_prefijo) for b in bloques[:2] ) or any("profesor:" in b.lower() or "asignatura:" in b.lower() for b in bloques):
            # Es una lámina de portada o presentación de asignatura/unidad
            asig = next((b for b in bloques if "asignatura:" in b.lower() or "fundamentos" in b.lower()), titulo_detectado)
            unidad = next((b for b in bloques if "unidad" in b.lower()), subtitulo_detectado)
            prof = next((b for b in bloques if "profesor" in b.lower() or "dr." in b.lower() or "docente" in b.lower()), "")
            enfoque = next((b for b in bloques if b not in (asig, unidad, prof) and not any(b.lower().startswith(i) for i in instituciones_prefijo)), "")
            resumen_partes.append(
                f"Esta diapositiva corresponde a la presentación introductoria/portada de \"{titulo_detectado}\""
                + (f" ({enfoque})" if enfoque else "")
                + (f", enfocada en \"{unidad}\"" if unidad else "")
                + (f", impartida por {prof}" if prof else "")
                + "."
            )
        else:
            resumen_partes.append(f"La diapositiva aborda de forma central el tema \"{titulo_detectado}\" dentro de \"{nombre_pres}\".")
            if parrafos_explicativos:
                resumen_partes.append(f"Expone específicamente que: {parrafos_explicativos[0]}")
            if encabezados_seccion:
                resumen_partes.append(f"Organiza su contenido en torno a: {', '.join(encabezados_seccion[:4])}.")
            if definiciones_y_puntos:
                resumen_partes.append(f"Desarrolla {len(definiciones_y_puntos)} puntos temáticos/definiciones clave ({'; '.join(definiciones_y_puntos[:3])}).")
        de_que_trata = " ".join(resumen_partes).strip()
    else:
        de_que_trata = (
            f"La diapositiva desarrolla el tema \"{nombre_diap}\" perteneciente a la presentación \"{nombre_pres}\", "
            f"exponiendo sus conceptos fundamentales, estructura teórica y aplicaciones."
        )

    # Construir "¿Qué información proporciona la diapositiva?" con todos los puntos reales del texto
    informacion_proporcionada = []
    for p in parrafos_explicativos:
        informacion_proporcionada.append(f"Explicación central: {p}")
    for d in definiciones_y_puntos:
        informacion_proporcionada.append(d)
    for enc in encabezados_seccion:
        if not any(enc in item for item in informacion_proporcionada):
            informacion_proporcionada.append(f"Sección / Eje temático: {enc}")
    for b in bloques:
        b_clean = re.sub(r"^[•\-\*]+\s*", "", b).strip()
        if b_clean and not any(b_clean in item for item in informacion_proporcionada):
            informacion_proporcionada.append(b_clean)

    if not informacion_proporcionada:
        informacion_proporcionada = [
            f"Tema central: {nombre_diap} ({nombre_pres})",
            f"Síntesis conceptual y fundamentos de {nombre_diap}"
        ]

    # Extraer conceptos clave reales priorizando términos definidos (Antes de ':') y sustantivos del texto
    conceptos_reales = []
    stopwords_conceptos = {
        "para", "como", "este", "esta", "estos", "estas", "sobre", "entre",
        "desde", "hasta", "donde", "cuando", "porque", "unidad", "tema",
        "diapositiva", "presentacion", "clase", "introduccion", "parte",
        "con", "del", "las", "los", "una", "uno", "por", "que", "lamina",
        "universidad", "autonoma", "baja", "california", "asignatura",
        "profesor", "contenido", "tematico", "general", "estructura",
        "objetivo", "tipos", "marco", "conjunto", "pasos", "basados"
    }
    for d in definiciones_y_puntos:
        if ":" in d:
            termino = d.split(":", 1)[0].strip()
            termino_clean = re.sub(r"^\d+(\.\d+)*\s*", "", termino).strip()
            if 3 <= len(termino_clean) <= 22 and termino_clean.lower() not in stopwords_conceptos:
                cap = termino_clean[0].upper() + termino_clean[1:]
                if cap.lower() not in [c.lower() for c in conceptos_reales]:
                    conceptos_reales.append(cap[:18])

    texto_para_conceptos = " ".join(bloques) if bloques else f"{nombre_diap} {nombre_pres}"
    for w in re.findall(r"[a-zA-ZáéíóúÁÉÍÓÚñÑ]{5,}", texto_para_conceptos):
        w_ascii = normalizar_ascii(w)
        if w_ascii.lower() not in stopwords_conceptos and len(w_ascii) >= 5:
            cap = w_ascii.capitalize()[:18]
            if cap.lower() not in [c.lower() for c in conceptos_reales]:
                conceptos_reales.append(cap)
        if len(conceptos_reales) >= 6:
            break

    while len(conceptos_reales) < 4:
        for fallback in ["Metodologia", "Investigacion", "Evidencia", "Analisis", "Ciencia", "Sintesis"]:
            if fallback.lower() not in [c.lower() for c in conceptos_reales]:
                conceptos_reales.append(fallback)
                break

    subtemas = (definiciones_y_puntos + parrafos_explicativos + encabezados_seccion)[:5]
    if not subtemas:
        subtemas = informacion_proporcionada[:4]

    datos_clave = informacion_proporcionada[:5]
    texto_completo = "\n".join(bloques) if bloques else f"{nombre_diap} - {nombre_pres}"

    # Construir la "Idea principal de la diapositiva" de manera clara, directa y sintética
    if bloques:
        es_lamina_portada = (
            any(any(b.lower().startswith(inst) for inst in instituciones_prefijo) for b in bloques[:2])
            or any("profesor:" in b.lower() or "asignatura:" in b.lower() for b in bloques)
        )
        if es_lamina_portada:
            unidad_txt = next((b for b in bloques if "unidad" in b.lower()), subtitulo_detectado)
            idea_principal = f"Introducción académica a {titulo_detectado}" + (f" ({unidad_txt})" if unidad_txt and unidad_txt != titulo_detectado else "") + "."
        elif parrafos_explicativos and definiciones_y_puntos:
            terminos_def = [
                re.sub(r"^\d+(\.\d+)*\s*", "", d.split(":", 1)[0]).strip()
                for d in definiciones_y_puntos[:4]
                if ":" in d
            ]
            resumen_terminos = f" ({', '.join(terminos_def)})" if terminos_def else ""
            idea_principal = f"{titulo_detectado}: {parrafos_explicativos[0].rstrip('.')}{resumen_terminos}."
        elif parrafos_explicativos:
            idea_principal = f"{titulo_detectado}: {parrafos_explicativos[0]}"
        elif definiciones_y_puntos:
            idea_principal = f"{titulo_detectado}: {'; '.join(definiciones_y_puntos[:3])}."
        else:
            idea_principal = f"{titulo_detectado}: {' — '.join(bloques[:2])}."
    else:
        idea_principal = f"{nombre_diap}: desarrollo conceptual dentro de {nombre_pres}."

    return {
        "ideaPrincipal": idea_principal,
        "tituloDetectadoEnImagen": titulo_detectado,
        "subtituloDetectado": subtitulo_detectado,
        "textoExtraidoCompleto": texto_completo,
        "lineasDetectadasOCR": lineas_ocr,
        "bloquesInformacion": bloques,
        "deQueTrataLaDiapositiva": de_que_trata,
        "informacionQueProporciona": informacion_proporcionada,
        "subtemasDetectados": subtemas,
        "datosClaveDetectados": datos_clave,
        "conceptosClaveExtraidos": conceptos_reales[:6]
    }


def extraer_idea_principal_activa(payload: dict, sintesis_fallback: dict = None) -> str:
    """
    Obtiene ÚNICAMENTE la 'Idea principal de la diapositiva' para usarla como única
    base al construir la animación 3D.
    """
    idea_explicita = str(payload.get("ideaPrincipal") or "").strip()
    if idea_explicita and not payload.get("modoInformacionManual"):
        return idea_explicita

    descripcion_raw = str(payload.get("descripcionConfirmada") or payload.get("analisisSistema") or "").strip()
    if descripcion_raw:
        m_idea = re.search(
            r"Idea principal de la diapositiva\s*:\s*\"?([^\n\"]+)\"?",
            descripcion_raw,
            flags=re.I
        )
        if m_idea and m_idea.group(1).strip():
            return m_idea.group(1).strip()

        if payload.get("modoInformacionManual"):
            limpia_manual = limpiar_plantilla_reporte(descripcion_raw).strip()
            if limpia_manual:
                primera = [l.strip() for l in limpia_manual.splitlines() if l.strip()]
                return " ".join(primera[:2])[:260]

    if isinstance(sintesis_fallback, dict) and sintesis_fallback.get("ideaPrincipal"):
        return str(sintesis_fallback["ideaPrincipal"]).strip()

    nombre_diap = str(payload.get("nombreDiapositiva") or "Diapositiva").strip()
    nombre_pres = str(payload.get("nombrePresentacion") or "Presentacion").strip()
    return f"{nombre_diap} ({nombre_pres})"


def clasificar_semantica_diapositiva(payload: dict, solo_idea_principal: bool = False) -> dict:
    nombre_pres = str(payload.get("nombrePresentacion") or "Presentacion").strip()
    nombre_diap = str(payload.get("nombreDiapositiva") or "Diapositiva").strip()

    texto_ocr_directo = str(payload.get("textoExtraidoOCR") or payload.get("textoExtraido") or "").strip()
    bloques_ocr = payload.get("bloquesInformacion") if isinstance(payload.get("bloquesInformacion"), list) else []
    if not texto_ocr_directo and not solo_idea_principal:
        ruta_foto = resolver_ruta_foto_diapositiva(payload)
        foto_b64 = str(payload.get("fotoDataUrl") or "").strip()
        if ruta_foto or foto_b64:
            ocr_auto = extraer_texto_ocr_alta_precision_python(foto_b64, ruta_foto)
            if ocr_auto.get("ok"):
                texto_ocr_directo = ocr_auto.get("textoCompleto", "")
                bloques_ocr = ocr_auto.get("bloques", [])

    descripcion_raw = str(payload.get("descripcionConfirmada") or payload.get("analisisSistema") or "").strip()
    descripcion_limpia = limpiar_plantilla_reporte(descripcion_raw)

    sintesis_info = sintetizar_informacion_diapositiva_python(
        {"lineas": bloques_ocr, "bloques": bloques_ocr or ([l for l in texto_ocr_directo.splitlines() if l.strip()])},
        nombre_pres,
        nombre_diap,
        texto_ocr_directo or descripcion_limpia
    )

    idea_principal = corregir_typos_ocr_semantico(extraer_idea_principal_activa(payload, sintesis_info))
    sintesis_info["ideaPrincipal"] = idea_principal

    # REGLA ESTRICTA: Para elegir la animación se usa ÚNICAMENTE la Idea Principal de la diapositiva
    texto_base_clasificacion = idea_principal
    clean = normalizar_minusculas(texto_base_clasificacion)

    texto_sin_res = re.sub(r"\b\d+\s*[x×]\s*\d+\s*px\b", "", texto_base_clasificacion, flags=re.I)
    texto_sin_res = re.sub(r"\(\d+%\)", "", texto_sin_res)
    hallazgos = re.findall(r"\b\d+(?:[.,]\d+)?%?", texto_sin_res)
    cifras = [c for c in hallazgos if c not in ("1", "2", "3", "4", "5", "21", "311", "60", "360", "2016", "2026")][:4]

    diccionario_herramientas = [
        "microscopio", "matraz", "laboratorio", "experimento", "instrumento", "hipotesis",
        "balanza", "clasificacion", "tipos", "comparacion", "empiricos", "teorico",
        "escalera", "temario", "estructura", "fases", "pasos", "etapas", "alcances",
        "servidor", "procesador", "algoritmo", "red", "nube", "base de datos",
        "engranaje", "planta", "robot", "manufactura", "grafica", "balance", "indicador",
        "kpi", "presupuesto", "escudo", "auditoria", "norma", "ley", "candado",
        "adn", "celula", "salud", "biologia", "libro", "conocimiento", "fundamentos"
    ]
    diccionario_acciones = [
        "observar", "analizar", "experimentar", "validar", "medir", "comprobar",
        "comprender", "indagar", "deducir", "inducir", "clasificar", "comparar",
        "procesar", "conectar", "automatizar", "programar", "ensamblar", "producir",
        "crecer", "invertir", "proyectar", "evaluar", "proteger", "auditar", "estudiar"
    ]

    herramientas_detectadas = [h for h in diccionario_herramientas if h in clean][:6]
    acciones_detectadas = [a for a in diccionario_acciones if a in clean][:6]

    stopwords_idea = {
        "para", "como", "este", "esta", "estos", "estas", "sobre", "entre",
        "desde", "hasta", "donde", "cuando", "porque", "con", "del", "las",
        "los", "una", "uno", "por", "que", "introduccion", "academica"
    }
    conceptos = []
    for w in re.findall(r"[a-zA-ZáéíóúÁÉÍÓÚñÑ]{4,}", idea_principal):
        w_asc = normalizar_ascii(w).capitalize()[:18]
        if w_asc.lower() not in stopwords_idea and w_asc.lower() not in [x.lower() for x in conceptos]:
            conceptos.append(w_asc)
        if len(conceptos) >= 6:
            break

    while len(conceptos) < 4:
        defaults = ["Concepto", "Analisis", "Metodo", "Sintesis"]
        cand = defaults[len(conceptos) % len(defaults)]
        if cand not in conceptos:
            conceptos.append(cand)
        else:
            conceptos.append(f"Eje {len(conceptos) + 1}")

    reglas_categorias = [
        {
            "id": "salud_biologia",
            "etiqueta": "Salud, Biología y Genética",
            "modoCoreografia": "conceptos_definiciones",
            "etiquetaCoreografia": "Doble Hélice de ADN 3D",
            "metaforaVisual": "Estructura Genómica 3D",
            "keywords": [
                "salud", "biologia", "biologico", "medicina", "medico", "clinico",
                "adn", "genetica", "genoma", "celula", "celular", "anatomia"
            ]
        },
        {
            "id": "finanzas_metricas",
            "etiqueta": "Finanzas, Métricas y Estadística",
            "modoCoreografia": "metricas_datos",
            "etiquetaCoreografia": "Gráfica de Barras 3D en Crecimiento y Flecha de Tendencia",
            "metaforaVisual": "Gráfica Cuantitativa 3D",
            "keywords": [
                "finanzas", "financiero", "ventas", "metrica", "metricas", "crecimiento",
                "contabilidad", "contaduria", "costo", "costos", "presupuesto", "balance general",
                "activo", "pasivo", "capital", "inversion", "rentabilidad", "ingresos",
                "utilidad", "liquidez", "economia", "estadistica", "kpi", "porcentaje", "tasa", "grafica"
            ]
        },
        {
            "id": "seguridad_normas",
            "etiqueta": "Seguridad, Normatividad y Auditoría",
            "modoCoreografia": "comparativas_listas",
            "etiquetaCoreografia": "Escudo Protector 3D y Candado de Seguridad",
            "metaforaVisual": "Escudo de Protección Normativa",
            "keywords": [
                "seguridad", "norma", "normas", "normatividad", "auditoria", "proteccion",
                "riesgo", "riesgos", "cumplimiento", "legal", "ley", "leyes", "juridico",
                "fiscal", "impuesto", "regulacion", "privacidad", "cifrado", "defensa", "candado"
            ]
        },
        {
            "id": "tecnologia_redes_ia",
            "etiqueta": "Tecnología, Software, Sistemas e IA",
            "modoCoreografia": "procesos_secuencias",
            "etiquetaCoreografia": "Torre Servidor y Unidad de Procesamiento Digital 3D",
            "metaforaVisual": "Servidor y Procesador Digital",
            "keywords": [
                "tecnologia", "redes", "nube", "cloud", "software", "inteligencia artificial",
                "programacion", "codigo", "algoritmo", "computacion", "informatica",
                "servidor", "procesador", "hardware", "base de datos", "automatizacion", "cibernetico"
            ]
        },
        {
            "id": "ingenieria_procesos",
            "etiqueta": "Ingeniería, Manufactura y Operación Industrial",
            "modoCoreografia": "procesos_secuencias",
            "etiquetaCoreografia": "Engranajes Dentados Sincronizados 3D",
            "metaforaVisual": "Mecanismo de Engranajes Sincronizados",
            "keywords": [
                "ingenieria", "manufactura", "logistica", "operacion", "operaciones",
                "industria", "industrial", "produccion", "cadena de suministro",
                "ensamblaje", "maquinaria", "engranaje", "engranajes", "planta"
            ]
        },
        {
            "id": "clasificacion_comparativa",
            "etiqueta": "Clasificación, Tipologías y Comparación de Enfoques",
            "modoCoreografia": "comparativas_listas",
            "etiquetaCoreografia": "Balanza Analítica 3D de Clasificación y Contraste",
            "metaforaVisual": "Balanza de Clasificación Comparativa",
            "keywords": [
                "tipos de", "clasificacion", "comparacion", "comparativa", "diferencia",
                "empiricos", "empirico", "teorico-logicos", "cualitativo", "cuantitativo",
                "ventajas", "desventajas", "versus", "contraste", "enfoques"
            ]
        },
        {
            "id": "estructura_pasos",
            "etiqueta": "Estructura, Temario, Fases y Pasos Secuenciales",
            "modoCoreografia": "procesos_secuencias",
            "etiquetaCoreografia": "Escalera Progresiva 3D de Fases y Etapas",
            "metaforaVisual": "Escalera Secuencial de Etapas",
            "keywords": [
                "estructura", "temario", "fases", "pasos", "etapas", "alcances",
                "secuencia", "procedimiento", "ruta", "ordenados", "deductivo",
                "inductivo", "exploratorio", "descriptivo", "correlacional", "explicativo"
            ]
        },
        {
            "id": "ciencia_investigacion",
            "etiqueta": "Ciencia, Experimentación y Método Científico",
            "modoCoreografia": "conceptos_definiciones",
            "etiquetaCoreografia": "Microscopio Óptico Articulado 3D de Investigación",
            "metaforaVisual": "Microscopio de Investigación Científica",
            "keywords": [
                "metodo cientifico", "experimento", "experimentacion", "observacion",
                "laboratorio", "microscopio", "matraz", "muestra", "hipotesis",
                "evidencia", "indagacion", "quimica", "fisica", "instrumento",
                "investigacion cientifica", "investigaciones cientificas"
            ]
        },
        {
            "id": "estrategia_educacion",
            "etiqueta": "Fundamentos Académicos, Marco Conceptual y Educación",
            "modoCoreografia": "conceptos_definiciones",
            "etiquetaCoreografia": "Libro Académico Abierto 3D sobre Atril",
            "metaforaVisual": "Libro Académico de Conocimiento",
            "keywords": [
                "introduccion", "fundamentos", "metodologia", "asignatura", "educacion",
                "universidad", "aprendizaje", "conocimiento", "conceptual", "marco",
                "teoria", "estudio", "estrategia", "administracion", "planeacion", "objetivo"
            ]
        }
    ]

    ranking = []
    for r in reglas_categorias:
        score = 0
        for kw in r["keywords"]:
            if kw in clean:
                score += 7 if len(kw) >= 9 else 4
        if r["id"] == "finanzas_metricas" and len(cifras) >= 2:
            score += 8
        ranking.append({**r, "score": score})

    ranking.sort(key=lambda x: x["score"], reverse=True)
    ganador = ranking[0] if ranking[0]["score"] > 0 else reglas_categorias[-1]

    # Puntaje semántico directo para cada uno de los 20 modelos 3D del catálogo
    hero_scores = {}
    for h_obj in CATALOGO_HERO_OBJECTS:
        h_sc = 0
        for kw in h_obj.get("keywordsDirectas", []):
            kw_norm = normalizar_minusculas(kw)
            if kw_norm and kw_norm in clean:
                # Mayor peso a frases compuestas y términos específicos del tema
                if " " in kw_norm:
                    h_sc += 16
                elif len(kw_norm) >= 9:
                    h_sc += 11
                else:
                    h_sc += 7
        if h_obj.get("categoriaId") == ganador["id"]:
            h_sc += 5
        hero_scores[h_obj["id"]] = h_sc

    # Si un modelo 3D tiene coincidencia directa muy superior, alinear la categoría ganadora con ese modelo
    mejor_hero_id = max(hero_scores, key=lambda k: hero_scores[k]) if hero_scores else ""
    if mejor_hero_id and hero_scores[mejor_hero_id] >= 12:
        hero_top_obj = next((h for h in CATALOGO_HERO_OBJECTS if h["id"] == mejor_hero_id), None)
        if hero_top_obj:
            cat_match = next((r for r in reglas_categorias if r["id"] == hero_top_obj["categoriaId"]), None)
            if cat_match:
                ganador = cat_match

    seed = hash_deterministico(idea_principal)
    valores_numericos = []
    for idx in range(4):
        if idx < len(cifras):
            num_str = re.sub(r"[^0-9.]", "", cifras[idx].replace(",", "."))
            try:
                val = float(num_str)
                val_norm = max(24.0, min(98.0, val if val <= 100 else (val % 82) + 18))
            except Exception:
                val_norm = float(45 + idx * 14)
        else:
            # Escalonamiento limpio y determinístico basado únicamente en la idea principal
            val_norm = float(42 + idx * 16 + ((seed >> (idx * 2)) % 7))
        valores_numericos.append(round(val_norm, 1))

    etiquetas_cifras = [
        cifras[i] if i < len(cifras) else f"{int(valores_numericos[i])}%"
        for i in range(4)
    ]

    return {
        "ideaPrincipal": idea_principal,
        "categoriaId": ganador["id"],
        "etiquetaTema": ganador["etiqueta"],
        "modoCoreografia": ganador["modoCoreografia"],
        "etiquetaCoreografia": ganador["etiquetaCoreografia"],
        "metaforaVisual": ganador["metaforaVisual"],
        "rankingCategorias": [r["id"] for r in ranking],
        "heroScores": hero_scores,
        "sustantivosClave": conceptos[:4],
        "accionesDetectadas": acciones_detectadas or ["analizar"],
        "herramientasDetectadas": herramientas_detectadas or [ganador["id"]],
        "conceptosClave": conceptos[:4],
        "cifrasDetectadas": etiquetas_cifras,
        "valoresNumericos": valores_numericos,
        "sintesisInfo": sintesis_info,
        "seed": seed
    }


# ==============================================================================
# 2. HISTORIAL PERSISTENTE DE PRESENTACIÓN EN PYTHON (ANTI-REPETICIÓN GLOBAL)
# ==============================================================================
def cargar_historial_python() -> list:
    historial_por_id = {}

    # 1. Cargar primero el catálogo existente en diapositivas.json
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
                        historial_por_id[id_diapo] = {
                            "idDiapositiva": id_diapo,
                            "nombrePresentacion": pres,
                            "nombreDiapositiva": diap,
                            "arquetipoId": partes[0] if len(partes) > 0 else "arq_0_lab",
                            "modoCoreografia": partes[1] if len(partes) > 1 else "conceptos_definiciones",
                            "direccionEntrada": partes[2] if len(partes) > 2 else "eje_z_profundidad",
                            "disposicionEspacial": partes[3] if len(partes) > 3 else "arco_panoramico",
                            "patronMovimiento": partes[4] if len(partes) > 4 else "easeInOutSine",
                            "paletaId": partes[5] if len(partes) > 5 else "pal_cian_esmeralda",
                            "elementoVisualId": partes[6] if len(partes) > 6 else "hero_microscopio_articulado",
                            "secundariosClave": partes[7] if len(partes) > 7 else "sec_matraces_burbujas+sec_molecula_enlazada",
                            "firma": m_sig.group(1),
                            "timestamp": 1
                        }
        except Exception:
            pass

    # 2. Superponer el historial en tiempo real (HISTORY_FILE_PATH tiene prioridad cronológica)
    if os.path.exists(HISTORY_FILE_PATH):
        try:
            with open(HISTORY_FILE_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)
                if isinstance(data, list):
                    for idx_order, item in enumerate(data):
                        if isinstance(item, dict) and item.get("idDiapositiva"):
                            item_copy = dict(item)
                            item_copy["timestamp"] = item.get("timestamp", 1000 + idx_order)
                            historial_por_id[item["idDiapositiva"]] = item_copy
        except Exception:
            pass

    historial = list(historial_por_id.values())
    historial.sort(key=lambda x: x.get("timestamp", 0))
    return historial


def guardar_historial_python(historial: list) -> None:
    try:
        os.makedirs(MODELOS_AR_DIR, exist_ok=True)
        with open(HISTORY_FILE_PATH, "w", encoding="utf-8") as f:
            json.dump(historial[-80:], f, indent=2, ensure_ascii=False)
    except Exception:
        pass


def seleccionar_combinacion_unica_python(payload: dict, semantica: dict, offset_variante: int = 0, registrar_historial: bool = True) -> dict:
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

    usados_hero_pres = {h.get("elementoVisualId") for h in hist_pres}
    usados_hero = {h.get("elementoVisualId") for h in hist_global}
    usados_pal = {h.get("paletaId") for h in hist_pres}
    usados_dir = {h.get("direccionEntrada") for h in hist_pres}
    usados_disp = {h.get("disposicionEspacial") for h in hist_pres}
    usados_arq = {h.get("arquetipoId") for h in hist_pres}
    usados_sec = {h.get("secundariosClave") for h in hist_global}

    # 1. Seleccionar Hero Object evaluando los 20 modelos 3D directamente contra la Idea Principal
    #    con fuerte penalización anti-repetición dentro de la misma presentación
    hero_scores_map = semantica.get("heroScores") or {}
    ranking_cats = semantica.get("rankingCategorias") or [cat_id]
    cat_segunda = ranking_cats[1] if len(ranking_cats) > 1 else ""

    cand_hero = []
    es_portada_req = bool(payload.get("esPortada"))
    for idx, h_obj in enumerate(CATALOGO_HERO_OBJECTS):
        h_id = h_obj["id"]
        sc_directo = int(hero_scores_map.get(h_id, 0))
        sc = 500 + (sc_directo * 22)
        if es_portada_req and h_id == "hero_libro_academico_abierto":
            sc += 950
        if h_obj["categoriaId"] == cat_id:
            sc += 55
        elif cat_segunda and h_obj["categoriaId"] == cat_segunda:
            sc += 22

        # Anti-repetición estricta dentro de la misma presentación
        if h_id in usados_hero_pres:
            sc -= 520
        elif h_id in usados_hero:
            sc -= 95
        else:
            sc += 65

        if ultima and ultima.get("elementoVisualId") == h_id:
            sc -= 680

        sc += ((seed >> 3) + idx * 17) % 13
        cand_hero.append((sc, h_obj))

    cand_hero.sort(key=lambda x: x[0], reverse=True)
    # Permite variar entre los 8 mejores modelos relevantes al pulsar "Crear otra animación"
    pool_variantes = cand_hero[:min(8, len(cand_hero))]
    hero_elegido = pool_variantes[offset_variante % len(pool_variantes)][1]

    # 2. Cero elementos secundarios decorativos o de relleno: solo el modelo 3D directo de la Idea Principal
    secundarios_ordenados = []
    clave_sec = "solo_idea_principal"

    # 3. Seleccionar Arquetipo Escénico 3D
    cand_arq = []
    for idx, arq in enumerate(ARQUETIPOS_ESCENA):
        sc = 0
        if cat_id in arq["afinidades"]:
            sc += 40
        if arq["id"] not in usados_arq:
            sc += 50
        if ultima and ultima.get("arquetipoId") == arq["id"]:
            sc -= 350
        sc += ((seed >> 5) + idx * 13) % 17
        cand_arq.append((sc, arq))
    cand_arq.sort(key=lambda x: x[0], reverse=True)
    arquetipo_elegido = cand_arq[offset_variante % len(cand_arq)][1]

    # 4. Seleccionar Paleta Cromática armónica
    cand_pal = []
    for idx, pal in enumerate(PALETAS_CROMATICAS):
        sc = 0
        if pal["id"] not in usados_pal:
            sc += 50
        if ultima and ultima.get("paletaId") == pal["id"]:
            sc -= 350
        sc += ((seed >> 7) + idx * 11) % 15
        cand_pal.append((sc, pal))
    cand_pal.sort(key=lambda x: x[0], reverse=True)
    paleta_elegida = cand_pal[offset_variante % len(cand_pal)][1]

    # 5. Seleccionar Ángulo y Dirección de Entrada
    cand_dir = []
    for idx, d in enumerate(DIRECCIONES_ENTRADA):
        sc = 0
        if d["id"] not in usados_dir:
            sc += 45
        if ultima and ultima.get("direccionEntrada") == d["id"]:
            sc -= 350
        sc += ((seed >> 9) + idx * 7) % 13
        cand_dir.append((sc, d))
    cand_dir.sort(key=lambda x: x[0], reverse=True)
    direccion_elegida = cand_dir[offset_variante % len(cand_dir)][1]

    # 6. Seleccionar Distribución Espacial (diorama / satélites / flujo diagonal)
    cand_disp = []
    for idx, dp in enumerate(DISPOSICIONES_ESPACIALES):
        sc = 0
        if dp["id"] not in usados_disp:
            sc += 45
        if ultima and ultima.get("disposicionEspacial") == dp["id"]:
            sc -= 350
        sc += ((seed >> 11) + idx * 9) % 13
        cand_disp.append((sc, dp))
    cand_disp.sort(key=lambda x: x[0], reverse=True)
    disposicion_elegida = cand_disp[offset_variante % len(cand_disp)][1]

    # 7. Seleccionar Patrón de Movimiento (Easing/Stagger)
    cand_pat = [
        p for p in PATRONES_MOVIMIENTO
        if not ultima or ultima.get("patronMovimiento") != p["id"]
    ] or PATRONES_MOVIMIENTO
    patron_elegido = cand_pat[((seed >> 13) + offset_variante) % len(cand_pat)]

    firma = (
        f"{arquetipo_elegido['id']}|{semantica['modoCoreografia']}|"
        f"{direccion_elegida['id']}|{disposicion_elegida['id']}|"
        f"{patron_elegido['id']}|{paleta_elegida['id']}|"
        f"{hero_elegido['id']}|{clave_sec}"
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
        "elementoVisualId": hero_elegido["id"],
        "secundariosClave": clave_sec,
        "firma": firma,
        "timestamp": int(time.time())
    }

    if registrar_historial:
        idx_exist = next((i for i, h in enumerate(historial) if h.get("idDiapositiva") == id_actual), -1)
        if idx_exist >= 0:
            historial[idx_exist] = nuevo_reg
        else:
            historial.append(nuevo_reg)
        guardar_historial_python(historial)

    return {
        "arquetipo": arquetipo_elegido,
        "heroObject": hero_elegido,
        "secundariosIds": secundarios_ordenados,
        "elementoVisual": hero_elegido,
        "paleta": paleta_elegida,
        "direccion": direccion_elegida,
        "disposicion": disposicion_elegida,
        "patron": patron_elegido,
        "zona": {
            "id": disposicion_elegida["id"],
            "etiqueta": disposicion_elegida["etiqueta"],
            "pos": disposicion_elegida["heroPos"],
            "panelPythonPos": disposicion_elegida["panelPythonPos"],
            "panelPythonRot": disposicion_elegida["panelPythonRot"]
        },
        "firma": firma
    }


# ==============================================================================
# 3. GENERADOR DE TEXTURAS Y GRÁFICAS HOLOGRÁFICAS CON PYTHON (100% CERO TEXTO)
# ==============================================================================
def generar_textura_holografica_python(payload: dict, semantica: dict, combinacion: dict, es_portada: bool) -> dict:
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
                x = np.arange(len(valores))
                ax.bar(x, valores, color=colores, width=0.52, edgecolor="#ffffff", linewidth=1.5, alpha=0.92)
                ax.plot(x, [v + 8 for v in valores], color="#ffffff", marker="o", markersize=8, linewidth=2.6)
                ax.scatter(x, [v + 8 for v in valores], s=140, c=colores, edgecolors="#ffffff", linewidths=1.8, zorder=5)
                ax.set_ylim(0, 118)
                ax.set_xticks([])
                ax.set_yticks([])

            elif cat_id == "tecnologia_redes_ia":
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

            elif cat_id == "ingenieria_procesos":
                y = np.arange(len(valores))
                ax.barh(y, valores, color=colores, height=0.52, edgecolor="#ffffff", linewidth=1.4, alpha=0.92)
                ax.plot(valores, y, color="#ffffff", marker="D", markersize=7, linewidth=2.2)
                ax.set_xlim(0, 115)
                ax.set_xticks([])
                ax.set_yticks([])

            elif cat_id == "seguridad_normas":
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

            elif cat_id == "salud_biologia":
                t_arr = np.linspace(0, 3 * np.pi, 140)
                h1 = np.sin(t_arr)
                h2 = np.sin(t_arr + np.pi)
                ax.plot(t_arr, h1, color=pal["primario"], linewidth=3.0)
                ax.plot(t_arr, h2, color=pal["contraste"], linewidth=3.0)
                for k in range(0, len(t_arr), 10):
                    ax.plot([t_arr[k], t_arr[k]], [h1[k], h2[k]], color=pal["acento"], linewidth=1.8, alpha=0.85)
                ax.set_xticks([])
                ax.set_yticks([])

            else:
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
# 4. BIBLIOTECA PROCEDURAL DE MODELOS 3D PUROS BASADOS EN LA IDEA PRINCIPAL
#    (CERO ANILLOS, CERO ESFERAS FLOTANTES Y CERO RELLENO DECORATIVO)
# ==============================================================================
def construir_geometria_hero_object(hero_id: str, pal: dict, patron: dict, valores: list, java_cinematica: dict = None) -> str:
    """
    Construye exclusivamente el modelo 3D concreto que representa la Idea Principal
    de la diapositiva, calibrado con cinemática exacta de Java 21 y sin ningún
    elemento aleatorio o decorativo de relleno (sin anillos ni esferas sueltas).
    """
    dur = patron["durBase"]
    easing = patron["id"]
    j_cin = java_cinematica if isinstance(java_cinematica, dict) else {}
    gear_durs = j_cin.get("gearDurationsMs") or [5200, 4018, 2954]
    bar_heights = j_cin.get("barHeights") or [
        round(0.42 + (valores[0] / 100.0) * 0.55, 3),
        round(0.55 + (valores[1] / 100.0) * 0.62, 3),
        round(0.68 + (valores[2] / 100.0) * 0.68, 3),
        round(0.82 + (valores[3] / 100.0) * 0.75, 3)
    ]
    bar_centers = j_cin.get("barCenterY") or [
        round(-0.52 + bar_heights[0] / 2.0, 3),
        round(-0.52 + bar_heights[1] / 2.0, 3),
        round(-0.52 + bar_heights[2] / 2.0, 3),
        round(-0.52 + bar_heights[3] / 2.0, 3)
    ]
    trend_angle = j_cin.get("trendAngleDeg", 24.5)
    trend_len = j_cin.get("trendLength", 1.75)

    # 0A. MAPA MODULAR DE TEMARIO Y ESTRUCTURA: Nodo Central + 4 Ramas con Tableros Desplegables + Brújula
    if hero_id == "hero_mapa_temario_modular":
        return f"""
        <!-- MODELO PRINCIPAL: MAPA MODULAR DE TEMARIO Y ESTRUCTURA TEMÁTICA -->
        <a-cylinder radius="1.28" height="0.10" segments-radial="8" position="0 -0.66 0" material="color: {pal['badgeBg']}; metalness: 0.85"></a-cylinder>
        <!-- Torre Central del Temario -->
        <a-cylinder radius="0.30" height="0.56" segments-radial="6" position="0 -0.34 0"
            material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.95; metalness: 0.85"></a-cylinder>
        <!-- Brújula / Puntero Direccional Giratorio en la Cima -->
        <a-entity position="0 0.16 0" animation="property: rotation; to: 0 360 0; dur: 4200; loop: true; easing: linear">
            <a-cone radius-bottom="0.16" radius-top="0" segments-radial="4" height="0.34" position="0 0.18 0"
                material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.2"></a-cone>
            <a-box width="0.52" height="0.05" depth="0.08" position="0 0.02 0"
                material="color: #e2e8f0; metalness: 0.9"></a-box>
        </a-entity>
        <!-- 4 Ramas Radiales y Tableros Temáticos Desplegables en Onda -->
        <a-box width="0.72" height="0.06" depth="0.08" position="-0.56 -0.38 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 0.9"></a-box>
        <a-box width="0.72" height="0.06" depth="0.08" position="0.56 -0.38 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 0.9"></a-box>
        <a-box width="0.08" height="0.06" depth="0.72" position="0 -0.38 0.56" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.9"></a-box>
        <a-box width="0.08" height="0.06" depth="0.72" position="0 -0.38 -0.56" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 0.9"></a-box>

        <!-- Módulo Izquierdo -->
        <a-entity position="-0.98 -0.10 0" rotation="0 18 0"
            animation="property: position; from: -0.98 -0.18 0; to: -0.98 0.10 0; dir: alternate; dur: 1150; delay: 0; loop: true; easing: {easing}">
            <a-box width="0.46" height="0.34" depth="0.10" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.0"></a-box>
            <a-box width="0.34" height="0.05" depth="0.04" position="0 0.07 0.06" material="color: #ffffff"></a-box>
            <a-box width="0.26" height="0.04" depth="0.04" position="-0.04 -0.04 0.06" material="color: #cbd5e1"></a-box>
        </a-entity>
        <!-- Módulo Derecho -->
        <a-entity position="0.98 -0.10 0" rotation="0 -18 0"
            animation="property: position; from: 0.98 -0.18 0; to: 0.98 0.12 0; dir: alternate; dur: 1150; delay: 220; loop: true; easing: {easing}">
            <a-box width="0.46" height="0.34" depth="0.10" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.0"></a-box>
            <a-box width="0.34" height="0.05" depth="0.04" position="0 0.07 0.06" material="color: #ffffff"></a-box>
            <a-box width="0.28" height="0.04" depth="0.04" position="-0.02 -0.04 0.06" material="color: #cbd5e1"></a-box>
        </a-entity>
        <!-- Módulo Frontal -->
        <a-entity position="0 -0.12 0.88"
            animation="property: position; from: 0 -0.20 0.88; to: 0 0.08 0.88; dir: alternate; dur: 1150; delay: 440; loop: true; easing: {easing}">
            <a-box width="0.48" height="0.32" depth="0.10" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"></a-box>
            <a-box width="0.34" height="0.05" depth="0.04" position="0 0.06 0.06" material="color: #ffffff"></a-box>
            <a-box width="0.24" height="0.04" depth="0.04" position="-0.04 -0.05 0.06" material="color: #cbd5e1"></a-box>
        </a-entity>
        <!-- Módulo Posterior -->
        <a-entity position="0 -0.06 -0.88"
            animation="property: position; from: 0 -0.14 -0.88; to: 0 0.14 -0.88; dir: alternate; dur: 1150; delay: 660; loop: true; easing: {easing}">
            <a-box width="0.48" height="0.32" depth="0.10" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.0"></a-box>
            <a-box width="0.34" height="0.05" depth="0.04" position="0 0.06 0.06" material="color: #ffffff"></a-box>
        </a-entity>"""

    # 0B. ÁRBOL TAXONÓMICO DE MÉTODOS: Tronco Metodológico + 2 Ramas Principales + 4 Subnodos Activos
    if hero_id == "hero_arbol_taxonomico_metodos":
        return f"""
        <!-- MODELO PRINCIPAL: ÁRBOL TAXONÓMICO DE CLASIFICACIÓN DE MÉTODOS -->
        <a-box width="2.20" height="0.10" depth="1.00" position="0 -0.68 0" material="color: {pal['badgeBg']}; metalness: 0.85"></a-box>
        <!-- Nodo Raíz (Método General) -->
        <a-box width="0.72" height="0.24" depth="0.36" position="0 -0.48 0"
            material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"
            animation="property: scale; from: 0.96 0.96 0.96; to: 1.06 1.06 1.06; dir: alternate; dur: 1100; loop: true"></a-box>
        <a-cylinder radius="0.065" height="0.42" position="0 -0.18 0" material="color: #cbd5e1; metalness: 0.88"></a-cylinder>
        <!-- Bifurcación en 2 Grandes Ramas (Empíricos vs Teórico-Lógicos) -->
        <a-box width="0.92" height="0.07" depth="0.08" position="-0.38 0.12 0" rotation="0 0 24" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 0.9"></a-box>
        <a-box width="0.92" height="0.07" depth="0.08" position="0.38 0.12 0" rotation="0 0 -24" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 0.9"></a-box>
        <!-- Nodo Rama Izquierda -->
        <a-entity position="-0.74 0.30 0"
            animation="property: position; from: -0.74 0.24 0; to: -0.74 0.40 0; dir: alternate; dur: 1200; loop: true; easing: {easing}">
            <a-box width="0.54" height="0.24" depth="0.28" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.05"></a-box>
            <a-cylinder radius="0.03" height="0.34" position="-0.16 0.26 0" rotation="0 0 22" material="color: #e2e8f0"></a-cylinder>
            <a-cylinder radius="0.03" height="0.34" position="0.16 0.26 0" rotation="0 0 -22" material="color: #e2e8f0"></a-cylinder>
            <a-box width="0.24" height="0.20" depth="0.20" position="-0.28 0.46 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.15"
                animation="property: rotation; to: 0 360 0; dur: 3200; loop: true; easing: linear"></a-box>
            <a-box width="0.24" height="0.20" depth="0.20" position="0.28 0.46 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.15"
                animation="property: rotation; to: 0 -360 0; dur: 3200; loop: true; easing: linear"></a-box>
        </a-entity>
        <!-- Nodo Rama Derecha -->
        <a-entity position="0.74 0.30 0"
            animation="property: position; from: 0.74 0.40 0; to: 0.74 0.24 0; dir: alternate; dur: 1200; loop: true; easing: {easing}">
            <a-box width="0.54" height="0.24" depth="0.28" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.05"></a-box>
            <a-cylinder radius="0.03" height="0.34" position="-0.16 0.26 0" rotation="0 0 22" material="color: #e2e8f0"></a-cylinder>
            <a-cylinder radius="0.03" height="0.34" position="0.16 0.26 0" rotation="0 0 -22" material="color: #e2e8f0"></a-cylinder>
            <a-cone radius-bottom="0.14" radius-top="0" segments-radial="4" height="0.26" position="-0.28 0.48 0"
                material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.15"
                animation="property: rotation; to: 0 360 0; dur: 2900; loop: true; easing: linear"></a-cone>
            <a-cone radius-bottom="0.14" radius-top="0" segments-radial="4" height="0.26" position="0.28 0.48 0"
                material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.15"
                animation="property: rotation; to: 0 -360 0; dur: 2900; loop: true; easing: linear"></a-cone>
        </a-entity>"""

    # 0C. CICLO DEL MÉTODO CIENTÍFICO: Plataforma Giratoria con 4 Estaciones (Observación, Hipótesis, Experimento, Conclusión)
    if hero_id == "hero_ciclo_metodo_cientifico":
        return f"""
        <!-- MODELO PRINCIPAL: CICLO DEL MÉTODO CIENTÍFICO EN 4 ESTACIONES GIRATORIAS -->
        <a-cylinder radius="1.36" height="0.10" segments-radial="12" position="0 -0.66 0" material="color: {pal['badgeBg']}; metalness: 0.85"></a-cylinder>
        <!-- Carrusel Científico Rotando Continuamente -->
        <a-entity position="0 -0.46 0" animation="property: rotation; to: 0 360 0; dur: 8200; loop: true; easing: linear">
            <a-cylinder radius="1.18" height="0.08" segments-radial="8" material="color: #1e293b; metalness: 0.88"></a-cylinder>
            <!-- Eje Central -->
            <a-cylinder radius="0.16" height="0.62" position="0 0.30 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.9"></a-cylinder>
            <a-cone radius-bottom="0.22" radius-top="0" segments-radial="6" height="0.28" position="0 0.74 0"
                material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.2"></a-cone>

            <!-- Estación 1 (Frente): Observación (Lente Octagonal + Haz) -->
            <a-entity position="0 0.34 0.78"
                animation="property: position; from: 0 0.26 0.78; to: 0 0.44 0.78; dir: alternate; dur: 1100; loop: true">
                <a-cylinder radius="0.22" height="0.08" segments-radial="8" rotation="90 0 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.1"></a-cylinder>
                <a-cylinder radius="0.04" height="0.30" position="0 -0.26 0" material="color: #cbd5e1"></a-cylinder>
            </a-entity>
            <!-- Estación 2 (Derecha): Hipótesis (Prisma Doble) -->
            <a-entity position="0.78 0.38 0"
                animation="property: position; from: 0.78 0.28 0; to: 0.78 0.48 0; dir: alternate; dur: 1100; delay: 250; loop: true">
                <a-cone radius-bottom="0.20" radius-top="0" segments-radial="4" height="0.32" position="0 0.16 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.15"></a-cone>
                <a-cone radius-bottom="0.20" radius-top="0" segments-radial="4" height="0.32" position="0 -0.16 0" rotation="180 0 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.15"></a-cone>
            </a-entity>
            <!-- Estación 3 (Atrás): Experimentación (Matraz) -->
            <a-entity position="0 0.34 -0.78"
                animation="property: position; from: 0 0.26 -0.78; to: 0 0.44 -0.78; dir: alternate; dur: 1100; delay: 500; loop: true">
                <a-cone radius-bottom="0.24" radius-top="0.07" height="0.38" position="0 -0.04 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.15"></a-cone>
                <a-cylinder radius="0.07" height="0.18" position="0 0.22 0" material="color: #e2e8f0"></a-cylinder>
            </a-entity>
            <!-- Estación 4 (Izquierda): Conclusión / Verificación (Torre con Check) -->
            <a-entity position="-0.78 0.36 0"
                animation="property: position; from: -0.78 0.26 0; to: -0.78 0.46 0; dir: alternate; dur: 1100; delay: 750; loop: true">
                <a-box width="0.34" height="0.34" depth="0.12" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.05"></a-box>
                <a-box width="0.16" height="0.05" depth="0.16" position="-0.04 -0.02 0" rotation="0 0 -42" material="color: #ffffff"></a-box>
                <a-box width="0.24" height="0.05" depth="0.16" position="0.06 0.04 0" rotation="0 0 46" material="color: #ffffff"></a-box>
            </a-entity>
            <!-- Flechas Direccionales entre Estaciones -->
            <a-cone radius-bottom="0.07" radius-top="0" height="0.20" position="0.54 0.14 0.54" rotation="0 0 -90" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.2"></a-cone>
            <a-cone radius-bottom="0.07" radius-top="0" height="0.20" position="0.54 0.14 -0.54" rotation="90 0 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.2"></a-cone>
            <a-cone radius-bottom="0.07" radius-top="0" height="0.20" position="-0.54 0.14 -0.54" rotation="0 0 90" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.2"></a-cone>
            <a-cone radius-bottom="0.07" radius-top="0" height="0.20" position="-0.54 0.14 0.54" rotation="-90 0 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.2"></a-cone>
        </a-entity>"""

    # 0D. LUPA DE EVIDENCIA EMPÍRICA: Gran Lupa 3D Articulada Escaneando Muestras Reales y Documentos
    if hero_id == "hero_lupa_evidencia_empirica":
        return f"""
        <!-- MODELO PRINCIPAL: LUPA ANALÍTICA 3D ESCANEANDO EVIDENCIA EMPÍRICA -->
        <a-box width="2.40" height="0.10" depth="1.15" position="0 -0.66 0" material="color: {pal['badgeBg']}; metalness: 0.85"></a-box>
        <!-- Bandeja de Muestras Empíricas Reales -->
        <a-box width="0.44" height="0.28" depth="0.34" position="-0.68 -0.46 0.08" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.95"
            animation="property: scale; from: 1 0.92 1; to: 1 1.12 1; dir: alternate; dur: 1000; delay: 0; loop: true"></a-box>
        <a-cylinder radius="0.18" height="0.34" segments-radial="6" position="0 -0.43 -0.04" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.0"
            animation="property: scale; from: 1 0.92 1; to: 1 1.15 1; dir: alternate; dur: 1000; delay: 300; loop: true"></a-cylinder>
        <!-- Carpeta de Reportes Empíricos Derecha -->
        <a-entity position="0.72 -0.50 0.08" rotation="0 -14 0">
            <a-box width="0.54" height="0.07" depth="0.68" position="0 0 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 0.9"></a-box>
            <a-box width="0.48" height="0.05" depth="0.62" position="0 0.06 0" material="color: #f8fafc"></a-box>
            <a-box width="0.32" height="0.03" depth="0.06" position="0 0.10 -0.14" material="color: {pal['primario']}"></a-box>
            <a-box width="0.36" height="0.03" depth="0.06" position="0 0.10 0.02" material="color: {pal['secundario']}"></a-box>
            <a-box width="0.28" height="0.03" depth="0.06" position="0 0.10 0.18" material="color: {pal['contraste']}"></a-box>
        </a-entity>
        <!-- Gran Lupa Articulada 3D Haciendo Barrido Activo sobre la Evidencia -->
        <a-entity position="0 0.24 0.12"
            animation="property: position; from: -0.68 0.22 0.14; to: 0.68 0.30 0.14; dir: alternate; dur: 2200; loop: true; easing: {easing}">
            <a-entity rotation="18 0 -22"
                animation="property: rotation; from: 18 -14 -28; to: 18 14 -16; dir: alternate; dur: 1400; loop: true">
                <!-- Marco Octagonal de la Lente (Construido con 8 Segmentos Sólidos, Cero Torus) -->
                <a-cylinder radius="0.44" height="0.08" segments-radial="8" rotation="90 0 0"
                    material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 0.95; metalness: 0.9"></a-cylinder>
                <a-cylinder radius="0.36" height="0.10" segments-radial="8" rotation="90 0 0"
                    material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.05; opacity: 0.42; transparent: true"></a-cylinder>
                <!-- Mango de la Lupa -->
                <a-cylinder radius="0.065" height="0.66" position="0 -0.72 0" material="color: #1e293b; metalness: 0.85"></a-cylinder>
                <a-cylinder radius="0.082" height="0.14" position="0 -0.44 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 0.9"></a-cylinder>
                <!-- Haz Cónico de Inspección hacia Abajo -->
                <a-cone radius-bottom="0.38" radius-top="0.08" height="0.56" position="0 -0.32 -0.10" rotation="20 0 0"
                    material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.1; opacity: 0.28; transparent: true; side: double"></a-cone>
            </a-entity>
        </a-entity>"""

    # 0E. MECANISMO DE AUTOCORRECCIÓN Y RECALIBRACIÓN: Engranajes + Riel Nivelador + Sello de Verificación
    if hero_id == "hero_mecanismo_autocorreccion":
        return f"""
        <!-- MODELO PRINCIPAL: MECANISMO DE AUTOCORRECCIÓN Y RECALIBRACIÓN CIENTÍFICA -->
        <a-box width="2.45" height="0.10" depth="1.05" position="0 -0.66 0" material="color: {pal['badgeBg']}; metalness: 0.85"></a-box>
        <!-- Engranajes Gemelos de Recalibración (Izquierda) -->
        <a-entity position="-0.74 -0.10 0" animation="property: rotation; to: 0 0 360; dur: 3200; loop: true; easing: linear">
            <a-cylinder radius="0.36" height="0.14" rotation="90 0 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.9; metalness: 0.85"></a-cylinder>
            <a-box width="0.88" height="0.12" depth="0.12" material="color: {pal['primario']}"></a-box>
            <a-box width="0.12" height="0.88" depth="0.12" material="color: {pal['primario']}"></a-box>
            <a-box width="0.86" height="0.12" depth="0.12" rotation="0 0 45" material="color: {pal['primario']}"></a-box>
            <a-box width="0.86" height="0.12" depth="0.12" rotation="0 0 -45" material="color: {pal['primario']}"></a-box>
        </a-entity>
        <a-entity position="-0.24 0.34 0" animation="property: rotation; to: 0 0 -360; dur: 2200; loop: true; easing: linear">
            <a-cylinder radius="0.24" height="0.14" rotation="90 0 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 0.95; metalness: 0.85"></a-cylinder>
            <a-box width="0.62" height="0.10" depth="0.12" material="color: {pal['acento']}"></a-box>
            <a-box width="0.10" height="0.62" depth="0.12" material="color: {pal['acento']}"></a-box>
        </a-entity>
        <!-- Riel Horizontal de Corrección con Cabezal Deslizante Nivelando 3 Bloques -->
        <a-box width="1.28" height="0.06" depth="0.12" position="0.54 0.42 0" material="color: #475569; metalness: 0.9"></a-box>
        <a-entity position="0.54 0.34 0"
            animation="property: position; from: 0.14 0.34 0; to: 0.94 0.34 0; dir: alternate; dur: 1650; loop: true; easing: {easing}">
            <a-box width="0.22" height="0.18" depth="0.24" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.1"></a-box>
            <a-cone radius-bottom="0.12" radius-top="0.02" height="0.24" position="0 -0.18 0"
                material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.2; opacity: 0.55; transparent: true"></a-cone>
        </a-entity>
        <!-- 3 Bloques Conceptuales Alineándose Progresivamente -->
        <a-box width="0.28" height="0.44" depth="0.28" position="0.16 -0.34 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.95"
            animation="property: position; from: 0.16 -0.44 0; to: 0.16 -0.26 0; dir: alternate; dur: 1100; delay: 0; loop: true"></a-box>
        <a-box width="0.28" height="0.44" depth="0.28" position="0.54 -0.34 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 0.95"
            animation="property: position; from: 0.54 -0.26 0; to: 0.54 -0.44 0; dir: alternate; dur: 1100; delay: 220; loop: true"></a-box>
        <a-box width="0.28" height="0.44" depth="0.28" position="0.92 -0.34 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 0.95"
            animation="property: position; from: 0.92 -0.44 0; to: 0.92 -0.26 0; dir: alternate; dur: 1100; delay: 440; loop: true"></a-box>
        <!-- Insignia de Verificación / Check 3D Superior -->
        <a-entity position="0.54 0.78 0"
            animation="property: rotation; from: 0 -22 0; to: 0 22 0; dir: alternate; dur: 1400; loop: true">
            <a-box width="0.46" height="0.34" depth="0.10" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.05"></a-box>
            <a-box width="0.16" height="0.055" depth="0.14" position="-0.06 -0.02 0" rotation="0 0 -42" material="color: #ffffff"></a-box>
            <a-box width="0.28" height="0.055" depth="0.14" position="0.06 0.04 0" rotation="0 0 46" material="color: #ffffff"></a-box>
        </a-entity>"""

    # 0F. TRÍADA DE ENFOQUES DE INVESTIGACIÓN (Cuantitativo + Cualitativo + Mixto)
    if hero_id == "hero_triada_enfoques_3d":
        return f"""
        <!-- MODELO PRINCIPAL: TRÍADA DE LOS 3 ENFOQUES DE INVESTIGACIÓN (CUANTITATIVO, CUALITATIVO, MIXTO) -->
        <a-cylinder radius="1.42" height="0.10" segments-radial="6" position="0 -0.66 0" material="color: {pal['badgeBg']}; metalness: 0.85"></a-cylinder>
        <!-- Puentes de Conexión Triangular -->
        <a-box width="1.45" height="0.05" depth="0.10" position="0 -0.56 0.36" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.9"></a-box>
        <a-box width="1.10" height="0.05" depth="0.10" position="-0.42 -0.56 -0.10" rotation="0 56 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 0.9"></a-box>
        <a-box width="1.10" height="0.05" depth="0.10" position="0.42 -0.56 -0.10" rotation="0 -56 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 0.9"></a-box>

        <!-- Estación Izquierda: Enfoque Cuantitativo (Mini Gráfica de Barras 3D) -->
        <a-entity position="-0.76 -0.44 0.36">
            <a-box width="0.64" height="0.08" depth="0.44" position="0 -0.12 0" material="color: #1e293b; metalness: 0.85"></a-box>
            <a-box width="0.12" height="0.34" depth="0.14" position="-0.18 0.08 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.05"
                animation="property: scale; from: 1 0.6 1; to: 1 1.25 1; dir: alternate; dur: 950; delay: 0; loop: true"></a-box>
            <a-box width="0.12" height="0.52" depth="0.14" position="0 0.17 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.05"
                animation="property: scale; from: 1 0.65 1; to: 1 1.25 1; dir: alternate; dur: 950; delay: 180; loop: true"></a-box>
            <a-box width="0.12" height="0.70" depth="0.14" position="0.18 0.26 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.1"
                animation="property: scale; from: 1 0.7 1; to: 1 1.25 1; dir: alternate; dur: 950; delay: 360; loop: true"></a-box>
        </a-entity>

        <!-- Estación Derecha: Enfoque Cualitativo (Cuaderno de Campo y Paneles de Interpretación) -->
        <a-entity position="0.76 -0.44 0.36">
            <a-box width="0.64" height="0.08" depth="0.44" position="0 -0.12 0" material="color: #1e293b; metalness: 0.85"></a-box>
            <a-entity position="0 0.14 0" animation="property: rotation; from: 0 -18 0; to: 0 18 0; dir: alternate; dur: 1500; loop: true">
                <a-box width="0.26" height="0.42" depth="0.06" position="-0.14 0 0" rotation="0 16 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.0"></a-box>
                <a-box width="0.26" height="0.42" depth="0.06" position="0.14 0 0" rotation="0 -16 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.0"></a-box>
                <a-box width="0.18" height="0.05" depth="0.08" position="-0.14 0.08 0.03" material="color: #ffffff"></a-box>
                <a-box width="0.18" height="0.05" depth="0.08" position="0.14 0.02 0.03" material="color: #ffffff"></a-box>
            </a-entity>
        </a-entity>

        <!-- Estación Central Elevada: Enfoque Mixto (Prisma de Síntesis Integradora) -->
        <a-entity position="0 0.14 -0.46">
            <a-cylinder radius="0.34" height="0.54" segments-radial="6" position="0 -0.42 0" material="color: #334155; metalness: 0.88"></a-cylinder>
            <a-entity position="0 0.24 0"
                animation="property: rotation; to: 0 360 0; dur: 3400; loop: true; easing: linear"
                animation__float="property: position; from: 0 0.18 0; to: 0 0.42 0; dir: alternate; dur: 1300; loop: true">
                <a-cone radius-bottom="0.30" radius-top="0" segments-radial="4" height="0.40" position="0 0.20 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.15"></a-cone>
                <a-cone radius-bottom="0.30" radius-top="0" segments-radial="4" height="0.40" position="0 -0.20 0" rotation="180 0 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.15"></a-cone>
            </a-entity>
        </a-entity>"""

    # 0G. MESA DE DIÁLOGO E INTERPRETACIÓN CUALITATIVA: Entrevista, Micrófono, Cuaderno de Campo y Perspectivas
    if hero_id == "hero_mesa_dialogo_cualitativo":
        return f"""
        <!-- MODELO PRINCIPAL: MESA DE DIÁLOGO, ENTREVISTA E INTERPRETACIÓN CUALITATIVA -->
        <!-- Mesa Redonda / Octagonal de Diálogo -->
        <a-cylinder radius="0.92" height="0.10" segments-radial="8" position="0 -0.34 0" material="color: {pal['badgeBg']}; metalness: 0.85"></a-cylinder>
        <a-cylinder radius="0.20" height="0.34" position="0 -0.54 0" material="color: #334155; metalness: 0.88"></a-cylinder>
        <a-cylinder radius="0.58" height="0.08" segments-radial="8" position="0 -0.70 0" material="color: #1e293b; metalness: 0.88"></a-cylinder>

        <!-- Cuaderno de Campo Abierto en el Centro con Página en Movimiento -->
        <a-entity position="0 -0.24 0.16" rotation="14 0 0">
            <a-box width="0.34" height="0.04" depth="0.44" position="-0.17 0 0" rotation="0 0 -10" material="color: #f8fafc"></a-box>
            <a-box width="0.34" height="0.04" depth="0.44" position="0.17 0 0" rotation="0 0 10" material="color: #f8fafc"></a-box>
            <a-box width="0.28" height="0.02" depth="0.40" position="0.12 0.04 0" material="color: #ffffff"
                animation="property: rotation; from: 0 0 10; to: 0 0 165; dir: alternate; dur: 1650; loop: true; easing: easeInOutSine"></a-box>
        </a-entity>

        <!-- Micrófono de Entrevista de Estudio Articulado -->
        <a-entity position="-0.38 -0.26 -0.22"
            animation="property: rotation; from: 0 -14 0; to: 0 14 0; dir: alternate; dur: 1400; loop: true">
            <a-cylinder radius="0.10" height="0.04" position="0 0 0" material="color: #475569"></a-cylinder>
            <a-cylinder radius="0.025" height="0.46" position="0 0.24 0" rotation="0 0 -16" material="color: #cbd5e1"></a-cylinder>
            <a-cylinder radius="0.075" height="0.20" segments-radial="8" position="0.10 0.48 0.06" rotation="24 0 -48"
                material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.15"></a-cylinder>
        </a-entity>

        <!-- 3 Paneles Convergentes de Perspectivas / Voces (Significados e Interpretaciones) -->
        <a-entity position="-0.86 0.18 0.16" rotation="0 36 0"
            animation="property: position; from: -0.86 0.10 0.16; to: -0.86 0.34 0.16; dir: alternate; dur: 1150; delay: 0; loop: true; easing: {easing}">
            <a-box width="0.46" height="0.34" depth="0.08" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.05"></a-box>
            <a-box width="0.32" height="0.045" depth="0.04" position="0 0.06 0.05" material="color: #ffffff"></a-box>
            <a-box width="0.24" height="0.04" depth="0.04" position="-0.04 -0.05 0.05" material="color: #e2e8f0"></a-box>
        </a-entity>
        <a-entity position="0.86 0.18 0.16" rotation="0 -36 0"
            animation="property: position; from: 0.86 0.10 0.16; to: 0.86 0.34 0.16; dir: alternate; dur: 1150; delay: 260; loop: true; easing: {easing}">
            <a-box width="0.46" height="0.34" depth="0.08" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.05"></a-box>
            <a-box width="0.32" height="0.045" depth="0.04" position="0 0.06 0.05" material="color: #ffffff"></a-box>
            <a-box width="0.26" height="0.04" depth="0.04" position="-0.03 -0.05 0.05" material="color: #e2e8f0"></a-box>
        </a-entity>
        <a-entity position="0.16 0.32 -0.66"
            animation="property: position; from: 0.16 0.24 -0.66; to: 0.16 0.48 -0.66; dir: alternate; dur: 1150; delay: 520; loop: true; easing: {easing}">
            <a-box width="0.52" height="0.36" depth="0.08" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.05"></a-box>
            <a-box width="0.36" height="0.045" depth="0.04" position="0 0.07 0.05" material="color: #ffffff"></a-box>
            <a-box width="0.28" height="0.04" depth="0.04" position="-0.04 -0.04 0.05" material="color: #e2e8f0"></a-box>
        </a-entity>"""

    # 0H. PIRÁMIDE DEDUCTIVA-INDUCTIVA (De lo General a lo Particular — Métodos Razonados)
    if hero_id == "hero_piramide_deductiva_inductiva":
        return f"""
        <!-- MODELO PRINCIPAL: PIRÁMIDE LÓGICA DEDUCTIVA (DE LO GENERAL A LO PARTICULAR) -->
        <a-box width="2.45" height="0.10" depth="1.10" position="0 -0.68 0" material="color: {pal['badgeBg']}; metalness: 0.85"></a-box>
        <!-- Bloque Superior: Principio GENERAL -->
        <a-entity position="0 0.62 0"
            animation="property: position; from: 0 0.56 0; to: 0 0.72 0; dir: alternate; dur: 1200; loop: true; easing: {easing}">
            <a-box width="1.56" height="0.28" depth="0.54" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.05"></a-box>
            <a-box width="1.32" height="0.06" depth="0.58" position="0 0.08 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.15"></a-box>
            <a-box width="1.10" height="0.05" depth="0.58" position="0 -0.06 0" material="color: #ffffff"></a-box>
        </a-entity>
        <!-- Canalizador Lógico Intermedio con 3 Flechas Descendiendo hacia lo Particular -->
        <a-cone radius-bottom="0.14" radius-top="0" height="0.26" position="-0.42 0.24 0" rotation="180 0 18"
            material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.2"
            animation="property: position; from: -0.36 0.32 0; to: -0.52 0.14 0; dir: alternate; dur: 950; delay: 0; loop: true"></a-cone>
        <a-cone radius-bottom="0.14" radius-top="0" height="0.26" position="0 0.24 0" rotation="180 0 0"
            material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.2"
            animation="property: position; from: 0 0.34 0; to: 0 0.14 0; dir: alternate; dur: 950; delay: 180; loop: true"></a-cone>
        <a-cone radius-bottom="0.14" radius-top="0" height="0.26" position="0.42 0.24 0" rotation="180 0 -18"
            material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.2"
            animation="property: position; from: 0.36 0.32 0; to: 0.52 0.14 0; dir: alternate; dur: 950; delay: 360; loop: true"></a-cone>
        <!-- Capa Intermedia: Estructura Analítica / Premisas -->
        <a-box width="0.52" height="0.20" depth="0.34" position="-0.48 -0.06 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 0.95"
            animation="property: scale; from: 0.94 0.94 0.94; to: 1.08 1.08 1.08; dir: alternate; dur: 1100; delay: 0; loop: true"></a-box>
        <a-box width="0.52" height="0.20" depth="0.34" position="0.48 -0.06 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 0.95"
            animation="property: scale; from: 0.94 0.94 0.94; to: 1.08 1.08 1.08; dir: alternate; dur: 1100; delay: 240; loop: true"></a-box>
        <!-- 4 Casos PARTICULARES en la Base Desplegándose -->
        <a-box width="0.34" height="0.26" depth="0.30" position="-0.84 -0.46 0.12" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"
            animation="property: position; from: -0.84 -0.50 0.12; to: -0.84 -0.36 0.20; dir: alternate; dur: 1050; delay: 0; loop: true"></a-box>
        <a-box width="0.34" height="0.26" depth="0.30" position="-0.28 -0.46 0.12" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.0"
            animation="property: position; from: -0.28 -0.50 0.12; to: -0.28 -0.36 0.20; dir: alternate; dur: 1050; delay: 160; loop: true"></a-box>
        <a-box width="0.34" height="0.26" depth="0.30" position="0.28 -0.46 0.12" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.0"
            animation="property: position; from: 0.28 -0.50 0.12; to: 0.28 -0.36 0.20; dir: alternate; dur: 1050; delay: 320; loop: true"></a-box>
        <a-box width="0.34" height="0.26" depth="0.30" position="0.84 -0.46 0.12" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.0"
            animation="property: position; from: 0.84 -0.50 0.12; to: 0.84 -0.36 0.20; dir: alternate; dur: 1050; delay: 480; loop: true"></a-box>"""

    # 0I. MATRIZ COGNITIVA DE DESCOMPOSICIÓN EN PARTES (Métodos Cognitivos: Problema en sus partes constitutivas)
    if hero_id == "hero_matriz_descomposicion_cognitiva":
        return f"""
        <!-- MODELO PRINCIPAL: MATRIZ COGNITIVA DE DESCOMPOSICIÓN DEL PROBLEMA EN SUS PARTES -->
        <a-cylinder radius="1.28" height="0.10" segments-radial="8" position="0 -0.68 0" material="color: {pal['badgeBg']}; metalness: 0.85"></a-cylinder>
        <!-- Núcleo Analítico Central Revelado al Descomponer el Problema -->
        <a-entity position="0 0.08 0" animation="property: rotation; to: 0 360 0; dur: 3800; loop: true; easing: linear">
            <a-cone radius-bottom="0.24" radius-top="0" segments-radial="4" height="0.34" position="0 0.17 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.25"></a-cone>
            <a-cone radius-bottom="0.24" radius-top="0" segments-radial="4" height="0.34" position="0 -0.17 0" rotation="180 0 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.25"></a-cone>
        </a-entity>
        <!-- 8 Elementos Constitutivos del Problema Separándose y Re-ensamblándose -->
        <a-entity position="0 0.08 0" animation="property: rotation; to: 0 360 0; dur: 7600; loop: true; easing: linear">
            <a-box width="0.30" height="0.30" depth="0.30" position="-0.22 0.22 0.22" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"
                animation="property: position; from: -0.18 0.18 0.18; to: -0.46 0.42 0.42; dir: alternate; dur: 1400; delay: 0; loop: true; easing: {easing}"></a-box>
            <a-box width="0.30" height="0.30" depth="0.30" position="0.22 0.22 0.22" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.0"
                animation="property: position; from: 0.18 0.18 0.18; to: 0.46 0.42 0.42; dir: alternate; dur: 1400; delay: 120; loop: true; easing: {easing}"></a-box>
            <a-box width="0.30" height="0.30" depth="0.30" position="-0.22 0.22 -0.22" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.0"
                animation="property: position; from: -0.18 0.18 -0.18; to: -0.46 0.42 -0.42; dir: alternate; dur: 1400; delay: 240; loop: true; easing: {easing}"></a-box>
            <a-box width="0.30" height="0.30" depth="0.30" position="0.22 0.22 -0.22" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.0"
                animation="property: position; from: 0.18 0.18 -0.18; to: 0.46 0.42 -0.42; dir: alternate; dur: 1400; delay: 360; loop: true; easing: {easing}"></a-box>
            <a-box width="0.30" height="0.30" depth="0.30" position="-0.22 -0.22 0.22" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.0"
                animation="property: position; from: -0.18 -0.18 0.18; to: -0.46 -0.38 0.42; dir: alternate; dur: 1400; delay: 480; loop: true; easing: {easing}"></a-box>
            <a-box width="0.30" height="0.30" depth="0.30" position="0.22 -0.22 0.22" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.0"
                animation="property: position; from: 0.18 -0.18 0.18; to: 0.46 -0.38 0.42; dir: alternate; dur: 1400; delay: 600; loop: true; easing: {easing}"></a-box>
            <a-box width="0.30" height="0.30" depth="0.30" position="-0.22 -0.22 -0.22" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.0"
                animation="property: position; from: -0.18 -0.18 -0.18; to: -0.46 -0.38 -0.42; dir: alternate; dur: 1400; delay: 720; loop: true; easing: {easing}"></a-box>
            <a-box width="0.30" height="0.30" depth="0.30" position="0.22 -0.22 -0.22" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"
                animation="property: position; from: 0.18 -0.18 -0.18; to: 0.46 -0.38 -0.42; dir: alternate; dur: 1400; delay: 840; loop: true; easing: {easing}"></a-box>
        </a-entity>
        <!-- Dos Escáneres Laterales Inspeccionando los Elementos Constitutivos -->
        <a-entity position="-0.98 -0.28 0.18" rotation="0 28 0">
            <a-box width="0.16" height="0.54" depth="0.16" material="color: #334155; metalness: 0.88"></a-box>
            <a-cone radius-bottom="0.22" radius-top="0.04" height="0.46" position="0.26 0.20 0" rotation="0 0 -76"
                material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.1; opacity: 0.30; transparent: true; side: double"
                animation="property: scale; from: 0.85 1 0.85; to: 1.18 1 1.18; dir: alternate; dur: 1000; loop: true"></a-cone>
        </a-entity>
        <a-entity position="0.98 -0.28 0.18" rotation="0 -28 0">
            <a-box width="0.16" height="0.54" depth="0.16" material="color: #334155; metalness: 0.88"></a-box>
            <a-cone radius-bottom="0.22" radius-top="0.04" height="0.46" position="-0.26 0.20 0" rotation="0 0 76"
                material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.1; opacity: 0.30; transparent: true; side: double"
                animation="property: scale; from: 0.85 1 0.85; to: 1.18 1 1.18; dir: alternate; dur: 1000; delay: 300; loop: true"></a-cone>
        </a-entity>"""

    # 1A. CIENCIA E INVESTIGACIÓN: Microscopio Binocular Articulado + Estación de Laboratorio Dinámica
    if hero_id == "hero_microscopio_articulado":
        return f"""
        <!-- MODELO PRINCIPAL: ESTACIÓN DE MICROSCOPIO ÓPTICO DE INVESTIGACIÓN CIENTÍFICA -->
        <!-- Mesa / Bandeja Unificada de Laboratorio -->
        <a-box width="2.55" height="0.10" depth="1.22" position="0 -0.72 0" material="color: {pal['badgeBg']}; metalness: 0.85; roughness: 0.25"></a-box>
        <a-box width="2.46" height="0.03" depth="1.14" position="0 -0.66 0" material="color: #0f172a; metalness: 0.7"></a-box>

        <!-- Microscopio Central Articulado -->
        <a-box width="0.96" height="0.10" depth="0.72" position="0 -0.60 0" material="color: #1e293b; metalness: 0.88"></a-box>
        <!-- Fuente de Luz Inferior Pulsante hacia la Platina -->
        <a-cylinder radius="0.14" height="0.08" position="0.06 -0.52 0.04" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.25"
            animation="property: scale; from: 0.92 1 0.92; to: 1.12 1 1.12; dir: alternate; dur: 900; loop: true; easing: easeInOutSine"></a-cylinder>
        <a-cone radius-bottom="0.13" radius-top="0.04" height="0.36" position="0.06 -0.34 0.04"
            material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.15; opacity: 0.30; transparent: true; side: double"
            animation="property: scale; from: 0.88 1 0.88; to: 1.16 1 1.16; dir: alternate; dur: 900; loop: true"></a-cone>
        <!-- Columna Curva y Perillas Macrométrica / Micrométrica Girando -->
        <a-box width="0.17" height="1.24" depth="0.20" position="-0.32 0.02 -0.08" rotation="0 0 -12" material="color: #334155; metalness: 0.85"></a-box>
        <a-cylinder radius="0.095" height="0.40" position="-0.36 0.20 -0.08" rotation="90 0 0"
            material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 0.85"
            animation="property: rotation; from: 90 0 0; to: 90 360 0; dur: 2200; loop: true; easing: linear"></a-cylinder>
        <a-cylinder radius="0.055" height="0.48" position="-0.34 0.05 -0.08" rotation="90 0 0"
            material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.9"
            animation="property: rotation; from: 90 0 0; to: 90 -360 0; dur: 1800; loop: true; easing: linear"></a-cylinder>
        <!-- Platina Portaobjetos con Pinzas y Muestra Iluminada -->
        <a-entity position="0.06 -0.10 0.04"
            animation="property: position; from: 0.06 -0.22 0.04; to: 0.06 0.06 0.04; dir: alternate; dur: 1200; loop: true; easing: {easing}">
            <a-box width="0.80" height="0.05" depth="0.64" material="color: #0f172a; metalness: 0.9"></a-box>
            <a-box width="0.48" height="0.024" depth="0.22" position="0 0.038 0"
                material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.15; opacity: 0.92; transparent: true"
                animation="property: position; from: -0.05 0.038 0; to: 0.05 0.038 0; dir: alternate; dur: 950; loop: true"></a-box>
            <a-box width="0.16" height="0.015" depth="0.04" position="-0.16 0.045 0.14" material="color: #cbd5e1; metalness: 0.9"></a-box>
            <a-box width="0.16" height="0.015" depth="0.04" position="0.16 0.045 -0.14" material="color: #cbd5e1; metalness: 0.9"></a-box>
        </a-entity>
        <!-- Cabezal Binocular y Revólver de 3 Objetivos en Movimiento -->
        <a-entity position="0.08 0.56 0.04"
            animation="property: position; from: 0.08 0.65 0.04; to: 0.08 0.45 0.04; dir: alternate; dur: 1200; loop: true; easing: {easing}">
            <a-cylinder radius="0.14" height="0.60" rotation="0 0 -18" position="-0.06 0.24 0" material="color: #1e293b; metalness: 0.85"></a-cylinder>
            <a-cylinder radius="0.065" height="0.28" rotation="0 0 -18" position="0.03 0.58 0.07" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 0.8"></a-cylinder>
            <a-cylinder radius="0.065" height="0.28" rotation="0 0 -18" position="0.03 0.58 -0.07" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 0.8"></a-cylinder>
            <a-entity position="0.02 -0.08 0" animation="property: rotation; to: 0 360 0; dur: 3000; loop: true; easing: linear">
                <a-cylinder radius="0.21" height="0.07" material="color: #475569; metalness: 0.9"></a-cylinder>
                <a-cylinder radius="0.048" height="0.25" position="0.12 -0.14 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"></a-cylinder>
                <a-cylinder radius="0.048" height="0.29" position="-0.08 -0.16 0.1" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.0"></a-cylinder>
                <a-cylinder radius="0.048" height="0.31" position="-0.08 -0.17 -0.1" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.0"></a-cylinder>
            </a-entity>
            <a-cone radius-bottom="0.17" radius-top="0.03" height="0.50" position="0.02 -0.34 0"
                material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.15; opacity: 0.34; transparent: true; side: double"
                animation="property: scale; from: 0.85 1 0.85; to: 1.20 1 1.20; dir: alternate; dur: 850; loop: true"></a-cone>
        </a-entity>

        <!-- Detalle Izquierdo: Matraz de Muestra Basculante + Bitácora Abierta -->
        <a-entity position="-0.88 -0.36 0.14"
            animation="property: rotation; from: 0 0 -9; to: 0 0 9; dir: alternate; dur: 1300; loop: true; easing: easeInOutSine">
            <a-cone radius-bottom="0.25" radius-top="0.075" height="0.40" position="0 -0.08 0" material="color: #cbd5e1; opacity: 0.44; transparent: true"></a-cone>
            <a-cylinder radius="0.075" height="0.18" position="0 0.20 0" material="color: #e2e8f0; opacity: 0.50; transparent: true"></a-cylinder>
            <a-cone radius-bottom="0.22" radius-top="0.12" height="0.20" position="0 -0.17 0"
                material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.15; opacity: 0.90; transparent: true"
                animation="property: scale; from: 0.92 0.78 0.92; to: 1.06 1.22 1.06; dir: alternate; dur: 950; loop: true"></a-cone>
        </a-entity>
        <!-- Libreta de Bitácora con Hoja Móvil frente al Matraz -->
        <a-entity position="-0.86 -0.58 0.42" rotation="16 14 0">
            <a-box width="0.44" height="0.04" depth="0.32" material="color: {pal['primario']}"></a-box>
            <a-box width="0.40" height="0.03" depth="0.28" position="0 0.03 0" material="color: #f8fafc"></a-box>
            <a-box width="0.18" height="0.02" depth="0.26" position="0.08 0.05 0" material="color: #ffffff"
                animation="property: rotation; from: 0 0 8; to: 0 0 165; dir: alternate; dur: 1600; loop: true; easing: easeInOutSine"></a-box>
        </a-entity>

        <!-- Detalle Derecho: Gradilla con 3 Tubos de Ensayo Dinámicos -->
        <a-entity position="0.86 -0.44 0.10">
            <a-box width="0.58" height="0.045" depth="0.24" position="0 -0.18 0" material="color: #334155"></a-box>
            <a-box width="0.58" height="0.04" depth="0.24" position="0 0.10 0" material="color: #475569"></a-box>
            <a-box width="0.04" height="0.30" depth="0.22" position="-0.26 -0.04 0" material="color: #334155"></a-box>
            <a-box width="0.04" height="0.30" depth="0.22" position="0.26 -0.04 0" material="color: #334155"></a-box>
            <a-cylinder radius="0.048" height="0.48" position="-0.15 0.04 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.05; opacity: 0.88; transparent: true"
                animation="property: position; from: -0.15 0.00 0; to: -0.15 0.18 0; dir: alternate; dur: 1050; delay: 0; loop: true"></a-cylinder>
            <a-cylinder radius="0.048" height="0.48" position="0 0.04 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.05; opacity: 0.88; transparent: true"
                animation="property: position; from: 0 0.00 0; to: 0 0.20 0; dir: alternate; dur: 1050; delay: 220; loop: true"></a-cylinder>
            <a-cylinder radius="0.048" height="0.48" position="0.15 0.04 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.05; opacity: 0.88; transparent: true"
                animation="property: position; from: 0.15 0.00 0; to: 0.15 0.17 0; dir: alternate; dur: 1050; delay: 440; loop: true"></a-cylinder>
        </a-entity>"""

    # 1B. CIENCIA E INVESTIGACIÓN: Estación Experimental con Matraz, Vaso Agitador, Mechero Bunsen y Gradilla
    if hero_id in ("hero_estacion_matraces_lab", "hero_acelerador_atomico_lab"):
        return f"""
        <!-- MODELO PRINCIPAL: ESTACIÓN DE LABORATORIO EXPERIMENTAL COMPLETA -->
        <a-box width="2.45" height="0.11" depth="1.05" position="0 -0.68 0" material="color: {pal['badgeBg']}; metalness: 0.85"></a-box>
        <!-- Matraz Erlenmeyer Izquierdo Basculante -->
        <a-entity position="-0.72 -0.08 0"
            animation="property: rotation; from: 0 0 -8; to: 0 0 8; dir: alternate; dur: 1250; loop: true; easing: easeInOutSine">
            <a-cone radius-bottom="0.40" radius-top="0.12" height="0.64" position="0 -0.22 0"
                material="color: #cbd5e1; opacity: 0.42; transparent: true; side: double"></a-cone>
            <a-cylinder radius="0.12" height="0.32" position="0 0.26 0"
                material="color: #e2e8f0; opacity: 0.48; transparent: true"></a-cylinder>
            <a-cylinder radius="0.145" height="0.045" position="0 0.43 0"
                material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.9"></a-cylinder>
            <a-cone radius-bottom="0.35" radius-top="0.19" height="0.32" position="0 -0.36 0"
                material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.15; opacity: 0.88; transparent: true"
                animation="property: scale; from: 0.92 0.78 0.92; to: 1.06 1.24 1.06; dir: alternate; dur: 950; loop: true; easing: {easing}"></a-cone>
        </a-entity>
        <!-- Vaso de Precipitados Central con Varilla Agitadora Rápida y Mechero Inferior -->
        <a-entity position="0 -0.18 0.08">
            <a-cylinder radius="0.26" height="0.48" position="0 -0.08 0"
                material="color: #cbd5e1; opacity: 0.40; transparent: true; side: double"></a-cylinder>
            <a-cylinder radius="0.23" height="0.26" position="0 -0.18 0"
                material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.05; opacity: 0.85; transparent: true"
                animation="property: scale; from: 1 0.86 1; to: 1 1.15 1; dir: alternate; dur: 1100; loop: true"></a-cylinder>
            <a-cylinder radius="0.022" height="0.62" position="0.06 0.08 0" rotation="0 0 -16"
                material="color: #f8fafc"
                animation="property: rotation; from: 0 0 -16; to: 0 360 -16; dur: 1500; loop: true; easing: linear"></a-cylinder>
            <a-box width="0.10" height="0.015" depth="0.02" position="0 -0.22 0.25" material="color: #ffffff"></a-box>
            <a-box width="0.14" height="0.015" depth="0.02" position="0 -0.10 0.25" material="color: #ffffff"></a-box>
            <a-box width="0.10" height="0.015" depth="0.02" position="0 0.02 0.25" material="color: #ffffff"></a-box>
            <!-- Mechero / Flama Calefactora en la Base -->
            <a-cone radius-bottom="0.12" radius-top="0" height="0.18" position="0 -0.40 0"
                material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.4"
                animation="property: scale; from: 0.85 0.80 0.85; to: 1.18 1.25 1.18; dir: alternate; dur: 650; loop: true"></a-cone>
        </a-entity>
        <!-- Gradilla con 3 Tubos de Ensayo Derechos -->
        <a-entity position="0.72 -0.14 0">
            <a-box width="0.82" height="0.06" depth="0.34" position="0 -0.44 0" material="color: #334155; metalness: 0.85"></a-box>
            <a-box width="0.82" height="0.05" depth="0.34" position="0 0.08 0" material="color: #475569; metalness: 0.85"></a-box>
            <a-box width="0.05" height="0.56" depth="0.30" position="-0.38 -0.18 0" material="color: #334155"></a-box>
            <a-box width="0.05" height="0.56" depth="0.30" position="0.38 -0.18 0" material="color: #334155"></a-box>
            <a-cylinder radius="0.072" height="0.76" position="-0.22 -0.02 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.05; opacity: 0.86; transparent: true"
                animation="property: position; from: -0.22 -0.06 0; to: -0.22 0.18 0; dir: alternate; dur: 1050; delay: 0; loop: true; easing: {easing}"></a-cylinder>
            <a-cylinder radius="0.072" height="0.76" position="0 -0.02 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.05; opacity: 0.86; transparent: true"
                animation="property: position; from: 0 -0.06 0; to: 0 0.22 0; dir: alternate; dur: 1050; delay: 220; loop: true; easing: {easing}"></a-cylinder>
            <a-cylinder radius="0.072" height="0.76" position="0.22 -0.02 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.05; opacity: 0.86; transparent: true"
                animation="property: position; from: 0.22 -0.06 0; to: 0.22 0.16 0; dir: alternate; dur: 1050; delay: 440; loop: true; easing: {easing}"></a-cylinder>
        </a-entity>"""

    # 2A. CLASIFICACIÓN Y COMPARATIVA: Balanza Analítica 3D + Atriles Comparativos Laterales
    if hero_id == "hero_balanza_comparativa":
        return f"""
        <!-- MODELO PRINCIPAL: BALANZA ANALÍTICA 3D DE CLASIFICACIÓN Y COMPARACIÓN -->
        <a-box width="2.55" height="0.11" depth="0.96" position="0 -0.68 0" material="color: {pal['badgeBg']}; metalness: 0.88"></a-box>
        <a-cylinder radius="0.09" height="1.32" position="0 -0.01 0" material="color: #475569; metalness: 0.9"></a-cylinder>
        <!-- Escala graduada central y fiel oscilante -->
        <a-box width="0.48" height="0.16" depth="0.08" position="0 -0.42 0.12" material="color: #0f172a; metalness: 0.85"></a-box>
        <a-box width="0.045" height="0.30" depth="0.03" position="0 -0.26 0.14" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.25"
            animation="property: rotation; from: 0 0 -16; to: 0 0 16; dir: alternate; dur: 1350; loop: true; easing: easeInOutSine"></a-box>
        <a-cone radius-bottom="0.16" radius-top="0.04" height="0.22" position="0 0.72 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.0"></a-cone>
        <!-- Brazo transversal oscilante con dos platillos y pesos girando -->
        <a-entity position="0 0.58 0"
            animation="property: rotation; from: 0 0 -14; to: 0 0 14; dir: alternate; dur: 1350; loop: true; easing: easeInOutSine">
            <a-box width="2.00" height="0.075" depth="0.11" position="0 0 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.95"></a-box>
            <!-- Platillo Izquierdo (Enfoque A) -->
            <a-cylinder radius="0.018" height="0.54" position="-0.88 -0.27 0.08" material="color: #cbd5e1"></a-cylinder>
            <a-cylinder radius="0.018" height="0.54" position="-0.76 -0.27 -0.08" material="color: #cbd5e1"></a-cylinder>
            <a-cylinder radius="0.34" height="0.05" position="-0.82 -0.55 0" material="color: #334155; metalness: 0.9"></a-cylinder>
            <a-entity position="-0.82 -0.34 0" animation="property: rotation; to: 0 360 0; dur: 3400; loop: true; easing: linear">
                <a-box width="0.34" height="0.26" depth="0.30" position="0 -0.05 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.05"></a-box>
                <a-box width="0.22" height="0.14" depth="0.22" position="0 0.15 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"></a-box>
            </a-entity>
            <!-- Platillo Derecho (Enfoque B) -->
            <a-cylinder radius="0.018" height="0.54" position="0.88 -0.27 0.08" material="color: #cbd5e1"></a-cylinder>
            <a-cylinder radius="0.018" height="0.54" position="0.76 -0.27 -0.08" material="color: #cbd5e1"></a-cylinder>
            <a-cylinder radius="0.34" height="0.05" position="0.82 -0.55 0" material="color: #334155; metalness: 0.9"></a-cylinder>
            <a-entity position="0.82 -0.34 0" animation="property: rotation; to: 0 -360 0; dur: 3400; loop: true; easing: linear">
                <a-box width="0.34" height="0.26" depth="0.30" position="0 -0.05 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.05"></a-box>
                <a-cone radius-bottom="0.16" radius-top="0" segments-radial="4" height="0.24" position="0 0.20 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.05"></a-cone>
            </a-entity>
        </a-entity>
        <!-- Fichas Comparativas en la Base -->
        <a-box width="0.34" height="0.22" depth="0.08" position="-0.85 -0.48 0.30" rotation="-16 12 0"
            material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 0.95"
            animation="property: position; from: -0.85 -0.50 0.30; to: -0.85 -0.40 0.30; dir: alternate; dur: 1350; loop: true"></a-box>
        <a-box width="0.34" height="0.22" depth="0.08" position="0.85 -0.48 0.30" rotation="-16 -12 0"
            material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 0.95"
            animation="property: position; from: 0.85 -0.40 0.30; to: 0.85 -0.50 0.30; dir: alternate; dur: 1350; loop: true"></a-box>"""

    # 2B. CLASIFICACIÓN Y COMPARATIVA: Columnas Comparativas Duales con Módulos Móviles y Nodo Puente
    if hero_id == "hero_columnas_comparativas":
        return f"""
        <!-- MODELO PRINCIPAL: COLUMNAS COMPARATIVAS DUALES DE TIPOLOGÍAS Y ENFOQUES -->
        <a-box width="2.45" height="0.12" depth="0.88" position="0 -0.66 0" material="color: {pal['badgeBg']}; metalness: 0.88"></a-box>
        <!-- Columna Metodológica Izquierda con 3 Módulos Animados en Cascada -->
        <a-entity position="-0.62 -0.02 0"
            animation="property: position; from: -0.62 -0.10 0; to: -0.62 0.10 0; dir: alternate; dur: 1300; loop: true; easing: {easing}">
            <a-box width="0.64" height="0.34" depth="0.48" position="0 -0.40 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.95"
                animation="property: scale; from: 0.94 0.85 0.94; to: 1.06 1.15 1.06; dir: alternate; dur: 1100; delay: 0; loop: true"></a-box>
            <a-box width="0.56" height="0.34" depth="0.44" position="0 -0.02 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.0"
                animation="property: scale; from: 0.94 0.85 0.94; to: 1.06 1.15 1.06; dir: alternate; dur: 1100; delay: 180; loop: true"></a-box>
            <a-box width="0.48" height="0.32" depth="0.40" position="0 0.34 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.05"
                animation="property: scale; from: 0.94 0.85 0.94; to: 1.06 1.15 1.06; dir: alternate; dur: 1100; delay: 360; loop: true"></a-box>
            <a-box width="0.68" height="0.08" depth="0.52" position="0 0.56 0" material="color: #e2e8f0; metalness: 0.9"></a-box>
        </a-entity>
        <!-- Puente Conector Comparativo Central Giratorio -->
        <a-box width="0.62" height="0.14" depth="0.24" position="0 0.10 0"
            material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.1"></a-box>
        <a-box width="0.26" height="0.26" depth="0.28" position="0 0.10 0" rotation="0 0 45"
            material="color: #ffffff; emissive: {pal['acento']}; emissiveIntensity: 1.25"
            animation="property: rotation; to: 0 360 45; dur: 2800; loop: true; easing: linear"></a-box>
        <!-- Columna Metodológica Derecha en Contrapunto -->
        <a-entity position="0.62 -0.02 0"
            animation="property: position; from: 0.62 0.10 0; to: 0.62 -0.10 0; dir: alternate; dur: 1300; loop: true; easing: {easing}">
            <a-box width="0.64" height="0.34" depth="0.48" position="0 -0.40 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 0.95"
                animation="property: scale; from: 1.06 1.15 1.06; to: 0.94 0.85 0.94; dir: alternate; dur: 1100; delay: 0; loop: true"></a-box>
            <a-box width="0.56" height="0.34" depth="0.44" position="0 -0.02 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.0"
                animation="property: scale; from: 1.06 1.15 1.06; to: 0.94 0.85 0.94; dir: alternate; dur: 1100; delay: 180; loop: true"></a-box>
            <a-box width="0.48" height="0.32" depth="0.40" position="0 0.34 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.05"
                animation="property: scale; from: 1.06 1.15 1.06; to: 0.94 0.85 0.94; dir: alternate; dur: 1100; delay: 360; loop: true"></a-box>
            <a-box width="0.68" height="0.08" depth="0.52" position="0 0.56 0" material="color: #e2e8f0; metalness: 0.9"></a-box>
        </a-entity>"""

    # 3. ESTRUCTURA, TEMARIO, FASES Y PASOS: Escalera de 5 Peldaños con Hitos Giratorios, Barandal y Flecha Dinámica
    if hero_id == "hero_escalera_etapas":
        return f"""
        <!-- MODELO PRINCIPAL: ESCALERA PROGRESIVA DE FASES, ETAPAS Y ESTRUCTURA -->
        <a-box width="2.55" height="0.11" depth="0.88" position="0 -0.66 0" material="color: {pal['badgeBg']}; metalness: 0.88"></a-box>
        <!-- Guía / Barandal Lateral Progresivo -->
        <a-cylinder radius="0.025" height="2.10" position="0 0.16 -0.32" rotation="0 0 66" material="color: #cbd5e1; metalness: 0.9"></a-cylinder>
        <!-- Peldaño 1 + Hito 1 -->
        <a-entity position="-0.88 -0.43 0"
            animation="property: scale; from: 1 0.72 1; to: 1 1.24 1; dir: alternate; dur: 1050; delay: 0; loop: true; easing: {easing}">
            <a-box width="0.36" height="0.34" depth="0.52" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 0.9"></a-box>
            <a-box width="0.16" height="0.14" depth="0.16" position="0 0.27 0" material="color: #ffffff; emissive: {pal['secundario']}; emissiveIntensity: 1.2"
                animation="property: rotation; to: 0 360 0; dur: 2400; loop: true; easing: linear"></a-box>
        </a-entity>
        <!-- Peldaño 2 + Hito 2 -->
        <a-entity position="-0.44 -0.32 0"
            animation="property: scale; from: 1 0.74 1; to: 1 1.24 1; dir: alternate; dur: 1050; delay: 160; loop: true; easing: {easing}">
            <a-box width="0.36" height="0.56" depth="0.52" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.95"></a-box>
            <a-box width="0.16" height="0.14" depth="0.16" position="0 0.38 0" material="color: #ffffff; emissive: {pal['primario']}; emissiveIntensity: 1.2"
                animation="property: rotation; to: 0 -360 0; dur: 2400; loop: true; easing: linear"></a-box>
        </a-entity>
        <!-- Peldaño 3 + Hito 3 -->
        <a-entity position="0.0 -0.21 0"
            animation="property: scale; from: 1 0.76 1; to: 1 1.24 1; dir: alternate; dur: 1050; delay: 320; loop: true; easing: {easing}">
            <a-box width="0.36" height="0.78" depth="0.52" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.0"></a-box>
            <a-box width="0.16" height="0.14" depth="0.16" position="0 0.49 0" material="color: #ffffff; emissive: {pal['acento']}; emissiveIntensity: 1.2"
                animation="property: rotation; to: 0 360 0; dur: 2400; loop: true; easing: linear"></a-box>
        </a-entity>
        <!-- Peldaño 4 + Hito 4 -->
        <a-entity position="0.44 -0.09 0"
            animation="property: scale; from: 1 0.78 1; to: 1 1.24 1; dir: alternate; dur: 1050; delay: 480; loop: true; easing: {easing}">
            <a-box width="0.36" height="1.02" depth="0.52" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.05"></a-box>
            <a-box width="0.16" height="0.14" depth="0.16" position="0 0.61 0" material="color: #ffffff; emissive: {pal['primario']}; emissiveIntensity: 1.2"
                animation="property: rotation; to: 0 -360 0; dur: 2400; loop: true; easing: linear"></a-box>
        </a-entity>
        <!-- Peldaño 5 + Hito Final -->
        <a-entity position="0.88 0.03 0"
            animation="property: scale; from: 1 0.80 1; to: 1 1.26 1; dir: alternate; dur: 1050; delay: 640; loop: true; easing: {easing}">
            <a-box width="0.36" height="1.26" depth="0.52" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.15"></a-box>
            <a-cone radius-bottom="0.15" radius-top="0" segments-radial="4" height="0.28" position="0 0.78 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.3"
                animation="property: rotation; to: 0 360 0; dur: 2200; loop: true; easing: linear"></a-cone>
        </a-entity>
        <!-- Flecha Recta 3D de Avance Secuencial con Mayor Recorrido -->
        <a-entity position="0 0.64 0.30" rotation="0 0 24"
            animation="property: position; from: -0.22 0.52 0.30; to: 0.22 0.74 0.30; dir: alternate; dur: 1150; loop: true; easing: easeInOutSine">
            <a-cylinder radius="0.044" height="1.98" rotation="0 0 -90" material="color: #ffffff; emissive: {pal['acento']}; emissiveIntensity: 1.3"></a-cylinder>
            <a-cone radius-bottom="0.15" radius-top="0" height="0.34" position="1.06 0 0" rotation="0 0 -90"
                material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.4"></a-cone>
        </a-entity>"""

    # 4. TECNOLOGÍA / IA / REDES: Servidor Multicapa con LEDs Pulsantes, Turbina y Conectores Móviles
    if hero_id in ("hero_nucleo_procesador_ia", "hero_servidor_holografico_cloud"):
        return f"""
        <!-- MODELO PRINCIPAL: ARQUITECTURA DE SERVIDOR Y MICROPROCESADOR DIGITAL 3D -->
        <a-box width="1.52" height="0.14" depth="1.24" position="0 -0.62 0" material="color: {pal['hudBg']}; metalness: 0.9"></a-box>
        <a-box width="1.72" height="0.045" depth="0.08" position="0 -0.56 0.34" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.2"></a-box>
        <a-box width="1.72" height="0.045" depth="0.08" position="0 -0.56 -0.34" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.2"></a-box>
        <a-box width="0.08" height="0.045" depth="1.48" position="0.38 -0.56 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.2"></a-box>
        <a-box width="0.08" height="0.045" depth="1.48" position="-0.38 -0.56 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.2"></a-box>
        <!-- Antenas de Enlace Laterales Oscilantes -->
        <a-cylinder radius="0.03" height="0.54" position="-0.68 -0.26 0" material="color: {pal['acento']}"
            animation="property: rotation; from: 0 0 -10; to: 0 0 10; dir: alternate; dur: 1100; loop: true"></a-cylinder>
        <a-cylinder radius="0.03" height="0.54" position="0.68 -0.26 0" material="color: {pal['primario']}"
            animation="property: rotation; from: 0 0 10; to: 0 0 -10; dir: alternate; dur: 1100; loop: true"></a-cylinder>
        <!-- 3 Módulos Blade con LEDs Frontales en Pulso -->
        <a-entity position="0 -0.30 0" animation="property: position; from: 0 -0.38 0; to: 0 -0.20 0; dir: alternate; dur: 1150; delay: 0; loop: true; easing: {easing}">
            <a-box width="1.08" height="0.22" depth="0.88" material="color: {pal['badgeBg']}; emissive: {pal['primario']}; emissiveIntensity: 0.85"></a-box>
            <a-box width="0.16" height="0.045" depth="0.04" position="-0.32 0 0.45" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.4"
                animation="property: scale; from: 0.7 1 1; to: 1.3 1 1; dir: alternate; dur: 600; loop: true"></a-box>
            <a-box width="0.16" height="0.045" depth="0.04" position="0 0 0.45" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.4"
                animation="property: scale; from: 0.7 1 1; to: 1.3 1 1; dir: alternate; dur: 600; delay: 200; loop: true"></a-box>
            <a-box width="0.16" height="0.045" depth="0.04" position="0.32 0 0.45" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.4"
                animation="property: scale; from: 0.7 1 1; to: 1.3 1 1; dir: alternate; dur: 600; delay: 400; loop: true"></a-box>
        </a-entity>
        <a-entity position="0 0.06 0" animation="property: position; from: 0 -0.02 0; to: 0 0.16 0; dir: alternate; dur: 1150; delay: 200; loop: true; easing: {easing}">
            <a-box width="0.98" height="0.22" depth="0.80" material="color: {pal['badgeBg']}; emissive: {pal['secundario']}; emissiveIntensity: 0.95"></a-box>
            <a-box width="0.54" height="0.045" depth="0.04" position="0 0 0.41" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.3"></a-box>
        </a-entity>
        <a-entity position="0 0.42 0" animation="property: position; from: 0 0.34 0; to: 0 0.54 0; dir: alternate; dur: 1150; delay: 400; loop: true; easing: {easing}">
            <a-box width="0.88" height="0.22" depth="0.72" material="color: {pal['hudBg']}; emissive: {pal['acento']}; emissiveIntensity: 1.1"></a-box>
            <a-box width="0.08" height="0.16" depth="0.64" position="-0.24 0.18 0" material="color: #94a3b8; metalness: 0.9"></a-box>
            <a-box width="0.08" height="0.16" depth="0.64" position="0 0.18 0" material="color: #cbd5e1; metalness: 0.9"></a-box>
            <a-box width="0.08" height="0.16" depth="0.64" position="0.24 0.18 0" material="color: #94a3b8; metalness: 0.9"></a-box>
            <a-box width="0.34" height="0.06" depth="0.34" position="0 0.28 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.2"
                animation="property: rotation; to: 0 360 0; dur: 1400; loop: true; easing: linear"></a-box>
        </a-entity>"""

    # 5A. INGENIERÍA / PROCESOS: Sistema de 3 Engranajes Sólidos Dentados + Banda con 2 Cajas y Pistón
    if hero_id == "hero_tren_engranajes_industriales":
        g1 = max(1400, int(gear_durs[0] * 0.65))
        g2 = max(1100, int(gear_durs[1] * 0.65))
        g3 = max(900, int(gear_durs[2] * 0.65))
        return f"""
        <!-- MODELO PRINCIPAL: SISTEMA MECÁNICO DE 3 ENGRANAJES DENTADOS Y BANDA ({g1}ms / {g2}ms / {g3}ms) -->
        <a-box width="2.20" height="0.12" depth="0.58" position="0 -0.68 -0.10" material="color: {pal['hudBg']}; metalness: 0.9"></a-box>
        <!-- Dos piezas deslizándose en la banda de proceso inferior -->
        <a-box width="0.24" height="0.16" depth="0.24" position="-0.75 -0.54 0.08"
            material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.0"
            animation="property: position; from: -0.88 -0.54 0.08; to: 0.88 -0.54 0.08; dir: alternate; dur: 1800; loop: true; easing: linear"></a-box>
        <a-box width="0.20" height="0.14" depth="0.20" position="0.75 -0.55 -0.08"
            material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"
            animation="property: position; from: 0.88 -0.55 -0.08; to: -0.88 -0.55 -0.08; dir: alternate; dur: 1800; loop: true; easing: linear"></a-box>
        <!-- Pistón Lateral Vertical -->
        <a-cylinder radius="0.065" height="0.48" position="-0.92 -0.22 0" material="color: #94a3b8; metalness: 0.9"
            animation="property: position; from: -0.92 -0.34 0; to: -0.92 -0.12 0; dir: alternate; dur: 950; loop: true; easing: easeInOutSine"></a-cylinder>
        <!-- Engranaje Sólido Principal Izquierdo -->
        <a-entity position="-0.42 0.08 0" animation="property: rotation; to: 0 0 -360; dur: {g1}; loop: true; easing: linear">
            <a-cylinder radius="0.44" height="0.14" rotation="90 0 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0; metalness: 0.88"></a-cylinder>
            <a-box width="1.12" height="0.14" depth="0.12" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.05"></a-box>
            <a-box width="0.14" height="1.12" depth="0.12" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.05"></a-box>
            <a-box width="1.12" height="0.14" depth="0.12" rotation="0 0 45" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.05"></a-box>
            <a-box width="1.12" height="0.14" depth="0.12" rotation="0 0 -45" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.05"></a-box>
            <a-cylinder radius="0.16" height="0.22" rotation="90 0 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.15"></a-cylinder>
        </a-entity>
        <!-- Engranaje Sólido Secundario Derecho -->
        <a-entity position="0.36 -0.08 0" animation="property: rotation; to: 0 0 360; dur: {g2}; loop: true; easing: linear">
            <a-cylinder radius="0.34" height="0.13" rotation="90 0 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.05; metalness: 0.88"></a-cylinder>
            <a-box width="0.88" height="0.12" depth="0.11" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.05"></a-box>
            <a-box width="0.12" height="0.88" depth="0.11" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.05"></a-box>
            <a-box width="0.88" height="0.12" depth="0.11" rotation="0 0 45" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.05"></a-box>
            <a-box width="0.88" height="0.12" depth="0.11" rotation="0 0 -45" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.05"></a-box>
            <a-cylinder radius="0.12" height="0.20" rotation="90 0 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.15"></a-cylinder>
        </a-entity>
        <!-- Tercer Engranaje Sólido Superior -->
        <a-entity position="0.22 0.52 0" animation="property: rotation; to: 0 0 -360; dur: {g3}; loop: true; easing: linear">
            <a-cylinder radius="0.25" height="0.12" rotation="90 0 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.1; metalness: 0.88"></a-cylinder>
            <a-box width="0.66" height="0.09" depth="0.10" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.05"></a-box>
            <a-box width="0.09" height="0.66" depth="0.10" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.05"></a-box>
            <a-box width="0.66" height="0.09" depth="0.10" rotation="0 0 45" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.05"></a-box>
            <a-box width="0.66" height="0.09" depth="0.10" rotation="0 0 -45" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.05"></a-box>
        </a-entity>"""

    # 5B. INGENIERÍA / PROCESOS: Brazo Robótico Articulado con Mayor Rango de Movimiento
    if hero_id == "hero_celda_manufactura_robotica":
        return f"""
        <!-- MODELO PRINCIPAL: BRAZO ROBÓTICO ARTICULADO DE PRECISIÓN INDUSTRIAL -->
        <a-box width="1.85" height="0.12" depth="0.86" position="0 -0.68 0" material="color: {pal['hudBg']}; metalness: 0.9"></a-box>
        <a-cylinder radius="0.34" height="0.18" position="-0.32 -0.54 0" material="color: #334155; metalness: 0.9"></a-cylinder>
        <a-entity position="-0.32 -0.44 0"
            animation="property: rotation; from: 0 -28 0; to: 0 28 0; dir: alternate; dur: 1400; loop: true; easing: easeInOutSine">
            <a-box width="0.18" height="0.78" depth="0.18" position="0 0.36 0" rotation="0 0 -18"
                material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.95"></a-box>
            <a-entity position="0.16 0.72 0"
                animation="property: rotation; from: 0 0 -18; to: 0 0 22; dir: alternate; dur: 1050; loop: true; easing: {easing}">
                <a-box width="0.76" height="0.14" depth="0.15" position="0.32 0 0"
                    material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.05"></a-box>
                <a-box width="0.06" height="0.24" depth="0.14" position="0.68 -0.10 0.08" material="color: #e2e8f0"
                    animation="property: position; from: 0.68 -0.10 0.05; to: 0.68 -0.10 0.13; dir: alternate; dur: 750; loop: true"></a-box>
                <a-box width="0.06" height="0.24" depth="0.14" position="0.68 -0.10 -0.08" material="color: #e2e8f0"
                    animation="property: position; from: 0.68 -0.10 -0.05; to: 0.68 -0.10 -0.13; dir: alternate; dur: 750; loop: true"></a-box>
            </a-entity>
        </a-entity>
        <a-box width="0.48" height="0.08" depth="0.48" position="0.48 -0.58 0" material="color: #334155; metalness: 0.85"></a-box>
        <a-box width="0.32" height="0.28" depth="0.32" position="0.48 -0.40 0"
            material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.0"
            animation="property: rotation; to: 0 360 0; dur: 3200; loop: true; easing: linear"></a-box>"""

    # 6. FINANZAS / VENTAS / MÉTRICAS: Gráfica de Barras 3D Dinámica + Ejes Graduados + Monitor Lateral
    if hero_id in ("hero_grafica_barras_tendencia", "hero_torre_financiera_kpi"):
        h1, h2, h3, h4 = bar_heights[0], bar_heights[1], bar_heights[2], bar_heights[3]
        cy1, cy2, cy3, cy4 = bar_centers[0], bar_centers[1], bar_centers[2], bar_centers[3]
        return f"""
        <!-- MODELO PRINCIPAL: GRÁFICA DE BARRAS 3D CON EJES GRADUADOS Y FLECHA DE TENDENCIA ({trend_angle}°) -->
        <a-box width="2.45" height="0.11" depth="0.82" position="0 -0.58 0" material="color: {pal['badgeBg']}; emissive: {pal['primario']}; emissiveIntensity: 0.65; metalness: 0.85"></a-box>
        <a-box width="0.06" height="1.38" depth="0.06" position="-1.08 0.12 -0.18" material="color: #cbd5e1; metalness: 0.9"></a-box>
        <a-box width="0.16" height="0.025" depth="0.06" position="-1.01 -0.25 -0.18" material="color: #94a3b8"></a-box>
        <a-box width="0.16" height="0.025" depth="0.06" position="-1.01 0.10 -0.18" material="color: #94a3b8"></a-box>
        <a-box width="0.16" height="0.025" depth="0.06" position="-1.01 0.45 -0.18" material="color: #94a3b8"></a-box>
        <a-box width="0.32" height="{h1}" depth="0.30" position="-0.70 {cy1} 0"
            material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 0.95"
            animation="property: scale; from: 1 0.25 1; to: 1 1.28 1; dir: alternate; dur: 1050; delay: 0; loop: true; easing: {easing}"></a-box>
        <a-box width="0.32" height="{h2}" depth="0.30" position="-0.22 {cy2} 0"
            material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.05"
            animation="property: scale; from: 1 0.28 1; to: 1 1.30 1; dir: alternate; dur: 1050; delay: 200; loop: true; easing: {easing}"></a-box>
        <a-box width="0.32" height="{h3}" depth="0.30" position="0.26 {cy3} 0"
            material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.15"
            animation="property: scale; from: 1 0.30 1; to: 1 1.32 1; dir: alternate; dur: 1050; delay: 400; loop: true; easing: {easing}"></a-box>
        <a-box width="0.32" height="{h4}" depth="0.30" position="0.74 {cy4} 0"
            material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.25"
            animation="property: scale; from: 1 0.34 1; to: 1 1.35 1; dir: alternate; dur: 1050; delay: 600; loop: true; easing: {easing}"></a-box>
        <a-entity position="0 0.48 0.24" rotation="0 0 {trend_angle}"
            animation="property: position; from: -0.18 0.36 0.24; to: 0.20 0.58 0.28; dir: alternate; dur: 1150; loop: true; easing: easeInOutSine">
            <a-cylinder radius="0.045" height="{trend_len}" rotation="0 0 -90" material="color: #ffffff; emissive: {pal['acento']}; emissiveIntensity: 1.4"></a-cylinder>
            <a-cone radius-bottom="0.15" radius-top="0" height="0.32" position="{round(trend_len * 0.52, 2)} 0 0" rotation="0 0 -90"
                material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.5"></a-cone>
        </a-entity>"""

    # 7. SEGURIDAD / AUDITORÍA / NORMATIVIDAD: Escudo Hexagonal, Candado Articulado y Doble Escáner
    if hero_id in ("hero_escudo_multicapa_laser", "hero_boveda_auditoria_normativa"):
        return f"""
        <!-- MODELO PRINCIPAL: ESCUDO HEXAGONAL, CANDADO BLINDADO Y VERIFICACIÓN NORMATIVA -->
        <a-cylinder radius="0.78" height="0.08" segments-radial="6" position="0 0 -0.10" rotation="90 0 0"
            material="color: {pal['badgeBg']}; emissive: {pal['primario']}; emissiveIntensity: 0.8; opacity: 0.84; transparent: true"
            animation="property: position; from: 0 0 -0.16; to: 0 0 -0.06; dir: alternate; dur: 1200; loop: true"></a-cylinder>
        <a-cylinder radius="0.60" height="0.09" segments-radial="6" position="0 0 0.02" rotation="90 0 0"
            material="color: {pal['hudBg']}; emissive: {pal['secundario']}; emissiveIntensity: 0.95; opacity: 0.92; transparent: true"
            animation="property: scale; from: 0.94 0.94 1; to: 1.06 1.06 1; dir: alternate; dur: 1200; loop: true"></a-cylinder>
        <a-box width="0.52" height="0.44" depth="0.16" position="0 -0.12 0.14"
            material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.1"></a-box>
        <a-entity position="0 0 0" animation="property: position; from: 0 -0.05 0; to: 0 0.06 0; dir: alternate; dur: 1100; loop: true">
            <a-box width="0.07" height="0.28" depth="0.10" position="-0.15 0.20 0.14" material="color: #e2e8f0; metalness: 0.9"></a-box>
            <a-box width="0.07" height="0.28" depth="0.10" position="0.15 0.20 0.14" material="color: #e2e8f0; metalness: 0.9"></a-box>
            <a-box width="0.37" height="0.07" depth="0.10" position="0 0.33 0.14" material="color: #e2e8f0; metalness: 0.9"></a-box>
        </a-entity>
        <a-box width="0.14" height="0.05" depth="0.05" position="-0.06 -0.14 0.24" rotation="0 0 -38" material="color: #ffffff"></a-box>
        <a-box width="0.26" height="0.05" depth="0.05" position="0.08 -0.08 0.24" rotation="0 0 46" material="color: #ffffff"></a-box>
        <a-box width="1.52" height="0.055" depth="0.22" position="0 0.48 0.20"
            material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.5; opacity: 0.88; transparent: true"
            animation="property: position; from: 0 -0.58 0.20; to: 0 0.58 0.20; dir: alternate; dur: 1050; loop: true; easing: easeInOutSine"></a-box>"""

    # 8. SALUD / BIOLOGÍA / GENÉTICA: Doble Hélice de ADN Giratoria con Matraz Lateral
    if hero_id in ("hero_doble_helice_adn", "hero_estructura_celular_biosfera"):
        return f"""
        <!-- MODELO PRINCIPAL: DOBLE HÉLICE DE ADN 3D SOBRE SOPORTE DE LABORATORIO -->
        <a-box width="1.85" height="0.10" depth="0.88" position="0 -0.72 0" material="color: {pal['badgeBg']}; metalness: 0.88"></a-box>
        <a-entity animation="property: rotation; to: 0 360 0; dur: 3600; loop: true; easing: linear">
            <a-entity position="0 0.56 0" rotation="0 0 0">
                <a-cylinder radius="0.028" height="0.90" rotation="0 0 90" material="color: #cbd5e1"></a-cylinder>
                <a-cylinder radius="0.095" height="0.14" segments-radial="8" position="-0.45 0 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.15"></a-cylinder>
                <a-cylinder radius="0.095" height="0.14" segments-radial="8" position="0.45 0 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.15"></a-cylinder>
            </a-entity>
            <a-entity position="0 0.32 0" rotation="0 36 0">
                <a-cylinder radius="0.028" height="0.90" rotation="0 0 90" material="color: #cbd5e1"></a-cylinder>
                <a-cylinder radius="0.095" height="0.14" segments-radial="8" position="-0.45 0 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.15"></a-cylinder>
                <a-cylinder radius="0.095" height="0.14" segments-radial="8" position="0.45 0 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.15"></a-cylinder>
            </a-entity>
            <a-entity position="0 0.08 0" rotation="0 72 0">
                <a-cylinder radius="0.028" height="0.90" rotation="0 0 90" material="color: #cbd5e1"></a-cylinder>
                <a-cylinder radius="0.095" height="0.14" segments-radial="8" position="-0.45 0 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.15"></a-cylinder>
                <a-cylinder radius="0.095" height="0.14" segments-radial="8" position="0.45 0 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.15"></a-cylinder>
            </a-entity>
            <a-entity position="0 -0.16 0" rotation="0 108 0">
                <a-cylinder radius="0.028" height="0.90" rotation="0 0 90" material="color: #cbd5e1"></a-cylinder>
                <a-cylinder radius="0.095" height="0.14" segments-radial="8" position="-0.45 0 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.15"></a-cylinder>
                <a-cylinder radius="0.095" height="0.14" segments-radial="8" position="0.45 0 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.15"></a-cylinder>
            </a-entity>
            <a-entity position="0 -0.40 0" rotation="0 144 0">
                <a-cylinder radius="0.028" height="0.90" rotation="0 0 90" material="color: #cbd5e1"></a-cylinder>
                <a-cylinder radius="0.095" height="0.14" segments-radial="8" position="-0.45 0 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.15"></a-cylinder>
                <a-cylinder radius="0.095" height="0.14" segments-radial="8" position="0.45 0 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.15"></a-cylinder>
            </a-entity>
        </a-entity>
        <a-entity position="-0.72 -0.46 0.16"
            animation="property: rotation; from: 0 0 -8; to: 0 0 8; dir: alternate; dur: 1200; loop: true">
            <a-cone radius-bottom="0.20" radius-top="0.06" height="0.34" material="color: #cbd5e1; opacity: 0.45; transparent: true"></a-cone>
            <a-cone radius-bottom="0.17" radius-top="0.10" height="0.16" position="0 -0.08 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.1"></a-cone>
        </a-entity>"""

    # 9A. EDUCACIÓN / FUNDAMENTOS / METODOLOGÍA: Libro Académico Abierto con Hoja Pasando, Lupa, Pila de Libros y Pluma
    if hero_id == "hero_libro_academico_abierto":
        return f"""
        <!-- MODELO PRINCIPAL: LIBRO ACADÉMICO ABIERTO SOBRE ATRIL CON PÁGINA MÓVIL Y ACCESORIOS -->
        <a-box width="2.35" height="0.11" depth="1.02" position="0 -0.68 0" material="color: {pal['badgeBg']}; metalness: 0.88"></a-box>
        <a-cylinder radius="0.11" height="0.48" position="0 -0.40 -0.06" material="color: #334155; metalness: 0.88"></a-cylinder>
        <!-- Libro Abierto Inclinado con Oscilación Dinámica -->
        <a-entity position="0 0.08 0.04" rotation="24 0 0"
            animation="property: rotation; from: 19 -12 0; to: 27 12 0; dir: alternate; dur: 1650; loop: true; easing: easeInOutSine">
            <a-cylinder radius="0.08" height="1.06" rotation="90 0 0" position="0 -0.04 0"
                material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"></a-cylinder>
            <!-- Página Izquierda con Renglones en Relieve 3D -->
            <a-entity position="-0.46 0.02 0" rotation="0 0 -14">
                <a-box width="0.90" height="0.06" depth="1.06" position="0 -0.04 0"
                    material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.9"></a-box>
                <a-box width="0.84" height="0.10" depth="0.98" position="0.02 0.04 0"
                    material="color: #f8fafc; emissive: #e2e8f0; emissiveIntensity: 0.55"></a-box>
                <a-box width="0.58" height="0.018" depth="0.07" position="0.02 0.10 -0.26" material="color: {pal['primario']}"></a-box>
                <a-box width="0.64" height="0.015" depth="0.05" position="0.02 0.10 -0.08" material="color: #64748b"></a-box>
                <a-box width="0.52" height="0.015" depth="0.05" position="-0.04 0.10 0.08" material="color: #64748b"></a-box>
                <a-box width="0.60" height="0.015" depth="0.05" position="0.00 0.10 0.24" material="color: #64748b"></a-box>
            </a-entity>
            <!-- Hoja Central Animada Pasando de Derecha a Izquierda -->
            <a-entity position="0 0.08 0"
                animation="property: rotation; from: 0 0 14; to: 0 0 166; dir: alternate; dur: 1500; loop: true; easing: easeInOutSine">
                <a-box width="0.78" height="0.02" depth="0.92" position="0.39 0.02 0" material="color: #ffffff"></a-box>
            </a-entity>
            <!-- Página Derecha con Barras Animadas en Relieve 3D -->
            <a-entity position="0.46 0.02 0" rotation="0 0 14">
                <a-box width="0.90" height="0.06" depth="1.06" position="0 -0.04 0"
                    material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.9"></a-box>
                <a-box width="0.84" height="0.10" depth="0.98" position="-0.02 0.04 0"
                    material="color: #f8fafc; emissive: #e2e8f0; emissiveIntensity: 0.55"></a-box>
                <a-box width="0.12" height="0.035" depth="0.22" position="-0.18 0.11 0.10" material="color: {pal['secundario']}"
                    animation="property: scale; from: 1 1 0.6; to: 1 1 1.3; dir: alternate; dur: 900; loop: true"></a-box>
                <a-box width="0.12" height="0.035" depth="0.34" position="0.00 0.11 0.04" material="color: {pal['primario']}"
                    animation="property: scale; from: 1 1 0.6; to: 1 1 1.3; dir: alternate; dur: 900; delay: 200; loop: true"></a-box>
                <a-box width="0.12" height="0.035" depth="0.46" position="0.18 0.11 -0.02" material="color: {pal['acento']}"
                    animation="property: scale; from: 1 1 0.6; to: 1 1 1.3; dir: alternate; dur: 900; delay: 400; loop: true"></a-box>
            </a-entity>
            <!-- Marcador Académico Central -->
            <a-box width="0.07" height="0.04" depth="1.14" position="0 0.11 0.04"
                material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.2"></a-box>
        </a-entity>
        <!-- Pila de Libros Izquierda con Libro Superior Deslizándose -->
        <a-entity position="-0.88 -0.52 0.14" rotation="0 14 0">
            <a-box width="0.46" height="0.10" depth="0.58" position="0 0 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 0.9"></a-box>
            <a-box width="0.42" height="0.09" depth="0.52" position="0.02 0.10 0" rotation="0 -8 0"
                material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 0.95"
                animation="property: position; from: -0.02 0.10 0; to: 0.06 0.14 0; dir: alternate; dur: 1200; loop: true"></a-box>
        </a-entity>
        <!-- Portalápices y Pluma de Estudio Oscilante Derecha -->
        <a-entity position="0.88 -0.46 0.14">
            <a-cylinder radius="0.12" height="0.32" position="0 0 0" material="color: #334155; metalness: 0.85"></a-cylinder>
            <a-cylinder radius="0.028" height="0.48" position="-0.03 0.14 0" rotation="0 0 12" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.0"
                animation="property: rotation; from: 0 0 6; to: 0 0 20; dir: alternate; dur: 900; loop: true"></a-cylinder>
            <a-cylinder radius="0.028" height="0.44" position="0.04 0.12 0.03" rotation="0 0 -10" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"
                animation="property: rotation; from: 0 0 -16; to: 0 0 -4; dir: alternate; dur: 1100; loop: true"></a-cylinder>
        </a-entity>"""

    # 9B. ESTRATEGIA / CARACTERÍSTICAS DEL MÉTODO: Templete de 4 Pilares Dinámicos, Libro Central y Octaedro Giratorio
    return f"""
        <!-- MODELO PRINCIPAL: ARQUITECTURA CONCEPTUAL DE 4 PILARES, LIBRO Y SÍNTESIS -->
        <a-box width="1.95" height="0.14" depth="1.10" position="0 -0.60 0" material="color: {pal['badgeBg']}; emissive: {pal['primario']}; emissiveIntensity: 0.7; metalness: 0.88"></a-box>
        <a-box width="1.45" height="0.16" depth="0.86" position="0 -0.44 0" material="color: {pal['hudBg']}; emissive: {pal['secundario']}; emissiveIntensity: 0.85; metalness: 0.88"></a-box>
        <!-- 4 Pilares de Fundamento Animados en Secuencia -->
        <a-cylinder radius="0.068" height="0.64" position="-0.50 -0.05 0.28" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.95"
            animation="property: scale; from: 1 0.85 1; to: 1 1.15 1; dir: alternate; dur: 1100; delay: 0; loop: true"></a-cylinder>
        <a-cylinder radius="0.068" height="0.64" position="0.50 -0.05 0.28" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 0.95"
            animation="property: scale; from: 1 0.85 1; to: 1 1.15 1; dir: alternate; dur: 1100; delay: 180; loop: true"></a-cylinder>
        <a-cylinder radius="0.068" height="0.64" position="-0.50 -0.05 -0.28" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 0.95"
            animation="property: scale; from: 1 0.85 1; to: 1 1.15 1; dir: alternate; dur: 1100; delay: 360; loop: true"></a-cylinder>
        <a-cylinder radius="0.068" height="0.64" position="0.50 -0.05 -0.28" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 0.95"
            animation="property: scale; from: 1 0.85 1; to: 1 1.15 1; dir: alternate; dur: 1100; delay: 540; loop: true"></a-cylinder>
        <!-- Libro/Carpeta Abierta Central Rotando dentro del Templete -->
        <a-entity position="0 -0.14 0" rotation="20 0 0"
            animation="property: rotation; from: 20 -25 0; to: 20 25 0; dir: alternate; dur: 1500; loop: true; easing: easeInOutSine">
            <a-box width="0.34" height="0.04" depth="0.42" position="-0.17 0 0" rotation="0 0 -14" material="color: #f8fafc"></a-box>
            <a-box width="0.34" height="0.04" depth="0.42" position="0.17 0 0" rotation="0 0 14" material="color: #f8fafc"></a-box>
        </a-entity>
        <!-- Cubierta / Entablamento Superior -->
        <a-box width="1.26" height="0.12" depth="0.80" position="0 0.30 0" material="color: {pal['badgeBg']}; emissive: {pal['acento']}; emissiveIntensity: 0.95"
            animation="property: position; from: 0 0.26 0; to: 0 0.36 0; dir: alternate; dur: 1100; loop: true"></a-box>
        <!-- Octaedro Doble de Síntesis en la Cima -->
        <a-entity position="0 0.66 0" animation="property: rotation; to: 0 360 0; dur: 2800; loop: true; easing: linear">
            <a-cone radius-bottom="0.28" radius-top="0" segments-radial="4" height="0.38" position="0 0.19 0"
                material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.15; metalness: 0.85"></a-cone>
            <a-cone radius-bottom="0.28" radius-top="0" segments-radial="4" height="0.38" position="0 -0.19 0" rotation="180 0 0"
                material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.15; metalness: 0.85"></a-cone>
        </a-entity>"""


def construir_geometria_elemento_secundario(sec_id: str, slot: dict, idx: int, pal: dict, patron: dict) -> str:
    """
    Construye un Elemento Secundario complementario con su propia animación independiente
    y desfase de tiempo (stagger) coordinado con el Hero Object.
    """
    x, y, z = slot["pos"]
    rx, ry, rz = slot["rot"]
    delay = idx * patron["staggerMs"]
    dur = patron["durBase"] + idx * 240
    easing = patron["id"]

    if sec_id == "sec_matraces_burbujas":
        geom = f"""
        <!-- SECUNDARIO: MATRAZ ERLENMEYER DE LABORATORIO CON BURBUJAS ASCENDENTES -->
        <a-cone radius-bottom="0.38" radius-top="0.11" height="0.52" position="0 -0.15 0"
            material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.7; opacity: 0.48; transparent: true; side: double"></a-cone>
        <a-cylinder radius="0.11" height="0.24" position="0 0.22 0"
            material="color: #e2e8f0; opacity: 0.55; transparent: true"></a-cylinder>
        <a-torus radius="0.12" radius-tubular="0.02" position="0 0.34 0" rotation="90 0 0"
            material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.2"></a-torus>
        <!-- Líquido Reactivo Luminoso -->
        <a-cone radius-bottom="0.33" radius-top="0.18" height="0.26" position="0 -0.25 0"
            material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.35; opacity: 0.88; transparent: true"></a-cone>
        <!-- Burbujas Ascendentes con desfase -->
        <a-sphere radius="0.055" position="-0.06 -0.2 0" material="color: #ffffff; emissive: {pal['acento']}; emissiveIntensity: 1.8"
            animation="property: position; from: -0.06 -0.24 0; to: -0.02 0.48 0; dur: 1250; delay: 0; loop: true; easing: easeInQuad"></a-sphere>
        <a-sphere radius="0.045" position="0.07 -0.2 0.04" material="color: #ffffff; emissive: {pal['primario']}; emissiveIntensity: 1.8"
            animation="property: position; from: 0.07 -0.24 0.04; to: 0.03 0.52 0.02; dur: 1450; delay: 420; loop: true; easing: easeInQuad"></a-sphere>
        <a-sphere radius="0.04" position="0 -0.2 -0.04" material="color: #ffffff; emissive: {pal['contraste']}; emissiveIntensity: 1.8"
            animation="property: position; from: 0 -0.24 -0.04; to: 0 0.55 -0.02; dur: 1650; delay: 840; loop: true; easing: easeInQuad"></a-sphere>"""

    elif sec_id == "sec_molecula_enlazada":
        geom = f"""
        <!-- SECUNDARIO: ESTRUCTURA MOLECULAR TETRAÉDRICA ENLAZADA -->
        <a-entity animation="property: rotation; to: 360 360 0; dur: 5400; loop: true; easing: linear">
            <a-sphere radius="0.16" position="0 0 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.4"></a-sphere>
            <a-cylinder radius="0.025" height="0.52" position="0 0.26 0" material="color: #e2e8f0"></a-cylinder>
            <a-sphere radius="0.11" position="0 0.52 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.4"></a-sphere>
            <a-cylinder radius="0.025" height="0.52" position="-0.22 -0.14 0.12" rotation="0 0 -58" material="color: #e2e8f0"></a-cylinder>
            <a-sphere radius="0.11" position="-0.44 -0.26 0.22" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.4"></a-sphere>
            <a-cylinder radius="0.025" height="0.52" position="0.22 -0.14 -0.12" rotation="0 0 58" material="color: #e2e8f0"></a-cylinder>
            <a-sphere radius="0.11" position="0.44 -0.26 -0.22" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.4"></a-sphere>
        </a-entity>"""

    elif sec_id == "sec_anillos_atomicos":
        geom = f"""
        <!-- SECUNDARIO: ANILLOS ATÓMICOS ORBITALES CON ELECTRONES -->
        <a-sphere radius="0.14" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.5"></a-sphere>
        <a-entity rotation="40 20 0" animation="property: rotation; to: 40 380 360; dur: 3800; loop: true; easing: linear">
            <a-torus radius="0.46" radius-tubular="0.016" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.3"></a-torus>
            <a-sphere radius="0.065" position="0.46 0 0" material="color: #ffffff; emissive: {pal['acento']}; emissiveIntensity: 1.8"></a-sphere>
        </a-entity>
        <a-entity rotation="-40 -20 60" animation="property: rotation; to: -40 -380 420; dur: 4400; loop: true; easing: linear">
            <a-torus radius="0.46" radius-tubular="0.016" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.3"></a-torus>
            <a-sphere radius="0.065" position="-0.46 0 0" material="color: #ffffff; emissive: {pal['secundario']}; emissiveIntensity: 1.8"></a-sphere>
        </a-entity>"""

    elif sec_id == "sec_paquetes_datos_rutas":
        geom = f"""
        <!-- SECUNDARIO: PAQUETES DE DATOS VIAJANDO POR RUTAS CURVAS HACIA SATÉLITES -->
        <a-torus radius="0.48" radius-tubular="0.018" rotation="25 15 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.1"></a-torus>
        <a-entity rotation="25 15 0" animation="property: rotation; to: 25 15 360; dur: 2400; loop: true; easing: linear">
            <a-box width="0.13" height="0.13" depth="0.13" position="0.48 0 0" material="color: #ffffff; emissive: {pal['acento']}; emissiveIntensity: 1.8"></a-box>
            <a-box width="0.13" height="0.13" depth="0.13" position="-0.48 0 0" material="color: #ffffff; emissive: {pal['secundario']}; emissiveIntensity: 1.8"></a-box>
        </a-entity>
        <a-sphere radius="0.14" position="0.48 0.2 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.4"></a-sphere>
        <a-sphere radius="0.14" position="-0.48 -0.2 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.4"></a-sphere>"""

    elif sec_id == "sec_nodos_satelite_red":
        geom = f"""
        <!-- SECUNDARIO: CONSTELACIÓN DE NODOS SATÉLITE INTERCONECTADOS -->
        <a-dodecahedron radius="0.22" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.3; wireframe: true"
            animation="property: rotation; to: 0 360 360; dur: 4800; loop: true; easing: linear"></a-dodecahedron>
        <a-cylinder radius="0.016" height="0.85" rotation="0 0 45" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.2"></a-cylinder>
        <a-cylinder radius="0.016" height="0.85" rotation="0 0 -45" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.2"></a-cylinder>
        <a-sphere radius="0.09" position="0.32 0.32 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.6"></a-sphere>
        <a-sphere radius="0.09" position="-0.32 -0.32 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.6"></a-sphere>"""

    elif sec_id == "sec_ondas_escaneo_radar":
        geom = f"""
        <!-- SECUNDARIO: EMISOR DE ONDAS DE ESCANEO Y PULSO RADAR -->
        <a-ring radius-inner="0.12" radius-outer="0.18" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.5; side: double"></a-ring>
        <a-ring radius-inner="0.28" radius-outer="0.34" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.4; side: double"
            animation="property: scale; from: 0.65 0.65 0.65; to: 1.55 1.55 1.55; dir: alternate; dur: 1350; loop: true; easing: easeInOutSine"></a-ring>
        <a-cone radius-bottom="0.45" radius-top="0.02" height="0.38" rotation="90 0 0"
            material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.1; opacity: 0.32; transparent: true; side: double"></a-cone>"""

    elif sec_id == "sec_brazo_articulado":
        geom = f"""
        <!-- SECUNDARIO: BRAZO ROBÓTICO INDUSTRIAL ARTICULADO EN MOVIMIENTO -->
        <a-cylinder radius="0.26" height="0.1" position="0 -0.35 0" material="color: #334155; metalness: 0.9"></a-cylinder>
        <a-entity position="0 -0.28 0"
            animation="property: rotation; from: 0 -25 -18; to: 0 25 22; dir: alternate; dur: 1900; loop: true; easing: easeInOutCubic">
            <a-box width="0.12" height="0.52" depth="0.12" position="0 0.24 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 0.9"></a-box>
            <a-sphere radius="0.1" position="0 0.5 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.3"></a-sphere>
            <a-entity position="0 0.5 0"
                animation="property: rotation; from: 0 0 -35; to: 0 0 -75; dir: alternate; dur: 1350; loop: true; easing: easeInOutSine">
                <a-box width="0.1" height="0.44" depth="0.1" position="0 0.2 0" material="color: #e2e8f0; metalness: 0.85"></a-box>
                <a-torus radius="0.11" radius-tubular="0.025" position="0 0.44 0" arc="240" rotation="0 0 30"
                    material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.4"></a-torus>
            </a-entity>
        </a-entity>"""

    elif sec_id == "sec_linea_flujo_bloques":
        geom = f"""
        <!-- SECUNDARIO: LÍNEA DE FLUJO CON BLOQUES ENSAMBLÁNDOSE EN SECUENCIA -->
        <a-box width="1.15" height="0.06" depth="0.32" position="0 -0.22 0" material="color: #1e293b; metalness: 0.85"></a-box>
        <a-box width="0.24" height="0.24" depth="0.24" position="-0.36 -0.05 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.2"
            animation="property: position; from: -0.48 -0.05 0; to: -0.18 -0.05 0; dir: alternate; dur: 1200; loop: true; easing: easeInOutCubic"></a-box>
        <a-box width="0.24" height="0.24" depth="0.24" position="0.36 -0.05 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.2"
            animation="property: position; from: 0.48 -0.05 0; to: 0.18 -0.05 0; dir: alternate; dur: 1200; loop: true; easing: easeInOutCubic"></a-box>
        <a-octahedron radius="0.12" position="0 0.22 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.5"
            animation="property: position; from: 0 0.34 0; to: 0 0.08 0; dir: alternate; dur: 1200; loop: true; easing: easeInOutCubic"></a-octahedron>"""

    elif sec_id == "sec_flecha_impulso_particulas":
        geom = f"""
        <!-- SECUNDARIO: COHETE/FLECHA DE IMPULSO CON PARTÍCULAS ASCENDENTES -->
        <a-entity animation="property: position; from: 0 -0.18 0; to: 0 0.22 0; dir: alternate; dur: 1300; loop: true; easing: easeInOutSine">
            <a-cone radius-bottom="0.22" radius-top="0" height="0.42" position="0 0.18 0"
                material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.45"></a-cone>
            <a-cylinder radius="0.1" height="0.32" position="0 -0.12 0"
                material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.2"></a-cylinder>
        </a-entity>
        <a-sphere radius="0.06" position="-0.16 -0.32 0" material="color: #ffffff; emissive: {pal['secundario']}; emissiveIntensity: 1.8"
            animation="property: position; from: -0.16 -0.38 0; to: -0.16 0.35 0; dur: 1100; loop: true; easing: easeInQuad"></a-sphere>
        <a-sphere radius="0.05" position="0.16 -0.32 0" material="color: #ffffff; emissive: {pal['contraste']}; emissiveIntensity: 1.8"
            animation="property: position; from: 0.16 -0.38 0; to: 0.16 0.38 0; dur: 1350; delay: 350; loop: true; easing: easeInQuad"></a-sphere>"""

    elif sec_id == "sec_anillos_kpi_progreso":
        geom = f"""
        <!-- SECUNDARIO: ANILLOS CONCÉNTRICOS DE PROGRESO KPI -->
        <a-torus radius="0.44" radius-tubular="0.038" arc="280" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.35"
            animation="property: rotation; to: 0 0 360; dur: 4600; loop: true; easing: linear"></a-torus>
        <a-torus radius="0.3" radius-tubular="0.03" arc="210" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.3"
            animation="property: rotation; to: 0 0 -360; dur: 3400; loop: true; easing: linear"></a-torus>
        <a-octahedron radius="0.14" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.5"></a-octahedron>"""

    elif sec_id == "sec_balanza_activos":
        geom = f"""
        <!-- SECUNDARIO: BALANZA DE PRECISIÓN Y EQUILIBRIO ESTRATÉGICO -->
        <a-cylinder radius="0.24" height="0.08" position="0 -0.36 0" material="color: {pal['acento']}; metalness: 0.9"></a-cylinder>
        <a-cylinder radius="0.04" height="0.68" position="0 -0.02 0" material="color: #e2e8f0; metalness: 0.9"></a-cylinder>
        <a-entity position="0 0.3 0"
            animation="property: rotation; from: 0 0 -14; to: 0 0 14; dir: alternate; dur: 2100; loop: true; easing: easeInOutSine">
            <a-box width="0.86" height="0.045" depth="0.045" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.2"></a-box>
            <a-sphere radius="0.13" position="-0.38 -0.18 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.3"></a-sphere>
            <a-sphere radius="0.13" position="0.38 -0.18 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.3"></a-sphere>
        </a-entity>"""

    elif sec_id == "sec_candado_nodo_protegido":
        geom = f"""
        <!-- SECUNDARIO: CANDADO CRIPTOGRÁFICO 3D Y NODO PROTEGIDO -->
        <a-box width="0.48" height="0.42" depth="0.22" position="0 -0.12 0"
            material="color: {pal['badgeBg']}; emissive: {pal['primario']}; emissiveIntensity: 0.95; metalness: 0.85"></a-box>
        <a-torus radius="0.17" radius-tubular="0.036" arc="180" position="0 0.1 0"
            material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.4"></a-torus>
        <a-sphere radius="0.08" position="0 -0.12 0.13" material="color: #ffffff; emissive: {pal['secundario']}; emissiveIntensity: 1.8"
            animation="property: scale; from: 0.8 0.8 0.8; to: 1.35 1.35 1.35; dir: alternate; dur: 950; loop: true"></a-sphere>"""

    elif sec_id == "sec_barreras_concentricas":
        geom = f"""
        <!-- SECUNDARIO: BARRERAS HEXAGONALES CONCÉNTRICAS DE DEFENSA -->
        <a-torus radius="0.46" radius-tubular="0.025" segments-tubular="6"
            material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.35"
            animation="property: rotation; to: 360 0 360; dur: 5200; loop: true; easing: linear"></a-torus>
        <a-torus radius="0.32" radius-tubular="0.022" segments-tubular="6"
            material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.35"
            animation="property: rotation; to: -360 360 0; dur: 4100; loop: true; easing: linear"></a-torus>
        <a-icosahedron radius="0.15" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.4"></a-icosahedron>"""

    elif sec_id == "sec_celula_organica":
        geom = f"""
        <!-- SECUNDARIO: ESTRUCTURA CELULAR ORGÁNICA CON MEMBRANA Y NÚCLEO -->
        <a-sphere radius="0.42" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 0.65; opacity: 0.45; transparent: true"
            animation="property: scale; from: 0.92 1.04 0.95; to: 1.08 0.94 1.06; dir: alternate; dur: 1750; loop: true; easing: easeInOutSine"></a-sphere>
        <a-sphere radius="0.18" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.45"></a-sphere>
        <a-sphere radius="0.07" position="0.22 0.12 0.1" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.5"></a-sphere>
        <a-sphere radius="0.06" position="-0.2 -0.14 -0.08" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.5"></a-sphere>"""

    elif sec_id == "sec_ecosistema_particulas":
        geom = f"""
        <!-- SECUNDARIO: ECOSISTEMA ORBITAL BIO-ENERGÉTICO -->
        <a-torus-knot radius="0.24" radius-tubular="0.036" p="3" q="2"
            material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.3"
            animation="property: rotation; to: 0 360 360; dur: 5800; loop: true; easing: linear"></a-torus-knot>
        <a-entity animation="property: rotation; to: 0 -360 0; dur: 3600; loop: true; easing: linear">
            <a-sphere radius="0.075" position="0.44 0.08 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.6"></a-sphere>
            <a-sphere radius="0.075" position="-0.44 -0.08 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.6"></a-sphere>
        </a-entity>"""

    else:
        geom = f"""
        <!-- SECUNDARIO: PLATAFORMA ARQUITECTÓNICA Y NODOS ORBITALES -->
        <a-box width="0.52" height="0.1" depth="0.52" position="0 -0.22 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"></a-box>
        <a-octahedron radius="0.2" position="0 0.12 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.4"
            animation="property: rotation; to: 0 360 0; dur: 4200; loop: true; easing: linear"></a-octahedron>
        <a-ring radius-inner="0.34" radius-outer="0.4" position="0 0.12 0"
            material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.3; side: double"
            animation="property: rotation; to: 360 360 0; dur: 5000; loop: true; easing: linear"></a-ring>"""

    return f"""
    <!-- ELEMENTO SECUNDARIO COMPLEMENTARIO #{idx + 1}: {sec_id} -->
    <a-entity class="ar-secondary-visual-element"
        data-secondary-id="{sec_id}"
        position="{x} {y} {z}"
        rotation="{rx} {ry} {rz}"
        scale="1.12 1.12 1.12"
        animation="property: position; from: {x} {round(y - 0.12, 2)} {z}; to: {x} {round(y + 0.16, 2)} {round(z + 0.08, 2)}; dir: alternate; dur: {dur}; delay: {delay}; loop: true; easing: {easing}">
        {geom}
    </a-entity>"""


_CACHE_TEXTURAS_PBR = None


def generar_texturas_pbr_realistas_python() -> dict:
    """
    Genera texturas PBR fotorrealistas procedurales con Python (NumPy + Pillow):
    - brushed_metal: aluminio/acero cepillado con micro-vetas especulares
    - slate_grid: pizarra técnica anodizada de laboratorio con micro-retícula
    - paper_ruled: papel académico con líneas sutiles para libros y bitácoras
    Devuelve Data URIs PNG compactos (<3 KB) para renderizado garantizado en A-Frame.
    """
    global _CACHE_TEXTURAS_PBR
    if _CACHE_TEXTURAS_PBR is not None:
        return _CACHE_TEXTURAS_PBR

    res = {"brushed_metal": "", "slate_grid": "", "paper_ruled": ""}
    if not HAS_PILLOW:
        _CACHE_TEXTURAS_PBR = res
        return res

    try:
        import io
        import math
        os.makedirs(PYTHON_ASSETS_DIR, exist_ok=True)
        # 1. Aluminio / Acero Cepillado Realista (96x96)
        w, h = 96, 96
        img_m = Image.new("RGB", (w, h), (195, 204, 214))
        px_m = img_m.load()
        for y in range(h):
            streak = ((y * 37 + (y % 5) * 19) % 29) - 14
            for x in range(w):
                grad = int(12 * math.sin((x / float(w)) * math.pi * 2.0))
                val = max(140, min(245, 200 + streak + grad + ((x * 13 + y * 7) % 7) - 3))
                px_m[x, y] = (val - 4, val, min(255, val + 6))
        buf_m = io.BytesIO()
        img_m.quantize(colors=32).save(buf_m, format="PNG", optimize=True)
        b_m = buf_m.getvalue()
        with open(os.path.join(PYTHON_ASSETS_DIR, "tex_brushed_metal.png"), "wb") as f:
            f.write(b_m)
        res["brushed_metal"] = "Modelos_AR/python_assets/tex_brushed_metal.png"

        # 2. Pizarra Técnica de Laboratorio / Base Anodizada (96x96)
        img_s = Image.new("RGB", (w, h), (18, 28, 46))
        draw_s = ImageDraw.Draw(img_s)
        for g in range(0, w, 16):
            draw_s.line([(g, 0), (g, h)], fill=(38, 56, 84), width=1)
            draw_s.line([(0, g), (w, g)], fill=(38, 56, 84), width=1)
        draw_s.rectangle([(2, 2), (w - 3, h - 3)], outline=(72, 108, 152), width=1)
        buf_s = io.BytesIO()
        img_s.quantize(colors=16).save(buf_s, format="PNG", optimize=True)
        b_s = buf_s.getvalue()
        with open(os.path.join(PYTHON_ASSETS_DIR, "tex_slate_grid.png"), "wb") as f:
            f.write(b_s)
        res["slate_grid"] = "Modelos_AR/python_assets/tex_slate_grid.png"

        # 3. Papel Académico / Bitácora de Campo (96x96)
        img_p = Image.new("RGB", (w, h), (246, 248, 252))
        draw_p = ImageDraw.Draw(img_p)
        for y in range(10, h, 10):
            draw_p.line([(6, y), (w - 6, y)], fill=(198, 210, 226), width=1)
        draw_p.line([(16, 0), (16, h)], fill=(224, 156, 168), width=1)
        buf_p = io.BytesIO()
        img_p.quantize(colors=16).save(buf_p, format="PNG", optimize=True)
        b_p = buf_p.getvalue()
        with open(os.path.join(PYTHON_ASSETS_DIR, "tex_paper_ruled.png"), "wb") as f:
            f.write(b_p)
        res["paper_ruled"] = "Modelos_AR/python_assets/tex_paper_ruled.png"
    except Exception:
        pass

    _CACHE_TEXTURAS_PBR = res
    return res


def generar_placa_conceptual_matplotlib_python(hero_id: str, pal: dict, valores: list, seed: int) -> str:
    """
    Genera con Matplotlib + Pillow una placa visual científica/conceptual 100% CERO TEXTO
    específica para el concepto de la diapositiva, optimizada como Data URI PNG compacto.
    """
    if not HAS_MATPLOTLIB:
        return ""
    try:
        import numpy as np
        fig = plt.figure(figsize=(3.6, 2.1), dpi=100)
        fig.patch.set_facecolor("#071226")
        ax = fig.add_subplot(111)
        ax.set_facecolor("#0a1933")
        ax.set_xticks([])
        ax.set_yticks([])
        for spine in ax.spines.values():
            spine.set_color(pal["primario"])
            spine.set_linewidth(1.5)

        c1, c2, c3, c4 = pal["primario"], pal["secundario"], pal["acento"], pal["contraste"]
        t = np.linspace(0, 2 * np.pi, 180)

        if hero_id == "hero_mapa_temario_modular":
            # Mapa radial modular de temario
            angulos = [0, np.pi / 2, np.pi, 3 * np.pi / 2]
            cols = [c1, c2, c3, c4]
            for ang, col in zip(angulos, cols):
                x2, y2 = 0.72 * np.cos(ang), 0.62 * np.sin(ang)
                ax.plot([0, x2], [0, y2], color=col, lw=2.6, alpha=0.9)
                ax.scatter([x2], [y2], s=260, color=col, edgecolors="#ffffff", lw=1.4, zorder=4)
                for sub in (-0.28, 0.28):
                    xs, ys = 0.94 * np.cos(ang + sub), 0.80 * np.sin(ang + sub)
                    ax.plot([x2, xs], [y2, ys], color=col, lw=1.3, alpha=0.65)
                    ax.scatter([xs], [ys], s=75, color="#e2e8f0", edgecolors=col, lw=1.2, zorder=4)
            ax.scatter([0], [0], s=420, color=c3, edgecolors="#ffffff", lw=2.0, zorder=5)
            ax.set_xlim(-1.15, 1.15)
            ax.set_ylim(-1.0, 1.0)

        elif hero_id == "hero_arbol_taxonomico_metodos":
            # Árbol taxonómico dicotómico (raíz -> 2 ramas -> 4 subnodos -> 8 hojas)
            ax.plot([0, -0.55], [0.75, 0.2], color=c1, lw=2.6)
            ax.plot([0, 0.55], [0.75, 0.2], color=c3, lw=2.6)
            for px, col in [(-0.55, c1), (0.55, c3)]:
                for dx, csub in [(-0.28, c2), (0.28, c4)]:
                    ax.plot([px, px + dx], [0.2, -0.35], color=csub, lw=2.0)
                    ax.scatter([px + dx], [-0.35], s=170, color=csub, edgecolors="#ffffff", lw=1.2, zorder=4)
                    for lx in (-0.12, 0.12):
                        ax.plot([px + dx, px + dx + lx], [-0.35, -0.78], color="#cbd5e1", lw=1.2, alpha=0.75)
                        ax.scatter([px + dx + lx], [-0.78], s=65, color=col, zorder=4)
            ax.scatter([0], [0.75], s=320, color=c1, edgecolors="#ffffff", lw=1.8, zorder=5)
            ax.scatter([-0.55, 0.55], [0.2, 0.2], s=230, color=[c2, c3], edgecolors="#ffffff", lw=1.5, zorder=5)
            ax.set_xlim(-1.1, 1.1)
            ax.set_ylim(-1.0, 1.0)

        elif hero_id == "hero_ciclo_metodo_cientifico":
            # Ciclo de 4 estaciones con arco direccional
            ax.plot(0.68 * np.cos(t), 0.62 * np.sin(t), color=c1, lw=2.4, ls="--", alpha=0.75)
            pts = [(0, 0.62, c1), (0.68, 0, c2), (0, -0.62, c3), (-0.68, 0, c4)]
            for px, py, col in pts:
                ax.scatter([px], [py], s=340, color=col, edgecolors="#ffffff", lw=1.8, zorder=5)
            ax.plot(np.linspace(-0.45, 0.45, 60), 0.14 * np.sin(np.linspace(0, 4 * np.pi, 60)), color=c3, lw=2.2)
            ax.set_xlim(-1.1, 1.1)
            ax.set_ylim(-0.95, 0.95)

        elif hero_id == "hero_microscopio_articulado":
            # Retícula óptica de microscopio + curva de observación experimental
            for r in (0.28, 0.56, 0.84):
                ax.plot(r * np.cos(t), r * np.sin(t), color=c1, lw=1.1, alpha=0.55)
            ax.axhline(0, color=c2, lw=1.0, alpha=0.6)
            ax.axvline(0, color=c2, lw=1.0, alpha=0.6)
            xs = np.linspace(-0.85, 0.85, 90)
            ax.plot(xs, 0.42 * np.sin(xs * 3.8) * np.exp(-0.4 * xs * xs), color=c3, lw=2.6)
            ax.scatter([-0.4, 0.0, 0.42], [0.18, 0.0, -0.22], s=140, color=[c1, c3, c4], edgecolors="#ffffff", lw=1.3, zorder=5)
            ax.set_xlim(-1.1, 1.1)
            ax.set_ylim(-0.95, 0.95)

        elif hero_id == "hero_lupa_evidencia_empirica":
            # Dispersión empírica real + banda de confianza + regresión
            xs = np.linspace(-0.9, 0.9, 24)
            rng = np.random.default_rng(int(seed % 10000))
            ys = 0.55 * xs + rng.normal(0, 0.14, size=len(xs))
            ax.fill_between(xs, 0.55 * xs - 0.22, 0.55 * xs + 0.22, color=c1, alpha=0.22)
            ax.plot(xs, 0.55 * xs, color=c3, lw=2.8)
            ax.scatter(xs, ys, s=55, color=c2, edgecolors="#ffffff", lw=0.7, zorder=4)
            ax.set_xlim(-1.05, 1.05)
            ax.set_ylim(-0.9, 0.9)

        elif hero_id == "hero_mecanismo_autocorreccion":
            # Onda amortiguada convergiendo exactamente hacia la línea objetivo (autocorrección)
            xs = np.linspace(0, 4.5, 180)
            ys = np.exp(-0.78 * xs) * np.cos(4.8 * xs)
            ax.axhline(0, color=c2, lw=2.2, ls="--")
            ax.fill_between(xs, -np.exp(-0.78 * xs), np.exp(-0.78 * xs), color=c1, alpha=0.16)
            ax.plot(xs, ys, color=c3, lw=2.8)
            ax.scatter([4.2], [0], s=220, color=c2, edgecolors="#ffffff", lw=1.8, zorder=5)
            ax.set_xlim(-0.1, 4.6)
            ax.set_ylim(-1.1, 1.1)

        elif hero_id == "hero_triada_enfoques_3d":
            # Diagrama de Venn de los 3 grandes enfoques
            centros = [(-0.34, -0.18, c1), (0.34, -0.18, c2), (0.0, 0.34, c3)]
            for cx, cy, col in centros:
                ax.fill(cx + 0.52 * np.cos(t), cy + 0.52 * np.sin(t), color=col, alpha=0.32)
                ax.plot(cx + 0.52 * np.cos(t), cy + 0.52 * np.sin(t), color=col, lw=2.4)
            ax.scatter([0], [0.02], s=220, color="#ffffff", edgecolors=c3, lw=2.0, zorder=5)
            ax.set_xlim(-1.1, 1.1)
            ax.set_ylim(-0.92, 1.02)

        elif hero_id == "hero_grafica_barras_tendencia":
            # Distribución normal (campana de Gauss) + histograma estadístico + línea de tendencia
            xs = np.linspace(-3.0, 3.0, 140)
            gauss = np.exp(-0.5 * xs * xs)
            bx = np.linspace(-2.2, 2.2, 7)
            bh = np.exp(-0.5 * bx * bx) * 0.88
            ax.bar(bx, bh, width=0.52, color=[c1, c2, c1, c3, c2, c1, c4], alpha=0.82, edgecolor="#ffffff", lw=0.8)
            ax.plot(xs, gauss, color=c3, lw=3.0)
            ax.set_xlim(-3.0, 3.0)
            ax.set_ylim(0, 1.18)

        elif hero_id == "hero_mesa_dialogo_cualitativo":
            # Red semántica orgánica + ondas de diálogo cualitativo
            xs = np.linspace(-1.0, 1.0, 120)
            ax.plot(xs, 0.25 * np.sin(5 * xs) - 0.55, color=c1, lw=2.2, alpha=0.85)
            ax.plot(xs, 0.20 * np.cos(7 * xs + 0.7) - 0.55, color=c2, lw=2.0, alpha=0.85)
            nodos = [(-0.65, 0.25), (-0.15, 0.58), (0.35, 0.42), (0.72, 0.08), (0.05, 0.05), (-0.42, -0.08)]
            for i in range(len(nodos)):
                for j in range(i + 1, len(nodos)):
                    if (i + j) % 2 == 0:
                        ax.plot([nodos[i][0], nodos[j][0]], [nodos[i][1], nodos[j][1]], color=c3, lw=1.4, alpha=0.65)
            for idx_n, (nx, ny) in enumerate(nodos):
                ax.scatter([nx], [ny], s=180, color=[c1, c2, c3, c4][idx_n % 4], edgecolors="#ffffff", lw=1.3, zorder=5)
            ax.set_xlim(-1.05, 1.05)
            ax.set_ylim(-0.95, 0.85)

        elif hero_id == "hero_columnas_comparativas":
            # Comparativa dividida: Izquierda barras cuantitativas vs Derecha ondas cualitativas
            ax.axvline(0, color="#ffffff", lw=1.6, ls="--", alpha=0.75)
            ax.bar([-0.82, -0.54, -0.26], [0.42, 0.68, 0.88], width=0.20, color=[c1, c2, c3], edgecolor="#ffffff", lw=0.8)
            xs_r = np.linspace(0.12, 0.96, 80)
            ax.plot(xs_r, 0.45 + 0.26 * np.sin(10 * xs_r), color=c4, lw=2.6)
            ax.plot(xs_r, 0.45 + 0.18 * np.cos(14 * xs_r), color=c2, lw=2.2)
            ax.set_xlim(-1.05, 1.05)
            ax.set_ylim(0, 1.05)

        elif hero_id == "hero_balanza_comparativa":
            # Convergencia trenzada (Enfoque Mixto)
            xs = np.linspace(-1.0, 1.0, 140)
            env = np.clip(1.0 - np.abs(xs - 0.15) * 0.55, 0.15, 1.0)
            ax.plot(xs, 0.55 * (1 - (xs + 1) / 2.2) * np.sin(6 * xs), color=c1, lw=2.6)
            ax.plot(xs, -0.55 * (1 - (xs + 1) / 2.2) * np.sin(6 * xs), color=c2, lw=2.6)
            ax.plot(xs, 0.12 * np.sin(4 * xs) * env, color=c3, lw=2.8)
            ax.scatter([0.78], [0], s=280, color=c3, edgecolors="#ffffff", lw=1.8, zorder=5)
            ax.set_xlim(-1.05, 1.05)
            ax.set_ylim(-0.85, 0.85)

        elif hero_id == "hero_piramide_deductiva_inductiva":
            # Embudo deductivo: de lo General (arriba) a lo Particular (abajo)
            ax.fill([-0.85, 0.85, 0.22, -0.22], [0.75, 0.75, -0.45, -0.45], color=c1, alpha=0.28)
            ax.plot([-0.85, 0.85, 0.22, -0.22, -0.85], [0.75, 0.75, -0.45, -0.45, 0.75], color=c1, lw=2.4)
            ax.plot([-0.55, 0.55], [0.22, 0.22], color=c3, lw=2.0, ls="--")
            for px, col in [(-0.52, c1), (-0.18, c2), (0.18, c3), (0.52, c4)]:
                ax.plot([0, px], [-0.45, -0.78], color=col, lw=2.0)
                ax.scatter([px], [-0.78], s=150, color=col, edgecolors="#ffffff", lw=1.2, zorder=5)
            ax.set_xlim(-1.05, 1.05)
            ax.set_ylim(-0.98, 0.95)

        elif hero_id == "hero_matriz_descomposicion_cognitiva":
            # Esquema de descomposición en 8 bloques alrededor del núcleo
            for cx, cy, col in [(-0.55, 0.45, c1), (0.55, 0.45, c2), (-0.55, -0.45, c3), (0.55, -0.45, c4)]:
                ax.plot([0, cx], [0, cy], color="#cbd5e1", lw=1.6, ls="--")
                rect = plt.Rectangle((cx - 0.18, cy - 0.16), 0.36, 0.32, facecolor=col, edgecolor="#ffffff", lw=1.4, alpha=0.88)
                ax.add_patch(rect)
            ax.scatter([0], [0], s=320, color=c3, edgecolors="#ffffff", lw=2.0, zorder=5)
            ax.set_xlim(-1.05, 1.05)
            ax.set_ylim(-0.92, 0.92)

        else:
            # Barras + onda armónica calibrada a valoresNumericos
            bx = np.arange(4)
            vals_n = [max(25.0, min(98.0, float(v))) for v in (valores[:4] if len(valores) >= 4 else [48, 64, 78, 92])]
            ax.bar(bx, vals_n, width=0.52, color=[c1, c2, c3, c4], edgecolor="#ffffff", lw=1.0, alpha=0.85)
            ax.plot(bx, vals_n, color="#ffffff", lw=2.2, marker="o", markersize=6)
            ax.set_xlim(-0.6, 3.6)
            ax.set_ylim(0, 112)

        plt.tight_layout(pad=0.2)
        buf = io.BytesIO()
        fig.savefig(buf, format="png", dpi=96, facecolor=fig.get_facecolor())
        plt.close(fig)
        buf.seek(0)

        if HAS_PILLOW:
            im = Image.open(buf).convert("RGB").resize((320, 186), Image.Resampling.LANCZOS)
            out_buf = io.BytesIO()
            im.quantize(colors=48).save(out_buf, format="PNG", optimize=True)
            png_bytes = out_buf.getvalue()
        else:
            png_bytes = buf.getvalue()

        os.makedirs(PYTHON_ASSETS_DIR, exist_ok=True)
        fname = f"py_plate_{hero_id}_{pal['id']}.png"
        abs_plate = os.path.join(PYTHON_ASSETS_DIR, fname)
        with open(abs_plate, "wb") as f_pl:
            f_pl.write(png_bytes)
        return f"Modelos_AR/python_assets/{fname}"
    except Exception:
        return ""


def calibrar_materiales_pbr_realistas(html_str: str) -> str:
    """
    Convierte materiales sobre-saturados en materiales PBR fotorrealistas con
    texturas procedurales generadas por Python (acero cepillado, pizarra técnica
    anodizada y papel académico) para que la iluminación de estudio proyecte
    reflejos especulares y volumen 3D real.
    """
    if not html_str:
        return ""

    tex = generar_texturas_pbr_realistas_python()

    def ajustar_mat(match: re.Match) -> str:
        contenido = match.group(1)
        if "src:" in contenido:
            return f'material="{contenido}"'
        contenido = re.sub(
            r"emissiveIntensity\s*:\s*([0-9.]+)",
            lambda m: f"emissiveIntensity: {min(0.32, round(float(m.group(1)) * 0.22, 2))}",
            contenido
        )
        # Asignar textura PBR realista según el tipo de superficie
        es_transparente = "transparent: true" in contenido or "opacity:" in contenido
        es_wireframe = "wireframe: true" in contenido
        if not es_transparente and not es_wireframe:
            if ("#f8fafc" in contenido or "#ffffff" in contenido) and tex.get("paper_ruled"):
                contenido = contenido.rstrip("; ") + f"; src: url({tex['paper_ruled']}); roughness: 0.72; metalness: 0.08"
            elif ("#0f172a" in contenido or "#1e293b" in contenido) and tex.get("slate_grid"):
                contenido = contenido.rstrip("; ") + f"; src: url({tex['slate_grid']}); roughness: 0.34; metalness: 0.68"
            elif tex.get("brushed_metal"):
                contenido = contenido.rstrip("; ") + f"; src: url({tex['brushed_metal']}); roughness: 0.24; metalness: 0.82"
        elif "metalness" not in contenido and not es_wireframe:
            contenido = contenido.rstrip("; ") + "; metalness: 0.25; roughness: 0.12"
        return f'material="{contenido}"'

    return re.sub(r'material="([^"]+)"', ajustar_mat, html_str)


CATALOGO_MODULOS_IDEA_PRINCIPAL = [
    {
        "id": "mod_telescopio_observacion",
        "nombre": "Visor Óptico de Observación y Exploración",
        "keywords": ["observacion", "exploracion", "empirico", "empiricos", "realidad", "evidencia", "fenomeno", "indagacion", "fuente"]
    },
    {
        "id": "mod_calibrador_medicion",
        "nombre": "Calibrador Cuantitativo y Barras de Medición",
        "keywords": ["medir", "medirse", "numerico", "numericamente", "cuantitativo", "cuantitativos", "numeros", "estadistica", "probanza", "cifra", "porcentaje", "generalizar"]
    },
    {
        "id": "mod_tarjetas_dialogo_cualitativo",
        "nombre": "Paneles de Diálogo, Significados y Perspectivas",
        "keywords": ["cualitativo", "cualitativos", "significados", "interpretaciones", "perspectivas", "social", "interactivamente", "palabras", "entrevista", "profundizar", "flexibilidad"]
    },
    {
        "id": "mod_cubos_descomposicion_analitica",
        "nombre": "Cubos de Descomposición Analítica en Partes",
        "keywords": ["partes", "elementos", "constitutivos", "analitica", "cognitivos", "cognitivo", "problema", "descomposicion", "analizar", "comprender", "categorias"]
    },
    {
        "id": "mod_flujo_deductivo_inductivo",
        "nombre": "Cascada Lógica Deductiva (General a Particular)",
        "keywords": ["deductivo", "deductiva", "inductivo", "general", "particular", "razonado", "logico", "logica", "secuencial", "pasos", "ordenados", "estructurados"]
    },
    {
        "id": "mod_matraz_pipeta_tecnica",
        "nombre": "Matraz y Pipeta de Laboratorio Experimental",
        "keywords": ["experimento", "experimentacion", "laboratorio", "matraz", "quimica", "reproducible", "riguroso", "fases del metodo", "metodo cientifico"]
    },
    {
        "id": "mod_grabadora_entrevista_cualitativa",
        "nombre": "Consola de Entrevista y Ondas de Diálogo Cualitativo",
        "keywords": ["cualitativo", "cualitativos", "entrevista", "significados", "interpretaciones", "palabras", "social", "flexibilidad", "profundizar"]
    },
    {
        "id": "mod_indice_temario_escalonado",
        "nombre": "Índice Modular de Temario y Bases Epistemológicas",
        "keywords": ["temario", "estructura", "bases", "epistemologicas", "metodicas", "operativas", "diseno", "unidad", "alcances"]
    },
    {
        "id": "mod_red_categorias_emergentes",
        "nombre": "Red de Categorías Teóricas Emergentes",
        "keywords": ["emergen", "categorias", "teoricas", "perspectivas", "interactivamente", "circular", "enfoques", "tres grandes"]
    },
    {
        "id": "mod_muestra_estadistica_matriz",
        "nombre": "Matriz de Muestreo Poblacional y Probanza",
        "keywords": ["muestreo", "probanza", "numericamente", "cuantitativo", "medirse", "generalizar", "estadistica", "objetiva"]
    },
    {
        "id": "mod_puente_integracion_mixta",
        "nombre": "Puente Articulado de Integración y Contraste",
        "keywords": ["mixto", "integracion", "sistematica", "versus", "vs", "comparar", "contraste", "diferencia", "mientras", "combinar"]
    },
    {
        "id": "mod_tablero_verificacion_check",
        "nombre": "Tablero de Autocorrección y Verificación",
        "keywords": ["corregir", "incorporar", "hallazgos", "autocorreccion", "veraz", "validar", "comprobar", "control", "auditoria", "objetiva"]
    },
    {
        "id": "mod_pila_libros_fundamentos",
        "nombre": "Pila de Libros de Fundamentos y Marco Teórico",
        "keywords": ["fundamentos", "introduccion", "metodologia", "asignatura", "conocimiento", "marco", "teoria", "teoricas", "estudio", "epistemologicas", "academica"]
    },
    {
        "id": "mod_brujula_ruta_temario",
        "nombre": "Brújula Señalizadora de Temario y Enfoques",
        "keywords": ["temario", "estructura", "unidad", "alcances", "enfoques", "tipos", "tipologias", "clasificacion", "orientan", "diseno", "organiza"]
    },
    {
        "id": "mod_reloj_ciclo_circular",
        "nombre": "Dial Dinámico de Ciclo y Fases Continuas",
        "keywords": ["circular", "ciclo", "fases", "etapas", "procedimiento", "proceso", "dinamico", "continuo", "evolucion"]
    },
    {
        "id": "mod_carpeta_muestreo_datos",
        "nombre": "Portapapeles de Muestreo y Registro de Datos",
        "keywords": ["muestreo", "datos", "informacion", "registro", "referencia", "observados", "aplicacion", "ejemplo"]
    },
    {
        "id": "mod_engranaje_operativo",
        "nombre": "Mecanismo de Engranajes Operativos",
        "keywords": ["operativas", "operativo", "sistema", "mecanismo", "ingenieria", "manufactura", "automatizacion", "produccion"]
    },
    {
        "id": "mod_prisma_sintesis_objetivo",
        "nombre": "Prisma de Síntesis y Objetivo Conceptual",
        "keywords": ["objetivo", "conclusion", "sintesis", "resultado", "meta", "alcanzar", "moderna", "bases", "caracteristicas"]
    }
]


def seleccionar_modulos_idea_principal(idea_principal: str, hero_id: str, cat_id: str, seed: int) -> list:
    """
    Selecciona exactamente 3 módulos temáticos 3D derivados directamente de las palabras
    y conceptos presentes en la Idea Principal de la diapositiva (cero elementos aleatorios).
    """
    clean = normalizar_minusculas(idea_principal)
    candidatos = []
    for idx, mod in enumerate(CATALOGO_MODULOS_IDEA_PRINCIPAL):
        sc = 0
        hits = []
        for kw in mod["keywords"]:
            kw_n = normalizar_minusculas(kw)
            if kw_n and kw_n in clean:
                sc += 12 if len(kw_n) >= 8 else 8
                hits.append(kw)
        # Empuje determinístico menor para desempatar si hay afinidad de categoría
        if sc == 0:
            if cat_id == "ciencia_investigacion" and mod["id"] in ("mod_telescopio_observacion", "mod_matraz_pipeta_tecnica", "mod_tablero_verificacion_check"):
                sc += 5
            elif cat_id == "finanzas_metricas" and mod["id"] in ("mod_calibrador_medicion", "mod_carpeta_muestreo_datos", "mod_prisma_sintesis_objetivo"):
                sc += 5
            elif cat_id == "clasificacion_comparativa" and mod["id"] in ("mod_puente_integracion_mixta", "mod_tarjetas_dialogo_cualitativo", "mod_brujula_ruta_temario"):
                sc += 5
            elif cat_id == "estructura_pasos" and mod["id"] in ("mod_flujo_deductivo_inductivo", "mod_reloj_ciclo_circular", "mod_brujula_ruta_temario"):
                sc += 5
            elif mod["id"] in ("mod_pila_libros_fundamentos", "mod_prisma_sintesis_objetivo", "mod_cubos_descomposicion_analitica"):
                sc += 4
        desempate = ((seed >> (idx % 7)) + idx * 11) % 5
        candidatos.append((sc * 10 + desempate, hits, mod))

    candidatos.sort(key=lambda x: x[0], reverse=True)
    elegidos = []
    for _, hits, mod in candidatos[:3]:
        elegidos.append({
            "id": mod["id"],
            "nombre": mod["nombre"],
            "palabrasClave": hits[:3]
        })
    return elegidos


def construir_geometria_modulo_idea_principal(mod_id: str, pal: dict, patron: dict, idx: int) -> str:
    """
    Construye un elemento 3D temático limpio y con movimiento propio derivado
    directamente de la Idea Principal (solo box, cylinder y cone; cero anillos,
    cero esferas y cero texto).
    """
    easing = patron["id"]
    delay = idx * 180

    if mod_id == "mod_telescopio_observacion":
        return f"""
        <!-- MÓDULO IDEA PRINCIPAL: VISOR ÓPTICO DE OBSERVACIÓN -->
        <a-cylinder radius="0.34" height="0.06" segments-radial="6" position="0 -0.44 0" material="color: #1e293b; metalness: 0.85"></a-cylinder>
        <a-cylinder radius="0.032" height="0.46" position="-0.12 -0.22 0.08" rotation="0 0 -16" material="color: #64748b"></a-cylinder>
        <a-cylinder radius="0.032" height="0.46" position="0.12 -0.22 0.08" rotation="0 0 16" material="color: #64748b"></a-cylinder>
        <a-cylinder radius="0.032" height="0.46" position="0 -0.22 -0.14" rotation="16 0 0" material="color: #64748b"></a-cylinder>
        <a-entity position="0 0.04 0" animation="property: rotation; from: -14 -24 0; to: 12 24 0; dir: alternate; dur: 1650; delay: {delay}; loop: true; easing: {easing}">
            <a-cylinder radius="0.11" height="0.62" rotation="90 0 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.95"></a-cylinder>
            <a-cylinder radius="0.14" height="0.16" position="0 0 0.30" rotation="90 0 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.1"></a-cylinder>
            <a-cone radius-bottom="0.28" radius-top="0.08" height="0.46" position="0 0 0.56" rotation="-90 0 0"
                material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.1; opacity: 0.34; transparent: true; side: double"
                animation="property: scale; from: 0.85 1 0.85; to: 1.2 1 1.2; dir: alternate; dur: 900; loop: true"></a-cone>
        </a-entity>"""

    if mod_id == "mod_calibrador_medicion":
        return f"""
        <!-- MÓDULO IDEA PRINCIPAL: CALIBRADOR CUANTITATIVO Y MEDICIÓN -->
        <a-box width="0.88" height="0.08" depth="0.42" position="0 -0.40 0" material="color: #1e293b; metalness: 0.85"></a-box>
        <a-box width="0.14" height="0.34" depth="0.14" position="-0.24 -0.19 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"
            animation="property: scale; from: 1 0.65 1; to: 1 1.35 1; dir: alternate; dur: 980; delay: {delay}; loop: true"></a-box>
        <a-box width="0.14" height="0.52" depth="0.14" position="0 -0.10 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.05"
            animation="property: scale; from: 1 0.65 1; to: 1 1.35 1; dir: alternate; dur: 980; delay: {delay + 180}; loop: true"></a-box>
        <a-box width="0.14" height="0.68" depth="0.14" position="0.24 -0.02 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.1"
            animation="property: scale; from: 1 0.65 1; to: 1 1.35 1; dir: alternate; dur: 980; delay: {delay + 360}; loop: true"></a-box>
        <!-- Regla Calibradora Superior Deslizante -->
        <a-box width="0.86" height="0.06" depth="0.10" position="0 0.42 0.14" material="color: #cbd5e1; metalness: 0.9"></a-box>
        <a-box width="0.10" height="0.26" depth="0.16" position="-0.24 0.34 0.14" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.1"
            animation="property: position; from: -0.32 0.34 0.14; to: 0.32 0.34 0.14; dir: alternate; dur: 1500; delay: {delay}; loop: true; easing: {easing}"></a-box>"""

    if mod_id == "mod_tarjetas_dialogo_cualitativo":
        return f"""
        <!-- MÓDULO IDEA PRINCIPAL: PANELES DE DIÁLOGO E INTERPRETACIÓN -->
        <a-entity position="-0.22 0.08 0.08" rotation="0 18 0"
            animation="property: position; from: -0.22 0.00 0.08; to: -0.22 0.22 0.08; dir: alternate; dur: 1150; delay: {delay}; loop: true; easing: {easing}">
            <a-box width="0.44" height="0.32" depth="0.06" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"></a-box>
            <a-box width="0.28" height="0.045" depth="0.04" position="0 0.06 0.04" material="color: #ffffff"></a-box>
            <a-box width="0.22" height="0.04" depth="0.04" position="-0.03 -0.04 0.04" material="color: #e2e8f0"></a-box>
        </a-entity>
        <a-entity position="0.24 -0.14 0.14" rotation="0 -18 0"
            animation="property: position; from: 0.24 -0.22 0.14; to: 0.24 0.00 0.14; dir: alternate; dur: 1150; delay: {delay + 260}; loop: true; easing: {easing}">
            <a-box width="0.44" height="0.32" depth="0.06" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.0"></a-box>
            <a-box width="0.28" height="0.045" depth="0.04" position="0 0.06 0.04" material="color: #ffffff"></a-box>
            <a-box width="0.22" height="0.04" depth="0.04" position="-0.03 -0.04 0.04" material="color: #e2e8f0"></a-box>
        </a-entity>
        <a-entity position="0.02 0.34 -0.12"
            animation="property: rotation; from: 0 -18 0; to: 0 18 0; dir: alternate; dur: 1450; delay: {delay}; loop: true">
            <a-box width="0.48" height="0.30" depth="0.06" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.05"></a-box>
            <a-box width="0.30" height="0.045" depth="0.04" position="0 0.05 0.04" material="color: #ffffff"></a-box>
        </a-entity>"""

    if mod_id == "mod_cubos_descomposicion_analitica":
        return f"""
        <!-- MÓDULO IDEA PRINCIPAL: CUBOS DE DESCOMPOSICIÓN ANALÍTICA EN PARTES -->
        <a-entity animation="property: rotation; to: 0 360 0; dur: 5200; loop: true; easing: linear">
            <a-box width="0.26" height="0.26" depth="0.26" position="-0.18 0.18 0.14" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.05"
                animation="property: position; from: -0.13 0.13 0.10; to: -0.32 0.32 0.24; dir: alternate; dur: 1250; delay: {delay}; loop: true; easing: {easing}"></a-box>
            <a-box width="0.26" height="0.26" depth="0.26" position="0.18 0.18 -0.14" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.05"
                animation="property: position; from: 0.13 0.13 -0.10; to: 0.32 0.32 -0.24; dir: alternate; dur: 1250; delay: {delay + 120}; loop: true; easing: {easing}"></a-box>
            <a-box width="0.26" height="0.26" depth="0.26" position="-0.18 -0.18 -0.14" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.05"
                animation="property: position; from: -0.13 -0.13 -0.10; to: -0.32 -0.32 -0.24; dir: alternate; dur: 1250; delay: {delay + 240}; loop: true; easing: {easing}"></a-box>
            <a-box width="0.26" height="0.26" depth="0.26" position="0.18 -0.18 0.14" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.05"
                animation="property: position; from: 0.13 -0.13 0.10; to: 0.32 -0.32 0.24; dir: alternate; dur: 1250; delay: {delay + 360}; loop: true; easing: {easing}"></a-box>
        </a-entity>"""

    if mod_id == "mod_flujo_deductivo_inductivo":
        return f"""
        <!-- MÓDULO IDEA PRINCIPAL: CASCADA LÓGICA DEDUCTIVA (GENERAL -> PARTICULAR) -->
        <a-box width="0.72" height="0.16" depth="0.28" position="0 0.36 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"
            animation="property: scale; from: 0.94 1 0.94; to: 1.08 1 1.08; dir: alternate; dur: 1050; delay: {delay}; loop: true"></a-box>
        <a-cone radius-bottom="0.11" radius-top="0" height="0.20" position="0 0.14 0" rotation="180 0 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.2"
            animation="property: position; from: 0 0.20 0; to: 0 0.08 0; dir: alternate; dur: 900; delay: {delay}; loop: true"></a-cone>
        <a-box width="0.48" height="0.14" depth="0.24" position="0 -0.06 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.0"
            animation="property: scale; from: 0.94 1 0.94; to: 1.10 1 1.10; dir: alternate; dur: 1050; delay: {delay + 200}; loop: true"></a-box>
        <a-cone radius-bottom="0.09" radius-top="0" height="0.18" position="0 -0.26 0" rotation="180 0 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.2"
            animation="property: position; from: 0 -0.20 0; to: 0 -0.32 0; dir: alternate; dur: 900; delay: {delay + 200}; loop: true"></a-cone>
        <a-box width="0.24" height="0.16" depth="0.22" position="0 -0.44 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.1"></a-box>"""

    if mod_id == "mod_matraz_pipeta_tecnica":
        return f"""
        <!-- MÓDULO IDEA PRINCIPAL: MATRAZ Y PIPETA DE TÉCNICA EXPERIMENTAL -->
        <a-entity position="-0.10 -0.14 0" animation="property: rotation; from: 0 0 -8; to: 0 0 8; dir: alternate; dur: 1300; delay: {delay}; loop: true">
            <a-cone radius-bottom="0.34" radius-top="0.10" height="0.50" position="0 -0.06 0" material="color: #cbd5e1; opacity: 0.44; transparent: true"></a-cone>
            <a-cylinder radius="0.10" height="0.24" position="0 0.28 0" material="color: #e2e8f0; opacity: 0.50; transparent: true"></a-cylinder>
            <a-cone radius-bottom="0.30" radius-top="0.16" height="0.26" position="0 -0.18 0"
                material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.15; opacity: 0.9; transparent: true"
                animation="property: scale; from: 0.92 0.80 0.92; to: 1.06 1.22 1.06; dir: alternate; dur: 950; loop: true"></a-cone>
        </a-entity>
        <!-- Pipeta Dosificadora Elevándose y Bajando -->
        <a-entity position="0.26 0.16 0"
            animation="property: position; from: 0.26 0.04 0; to: 0.26 0.36 0; dir: alternate; dur: 1150; delay: {delay}; loop: true; easing: {easing}">
            <a-cylinder radius="0.042" height="0.46" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"></a-cylinder>
            <a-cone radius-bottom="0.042" radius-top="0.01" height="0.16" position="0 -0.30 0" rotation="180 0 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.2"></a-cone>
        </a-entity>"""

    if mod_id == "mod_grabadora_entrevista_cualitativa":
        return f"""
        <!-- MÓDULO IDEA PRINCIPAL: CONSOLA DE ENTREVISTA Y ONDAS DE DIÁLOGO CUALITATIVO -->
        <a-box width="0.72" height="0.10" depth="0.46" position="0 -0.36 0" material="color: {pal['badgeBg']}; metalness: 0.85"></a-box>
        <!-- Micrófono de Campo sobre Soporte -->
        <a-cylinder radius="0.032" height="0.46" position="-0.22 -0.08 0" material="color: #cbd5e1"></a-cylinder>
        <a-cylinder radius="0.085" height="0.22" segments-radial="8" position="-0.22 0.22 0" rotation="0 0 -18"
            material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.1"
            animation="property: rotation; from: 0 0 -24; to: 0 0 -10; dir: alternate; dur: 1100; delay: {delay}; loop: true"></a-cylinder>
        <!-- 5 Barras Ecualizadoras de Voz / Significados -->
        <a-box width="0.065" height="0.22" depth="0.08" position="-0.02 -0.18 0.04" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.1"
            animation="property: scale; from: 1 0.5 1; to: 1 1.6 1; dir: alternate; dur: 680; delay: {delay}; loop: true"></a-box>
        <a-box width="0.065" height="0.34" depth="0.08" position="0.08 -0.12 0.04" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.1"
            animation="property: scale; from: 1 0.5 1; to: 1 1.6 1; dir: alternate; dur: 680; delay: {delay + 120}; loop: true"></a-box>
        <a-box width="0.065" height="0.44" depth="0.08" position="0.18 -0.07 0.04" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.15"
            animation="property: scale; from: 1 0.5 1; to: 1 1.6 1; dir: alternate; dur: 680; delay: {delay + 240}; loop: true"></a-box>
        <a-box width="0.065" height="0.28" depth="0.08" position="0.28 -0.15 0.04" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.1"
            animation="property: scale; from: 1 0.5 1; to: 1 1.6 1; dir: alternate; dur: 680; delay: {delay + 360}; loop: true"></a-box>"""

    if mod_id == "mod_indice_temario_escalonado":
        return f"""
        <!-- MÓDULO IDEA PRINCIPAL: ÍNDICE MODULAR DE TEMARIO Y BASES -->
        <a-box width="0.08" height="0.82" depth="0.16" position="-0.32 0 0" material="color: #334155; metalness: 0.88"></a-box>
        <a-box width="0.56" height="0.13" depth="0.12" position="0.02 0.28 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"
            animation="property: position; from: -0.02 0.28 0; to: 0.14 0.28 0; dir: alternate; dur: 1050; delay: {delay}; loop: true; easing: {easing}"></a-box>
        <a-box width="0.56" height="0.13" depth="0.12" position="0.02 0.08 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.0"
            animation="property: position; from: -0.02 0.08 0; to: 0.18 0.08 0; dir: alternate; dur: 1050; delay: {delay + 180}; loop: true; easing: {easing}"></a-box>
        <a-box width="0.56" height="0.13" depth="0.12" position="0.02 -0.12 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.05"
            animation="property: position; from: -0.02 -0.12 0; to: 0.14 -0.12 0; dir: alternate; dur: 1050; delay: {delay + 360}; loop: true; easing: {easing}"></a-box>
        <a-box width="0.56" height="0.13" depth="0.12" position="0.02 -0.32 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.0"
            animation="property: position; from: -0.02 -0.32 0; to: 0.18 -0.32 0; dir: alternate; dur: 1050; delay: {delay + 540}; loop: true; easing: {easing}"></a-box>"""

    if mod_id == "mod_red_categorias_emergentes":
        return f"""
        <!-- MÓDULO IDEA PRINCIPAL: RED DE CATEGORÍAS TEÓRICAS EMERGENTES -->
        <a-entity animation="property: rotation; to: 0 360 0; dur: 6000; loop: true; easing: linear">
            <a-box width="0.62" height="0.045" depth="0.045" position="0 0 0" rotation="0 0 38" material="color: #cbd5e1"></a-box>
            <a-box width="0.62" height="0.045" depth="0.045" position="0 0 0" rotation="0 0 -38" material="color: #cbd5e1"></a-box>
            <a-cone radius-bottom="0.15" radius-top="0" segments-radial="4" height="0.26" position="-0.28 0.22 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.1"
                animation="property: scale; from: 0.85 0.85 0.85; to: 1.22 1.22 1.22; dir: alternate; dur: 1000; delay: {delay}; loop: true"></a-cone>
            <a-cone radius-bottom="0.15" radius-top="0" segments-radial="4" height="0.26" position="0.28 0.22 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.1"
                animation="property: scale; from: 0.85 0.85 0.85; to: 1.22 1.22 1.22; dir: alternate; dur: 1000; delay: {delay + 200}; loop: true"></a-cone>
            <a-cone radius-bottom="0.15" radius-top="0" segments-radial="4" height="0.26" position="-0.28 -0.22 0" rotation="180 0 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.1"
                animation="property: scale; from: 0.85 0.85 0.85; to: 1.22 1.22 1.22; dir: alternate; dur: 1000; delay: {delay + 400}; loop: true"></a-cone>
            <a-cone radius-bottom="0.15" radius-top="0" segments-radial="4" height="0.26" position="0.28 -0.22 0" rotation="180 0 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.1"
                animation="property: scale; from: 0.85 0.85 0.85; to: 1.22 1.22 1.22; dir: alternate; dur: 1000; delay: {delay + 600}; loop: true"></a-cone>
        </a-entity>"""

    if mod_id == "mod_muestra_estadistica_matriz":
        return f"""
        <!-- MÓDULO IDEA PRINCIPAL: MATRIZ DE MUESTREO POBLACIONAL Y PROBANZA -->
        <a-box width="0.76" height="0.08" depth="0.76" position="0 -0.36 0" material="color: {pal['badgeBg']}; metalness: 0.85"></a-box>
        <!-- Cuadrícula 3x3 con 4 Casos Seleccionados Elevándose -->
        <a-box width="0.15" height="0.18" depth="0.15" position="-0.22 -0.22 -0.22" material="color: #475569"></a-box>
        <a-box width="0.15" height="0.44" depth="0.15" position="0 -0.09 -0.22" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.1"
            animation="property: position; from: 0 -0.18 -0.22; to: 0 0.04 -0.22; dir: alternate; dur: 1050; delay: {delay}; loop: true"></a-box>
        <a-box width="0.15" height="0.18" depth="0.15" position="0.22 -0.22 -0.22" material="color: #475569"></a-box>
        <a-box width="0.15" height="0.42" depth="0.15" position="-0.22 -0.10 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.1"
            animation="property: position; from: -0.22 -0.18 0; to: -0.22 0.04 0; dir: alternate; dur: 1050; delay: {delay + 180}; loop: true"></a-box>
        <a-box width="0.15" height="0.18" depth="0.15" position="0 -0.22 0" material="color: #475569"></a-box>
        <a-box width="0.15" height="0.48" depth="0.15" position="0.22 -0.07 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.15"
            animation="property: position; from: 0.22 -0.16 0; to: 0.22 0.08 0; dir: alternate; dur: 1050; delay: {delay + 360}; loop: true"></a-box>
        <a-box width="0.15" height="0.18" depth="0.15" position="-0.22 -0.22 0.22" material="color: #475569"></a-box>
        <a-box width="0.15" height="0.40" depth="0.15" position="0 -0.11 0.22" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.1"
            animation="property: position; from: 0 -0.19 0.22; to: 0 0.02 0.22; dir: alternate; dur: 1050; delay: {delay + 540}; loop: true"></a-box>
        <a-box width="0.15" height="0.18" depth="0.15" position="0.22 -0.22 0.22" material="color: #475569"></a-box>"""

    if mod_id == "mod_puente_integracion_mixta":
        return f"""
        <!-- MÓDULO IDEA PRINCIPAL: PUENTE ARTICULADO DE INTEGRACIÓN Y CONTRASTE -->
        <a-box width="0.26" height="0.46" depth="0.26" position="-0.36 -0.14 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"
            animation="property: position; from: -0.44 -0.14 0; to: -0.28 -0.14 0; dir: alternate; dur: 1200; delay: {delay}; loop: true; easing: {easing}"></a-box>
        <a-box width="0.26" height="0.46" depth="0.26" position="0.36 -0.14 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.0"
            animation="property: position; from: 0.44 -0.14 0; to: 0.28 -0.14 0; dir: alternate; dur: 1200; delay: {delay}; loop: true; easing: {easing}"></a-box>
        <a-box width="0.68" height="0.10" depth="0.16" position="0 0.14 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.1"></a-box>
        <a-cone radius-bottom="0.18" radius-top="0" segments-radial="4" height="0.30" position="0 0.40 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.15"
            animation="property: rotation; to: 0 360 0; dur: 3000; loop: true; easing: linear"></a-cone>"""

    if mod_id == "mod_tablero_verificacion_check":
        return f"""
        <!-- MÓDULO IDEA PRINCIPAL: TABLERO DE VERIFICACIÓN Y AUTOCORRECCIÓN -->
        <a-box width="0.68" height="0.78" depth="0.10" position="0 0 0" material="color: {pal['badgeBg']}; metalness: 0.85"></a-box>
        <a-box width="0.58" height="0.68" depth="0.04" position="0 0 0.05" material="color: #0f172a"></a-box>
        <a-box width="0.40" height="0.09" depth="0.06" position="0 0.18 0.08" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.1"
            animation="property: scale; from: 0.85 1 1; to: 1.12 1 1; dir: alternate; dur: 950; delay: {delay}; loop: true"></a-box>
        <a-box width="0.40" height="0.09" depth="0.06" position="0 0 0.08" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.1"
            animation="property: scale; from: 0.85 1 1; to: 1.12 1 1; dir: alternate; dur: 950; delay: {delay + 200}; loop: true"></a-box>
        <a-box width="0.40" height="0.09" depth="0.06" position="0 -0.18 0.08" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.1"
            animation="property: scale; from: 0.85 1 1; to: 1.12 1 1; dir: alternate; dur: 950; delay: {delay + 400}; loop: true"></a-box>
        <!-- Sello Check Superior -->
        <a-entity position="0.28 0.44 0.10" animation="property: rotation; from: 0 -22 0; to: 0 22 0; dir: alternate; dur: 1300; loop: true">
            <a-box width="0.14" height="0.05" depth="0.08" position="-0.05 -0.02 0" rotation="0 0 -42" material="color: #ffffff"></a-box>
            <a-box width="0.24" height="0.05" depth="0.08" position="0.05 0.04 0" rotation="0 0 46" material="color: #ffffff"></a-box>
        </a-entity>"""

    if mod_id == "mod_pila_libros_fundamentos":
        return f"""
        <!-- MÓDULO IDEA PRINCIPAL: PILA DE LIBROS DE FUNDAMENTOS ACADÉMICOS -->
        <a-box width="0.66" height="0.14" depth="0.50" position="0 -0.34 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.9"></a-box>
        <a-box width="0.60" height="0.13" depth="0.46" position="0.04 -0.20 0" rotation="0 10 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 0.95"></a-box>
        <a-entity position="-0.02 -0.04 0" animation="property: position; from: -0.02 -0.06 0; to: -0.02 0.12 0; dir: alternate; dur: 1200; delay: {delay}; loop: true; easing: {easing}">
            <a-box width="0.56" height="0.12" depth="0.44" rotation="0 -8 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.0"></a-box>
            <a-box width="0.50" height="0.08" depth="0.38" position="0 0.02 0" rotation="0 -8 0" material="color: #f8fafc"></a-box>
        </a-entity>
        <!-- Pluma Académica Oscilando -->
        <a-cylinder radius="0.032" height="0.56" position="0.36 0.16 0.10" rotation="0 0 -22" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.1"
            animation="property: rotation; from: 0 0 -14; to: 0 0 -30; dir: alternate; dur: 1000; loop: true"></a-cylinder>"""

    if mod_id == "mod_brujula_ruta_temario":
        return f"""
        <!-- MÓDULO IDEA PRINCIPAL: BRÚJULA SEÑALIZADORA DE TEMARIO Y ENFOQUES -->
        <a-cylinder radius="0.22" height="0.08" segments-radial="6" position="0 -0.44 0" material="color: #1e293b; metalness: 0.85"></a-cylinder>
        <a-cylinder radius="0.045" height="0.86" position="0 -0.02 0" material="color: #cbd5e1; metalness: 0.88"></a-cylinder>
        <a-entity position="0 0.28 0" animation="property: rotation; from: 0 -26 0; to: 0 26 0; dir: alternate; dur: 1500; delay: {delay}; loop: true">
            <a-box width="0.56" height="0.14" depth="0.08" position="0.14 0 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"></a-box>
            <a-cone radius-bottom="0.12" radius-top="0" height="0.18" position="0.48 0 0" rotation="0 0 -90" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.15"></a-cone>
        </a-entity>
        <a-entity position="0 0.02 0" animation="property: rotation; from: 0 26 0; to: 0 -26 0; dir: alternate; dur: 1500; delay: {delay + 200}; loop: true">
            <a-box width="0.52" height="0.14" depth="0.08" position="-0.14 0 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.0"></a-box>
            <a-cone radius-bottom="0.12" radius-top="0" height="0.18" position="-0.46 0 0" rotation="0 0 90" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.15"></a-cone>
        </a-entity>"""

    if mod_id == "mod_reloj_ciclo_circular":
        return f"""
        <!-- MÓDULO IDEA PRINCIPAL: DIAL DINÁMICO DE CICLO Y FASES -->
        <a-cylinder radius="0.44" height="0.10" segments-radial="8" rotation="90 0 0" material="color: {pal['badgeBg']}; metalness: 0.88"></a-cylinder>
        <a-cylinder radius="0.34" height="0.12" segments-radial="8" rotation="90 0 0" material="color: #0f172a"></a-cylinder>
        <!-- 4 Marcadores de Fase -->
        <a-box width="0.10" height="0.10" depth="0.14" position="0 0.28 0.04" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.15"></a-box>
        <a-box width="0.10" height="0.10" depth="0.14" position="0.28 0 0.04" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.15"></a-box>
        <a-box width="0.10" height="0.10" depth="0.14" position="0 -0.28 0.04" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.15"></a-box>
        <a-box width="0.10" height="0.10" depth="0.14" position="-0.28 0 0.04" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.15"></a-box>
        <!-- Manecilla Giratoria -->
        <a-entity position="0 0 0.09" animation="property: rotation; to: 0 0 -360; dur: 2800; loop: true; easing: linear">
            <a-box width="0.06" height="0.28" depth="0.05" position="0 0.12 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.2"></a-box>
        </a-entity>"""

    if mod_id == "mod_carpeta_muestreo_datos":
        return f"""
        <!-- MÓDULO IDEA PRINCIPAL: PORTAPAPELES DE MUESTREO Y DATOS -->
        <a-box width="0.66" height="0.08" depth="0.78" position="0 -0.26 0" rotation="24 0 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.95"></a-box>
        <a-box width="0.56" height="0.05" depth="0.68" position="0 -0.20 0.04" rotation="24 0 0" material="color: #f8fafc"></a-box>
        <a-box width="0.14" height="0.22" depth="0.14" position="-0.16 0.04 0.08" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.1"
            animation="property: position; from: -0.16 -0.02 0.08; to: -0.16 0.18 0.08; dir: alternate; dur: 1050; delay: {delay}; loop: true"></a-box>
        <a-box width="0.14" height="0.28" depth="0.14" position="0.02 0.08 0.02" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.1"
            animation="property: position; from: 0.02 0.02 0.02; to: 0.02 0.24 0.02; dir: alternate; dur: 1050; delay: {delay + 200}; loop: true"></a-box>
        <a-box width="0.14" height="0.20" depth="0.14" position="0.20 0.04 -0.04" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.1"
            animation="property: position; from: 0.20 -0.02 -0.04; to: 0.20 0.16 -0.04; dir: alternate; dur: 1050; delay: {delay + 400}; loop: true"></a-box>"""

    if mod_id == "mod_engranaje_operativo":
        return f"""
        <!-- MÓDULO IDEA PRINCIPAL: ENGRANAJES OPERATIVOS SINCRONIZADOS -->
        <a-entity position="-0.18 -0.08 0" animation="property: rotation; to: 0 0 360; dur: 3000; loop: true; easing: linear">
            <a-cylinder radius="0.26" height="0.12" rotation="90 0 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.95"></a-cylinder>
            <a-box width="0.66" height="0.10" depth="0.10" material="color: {pal['primario']}"></a-box>
            <a-box width="0.10" height="0.66" depth="0.10" material="color: {pal['primario']}"></a-box>
        </a-entity>
        <a-entity position="0.22 0.22 0" animation="property: rotation; to: 0 0 -360; dur: 2100; loop: true; easing: linear">
            <a-cylinder radius="0.18" height="0.12" rotation="90 0 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.0"></a-cylinder>
            <a-box width="0.48" height="0.09" depth="0.10" material="color: {pal['acento']}"></a-box>
            <a-box width="0.09" height="0.48" depth="0.10" material="color: {pal['acento']}"></a-box>
        </a-entity>"""

    # Default / mod_prisma_sintesis_objetivo
    return f"""
        <!-- MÓDULO IDEA PRINCIPAL: PRISMA DE SÍNTESIS Y OBJETIVO CONCEPTUAL -->
        <a-cylinder radius="0.32" height="0.12" segments-radial="6" position="0 -0.36 0" material="color: {pal['badgeBg']}; metalness: 0.88"></a-cylinder>
        <a-box width="0.12" height="0.38" depth="0.12" position="-0.22 -0.14 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"
            animation="property: scale; from: 1 0.8 1; to: 1 1.25 1; dir: alternate; dur: 1100; delay: {delay}; loop: true"></a-box>
        <a-box width="0.12" height="0.38" depth="0.12" position="0.22 -0.14 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.0"
            animation="property: scale; from: 1 0.8 1; to: 1 1.25 1; dir: alternate; dur: 1100; delay: {delay + 220}; loop: true"></a-box>
        <a-entity position="0 0.22 0" animation="property: rotation; to: 0 360 0; dur: 3200; loop: true; easing: linear">
            <a-cone radius-bottom="0.24" radius-top="0" segments-radial="4" height="0.32" position="0 0.16 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.15"></a-cone>
            <a-cone radius-bottom="0.24" radius-top="0" segments-radial="4" height="0.32" position="0 -0.16 0" rotation="180 0 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.15"></a-cone>
        </a-entity>"""


def construir_elemento_3d_tematico_html(semantica: dict, combinacion: dict, es_portada: bool, java_data: dict = None) -> str:
    """
    Ensambla el modelo 3D protagonista + 3 módulos temáticos exactos derivados
    directamente de las palabras clave de la Idea Principal de la diapositiva
    (cero anillos, cero esferas sueltas, cero texto en internas).
    """
    pal = combinacion["paleta"]
    patron = combinacion["patron"]
    hero = combinacion["heroObject"]
    disp = combinacion["disposicion"]
    j_ok = isinstance(java_data, dict) and java_data.get("ok")
    java_cinematica = java_data.get("cinematicaExacta") if j_ok else None

    hx = 0.0
    hy = -0.30 if es_portada else 0.04
    hz = 0.35
    escala_modelo = "1.28 1.28 1.28" if es_portada else "1.46 1.46 1.46"

    uid_hero = f"py_hero_{hero['id']}_{(semantica['seed'] % 9000) + 1000}"

    # Cinemática multi-articulada y luces de estudio PBR calculadas en Java 21
    j_pulse = int(java_cinematica.get("pulseDurMs", 1120)) if isinstance(java_cinematica, dict) else 1120
    j_sweep = int(java_cinematica.get("sweepDurMs", 1780)) if isinstance(java_cinematica, dict) else 1780
    j_swing = float(java_cinematica.get("pendulumSwingDeg", 11.0)) if isinstance(java_cinematica, dict) else 11.0
    j_lift = float(java_cinematica.get("verticalLiftAmp", 0.09)) if isinstance(java_cinematica, dict) else 0.09
    j_lights = (java_cinematica.get("studioLights") or {}) if isinstance(java_cinematica, dict) else {}
    key_pos = j_lights.get("keyPos", "3.2 5.4 5.2")
    rim_pos = j_lights.get("rimPos", "-3.2 3.8 -3.4")
    fill_pos = j_lights.get("fillPos", "-2.4 2.4 4.8")

    # 1. PROTAGONISTA REALISTA 3D MULTICAPA + 6 ARQUITECTURAS ESCÉNICAS COMPLETAMENTE DISTINTAS
    hero_real_url = ""
    try:
        import realistic_3d_props_generator as rgen
        hero_real_url = rgen.generar_objeto_realista_png(hero["id"], pal, PYTHON_ASSETS_DIR)
    except Exception:
        rgen = None

    modulos = combinacion.get("modulosIdeaPrincipal") or seleccionar_modulos_idea_principal(
        semantica.get("ideaPrincipal", ""), hero["id"], semantica.get("categoriaId", ""), semantica.get("seed", 0)
    )
    mod0 = modulos[0] if len(modulos) > 0 else {"id": "mod_pila_libros_fundamentos", "nombre": "Fundamentos"}
    mod1 = modulos[1] if len(modulos) > 1 else {"id": "mod_prisma_sintesis_objetivo", "nombre": "Síntesis"}
    mod0_url = rgen.generar_modulo_realista_png(mod0["id"], pal, PYTHON_ASSETS_DIR) if rgen else ""
    mod1_url = rgen.generar_modulo_realista_png(mod1["id"], pal, PYTHON_ASSETS_DIR) if rgen else ""

    plate_url = generar_placa_conceptual_matplotlib_python(
        hero["id"], pal, semantica.get("valoresNumericos", [55, 70, 82, 92]), semantica.get("seed", 0)
    )

    def _bloque_rgba(url_img: str, ancho: float, fallback_html: str) -> str:
        if not url_img:
            return fallback_html
        return f"""
            <a-plane width="{ancho}" height="{ancho}" position="0 0 -0.06"
                material="src: url({url_img}); transparent: true; alphaTest: 0.08; opacity: 0.30; shader: flat; side: double"></a-plane>
            <a-plane width="{ancho}" height="{ancho}" position="0 0 0"
                material="src: url({url_img}); transparent: true; alphaTest: 0.08; shader: flat; side: double"></a-plane>
            <a-plane width="{round(ancho + 0.02, 2)}" height="{round(ancho + 0.02, 2)}" position="0 0 0.045"
                material="src: url({url_img}); transparent: true; alphaTest: 0.08; opacity: 0.22; shader: flat; side: double"></a-plane>"""

    hero_fallback = construir_geometria_hero_object(hero["id"], pal, patron, semantica["valoresNumericos"], java_cinematica)
    hero_visual = _bloque_rgba(hero_real_url, 1.72, hero_fallback)
    mod0_visual = _bloque_rgba(mod0_url, 1.06, construir_geometria_modulo_idea_principal(mod0["id"], pal, patron, 0))
    mod1_visual = _bloque_rgba(mod1_url, 1.06, construir_geometria_modulo_idea_principal(mod1["id"], pal, patron, 1))

    # Elegir 1 de 6 arquitecturas escénicas y coreografías completamente distintas (anti-repetición vía arquetipo)
    arq_idx = int(combinacion.get("arquetipo", {}).get("indice", 0)) % 6

    # Por defecto, animación raíz diferenciada por escenario
    root_anim_pos = f'animation="property: position; from: {hx} {round(hy - j_lift, 3)} {hz}; to: {hx} {round(hy + j_lift, 3)} {hz}; dir: alternate; dur: {j_pulse + 420}; loop: true; easing: easeInOutSine"'
    root_anim_rot = f'animation__rot="property: rotation; from: 0 {round(-j_swing, 1)} 0; to: 0 {round(j_swing, 1)} 0; dir: alternate; dur: {j_sweep + 950}; loop: true; easing: easeInOutSine"'

    if arq_idx == 1:
        # ESCENARIO 1: ESCALINATA ASCENDENTE DIAGONAL (SIN MONITOR TRASERO, FLUJO PROGRESIVO EN 3 NIVELES)
        escena_interna = f"""
        <!-- ESCENARIO 1: ESCALINATA ASCENDENTE DIAGONAL EN 3 NIVELES -->
        <!-- Escalón 1 (Izquierda Bajo) -->
        <a-box width="1.15" height="0.16" depth="0.92" position="-1.64 -0.68 0.34" material="color: #1e293b; metalness: 0.85"></a-box>
        <a-box width="1.05" height="0.05" depth="0.82" position="-1.64 -0.58 0.34" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.9"></a-box>
        <a-entity class="ar-idea-principal-module" data-module-id="{mod0['id']}" position="-1.64 0.02 0.34" rotation="0 18 0"
            animation="property: position; from: -1.64 -0.08 0.34; to: -1.64 0.16 0.34; dir: alternate; dur: {j_pulse}; delay: 0; loop: true; easing: easeInOutCubic">
            {mod0_visual}
        </a-entity>
        <!-- Rampa Luminosa 1 -> 2 -->
        <a-box width="0.92" height="0.06" depth="0.18" position="-0.86 -0.44 0.16" rotation="0 0 26" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.0"></a-box>
        <a-cone radius-bottom="0.08" radius-top="0" height="0.18" position="-0.86 -0.32 0.16" rotation="0 0 -64" material="color: #ffffff"
            animation="property: position; from: -1.10 -0.44 0.22; to: -0.62 -0.20 0.10; dir: alternate; dur: 980; loop: true"></a-cone>
        <!-- Escalón 2 (Centro Elevado — Protagonista Realista) -->
        <a-box width="1.56" height="0.18" depth="1.06" position="0 -0.22 0.02" material="color: #0f172a; metalness: 0.88"></a-box>
        <a-box width="1.44" height="0.06" depth="0.96" position="0 -0.11 0.02" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 0.95"></a-box>
        <a-entity position="0 0.72 0.06"
            animation="property: position; from: 0 0.62 0.06; to: 0 0.88 0.06; dir: alternate; dur: {j_pulse}; delay: 240; loop: true; easing: easeInOutCubic">
            {hero_visual}
        </a-entity>
        <!-- Rampa Luminosa 2 -> 3 -->
        <a-box width="0.92" height="0.06" depth="0.18" position="0.88 0.04 -0.14" rotation="0 0 26" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.0"></a-box>
        <!-- Escalón 3 (Derecha Cima) -->
        <a-box width="1.15" height="0.16" depth="0.92" position="1.66 0.26 -0.30" material="color: #1e293b; metalness: 0.85"></a-box>
        <a-box width="1.05" height="0.05" depth="0.82" position="1.66 0.36 -0.30" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 0.95"></a-box>
        <a-entity class="ar-idea-principal-module" data-module-id="{mod1['id']}" position="1.66 0.94 -0.30" rotation="0 -18 0"
            animation="property: position; from: 1.66 0.84 -0.30; to: 1.66 1.10 -0.30; dir: alternate; dur: {j_pulse}; delay: 480; loop: true; easing: easeInOutCubic">
            {mod1_visual}
        </a-entity>
        <!-- Atril Frontal Inclinado con Esquema Python -->
        {f'''<a-entity position="-0.38 -0.62 0.92" rotation="-34 10 0">
            <a-box width="1.52" height="0.92" depth="0.07" position="0 0 -0.04" material="color: #0f172a; metalness: 0.88"></a-box>
            <a-plane width="1.40" height="0.80" position="0 0 0.01" material="src: url({plate_url}); shader: flat; side: double"></a-plane>
        </a-entity>''' if (plate_url and not es_portada) else ''}"""
        root_anim_rot = f'animation__rot="property: rotation; from: 0 -16 0; to: 0 10 0; dir: alternate; dur: {j_sweep + 1100}; loop: true; easing: easeInOutSine"'

    elif arq_idx == 2:
        # ESCENARIO 2: CARRUSEL ORBITAL GIRATORIO 360° (MESA HOLOGRÁFICA + ROTACIÓN CONTINUA)
        escena_interna = f"""
        <!-- ESCENARIO 2: CARRUSEL ORBITAL GIRATORIO 360° -->
        <!-- Base Mesa Holográfica con Placa Conceptual Horizontal -->
        <a-cylinder radius="1.65" height="0.14" segments-radial="12" position="0 -0.74 0" material="color: #1e293b; metalness: 0.88"></a-cylinder>
        {f'''<a-plane width="1.86" height="1.10" position="0 -0.65 0" rotation="-90 0 0"
            material="src: url({plate_url}); shader: flat; side: double"></a-plane>''' if (plate_url and not es_portada) else ''}
        <!-- Protagonista Elevado al Centro Contra-Oscilando -->
        <a-entity position="0 0.24 0"
            animation="property: position; from: 0 0.14 0; to: 0 0.36 0; dir: alternate; dur: {j_pulse + 180}; loop: true; easing: easeInOutSine">
            {hero_visual}
        </a-entity>
        <!-- Brazo Giratorio 360° con los 2 Módulos Orbitando en Carrusel -->
        <a-entity position="0 -0.12 0" animation="property: rotation; to: 0 360 0; dur: 8400; loop: true; easing: linear">
            <a-box width="3.30" height="0.06" depth="0.10" position="0 -0.44 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"></a-box>
            <a-cylinder radius="0.44" height="0.10" segments-radial="8" position="-1.65 -0.40 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 0.9"></a-cylinder>
            <a-cylinder radius="0.44" height="0.10" segments-radial="8" position="1.65 -0.40 0" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 0.9"></a-cylinder>
            <a-entity class="ar-idea-principal-module" data-module-id="{mod0['id']}" position="-1.65 0.22 0"
                animation="property: rotation; to: 0 -360 0; dur: 8400; loop: true; easing: linear">
                {mod0_visual}
            </a-entity>
            <a-entity class="ar-idea-principal-module" data-module-id="{mod1['id']}" position="1.65 0.22 0"
                animation="property: rotation; to: 0 -360 0; dur: 8400; loop: true; easing: linear">
                {mod1_visual}
            </a-entity>
        </a-entity>"""
        root_anim_rot = ""

    elif arq_idx == 3:
        # ESCENARIO 3: DÚO COMPARATIVO EN CONTRAFASE (PUENTE ARQUEADO + BALANCEO ALTERNO)
        escena_interna = f"""
        <!-- ESCENARIO 3: DÚO COMPARATIVO EN CONTRAFASE CON PUENTE CENTRAL -->
        <a-box width="3.40" height="0.12" depth="0.96" position="0 -0.74 0" material="color: #0f172a; metalness: 0.88"></a-box>
        <!-- Torre Izquierda Subiendo cuando Derecha Baja -->
        <a-entity position="-1.42 -0.02 0.14"
            animation="property: position; from: -1.42 -0.18 0.14; to: -1.42 0.24 0.14; dir: alternate; dur: {j_sweep}; loop: true; easing: easeInOutSine">
            <a-box width="1.10" height="0.10" depth="0.64" position="0 -0.58 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.95"></a-box>
            <a-entity class="ar-idea-principal-module" data-module-id="{mod0['id']}" rotation="0 26 0">
                {mod0_visual}
            </a-entity>
        </a-entity>
        <!-- Torre Derecha Bajando cuando Izquierda Sube (Contrafase) -->
        <a-entity position="1.42 -0.02 0.14"
            animation="property: position; from: 1.42 0.24 0.14; to: 1.42 -0.18 0.14; dir: alternate; dur: {j_sweep}; loop: true; easing: easeInOutSine">
            <a-box width="1.10" height="0.10" depth="0.64" position="0 -0.58 0" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 0.95"></a-box>
            <a-entity class="ar-idea-principal-module" data-module-id="{mod1['id']}" rotation="0 -26 0">
                {mod1_visual}
            </a-entity>
        </a-entity>
        <!-- Puente Superior Luminoso y Protagonista Central -->
        <a-box width="2.95" height="0.07" depth="0.16" position="0 0.98 -0.10" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.1"></a-box>
        <a-entity position="0 0.28 0.10"
            animation="property: rotation; from: 0 0 -7; to: 0 0 7; dir: alternate; dur: {j_sweep}; loop: true; easing: easeInOutSine">
            {hero_visual}
        </a-entity>
        <!-- Placa Conceptual Integrada en Atril Frontal -->
        {f'''<a-entity position="0 -0.62 0.86" rotation="-38 0 0">
            <a-box width="1.66" height="0.96" depth="0.06" position="0 0 -0.04" material="color: #1e293b; metalness: 0.88"></a-box>
            <a-plane width="1.54" height="0.86" position="0 0 0.01" material="src: url({plate_url}); shader: flat; side: double"></a-plane>
        </a-entity>''' if (plate_url and not es_portada) else ''}"""
        root_anim_pos = f'animation="property: position; from: {hx} {round(hy - 0.05, 3)} {hz}; to: {hx} {round(hy + 0.06, 3)} {hz}; dir: alternate; dur: {j_sweep + 500}; loop: true; easing: easeInOutSine"'

    elif arq_idx == 4:
        # ESCENARIO 4: TORRE VERTICAL EN CAPAS (EXPANSIÓN Y CONTRACCIÓN EN ACORDEÓN)
        escena_interna = f"""
        <!-- ESCENARIO 4: TORRE VERTICAL EN CAPAS CON EXPANSIÓN EN ACORDEÓN -->
        <!-- Base Sólida y 2 Columnas Verticales de Cristal -->
        <a-cylinder radius="1.26" height="0.14" segments-radial="6" position="0 -0.78 0" material="color: #1e293b; metalness: 0.88"></a-cylinder>
        <a-cylinder radius="0.055" height="1.96" position="-1.12 0.22 -0.18" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.9"></a-cylinder>
        <a-cylinder radius="0.055" height="1.96" position="1.12 0.22 -0.18" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 0.9"></a-cylinder>
        <!-- Nivel 1 (Inferior): Placa Conceptual Horizontal en Plataforma -->
        {f'''<a-entity position="0 -0.60 0.16" rotation="-28 0 0">
            <a-box width="1.78" height="1.02" depth="0.06" position="0 0 -0.04" material="color: #0f172a; metalness: 0.88"></a-box>
            <a-plane width="1.66" height="0.92" position="0 0 0.01" material="src: url({plate_url}); shader: flat; side: double"></a-plane>
        </a-entity>''' if (plate_url and not es_portada) else ''}
        <!-- Nivel 2 (Central): Protagonista con Respiración de Escala -->
        <a-entity position="0 0.22 0.08"
            animation="property: scale; from: 0.94 0.94 0.94; to: 1.08 1.08 1.08; dir: alternate; dur: {j_pulse + 260}; loop: true; easing: easeInOutSine">
            {hero_visual}
        </a-entity>
        <!-- Nivel 3 (Corona Superior): 2 Módulos Expandiendo y Contrayendo Lateralmente -->
        <a-entity class="ar-idea-principal-module" data-module-id="{mod0['id']}" position="-1.16 1.08 -0.06" scale="0.78 0.78 0.78"
            animation="property: position; from: -0.92 1.02 -0.06; to: -1.38 1.24 -0.06; dir: alternate; dur: {j_sweep}; loop: true; easing: easeInOutCubic">
            {mod0_visual}
        </a-entity>
        <a-entity class="ar-idea-principal-module" data-module-id="{mod1['id']}" position="1.16 1.08 -0.06" scale="0.78 0.78 0.78"
            animation="property: position; from: 0.92 1.02 -0.06; to: 1.38 1.24 -0.06; dir: alternate; dur: {j_sweep}; loop: true; easing: easeInOutCubic">
            {mod1_visual}
        </a-entity>"""

    elif arq_idx == 5:
        # ESCENARIO 5: GALERÍA TRÍPTICO EN ABANICO CURVO (3 MARCOS DE CRISTAL ARTICULADOS)
        escena_interna = f"""
        <!-- ESCENARIO 5: GALERÍA TRÍPTICO EN ABANICO CURVO -->
        <a-cylinder radius="1.56" height="0.12" segments-radial="10" position="0 -0.74 -0.10" material="color: #0f172a; metalness: 0.88"></a-cylinder>
        <!-- Panel Central Elevado (Protagonista) -->
        <a-entity position="0 0.20 -0.06"
            animation="property: position; from: 0 0.14 -0.06; to: 0 0.30 -0.06; dir: alternate; dur: {j_pulse + 320}; loop: true; easing: easeInOutSine">
            <a-box width="1.96" height="1.96" depth="0.06" position="0 0 -0.12" material="color: #1e293b; opacity: 0.55; transparent: true"></a-box>
            <a-box width="2.00" height="0.06" depth="0.09" position="0 1.00 -0.11" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"></a-box>
            <a-box width="2.00" height="0.06" depth="0.09" position="0 -1.00 -0.11" material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.0"></a-box>
            {hero_visual}
        </a-entity>
        <!-- Ala Izquierda Abriendo y Cerrando en Abanico -->
        <a-entity class="ar-idea-principal-module" data-module-id="{mod0['id']}" position="-1.68 0.08 0.36" rotation="0 36 0"
            animation="property: rotation; from: 0 22 0; to: 0 48 0; dir: alternate; dur: {j_sweep + 200}; loop: true; easing: easeInOutSine">
            <a-box width="1.26" height="1.32" depth="0.05" position="0 0 -0.09" material="color: #1e293b; opacity: 0.50; transparent: true"></a-box>
            <a-box width="1.28" height="0.05" depth="0.08" position="0 0.68 -0.08" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.0"></a-box>
            {mod0_visual}
        </a-entity>
        <!-- Ala Derecha Abriendo y Cerrando en Abanico -->
        <a-entity class="ar-idea-principal-module" data-module-id="{mod1['id']}" position="1.68 0.08 0.36" rotation="0 -36 0"
            animation="property: rotation; from: 0 -22 0; to: 0 -48 0; dir: alternate; dur: {j_sweep + 200}; loop: true; easing: easeInOutSine">
            <a-box width="1.26" height="1.32" depth="0.05" position="0 0 -0.09" material="color: #1e293b; opacity: 0.50; transparent: true"></a-box>
            <a-box width="1.28" height="0.05" depth="0.08" position="0 0.68 -0.08" material="color: {pal['contraste']}; emissive: {pal['contraste']}; emissiveIntensity: 1.0"></a-box>
            {mod1_visual}
        </a-entity>
        <!-- Consola Frontal con Placa Matplotlib -->
        {f'''<a-entity position="0 -0.62 0.88" rotation="-34 0 0">
            <a-box width="1.62" height="0.94" depth="0.06" position="0 0 -0.04" material="color: #0f172a; metalness: 0.88"></a-box>
            <a-plane width="1.50" height="0.84" position="0 0 0.01" material="src: url({plate_url}); shader: flat; side: double"></a-plane>
        </a-entity>''' if (plate_url and not es_portada) else ''}"""

    else:
        # ESCENARIO 0: ESTACIÓN PANORÁMICA DE ESTUDIO CON MONITOR DE CRISTAL Y PEDESTALES CONECTADOS
        escena_interna = f"""
        <!-- ESCENARIO 0: ESTACIÓN PANORÁMICA DE ESTUDIO CON MONITOR DESPEJADO -->
        <a-cylinder radius="1.18" height="0.14" segments-radial="12" position="0 -0.72 0" material="color: #1e293b; metalness: 0.85"></a-cylinder>
        <a-cylinder radius="1.04" height="0.06" segments-radial="12" position="0 -0.62 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.9"></a-cylinder>
        <a-entity position="0 0.14 0.14"
            animation="property: position; from: 0 0.06 0.14; to: 0 0.24 0.14; dir: alternate; dur: {j_pulse + 320}; loop: true; easing: easeInOutSine"
            animation__tilt="property: rotation; from: 0 -10 -2; to: 0 10 2; dir: alternate; dur: {j_sweep + 420}; loop: true; easing: easeInOutSine">
            {hero_visual}
        </a-entity>
        <!-- Pedestales Laterales Conectados -->
        <a-box width="1.26" height="0.06" depth="0.12" position="-1.16 -0.72 0.14" rotation="0 -10 0" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 0.95"></a-box>
        <a-box width="1.26" height="0.06" depth="0.12" position="1.16 -0.72 0.14" rotation="0 10 0" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 0.95"></a-box>
        <a-cylinder radius="0.54" height="0.12" segments-radial="10" position="-1.78 -0.72 0.24" material="color: #1e293b; metalness: 0.85"></a-cylinder>
        <a-cylinder radius="0.54" height="0.12" segments-radial="10" position="1.78 -0.72 0.24" material="color: #1e293b; metalness: 0.85"></a-cylinder>
        <a-entity class="ar-idea-principal-module" data-module-id="{mod0['id']}" position="-1.78 -0.06 0.24" rotation="0 22 0"
            animation="property: position; from: -1.78 -0.14 0.24; to: -1.78 0.06 0.24; dir: alternate; dur: {j_pulse + 180}; loop: true; easing: easeInOutSine">
            {mod0_visual}
        </a-entity>
        <a-entity class="ar-idea-principal-module" data-module-id="{mod1['id']}" position="1.78 -0.06 0.24" rotation="0 -22 0"
            animation="property: position; from: 1.78 0.06 0.24; to: 1.78 -0.14 0.24; dir: alternate; dur: {j_pulse + 260}; loop: true; easing: easeInOutSine">
            {mod1_visual}
        </a-entity>
        <!-- Monitor Trasero de Estudio Despejado -->
        {f'''<a-entity class="ar-python-studio-display" position="0 0.72 -1.24"
            animation="property: position; from: 0 0.68 -1.24; to: 0 0.78 -1.24; dir: alternate; dur: {j_sweep + 300}; loop: true; easing: easeInOutSine">
            <a-box width="2.52" height="0.09" depth="0.24" position="0 -1.42 0" material="color: #1e293b; metalness: 0.88"></a-box>
            <a-cylinder radius="0.048" height="0.72" position="-0.82 -1.04 0" material="color: #cbd5e1; metalness: 0.9"></a-cylinder>
            <a-cylinder radius="0.048" height="0.72" position="0.82 -1.04 0" material="color: #cbd5e1; metalness: 0.9"></a-cylinder>
            <a-box width="2.66" height="1.54" depth="0.10" position="0 0 -0.04" material="color: #0f172a; metalness: 0.88"></a-box>
            <a-box width="2.70" height="0.055" depth="0.12" position="0 0.79 -0.02" material="color: {pal['primario']}; emissive: {pal['primario']}; emissiveIntensity: 1.0"></a-box>
            <a-box width="2.70" height="0.055" depth="0.12" position="0 -0.79 -0.02" material="color: {pal['secundario']}; emissive: {pal['secundario']}; emissiveIntensity: 1.0"></a-box>
            <a-plane width="2.52" height="1.42" position="0 0 0.025" material="src: url({plate_url}); shader: flat; side: double"></a-plane>
            <a-box width="2.48" height="0.028" depth="0.02" position="0 0.60 0.045"
                material="color: {pal['acento']}; emissive: {pal['acento']}; emissiveIntensity: 1.4; opacity: 0.82; transparent: true"
                animation="property: position; from: 0 0.64 0.045; to: 0 -0.64 0.045; dir: alternate; dur: {j_sweep}; loop: true; easing: easeInOutSine"></a-box>
        </a-entity>''' if (plate_url and not es_portada) else ''}"""

    escena_bruta = f"""
    <!-- ILUMINACIÓN PBR DE ESTUDIO BRILLANTE CALCULADA EN JAVA 21 -->
    <a-light type="ambient" color="#e2e8f0" intensity="0.95"></a-light>
    <a-light type="directional" color="#ffffff" intensity="1.65" position="{key_pos}"></a-light>
    <a-light type="point" color="{pal['primario']}" intensity="1.05" distance="14" position="{rim_pos}"></a-light>
    <a-light type="point" color="#ffffff" intensity="0.95" distance="12" position="{fill_pos}"></a-light>

    <!-- DIORAMA 3D REALISTA MULTICAPA — ARQUETIPO ESCÉNICO #{arq_idx} ({hero['nombre']}) -->
    <a-entity id="{uid_hero}" class="ar-thematic-visual-element ar-hero-main-idea"
        data-python-generated="true"
        data-java-calibrated="{str(bool(j_ok)).lower()}"
        data-visual-element="{hero['id']}"
        data-visual-category="{hero['categoriaId']}"
        data-stage-layout="escenario_{arq_idx}"
        data-visual-zone="{disp['id']}"
        position="{hx} {hy} {hz}"
        scale="{escala_modelo}"
        {root_anim_pos}
        {root_anim_rot}>
        {escena_interna}
    </a-entity>"""

    return calibrar_materiales_pbr_realistas(escena_bruta)


def construir_panel_holografico_python_html(recurso_python: dict, combinacion: dict, semantica: dict, es_portada: bool) -> str:
    # Eliminado cualquier panel u objeto decorativo secundario para mostrar únicamente la animación de la idea principal
    return ""


def analizar_imagen_diapositiva_en_python(payload: dict) -> dict:
    """
    Ejecuta el análisis integral de la diapositiva conservando todos los datos actuales
    y extrayendo explícitamente la 'Idea principal de la diapositiva'.
    """
    nombre_pres = str(payload.get("nombrePresentacion") or "Presentacion").strip()
    nombre_diap = str(payload.get("nombreDiapositiva") or "Diapositiva").strip()
    foto_b64 = str(payload.get("fotoDataUrl") or "").strip()
    ruta_foto = resolver_ruta_foto_diapositiva(payload)
    texto_ocr_previo = str(payload.get("textoOCRCliente") or "").strip()

    ocr_res = extraer_texto_ocr_alta_precision_python(foto_b64, ruta_foto)
    if not ocr_res.get("ok") and texto_ocr_previo:
        lineas_prev = [
            limpiar_artefactos_ocr_linea(l)
            for l in texto_ocr_previo.splitlines()
            if not es_ruido_ocr_linea(limpiar_artefactos_ocr_linea(l))
        ]
        ocr_res = {
            "ok": len(lineas_prev) > 0,
            "lineas": lineas_prev,
            "bloques": lineas_prev,
            "textoCompleto": "\n".join(lineas_prev)
        }

    sintesis = sintetizar_informacion_diapositiva_python(ocr_res, nombre_pres, nombre_diap)

    payload_enriquecido = dict(payload)
    payload_enriquecido["ideaPrincipal"] = sintesis["ideaPrincipal"]
    payload_enriquecido["textoExtraidoOCR"] = sintesis["textoExtraidoCompleto"]
    payload_enriquecido["bloquesInformacion"] = sintesis["bloquesInformacion"]
    payload_enriquecido["deQueTrataLaDiapositiva"] = sintesis["deQueTrataLaDiapositiva"]
    payload_enriquecido["informacionQueProporciona"] = sintesis["informacionQueProporciona"]
    payload_enriquecido["conceptosClave"] = sintesis["conceptosClaveExtraidos"]

    semantica = clasificar_semantica_diapositiva(payload_enriquecido, solo_idea_principal=True)
    combinacion = seleccionar_combinacion_unica_python(payload_enriquecido, semantica, 0, registrar_historial=False)

    metricas_vis = payload.get("metricasVisuales") if isinstance(payload.get("metricasVisuales"), dict) else {}
    ancho = metricas_vis.get("anchoOriginal") or 1280
    alto = metricas_vis.get("altoOriginal") or 720
    aspect = metricas_vis.get("aspectRatio") or "1.78"
    fondo_tipo = metricas_vis.get("fondoTipo") or "fondo de alta legibilidad"
    contraste_lbl = metricas_vis.get("nivelContraste") or "Alto (óptimo para detección inmediata por cámara AR)"
    paleta_dom = ", ".join(metricas_vis.get("paletaDominante") or ["Azul Institucional", "Blanco", "Verde Esmeralda"])

    bloques_ocr = sintesis["bloquesInformacion"]
    if bloques_ocr:
        seccion_texto_literal = [
            f"   • Total de bloques/líneas de texto leídos en la imagen: {len(sintesis['lineasDetectadasOCR'])} línea(s) ({len(bloques_ocr)} bloque(s) de información):",
            *[f"     [{idx + 1}] \"{b}\"" for idx, b in enumerate(bloques_ocr)]
        ]
    else:
        seccion_texto_literal = [
            f"   • Título y contexto identificados: \"{nombre_diap}\" ({nombre_pres})",
            f"   • Conceptos detectados: {', '.join(semantica['conceptosClave'])}"
        ]

    hero_nombre = combinacion["heroObject"]["nombre"]

    lineas_reporte = [
        "⭐ IDEA PRINCIPAL DE LA DIAPOSITIVA",
        f"   • Idea principal de la diapositiva: \"{sintesis['ideaPrincipal']}\"",
        "",
        "📝 1. TEXTO EXTRAÍDO DE LA DIAPOSITIVA (LECTURA LITERAL COMPLETA)",
        *seccion_texto_literal,
        "",
        "📖 2. ¿DE QUÉ TRATA LA DIAPOSITIVA? (SÍNTESIS TEMÁTICA DEL CONTENIDO)",
        f"   • Título / Tema central detectado: \"{sintesis['tituloDetectadoEnImagen']}\"",
        f"   • Presentación / Unidad: \"{nombre_pres}\" (Diapositiva: \"{nombre_diap}\")",
        f"   • Área / Clasificación disciplinar: {semantica['etiquetaTema']}",
        f"   • Síntesis temática: {sintesis['deQueTrataLaDiapositiva']}",
        "",
        "💡 3. INFORMACIÓN Y CONOCIMIENTO QUE PROPORCIONA LA DIAPOSITIVA",
        f"   • Conceptos nucleares identificados en el texto: {' • '.join(semantica['conceptosClave'])}",
        *[f"   {idx + 1}. {info}" for idx, info in enumerate(sintesis["informacionQueProporciona"][:7])],
        "",
        "🎬 4. ANIMACIÓN 3D BASADA EXCLUSIVAMENTE EN LA IDEA PRINCIPAL DE LA DIAPOSITIVA",
        f"   • Base única de generación: \"{sintesis['ideaPrincipal']}\"",
        f"   • Modelo 3D principal seleccionado: {hero_nombre} ({combinacion['heroObject']['id']})",
        f"   • Enfoque visual limpio: Sin anillos, esferas ni objetos decorativos de relleno.",
        "",
        "🖼️ 5. COMPOSICIÓN VISUAL DE LA IMAGEN Y PATRÓN AR (.MIND)",
        f"   • Dimensiones y formato: {ancho} × {alto} px (Relación {aspect}:1) sobre {fondo_tipo}",
        f"   • Contraste y calidad de rastreo AR: {contraste_lbl}",
        f"   • Paleta cromática dominante: {paleta_dom}"
    ]
    analisis_sistema_str = "\n".join(lineas_reporte)

    return {
        "ok": True,
        "ideaPrincipal": sintesis["ideaPrincipal"],
        "analisisSistema": analisis_sistema_str,
        "descripcionEditableSugerida": analisis_sistema_str,
        "textoExtraidoOCR": sintesis["textoExtraidoCompleto"],
        "lineasDetectadasOCR": sintesis["lineasDetectadasOCR"],
        "bloquesInformacion": sintesis["bloquesInformacion"],
        "tituloDetectadoEnImagen": sintesis["tituloDetectadoEnImagen"],
        "subtituloDetectado": sintesis["subtituloDetectado"],
        "deQueTrataLaDiapositiva": sintesis["deQueTrataLaDiapositiva"],
        "informacionQueProporciona": sintesis["informacionQueProporciona"],
        "temaDetectado": semantica["etiquetaTema"],
        "subtemasDetectados": sintesis["subtemasDetectados"],
        "datosClaveDetectados": sintesis["datosClaveDetectados"],
        "conceptosClave": semantica["conceptosClave"],
        "cifrasDetectadas": semantica["cifrasDetectadas"],
        "modoCoreografiaDetectado": semantica["modoCoreografia"],
        "categoriaVisualDetectada": semantica["categoriaId"],
        "conceptoVisualPrincipal": f"{hero_nombre} ({semantica['conceptosClave'][0]})"
    }


def procesar_diapositiva_en_python(payload: dict) -> dict:
    offset = int(payload.get("varianteIndex") or 0)
    es_portada = determinar_es_portada(payload)
    target_index = int(payload.get("targetIndex") or 0)

    # REGLA ESTRICTA: Construir la animación tomando ÚNICAMENTE la Idea principal de la diapositiva
    semantica = clasificar_semantica_diapositiva(payload, solo_idea_principal=True)
    idea_principal = semantica["ideaPrincipal"]
    sintesis_info = semantica.get("sintesisInfo") or {}
    combinacion = seleccionar_combinacion_unica_python(payload, semantica, offset)
    modulos_idea = seleccionar_modulos_idea_principal(
        idea_principal, combinacion["heroObject"]["id"], semantica["categoriaId"], semantica["seed"] + offset * 17
    )
    combinacion["modulosIdeaPrincipal"] = modulos_idea
    java_precision = invocar_motor_precision_java(semantica, combinacion, target_index)

    elemento_3d_html = construir_elemento_3d_tematico_html(semantica, combinacion, es_portada, java_precision)
    panel_python_html = ""

    if es_portada:
        nombre_pres = normalizar_ascii(payload.get("nombrePresentacion") or "Presentacion Interactiva")
        nombre_diap = normalizar_ascii(payload.get("nombreDiapositiva") or "Portada")
        titulo_base = idea_principal.split(":", 1)[0].strip() if ":" in idea_principal else (sintesis_info.get("tituloDetectadoEnImagen") or nombre_pres)
        titulo_real = normalizar_ascii(titulo_base)[:54]
        subtitulo_idea = normalizar_ascii(idea_principal)[:68]
        texto_animado = {
            "tituloPrincipal": titulo_real,
            "subtituloBienvenida": subtitulo_idea,
            "insigniaPortada": f"{nombre_diap.upper()} - PORTADA"[:36]
        }
    else:
        texto_animado = None

    descriptor_escena_compuesta = {
        "ideaPrincipalBase": idea_principal,
        "heroObject": {
            "id": combinacion["heroObject"]["id"],
            "nombre": combinacion["heroObject"]["nombre"],
            "categoriaId": combinacion["heroObject"]["categoriaId"],
            "posicion": [0.0, (-0.32 if es_portada else 0.08), 0.35]
        },
        "secondaryElements": [
            {"id": m["id"], "nombre": m["nombre"], "palabrasClave": m["palabrasClave"]}
            for m in modulos_idea
        ],
        "extraccionSemantica": {
            "ideaPrincipal": idea_principal,
            "sustantivosClave": semantica["sustantivosClave"],
            "accionesDetectadas": semantica["accionesDetectadas"],
            "herramientasDetectadas": semantica["herramientasDetectadas"],
            "metaforaVisual": semantica["metaforaVisual"]
        },
        "jerarquiaEspacial": "Modelo Protagonista + 3 Módulos Temáticos Directos de la Idea Principal",
        "anguloEntrada": combinacion["direccion"]["etiqueta"]
    }

    coreografia_json = {
        "motor": "Java21_Python311_MainIdea_Clean3D_v5",
        "motorJavaActivo": bool(java_precision.get("ok")),
        "cinematicaJava": java_precision.get("cinematicaExacta") if java_precision.get("ok") else None,
        "ideaPrincipal": idea_principal,
        "targetIndex": target_index,
        "es_portada": es_portada,
        "esPortada": es_portada,
        "mostrarTextoEnAR": es_portada,
        "textoAnimado": texto_animado,
        "tituloDetectadoEnImagen": sintesis_info.get("tituloDetectadoEnImagen", ""),
        "textoExtraidoOCR": sintesis_info.get("textoExtraidoCompleto", ""),
        "deQueTrataLaDiapositiva": sintesis_info.get("deQueTrataLaDiapositiva", ""),
        "informacionQueProporciona": sintesis_info.get("informacionQueProporciona", []),
        "subtemasDetectados": sintesis_info.get("subtemasDetectados", []),
        "datosClaveDetectados": sintesis_info.get("datosClaveDetectados", []),
        "categoriaTematica": semantica["categoriaId"],
        "etiquetaTema": semantica["etiquetaTema"],
        "modoCoreografia": semantica["modoCoreografia"],
        "etiquetaCoreografia": semantica["etiquetaCoreografia"],
        "conceptosClave": semantica["conceptosClave"],
        "cifrasDetectadas": semantica["cifrasDetectadas"],
        "valoresNumericos": semantica["valoresNumericos"],
        "descriptorEscenaCompuesta": descriptor_escena_compuesta,
        "arquetipoId": combinacion["arquetipo"]["id"],
        "arquetipoIndice": combinacion["arquetipo"]["indice"],
        "arquetipoNombre": combinacion["heroObject"]["nombre"],
        "elementoVisualId": combinacion["heroObject"]["id"],
        "elementoVisualNombre": combinacion["heroObject"]["nombre"],
        "secundariosIds": [m["id"] for m in modulos_idea],
        "zonaElementoId": "centro_idea_principal",
        "zonaElementoEtiqueta": "Escena Compuesta de la Idea Principal (" + ", ".join(m["nombre"] for m in modulos_idea) + ")",
        "paleta": combinacion["paleta"],
        "direccionEntrada": combinacion["direccion"]["id"],
        "direccionEtiqueta": combinacion["direccion"]["etiqueta"],
        "disposicionEspacial": "centro_idea_principal",
        "disposicionEtiqueta": "Enfoque Directo en la Idea Principal",
        "patronMovimiento": combinacion["patron"]["id"],
        "staggerMs": combinacion["patron"]["staggerMs"],
        "durBase": combinacion["patron"]["durBase"],
        "firma": combinacion["firma"],
        "recursoVisualPython": {
            "generadoCon": "procedural_3d_puro",
            "archivoRelativo": ""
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
        if payload.get("action") == "analyze_slide":
            resultado = analizar_imagen_diapositiva_en_python(payload)
        else:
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
