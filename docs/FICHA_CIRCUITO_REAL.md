# Ficha de creación de circuitos reales

Úsala para cada circuito real. Con la ficha rellenada, el trazado, las fotos y el manual de diseño (`manual_diseno_circuitos_karting_v2.md`, con anexo A), el resultado debe salir completo: geometría, ambientación y registro en la app.

Rellena las casillas. Lo que no encuentres, márcalo como `PENDIENTE` y no lo inventes.

---

## 1. Identidad

- [ ] Nombre oficial:
- [ ] Nombre en la app (siempre con sufijo `(test)`):
- [ ] Id interno (minúsculas, sin espacios):
- [ ] Localidad y país:
- [ ] Código de bandera (ISO 2 letras, para `COUNTRY` en `src/game.js`):
- [ ] Coordenadas aproximadas (para `MAP_LL`):
- [ ] Frase de descripción (una línea, sin cifras inventadas):
- [ ] Fuente de la ficha (URL): 

## 2. Datos oficiales

- [ ] Longitud oficial (m):
- [ ] Sentido de giro (horario / antihorario):
- [ ] Número de curvas (si existe; si no, `PENDIENTE`):
- [ ] URL del plano oficial (SVG o imagen):
- [ ] Fotos de referencia (ruta en `uploads` y qué muestran):
- [ ] Otros datos (récord, homologación, etc.):

## 3. Trazado

- [ ] Fuente del trazado: SVG oficial / GPX / imagen digitalizada
- [ ] Archivo local (ruta):
- [ ] Comprobación de escala: la longitud del SVG (en unidades) multiplicada por la escala debe dar la longitud oficial. Anotar el error:
- [ ] Boceto anotado (opcional): archivo, leyenda (verde = árboles, azul = edificios, gris = carretera no jugable, negro = meta, rojo = trazado), y error del registro con `sketch-fit.py`.

## 4. Adaptación al método

Parámetros de partida (no cambiar sin anotarlo aquí):

| Parámetro | Valor | Motivo |
|---|---|---|
| Longitud objetivo | 900–1.000 m | Límite de la app (manual, sección 3) |
| Escala aplicada | `objetivo / oficial` | Mantiene la forma del trazado |
| Caja máxima | 215 × 135 m | Anexo A.6 (Fórmula 0 y Asupark como referencia) |
| Separación mínima entre tramos | 10 m (14 m en el resultado) | Sin cruces |
| Semianchura de pista | 3,4 m | Anexo A.2 |
| Valla | 6,5 m | Anexo A.2 |
| Radio mínimo | 5 m | Anexo A.6 (ajustado por la escala) |
| Altura base | `baseY: -0.6`, `ownTerrain: false` | Suelo a la altura de la pista |

- [ ] Longitud resultante (m):
- [ ] Caja resultante (ancho × fondo, m):
- [ ] Curvas resultantes (deben coincidir con el original):
- [ ] Radio mínimo resultante (m):
- [ ] Si la caja pasa de 215 × 135 m: se pliega (ver `fold-synthetic` en el histórico; anotar cuántas curvas cambian de dirección) o se anota el motivo para dejarla más grande.

Rasgos del circuito:

- [ ] Recta más larga (≥ 90 m): sí / no. Si sí, salto en su mitad (`rampList`, altura 1,6).
- [ ] Curvas rápidas (radio ≥ 30 m y ≥ 40 m de largo): peralte de 7° (`banks`).
- [ ] Horquillas o curvas cerradas que necesiten neumáticos fuera: se gestionan solas (`tyreStacks`).

## 5. Ambientación (estilo cartoon, no realista)

Mira las fotos y marca lo que aparece. Lo importante es la impresión general, no el modelado exacto.

- [ ] Vegetación perimetral: tipo (pinos altos, frondosos, robles, palmeras…). Densidad: baja / media / alta.
- [ ] Árboles dentro del circuito (infield): sí / no. Si las fotos no los muestran, **no** se ponen.
- [ ] Zona de hierba entre la pista y el bosque: anchura aproximada (m).
- [ ] Paddock o boxes: posición (lado del trazado), colores dominantes, forma (un edificio, una torre, una cubierta).
- [ ] Contenedores, carpas, aparcamiento: sí / no, posición.
- [ ] Carretera no jugable (gris): ancho aprox., nivel (**mismo nivel que la pista**, misma textura de asfalto, cortada o separada por un bordillo).
- [ ] Neumáticos de guardarraíl: solo en el exterior de las curvas cerradas.
- [ ] Colores: asfalto, hierba, pianos (rojo/blanco, azul/blanco…), vallas, cielo.
- [ ] Vista del circuito en el suelo: plana, o con desniveles (si hay, anotar la diferencia de altura).

Paleta (valores hexadecimales en el registro):

- [ ] skyTop / skyHor / fog:
- [ ] ground / grass / dirt / road:
- [ ] kerb1 / kerb2 / wall1 / wall2 / mount:
- [ ] sun / sunDir:
- [ ] deco (`pine`, `madrid`, `savanna`, `cactus`, `jungle`, `snowpine`…):
- [ ] surround (`genk` si tiene ambientación propia, o vacío):

## 6. Registro en la app

Checklist (todos deben estar marcados antes de publicar):

- [ ] Entrada en `src/karts-real.js` (`KART_REAL`), con `ownTerrain: false` y `baseY: -0.6`.
- [ ] Import y `...KART_REAL` en `src/themes.js` (y el id en `ALL_THEME_LIST`).
- [ ] Id en `VISIBLE_TRACKS` (`src/visible.js`).
- [ ] `COUNTRY` y `MAP_LL` en `src/game.js` (con las coordenadas y la bandera de la ficha).
- [ ] Nombre con sufijo `(test)`.
- [ ] Ambientación en `src/<nombre>paddock.js` si hay `surround` propio, registrado en `src/world.js` (`if (th.surround === '...')`).
- [ ] Versión subida en `package.json` y entrada en `CHANGELOG.md`.

## 7. Validación

- [ ] `npm run build` sin errores.
- [ ] `npm run sim`, `npm run test:audio`, `npm run test:engine` con "Todo correcto".
- [ ] Captura desde la cámara de carrera: el suelo está a la altura de la pista, sin tramos flotando.
- [ ] Captura de la carretera no jugable: mismo nivel y textura que la pista.
- [ ] Ningún árbol dentro del circuito.
- [ ] Ninguna curva a menos de 14 m de otro tramo no contiguo.
- [ ] Circuito comprobado con la foto de referencia: forma, zonas y edificios reconocibles.

## 8. Notas

- Qué sale mal y cómo se resolvió:
- Pendiente para la siguiente creación:
