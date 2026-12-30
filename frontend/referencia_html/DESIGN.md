# NOIR PARFUM · Actualización 2.1 (29/12/2026)

Reemplaza nombre, tipografías y colores de las versiones anteriores (abajo, con el nombre previo ROCHITEX).
- Logo oficial: `img/logo.webp`. Ícono del navegador: la estrella.
- Syne (títulos grandes), Space Grotesk (nombres, menú, botones), JetBrains Mono (precios, notas, filtros).
- Fondo #080808, superficies #111111, bordes #262626 de 1 px, activo #A3A3A3 o #E5E5E5, texto #F5F5F5, secundario #8A8A8A.
- Todo en español. Separadores: punto medio o guion largo, nunca barras ni corchetes.

---

# ROCHITEX · Actualización 2.0 (29/12/2026)

Reemplaza lo referido a color, tipografía, logotipo, tarjetas, filtros, carrito y vista rápida en la versión 1.0 (abajo).
- Estética monocromática grafito según las imágenes de referencia: valores en `css/tema.css`. El champagne deja de usarse.
- Inter (títulos en 800 y mayúsculas), IBM Plex Mono (rótulos) y Cinzel (logotipo).
- Fotografía sobre pedestal de cemento, fondo negro y luz lateral.
- Tarjeta horizontal; catálogo con filtros laterales de casillas y paginación; vista rápida de dos columnas.

---

# ROCHITEX · Sistema de diseño

Guía visual oficial. Versión 1.0, 28/12/2026.

## 0. Cómo leer este documento

- **Actual:** lo que el código hace hoy.
- **Regla:** cómo debe quedar. Si difiere de lo actual, es un cambio pendiente, todavía no implementado.
- Ante una duda, gana la opción más sobria.
- Este documento no autoriza a rehacer páginas. Cada etapa cambia solo lo que se le pida.

## 1. Marca

**ROCHITEX** es perfumería de autor: lujo contenido, contemporáneo y editorial.
El frasco es el protagonista. El fondo, la luz y el texto trabajan para él.

| Es | No es |
| --- | --- |
| Silencio, aire y precisión | Vitrina llena |
| Luz de estudio sobre negro | Brillos, destellos y degradados por todas partes |
| Texto breve y concreto | Superlativos, urgencias y descuentos |
| Un gesto memorable por pantalla | Todo moviéndose a la vez |

**Voz:** español, frases cortas, sin signos de exclamación. En pantallas nuevas usar tuteo, como el sitio actual (“Elige”, “Agregar”).
No prometer lo que el prototipo no hace: no hay pagos ni envío de mensajes.

**Referencias** (inspiración, nunca copia): Parfum Rodriguez (protagonista con selector, concentraciones, frases grandes), Tom Ford Beauty (fotografía dramática, colecciones y filtros claros), Le Labo (sobriedad, tipografía, relato artesanal).
De estos sitios se revisó contenido y estructura; las notas estéticas sobre Tom Ford y Le Labo vienen del conocimiento general de esas marcas.

## 2. Color

Se conservan negro, champagne, crema y los nombres de variables actuales. Las variables nuevas ordenan colores que hoy están sueltos en el CSS.

### 2.1 Principal

| Variable | HEX | Uso | Contraste sobre `--negro` |
| --- | --- | --- | --- |
| `--negro` | `#050403` | Fondo | |
| `--oro` | `#c9a96a` | Acción, estado activo, cifras, filetes | 9.1:1 |
| `--crema` | `#e8dcc4` | Texto corrido | 15.1:1 |
| `--blanco` (nueva) | `#fff8e8` | Títulos y precios destacados | 19.4:1 |

### 2.2 Secundaria

| Variable | HEX | Uso |
| --- | --- | --- |
| `--superficie` (nueva) | `#100c08` | Panel de carrito, modal, campos. Reemplaza `#120e09` y `#15110c` |
| `--apagado` (nueva) | `#a89e8a` | Texto secundario e iconos inactivos (7.7:1). Reemplaza `#776b55` (3.9:1) |
| `--linea` | `#c9a96a40` | Borde de controles |
| `--linea-suave` (nueva) | `#e8dcc421` | Divisores. Reemplaza `#fff2`, `#fff3` y `#fff4` |
| `--error` (nueva) | `#e8998a` | Validación de formularios, siempre con texto (9.1:1) |

### 2.3 Color de fragancia

El campo `color` de cada producto en `js/productos.js` es la única fuente. Se usa **solo** como luz ambiental (degradado radial, máximo 55 % de intensidad) y como líquido del frasco.
Nunca en botones, texto ni bordes. Los colores de familia (`--c` en `index.html`) se usan solo en hover y foco de su fila.

**Proporción orientativa:** 85 % negro, 10 % crema, 5 % champagne. Si en una pantalla hay más de una zona dorada sólida, sobra una.

