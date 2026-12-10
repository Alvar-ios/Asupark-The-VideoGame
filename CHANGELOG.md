# Historial de versiones

Cada actualización sube la versión en `package.json`; el menú la muestra arriba a la derecha.

- (Sin versión nueva) `supabase/leagues3.sql`: añadido al repositorio el SQL de repeticiones, resultado de ayer, `league_hall`, `league_state` y `my_leagues` que ya estaba aplicado en Supabase.

## 0.0.164
- Salida lanzada de la contrarreloj rehecha, como en Gran Turismo y el F1 de EA: la vuelta de lanzamiento parte del estado exacto (posición, velocidad, giro e inercia) que lleva el kart en una vuelta lanzada de referencia 7 s antes de la meta, y la física real lo conduce por la trazada. Así la 1ª vuelta empieza con la misma inercia que las demás.
- Antes iba sobre raíles por el centro de la pista y con tope de 108 km/h, y te soltaba en la última recta: según el circuito cruzabas la meta hasta 54 km/h más lento (Le Mans: 105 frente a 159 km/h; hasta 0,8 s perdidos) o más rápido de lo real (Molino, Isla: medio segundo regalado). Medido en los 22 circuitos: ahora la 1ª vuelta sale a 0,04 s de media de una vuelta lanzada.
- Puedes tomar el mando cuando quieras durante la vuelta de lanzamiento tocando el volante, el freno o el acelerador (con acelerador automático, solo volante o freno). Si no tocas nada, el control pasa en la meta y el automático mantiene el ritmo hasta que pulses algo (como mucho 1 s), para que no pierdas la inercia por reacción.

## 0.0.163
- HUD de carrera (con amigos y contra la IA): el número grande de arriba es el intervalo con el de delante (en rojo) o, si vas primero, tu ventaja sobre el segundo (en verde); debajo, tu posición y a quién persigues, y la línea con la vuelta en curso y tu mejor vuelta. Los sectores se mantienen. Antes salía el crono de la vuelta y la diferencia con tu récord, como en contrarreloj.
- Intervalos de verdad, como en la tele: cada piloto apunta su tiempo de carrera cada 5 m y la diferencia es lo que tarda el de detrás en llegar a donde estaba el de delante (antes, distancia entre velocidad). La torre de posiciones usa lo mismo, y con varias vueltas de diferencia sale «+1 V».
- Retrovisor: arriba en el centro, debajo de los tiempos, en espejo y sin el humo de tus ruedas. Botón nuevo bajo el de cámara o tecla M; encendido por defecto en carrera y apagado en contrarreloj. En el móvil se repinta un fotograma de cada dos.
- Carrera con amigos: el kart del compañero sale con su carrocería, pintura, adhesivo, dorsal, casco, mono y piloto animado, y se inclina con las pendientes y peraltes como el suyo.
- Resultados de carrera al estilo F1: podio, clasificación con la diferencia con el ganador (a milésimas, «+1 vuelta» o «ABANDONO») y la mejor vuelta de cada uno; recuadro de vuelta rápida en morado; pestaña «Vueltas» con los tiempos de cada vuelta de todos (morado la rápida, verde la mejor de cada piloto). Al cruzar la meta, aviso con tu posición y a quién se espera.

## 0.0.162
- Carrera con amigos: el kart del otro ya no va a tirones. Cada posición lleva la hora a la que se envió (antes, la de llegada, y la red las entrega a trompicones), el retraso se adapta solo a cómo llegue la red (90 a 260 ms), se envía 20 veces por segundo y la trayectoria se dibuja en curva con la velocidad de cada punto. Si se corta un momento, sigue con su velocidad y se recoloca suave.
- Choques entre karts más suaves: se separan poco a poco en vez de salir despedidos, casi sin rebote y con mucho menos giro. Contra el kart de un amigo, todavía más suave.

## 0.0.161
- Carrera con amigos en directo (nuevo `online.js`): en la ficha de cada circuito, «Carrera con amigos» crea una sala con un código de 4 letras y un enlace para compartir (`?sala=CODIGO`). Hasta 8 pilotos.
- El anfitrión (quien crea la sala) elige el circuito y 3, 5 u 8 vueltas, y da la salida. La cuenta atrás espera a que todos estén en parrilla y arranca a la vez en todos los móviles.
- Cada uno conduce su kart y ve a los demás en pista, con su color, nombre y bandera en la torre de posiciones. Al acabar, clasificación por tiempo de llegada y «Volver a la sala» para la revancha.
- Va por Supabase Realtime (canal de difusión con la clave pública), sin servidor nuevo. Los demás se ven con unos 120 ms de retraso; los choques solo te empujan a ti.

## 0.0.160
- Asfalto más realista en los 13 circuitos de karts inventados (no en los de modelo 3D): gris (del color del tema solo queda un matiz), con relieve en el grano de la textura y sin las franjas de color cada 24 m.
- Pista usada (nuevo `roadfx.js`): goma oscura en la trazada de la IA (más en las curvas), marcas de frenada antes de las curvas cerradas, gravilla de goma fuera de la trazada, polvo en los bordes, parches de asfalto nuevo y sombra al pie de barreras y vallas. De noche y al atardecer, charcos de luz cálida bajo las farolas.
- Pianos con relieve ligero: costillas transversales cada 25 cm (mapa de normales) y pintura gastada con vetas de goma. La geometría y la física de los pianos no cambian.
- Arcén con franjas de cortacésped y algo de relieve.
- Novedades con un antes y ahora.

## 0.0.159
- Repetición: botón «Grabar clip». Graba la vuelta entera en vídeo vertical 720×1280 (a 2× si dura más de 30 s) con la cámara cinemática, sin estelas, y los rótulos de la app: piano arriba, KartlosApp, el circuito en placa amarilla, la torre de pilotos y el crono. Acaba con una cartela con tu tiempo, «¿Me lo bates?» y la dirección del juego.
- Al terminar: vista previa y botones «Compartir» (WhatsApp, Instagram o cualquier app, donde el móvil lo permita) y «Guardar vídeo». MP4 donde el navegador lo admite (WebM si no), unos 13 MB por 30 s.
- Novedades de esta versión.

## 0.0.158
- Entrada a pista desde el helicóptero: una vuelta aérea alrededor del circuito con el nombre, el modo y la longitud, y una bajada hasta la espalda del kart que acaba en la cámara de juego. Se salta tocando la pantalla; la segunda vez en el mismo circuito solo se ve la bajada. No sale al reiniciar.
- Cuatro cámaras nuevas en carrera: a bordo (desde los ojos del piloto, con el horizonte que se inclina), morro, TV (cámaras fijas junto a la pista que se pasan el relevo) y helicóptero. Botón de cámara en pantalla y tecla C; la elegida se recuerda.
- Repetición al acabar la contrarreloj («Ver repetición» en resultados): tu mejor vuelta de la sesión contra tu récord y los fantasmas de los pilotos más rápidos de tu categoría, con las cámaras cinemática, perseguir, aérea, a bordo, TV (nueva) y cenital.
- Reto diario: fuera la animación del globo; el circuito del día se presenta con su vídeo en helicóptero (si no carga, sale el dibujo del trazado).
- `supabase/replay-ghosts.sql`: función `top_ghosts` (mejor fantasma de cada piloto). Mientras no esté aplicada, la repetición usa solo el récord del circuito.
- Novedades de esta versión con fotos de la intro, las cámaras y la repetición.

## 0.0.157
- Los circuitos de karts nuevos ya no llevan «(test)» en el nombre.
- Prevuelta de la contrarreloj más corta (125 m, unos 5 s) y a ritmo de carrera: al salir se busca el último tramo recto antes de la meta y el piloto automático te suelta ahí, nunca en plena curva.
- Chirrido de neumáticos de kart al derrapar o frenar fuerte: tono generado que vibra como la goma en un indoor, suave y solo en asfalto (más apagado con lluvia; en tierra, hierba o nieve no suena).
- Pantalla de novedades: sale sola al entrar tras una actualización, con fotos reales del juego y un botón «Pruébalo» en cada punto. Botón de chispas en la cabecera (con punto rojo si hay algo sin ver) para verla y repasar las anteriores.

## 0.0.156
- Ficha del circuito: en vez del mapa, un vídeo en bucle grabado desde un helicóptero que da la vuelta alrededor del circuito (los 22). El trazado queda pequeño en la esquina. Si el vídeo no carga, vuelve el mapa.

## 0.0.155
- Saltos activos en los circuitos de karts que tienen rampa (Mesa Roja, Olas Doradas, Cañón Azul, Bosque Negro, Isla, Genk y Mika Salo), con gravedad más baja en el aire: vuelos de 40 a 80 m. Las rasantes del relieve no hacen volar.
- El terreno alrededor sigue el relieve de la pista: las laderas continúan más allá del borde en vez de caer de golpe.
- Asfalto con la textura real del de Le Mans Karting, teñida según el ambiente de cada circuito.
- Barreras de cinco tipos (bloques de plástico, muro de neumáticos con la fila de arriba pintada, guardarraíl doble, muro de hormigón con franjas y bloques de espuma) y vallas de tres tipos (malla, valla alta anti-impactos y malla cubierta de lona publicitaria). Pianos con franjas de distinto largo y ancho, y de tres colores en algunos circuitos.
- Paddock nuevo: boxes con persianas de colores entre pilares de hormigón, planta acristalada con reflejos y luz por dentro de noche, voladizo, máquinas en el tejado, gran logotipo luminoso, pantalla LED que pasa anuncios, torre de control acristalada con baliza, carpas con faldón, camiones de equipo, coches con lunas, fuente, manga de viento y grada cubierta con lona.
- Marcas inventadas con diseño publicitario moderno (Voltra, Nova Air, Hypergrip, Orbita, Kronos, Rush, Apex, Pulsar y PalomApp) en vallas, lonas, tejado y pantalla.
- Más animación: copas y hierba que se mecen con el viento, comisarios agitando la bandera, helicóptero de la televisión dando vueltas, fuente y manga de viento.
- Filtro retro de consola antigua (píxeles, colores reducidos, grano y contraste quemado) de prueba en Mesa Roja, Cañón Azul y Huerta Clara.

## 0.0.154
- Los diez circuitos de prueba cambian por completo de aspecto: luz, cielo, clima, colores del entorno, color y textura del asfalto, pianos y barreras.
- Puerto Viejo: noche de neón, asfalto mojado que refleja y grúas con balizas. Mesa Roja: tormenta de polvo al atardecer, cielo rojo y asfalto rojo. Olas Doradas: hora azul con cielo rosa y violeta, pista de hormigón claro y farolas en la playa. Cañón Azul: invierno, todo nevado, nieve cayendo y asfalto helado.
- Huerta Clara: otoño, árboles naranjas y rojos, hojas cayendo y campos dorados. Molino Verde: tormenta con lluvia, relámpagos y asfalto mojado. Bosque Negro: noche de luna con niebla, luciérnagas y farolillos. Faro: noche ártica con aurora boreal, nieve y asfalto helado. Cala: primavera de cerezos, pétalos cayendo y asfalto rojo teja. Isla: volcán en erupción con lava y humo, arena negra y asfalto negro.
- Relieve en los diez: el trazado sigue un terreno ondulado, con 15 a 19 m de desnivel por vuelta, pendientes de hasta un 12 % y rasantes ciegas. Los tramos vecinos quedan a alturas parecidas, como en un circuito construido en una ladera.
- La lluvia, la nieve y el hielo son solo visuales: el agarre no cambia.

