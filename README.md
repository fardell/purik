# Purik - Agente IA de Viajes & Telegram Mini App (TWA)

![Purik Travel Agent](https://img.shields.bg/badge/Telegram-Mini_App_SDK-26A5E4?style=for-the-badge&logo=telegram)
![React](https://img.shields.bg/badge/React-19-61DAFB?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.bg/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)
![Vite](https://img.shields.bg/badge/Vite-6-646CFF?style=for-the-badge&logo=vite)
![MapLibre](https://img.shields.bg/badge/PMTiles-Offline_Vector_Maps-009688?style=for-the-badge)

**Purik** es una aplicación y bot interactivo para **Telegram (Telegram Mini App)** diseñado para organizar viajes con un **Agente de Inteligencia Artificial**. Permite planificar itinerarios paso a paso, optimizar rutas diarias según cercanía geográfica y horarios, guardar mapas de manera 100% offline en formato **PMTiles**, y extraer lugares de recomendación desde enlaces de **TikTok**.

---

## 🚀 Características Principales

1. **Agente de IA Conversacional**:
   - Asistente interactivo en Telegram TWA para planificar itinerarios dinámicos por días.
   - Responde preguntas de destinos, presupuestos, actividades y recomendaciones gastronómicas.

2. **Analizador de TikToks de Viaje**:
   - Pega o reenvía cualquier enlace de TikTok de viajes.
   - La IA analiza el contenido, detecta nombres de restaurantes, hoteles, miradores y atracciones, extrayendo sus coordenadas geográficas y costo estimado.
   - Botón directo para agregar los lugares extraídos al mapa e itinerario optimizado.

3. **Mapas PMTiles Offline & Optimización de Rutas**:
   - Visualización de mapa vectorial adaptada a los temas Claro/Oscuro nativos de Telegram.
   - Algoritmo de optimización de rutas *Nearest Neighbor TSP* (Haversine Distance) para reducir traslados y planificar el día más efectivo en tiempo y espacio.
   - Cache offline en **IndexedDB** para consultar los mapas y el plan de viaje sin necesidad de conexión a internet durante el trayecto.

4. **Integración Nativa Telegram WebApp SDK (`@twa-dev/sdk`)**:
   - Soporte para `Telegram.WebApp`, `HapticFeedback` en interacciones clave, `MainButton`, y sincronización de esquema de colores (`colorScheme`).

---

## 🛠️ Instalación y Uso Local

```bash
# 1. Clonar el repositorio
git clone https://github.com/jacksonnarvaezmina/purik.git
cd purik

# 2. Instalar dependencias
npm install

# 3. Iniciar el servidor de desarrollo
npm run dev

# 4. Compilar para producción
npm run build
```

---

## 🗂️ Estructura del Proyecto

```text
purik/
├── src/
│   ├── components/
│   │   ├── AgentChat.tsx       # Asistente de IA conversacional
│   │   ├── MapView.tsx         # Mapa interactivo PMTiles y rutas
│   │   ├── TikTokAnalyzer.tsx  # Extractor de lugares desde videos de TikTok
│   │   └── ItineraryView.tsx   # Timeline por días y presupuestos
│   ├── services/
│   │   ├── aiAgentService.ts   # Generación de itinerarios con IA
│   │   └── tiktokService.ts    # Procesamiento y parsing de URLs de TikTok
│   ├── utils/
│   │   ├── routeOptimizer.ts   # Algoritmo TSP & distancia Haversine
│   │   ├── offlineStore.ts     # Gestión de IndexedDB para guardado offline
│   │   └── telegramSdk.ts      # Wrapper seguro para @twa-dev/sdk
│   ├── types/
│   │   └── index.ts            # Definición de tipos TypeScript
│   ├── App.tsx                 # Contenedor principal con Telegram Nav Dock
│   └── index.css               # Estilos globales y variables de tema Telegram
└── package.json
```

---

## 📄 Licencia

MIT License © 2026 Purik Travel Team.