## 3. Tipografía

Se conservan **Playfair Display** (títulos, nombres de producto, cifras) y **Jost** (todo lo demás). Cargar solo los pesos usados: Playfair 400 y Jost 300 y 400.

**Actual:** Jost 300 en todo; hay reglas de título superpuestas en `estilos.css` e `inmersivo.css`.
**Regla:** Jost 300 solo desde 16 px; por debajo, 400. Ajuste propuesto porque el trazo fino sobre negro pierde nitidez en textos chicos.

| Nivel | Familia | Tamaño | Interlínea | Uso |
| --- | --- | --- | --- | --- |
| Monumental | Playfair | `clamp(2.2rem, 10vw, 9rem)` | 1.1 | Marca de fondo y frases. Máximo dos por página |
| H1 | Playfair | `clamp(2.4rem, 4.6vw, 4.4rem)` | 1.1 | Uno por página |
| H2 | Playfair | `clamp(2rem, 3.6vw, 3.2rem)` | 1.15 | Sección |
| H3 | Playfair | `1.35rem` | 1.25 | Producto, bloque |
| Cuerpo | Jost | `1rem` | 1.7 | Máximo 62 caracteres por línea |
| Secundario | Jost 400 | `0.875rem` | 1.5 | Familia, tamaño, ayudas |
| Etiqueta | Jost 400 | `0.75rem`, `letter-spacing: .14em`, mayúsculas | 1.4 | Colección, rótulos cortos |

Mayúsculas espaciadas solo en el logotipo y etiquetas. Cursiva solo para el nombre del perfume en la etiqueta del frasco.

## 4. Acciones y formularios

### 4.1 Botones

Alto mínimo 44 px, radio `999px`, Jost 400 sin mayúsculas.

| Tipo | Aspecto | Uso | Clase actual |
| --- | --- | --- | --- |
| Primario | Fondo `--oro`, texto `--negro` | La acción principal de la vista: agregar, enviar, consultar | No existe |
| Secundario | Borde `--oro`, fondo transparente | Resto de acciones | `.btn` |
| Editorial | Cápsula con círculo y flecha | Invitar a explorar. Máximo uno por sección | `.pill` |
| Terciario | Texto subrayado | Eliminar, cerrar, vista rápida | `.link` |

Estados: hover solo dentro de `@media (hover: hover)` (evita que quede relleno en táctil); activo con escala .98; deshabilitado al 45 % de opacidad.
En grillas, “Agregar” es secundario. Primario queda para ficha, carrito y contacto.

### 4.2 Enlaces

Crema; en hover, champagne. Dentro de un párrafo van subrayados. La página activa del menú lleva champagne y filete inferior.

### 4.3 Campos

**Regla:** fondo `--superficie`, borde `--linea`, radio 0, alto mínimo 44 px, etiqueta siempre visible (en filtros puede ser `aria-label`). Foco: contorno de 2 px `--oro` separado 2 px.
`input[type=range]` y `checkbox` usan `accent-color: var(--oro)` (**actual:** azul del navegador).

## 5. Iconografía

**Actual:** caracteres `♥ 👜 ⌕ ☰`; la bolsa se ve como emoji.
**Regla:** SVG en línea, dibujados para el proyecto, sin bibliotecas. Caja 24 × 24, trazo 1.25, `currentColor`, sin relleno. Juego: buscar, favorito, bolsa, menú, cerrar, flecha.
Favorito activo: corazón relleno champagne (**actual:** rojo `#e8536b`; se propone unificar con la paleta, y la forma rellena mantiene la diferencia sin depender del color).
Todo botón de icono conserva su `aria-label` y mide 44 × 44.

**Logotipo:** `ROCHITEX` en Playfair, mayúsculas, `.28em`, champagne, con monograma R en círculo. Se conserva. Un monograma dibujado propio es una mejora futura, con aprobación previa.

## 6. Cabecera y navegación

- `#cabecera` es el único elemento fijo arriba. Los `header` de sección (`.cab`) nunca son fijos.
- Fondo negro al 90 %, sin sombra. Alto aproximado: 76 px.
- Orden: logotipo, menú (Inicio, Colección, Catálogo, Nosotros, Contacto), iconos (buscar, favoritos, carrito con contador).
- Por debajo de 900 px: logotipo, iconos y botón de menú; panel a lo ancho con enlaces de 48 px. Debe cerrarse con `Escape`.
- La cabecera no cambia de aspecto entre páginas.

## 7. Pie de página

Se conserva el contenido de `#pie`: marca y lema, Explorar, Atención, suscripción y línea legal.
Cuatro columnas en escritorio, una en móvil, alineadas a la izquierda. Filete superior `--linea`. Títulos en etiqueta (mayúsculas espaciadas). Sin imágenes ni animación.
Antes de publicar: reemplazar correo, redes y textos legales de demostración.

