# RPA Bot Electron - Configuración de Desarrollo

## Instalación

```bash
npm install
```

## Desarrollo

Para ejecutar la aplicación en modo de desarrollo:

```bash
npm run dev
```

Este comando inicia automáticamente:
- React Dev Server en http://localhost:3000
- Electron con hot reload

## Build

Para compilar la aplicación:

```bash
npm run build
```

Para ejecutar la aplicación compilada:

```bash
npm start
```

## Estructura del Proyecto

```
rpa-bot-backend/
├── public/
│   ├── main.js          # Proceso principal de Electron
│   ├── preload.js       # Bridge de seguridad IPC
│   └── index.html       # HTML base
├── src/
│   ├── index.jsx        # Punto de entrada React
│   ├── index.css        # Estilos globales (Tailwind)
│   ├── App.jsx          # Router y layout base
│   ├── Settings.jsx     # Pantalla de configuración
│   └── Workflow.jsx     # Pantalla de flujo de trabajo
├── package.json
├── tailwind.config.js   # Configuración de Tailwind
├── postcss.config.js    # Configuración de PostCSS
└── .env.local           # Variables de entorno
```

## Características

- ✅ Electron + React 18
- ✅ React Router v6 para navegación
- ✅ Tailwind CSS para estilos
- ✅ IPC seguro con contextBridge
- ✅ electron-store para persistencia
- ✅ Axios para HTTP requests
- ✅ Drag & Drop de archivos
- ✅ Manejo de estados completo

## Requisitos

- Node.js >= 16.x
- npm >= 8.x

## Notas de Seguridad

- El preload.js usa `contextBridge` para exponer métodos de forma segura
- No se usa `nodeIntegration` (deshabilitado)
- Se usa `contextIsolation: true` para máxima seguridad
- Se usa `sandbox: true` en el renderer process

## API IPC Disponible

### window.electron.saveConfig(config)
Guarda la configuración (URLs de Make.com y Power Automate)

### window.electron.getConfig()
Obtiene la configuración guardada

### window.electron.sendPdfToMake(filePath)
Envía un PDF a Make.com y obtiene los datos extraídos

### window.electron.sendToPowerAutomate(validatedData)
Envía los datos validados a Power Automate

### window.electron.readFile(filePath)
Lee información del archivo

## Flujo de Trabajo

1. **Configuración**: El usuario configura las URLs de Make.com y Power Automate
2. **Upload**: Se carga un archivo PDF (drag & drop o selección)
3. **Make Processing**: El PDF se envía a Make.com que extrae datos
4. **Validación**: El usuario valida y edita los datos extraídos
5. **Power Automate**: Los datos se envían a Power Automate
6. **Resultado**: Se muestra éxito o error

## Troubleshooting

### "URL de Make.com no configurada"
- Ve a la pantalla de Configuración y agrega la URL del webhook de Make.com

### "Error al leer archivo"
- Asegúrate de seleccionar un archivo PDF válido

### CORS Error
- Asegúrate de que las URLs de Make.com y Power Automate aceptan peticiones POST

## Licencia

ISC