## 0.0.153
- Ambientación realista en los 13 circuitos de karts nuevos (Genk, Fagnes, Mika Salo y los diez de prueba). Solo cambia el aspecto: el trazado y la física son los mismos.
- Común a todos: terreno continuo hasta el horizonte (sin vacíos), barreras de plástico en todo el borde, valla de malla con publicidad de marcas inventadas, público en la salida y torres de focos.
- Donde no hay boceto, además: paddock junto a la recta con edificio de dos plantas y el nombre del circuito, torre de control, carpas de equipo, furgonetas, aparcamiento lleno de coches, banderas que ondean y grada cubierta con público que se mueve.
- Clima y entorno propio en cada uno: Puerto Viejo (puerto al atardecer con grúas, contenedores, almacenes y barcos), Mesa Roja (desierto con mesas de roca, cactus, depósito de agua y balancín de petróleo), Olas Doradas (playa al atardecer con sombrillas, chiringuito, torres de socorrista y veleros), Cañón Azul (cañón de roca a capas), Huerta Clara (viñedos, granja y campos de cultivo), Molino Verde (aerogeneradores girando, molino antiguo y campos), Bosque Negro (bosque cerrado con niebla y cabañas de leñadores), Faro (costa invernal con nieve y faro con haz), Cala (cala mediterránea con pueblo blanco, pinos y barcas), Isla (isla tropical con laguna, palmeras y cabañas sobre el agua), Fagnes (campiña de las Ardenas con campos, granja, iglesia y pueblo, cielo gris), Genk (verano) y Mika Salo (sol bajo nórdico, abedules y pinos).
- Genk y Mika Salo conservan el bosque, los edificios y el agua de sus bocetos: solo se añade lo que va alrededor.

## 0.0.152
- Corrige la 0.0.151: el boceto se carga como módulo JS para que las pruebas de Node (`sim`) vuelvan a pasar.

## 0.0.151
- La ambientación del circuito Mika Salo sigue el boceto anotado: bosque grande y normal, arbustos, edificios altos, agua, carretera no jugable y línea de meta. El boceto se registra sobre el trazado (error medio de unos 1,6 m).

## 0.0.150
- Nuevo circuito de pruebas: Alahärmä - Mika Salo (test), trazado oficial adaptado a unos 913 m. Incluye un puente en el cruce del trazado, un salto y tres peraltes. Generado solo con los datos del JSON de la ficha.

## 0.0.149
- Herramienta de circuitos: añadidas las pinturas de arena (amarillo), hielo (azul claro) y barro (marrón) al boceto.

## 0.0.148
- Herramienta de circuitos en modo oscuro, con la tipografía y los colores del juego.
- Boceto dibujado en la propia página sobre el plano oficial, con la leyenda de colores (salida/meta, árboles, arbustos, edificios, agua, carretera no jugable).
- Búsqueda de fotos de referencia a partir del nombre, la localidad y el país (Wikipedia y Wikimedia Commons), con licencia y enlace a la fuente; también se puede pegar un enlace directo.

## 0.0.147
- Corrige la ruta `/creator`: la reescritura apuntaba a un `.html` que `cleanUrls` redirigía, y devolvía 404.

## 0.0.146 (rama herramienta-circuitos)
- La herramienta de circuitos está disponible en `/creator` y pide contraseña antes de mostrar nada. Es una barrera de interfaz en la página, no una protección real del contenido.

## 0.0.145 (rama herramienta-circuitos)
- La herramienta guarda la ficha en Supabase (tabla `circuit_fichas`) y sube el boceto y las fotos al bucket privado `circuit-assets`. Ambos solo admiten inserciones anónimas; nadie puede leer ni borrar desde la página.
- Migración `circuit_fichas_intake` aplicada en Supabase con aprobación explícita.

## 0.0.144 (rama herramienta-circuitos)
- Herramienta de circuitos reales en `/circuitos/`: pegas el enlace de IAME (tracks_dett.php?id=N) y rellena nombre, localidad, país, longitud, sentido, dirección, web, descripción y el plano oficial. Sube el boceto y las fotos y descarga un paquete JSON.
- Función `api/iame.js` (Vercel): lee la ficha de IAME y sirve el plano SVG, solo para dominios de IAME.

## 0.0.143
- Herramientas para circuitos reales en `tools/karts-real/` (lectura de SVG, escalado, registro de bocetos) y la ficha de creación en `docs/FICHA_CIRCUITO_REAL.md`.

## 0.0.142
- Genk (test): ambientación según el boceto del usuario. Bosque de pinos sólo en el perímetro, nunca en el interior del circuito; hierba entre la pista y los árboles; carretera gris no jugable; edificios azules del paddock colocados sobre el trazado real.
- Los circuitos de prueba y reales ya no flotan: el suelo está a la altura de la pista (antes quedaban 30 m por debajo).

## 0.0.141
- Genk (test): ambientación en estilo cartoon. Bosque de pinos altos y frondosos alrededor del circuito, hierba más clara, asfalto gris y pianos rojos y blancos. Paddock con el edificio de boxes rojo y blanco con torre de control, una hilera de contenedores, carpas y aparcamiento.

## 0.0.140
- Primeros circuitos reales (test): Genk y Karting des Fagnes (Mariembourg), con el trazado de la web de IAME, escalados a unos 910 m y con la misma forma. Saltos y peraltes según el método.

## 0.0.139
- Circuitos de prueba (test) replegados para caber en un terreno de 215 × 135 m como máximo, como Fórmula 0 y Asupark: ahora miden 140–190 m de ancho y 97–134 m de fondo, con 910–930 m de longitud y el mismo número de curvas.
- Sin cruces: ningún tramo queda a menos de 14 m de otro no contiguo.

## 0.0.138
- Circuitos de prueba (test) rehechos: mismo trazado y mismo número de curvas, ahora de 890 a 1000 m, con la pista casi a la mitad de ancha (6,8 m).
- Saltos en la recta más larga de los circuitos que tienen una recta de 90 m o más, y peraltes de 7° en las curvas rápidas.

## 0.0.137
- Diez circuitos de karts nuevos (test), generados con las reglas del manual de diseño: secuencia de rectas y curvas con función, radios variados, curvas compuestas, horquillas y sectores equilibrados. Entre 1,24 y 1,42 km, 13 a 16 curvas, radio mínimo de 8 m y ningún cruce.
- Se añaden a la lista de circuitos visibles y aparecen en el globo; nombres con "(test)".

## 0.0.136
- Bahía Lumen, trazado nuevo (1,59 km): unas 20 curvas, entre rápidas largas, eses y horquillas. Sube del paseo marítimo al pueblo (17 m de desnivel), cruza el puente y baja otra vez al mar con cambios de rasante. Mismo decorado.
- Valle Pop, trazado nuevo (1,90 km): unas 25 curvas encadenadas, horquillas cerradas y subidas y bajadas sin parar (hasta 16 m). Mismo decorado.
- La noria, el tiovivo y el estanque buscan solos el hueco libre dentro del trazado.

## 0.0.135
- Circuito nuevo: Bahía Lumen (1,16 km), paseo marítimo al anochecer. Es un ocho con puente, sube al pueblo por la colina y tiene farolas, guirnaldas de bombillas que parpadean, palmeras, una noria y un tiovivo que giran, un faro con el haz barriendo la bahía, barcas que se mecen y fuegos artificiales sobre el mar.
- Circuito nuevo: Valle Pop (1,43 km), colinas de dibujos animados. Tiene muros de bloques de colores, arena junto a la pista, globos aerostáticos que flotan, molinos y molinillos que giran, una grada con público que salta, banderines, flores, un estanque y casitas de colores.
- Los dos son diseños propios, en la fila de circuitos ficticios. No entran en el reto diario hasta que se den por buenos.

## 0.0.134
- Circuito nuevo: Circuito del Castillo (499 m), con túnel bajo el castillo y un puente que cruza la pista. Entra en el sorteo del reto diario desde el 28 de noviembre; el reto de hoy no cambia.
- Se retira Mario Circuit 3. Sus récords y retos pasados dejan de mostrarse.
- Misty: el kart sigue la rampa hasta el borde y despega justo ahí, en vez de hundirse en ella y saltar después.
- Misty: del hormigón del faro se baja libremente a la tierra; ya no lo frenan ni el escalón ni las señales pequeñas del borde.
- Misty: quitada la rampita de tierra a la izquierda tras el faro, que llevaba contra la pared.
- Misty: donde un muro invisible cierra el paso, una valla baja de postes y cuerda lo marca.
- Le Mans: los neumáticos añadidos tienen el mismo color que los del circuito.

## 0.0.133
- Circuito nuevo: Le Mans Karting (en mojado), 1,64 km, un 20 % más grande que la realidad. El modelo pasa de 63 MB a 7 MB.
- Le Mans: se corre por todo lo que no sea hierba o arena. La hierba frena, pero bastante menos que en el kartódromo, y los pianos van a la misma velocidad que el asfalto.
- Le Mans: barreras del modelo físicas y filas de neumáticos donde la hierba permitiría atajar. No entra en el reto diario hasta que se dé por bueno.
- Las filas de neumáticos añadidas ocupan menos datos; las del kartódromo siguen igual.

## 0.0.132
- Misty Cliffs, revisión completa: el kart ya no sale volando. Se lanzaba hasta 13 m en la entrada de la cueva y en las cuestas. Ahora solo despega en el gran salto.
- Misty: fuera los choques contra nada. Los muros invisibles van donde el suelo del modelo se corta de verdad (cortado o escalón), no a un ancho fijo.
- Misty: se reinician récords y fantasmas.

## 0.0.131
- Misty Cliffs vuelve al modelo original sin tocar: sin calzada nueva, rellenos ni recortes. El kart pisa la altura real del suelo (mapa de alturas) y el gran salto vuelve a ser un salto: rampa y caída a la playa.
- Misty: las rocas, paredes y bordillos del modelo se chocan tal cual. Fuera también el arco de salida con el logo del juego original. Se reinician récords y fantasmas.
- Kartódromo: todo el recinto un 65 % más grande que la escala real.
- Kartódromo: los neumáticos, vallas, muros, edificios y camiones del modelo se chocan. Donde la hierba no tiene barrera, una fila de neumáticos (también entre tramos paralelos) impide atajar. Fuera los muros invisibles.
- Kartódromo: se reinician récords y fantasmas.

## 0.0.130
- Misty Cliffs: fuera la roca que tapaba la entrada de la cueva. Era un faldón de roca que la app añadía bajo el tramo de arriba y bajaba hasta cruzar el camino de abajo.
- Carteles, postes y piedras pequeñas que pisan el camino se quitan enteros: no quedan objetos rotos ni invisibles con los que chocar.
- Los escalones del modelo junto al camino (como el muro de hormigón de la bajada) se quedan como en el original y hacen de muro. Fuera la rampa rara.
- Kartódromo: un 20 % más grande. La hierba frena mucho más y se corre por todo lo que no es hierba.
- Kartódromo: neumáticos, muros, vallas y edificios se chocan. Donde no hay barrera, una fila de neumáticos a 7 m impide atajar.
- Kartódromo: se reinician sus récords y fantasmas.

