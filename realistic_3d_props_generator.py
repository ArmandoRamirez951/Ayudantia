#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
realistic_3d_props_generator.py
==============================================================================
Generador de ilustraciones 3D sombreadas realistas con canal alfa (RGBA PNG)
usando Python (Matplotlib Bezier/Patches + NumPy + Pillow Gaussian Shading).
Reemplaza figuras geométricas vagas por objetos concretos e inmediatamente
reconocibles (microscopio curvo real, lupa con reflejo óptico, cerebro/rompecabezas
cognitivo, balanza clásica, micrófono de entrevista, embudo deductivo, libro
abierto con páginas curvas, matraz con líquido, etc.), 100% CERO TEXTO.
==============================================================================
"""

import os
import io
import math
import numpy as np

try:
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    from matplotlib.patches import (
        Circle, Ellipse, FancyBboxPatch, Polygon, Rectangle, Wedge, Arc, PathPatch
    )
    from matplotlib.path import Path
    HAS_MPL = True
except Exception:
    HAS_MPL = False

try:
    from PIL import Image, ImageFilter
    HAS_PIL = True
except Exception:
    HAS_PIL = False


def _hex_to_rgb(hex_color: str, default=(56, 189, 248)):
    try:
        h = str(hex_color).strip().lstrip("#")
        if len(h) == 6:
            return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
    except Exception:
        pass
    return default


def _blend(c_hex: str, target=(255, 255, 255), alpha=0.35) -> str:
    r, g, b = _hex_to_rgb(c_hex)
    nr = int(r * (1 - alpha) + target[0] * alpha)
    ng = int(g * (1 - alpha) + target[1] * alpha)
    nb = int(b * (1 - alpha) + target[2] * alpha)
    return f"#{max(0,min(255,nr)):02x}{max(0,min(255,ng)):02x}{max(0,min(255,nb)):02x}"


def _setup_canvas(size=(4.0, 4.0), dpi=110):
    fig = plt.figure(figsize=size, dpi=dpi)
    fig.patch.set_alpha(0.0)
    ax = fig.add_subplot(111)
    ax.set_facecolor((0, 0, 0, 0))
    ax.set_xlim(-1.0, 1.0)
    ax.set_ylim(-1.0, 1.0)
    ax.set_aspect("equal")
    ax.axis("off")
    return fig, ax


def _save_rgba_with_depth_shadow(fig, out_path: str, size_px=(340, 340)) -> str:
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=110, transparent=True, bbox_inches="tight", pad_inches=0.04)
    plt.close(fig)
    buf.seek(0)
    if HAS_PIL:
        im = Image.open(buf).convert("RGBA")
        im.thumbnail(size_px, Image.Resampling.LANCZOS)
        # Sombra suave realista detrás del objeto para volumen 3D
        canvas = Image.new("RGBA", (size_px[0], size_px[1]), (0, 0, 0, 0))
        ox = (size_px[0] - im.width) // 2
        oy = (size_px[1] - im.height) // 2
        alpha = im.split()[3]
        shadow = Image.new("RGBA", im.size, (4, 10, 24, 150))
        shadow.putalpha(alpha.point(lambda p: int(p * 0.55)))
        shadow = shadow.filter(ImageFilter.GaussianBlur(radius=6))
        canvas.alpha_composite(shadow, (min(size_px[0] - im.width, ox + 5), min(size_px[1] - im.height, oy + 7)))
        canvas.alpha_composite(im, (ox, oy))
        os.makedirs(os.path.dirname(out_path), exist_ok=True)
        canvas.save(out_path, format="PNG", optimize=True)
    else:
        os.makedirs(os.path.dirname(out_path), exist_ok=True)
        with open(out_path, "wb") as f:
            f.write(buf.getvalue())
    return out_path


def _draw_microscope(ax, pal):
    c1, c2, c3, c4 = pal["primario"], pal["secundario"], pal["acento"], pal["contraste"]
    metal_hi = "#e2e8f0"
    metal_mid = "#94a3b8"
    metal_dk = "#334155"
    # Base pesada de laboratorio
    ax.add_patch(FancyBboxPatch((-0.62, -0.82), 1.24, 0.22, boxstyle="round,pad=0.04,rounding_size=0.08", facecolor=metal_dk, edgecolor=metal_hi, lw=2.2))
    ax.add_patch(FancyBboxPatch((-0.52, -0.66), 1.04, 0.08, boxstyle="round,pad=0.02,rounding_size=0.04", facecolor=metal_mid, edgecolor="none"))
    # Fuente de luz inferior con halo
    ax.add_patch(Ellipse((0.12, -0.58), 0.34, 0.12, facecolor=c3, edgecolor="#ffffff", lw=1.4))
    ax.add_patch(Polygon([(0.02, -0.54), (0.22, -0.54), (0.30, -0.22), (-0.06, -0.22)], facecolor=c3, alpha=0.28))
    # Brazo curvo realista (Bezier)
    verts = [(-0.36, -0.60), (-0.70, -0.20), (-0.65, 0.38), (-0.12, 0.56)]
    codes = [Path.MOVETO, Path.CURVE4, Path.CURVE4, Path.CURVE4]
    ax.add_patch(PathPatch(Path(verts, codes), facecolor="none", edgecolor=metal_dk, lw=22, capstyle="round"))
    ax.add_patch(PathPatch(Path(verts, codes), facecolor="none", edgecolor=metal_hi, lw=12, capstyle="round"))
    # Perillas macrométrica y micrométrica
    ax.add_patch(Circle((-0.50, -0.05), 0.13, facecolor=c1, edgecolor="#ffffff", lw=2.0))
    ax.add_patch(Circle((-0.50, -0.05), 0.06, facecolor=metal_dk, edgecolor=c3, lw=1.6))
    # Platina con portaobjetos iluminado y pinzas
    ax.add_patch(FancyBboxPatch((-0.24, -0.24), 0.78, 0.09, boxstyle="round,pad=0.01,rounding_size=0.03", facecolor="#1e293b", edgecolor=metal_hi, lw=1.6))
    ax.add_patch(Rectangle((-0.08, -0.15), 0.46, 0.045, facecolor=c2, edgecolor="#ffffff", lw=1.2, alpha=0.92))
    # Tubo óptico inclinado + ocular + revólver de objetivos
    ax.add_patch(Polygon([(-0.18, 0.44), (0.04, 0.34), (0.24, 0.76), (0.02, 0.86)], facecolor=metal_mid, edgecolor="#ffffff", lw=1.8))
    ax.add_patch(Polygon([(0.04, 0.84), (0.22, 0.76), (0.29, 0.90), (0.11, 0.96)], facecolor=c3, edgecolor="#ffffff", lw=1.8))
    # Cabezal y 3 objetivos
    ax.add_patch(Ellipse((0.08, 0.28), 0.40, 0.14, facecolor=metal_dk, edgecolor=metal_hi, lw=1.8))
    ax.add_patch(Rectangle((0.03, 0.02), 0.10, 0.24, facecolor=c1, edgecolor="#ffffff", lw=1.4))
    ax.add_patch(Rectangle((-0.10, 0.08), 0.09, 0.18, facecolor=c3, edgecolor="#ffffff", lw=1.2))
    ax.add_patch(Rectangle((0.17, 0.08), 0.09, 0.18, facecolor=c4, edgecolor="#ffffff", lw=1.2))
    # Haz de enfoque óptico
    ax.add_patch(Polygon([(0.05, 0.02), (0.11, 0.02), (0.22, -0.15), (-0.06, -0.15)], facecolor=c1, alpha=0.32))


def _draw_magnifying_evidence(ax, pal):
    c1, c2, c3, c4 = pal["primario"], pal["secundario"], pal["acento"], pal["contraste"]
    # Carpeta / expediente de evidencia real detrás
    ax.add_patch(FancyBboxPatch((-0.78, -0.68), 1.02, 1.24, boxstyle="round,pad=0.03,rounding_size=0.06", facecolor="#f8fafc", edgecolor="#94a3b8", lw=2.2))
    ax.add_patch(FancyBboxPatch((-0.68, 0.32), 0.82, 0.14, boxstyle="round,pad=0.01,rounding_size=0.03", facecolor=c1, edgecolor="none"))
    for y_l in (0.14, -0.02, -0.18, -0.34, -0.50):
        ax.add_patch(Rectangle((-0.66, y_l), 0.76, 0.05, facecolor="#cbd5e1", edgecolor="none"))
    # Mini gráfica de evidencia en el documento
    ax.add_patch(Rectangle((-0.66, -0.54), 0.16, 0.22, facecolor=c2))
    ax.add_patch(Rectangle((-0.44, -0.54), 0.16, 0.34, facecolor=c1))
    ax.add_patch(Rectangle((-0.22, -0.54), 0.16, 0.44, facecolor=c3))
    # Lupa óptica realista superpuesta con reflejo de cristal
    ax.add_patch(Polygon([(0.34, -0.24), (0.46, -0.12), (0.86, -0.66), (0.72, -0.78)], facecolor="#1e293b", edgecolor="#e2e8f0", lw=2.2))
    ax.add_patch(Polygon([(0.34, -0.24), (0.46, -0.12), (0.56, -0.25), (0.44, -0.37)], facecolor=c3, edgecolor="#ffffff", lw=1.4))
    ax.add_patch(Circle((0.12, 0.14), 0.46, facecolor="#334155", edgecolor="#e2e8f0", lw=3.0))
    ax.add_patch(Circle((0.12, 0.14), 0.38, facecolor=_blend(c1, (255, 255, 255), 0.55), edgecolor=c1, lw=2.2, alpha=0.82))
    # Reflejo curvo especular sobre el cristal
    ax.add_patch(Arc((0.12, 0.14), 0.58, 0.58, angle=0, theta1=105, theta2=168, color="#ffffff", lw=5.5, capstyle="round"))
    # Retícula fina y punto de hallazgo ampliado dentro de la lupa
    ax.plot([-0.18, 0.42], [0.14, 0.14], color="#ffffff", lw=1.2, alpha=0.7)
    ax.plot([0.12, 0.12], [-0.16, 0.44], color="#ffffff", lw=1.2, alpha=0.7)
    ax.add_patch(Circle((0.12, 0.14), 0.10, facecolor=c3, edgecolor="#ffffff", lw=2.0))


def _draw_cognitive_brain_puzzle(ax, pal):
    c1, c2, c3, c4 = pal["primario"], pal["secundario"], pal["acento"], pal["contraste"]
    # Silueta realista de hemisferios cerebrales / mente analítica dividida en 4 piezas de rompecabezas
    # Hemisferio izquierdo superior (pieza 1)
    ax.add_patch(Ellipse((-0.26, 0.24), 0.62, 0.54, angle=14, facecolor=c1, edgecolor="#ffffff", lw=2.4))
    ax.add_patch(Circle((-0.02, 0.26), 0.10, facecolor=c1, edgecolor="#ffffff", lw=2.0))
    # Hemisferio derecho superior (pieza 2, ligeramente desplazada para mostrar descomposición)
    ax.add_patch(Ellipse((0.30, 0.28), 0.62, 0.54, angle=-14, facecolor=c2, edgecolor="#ffffff", lw=2.4))
    ax.add_patch(Circle((0.08, 0.04), 0.09, facecolor=c2, edgecolor="#ffffff", lw=1.8))
    # Hemisferio izquierdo inferior (pieza 3)
    ax.add_patch(Ellipse((-0.28, -0.22), 0.58, 0.48, angle=-12, facecolor=c3, edgecolor="#ffffff", lw=2.4))
    # Hemisferio derecho inferior (pieza 4)
    ax.add_patch(Ellipse((0.32, -0.24), 0.58, 0.48, angle=12, facecolor=c4, edgecolor="#ffffff", lw=2.4))
    # Surcos neuronales suaves internos
    for cx, cy, r in [(-0.34, 0.26, 0.16), (0.36, 0.30, 0.16), (-0.34, -0.22, 0.14), (0.38, -0.24, 0.14)]:
        ax.add_patch(Arc((cx, cy), r*2, r*1.4, angle=20, theta1=10, theta2=210, color="#ffffff", lw=2.4, alpha=0.82))
    # Núcleo analítico brillante en el centro uniendo las partes
    ax.add_patch(Polygon([(0, 0.18), (0.16, 0.0), (0, -0.18), (-0.16, 0.0)], facecolor="#ffffff", edgecolor=c3, lw=2.6))
    # Tallo / pedestal de soporte cerebral
    ax.add_patch(FancyBboxPatch((-0.14, -0.72), 0.28, 0.28, boxstyle="round,pad=0.02,rounding_size=0.06", facecolor="#334155", edgecolor="#e2e8f0", lw=2.0))


def _draw_balance_scale(ax, pal):
    c1, c2, c3, c4 = pal["primario"], pal["secundario"], pal["acento"], pal["contraste"]
    # Pedestal clásico metálico
    ax.add_patch(FancyBboxPatch((-0.44, -0.82), 0.88, 0.16, boxstyle="round,pad=0.02,rounding_size=0.06", facecolor="#334155", edgecolor="#e2e8f0", lw=2.2))
    ax.add_patch(Rectangle((-0.07, -0.66), 0.14, 1.24, facecolor="#94a3b8", edgecolor="#ffffff", lw=1.8))
    ax.add_patch(Circle((0.0, 0.60), 0.12, facecolor=c3, edgecolor="#ffffff", lw=2.2))
    # Brazo horizontal clásico con ligera inclinación elegante
    ax.plot([-0.74, 0.74], [0.46, 0.56], color="#e2e8f0", lw=9, solid_capstyle="round")
    ax.plot([-0.74, 0.74], [0.46, 0.56], color=c3, lw=4, solid_capstyle="round")
    # Cadenas y platillo izquierdo (Cuantitativo: mini barras)
    ax.plot([-0.74, -0.92], [0.46, -0.10], color="#cbd5e1", lw=2.0)
    ax.plot([-0.74, -0.56], [0.46, -0.10], color="#cbd5e1", lw=2.0)
    ax.add_patch(Wedge((-0.74, -0.10), 0.24, 180, 360, facecolor=c1, edgecolor="#ffffff", lw=2.0))
    ax.add_patch(Rectangle((-0.86, -0.10), 0.06, 0.18, facecolor=c3, edgecolor="#ffffff", lw=1.0))
    ax.add_patch(Rectangle((-0.77, -0.10), 0.06, 0.28, facecolor=c2, edgecolor="#ffffff", lw=1.0))
    ax.add_patch(Rectangle((-0.68, -0.10), 0.06, 0.36, facecolor=c1, edgecolor="#ffffff", lw=1.0))
    # Cadenas y platillo derecho (Cualitativo: burbuja de diálogo + cuaderno)
    ax.plot([0.74, 0.56], [0.56, 0.0], color="#cbd5e1", lw=2.0)
    ax.plot([0.74, 0.92], [0.56, 0.0], color="#cbd5e1", lw=2.0)
    ax.add_patch(Wedge((0.74, 0.0), 0.24, 180, 360, facecolor=c2, edgecolor="#ffffff", lw=2.0))
    ax.add_patch(Ellipse((0.74, 0.16), 0.34, 0.24, facecolor=c4, edgecolor="#ffffff", lw=1.8))
    ax.plot([0.64, 0.84], [0.19, 0.19], color="#ffffff", lw=2.4)
    ax.plot([0.64, 0.78], [0.12, 0.12], color="#e2e8f0", lw=2.0)


def _draw_qualitative_studio_mic(ax, pal):
    c1, c2, c3, c4 = pal["primario"], pal["secundario"], pal["acento"], pal["contraste"]
    # Cuaderno de campo abierto en la base
    ax.add_patch(FancyBboxPatch((-0.82, -0.78), 0.78, 0.44, boxstyle="round,pad=0.02,rounding_size=0.05", facecolor="#f8fafc", edgecolor=c1, lw=2.2))
    ax.add_patch(FancyBboxPatch((0.04, -0.78), 0.78, 0.44, boxstyle="round,pad=0.02,rounding_size=0.05", facecolor="#f1f5f9", edgecolor=c2, lw=2.2))
    for y_l in (-0.46, -0.56, -0.66):
        ax.plot([-0.72, -0.14], [y_l, y_l], color="#94a3b8", lw=2.0)
        ax.plot([0.14, 0.72], [y_l, y_l], color="#94a3b8", lw=2.0)
    # Micrófono condensador de entrevista realista al centro
    ax.add_patch(Rectangle((-0.05, -0.34), 0.10, 0.44, facecolor="#475569", edgecolor="#e2e8f0", lw=1.8))
    ax.add_patch(Arc((0.0, 0.24), 0.48, 0.48, angle=0, theta1=180, theta2=360, color="#e2e8f0", lw=5.0))
    ax.add_patch(FancyBboxPatch((-0.16, 0.12), 0.32, 0.56, boxstyle="round,pad=0.04,rounding_size=0.16", facecolor=c3, edgecolor="#ffffff", lw=2.4))
    for gy in (0.24, 0.34, 0.44, 0.54):
        ax.plot([-0.14, 0.14], [gy, gy], color="#1e293b", lw=2.2)
    # Burbujas de diálogo y perspectivas realistas a ambos lados
    ax.add_patch(FancyBboxPatch((-0.88, 0.16), 0.56, 0.38, boxstyle="round,pad=0.03,rounding_size=0.12", facecolor=c1, edgecolor="#ffffff", lw=2.0))
    ax.plot([-0.76, -0.44], [0.40, 0.40], color="#ffffff", lw=3.0)
    ax.plot([-0.76, -0.52], [0.28, 0.28], color="#e2e8f0", lw=2.4)
    ax.add_patch(FancyBboxPatch((0.32, 0.22), 0.56, 0.38, boxstyle="round,pad=0.03,rounding_size=0.12", facecolor=c2, edgecolor="#ffffff", lw=2.0))
    ax.plot([0.44, 0.76], [0.46, 0.46], color="#ffffff", lw=3.0)
    ax.plot([0.44, 0.68], [0.34, 0.34], color="#e2e8f0", lw=2.4)


def _draw_quantitative_dashboard(ax, pal):
    c1, c2, c3, c4 = pal["primario"], pal["secundario"], pal["acento"], pal["contraste"]
    # Tableta analítica de cristal con marco metálico
    ax.add_patch(FancyBboxPatch((-0.84, -0.66), 1.68, 1.32, boxstyle="round,pad=0.04,rounding_size=0.10", facecolor="#0f172a", edgecolor="#e2e8f0", lw=2.8))
    # Ejes cartesianos y cuadrícula
    for gy in (-0.36, -0.06, 0.24, 0.50):
        ax.plot([-0.70, 0.72], [gy, gy], color="#334155", lw=1.2, ls="--")
    # 5 barras glossy con reflejo lateral
    bars = [(-0.56, 0.44, c1), (-0.28, 0.66, c2), (0.0, 0.92, c3), (0.28, 0.78, c1), (0.56, 1.06, c4)]
    for bx, bh, col in bars:
        ax.add_patch(FancyBboxPatch((bx - 0.09, -0.52), 0.18, bh, boxstyle="round,pad=0.01,rounding_size=0.04", facecolor=col, edgecolor="#ffffff", lw=1.6))
        ax.add_patch(Rectangle((bx - 0.06, -0.48), 0.04, bh - 0.08, facecolor="#ffffff", alpha=0.28))
    # Curva de campana de Gauss / tendencia ascendente brillante
    xs = np.linspace(-0.68, 0.72, 80)
    ys = -0.35 + 0.85 * np.exp(-1.8 * (xs - 0.05) ** 2) + 0.18 * xs
    ax.plot(xs, ys, color="#ffffff", lw=3.8)
    ax.plot(xs, ys, color=c3, lw=2.2)
    ax.scatter([-0.56, 0.0, 0.56], [-0.08, 0.48, 0.54], s=110, color=c3, edgecolors="#ffffff", lw=2.0, zorder=5)


def _draw_scientific_cycle(ax, pal):
    c1, c2, c3, c4 = pal["primario"], pal["secundario"], pal["acento"], pal["contraste"]
    # 4 arcos direccionales curvos formando un ciclo realista
    for ang, col in [(20, c1), (110, c2), (200, c3), (290, c4)]:
        ax.add_patch(Arc((0, 0), 1.38, 1.38, angle=0, theta1=ang, theta2=ang + 52, color=col, lw=8.0, capstyle="round"))
    # 4 medallones temáticos realistas en las 4 estaciones:
    # Norte: Ojo/Lupa de Observación
    ax.add_patch(Circle((0, 0.68), 0.24, facecolor=c1, edgecolor="#ffffff", lw=2.4))
    ax.add_patch(Ellipse((0, 0.68), 0.28, 0.14, facecolor="#ffffff"))
    ax.add_patch(Circle((0, 0.68), 0.06, facecolor="#0f172a"))
    # Este: Bombilla de Hipótesis
    ax.add_patch(Circle((0.68, 0), 0.24, facecolor=c3, edgecolor="#ffffff", lw=2.4))
    ax.add_patch(Circle((0.68, 0.04), 0.10, facecolor="#ffffff"))
    ax.add_patch(Rectangle((0.63, -0.10), 0.10, 0.08, facecolor="#334155"))
    # Sur: Matraz de Experimentación
    ax.add_patch(Circle((0, -0.68), 0.24, facecolor=c2, edgecolor="#ffffff", lw=2.4))
    ax.add_patch(Polygon([(-0.12, -0.80), (0.12, -0.80), (0.04, -0.60), (-0.04, -0.60)], facecolor="#ffffff"))
    # Oeste: Check de Conclusión/Verificación
    ax.add_patch(Circle((-0.68, 0), 0.24, facecolor=c4, edgecolor="#ffffff", lw=2.4))
    ax.plot([-0.78, -0.70, -0.56], [0.0, -0.08, 0.10], color="#ffffff", lw=4.0, solid_capstyle="round")
    # Núcleo central
    ax.add_patch(Circle((0, 0), 0.22, facecolor="#1e293b", edgecolor=c3, lw=3.0))
    ax.add_patch(Circle((0, 0), 0.09, facecolor=c3))


def _draw_deductive_funnel(ax, pal):
    c1, c2, c3, c4 = pal["primario"], pal["secundario"], pal["acento"], pal["contraste"]
    # Gran embudo metálico/cristalino (De lo General arriba -> a lo Particular abajo)
    ax.add_patch(Polygon([(-0.82, 0.72), (0.82, 0.72), (0.20, -0.14), (-0.20, -0.14)], facecolor=_blend(c1, (20, 35, 65), 0.35), edgecolor="#ffffff", lw=2.6))
    ax.add_patch(Ellipse((0, 0.72), 1.64, 0.22, facecolor=c1, edgecolor="#ffffff", lw=2.4))
    ax.add_patch(Rectangle((-0.18, -0.44), 0.36, 0.30, facecolor=c2, edgecolor="#ffffff", lw=2.2))
    # Flechas descendiendo hacia 3 casos particulares nítidos
    for px, col in [(-0.56, c1), (0.0, c3), (0.56, c4)]:
        ax.plot([0, px], [-0.44, -0.74], color=col, lw=3.5)
        ax.add_patch(FancyBboxPatch((px - 0.16, -0.88), 0.32, 0.22, boxstyle="round,pad=0.02,rounding_size=0.06", facecolor=col, edgecolor="#ffffff", lw=2.0))


def _draw_open_academic_book(ax, pal):
    c1, c2, c3, c4 = pal["primario"], pal["secundario"], pal["acento"], pal["contraste"]
    # Tapas y páginas curvas realistas de un libro académico abierto
    ax.add_patch(Polygon([(-0.88, -0.48), (-0.04, -0.60), (-0.04, 0.44), (-0.88, 0.56)], facecolor=c1, edgecolor="#ffffff", lw=2.2))
    ax.add_patch(Polygon([(0.88, -0.48), (0.04, -0.60), (0.04, 0.44), (0.88, 0.56)], facecolor=c2, edgecolor="#ffffff", lw=2.2))
    ax.add_patch(Polygon([(-0.80, -0.40), (-0.04, -0.50), (-0.04, 0.40), (-0.80, 0.48)], facecolor="#f8fafc", edgecolor="#cbd5e1", lw=1.6))
    ax.add_patch(Polygon([(0.80, -0.40), (0.04, -0.50), (0.04, 0.40), (0.80, 0.48)], facecolor="#f1f5f9", edgecolor="#cbd5e1", lw=1.6))
    for y_l in (0.28, 0.12, -0.04, -0.20):
        ax.plot([-0.68, -0.16], [y_l + 0.04, y_l], color="#94a3b8", lw=2.2)
    # Gráfica mini en la página derecha
    ax.add_patch(Rectangle((0.18, -0.24), 0.12, 0.24, facecolor=c1))
    ax.add_patch(Rectangle((0.36, -0.24), 0.12, 0.38, facecolor=c3))
    ax.add_patch(Rectangle((0.54, -0.24), 0.12, 0.50, facecolor=c2))
    # Birrete / marcador dorado superior
    ax.add_patch(Polygon([(-0.04, 0.44), (0.04, 0.44), (0.04, -0.74), (0, -0.66), (-0.04, -0.74)], facecolor=c3, edgecolor="#ffffff", lw=1.4))


def _draw_autocorrection_gears(ax, pal):
    c1, c2, c3, c4 = pal["primario"], pal["secundario"], pal["acento"], pal["contraste"]
    # Dos engranes metálicos realistas con dientes + escudo/check de autocorrección
    for cx, cy, r, teeth, col in [(-0.34, -0.14, 0.38, 10, c1), (0.24, 0.28, 0.26, 8, c3)]:
        for k in range(teeth):
            a = 2 * math.pi * k / teeth
            tx, ty = cx + (r + 0.05) * math.cos(a), cy + (r + 0.05) * math.sin(a)
            ax.add_patch(Circle((tx, ty), 0.07, facecolor=col, edgecolor="#ffffff", lw=1.2))
        ax.add_patch(Circle((cx, cy), r, facecolor=col, edgecolor="#ffffff", lw=2.4))
        ax.add_patch(Circle((cx, cy), r * 0.42, facecolor="#0f172a", edgecolor="#e2e8f0", lw=2.0))
    # Sello de verificación verde/esmeralda con palomita
    ax.add_patch(Circle((0.46, -0.34), 0.30, facecolor=c2, edgecolor="#ffffff", lw=2.8))
    ax.plot([0.32, 0.44, 0.62], [-0.34, -0.46, -0.22], color="#ffffff", lw=5.0, solid_capstyle="round")


def _draw_three_approaches_triad(ax, pal):
    c1, c2, c3, c4 = pal["primario"], pal["secundario"], pal["acento"], pal["contraste"]
    # 3 medallones grandes realistas (Cuantitativo, Cualitativo, Mixto) interconectados
    ax.plot([-0.50, 0.50, 0.0, -0.50], [-0.36, -0.36, 0.46, -0.36], color="#e2e8f0", lw=4.0, alpha=0.8)
    # Izquierda: Cuantitativo (barras)
    ax.add_patch(Circle((-0.52, -0.36), 0.34, facecolor=c1, edgecolor="#ffffff", lw=2.6))
    ax.add_patch(Rectangle((-0.68, -0.50), 0.08, 0.16, facecolor="#ffffff"))
    ax.add_patch(Rectangle((-0.56, -0.50), 0.08, 0.28, facecolor=c3))
    ax.add_patch(Rectangle((-0.44, -0.50), 0.08, 0.36, facecolor="#ffffff"))
    # Derecha: Cualitativo (diálogo)
    ax.add_patch(Circle((0.52, -0.36), 0.34, facecolor=c2, edgecolor="#ffffff", lw=2.6))
    ax.add_patch(FancyBboxPatch((0.34, -0.46), 0.36, 0.24, boxstyle="round,pad=0.02,rounding_size=0.08", facecolor="#ffffff", edgecolor="none"))
    # Arriba: Mixto (síntesis dorada)
    ax.add_patch(Circle((0.0, 0.48), 0.36, facecolor=c3, edgecolor="#ffffff", lw=2.8))
    ax.add_patch(Polygon([(0, 0.72), (0.20, 0.48), (0, 0.24), (-0.20, 0.48)], facecolor="#ffffff", edgecolor=c4, lw=2.0))


def _draw_taxonomy_tree(ax, pal):
    c1, c2, c3, c4 = pal["primario"], pal["secundario"], pal["acento"], pal["contraste"]
    # Organigrama/árbol taxonómico limpio con tarjetas redondeadas y conectores curvos
    ax.plot([0, 0], [0.56, 0.24], color="#e2e8f0", lw=3.6)
    ax.plot([-0.52, 0.52], [0.24, 0.24], color="#e2e8f0", lw=3.6)
    ax.plot([-0.52, -0.52], [0.24, -0.02], color=c1, lw=3.6)
    ax.plot([0.52, 0.52], [0.24, -0.02], color=c3, lw=3.6)
    # Raíz
    ax.add_patch(FancyBboxPatch((-0.34, 0.56), 0.68, 0.28, boxstyle="round,pad=0.02,rounding_size=0.08", facecolor=c1, edgecolor="#ffffff", lw=2.4))
    # 2 Ramas
    ax.add_patch(FancyBboxPatch((-0.82, -0.26), 0.60, 0.24, boxstyle="round,pad=0.02,rounding_size=0.07", facecolor=c2, edgecolor="#ffffff", lw=2.2))
    ax.add_patch(FancyBboxPatch((0.22, -0.26), 0.60, 0.24, boxstyle="round,pad=0.02,rounding_size=0.07", facecolor=c3, edgecolor="#ffffff", lw=2.2))
    # 4 Subnodos
    for sx, px, col in [(-0.72, -0.52, c1), (-0.32, -0.52, c4), (0.32, 0.52, c2), (0.72, 0.52, c4)]:
        ax.plot([px, sx], [-0.26, -0.58], color=col, lw=2.8)
        ax.add_patch(FancyBboxPatch((sx - 0.14, -0.82), 0.28, 0.24, boxstyle="round,pad=0.01,rounding_size=0.06", facecolor=col, edgecolor="#ffffff", lw=2.0))


def _draw_lab_flask_set(ax, pal):
    c1, c2, c3, c4 = pal["primario"], pal["secundario"], pal["acento"], pal["contraste"]
    # Matraz Erlenmeyer realista con vidrio translúcido, líquido y burbujas
    ax.add_patch(Polygon([(-0.66, -0.68), (0.04, -0.68), (-0.18, 0.18), (-0.44, 0.18)], facecolor="#cbd5e1", alpha=0.45, edgecolor="#ffffff", lw=2.6))
    ax.add_patch(Rectangle((-0.44, 0.18), 0.26, 0.42, facecolor="#e2e8f0", alpha=0.55, edgecolor="#ffffff", lw=2.2))
    ax.add_patch(Polygon([(-0.58, -0.62), (-0.04, -0.62), (-0.16, -0.18), (-0.46, -0.18)], facecolor=c2, edgecolor="#ffffff", lw=1.6))
    ax.add_patch(Circle((-0.34, -0.34), 0.055, facecolor="#ffffff", alpha=0.85))
    ax.add_patch(Circle((-0.24, -0.24), 0.04, facecolor=c3, alpha=0.9))
    # Gradilla con 3 tubos de ensayo realistas a la derecha
    ax.add_patch(FancyBboxPatch((0.18, -0.68), 0.66, 0.12, boxstyle="round,pad=0.01,rounding_size=0.03", facecolor="#334155", edgecolor="#e2e8f0", lw=1.8))
    for tx, col, lh in [(0.30, c1, 0.52), (0.50, c3, 0.68), (0.70, c4, 0.44)]:
        ax.add_patch(FancyBboxPatch((tx - 0.06, -0.56), 0.12, 0.92, boxstyle="round,pad=0.01,rounding_size=0.06", facecolor="#e2e8f0", alpha=0.4, edgecolor="#ffffff", lw=1.8))
        ax.add_patch(FancyBboxPatch((tx - 0.045, -0.54), 0.09, lh, boxstyle="round,pad=0.01,rounding_size=0.04", facecolor=col, edgecolor="none"))


def _draw_comparison_split(ax, pal):
    c1, c2, c3, c4 = pal["primario"], pal["secundario"], pal["acento"], pal["contraste"]
    # Dos tarjetas de contraste realistas frente a frente (Cuantitativo vs Cualitativo)
    ax.add_patch(FancyBboxPatch((-0.88, -0.58), 0.78, 1.16, boxstyle="round,pad=0.03,rounding_size=0.09", facecolor="#0f172a", edgecolor=c1, lw=3.0))
    ax.add_patch(Rectangle((-0.76, -0.40), 0.14, 0.34, facecolor=c1))
    ax.add_patch(Rectangle((-0.56, -0.40), 0.14, 0.58, facecolor=c3))
    ax.add_patch(Rectangle((-0.36, -0.40), 0.14, 0.78, facecolor=c2))
    ax.add_patch(FancyBboxPatch((0.10, -0.58), 0.78, 1.16, boxstyle="round,pad=0.03,rounding_size=0.09", facecolor="#0f172a", edgecolor=c4, lw=3.0))
    ax.add_patch(FancyBboxPatch((0.22, 0.08), 0.52, 0.34, boxstyle="round,pad=0.02,rounding_size=0.10", facecolor=c4, edgecolor="#ffffff", lw=1.8))
    ax.add_patch(FancyBboxPatch((0.26, -0.40), 0.50, 0.34, boxstyle="round,pad=0.02,rounding_size=0.10", facecolor=c2, edgecolor="#ffffff", lw=1.8))
    # Flecha doble de contraste al centro
    ax.add_patch(Circle((0.0, 0.0), 0.16, facecolor=c3, edgecolor="#ffffff", lw=2.4))
    ax.plot([-0.08, 0.08], [0.04, 0.04], color="#0f172a", lw=2.8)
    ax.plot([-0.08, 0.08], [-0.04, -0.04], color="#0f172a", lw=2.8)


def _draw_curriculum_compass(ax, pal):
    c1, c2, c3, c4 = pal["primario"], pal["secundario"], pal["acento"], pal["contraste"]
    # Brújula académica realista + 4 tarjetas de módulos del temario
    for ang, col in [(45, c1), (135, c2), (225, c3), (315, c4)]:
        rad = math.radians(ang)
        cx, cy = 0.62 * math.cos(rad), 0.58 * math.sin(rad)
        ax.plot([0, cx], [0, cy], color=col, lw=3.4)
        ax.add_patch(FancyBboxPatch((cx - 0.22, cy - 0.16), 0.44, 0.32, boxstyle="round,pad=0.02,rounding_size=0.07", facecolor=col, edgecolor="#ffffff", lw=2.0))
        ax.plot([cx - 0.12, cx + 0.12], [cy + 0.04, cy + 0.04], color="#ffffff", lw=2.6)
        ax.plot([cx - 0.12, cx + 0.06], [cy - 0.06, cy - 0.06], color="#e2e8f0", lw=2.0)
    # Brújula central metálica
    ax.add_patch(Circle((0, 0), 0.34, facecolor="#1e293b", edgecolor="#e2e8f0", lw=3.0))
    ax.add_patch(Polygon([(0, 0.24), (0.08, 0), (0, -0.04), (-0.08, 0)], facecolor=c3, edgecolor="#ffffff", lw=1.2))
    ax.add_patch(Polygon([(0, -0.24), (0.08, 0), (0, 0.04), (-0.08, 0)], facecolor=c1, edgecolor="#ffffff", lw=1.2))
    ax.add_patch(Circle((0, 0), 0.06, facecolor="#ffffff"))


def generar_objeto_realista_png(hero_id: str, pal: dict, assets_dir: str) -> str:
    """
    Genera y guarda un objeto ilustrado realista con sombreado 3D y transparencia
    alfa (RGBA PNG) específico para cada concepto de diapositiva.
    """
    if not HAS_MPL:
        return ""
    fname = f"py_real_{hero_id}_{pal['id']}.png"
    abs_path = os.path.join(assets_dir, fname)
    rel_path = f"Modelos_AR/python_assets/{fname}"

    try:
        fig, ax = _setup_canvas(size=(3.6, 3.6), dpi=110)
        if hero_id == "hero_microscopio_articulado":
            _draw_microscope(ax, pal)
        elif hero_id == "hero_lupa_evidencia_empirica":
            _draw_magnifying_evidence(ax, pal)
        elif hero_id == "hero_matriz_descomposicion_cognitiva":
            _draw_cognitive_brain_puzzle(ax, pal)
        elif hero_id == "hero_balanza_comparativa":
            _draw_balance_scale(ax, pal)
        elif hero_id == "hero_mesa_dialogo_cualitativo":
            _draw_qualitative_studio_mic(ax, pal)
        elif hero_id == "hero_grafica_barras_tendencia":
            _draw_quantitative_dashboard(ax, pal)
        elif hero_id == "hero_ciclo_metodo_cientifico":
            _draw_scientific_cycle(ax, pal)
        elif hero_id == "hero_piramide_deductiva_inductiva":
            _draw_deductive_funnel(ax, pal)
        elif hero_id == "hero_libro_academico_abierto":
            _draw_open_academic_book(ax, pal)
        elif hero_id == "hero_mecanismo_autocorreccion":
            _draw_autocorrection_gears(ax, pal)
        elif hero_id == "hero_triada_enfoques_3d":
            _draw_three_approaches_triad(ax, pal)
        elif hero_id == "hero_arbol_taxonomico_metodos":
            _draw_taxonomy_tree(ax, pal)
        elif hero_id == "hero_columnas_comparativas":
            _draw_comparison_split(ax, pal)
        elif hero_id == "hero_mapa_temario_modular":
            _draw_curriculum_compass(ax, pal)
        elif hero_id in ("hero_estacion_matraces_lab", "hero_acelerador_atomico_lab"):
            _draw_lab_flask_set(ax, pal)
        else:
            _draw_open_academic_book(ax, pal)

        _save_rgba_with_depth_shadow(fig, abs_path, size_px=(340, 340))
        return rel_path
    except Exception:
        return ""


def generar_modulo_realista_png(mod_id: str, pal: dict, assets_dir: str) -> str:
    """
    Mapea cada módulo temático de la Idea Principal a una ilustración realista
    RGBA de alta definición (240x240) para evitar figuras geométricas vagas.
    """
    mapa = {
        "mod_telescopio_observacion": "hero_microscopio_articulado",
        "mod_calibrador_medicion": "hero_grafica_barras_tendencia",
        "mod_tarjetas_dialogo_cualitativo": "hero_mesa_dialogo_cualitativo",
        "mod_grabadora_entrevista_cualitativa": "hero_mesa_dialogo_cualitativo",
        "mod_cubos_descomposicion_analitica": "hero_matriz_descomposicion_cognitiva",
        "mod_flujo_deductivo_inductivo": "hero_piramide_deductiva_inductiva",
        "mod_matraz_pipeta_tecnica": "hero_estacion_matraces_lab",
        "mod_puente_integracion_mixta": "hero_balanza_comparativa",
        "mod_tablero_verificacion_check": "hero_mecanismo_autocorreccion",
        "mod_pila_libros_fundamentos": "hero_libro_academico_abierto",
        "mod_brujula_ruta_temario": "hero_mapa_temario_modular",
        "mod_indice_temario_escalonado": "hero_mapa_temario_modular",
        "mod_reloj_ciclo_circular": "hero_ciclo_metodo_cientifico",
        "mod_carpeta_muestreo_datos": "hero_lupa_evidencia_empirica",
        "mod_red_categorias_emergentes": "hero_arbol_taxonomico_metodos",
        "mod_muestra_estadistica_matriz": "hero_grafica_barras_tendencia",
        "mod_engranaje_operativo": "hero_mecanismo_autocorreccion",
        "mod_prisma_sintesis_objetivo": "hero_triada_enfoques_3d",
    }
    hero_equiv = mapa.get(mod_id, "hero_libro_academico_abierto")
    return generar_objeto_realista_png(hero_equiv, pal, assets_dir)