## 8. Tarjetas de producto

Generadas por `tarjeta()` en `js/productos.js`; se usan en portada, catálogo y relacionados. Un cambio afecta las tres.

- Sin caja: frasco sobre halo suave, filete superior en la zona de datos.
- Imagen en proporción 4:5, `object-fit: contain`.
- Orden: nombre (H3), colección · familia · tamaño (secundario), precio, acción.
- Favorito arriba a la derecha.
- Hover: el frasco sube 8 px. Sin rotaciones ni brillos.
- **Sin descuentos ni precios tachados.** El código aún genera `.oferta` y `<s>` ocultos; se retiran en una limpieza.
- En portada, escalonado alterno. En catálogo, grilla alineada para comparar.
- Columnas: 4 (más de 1100 px), 2 a 3 (561 a 1100 px), 1 (hasta 560 px).

**Modal de vista rápida (`#modal`):** `--superficie`, borde `--linea`, imagen y datos en dos columnas (una en móvil), un solo primario, cierre visible y con `Escape`.

## 9. Ficha de producto

- Dos columnas desde 900 px: galería (55 %) y compra (45 %).
- Galería: visor con halo y miniaturas Frente, Perfil, Detalle. La miniatura activa se marca.
- Orden de compra: colección, nombre, descripción, precio, tamaño, cantidad y “Agregar” primario, favorito.
- Debajo: notas de salida, corazón y fondo como tres columnas con filetes; concentración y familia.
- En móvil, nombre y precio deben verse en la primera pantalla junto al frasco (visor de 55 vh como máximo). **Actual:** quedan debajo de la galería.
- Cierra con tres relacionados.

## 10. Carrito y compra

- Panel lateral (`#cajon`): 440 px máximo, `--superficie`, borde izquierdo champagne, velo negro al 65 %.
- Línea: imagen, nombre y detalle, selector de cantidad; debajo, subtotal en una sola línea y “Eliminar”.
- Total en H2; una sola acción primaria.
- Textos honestos: “Ver resumen” en el panel (**actual:** “Ver resumen y finalizar”) y “Consultar este pedido” en `carrito.html`.
- Vacío: una frase y un enlace al catálogo.
- Aviso (`.aviso`): abajo al centro, 2 s, sin tapar el total.
- Al abrir, el foco pasa al panel; al cerrar, vuelve al origen (**pendiente**).

## 11. Espaciado y proporciones

Escala en px: **4, 8, 12, 16, 24, 32, 48, 64, 96, 128**.

| Elemento | Escritorio | Móvil |
| --- | --- | --- |
| Margen lateral | `6vw` | `5vw` |
| Entre secciones | 96 a 128 | 64 |
| Título a contenido | 48 | 32 |
| Separación de grilla | 24 | 16 |
| Dentro de un bloque | 8 a 16 | 8 a 16 |

Ancho máximo de contenido: 1440 px, centrado; los fondos llegan a los bordes (**actual:** sin máximo).
Composiciones editoriales asimétricas (1.2 : 1). Formularios hasta 560 px.

## 12. Superficies

- **Radios:** `0` en superficies, campos y tarjetas; `999px` en acciones; círculo en iconos destacados. Abandonar 10, 32, 40 y 48 px salvo las cápsulas y las probetas de concentración.
- **Bordes:** 1 px. `--linea` en controles, `--linea-suave` en divisores.
- **Sombras:** ninguna en interfaz. La profundidad sale de la luz (degradado radial) y del velo.
- **Transparencias:** cabecera 90 %, velo 65 %. Sin desenfoques decorativos.
- **Texturas:** ninguna hoy. Si se prueba grano, solo en la portada, opacidad máxima 4 % y sin descargar imágenes externas.

## 13. Imagen

- El frasco es el mismo objeto en todas partes: forma, tapa, color y etiqueta.
- **Actual:** el frasco 3D de `escenario.js` difiere de los renders de `img/perfumes/`. Unificarlo es prioridad.
- Luz lateral cálida, fondo negro o transparente, frasco entero, base apoyada con reflejo sutil.
- Nombres: `pN.webp` (frente), `pNb.webp` (perfil). Las fotos reales deben respetar encuadre y proporción 4:5.
- Texto alternativo con el nombre del perfume; vacío si es decorativa.

## 14. Movimiento

Principio: el movimiento presenta el producto u orienta. Si no hace ninguna de las dos cosas, se quita.

**Dos momentos protagonistas, solo en la portada:** la secuencia 3D de perfumes y las notas olfativas fijas. No agregar un tercero.