## 0.0.129
- Circuito nuevo: Kartódromo Nóvaya Zariá, un club de karting real con nombre inventado. Salida junto al edificio azul, hacia la izquierda mirándolo. Modelo de 826.000 a 139.000 triángulos y de 155 a 6,8 MB.
- Se corre por el asfalto, las placas de hormigón y los pianos; la hierba frena mucho.
- Pianos altos: cada rueda que los pisa da golpes que desplazan y giran el kart y quitan algo de agarre. El kart bota y la cámara tiembla.
- No entra en el sorteo del reto diario hasta que se dé por bueno.

## 0.0.128
- Misty Cliffs: fuera de la rampa el suelo y la roca del modelo ya no se cortan. Solo se hunden bajo la calzada, y el borde baja en rampa suave. Sin agujeros entre roca, tierra y exterior, ni piezas flotando.
- Fuera los bordillos y zócalos añadidos: queda el borde de piedra original. El faldón de la calzada baja justo hasta el suelo que tiene debajo.
- Bajada del faro: la calzada sigue el camino original. Se reinician récords y fantasmas de Misty.

## 0.0.127
- Misty Cliffs, cueva: vuelve el borde de piedra clara del original con su pared de roca cayendo al foso. Se quitan las bandas planas de tierra que lo tapaban.
- La roca de la cueva queda cerrada: ya no se ve el mar por la pared. Se conserva el saliente de piedra alto.
- Salida del faro y bajada hacia el desfiladero: mismo borde de piedra hacia la playa. Fuera los muros oscuros y los restos de roca que asomaban.
- Las piezas del interior de las curvas cerradas ya no se retuercen.
- Mismo trazado y alturas: no se pierden récords ni fantasmas.

## 0.0.126
- Misty Cliffs: se respeta el modelo original. Cuando una roca estorba se aparta la calzada (hasta 2,7 m) en lugar de cortar o mover la montaña. Ya no se arrancan piezas del paisaje.
- La rampa sube con el camino original hasta el borde del cortado y baja desde allí, sin atravesar la montaña.
- Rellenos de tierra y zócalos de roca donde se veía el mar por debajo de las paredes. Cuerdas solo en los bordes sin pared.
- Mar y cielo nuevos: el horizonte se difumina en bruma, con nubes, bancos de niebla y oleaje. Luz más cálida. Se quitan las dos láminas de mar del modelo, que acababan en seco.
- El trazado cambia: se reinician los récords y fantasmas de Misty.

## 0.0.125
- La app ya no puede mezclar versiones: se recarga cuando hay una nueva (nunca en mitad de una vuelta) y no usa un modelo de circuito que no sea el de su código. Con una app vieja abierta, Misty salía sin suelo y con muros invisibles.
- Antes de la vuelta lanzada el kart va sobre raíles por el centro: no puede chocar.
- Mario Circuit 3: el suelo sale del propio modelo. Fuera del asfalto y los pianos se frena mucho (unos 38 km/h con las dos ruedas fuera).
- El fantasma sale con el kart, color y calcomanía con los que se marcó el tiempo. Los fantasmas anteriores salen con el kart de serie.

## 0.0.124
- Misty Cliffs: arcén de roca en los tramos altos, que tapa la rendija por la que se veía el mar al pie de las paredes.

## 0.0.123
- Ajustes rehecho: nada se aplasta ni queda tapado, interruptores claros y campo de código visible. Cabecera y botón «Listo» fijos.
- Misty Cliffs: calzada reconstruida con las mismas alturas que usa la física (el kart ya no se hunde ni flota), rampa seguida en lugar del gran salto, meta en la recta llana y sin escalones. Las rocas invaden menos (siempre queda paso) y el piloto automático las atraviesa.
- Mario Circuit 3: vuelven las colinas del fondo, colores más vivos, nubes blancas y se quitan las piezas duplicadas del modelo.
- Piloto más detallado (casco integral, guantes con dedos, peto, botas) y con más animación (peso del cuerpo, golpes, respiración, puño en alto al acabar).
- Las cajas ya no dan repetidos mientras quede algo de esa rareza.
- 14 objetos nuevos (6 calcomanías, 3 cascos, 3 monos y 2 colores) y nombres nuevos. Los cascos y monos ya no llevan el tipo en el nombre.
- Caché de la app renovada.

## 0.0.122
- Dos circuitos importados, jugables en la fila nueva «Circuitos ficticios» (junto con la Gran Muralla): Misty Cliffs y Mario Circuit 3. Entran en el sorteo del reto diario a partir del 27 de noviembre.
- La física sigue la línea central sacada de la calzada del propio modelo, con sus alturas; en Mario Circuit 3 los muros están donde las barreras.
- En Misty Cliffs las rocas y paredes que invaden el camino son sólidas. El corte de la recta baja se desciende pegado al suelo (todavía sin salto).
- Herramienta nueva: `tools/prep-tracks.mjs`.

## 0.0.121
- El kart es mucho más rápido: punta de 47 m/s en lugar de 35 (el antiguo dorado llegaba a 38), más aceleración y agarre. Hay que frenar antes de las curvas. Pasa a llamarse «Kart de serie».
- Garaje, tienda y catálogo: colores y pinturas como cuadrados redondeados y todas las casillas con el borde del color de su rareza.
- Kart estándar más pequeño. En los karts pequeños el piloto es menor y va agazapado.

## 0.0.120
- Un solo kart: el Kart de alquiler, que empieza solo en rojo. Desaparece el selector de color libre y el segundo kart; todos corren igual.
- 12 carrocerías nuevas como objetos: 6 de pizzería (raras), 5 de caramelo (épicas) y el Kart estándar (legendaria).
- 8 colores (comunes), que se van consiguiendo, y 5 calcomanías (raras): franjas, cuadros, camuflaje, llamas y rayo.
- Primera versión del piloto: propio, hecho por piezas, con el casco del perfil y 8 monos. Se sienta en cada kart, mueve las manos con el volante, mira hacia la curva y se inclina.
- Garaje rehecho: carrocería, color, calcomanía, mono, casco y dorsal.
- Código de cuenta completa en Ajustes y pantalla de catálogo con todo el contenido.
- La caja pasa a ser un paquete de recambios de cartón con precinto, etiqueta y pegatinas; las animaciones se mantienen.
- Créditos de los modelos en Ajustes y en `docs/CREDITOS.md`.

## 0.0.119
- Sonido: la vista previa del motor del Garaje ya no sigue sonando por encima del motor en carrera (fallo desde la 0.0.117).
- Rendimiento: los muros de neumáticos se dibujan por parcelas, solo los que se ven, con menos triángulos y sin sombra. En Asupark, de unos 1.970.000 triángulos por fotograma a unos 310.000.
- Los materiales de la pista y de los fantasmas se preparan antes de salir, para evitar el tirón al cruzar la meta.
- Reto del día: siempre con el Kart de alquiler (en Asupark salía por descarte), y la pantalla lo dice.

## 0.0.118
- Android: arreglado el desplazamiento con el dedo en Correr, ficha de circuito, Garaje y Perfil (una regla antigua desactivaba los gestos).
- Arreglado: desde la pausa, «Ver clasificación» y «Ajustes» quedaban tapados (error de la 0.0.117).
- Clasificaciones con un único diseño: reto diario (con sectores), tus vueltas, resultados, clasificación en carrera, Tiempos y ficha de circuito. La pantalla del reto usa el mismo estilo que la app.
- Tienda: caja diaria, caja de boxes, caja podio, tres ofertas al día y colección. Se entra desde el saldo, arriba a la derecha. La música pasa a Ajustes.
- Apertura de cajas en 3D: la caja bota en mitad de la pista, entre neumáticos, herramientas, piezas y karts, y una ruleta horizontal frena en el premio.
- Premios (pestaña lateral en Correr): racha de siete días y tres misiones diarias.
- 20 cosméticos provisionales: pinturas con acabados (mate, metalizado, neón, cromo y oro) y cascos nuevos.
- El saldo es de prueba y se guarda en el dispositivo. Propuesta de cifras en `docs/ECONOMIA.md`.

## 0.0.117
- La app tiene cabecera y barra inferior fijas: Campeonatos, Garaje, Correr (en el centro), Tiempos y Perfil se abren como pestañas, sin taparlas.
- Un solo tema, oscuro. Se quita el modo claro y el sistema que invertía los colores.
- Correr: reto diario, campeonatos y entrenar en tres zonas con su propio delineado. Cada circuito de entrenamiento tiene ficha con su trazado, tu mejor vuelta, el récord y los más rápidos.
- Campeonatos: de cada uno se ve la carrera de hoy, el botón para correrla y la clasificación resumida. El chat, la puntuación y la vitrina se abren entre la cabecera y la barra, en oscuro.
- Garaje nuevo: foto del kart con tu color y dorsal, prestaciones y personalización. Los karts pasan a llamarse «Kart de alquiler» y «Sodi Sigma».
- Tiempos nuevo: selector con el trazado, récord en grande y clasificación. Solo cuentan las marcas hechas con karts.
- Perfil nuevo: ficha de piloto con casco, cuenta, trofeos y amigos.
- Logo e iconos nuevos: un circuito que dibuja una K con la línea de salida en amarillo.
- Se quita el aviso de instalar la app. El menú ya no dibuja un fondo 3D que quedaba tapado.

## 0.0.116
- Imagen nueva de KartlosApp: dorsal amarillo con piano rojo y blanco, tipografía Barlow (inspirada en la señalización de carretera), asfalto y hormigón. Iconos nuevos de la app.
- Inicio rehecho: reto diario, campeonatos y «Entrenar» con el dibujo de cada circuito. Barra inferior con Inicio, Campeonatos, Garaje, Tiempos y Perfil, con ficha deslizante.
- Sin rivales de IA: se quitan los modos Carrera y Gran Premio de la interfaz.
- Solo karts: el reto ya no sortea coche y desaparece el premio «Lentorro».
- Se quita el menú de comandos, y los textos van sin puntos intermedios ni títulos en mayúsculas. «Liga» pasa a «campeonato» en las pantallas principales.
- Asupark y Fórmula 0: exterior de polígono industrial (naves, calles, valla, camiones, aparcamientos, farolas y tendido), sin vegetación. Fuera la noria, la carpa y los globos.
- Filtro de nombres ofensivos: se ocultan en la app y no se pueden registrar. Falta ejecutar `supabase/moderation.sql` en la base de datos.

## 0.0.115
- Nuevo nombre: **KartlosApp**.
- Se quita el circuito Kartlos del juego (era un trazado falso de Arabia Saudí).

## 0.0.114
- Modo solo karts (fase 1 del documento maestro): se ocultan todos los coches que no son kart y los circuitos que no son de karting. Quedan Kart 125cc (y superkart), Fórmula 0, Asupark y la Gran Muralla. Se ocultan, no se borran: la lista está en `src/visible.js`.
- La selección guardada vuelve una vez al primer circuito visible.
- Los tests de superficies usan la lista completa de coches (`ALL_CARS`), para seguir probando la física de todos.

