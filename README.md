# Talkie · Guía interactiva del BAJETON BJ-9000

Talkie es un simulador web en español para aprender a manejar el walkie-talkie BAJETON BJ-9000. Al pulsar un control, la pantalla virtual muestra el cambio y el panel lateral explica qué hace. Las prácticas guiadas marcan en amarillo el siguiente botón.

![Simulador Talkie con la tecla lateral 2 resaltada en amarillo durante la práctica de radio FM](docs/simulador-bj9000.png)

*En la práctica de FM, la guía señala la tecla que abre la radio de emisoras en el simulador.*

## Abrir la guía

Clona el repositorio o descárgalo desde **Code → Download ZIP**. Abre `index.html` con Microsoft Edge. Los tres archivos de la aplicación deben estar en la misma carpeta. La guía funciona de forma local, sin instalación ni servidor.

```powershell
git clone https://github.com/aitalkie/Talkie.git
Set-Location Talkie
Start-Process msedge.exe (Resolve-Path .\index.html).Path
```

## Qué puedes practicar

- **Controles básicos.** Enciende el equipo virtual, ajusta el volumen, desbloquea el teclado y navega por el menú.
- **Canales y frecuencias.** Cambia entre las líneas A, B y C, selecciona una memoria, cambia de zona y prueba la sintonía directa en modo VFO.
- **Recepción y FM.** Simula una señal para ver la indicación `RX`, la luz verde y el efecto del silenciador. En otra práctica puedes abrir la radio FM y buscar emisoras de ejemplo.
- **Mandos y ajustes.** Consulta el mapa de botones y configuraciones, prueba a guardar o cancelar un cambio y observa la indicación `TX` al pulsar un botón PPT.

Los cambios y las señales se simulan en el navegador. Los menús y atajos del equipo físico pueden variar según el firmware y la configuración.

## Estructura del repositorio

| Archivo | Contenido |
| --- | --- |
| `index.html` | Página de inicio y estructura de la interfaz. |
| `style.css` | Diseño del walkie virtual, indicadores y resaltados. |
| `app.js` | Simulación, menús y prácticas paso a paso. |
| `docs/simulador-bj9000.png` | Captura del programa. |

[Manual del BJ-9000](https://manuals.plus/ae/1005010678311394) · [Descargas de BAJETON](https://bajeton.cn/pages/download)
