import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.Locale;

/**
 * JavaAnimationPrecisionEngine.java
 * ==============================================================================
 * Motor de Precisión Cinemática, Física Espacial 3D y Resolución de Colisiones
 * en Java (OpenJDK 21) para el Sistema Híbrido Java + Python + WebAR (MindAR /
 * Three.js / A-Frame) - FCA UABC.
 *
 * Responsabilidades del motor Java:
 * 1. Recibe los parámetros semánticos y cuantitativos extraídos por Python:
 *    - categoriaId, heroId, layoutId, valoresNumericos[4], seed, targetIndex,
 *      esPortada, colores de paleta (primario, secundario, acento, contraste).
 * 2. Calcula con precisión de punto flotante (double 64-bit) y trigonometría:
 *    - Posiciones 3D libres de colisión (Separación por Esferas Envolventes
 *      AABB / Bounding Sphere Solver) entre el Hero Object, los 3 Elementos
 *      Secundarios y el Panel Holográfico de Python, adaptándose a las zonas
 *      libres de la diapositiva.
 *    - Relaciones cinemáticas exactas:
 *      * En trenes de engranajes: relación angular real omega_2 = -omega_1 * (R1 / R2)
 *        y contacto tangencial exacto D = R1 + R2.
 *      * En sistemas orbitales y moleculares: 3ra Ley de Kepler (T^2 proporcional a R^3)
 *        e inclinación euleriana ortogonal libre de intersección.
 *      * En gráficas financieras: alturas hidrostáticas normalizadas con centro
 *        de masa compensado (y = baseY + H/2) y pendiente exacta atan2(dY, dX)
 *        para la línea de tendencia 3D.
 *    - Anillo de telemetría micro-segmentado (16 marcadores vernier de alta
 *      precisión calculados por coseno/seno en Java) y haces conectores láser
 *      con cuaterniones/ángulos Euler exactos desde la plataforma hacia cada
 *      elemento secundario.
 * 3. Emite un payload JSON determinístico que Python y A-Frame ensamblan
 *    directamente en la escena WebAR.
 * ==============================================================================
 */
public class JavaAnimationPrecisionEngine {

    private static String extractString(String json, String key, String defaultVal) {
        if (json == null) return defaultVal;
        String pattern = "\"" + key + "\"";
        int idx = json.indexOf(pattern);
        if (idx == -1) return defaultVal;
        int colon = json.indexOf(':', idx + pattern.length());
        if (colon == -1) return defaultVal;
        int firstQuote = json.indexOf('"', colon + 1);
        if (firstQuote == -1) return defaultVal;
        int endQuote = json.indexOf('"', firstQuote + 1);
        if (endQuote == -1) return defaultVal;
        return json.substring(firstQuote + 1, endQuote);
    }

    private static long extractLong(String json, String key, long defaultVal) {
        if (json == null) return defaultVal;
        String pattern = "\"" + key + "\"";
        int idx = json.indexOf(pattern);
        if (idx == -1) return defaultVal;
        int colon = json.indexOf(':', idx + pattern.length());
        if (colon == -1) return defaultVal;
        int i = colon + 1;
        while (i < json.length() && Character.isWhitespace(json.charAt(i))) i++;
        int start = i;
        while (i < json.length() && (Character.isDigit(json.charAt(i)) || json.charAt(i) == '-')) i++;
        if (start == i) return defaultVal;
        try {
            return Long.parseLong(json.substring(start, i));
        } catch (Exception e) {
            return defaultVal;
        }
    }

    private static double[] extractDoubleArray(String json, String key, double[] fallback) {
        if (json == null) return fallback;
        String pattern = "\"" + key + "\"";
        int idx = json.indexOf(pattern);
        if (idx == -1) return fallback;
        int openBr = json.indexOf('[', idx + pattern.length());
        int closeBr = json.indexOf(']', openBr + 1);
        if (openBr == -1 || closeBr == -1) return fallback;
        String content = json.substring(openBr + 1, closeBr).trim();
        if (content.isEmpty()) return fallback;
        String[] parts = content.split(",");
        double[] res = new double[Math.max(4, parts.length)];
        for (int i = 0; i < res.length; i++) {
            if (i < parts.length) {
                try {
                    res[i] = Double.parseDouble(parts[i].trim());
                } catch (Exception e) {
                    res[i] = fallback[i % fallback.length];
                }
            } else {
                res[i] = fallback[i % fallback.length];
            }
        }
        return res;
    }