## 0.0.113
- Documento maestro (`DOCUMENTO-MAESTRO.md`): el juego pasa a ser solo de karts reales, con campeonatos de liga por rotación de circuitos, reto diario ficticio para Instagram, piloto 3D personalizable y tienda con cajas. Sin cambios de juego todavía.

## 0.0.112
- Móvil: la barra inferior (Inicio · Ligas · Ranking · Amigos · Perfil) queda pegada al borde de la pantalla; antes dejaba unos 16 px de hueco en iPhone.
- App instalada en la pantalla de inicio: como su sesión no se comparte con Safari, la tarjeta de ligas explica que hay que iniciar sesión dentro de la app, con un botón directo.

## 0.0.111
- Escritorio: el inicio ocupa una columna centrada de 720 px en lugar de quedar pegado a la izquierda.
- Escritorio: «Comandos Ctrl K» se ve en una sola línea y con forma de pastilla.
- Móvil: el aviso «Instala Daily Lapp» se lee en dos líneas y la X ya no es un círculo negro.

## 0.0.110
- Modo oscuro: botón luna/sol arriba a la derecha del inicio; se recuerda la elección.
- Vitrina: Calendario y Carreras unidos. Se ve el calendario de la temporada y al tocar una carrera sale su detalle (con «‹ Calendario» para volver).

## 0.0.109
- Selector Chat · Puntuación · Vitrina sin inclinación ni cursiva (se veía mal y a veces se descuadraba).

## 0.0.108
- Vitrina integrada en la barra de la liga: Chat · Puntuación · Vitrina. Desaparecen los iconos del trofeo, calendario y días de la cabecera.
- La vitrina agrupa Calendario, Carreras, Pilotos y Premios sin repetir la clasificación (que queda en Puntuación). Tocar una carrera del calendario abre su detalle.
- Pilotos abre por defecto tu ficha.

## 0.0.107
- Vitrina de la liga (icono del trofeo en la liga), inspirada en Resultados de la app de la F1: pestañas Carreras, Pilotos y Premios.
- Selectores en pastilla (temporada, circuito, piloto) que abren una hoja inferior con «Hecho».
- Premios: campeones por temporada, récords de la liga (campeonatos, victorias, podios, mejor vuelta) y vitrina de cada piloto.
- Nueva función `league_hall` en Supabase.

## 0.0.106
- Inicio más limpio: se elimina la interfaz clásica y su selector, y el aviso de sanción de la FIA.
- Reto del día compacto: bandera pequeña, circuito más estrecho y coche bajo el nombre; menos texto.
- Ligas con más presencia: posición, podio con cascos, día de temporada con barra y puntos grandes.

## 0.0.105
- Chat de liga: las tarjetas de tiempo se reorganizan (nombre y detalle a la izquierda, tiempo y hora a la derecha) y ya caben con nombres largos.
- Botones de repetición sólidos (morado «Su vuelta», amarillo «Todos») con buen contraste sobre cualquier fondo.
- «Compartir» en la repetición ya no graba ni descarga nada: comparte un enlace (WhatsApp u otra app) que abre la repetición directamente para los miembros de la liga.

## 0.0.104
- Botón «Compartir vídeo» en las repeticiones: graba la repetición completa (cinemática) y la comparte por WhatsApp/otras apps, o la guarda como vídeo si el dispositivo no puede compartir archivos.

## 0.0.103
- Repeticiones en el chat de la liga: cada aviso de tiempo lleva «Su vuelta» y «Todos» (repetición con todas las vueltas del día) para elegir cuál ver.
- Al abrirse el día nuevo (04:00) aparece como primer mensaje del chat «Resultado de ayer»: podio, botón por piloto y «Ver la repetición con todas las vueltas».
- La repetición de todos también está disponible durante el día (provisional) desde la pestaña de días.

## 0.0.102
- Repeticiones de liga: en la pestaña de días, cada piloto tiene «Ver su vuelta» (su mejor vuelta del día, con la trazada coloreada por velocidad) y, al acabar el día, «Repetición del día · todos los pilotos»: todos los fantasmas juntos con cámara cinemática (persecución, lateral, aérea, a bordo, cenital), trazadas de cada color, torre de posiciones, línea de tiempo y velocidad 0,5×/1×/2×.
- Las vueltas de repetición se guardan solo 24 horas: se ven las de hoy y las de ayer; un borrado diario elimina las anteriores.

## 0.0.101
- Farolas de la Riviera: sin haz de luz sobre la pista; solo un brillo pequeño y suave alrededor del farol.

## 0.0.100
- Riviera al atardecer: halos de las farolas casi al mínimo (solo un resplandor muy tenue) y charco de luz más discreto. Luz ambiental y del sol subida un poco para que el escenario no quede tan oscuro.

## 0.0.99
- Farolas de la Riviera con halo más suave y dilatado: dos capas de luz muy difuminadas en lugar de un foco intenso, charco de luz más amplio y tenue, y el farol algo menos saturado.

## 0.0.98
- Riviera · Italia al atardecer (hora dorada): el sol baja sobre el agua con disco y resplandor, cielo con banda naranja y lavanda, nubes teñidas, niebla cálida y luz rasante naranja con relleno azulado en las sombras. Sombras largas y reflejo del sol en el lago.
- Las farolas están encendidas, con farol brillante, halo borroso y charco de luz cálida sobre el asfalto. Ventanas de las casas encendidas con su resplandor, y arcos del Coliseo iluminados desde dentro con focos al pie.
- Faros del coche con resplandor suave al atardecer. Los halos son un único InstancedMesh, así que casi no cuestan rendimiento.

## 0.0.97
- Riviera · Italia, mucho más detallada: casas con zócalo de piedra, impostas, cornisa, tejado de tejas, ventanas con marco, contraventanas, balcones de forja, macetas, puertas y tiendas con toldo.
- Paseo del lago con balaustrada de balaustres torneados, pilastras con remate, farolas clásicas, bordillo y aceras de losa. Muros de mampostería irregular.
- Coliseo con arcos huecos de verdad, columnas adosadas, ático, galería interior y graderío; arco de triunfo de tres vanos.
- Cipreses, pinos piñoneros, olivos, adelfas en flor, matas de hierba y rocas; coches de época aparcados, terrazas con sombrillas, barcas y veleros, pueblos en la otra orilla y lago con ondas en movimiento.

## 0.0.96
- Nuevo circuito de prueba «Riviera · Italia» (781 m) con estilo PS2: pocos polígonos, color por vértice con sombreado horneado, texturas pequeñas y luz cálida de tarde.
- Paseo junto al lago con pretil de piedra y farolas, pueblo de casas con contraventanas, cipreses y pinos piñoneros, coliseo con arco de triunfo, casas de colores en el acantilado (estilo Cinque Terre), barcas y montañas con bruma.
- Rendimiento: el entorno va en muy pocas mallas y los circuitos PS2 renderizan a menor resolución interna. No entra todavía en el reto del día.

## 0.0.95
- Seguridad: el servidor toma el piloto de la sesión (no del cliente) al enviar tiempos del reto y usar intentos.
- Si falla el envío del tiempo del reto, se avisa y se reintenta solo (cola local, también al recuperar conexión).
- Chat de liga: solo se ve el del día. Los avisos de tiempos indican posición, puntos y diferencia con el líder.
- Puntuación: barra frente al líder, puntos de hoy, victorias, días, mejor tiempo y tiempo de hoy de cada piloto.
- El sorteo animado del circuito y el coche solo sale la primera vez de cada día.

## 0.0.94
- Comunicado de la FIA: sanción de 100 puntos a fredillotraviesillo (Liga Granjo, Gran Premio de Suiza). Aviso en el inicio para todos, con el documento y apelaciones públicas (solo el sancionado puede apelar).
- Liga: los 100 puntos se restan en clasificación, el chat muestra la sanción (pulsable) y la gráfica marca el punto con «!» y la caída de −100.

## 0.0.93
- Interfaz nueva con identidad propia de Daily Lapp: inclinación del logo en placas, pestañas y botones, bordillos rojo y blanco, bandera a cuadros y fondo de líneas de velocidad (sin los puntitos).
- Liga: contador de días de la temporada por segmentos, podio con cajones 2-1-3 y diferencias, «Vuelta más rápida de hoy», avisos de tiempos como torre de cronometraje, gráfica sobre asfalto con meta a cuadros y clasificación con posición en placa y distancia al líder.
- De la pantalla de liga ya no se sale deslizando hacia abajo: solo con la flecha. Si la abriste desde el inicio, la flecha vuelve al inicio.
- Deslizar para cerrar ya no se activa si la pantalla está desplazada hacia abajo.

## 0.0.92
- Nueva interfaz más simple y «cartoon» (rojo, negro y blanco) que convive con la actual: el botón Clásica / Nueva del inicio (y de Ajustes) cambia entre las dos al momento y se recuerda.
- Ligas en la interfaz nueva: todo en una pantalla, con temporada y días que quedan, podio de hoy con tiempos, mejor del día y Chat / Puntuación. La puntuación tiene gráfica de puntos por día y tarjetas por piloto con puntos, días ganados y mejor tiempo.
- Inicio en la interfaz nueva: reto del día y ligas arriba, modos en fichas grandes y barra inferior blanca.
- Ajustes simplificados: volumen fijo (motor 20 %, música 50 %) con interruptores de sonido, música y música al conducir; fuera las barras de volumen y de cámara y la opción de quitar fantasmas. Nombre, bandera y casco pasan a Perfil.

## 0.0.91
- Nueva marca **Daily Lapp**: logo, wordmark, iconos de la app (PWA), favicon y nombre en toda la app.
- Iconos propios en lugar de emojis; superficies planas y botones sin degradados ni brillos para quitar el aspecto genérico.
- Carga con animación basada en el logo (arranque, botones, tablas, radar y globo).
- Inicio rediseñado en tres bloques: Hoy, Tus ligas y Más modos. Muestra todas tus ligas con temporada, día, posición, puntos, si has corrido hoy y el campeón anterior.
- El reto del día ya no enseña circuito ni coche hasta que los descubres al entrar.
- Globo y radar más ligeros: textura precalentada, menos geometría y resolución limitada.

## 0.0.90
- Experiencia pulida (recomendaciones de diseño):
  - Esqueletos de carga con la forma del contenido (ligas, liga, chat, reto, perfil, clasificación) en lugar de «Cargando…».
  - Datos al instante desde caché y refresco en segundo plano (ligas, liga, resumen, racha); precarga en reposo de lo siguiente que vas a abrir.
  - Acciones optimistas con marcha atrás si falla: enviar mensaje, reaccionar y apostar.
  - «Deshacer» al salir de una liga (se confirma a los 6 s o al cerrar la app) en vez de un cuadro de confirmación.
  - Menú de comandos con Ctrl/⌘+K (o «/») y atajos D, L, T, R, C, A, P, S, M en el inicio, con pistas visibles solo con teclado.
  - El botón Atrás cierra la pantalla abierta (Android/PWA) y se pueden cerrar deslizando hacia abajo; las pantallas entran con transiciones interrumpibles y el inicio/ligas usan transición de vista.
  - Imágenes que aparecen desde un desenfoque, cifras tabulares, titulares equilibrados, radios unificados (8/12/16) y esquinas suaves donde el navegador las admite.
  - Zonas táctiles de 44 px y márgenes seguros en las pantallas.
  - Sin dobles envíos: peticiones idénticas se unifican, el chat lleva identificador, las reacciones fijan estado y crear liga repetido devuelve la misma.

