# Créditos de los modelos 3D

Karts añadidos en la v0.0.120. Cada archivo declara licencia CC BY 4.0, que obliga a citar a quien lo subió.
Se han modificado: orientación, escala, ruedas separadas y texturas reducidas (tools/prep-skins.mjs).

| En el juego | Archivo original | Subido por | Enlace |
|---|---|---|---|
| Turbo rojo | standard kart | amogusstrikesback2 | https://sketchfab.com/3d-models/standard-kart-2e0996e9b43e4a9385c4e0ee64cbb169 |
| Karts raros (6) | Fnaf SB Go Karts | RISE OF PHOENIX | https://sketchfab.com/3d-models/fnaf-sb-go-karts-db8a1e200ca249b4a690d5e29a50b94b |
| Tarta de chuches, Piruleta, Menta helada, Bizcocho, Pastel de fresa | Sugar rush karts, Storybook | Razy | https://sketchfab.com/3d-models/sugar-rush-karts-storybook-05cffff8f28b4d18965b5b7e0e3b05f3 |

## Circuitos (v0.0.122)

| En el juego | Archivo original | Subido por | Enlace |
|---|---|---|---|
| Misty Cliffs | boom karts misty cliffs | amogusstrikesback2 | https://sketchfab.com/3d-models/boom-karts-misty-cliffs-749d38ab2441491da0759b25863292fc |
| Circuito del Castillo (v0.0.134) | castle circuit | amogusstrikesback2 | https://sketchfab.com/3d-models/castle-circuit-db0001c2032b4fc2b5840622ee40e95b |

Declaran CC BY 4.0. Se han modificado (tools/prep-tracks.mjs y tools/track-rebuild.mjs): escala, texturas reducidas y
geometría. En Misty Cliffs se ha rehecho la calzada, se ha sustituido el salto por una rampa, se han retirado las pocas
piezas que cerraban el paso y se ha cambiado el mar del modelo por uno propio (src/seascape.js). En el castillo se han quitado los carteles y el arco con el logo del juego original y el dirigible. Mario Circuit 3 se retiró en la v0.0.134. Para quitar uno: borrar su tema en `src/themes.js`, su entrada en `src/visible.js` y su
archivo `src/assets/track_*.glb.gz`.

## Kartódromo Nóvaya Zariá (v0.0.129)

| En el juego | Archivo original | Autor | Enlace |
|---|---|---|---|
| Kartódromo Nóvaya Zariá | Karting Club Lider, Outdoor Race Track [Ready] | Nikita Teploukhov (skril4ek) | https://sketchfab.com/3d-models/karting-club-lider-outdoor-race-track-ready-2d9ba05c6eed439d858ee325286122c0 |

Licencia CC BY-NC 4.0: hay que citar al autor y **no se puede usar con fines comerciales** (cobrar, anuncios) sin su
permiso. El modelo reproduce un club real con su nombre y logo; en el juego lleva un nombre inventado. Modificado con
tools/prep-tracks.mjs: sin cielo, tendido eléctrico ni kart de exposición, texturas reducidas y camiones, remolques y
neumáticos simplificados.

## Le Mans Karting (v0.0.133)

| En el juego | Archivo original | Autor | Enlace |
|---|---|---|---|
| Le Mans Karting | Le Mans Karting International wet | Dave Love (Tyler_Dave) | https://sketchfab.com/3d-models/le-mans-karting-international-wet-a5ee0af688784f3a92a1614818311da8 |

Licencia CC BY 4.0: hay que citar al autor. Modificado con tools/prep-tracks.mjs: escala, texturas reducidas y geometría
aligerada.

Desde la v0.0.155, la textura del asfalto de Le Mans (src/assets/tex/asphalt-lemans.jpg, girada y con más contraste) se usa también, teñida, en los circuitos de karts de prueba, Genk, Fagnes y Mika Salo. Misma licencia y mismo autor (Dave Love, CC BY 4.0).

## Aviso antes de abrir la app al público

La etiqueta CC BY la pone quien sube el archivo y solo vale sobre lo que sea suyo. Estos modelos reproducen
diseños de juegos y películas de otras empresas (Mario Kart y Mario Circuit son de Nintendo, Boom Karts es
otro juego comercial, y Five Nights at Freddy's y Sugar Rush, de Disney, también tienen dueño), así que no hay garantía de que se puedan usar. El kart estándar
lleva además el emblema de Mario. El repositorio y la web son públicos: pueden recibir una petición de retirada.
Para uso entre amigos y pruebas el riesgo es bajo; antes de difundir la app o cobrar por algo hay que
sustituirlos por modelos propios o con licencia del titular.

Para quitar uno: borrar su línea en `src/economy.js`, su archivo `src/assets/skin_*.glb.gz` y su miniatura.
