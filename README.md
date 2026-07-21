# SBO Live Tracking

Demo estático de seguimiento GPS en vivo para incrustar en SBO.

## Funciones
- Seis unidades simuladas en movimiento.
- Coordenadas GPS visibles en cada unidad.
- Velocidad, rumbo, estado y hora de última señal.
- Iconografía corporativa mediante SVG.
- Vista de calle al seleccionar una unidad, cuando Google Street View tenga cobertura.
- Enlace directo a Google Maps.
- Compatible con GitHub Pages, sin backend.

## Publicar en GitHub Pages
1. Subir todos los archivos a la raíz del repositorio.
2. Abrir `Settings > Pages`.
3. Seleccionar `Deploy from a branch`.
4. Elegir `main` y `/ (root)`.

## Integración en SBO
```html
<iframe src="https://carlosduro.github.io/sbo-live-tracking/" width="100%" height="700" style="border:0"></iframe>
```

> La vista de calle depende de la disponibilidad de imágenes de Google Street View para las coordenadas simuladas.