## 0.0.89
- Ligas y reto del día, más vivos:
  - Racha diaria 🔥 (días seguidos corriendo el reto), visible en el reto, en las tablas y en el perfil.
  - Resumen diario de la liga (ganador, remontada, Lentorro) que se puede compartir como imagen.
  - Fantasma de un amigo: corre contra su vuelta del día con un fantasma dorado.
  - Predicción diaria: apuesta quién ganará; acertar da +1 punto.
  - Calendario de la temporada estilo F1, con los días futuros ocultos.
  - Fin de temporada: podio, trofeos en el perfil y Lentorro de la temporada.
  - Chat con reacciones y mensajes automáticos (nuevo líder, quién ya ha corrido).
- App instalable (PWA): icono, pantalla completa, funciona con mala cobertura y tarjeta para instalarla (con instrucciones para iPhone).
- Avisos push (configurables en Ajustes): cuando te quitan el liderato, nuevo reto por la mañana y recordatorio por la tarde con tu racha.

## 0.0.88
- Lavado de cara en móvil:
  - Clasificación, ajustes, perfil, música, pausa y resultados se abren a pantalla completa, con el botón de cerrar fijo abajo.
  - En la clasificación, circuitos y categorías van en una fila que se desliza, y se ve la lista entera sin una caja con scroll dentro.
  - En la tabla del reto del día, los sectores pasan debajo del nombre para que se lean el tiempo y la diferencia.
  - Contrarreloj y Racing: el botón JUGAR queda abajo, al alcance del pulgar, y circuito y coche ocupan el ancho completo.
  - Selección de circuito con un globo más pequeño y más lista; categorías de coches en una fila deslizable.
  - Ajustes como lista de opciones a ancho completo.

## 0.0.87
- Nuevo menú de inicio tipo app: arriba el reto del día; justo debajo las ligas (tus ligas con posición y puntos, crear o unirte); luego Contrarreloj y Clasificación; y «Racing» (Carreras y Gran Premio) en una sección discreta al final. Barra inferior con Inicio, Ligas, Ranking, Amigos y Perfil; la música y los ajustes pasan arriba a la derecha.
- Premio Lentorro: ahora es el jugador con menos puntos de la liga, siempre que ayer haya corrido el reto (si el último en puntos no jugó, no hay Lentorro ese día). Se marca con 🐌 en la clasificación de la liga y se avisa en el inicio.

## 0.0.86
- Ligas de amigos (botón «Ligas» del menú): crea una liga, invita por WhatsApp o enlace (?liga=CÓDIGO, te une al instante tras entrar) o únete con el código de 6 letras.
- Temporadas de 14 días sobre el reto diario con puntos de F1 (25-18-15-12-10-8-6-4-2-1): clasificación con victorias, podios y mejor tiempo, y pestaña «Días» con el tiempo, la diferencia, los puntos, los sectores y los intentos de cada piloto cada día.
- Chat de la liga integrado (se actualiza solo).
- Cada intento oficial del reto diario queda registrado en el servidor.
- Premio Lentorro: el último de cada día en su liga puede elegir al día siguiente entre el coche del reto o 3 de una categoría superior. Se ve con un 🐌 en la liga.

## 0.0.85
- Palomring: el salto está ahora justo después de la salida y la recta es unos 70 m más larga, así aterrizas antes de la siguiente curva sin chocarte.

## 0.0.84
- Nuevo circuito: Palomring · Cielo. Trazado en forma de paloma (~1,24 km) con cruce en puente sobre túnel, curvas cerradas y un salto altísimo, entre nubes. El público son palomas y gente con cabeza de paloma, y los únicos anuncios son carteles de PalomApp, todos distintos y con mensajes graciosos.
- Un 80% menos de vallas de PalomApp en el resto de circuitos.
- Focos nocturnos continuos que cubren toda la pista (sin huecos), ahora también en Ardenas.
- Túnel y puente del cruce a distinta altura para que no se solapen.

## 0.0.83
- Tierra del Rally Safari más real y pesada: textura de 1024 px con roderas, guijarros, grietas secas y relieve.
- Polvo realista: estela baja y ancha tras cada rueda que se queda flotando, chorro de tierra por las ruedas motrices y columna densa detrás del coche al ir rápido o derrapar.
- Porsche 911 SC Rally: ahora lleva interior (salpicadero, volante, baquets con arneses, jaula antivuelco, rueda de repuesto), retrovisores exteriores e interior, faros de rally y faldillas antibarro.
- Vallas publicitarias de PalomApp a ambos lados de casi todos los circuitos.
- Circuitos nocturnos: torres de focos de estadio a lo largo del trazado, con haz de luz visible y charcos de luz sobre el asfalto.

## 0.0.82
- Rally Safari: fuera los agujeros; ahora hay badenes (subes y bajas rápido de desnivel) en cuatro rectas.
- Tierra mucho más resbaladiza: agarre, tracción y frenada bajan para todos los coches. El Porsche 911 SC Rally 4x4 conserva casi todo el agarre y es el único que se maneja bien.
- Público del circuito: integrantes de tribus africanas con lanza alrededor de la pista.

## 0.0.81
- Nuevo circuito: Rally Safari · Kenia. Tierra roja deslizante (África), horquillas apiladas inspiradas en el circuito de motocross de la foto, 1,8 km.
- Peraltes en cuatro curvas rápidas, baches repartidos por las rectas (frenan y sacuden), tramos de arena y grava, y un salto de rally sobre un vado de agua.
- Entorno de sabana: balas de paja, acacias, baobabs, chozas, volcán al fondo, público, carpas y camiones de asistencia, polvareda tras los coches y salpicaduras en el vado.
- Nuevo coche: Porsche 911 SC Rally 4x4 (grupo Rally). Tracción total, más agarre, frenada y tracción en tierra, grava, arena y nieve; en asfalto es un coche normal.
- Nuevo logo de PalomApp en los anuncios.

## 0.0.80
- Publicidad de PalomApp en los circuitos: vallas y cuñas de espuma con el banner «PalomApp · Próximamente en Google Play (Android)».

## 0.0.79
- Kart Dorado más competitivo: velocidad máxima 38, aceleración 13,2, giro 3,8 y agarre 18.
- Kart Dorado con modelo propio: carrocería metálica dorada, dorsal dorado con número negro y llama de escape dorada.

## 0.0.78
- Nuevo coche: Kart Dorado, en el grupo Karts. Mismo modelo que el Kart 125cc, pintado en dorado de serie, con un poco más de velocidad, aceleración, giro y agarre.

## 0.0.77
- Magarigawa Club reducido a escala de juego (unos 1,9 km): pista más estrecha, curvas más cerradas y rectas hacia la horquilla mucho más cortas. Se descartan sus tiempos anteriores.
- Nuevo circuito de karts: Gran Muralla (China), sobre muros de piedra almenados con horquillas apiladas, un puente sobre otro tramo, torres, puertas y picos kársticos.

## 0.0.76
- Nuevo circuito: Magarigawa Club (Japón), calcado de la foto aérea: 3,5 km, 22 curvas, grandes desniveles, escapatorias de asfalto azul, pianos blancos y negros, club blanco junto a meta y montañas de bosque cerrado.

## 0.0.75
- Perú: tribuna de madera con techo de paja y postes de troncos.
- Circuito de juguete: casas-seta con puerta, ventanas y chimenea.
- Reto del día especial: Madring, con acceso por contraseña solo durante esta jornada.

## 0.0.74
- Madring: se descartan los tiempos hechos con el trazado anterior.
- Tribuna principal corregida: orientada hacia la pista y colocada donde no toca ningún tramo del circuito.
- Móvil: nuevo icono de disco de freno y botones rojos translúcidos.
- Spa: sin charcos ni barro.
- Circuito de juguete: público de setas con sombrero picudo.
- Perú: guerreros tribales con lanza y plumas, y muchas más chozas.

## 0.0.73
- Paso de peatones propio en cada circuito (aceras en Madrid, losas en Mónaco, caminos de tierra, arena, nieve pisada, tablones en Perú…) a la altura de la pista, con talud de hierba hasta el terreno: nadie flota.
- Más público, sobre todo animando en las gradas.
- Madring: alturas progresivas sin escalones y sin saltos en la chicane.
- Móvil: freno también a la izquierda, con icono y botones mucho más discretos.
- HUD más grande en móvil y ordenador: tiempos, sectores, minimapa y panel de récord.
- El récord muestra quién lo tiene en tu categoría; se quita el récord global de pista.
- Carteles de Madrid con la tipografía del juego.

## 0.0.72
- Vallas y pianos ya no se pliegan hacia la pista en curvas de 90° y horquillas: el vallado interior termina en un vértice limpio y el piano se estrecha en las curvas muy cerradas.
- Exteriores aún más frondosos en todos los circuitos, con flores, más arbustos y más árboles.
- Gente: paseantes en distintas direcciones, público animando, saltando y aplaudiendo, y gente en balcones (Madrid y Mónaco). Animados en la GPU, sin coste apreciable.
- Clasificación rehecha: medallas de oro, plata y bronce, nombre en blanco y coche debajo.
- Menú principal: el reto queda como tarjeta (su clasificación se abre al entrar), selección de circuito y coche compacta, y debajo la clasificación de la combinación elegida.
- Pausa: nueva opción «Ver clasificación» durante la carrera.
- Contrarreloj normal: el piloto automático te suelta antes de la meta con la cuenta 6-5-4-3-2-1, como en el reto del día.

## 0.0.71
- Madring: mismo dibujo del plano con curvas mucho más largas y duras, rectas entre ellas, solo tres chicanes y pista más estrecha (como Mónaco). 2,05 km.
- Selva Amazónica: otra vuelta más cerrada y técnica, con horquillas y pista estrecha (2,04 km). Tiempos anteriores de Perú y Madring descartados.
- Exteriores de todos los circuitos mucho más llenos con elementos ligeros: fondos en anillo, bosques, casas, campers, rocas, molinos, público, bandadas de pájaros y detalles propios de cada país.
- Madrid: menos Celonis (solo sus dos pórticos), vallas de Burger King, más banderas de la Comunidad, cartel de la curva de Valdebebas legible y ciudad mucho más densa con coches, farolas y grúas.
- Selector de circuitos: el globo ya no oscila, las etiquetas llevan nombre y se separan solas para poder pulsar cada circuito, y en móvil la lista va bajo el globo y se desliza con normalidad.

## 0.0.70
- Circuito nuevo: Madring · Madrid (España, en el globo). Calcado del plano oficial y encogido a 1,94 km para que sea técnico: meta junto a IFEMA, Ribera del Sena, dos túneles bajo la M-11 y la curva peraltada de Valdebebas.
- Entorno propio: pabellones de IFEMA, gradas donde marca el plano, M-11 con tráfico, Cuatro Torres, torres KIO, Puerta de Alcalá, bloques madrileños y parque de Valdebebas.
- Banderas de la Comunidad de Madrid, muchas vallas de Traced, vallas de Celonis y pórticos sobre la pista con el logo y la fecha 01/02/2027.

