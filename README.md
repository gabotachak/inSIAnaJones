# InSIAna Jones

**En memoria del muñequito del SIA.**

Escribe el porcentaje de avance que te muestra el SIA de la Universidad Nacional de
Colombia y mira dónde va el muñequito en la cuesta de la carrera.

**[gabotachak.github.io/inSIAnaJones](https://gabotachak.github.io/inSIAnaJones/)**

![InSIAna Jones](og-image.png)

## Qué hay acá

Un sitio estático, sin build ni dependencias:

| Archivo           | Qué hace                                                                                  |
| ----------------- | ----------------------------------------------------------------------------------------- |
| `index.html`      | La página.                                                                                |
| `css/estilos.css` | Estilos. Los tokens (colores, tipografías, tema claro/oscuro) son los de SIA Bridge.      |
| `js/app.js`       | Dibuja la cuesta, mueve al muñequito, valida el porcentaje y maneja el tema.              |
| `js/muneco.js`    | El muñequito: los 20 cuadros originales, píxel a píxel, y la forma de la cuesta original. |
| `img/clasico/`    | Las 21 imágenes originales de la gráfica del SIA, para el modo Clásico.                   |
| `favicon.svg`     | El muñequito celebrando el 100 %.                                                         |

El porcentaje viaja en la URL (`?porcentaje=62.3`), así que un resultado se comparte con el
enlace.

El interruptor **Clásico** cambia la gráfica nueva por las imágenes originales del SIA, con el
muñequito de siempre: por nostalgia. La elección se recuerda en el navegador.

## Correrlo localmente

`js/app.js` es un módulo ES, así que hay que servir la carpeta en vez de abrir el archivo:

```bash
python3 -m http.server
```

y abrir <http://localhost:8000>.

## Publicarlo

GitHub Pages sirve la rama `master` desde la raíz: cada push a `master` se publica solo.

## Créditos

- **Idea y versión original (2019):** Julián Pachón Castrillón, estudiante de Administración de
  Sistemas Informáticos, Universidad Nacional de Colombia, sede Manizales
  ([julian506/inSIAnaJones](https://github.com/julian506/inSIAnaJones)).
- **El muñequito:** el de la gráfica de avance del SIA. Se sacó píxel a píxel de las imágenes de
  la versión original: cada una se comparó con el fondo vacío y lo que cambió es el muñequito.
- **Rediseño (2026):** con el lenguaje visual de
  [SIA Bridge](https://github.com/gabotachak/sia-unal-bridge).