| Animación actual | Decisión |
| --- | --- |
| Secuencia 3D fija | Conservar. Acortar de 3500 a unos 2500 px y permitir saltarla |
| Notas fijas | Conservar |
| Historia horizontal | Reducir: con imágenes, o pasar a composición estática |
| Probetas de concentración | Conservar el llenado; quitar el desplazamiento de las columnas |
| Frases en sentidos opuestos | Reducir recorrido para que nunca se corten |
| Familias que entran de lado | Quitar |
| Tarjetas con giro 3D | Cambiar por aparición suave |
| Cinta de colecciones | Quitar al unificar los bloques de colección |
| Tiras con recorte | Cambiar por aparición suave |
| Geometría parallax en Nosotros | Reducir a un desplazamiento leve, sin giro |
| Fundido entre páginas | Conservar (300 ms) |
| Lenis | Conservar, desactivado con movimiento reducido |

| Ficha | Valor |
| --- | --- |
| Respuesta (hover, pulsar) | 150 ms |
| Paneles y fundidos | 300 ms |
| Aparición de contenido | 600 ms, desplazamiento máximo 24 px |
| Curva | `cubic-bezier(.2,.6,.2,1)`; con scroll, lineal |

Animar solo `transform`, `opacity` y `clip-path`. Las páginas secundarias usan como máximo una aparición suave.
El contenido debe verse completo sin GSAP, sin WebGL y con movimiento reducido.

## 15. Composición por página

| Página | Regla |
| --- | --- |
| Portada | Cinematográfica. Secuencia, marca, concentraciones, notas, familias, destacados, historia y **un solo** bloque de colecciones (hoy hay tres). El destino `#coleccion` se mantiene |
| Catálogo | Título editorial, filtros en una franja con filetes (plegables en móvil), grilla |
| Ficha | Ver sección 9 |
| Carrito | Lista y resumen en dos columnas desde 900 px |
| Nosotros | Imagen grande alternada con texto; los tres pilares como columnas |
| Contacto | Dos columnas: formulario e información de atención |
| Legal | Una columna de lectura, sin decoración ni animación |

## 16. Responsive

| Rango | Comportamiento |
| --- | --- |
| Hasta 560 px | Una columna |
| 561 a 899 px | Una o dos columnas, sin secciones fijas, menú desplegable |
| 900 a 1100 px | Escritorio compacto, grilla de 2 a 3 |
| Más de 1100 px | Composición completa |

El CSS actual también usa 480 px; se consolida solo al tocar esas reglas.
Probar siempre a 320, 390, 820 y 1366 px, sin desplazamiento horizontal ni texto cortado. En móvil, imágenes livianas y sin efectos que dependan del hover.

## 17. Accesibilidad

Objetivo: WCAG 2.2 AA.

- Contraste mínimo 4.5:1 en texto y 3:1 en texto grande e iconos.
- Áreas táctiles de 44 × 44 px (criterio propio, más exigente que el mínimo AA).
- Foco siempre visible; todo se puede usar con teclado.
- Un solo `h1` por página y niveles en orden.
- Panel y modal: foco dentro, cierre con `Escape`, foco de regreso.
- Estados que no dependan solo del color.
- `prefers-reduced-motion`: sin secciones fijas, sin Lenis, sin vaivén.
- Cambios de carrito y filtros anunciados (`role="status"`, `aria-live`).

## 18. Reglas técnicas y contratos que no se tocan

HTML, CSS y JavaScript puro; funciona abriendo `index.html`. Solo las bibliotecas presentes: GSAP, ScrollTrigger, Three.js r128, Lenis y Google Fonts. Sin frameworks, compilación ni dependencias nuevas.

No renombrar sin revisar todos sus usos:

- **IDs:** `cabecera`, `pie`, `cajon`, `cajon-items`, `velo`, `carrito`, `grilla`, `destacados`, `relacionados`, `detalle`, `modal`, `escenario`, `lienzo`, `minis-e`, `e-*`, `form`, `news`, `comprarp`, `ncar`, `nfav`, filtros (`q`, `marca`, `genero`, `familia`, `orden`, `precio`, `solofav`, `limpiar`).
- **Atributos:** `data-add`, `data-fav`, `data-k`, `data-d`, `data-ver`, `data-ml`, `data-v`, `data-i`, y `aria-label="Carrito"` (lo usa el panel).
- **Almacenamiento:** `carrito`, `favoritos`, `mensajes`, `suscriptores`.
- **URL:** `id`, `marca`, `genero`, `familia`, `fav`, `buscar`, `pedido`.
- **Datos:** campos de `PRODUCTOS`; `marca` guarda la colección (Privé, Atelier, Botanique, Héritage).

## 19. Lista de control para cada cambio

1. Usa variables y escalas de este documento.
2. Respeta los contratos de la sección 18.
3. Se probó en los cuatro anchos.
4. Funciona con teclado y con movimiento reducido.
5. El carrito agrega, suma, elimina y persiste.
6. Si una regla no sirve, se actualiza este documento primero, con el motivo.