## 0.0.69
- Selva Amazónica (Perú) rediseñada: más compacta (1,9 km) y técnica. Mantiene la recta larga y las curvas rápidas, pero añade horquillas cerradas (hasta ~15 m de radio), eses y un tramo revirado; el cruce en puente se conserva.
- Todos los tiempos y fantasmas anteriores de Perú se descartan (trazado nuevo). Para borrarlos de Supabase: ejecutar `supabase/cleanup-layout-records.sql`.
- Selva más alta y tropical: árboles gigantes de 55-85 m con raíces tabulares, árboles medios y palmeras mucho más altos, y ruinas incas escalonadas entre la vegetación.
- Pájaros: de vez en cuando cruza una bandada por el cielo (siluetas oscuras o guacamayos rojos y azules), con coste mínimo.

## 0.0.68
- Scroll táctil arreglado en todas las pantallas: un reset global (touch-action:none) impedía deslizar al tocar casi cualquier elemento de menú, ajustes, música, perfil, ranking, reto, pausa y resultados. Ahora se desliza en vertical desde cualquier punto (los sliders y el globo siguen arrastrándose).

## 0.0.67
- Reto del día: el piloto automático te suelta ~6 s antes de la meta (con cuenta atrás) para que cruces lanzado y no pierdas la primera vuelta.
- Compartir por WhatsApp con enlace y mensaje propio: resultado de carrera, tiempo del reto, retar a un amigo e invitar amigos desde el Perfil.
- Enlace de invitación ?add=usuario: al abrirlo (con sesión) envía la solicitud de amistad automáticamente.

## 0.0.66
- Suspensión: los F1 la tienen durísima como los karts (casi sin cabeceo ni balanceo, rebote seco en los pianos) y los coches de competición la tienen dura.

## 0.0.65
- Sonido del radar rehecho: motor grave con Doppler realista y sin zumbido constante, murmullo de calzada para el tráfico y impresora tipo matricial.

## 0.0.64
- El radar precarga los modelos 3D al abrir el reto, así la animación arranca sin espera.
- Anuncio de PalomApp: «Paloma» en lugar de «una paloma».

## 0.0.63
- Radar del reto rehecho en 3D: calzada elevada sobre el agua vista desde arriba, tráfico con los modelos 3D reales a velocidad normal, señales de 50 integradas en la vía, cabina de radar y el coche del reto pasando a toda velocidad con flash.
- Multa simplificada: banda «TU COCHE PARA EL RETO», coche, velocidad medida, stats clave, multa y matrícula.

## 0.0.62
- Reto del día: radar en perspectiva sobre una carretera real (tráfico, señal de 50 integrada, cabina de radar) con sonido (motores con efecto Doppler, flash, impresora); multa refinada. Libres y clasificación: la primera vuelta del día sin referencia y después fantasma + diferencial de tu mejor vuelta de hoy (libres + clasificación). Anuncios de Traced y PalomApp con enlace.

## 0.0.61
- Reto del día rehecho: cambia cada día a las 4:00 (Madrid) con circuito y coche aleatorios (nunca repite el de ayer). 5 vueltas de práctica + 3 de clasificación, con un único intento extra por tipo tras ver anuncios (simulados por ahora); intentos controlados en el servidor. Sin fantasma ni diferencial: solo tiempo por sector. Clasificación estilo F1 con sectores y diferencias, pestañas Amigos / Global, visible en el menú. Animación de entrada: globo girando hasta el circuito y radar con multa del coche.

## 0.0.60
- Móvil: Música en cuadrados (2 columnas) con scroll propio y botón fijo; Ajustes redistribuidos (sliders en 2 columnas, opciones en cuadrícula, cabecera y botón fijos con scroll); Color y Dorsal del kart en una barra limpia de dos tarjetas.

## 0.0.59
- Móvil vertical compacto en todo: cabecera del circuito (bandera+nombre y logo arriba, info a un lado y trazado al otro, botón debajo), globo y lista de continentes más bajos, tarjetas de circuito y de coche mucho más pequeñas (2 columnas), barra de pintura/kart fija abajo en el garaje, pestañas de categoría con scroll lateral, ajustes/clasificación/perfil/música con menos relleno.

## 0.0.58
- Móvil (Android e iPhone), revisado en vertical y horizontal y en pantallas pequeñas (360×640, 375×667, 390×844, 412×915, 844×390): en horizontal la selección de circuito y de coche ya no se sale de la pantalla y ocupa todo el alto.
- Ajustes en horizontal: ya no se corta a la derecha (antes quedaban los cascos y los botones fuera de vista); los botones de opciones son más grandes y se reparten en varias líneas.
- Botones «Listo/Cerrar» de Ajustes, Música, Clasificación y Perfil siempre visibles al final; campos de texto a 16 px para que iPhone no haga zoom al escribir; menos retardo al tocar.

## 0.0.57
- Fórmula 0: el circuito se corre ahora en el sentido contrario, con la misma salida y línea de meta. Se borran los tiempos anteriores de este circuito.

## 0.0.56
- Nuevo circuito de karts **Kartlos** (Asia · Emiratos): recreación del trazado real con su puente, en el que la recta diagonal pasa por encima de la pista; recta de meta, eses enlazadas y horquillas. Pabellón blanco, palmeras y logo propio.
- Mazda MX-5: pilotos traseros (se encienden al frenar).
- Mazda RX-7 Toon: las ruedas delanteras ya no van giradas.
- McLaren Toon: librea más clara y motor más bajo de volumen.
- VW Bora, Nissan Qashqai y Cupra León: pintura con más brillo y menos blanquecina. El Bora vuelve a mostrar los neumáticos.
- AC Cobra con neumáticos; Mercedes SLR en plateado brillante; BMW E30 con blanco más cálido y sin reflejos raros.
- Mini Cooper S: a elegir entre rojo y azul marino.
- Miniaturas del selector actualizadas.

## 0.0.55
- Noche Neón (Tokyo): proyectores LED con halo de luz a lo largo del circuito y carteles de neón tipo Blade Runner junto a la pista (NIPPON, RAMEN, HOTEL…) con tiras de color en cada torre.
- Coches: quitado el Mini Cooper S Clubman; karts un poco más lentos; Cupra León algo más equilibrado en su grupo; Ford GT Heritage pasa a Toon con su tamaño y stats; F1 Lotus, Ferrari 312 T, McLaren MP4/5 y MP4-23 y Renault R24 más pequeños; McLaren Toon más pequeño; E-Type y BMW E30 con la orientación corregida en la selección.
- Tiempos de karts y del Ford GT Heritage reiniciados, y récords de Karting y Asupark borrados por el cambio de trazado.

## 0.0.54
- Música: añadidas Disco Fever (musicmike), Tuber Groove (spudaimusic) y AMBER (trinity), con fade-out de 2 s.

## 0.0.53
- Fórmula 0: los muros de neumáticos rodean todo el trazado, pegados al borde del piano en las curvas y a la pista en las rectas. El choque con la valla sigue esa misma línea.
- Asupark: en las curvas los neumáticos se pegan al borde donde termina el piano; las rectas quedan como estaban.

## 0.0.52
- Asupark y Fórmula 0: las curvas cerradas tienen los vértices más suaves (un suavizado extra del trazado, con radio mínimo de 5,4 m y 6,2 m).
- Pianos interiores de las curvas: el doble de ancho (2,8 m), con transición suave y mismo ancho en la física del kart.
- Muros de los karts un poco más separados (7 m) para que quepa el piano doble, sin cambiar la separación entre tramos.
- Las gradas de la tribuna principal (pensadas para circuitos normales) no se usan en Fórmula 0 ni Asupark: el decorado propio ya trae gradas. Quitan las butacas que quedaban dentro del asfalto.

## 0.0.51
- Karts: los pianos ya no empujan al kart hacia fuera en las eses y horquillas; se pasan por encima sin pelear con la trayectoria.
- Decorado de Fórmula 0 y Asupark: el edificio de boxes y las gradas estaban girados y atravesaban la pista; ahora van a lo largo de la recta, y cada pieza (vallas, cartel, contenedores, gradas) se coloca comprobando que toda su huella queda fuera del asfalto.
- Muro de boxes y puestos de ingenieros: solo sobre el tramo recto de la salida, sin entrar en la curva siguiente.
- Bloques de neumáticos: no se colocan cerca de otro tramo de la pista.

## 0.0.50
- Música: 10 canciones nuevas (Koldo, Federico Cojones, El Cigala, Peter Sánchez, El Patica y más), con fade-out de 2 s en todas. Autores mostrados en el selector y en el aviso.
- Calamare en la M40 atribuida a El Patica y Roadtrip a la BoyBerry a Trakatrá.
- Barra "sonando ahora" fija en el menú principal, con el título, el autor y un ecualizador animado.
- Motor al elegir coche: el segundo acelerón arranca justo al empezar a bajar el primero.
- Humo en el escape de todos los coches (más denso al acelerar, bocanada al soltar el gas).
- Selector de circuitos: zoom más cercano al elegir Europa, móvil a pantalla completa (también la selección de coche), minimapa con trazado en una sola línea sin bordes, y el arrastre vertical del globo corregido.

## 0.0.49
- Selector de circuitos: globo terráqueo 3D que oscila de lado a lado (también se arrastra). Pines con la bandera de cada circuito y panel por continente (Europa, América, Asia) con la lista de circuitos; al elegir continente el globo gira y se acerca.
- Corregido el ancho del selector en pantallas medianas (se salía por la derecha).

## 0.0.48
- Garaje: cada stat lleva su número (km/h, aceleración, giro y agarre) para comparar. Kart algo más lento.
- Fórmula 0: la salida está justo tras la horquilla donde empezaba el sector 3, con la bandera a la izquierda, y el primer giro es a izquierdas. Neumáticos hasta el doble de altos en las curvas, y ya no se colocan neumáticos dentro de la pista en las curvas cerradas.
- Asupark: invertido, ahora sale hacia la derecha.
- Logos de Fórmula 0 y Asupark (mejorados de calidad) en la publicidad del trazado, en grandes carteles y en el selector.
- Entorno propio: Fórmula 0 con boxes, gradas, torres de focos, contenedores apilados y cartel gigante; Asupark con noria giratoria, carpa de circo, globos aerostáticos, boxes y gradas.
- Una sola bandera grande y elegante (mástil, tela ondulada) junto a la salida, en vez de varias.
- Minimapa sin círculo: solo el trazado, con viñeta de transparencia.
- Selector de circuitos rediseñado al estilo Gran Turismo: ficha grande con trazado, logo y récord, mapa mundi y carrusel con flechas (también teclado).
- Motor al elegir coche: acelerón suave con revoluciones aleatorias y, al bajar, otro más fuerte.
- Ruedas del kart: giro visual más lento para evitar el efecto estroboscópico.