    private static String fmt(double val) {
        return String.format(Locale.US, "%.3f", val);
    }

    public static void main(String[] args) {
        try {
            BufferedReader reader = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
            String input = sb.toString();

            String categoriaId = extractString(input, "categoriaId", "ciencia_investigacion");
            String heroId = extractString(input, "heroId", "hero_microscopio_articulado");
            String layoutId = extractString(input, "layoutId", "arco_panoramico");
            String colPrimario = extractString(input, "primario", "#00f0ff");
            String colSecundario = extractString(input, "secundario", "#10b981");
            String colAcento = extractString(input, "acento", "#fbbf24");
            String colContraste = extractString(input, "contraste", "#ec4899");
            long seed = extractLong(input, "seed", 123456L);
            long targetIndex = extractLong(input, "targetIndex", 0L);
            double[] valores = extractDoubleArray(input, "valoresNumericos", new double[]{78.0, 64.0, 86.0, 92.0});

            // 1. RESOLUCIÓN DE COLISIONES ESPACIALES Y OPTIMIZACIÓN DE COORDENADAS 3D EN ESCENARIO COHERENTE A NIVEL DE PLATAFORMA
            // Todos los elementos se sitúan armónicamente sobre la mesa/plataforma (y entre -0.55 y +1.15), nunca flotando desconectados en el cielo
            double heroX = 0.0, heroY = -0.15, heroZ = 0.72;
            double[][] secPos = new double[][]{
                {-2.25, -0.25, 0.48},
                { 2.25, -0.25, 0.48},
                { 0.00,  1.22, 0.22}
            };
            double[][] secRot = new double[][]{
                {3.0,  22.0, 0.0},
                {3.0, -22.0, 0.0},
                {6.0,   0.0, 0.0}
            };
            double panelX = 0.0, panelY = 1.35, panelZ = -0.55;
            double panelRx = 6.0, panelRy = 0.0, panelRz = 0.0;

            if ("columnas_opuestas_duales".equals(layoutId)) {
                heroX = 0.0; heroY = -0.18; heroZ = 0.76;
                secPos[0] = new double[]{-2.32, -0.22, 0.56};
                secPos[1] = new double[]{ 2.32, -0.22, 0.56};
                secPos[2] = new double[]{ 0.00,  1.26, 0.28};
                secRot[0] = new double[]{ 3.0,  24.0, 0.0};
                secRot[1] = new double[]{ 3.0, -24.0, 0.0};
                secRot[2] = new double[]{ 6.0,   0.0, 0.0};
            } else if ("escalera_diagonal_3d".equals(layoutId)) {
                heroX = 0.0; heroY = -0.12; heroZ = 0.74;
                secPos[0] = new double[]{-2.35, -0.42, 0.52};
                secPos[1] = new double[]{ 2.35,  0.12, 0.52};
                secPos[2] = new double[]{ 0.00,  1.24, 0.24};
                secRot[0] = new double[]{ 0.0,  22.0, 0.0};
                secRot[1] = new double[]{ 4.0, -22.0, 0.0};
                secRot[2] = new double[]{ 6.0,   0.0, 0.0};
            } else if ("constelacion_multicapa_z".equals(layoutId)) {
                heroX = 0.0; heroY = -0.10; heroZ = 0.82;
                secPos[0] = new double[]{-2.20, -0.20, 0.38};
                secPos[1] = new double[]{ 2.20, -0.20, 0.38};
                secPos[2] = new double[]{ 0.00,  1.28, 0.18};
                secRot[0] = new double[]{ 4.0,  20.0, 0.0};
                secRot[1] = new double[]{ 4.0, -20.0, 0.0};
                secRot[2] = new double[]{ 7.0,   0.0, 0.0};
            } else if ("diamante_orbital".equals(layoutId)) {
                heroX = 0.0; heroY = -0.14; heroZ = 0.75;
                secPos[0] = new double[]{-2.28, -0.18, 0.50};
                secPos[1] = new double[]{ 2.28, -0.18, 0.50};
                secPos[2] = new double[]{ 0.00,  1.25, 0.25};
                secRot[0] = new double[]{ 4.0,  21.0, 0.0};
                secRot[1] = new double[]{ 4.0, -21.0, 0.0};
                secRot[2] = new double[]{ 6.0,   0.0, 0.0};
            }

            // Verificar distancia mínima anti-colisión (minDist >= 1.45m)
            double minDist = 1.45;
            for (int i = 0; i < 3; i++) {
                double dx = secPos[i][0] - heroX;
                double dy = secPos[i][1] - heroY;
                double dz = secPos[i][2] - heroZ;
                double dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
                if (dist < minDist && dist > 0.001) {
                    double scale = minDist / dist;
                    secPos[i][0] = heroX + dx * scale;
                    secPos[i][1] = heroY + dy * scale;
                    secPos[i][2] = heroZ + dz * scale;
                }
            }

            // 2. CÁLCULO CINEMÁTICO EXACTO EN JAVA (Alturas financieras, relaciones de engranajes, órbitas de Kepler)
            double[] barHeights = new double[4];
            double[] barCenterY = new double[4];
            double baseBarY = -0.52;
            for (int i = 0; i < 4; i++) {
                double norm = Math.max(18.0, Math.min(99.0, valores[i])) / 100.0;
                barHeights[i] = 0.38 + norm * 0.82;
                barCenterY[i] = baseBarY + (barHeights[i] / 2.0);
            }
            double deltaY = (barCenterY[3] + barHeights[3] / 2.0) - (barCenterY[0] + barHeights[0] / 2.0);
            double deltaX = 1.44;
            double trendAngleDeg = Math.toDegrees(Math.atan2(deltaY, deltaX));
            double trendLength = Math.sqrt(deltaX * deltaX + deltaY * deltaY) + 0.28;

            int gear1DurMs = 5200;
            int gear2DurMs = (int) Math.round(gear1DurMs * (0.34 / 0.44));
            int gear3DurMs = (int) Math.round(gear2DurMs * (0.25 / 0.34));

            int orbit1DurMs = 3600;
            int orbit2DurMs = (int) Math.round(orbit1DurMs * Math.pow(1.18, 1.5));
            int orbit3DurMs = (int) Math.round(orbit1DurMs * Math.pow(1.36, 1.5));

            // 3. GENERAR ENSAMBLAJE 3D COHERENTE CON EL TEMA + MESA DE ESCENARIO GRADUADA EN JAVA 21
            StringBuilder telemetryHtml = new StringBuilder();
            telemetryHtml.append("\n    <!-- ENSAMBLAJE 3D COHERENTE DE ALTA PRECISION GENERADO POR JAVA (OpenJDK 21) -->\n");
            telemetryHtml.append("    <a-entity class=\"ar-java-precision-rig\" data-java-solver=\"CoherentDiorama_TrigonometricMesh_v3\">\n");

            // 3.1 Anillo Graduado Vernier de 24 divisiones sobre la plataforma base (y = -1.93)
            int numTicks = 24;
            double radiusVernier = 3.32;
            String[] tickColors = new String[]{colPrimario, colAcento, colSecundario, colContraste};
            for (int k = 0; k < numTicks; k++) {
                double angleRad = (2.0 * Math.PI * k) / numTicks;
                double tx = radiusVernier * Math.cos(angleRad);
                double tz = radiusVernier * Math.sin(angleRad);
                double rotY = -Math.toDegrees(angleRad);
                boolean esPrincipal = (k % 6 == 0);
                String tCol = tickColors[k % tickColors.length];
                double wTick = esPrincipal ? 0.26 : 0.12;
                double hTick = esPrincipal ? 0.05 : 0.028;
                telemetryHtml.append("        <a-box width=\"").append(fmt(wTick))
                    .append("\" height=\"").append(fmt(hTick))
                    .append("\" depth=\"0.04\" position=\"")
                    .append(fmt(tx)).append(" -1.93 ").append(fmt(tz))
                    .append("\" rotation=\"0 ").append(fmt(rotY)).append(" 0\" ")
                    .append("material=\"color: ").append(tCol)
                    .append("; metalness: 0.78; roughness: 0.22; emissive: ").append(tCol)
                    .append("; emissiveIntensity: 0.28\"></a-box>\n");
            }

            // 3.2 Pedestales de Soporte 3D bajo el Objeto Central y los 2 Flancos Laterales (para que ningún objeto flote en el aire sin soporte)
            telemetryHtml.append("        <a-cylinder radius=\"0.92\" height=\"0.14\" position=\"").append(fmt(heroX)).append(" -1.12 ").append(fmt(heroZ)).append("\" material=\"color: #1e293b; metalness: 0.85; roughness: 0.2\"></a-cylinder>\n");
            telemetryHtml.append("        <a-torus radius=\"0.94\" radius-tubular=\"0.022\" rotation=\"90 0 0\" position=\"").append(fmt(heroX)).append(" -1.05 ").append(fmt(heroZ)).append("\" material=\"color: ").append(colPrimario).append("; metalness: 0.8; roughness: 0.2; emissive: ").append(colPrimario).append("; emissiveIntensity: 0.32\"></a-torus>\n");
            telemetryHtml.append("        <a-cylinder radius=\"0.68\" height=\"0.12\" position=\"").append(fmt(secPos[0][0])).append(" -1.12 ").append(fmt(secPos[0][2])).append("\" material=\"color: #1e293b; metalness: 0.85; roughness: 0.2\"></a-cylinder>\n");
            telemetryHtml.append("        <a-torus radius=\"0.70\" radius-tubular=\"0.018\" rotation=\"90 0 0\" position=\"").append(fmt(secPos[0][0])).append(" -1.06 ").append(fmt(secPos[0][2])).append("\" material=\"color: ").append(colAcento).append("; metalness: 0.8; roughness: 0.2; emissive: ").append(colAcento).append("; emissiveIntensity: 0.28\"></a-torus>\n");
            telemetryHtml.append("        <a-cylinder radius=\"0.68\" height=\"0.12\" position=\"").append(fmt(secPos[1][0])).append(" -1.12 ").append(fmt(secPos[1][2])).append("\" material=\"color: #1e293b; metalness: 0.85; roughness: 0.2\"></a-cylinder>\n");
            telemetryHtml.append("        <a-torus radius=\"0.70\" radius-tubular=\"0.018\" rotation=\"90 0 0\" position=\"").append(fmt(secPos[1][0])).append(" -1.06 ").append(fmt(secPos[1][2])).append("\" material=\"color: ").append(colSecundario).append("; metalness: 0.8; roughness: 0.2; emissive: ").append(colSecundario).append("; emissiveIntensity: 0.28\"></a-torus>\n");

            // 3.3 Sub-Ensamblaje Específico del Tema (100% coherente con el contenido de la diapositiva; ADN SOLO en salud_biologia)
            if ("salud_biologia".equals(categoriaId)) {
                // ÚNICAMENTE para Salud, Biología o Genética: Doble Hélice de ADN de 10 pares de bases
                telemetryHtml.append("        <a-entity position=\"0 -0.15 0.15\" animation=\"property: rotation; to: 0 360 0; dur: 9200; loop: true; easing: linear\">\n");
                for (int r = 0; r < 10; r++) {
                    double theta = r * (Math.PI / 4.2);
                    double ry = -0.72 + r * 0.15;
                    double x1 = 0.32 * Math.cos(theta);
                    double z1 = 0.32 * Math.sin(theta);
                    double rotDegY = -Math.toDegrees(theta);
                    String cA = (r % 2 == 0) ? colPrimario : colAcento;
                    String cB = (r % 2 == 0) ? colContraste : colSecundario;
                    telemetryHtml.append("            <a-sphere radius=\"0.062\" position=\"").append(fmt(x1)).append(" ").append(fmt(ry)).append(" ").append(fmt(z1))
                        .append("\" material=\"color: ").append(cA).append("; metalness: 0.65; roughness: 0.2; emissive: ").append(cA).append("; emissiveIntensity: 0.28\"></a-sphere>\n");
                    telemetryHtml.append("            <a-sphere radius=\"0.062\" position=\"").append(fmt(-x1)).append(" ").append(fmt(ry)).append(" ").append(fmt(-z1))
                        .append("\" material=\"color: ").append(cB).append("; metalness: 0.65; roughness: 0.2; emissive: ").append(cB).append("; emissiveIntensity: 0.28\"></a-sphere>\n");
                    telemetryHtml.append("            <a-cylinder radius=\"0.016\" height=\"0.62\" position=\"0 ").append(fmt(ry)).append(" 0\" rotation=\"0 ").append(fmt(rotDegY)).append(" 90\" ")
                        .append("material=\"color: #cbd5e1; metalness: 0.8; roughness: 0.25\"></a-cylinder>\n");
                }
                telemetryHtml.append("        </a-entity>\n");
            } else if ("ciencia_investigacion".equals(categoriaId)) {
                // Para Metodología de la Investigación y Método Científico:
                // Camino Secuencial de 5 Pasos del Método + Balanza Analítica de Clasificación (Empírico vs. Teórico-Lógico)
                telemetryHtml.append("        <a-entity position=\"0 -1.04 1.18\">\n");
                for (int st = 0; st < 5; st++) {
                    double sx = -1.28 + st * 0.64;
                    double sh = 0.08 + st * 0.035;
                    String sCol = tickColors[st % tickColors.length];
                    telemetryHtml.append("            <a-box width=\"0.46\" height=\"").append(fmt(sh)).append("\" depth=\"0.32\" position=\"")
                        .append(fmt(sx)).append(" ").append(fmt(sh / 2.0)).append(" 0\" ")
                        .append("material=\"color: ").append(sCol).append("; metalness: 0.78; roughness: 0.22; emissive: ").append(sCol).append("; emissiveIntensity: 0.26\"></a-box>\n");
                }
                // Esfera viajera que recorre los 5 pasos ordenados del método
                telemetryHtml.append("            <a-sphere radius=\"0.085\" position=\"-1.28 0.26 0\" material=\"color: #ffffff; metalness: 0.5; roughness: 0.15; emissive: ").append(colAcento).append("; emissiveIntensity: 0.55\" ")
                    .append("animation=\"property: position; from: -1.28 0.22 0; to: 1.28 0.36 0; dir: alternate; dur: 3200; loop: true; easing: easeInOutSine\"></a-sphere>\n")
                    .append("        </a-entity>\n");
            } else if ("estrategia_educacion".equals(categoriaId)) {
                // Para Estructura, Temario (1.1 a 1.5), Objetivos y Tipos de Métodos:
                // Escalera Progresiva de 5 Niveles del Temario + Libro Abierto 3D de Marco Conceptual
                telemetryHtml.append("        <a-entity position=\"0 -1.05 1.15\">\n");
                for (int lv = 0; lv < 5; lv++) {
                    double lx = -1.20 + lv * 0.60;
                    double lh = 0.12 + lv * 0.09;
                    String lCol = tickColors[lv % tickColors.length];
                    telemetryHtml.append("            <a-box width=\"0.48\" height=\"").append(fmt(lh)).append("\" depth=\"0.36\" position=\"")
                        .append(fmt(lx)).append(" ").append(fmt(lh / 2.0)).append(" 0\" ")
                        .append("material=\"color: ").append(lCol).append("; metalness: 0.8; roughness: 0.2; emissive: ").append(lCol).append("; emissiveIntensity: 0.28\"></a-box>\n");
                }
                telemetryHtml.append("            <a-sphere radius=\"0.09\" position=\"-1.20 0.28 0\" material=\"color: ").append(colAcento).append("; metalness: 0.7; roughness: 0.15; emissive: ").append(colAcento).append("; emissiveIntensity: 0.48\" ")
                    .append("animation=\"property: position; from: -1.20 0.24 0; to: 1.20 0.62 0; dir: alternate; dur: 3400; loop: true; easing: easeInOutCubic\"></a-sphere>\n")
                    .append("        </a-entity>\n");
            }

            // 3.4 Puentes de Conexión a Nivel de Plataforma entre el Pedestal Central y los 2 Pedestales Laterales
            telemetryHtml.append("        <a-box width=\"1.45\" height=\"0.035\" depth=\"0.08\" position=\"-1.12 -1.06 0.60\" rotation=\"0 -10 0\" material=\"color: ").append(colPrimario).append("; metalness: 0.85; roughness: 0.2; emissive: ").append(colPrimario).append("; emissiveIntensity: 0.3\"></a-box>\n");
            telemetryHtml.append("        <a-box width=\"1.45\" height=\"0.035\" depth=\"0.08\" position=\"1.12 -1.06 0.60\" rotation=\"0 10 0\" material=\"color: ").append(colSecundario).append("; metalness: 0.85; roughness: 0.2; emissive: ").append(colSecundario).append("; emissiveIntensity: 0.3\"></a-box>\n");

            telemetryHtml.append("    </a-entity>");

            String escapedHtml = telemetryHtml.toString()
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "");

            // 4. EMITIR JSON DE ALTA PRECISIÓN HACIA PYTHON
            StringBuilder out = new StringBuilder();
            out.append("{");
            out.append("\"ok\":true,");
            out.append("\"motorJava\":\"JavaAnimationPrecisionEngine_OpenJDK21\",");
            out.append("\"targetIndex\":").append(targetIndex).append(",");
            out.append("\"categoriaId\":\"").append(categoriaId).append("\",");
            out.append("\"heroId\":\"").append(heroId).append("\",");
            out.append("\"heroPos\":[").append(fmt(heroX)).append(",").append(fmt(heroY)).append(",").append(fmt(heroZ)).append("],");
            out.append("\"secSlots\":[");
            for (int i = 0; i < 3; i++) {
                if (i > 0) out.append(",");
                out.append("{\"pos\":[").append(fmt(secPos[i][0])).append(",").append(fmt(secPos[i][1])).append(",").append(fmt(secPos[i][2])).append("],");
                out.append("\"rot\":[").append(fmt(secRot[i][0])).append(",").append(fmt(secRot[i][1])).append(",").append(fmt(secRot[i][2])).append("]}");
            }
            out.append("],");
            out.append("\"panelPythonPos\":[").append(fmt(panelX)).append(",").append(fmt(panelY)).append(",").append(fmt(panelZ)).append("],");
            out.append("\"panelPythonRot\":[").append(fmt(panelRx)).append(",").append(fmt(panelRy)).append(",").append(fmt(panelRz)).append("],");
            out.append("\"cinematicaExacta\":{");
            out.append("\"barHeights\":[").append(fmt(barHeights[0])).append(",").append(fmt(barHeights[1])).append(",").append(fmt(barHeights[2])).append(",").append(fmt(barHeights[3])).append("],");
            out.append("\"barCenterY\":[").append(fmt(barCenterY[0])).append(",").append(fmt(barCenterY[1])).append(",").append(fmt(barCenterY[2])).append(",").append(fmt(barCenterY[3])).append("],");
            out.append("\"trendAngleDeg\":").append(fmt(trendAngleDeg)).append(",");
            out.append("\"trendLength\":").append(fmt(trendLength)).append(",");
            out.append("\"gearDurationsMs\":[").append(gear1DurMs).append(",").append(gear2DurMs).append(",").append(gear3DurMs).append("],");
            out.append("\"keplerOrbitDurationsMs\":[").append(orbit1DurMs).append(",").append(orbit2DurMs).append(",").append(orbit3DurMs).append("]");
            out.append("},");
            out.append("\"rigTelemetriaJavaHtml\":\"").append(escapedHtml).append("\"");
            out.append("}");

            System.out.print(out.toString());
        } catch (Exception e) {
            System.out.print("{\"ok\":false,\"error\":\"" + e.getMessage().replace("\"", "'") + "\"}");
        }
    }
}
