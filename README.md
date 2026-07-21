# SBO Live GPS Map — Demo simulada

Repositorio estático listo para mostrar una flota GPS en movimiento sobre un mapa dentro de SBO.

## Características

- 6 unidades simuladas: patrullas, ambulancias y bomberos.
- Movimiento automático cada 1.5 segundos.
- Velocidad, rumbo, estado, coordenadas y última señal.
- Historial visual de recorrido por unidad.
- Selector de unidad y enfoque automático en el mapa.
- Botones para pausar y reiniciar la simulación.
- Diseño responsive y compatible con `iframe`.
- Sin Node.js, base de datos ni backend.

## Publicación en GitHub Pages

1. Crea un repositorio nuevo.
2. Sube todos los archivos de este ZIP a la raíz del repositorio.
3. En GitHub abre **Settings → Pages**.
4. En **Build and deployment**, selecciona **Deploy from a branch**.
5. Selecciona la rama `main` y la carpeta `/root`.
6. Guarda y abre la URL publicada por GitHub Pages.

## Integración en SBO

```html
<iframe
  src="https://TU-USUARIO.github.io/TU-REPOSITORIO/"
  width="100%"
  height="720"
  style="border:0;"
  allowfullscreen>
</iframe>
```

## Personalización

Edita el arreglo `seedUnits` dentro de `app.js` para modificar nombres, tipos, estados, coordenadas y velocidades iniciales.

Mapa base: OpenStreetMap mediante Leaflet.