## 0.0.47
- Música: solo los 6 temas de TeteCovers (fuera los sintetizados y la versión larga de Drifting after Baptism). Fade out muy suave al final de cada tema, el siguiente entra solapado y aparece un aviso con el título al cambiar de canción (también conduciendo). La música ya no se corta al entrar o salir de un circuito (se atenúa y sigue) y el primer tema se descarga al abrir el juego.
- Kart: miniatura nueva en el garaje; ruedas traseras corregidas (giraban descentradas); petardeo fuerte al soltar el gas con llamita en el escape.
- Fórmula 0: nuevo trazado muy revirado (el de la foto isométrica, ~820 m) y neumáticos de guardarraíl más realistas (negros, desgastados, algunos pintados, con irregularidades).
- Nuevo circuito Asupark (karting, ~910 m) basado en el trazado azul.
- Selector de circuitos: mapa mundi interactivo con cada circuito en su país y zoom a Europa.
- Menú de pausa: opciones Cambiar de coche y Cambiar de circuito.
- Garaje: al elegir un coche suena su motor (arranque, acelerones, desacelera y ralentí bajito).
- Minimapa: ahora gira contigo por defecto, más cerca, más nítido y con mejor diseño (circular al seguirte, con norte).
- Fantasmas: ya no van a tirones (usan la misma interpolación que tu coche) y el nombre no lleva reborde.
- Menú de inicio con el fondo y los paneles más translúcidos.
- Banderas del país del circuito en dos zonas de cada trazado.

## 0.0.46
- Música: 7 temas grabados de TeteCovers (Borja Riñón on the Piano, Calamare en la M40, Drifting after Baptism en dos versiones, Paco Galaxia, Roadtrip a la BoyBerry, Susurro de Bruno Pérez). Salen en el selector con autor y en la rotación aleatoria; se descargan solo al sonar.
- Kart: nuevo modelo 3D de kart 125cc (optimizado de 103 MB a 3,5 MB). Un único kart, con color libre y dorsal (0-99) editables en el garaje. Suspensión rígida: no cabecea ni balancea.
- Circuito Fórmula 0 (antes Kartódromo): guardarraíles de neumáticos apilados en rojo, blanco y negro, y pianos más altos.

## 0.0.45
- Cuentas: nuevo botón Perfil en el menú. Crear cuenta o entrar con usuario y contraseña (sin correo). Con la sesión iniciada, tus tiempos, fantasmas, bandera y casco se guardan con tu cuenta y tu nombre es tu usuario. Requiere ejecutar supabase/accounts.sql y tener «Confirm email» desactivado.
- Estadísticas: vueltas, circuitos, carreras, victorias, podios y récords. Las victorias y podios se registran al acabar cada carrera.
- Vitrina de logros: Rey de cada circuito y categoría, el más rápido en contrarreloj, jugador con más victorias, primera victoria, 10 victorias, trotamundos, etc.
- Amigos: añadir por nombre de usuario, aceptar o rechazar solicitudes y quitar amigos.
- Rivalidad: comparación circuito a circuito con un amigo (tu mejor tiempo por categoría contra el suyo, diferencia y marcador).
- Salón de la fama: ranking global de más récords y más victorias.

## 0.0.44
- Fantasma dorado online arreglado: la migración de Supabase nunca se había aplicado y la tabla no guardaba recorridos. Ahora se aplica (supabase/ghost-migration.sql, v2) y la base de datos solo da el fantasma si es EXACTAMENTE el de la mejor vuelta (guarda ghost_ms = lap_ms, comprueba que el recorrido dura lo mismo que la vuelta y borra el fantasma antiguo si el tiempo mejora sin él).
- La mejor vuelta real de cada categoría se consulta con una función propia (best_lap): si el mejor tiempo no tiene fantasma todavía, no se enseña el de otro piloto.
- El nombre del piloto flota translúcido sobre cada fantasma (dorado con corona = récord de la categoría; azul = tu mejor vuelta).
- Un fallo de red ya no desactiva el envío de fantasmas durante toda la sesión.

## 0.0.43
- Móvil: la tarjeta del reto del día ya no se solapa con la imagen del coche ni corta la fecha.
- Clasificación: las categorías vuelven a ser una cuadrícula de botones grandes (antes se deslizaban y cortaban la última).
- Asfalto: brillo húmedo suave en la Selva Amazónica y en Valle Verde, sin coste de rendimiento (solo parámetros del material).

## 0.0.42
- Nueva categoría Karts con 4 karts (Iniciación 100cc, Alquiler 200cc, Competición KZ y Superkart 250): modelo 3D propio con piloto y casco, mucho agarre, giro rápido y motores monocilíndricos agudos.
- Nuevo circuito: Kartódromo, pista estrecha y técnica (horquillas, eses y chicane) de unos 770 m con muros de neumáticos.
- Carteles de patrocinio con una marca local por circuito junto a los patrocinadores globales (Estrella Galicia, Hôtel de Paris, Spa Monopole, Inca Kola…).

## 0.0.41
- Cámara de PC más baja y más cerca del coche por defecto; en Ajustes hay dos deslizadores (distancia y altura). En móvil no cambia.
- Motores menos estridentes: menos agudos, silbidos de turbo/compresor y petardeos más suaves, filtro más redondo y una ligera inestabilidad natural del régimen.
- Minimapa: flecha del jugador orientada, rivales con borde y, al tocarlo o hacer clic, modo seguimiento (gira contigo y se acerca).
- Selva Amazónica (Perú): curvas más cerradas y complicadas (horquilla doble a la derecha, eses a ambos lados) manteniendo las rectas largas. Los tiempos del trazado anterior no cuentan (supabase/cleanup-layout-records.sql los borra online).

## 0.0.40
- Nuevo circuito: Selva Amazónica (Perú). Figura de ocho con un puente del propio circuito sobre sí mismo, curvas rápidas y dos eses, horquillas más anchas y tramos normales más estrechos, lagos, árboles gigantes y selva muy frondosa. Sin barro ni charcos y con un chaparrón local en un tramo.
- Ancho de pista variable (más ancho en curvas cerradas) y microclima de lluvia por tramos como nuevas capacidades del trazado.
- Se quitan el balanceo de copas y los mapas de relieve de la carretera (no se apreciaban) y baja la densidad de lluvia y hojas para ir más fluido.
- Spa: asfalto más oscuro y mate en vez de gris brillante; parches y grietas en el asfalto de todos los circuitos.
- Faros: haz largo y estrecho y charco intenso justo delante del coche; foco real más potente.

## 0.0.39
- Mejor vuelta en directo: un error de la última versión cortaba la actualización del récord en el HUD. Corregido.
- Delta: la referencia es la mejor vuelta guardada con su perfil de tiempos, y los tiempos empiezan en 0 en meta.
- Lluvia: más gotas, más rápidas y con estela según la velocidad; más salpicaduras y sonido de lluvia más presente. Nieve más abundante.
- Carretera: relieve de asfalto con mapas de normales y rugosidad generados, y capa brillante en lluvia (escritorio).
- Diseño de circuito: puente de carretera sobre la pista en Valle, Desierto y Pruebas, y torres de focos en Neón.

## 0.0.38
- Mario Circuit y Spa en F1: se ocultan los tiempos anteriores al cambio de trazado (y se borran los guardados en este navegador). Para borrar también los de la base de datos, ejecutar supabase/cleanup-layout-records.sql.
- Colinas exteriores colocadas siempre fuera del circuito.
- Delta de la cabecera: la referencia propia solo se usa si coincide con el tiempo de su vuelta, y los perfiles se corrigen para que no retrocedan.
- HUD de escritorio más grande, con última vuelta y barra de progreso de la vuelta.
- Exteriores: copas que se mueven con el viento, hojas sueltas en los bosques, textura de follaje y sombras.

## 0.0.37
- Móvil: el control vuelve a mitades (sin flechas) una vez para todos los dispositivos que tenían guardado el modo de botones; los botones de girar muestran IZQ/DER en vez de flechas.
- Cactus: textura con costillas, espinas y tonos de sol, y puntas y codos redondeados.

## 0.0.36
- Clasificación: nombres más grandes, diferencias desde el segundo puesto y el primero marcado en dorado (las cabeceras de categoría quedan neutras).
- Fantasmas por categoría: gris = tu mejor vuelta de tu categoría, dorado = la mejor de tu categoría entre todos los jugadores (requiere ghost-migration.sql).
- Mónaco: las ventanas sobresalen de la fachada con marco y alféizar.
- Exteriores: más poblados y casas, árboles de copa redonda, palmeras y arbustos, y sombras proyectadas.

## 0.0.35
- Móvil: el control por mitades ya no muestra iconos, y aparece un botón de FRENO en un lateral para frenar mientras giras. Se bloquea el menú «Copiar» de iPhone.
- Clasificación: se abre en la categoría de tu coche, con las categorías como botones grandes en cuadrícula y sin deslizar.
- Contrarreloj: el fantasma gris es tu mejor vuelta del circuito y el dorado la mejor de todos los jugadores. Ajustes permite desactivar cada uno. Para el dorado online hay que ejecutar `supabase/ghost-migration.sql`.
- Paisaje fuera de las vallas: colinas, rocas, mesetas y cactus en el desierto, bosques y colinas en Spa y Cumbre Nevada, y pequeños poblados.

## 0.0.34
- Corregida la orientación del Ford GT Heritage: ya no aparece circulando marcha atrás.
- Cañón Prisma sustituido por un trazado compacto original, con una vuelta exterior y una sección interior de curvas enlazadas; asfalto más neutro.

## 0.0.33
- Jersey 10 aplicada a toda la interfaz, el HUD y las rotulaciones del circuito.
- Cañón Prisma rediseñado como kartódromo original compacto, con horquillas, eses y escapatorias de arena.

## 0.0.32
- Nueva fuente local Jersey 10 para la marca, botones y títulos del menú, basada en la referencia pixel-art.

## 0.0.31
- Menú principal rediseñado con jerarquía arcade, tipografía más contundente y botones de modo alineados.
- Corregida la orientación visual del BMW E30, Jaguar E-Type y Ford GT Heritage.
- Nuevo circuito original Cañón Prisma, con barreras de colores y paisaje de karting.
- Spa con lluvia más oscura y sombras ampliadas en árboles, montañas, barreras y edificios.

## 0.0.30
- Menú principal más directo, compacto y arcade; se retiraron el acceso duplicado al reto y varios textos redundantes.
- Asfalto de lluvia con reflejo más visible; árboles de bosque variados, montañas lejanas más orgánicas y edificios urbanos con ventanas y balcones.
- Manchas de barro un 20 % más pequeñas; los grupos hasta 200 CV reciben menos frenada, sin cambios para Competición ni F1.
- Siete coches nuevos con LOD comprimidos: E30, E-Type, Z8, 550 Barchetta, Ford GT Heritage, XJ13 y Ferrari 312 T.

## 0.0.29
- Charcos y barro con contornos orgánicos, bordes difuminados y textura; la forma visual coincide con la zona que afecta al agarre.
- La textura brillante de lluvia se limita al asfalto; hierba, grava y tierra conservan sus propios colores y materiales.
- Spa mantiene tonos verdes de Ardenas y los colores belgas de los pianos bajo lluvia; las zonas sin piano junto a la pista son grava, no asfalto.
- Los pianos de Spa se pueden pisar con agarre de carretera y conservan una sacudida ligera.

## 0.0.1
- Versión visible en el menú.
- Cinco coches nuevos por grupo (Cartoon, 100 CV, 150 CV, 200 CV, Competición y F1) con stats equilibrados por grupo y tres pinturas por coche.
- Modelos 3D con mucha más calidad; miniaturas en el selector (`node tools/thumbs.cjs`).
- Menú en una pantalla: lista de circuitos/coches desplegable a la derecha, circuito 3D de fondo (el del día por defecto) y bandera por país.
- Contrarreloj infinita con récord de grupo y de sectores en el HUD, aviso de sector y fantasma solo con el exterior.
- HUD y controles para móvil en vertical y en horizontal.
- Motor más bajo, limpio y redondo; arreglos de cortes de audio.

