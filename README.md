# Dashboard Megalimentos v2.1

Dashboard multi-marca de marketing digital para Megalimentos. Alimentado desde Google Sheets, deployable en Vercel.

## 🚀 Setup rápido (3 pasos)

### 1. Clonar e instalar
```bash
git clone <tu-repo>
cd dashboard-megaalimentos-v2
npm install
```

### 2. Configurar Google Sheet
1. Crea un Google Sheet en blanco
2. Abre el editor de Apps Script: `Extensiones → Apps Script`
3. Pega el contenido de `SetupSheet.gs` (ver archivo adjunto)
4. Ejecuta la función `setupDashboard()` una sola vez
5. Comparte el Sheet: `Compartir → Cualquier persona con el enlace → Lector`
6. Copia el ID del Sheet desde la URL

### 3. Configurar variable de entorno
```bash
cp .env.example .env
# Edita .env y pon tu VITE_SHEET_ID
```

### 4. Ejecutar
```bash
npm run dev       # Desarrollo local
npm run build     # Build producción
```

---

## 🌐 Deploy en Vercel

1. Sube tu código a GitHub
2. Importa el repo en [vercel.com](https://vercel.com)
3. En **Environment Variables** agrega: `VITE_SHEET_ID = tu_id_del_sheet`
4. Deploy automático (Vercel detecta Vite)

---

## 📊 Estructura del Google Sheet

El Sheet debe tener estas hojas (el script `SetupSheet.gs` las crea automáticamente):

| Hoja                  | Propósito                                         |
|-----------------------|---------------------------------------------------|
| `_CONFIG`             | Datos generales de la empresa                     |
| `_MARCAS`             | Catálogo de marcas (IDs, colores, logos)          |
| `Facebook`            | Métricas mensuales de Facebook                    |
| `Instagram`           | Métricas mensuales de Instagram                   |
| `TikTok`              | Métricas mensuales de TikTok                      |
| `GoogleAds`           | Google Ads con objetivos Video/Display            |
| `GoogleAds_Ciudades`  | Desglose por ciudad                               |
| `GoogleAds_Keywords`  | Keywords performance                              |
| `Campañas`            | **Campañas con nombre completo** (clave)          |
| `TopPosts`            | Posts destacados con embeds                       |
| `Sentiment`           | Análisis de sentimiento                           |
| `Sentiment_Capturas`  | Carrusel de comentarios                           |
| `Competencia`         | Benchmark competitivo                             |
| `Hallazgos`           | Insights y logros del mes                         |
| `Observaciones`       | Notas por sección                                 |
| `Proyecciones`        | Metas vs reales vs proyecciones                   |

---

## 🎯 Cómo llenar la hoja "Campañas" (lo más importante)

El sistema extrae TODO del nombre de campaña (columna `nombre_campana`):

### Ejemplos correctos
```
"Mundial - Alcance FB"        → Mundial + Alcance + Facebook
"Pal Norte Thruplays IG"      → Pal Norte + Thruplays + Instagram
"Interacción Mensual FB"      → Mensual + Interacción + Facebook
"Views - TikTok"              → Mensual + Views + TikTok
"Video Google Ads"            → Mensual + Video + Google Ads
```

### Reglas de detección
- **Bucket**: Si el nombre incluye "Mundial" o "Pal Norte" → se clasifica en esa campaña. Sino → "Mensual".
- **Plataforma**: Detecta "FB", "Facebook", "IG", "Instagram", "TikTok", "Google" en el nombre.
- **Objetivo**: Detecta "Alcance", "Thruplays", "Interacción", "Likes", "Visitas al perfil", "Views", "Video", "Display".

---

## 🎨 Características

- **Filtro Mensual / Mundial / Pal Norte** — toggle que recalcula KPIs automáticamente
- **Gráficas** con valores siempre visibles, toggle Lineal/Log, expandir a modal
- **Google Ads** con objetivos Video (Visualizaciones + VTR) y Display (Impresiones Visibles)
- **Top Posts** acepta cualquier embed HTML o URL pública
- **Sentiment** con carrusel de comentarios destacados
- **Proyecciones** con comparativa de metas vs reales
- **Feature flags por marca** — Pacific Mix no muestra Google Ads
- **3 marcas** con temas personalizados: La Botanera, Chamoy Mega, Pacific Mix

---

## 📁 Estructura del código

```
src/
├── App.jsx                          # Router
├── main.jsx                         # Entry point
├── index.css                        # Tailwind + estilos globales
├── pages/
│   ├── BrandSelector.jsx            # Selector de marca
│   └── Dashboard.jsx                # Layout principal
├── hooks/
│   ├── useSheetData.js              # Fetch + normalización del Sheet
│   └── useCountUp.js                # Animación de contadores
├── components/
│   ├── layout/
│   │   ├── Header.jsx               # Header con selector de mes
│   │   └── Sidebar.jsx              # Nav con feature flags
│   ├── sections/
│   │   ├── Overview.jsx             # Resumen ejecutivo
│   │   ├── SocialSection.jsx        # Facebook / Instagram
│   │   ├── TikTokSection.jsx        # TikTok
│   │   ├── GoogleAdsSection.jsx     # Google Ads
│   │   ├── SentimentSection.jsx     # Sentimiento + carrusel
│   │   ├── CompetenciaSection.jsx   # Competencia
│   │   ├── HallazgosSection.jsx     # Hallazgos
│   │   └── ProyeccionesSection.jsx  # Proyecciones
│   └── ui/
│       ├── Charts.jsx               # Gráficas con log scale + expand
│       ├── KPICard.jsx              # Cards de KPI con animación
│       ├── DataTable.jsx            # Tablas
│       ├── PostCard.jsx             # Top posts con embeds
│       ├── CampaignToggle.jsx       # Toggle Mensual/Mundial/Pal Norte
│       ├── SentimentGauge.jsx       # Gauge de sentimiento
│       ├── SectionHeader.jsx        # Headers de sección
│       └── ObservacionesCard.jsx    # Cards de observación
└── utils/
    ├── campaigns.js                 # Clasificación de campañas
    ├── sheetConfig.js               # Mapeo de campos
    ├── sheetDataParser.js           # Parser robusto
    ├── format.js                    # Formatters (números, fechas)
    └── urls.js                      # URLs, embeds, imágenes
```

---

## 🛠️ Stack técnico

- **React 18** + **Vite 5**
- **TailwindCSS 3**
- **React Router 6**
- **Recharts** (gráficas)
- **Framer Motion** (animaciones)
- **PapaParse** (CSV parsing)
- **Lucide React** (iconos)

---

## 📝 Formatos de datos esperados

### Fechas
Usa **siempre** `YYYY-MM` o `YYYY-MM-DD`:
```
✅ 2026-03
✅ 2026-03-01
❌ 03/2026
❌ Marzo 2026
```

### Marcas
```
✅ botanera
✅ chamoy
✅ pacific
```
(El código acepta también "La Botanera", "Chamoy Mega", "Pacific Mix", etc.)

### Google Ads tipo_objetivo
```
✅ Video
✅ Display
❌ YouTube
❌ Search
```

---

## 🐛 Troubleshooting

### No se ven mis datos
1. Verifica que el Sheet sea público
2. Verifica que `VITE_SHEET_ID` sea correcto
3. Verifica formato de fechas (`YYYY-MM`)
4. En Vercel, haz Redeploy después de cambiar variables

### Las campañas no se clasifican
- Asegúrate de que `nombre_campana` incluya claramente las palabras clave
- Revisa la [documentación de clasificación](#cómo-llenar-la-hoja-campañas-lo-más-importante)

### Google Ads vacío
- Verifica que `tipo_objetivo` sea exactamente `"Video"` o `"Display"`
- Pacific Mix no muestra Google Ads (feature flag intencional)

---

## 📄 Licencia

Uso interno de Megalimentos. © 2026.