## 0.0.2
- Listas del menú con scroll vertical en móvil.
- HUD móvil mínimo: solo datos, sin textos.
- Marca de cada coche en el selector.

## 0.0.3
- Cartoon un 20% más pequeños.
- Circuitos Valle, Desierto, Neón y Nieve rediseñados (estrechos y cortos, estilo Interlagos, México, Suzuka y Alpino) con rasgos propios: túneles, curvas peraltadas y rampas a medida; también en Pruebas, Mónaco y Spa.
- IA calibrada con los tiempos reales de la clasificación (`node test/calib.mjs`).
- Clasificación por circuito y grupo, con diferencia al primero.

## 0.0.4
- Superficies que se notan: asfalto, mojado, tierra, grava, hierba, arena, nieve y hielo, cada una con su agarre, frenada, resistencia, dirección y tracción.
- Clima por circuito: temperatura (el frío enfría los neumáticos y cambia el hielo), humedad y viento con rachas.
- Circuitos de superficie mixta (hielo en Spa, Neón y Nieve; tierra, hierba, grava y arena en otros; tramos secos en los túneles). La pista del día es ahora procedural y estrecha, con dos tramos de otra superficie.
- La IA conoce el agarre de cada tramo. El HUD muestra superficie, temperatura y viento.

## 0.0.5
- Mónaco rehecho: calles estrechísimas, edificios pegados a las vallas, casi sin pianos y mucho más revirado.
- Carrera: arreglado el «cargando coches» que no dejaba empezar (se cargaban unos rivales y se creaban otros).
- Sectores estilo F1: barra fina de colores bajo el cronómetro y aviso compacto que no tapa la carretera.

## 0.0.6
- Mónaco: trazado inspirado en el real (Santa Devota, subida de Beau Rivage, Massenet, Casino, horquilla, túnel, chicane, Tabac, piscina y Rascasse) con sus subidas y bajadas.
- Edificios más bajos, con huecos y no siempre pegados a la valla.
- Túnel cerrado desde el suelo, más alto, con marcos en las bocas y luces dentro.

## 0.0.7
- IA con las mismas stats que tu coche (sin trucos de potencia): línea de carrera óptima y conducción más suave.
- Diez pilotos con nombre, país y nivel (de Senna a Woods), repartidos al azar entre los coches rivales en cada carrera.
- Torre de posiciones en tiempo real durante la carrera.
- Contrarreloj con salida lanzada: el crono arranca al cruzar la meta.
- Gran Premio: 3 vueltas de clasificación, parrilla según tu mejor vuelta y 5 vueltas de carrera contra 9 pilotos.
- Peraltes corregidos: la superficie sube con la inclinación, empujan hacia dentro y dan más agarre y giro.

## 0.0.8
- Carreras y Gran Premio: los rivales son siempre del mismo grupo que tu coche, al azar y pudiendo repetirse.
- Diferencias de la torre siempre sobre ti (− va por delante, + por detrás).
- Al terminar: resultados completos con todos los pilotos, podio y confeti; se espera a que acaben los demás.
- Salida lanzada con piloto automático y cuenta atrás 3-2-1 hasta la meta.
- Clasificación del Gran Premio con los tiempos de los rivales en directo.
- Mónaco: pista más ancha, menos edificios y sin edificios dentro de las curvas.

## 0.0.9
- Piloto automático de la salida lanzada rehecho: parte más lento, respeta la línea de carrera y llega a la meta sin chocar en todos los circuitos y coches (`node test/autopilot.mjs`). La cuenta atrás dura 5 s.
- Los sectores ya no tapan la pantalla: el tiempo y la diferencia salen dentro de su casilla, arriba junto al cronómetro, y el resultado de la vuelta aparece en la línea del cronómetro.

## 0.0.10
- Efecto suelo: el apoyo aerodinámico crece con el cuadrado de la velocidad (Aston muy alto, McLaren y Lotus medio, supercoches algo). En curvas lentas agarran como un coche normal; a alta velocidad se pegan al suelo, giran más y se aplastan visualmente contra el asfalto.
- Tracción por coche: delantera (subvira al acelerar en curva), trasera (se descoloca) y total (el S4; pierde menos tracción en nieve, hielo y tierra).
- Frenada por grupo: los F1 y la competición frenan mucho más fuerte.
- Peraltes: el coche se inclina con la superficie, la IA los tiene en cuenta y empujan hacia dentro.

## 0.0.11
- Música estable: cada tema se pre-renderiza fuera del hilo principal y se reproduce como un buffer, así no se ralentiza ni se acelera cuando el juego va justo de rendimiento.

## 0.0.12
- Peraltes integrados: vallas, bordillos, líneas, charcos y carteles siguen la inclinación de la pista (antes quedaban rectos).
- Peraltes, rampas, rodillos y zonas de superficie más suaves (entrada y salida graduales, menos altura y menos extremos).
- Reto del día en grande en el menú: mismo circuito y mismo coche para todos los jugadores cada día.
- Casillas de sector bajo el diferencial: color y diferencial propio, en vivo mientras corres y fijo al cerrar el sector.

## 0.0.13
- Arreglado el HUD de sectores en móvil: los colores (morado, verde, amarillo) no se veían por un conflicto de estilos, y ahora además se muestra el diferencial de cada sector.

## 0.0.14
- Rampas: despegue con pendiente suave pero real y gravedad reducida en el aire; los coches vuelan unos 1,4 s (unos 60 m a 150 km/h) en lugar de caer a plomo.
- Pianos: solo en el interior de las curvas, más anchos y sin frenar. Al pisarlos te lanzan suavemente hacia el centro de la pista y alinean el morro, lo que ayuda a cerrar la curva. Fuera de las curvas hay arcén de asfalto.

## 0.0.15
- Primera rampa de Pruebas arreglada: estaba en una bajada y no despegaba. Ahora el terreno se aplana antes de cada rampa y la detección de despegue es más fiable (todas las rampas vuelan ~1-1,5 s con cualquier coche).
- Pianos más naturales: más bajos, franjas más largas con desgaste y colores menos saturados, y nacen y mueren poco a poco fundiéndose con el asfalto.
- Perfil: nacionalidad (bandera) y casco personalizable (colores y dibujo). Se ven en la torre, resultados, podio y clasificación. Los pilotos de la IA llevan su propio casco.
- Gran Premio con 5 rivales (antes 9) para ir más fluido.
- Pantallas finales en móvil: en horizontal se reparten en dos columnas y ya no se cortan los botones.
- La música elige siempre una canción al azar (distinta de la anterior).


## 0.0.16
- Casco mucho más simple: 12 cascos para elegir con un toque (sin colores sueltos). Dibujo del casco más fino.
- Ajustes en móvil más compactos.

## 0.0.17
- Cinco canciones nuevas, tranquilas (jazz suave y aire de consola clásica), con batería más suave.
- Selector de música (botón «Música» del menú): eliges qué suena y después sigue en aleatorio. Todas las canciones tienen nombres graciosos.

## 0.0.18
- Fuera «Luna Llena de Gasolina». Tres canciones con más ritmo y cada una con sus instrumentos: house jazz (órgano de club y bajo redondo), robots de discoteca (arpegios con filtro, voz robótica y bajo funk) y synthwave oscuro (colchón de sintes, arpegio en semicorcheas y bajo pulsante).

## 0.0.19
- Nuevo control táctil por mitades (Ajustes → Control): acelerador automático y solo giras; tocas la mitad izquierda para girar a la izquierda y la derecha para girar a la derecha.
- Reto del día, Clasificación, Música y Ajustes son ahora botones con icono en el menú.

## 0.0.20
- El control por mitades de pantalla es ahora el predeterminado en móvil (se puede volver a los botones en Ajustes).
- Sin sombreado amarillo al tocar: solo un punto tenue abajo, donde pulsas.

## 0.0.21
- Circuito de Bélgica rehecho copiando el trazado de Spa-Francorchamps: La Source, bajada a Eau Rouge y Raidillon en subida, recta de Kemmel, Les Combes, Rivage, Pouhon, Fagnes, Stavelot, Blanchimont y chicane final, con sus desniveles (2,3 km).
- Escapatorias anchas: grava junto al asfalto y hierba segada hasta las vallas, que ahora están mucho más lejos. En la grava el coche pierde agarre y velocidad. En cuatro zonas la escapatoria es aún más ancha y sin árboles.
- Muchos más árboles alrededor de la pista.
- Pianos con los colores de la bandera de Bélgica (negro, amarillo y rojo).

## 0.0.22
- Spa corregido: estaba en espejo. Ahora el circuito va en el sentido real (La Source es una horquilla a derechas).
- Pianos de Spa mucho más altos y rugosos: se ven abultados y los notas al pisarlos (el coche se sacude y frena un poco).
- Árboles pegados a las vallas, más grandes y muchos más (frondoso), asentados sobre el talud de la pista.

## 0.0.23
- Pianos corregidos en todos los circuitos: a ras del asfalto junto a la pista y cada vez más altos hacia fuera, con el escalón en el lado exterior.
- Con lluvia todo el mundo se oscurece, como un día nublado: cielo, niebla, hierba, asfalto, árboles y luz (Spa, Neón y los retos con lluvia).

## 0.0.24
- Faros encendidos cuando está oscuro (noche y lluvia): cuatro estilos de iluminación que valen para todos los coches (halógeno clásico, LED afilado, xenón azulado y faros de rally), con haz de luz sobre la carretera, destellos y pilotos traseros que brillan al frenar. El coche del jugador lleva además un foco real en ordenador.

## 0.0.25
- Faros menos perfectos: charcos de luz desenfocados sobre el suelo (ya no rayos hacia delante), halos velados, titileo leve y cada faro algo distinto.
- Pista mojada con lluvia: asfalto brillante con reflejos del cielo, charcos muy brillantes entre zonas más mates.

## 0.0.26
- En contrarreloj, el fantasma, la mejor vuelta y los sectores propios son por grupo, no por coche: corres contra lo mejor que hayas hecho con cualquier coche de tu grupo (se recogen los datos antiguos por coche).
- Siempre se muestra el récord de la pista de todos los grupos (en dorado, con quién y de qué grupo), aparte del récord de tu grupo (en morado).
- Charcos de luz de los faros sin bordes visibles y asfalto mojado menos blanquecino.

## 0.0.27
- El fantasma tiene la forma del coche con el que se hizo la mejor vuelta (no el que estás conduciendo).
- Segundo fantasma, dorado: el mejor tiempo de la pista entre todos los grupos y coches (de este dispositivo). Si el mejor de tu grupo es también el de la pista, sale uno solo, dorado.

## 0.0.28
- Récords en tiempo real: al batir tu mejor vuelta, el fantasma se actualiza al momento (con la forma de tu coche, y dorado si además es el récord de la pista); el fantasma dorado antiguo desaparece si lo superas.
- Los récords online (de tu grupo y de toda la pista) se consultan al empezar, al acabar una vuelta y cada 45 s mientras corres.
- Al reiniciar (T), los fantasmas se ajustan a los récords actuales.
