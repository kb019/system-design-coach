<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme-header-dark.svg">
    <img src="docs/assets/readme-header-light.svg" alt="System Design Coach. Tú dibujas el sistema, Claude lo corrige." width="640">
  </picture>
</p>

<p align="center">
  <a href="SKILL.md"><img alt="Claude Code skill" src="https://img.shields.io/badge/claude_code-skill-FFC94D?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="scripts/server.py"><img alt="Python 3.8+" src="https://img.shields.io/badge/python-3.8+-3A78FF?style=for-the-badge&logo=python&logoColor=white&labelColor=0B0B0C"></a>
  <a href="#development"><img alt="No dependencies" src="https://img.shields.io/badge/dependencies-none-3DDC97?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="assets/board/"><img alt="No build step" src="https://img.shields.io/badge/build_step-none-FF5A5F?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-8FA6C1?style=for-the-badge&labelColor=0B0B0C"></a>
</p>

<p align="center"><a href="README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.fr.md">Français</a> · <b>Español</b> · <a href="README.hi.md">हिन्दी</a></p>

# System Design Coach

**Un coach de diseño de sistemas con una pizarra en vivo, hecho como skill de Claude Code.**

Dibujas una arquitectura en un lienzo del navegador. Claude la lee como JSON estructurado, la revisa con una rúbrica y
escribe sus comentarios de vuelta en la pizarra: notas fijadas a los componentes, círculos en rojo sobre los problemas,
una puntuación de 1 a 4 y cambios sugeridos que puedes previsualizar (en verde lo que se añade, en rojo lo que se quita)
y aplicar con un clic, con opción de deshacer.

**Primero dibuja, luego pregunta.** El coach revisa lo que hay en la pizarra, no lo que tenías en mente. Por eso rinde
más cuando te comprometes con un diseño y dejas que lo corrija: cuanto más pongas (estimaciones, API, modelo de datos),
más precisa será la revisión.

[Inicio rápido](#quick-start) · [La idea](#the-idea) · [La pizarra](#the-board) · [Cómo funciona](#how-it-works) ·
[Banco de problemas](#problem-bank) · [Seguridad](#security) · [Hoja de ruta](#roadmap) · [Registro de cambios](CHANGELOG.md)

> Versión temprana. **La pizarra funciona en local** en `127.0.0.1` y guarda cada sesión como JSON plano en
> `~/.system-design-coach/`. La pizarra, el banco de problemas y el formato de revisión seguirán cambiando.

<p align="center">
  <img src="docs/assets/board-review.png" width="900" alt="La pizarra en el tema blueprint con el diseño de un acortador de URL en revisión. La base de datos de enlaces tiene un círculo rojo y una insignia de problema, una caché Redis sugerida se previsualiza en verde con borde discontinuo, la conexión directa a la base que se elimina aparece en rojo, y el panel del coach a la derecha muestra la revisión, el siguiente paso y una tabla de puntuación de cinco filas.">
  <br>
  <sub>Una revisión en curso: una corrección en rojo, una pregunta, dos aciertos, una tabla de puntuación y una caché sugerida en vista previa.</sub>
</p>

<a id="news"></a>
## Novedades

- **[2026.12]** Primera versión pública: modos aprendizaje y entrevista, correcciones en rojo, cambios sugeridos con un clic y vista de nube.

<a id="install"></a>
## Instalación

Funciona donde funcione Claude Code (**macOS, Linux y Windows**). Necesitas [Claude Code](https://claude.com/claude-code),
Python 3.8 o posterior y un navegador. El skill solo usa la biblioteca estándar de Python: sin npm y sin paso de compilación.

Clónalo en la carpeta de skills de Claude Code:

```bash
git clone https://github.com/kb019/system-design-coach.git ~/.claude/skills/system-design-coach
```

Para actualizarlo más adelante:

```bash
git -C ~/.claude/skills/system-design-coach pull
```

<a id="uninstall"></a>
### Desinstalar

Pídele a Claude que **"desinstale el system design coach"**. Te preguntará si quieres conservar o borrar tus sesiones y
tu progreso, y después detendrá cualquier pizarra abierta y quitará el skill. También puedes ejecutarlo tú:

```bash
python3 ~/.claude/skills/system-design-coach/scripts/uninstall.py                    # te pregunta
python3 ~/.claude/skills/system-design-coach/scripts/uninstall.py --delete-sessions  # o --keep-sessions
```

Las sesiones están en `~/.system-design-coach/`, fuera de la carpeta del skill, así que borrar la carpeta del skill a mano
las conserva. Si instalaste el skill con un enlace en vez de clonarlo, al desinstalar solo se quita el enlace.

<a id="quick-start"></a>
## Inicio rápido

<a id="start-a-session"></a>
### Empezar una sesión

Abre Claude Code en cualquier carpeta y pide una:

```text
> hazme una entrevista simulada de diseño de sistemas
> quiero practicar el diseño de un acortador de URL, nivel intermedio
> revisa la arquitectura que voy a dibujar para nuestro servicio de notificaciones
```

Claude acuerda contigo un problema, un nivel (de junior a staff) y un modo, abre la pizarra en `http://127.0.0.1:8765`
y espera. Si ya has practicado antes, lee tu progreso y te lleva hacia tus puntos débiles.

<a id="draw-and-submit"></a>
### Dibujar y enviar

Arrastra un componente hacia arriba desde la barra inferior (o haz doble clic en la pizarra), arrastra desde el punto
amarillo del borde derecho de un componente para conectarlo y haz doble clic para cambiarle el nombre. Escribe los
requisitos, las estimaciones, la API y el modelo de datos en la pestaña **Notes** (notas). Después pulsa uno de los tres botones:

| Botón | Qué obtienes |
|---|---|
| **Hint** (pista) | Un empujón según la escalera de pistas. Sin puntuaciones ni respuestas. |
| **Request review** (pedir revisión) | Comentarios, correcciones en rojo, puntuaciones y cambios sugeridos para la etapa en la que estás. |
| **Finish** (terminar) | La puntuación final, tus puntos fuertes, las tres cosas que más te conviene estudiar y un diagrama de referencia. |

Puedes escribir una pregunta en el cuadro de mensaje junto a los botones, o hablar con Claude en la terminal como siempre.

<a id="the-idea"></a>
## La idea

Casi toda la práctica de diseño de sistemas es un artículo para leer o una entrevista simulada por videollamada, donde
los comentarios llegan al final en forma de párrafo. Una revisión en la pizarra con un ingeniero sénior funciona mejor:
señala la caja que está mal, pregunta por qué está ahí y dibuja la corrección junto a la tuya. **Este skill hace esa
revisión.** Claude lee tu diagrama como datos y no como imagen, así que cada comentario va unido a un componente o a una
conexión reales, y cada corrección es un cambio en tu diagrama que puedes previsualizar, aplicar o ignorar.

| | Práctica habitual | System Design Coach |
|---|---|---|
| Dónde van los comentarios | un párrafo al final | fijados al componente del que hablan, con un círculo rojo en los problemas |
| Correcciones | «deberías añadir una cola» | un cambio previsualizado (verde añadido, rojo quitado), aplicado con un clic y reversible |
| Puntuación | una impresión | de 1 a 4 en ocho criterios, con lo que significa cada nota |
| Estilo de coaching | uno fijo | **aprendizaje** pregunta antes de explicar y da pistas; **entrevista** indaga como un entrevistador y guarda las sugerencias hasta el final |
| Con el tiempo | empiezas de cero cada vez | `progress.md` guarda tus puntuaciones y puntos débiles, y la siguiente sesión los trabaja |

<a id="the-board"></a>
## La pizarra

La pizarra está diseñada para parecer un plano técnico y no un editor de diagramas genérico: un tema **blueprint** en
azul de delineante con una cuadrícula que se desplaza y amplía, fichas blancas con iconos de línea y conexiones curvas;
las asíncronas se animan como trazos en movimiento. El amarillo marca la selección y el rojo las correcciones.

<p align="center">
  <img src="docs/assets/board-paper.png" width="900" alt="El mismo diseño en el tema claro paper, con la pestaña Brief abierta mostrando el enunciado, qué debe hacer, con qué calidad, la escala, lo que queda fuera y la lista de etapas de la entrevista.">
  <br>
  <sub>El tema paper, con el enunciado y su lista de etapas de la entrevista.</sub>
</p>

- **Cajetín.** Proyecto, revisión, fecha, cronómetro, revisor y estado (Draft, In review, Redlined, Approved), como en un
  plano de ingeniería.
- **Barra de componentes.** 18 tipos: cliente, móvil, DNS, CDN, balanceador de carga, API gateway, servicio, worker, cron,
  caché, SQL, NoSQL, almacenamiento de objetos, búsqueda, cola, stream, servicio externo y nota.
- **Panel del coach.** **Brief** (el enunciado, con la lista de etapas de la entrevista), **Notes** (notas), **Selected**
  (selección), **Coach** (los comentarios) y, cuando lo pides, **Cloud** (nube).
- **Accesibilidad.** Foco de teclado en todo, zonas táctiles de 44 px y sin animaciones cuando `prefers-reduced-motion` está activo.

<a id="cloud-view"></a>
### Vista de nube

<p align="center">
  <img src="docs/assets/board-cloud.png" width="900" alt="El diseño cambiado a AWS: cada componente lleva el nombre de su servicio de AWS, como Application Load Balancer, ECS Fargate, Aurora PostgreSQL, SQS y Lambda, con el nombre original debajo. La pestaña Cloud compara las estimaciones mensuales de AWS, Google Cloud y Azure, lista el coste de cada servicio y muestra una corrección en rojo sobre Aurora.">
  <br>
  <sub>El mismo diseño en AWS, comparado con Google Cloud y Azure.</sub>
</p>

Pregunta cómo funcionaría el diseño en AWS, Google Cloud o Azure y aparecerá un selector sobre la pizarra. Cada componente
toma el nombre del servicio gestionado de esa nube, con costes mensuales aproximados, barras de comparación y correcciones
propias de cada nube. Claude también puede escribir un primer código de infraestructura (Terraform por defecto) en tu
repositorio. **Nunca crea recursos en la nube a menos que se lo pidas.**

<a id="how-it-works"></a>
## Cómo funciona

```text
 browser canvas ──autosave──▶ draft.json
       │                                       wait_for_submission.py
       └──Hint / Review / Finish──▶ submission.json ─────────────▶ Claude reads the diagram as text
                                                                         │
       canvas polls every 2 s ◀────────── review.json ◀──validate── Claude writes the review
```

`scripts/server.py` sirve el lienzo y una pequeña API JSON en `127.0.0.1`. Cada sesión es una carpeta de archivos JSON
planos en `~/.system-design-coach/<fecha>-<nombre>/`, así que puedes leer, comparar o guardar cualquier parte.

| Archivo | Lo escribe | Contiene |
|---|---|---|
| `problem.json` | Claude | el enunciado: requisitos, escala, tiempo |
| `draft.json` | el lienzo | tu trabajo en curso, guardado automáticamente |
| `submission.json` | el lienzo | cada Hint, Review o Finish, con versión, y todas las versiones guardadas en `history/` |
| `review.json` | Claude | anotaciones, puntuaciones, cambios sugeridos y, al final, un diagrama de referencia |
| `cloud.json` | Claude | opcional: correspondencia de servicios por nube, costes y anotaciones |
| `progress.md` | Claude | tras Finish: las puntuaciones de la sesión, los puntos débiles y qué practicar después |

Antes de la revisión, `wait_for_submission.py` hace comprobaciones heurísticas rápidas: componentes aislados, clientes que
hablan directamente con una base de datos, componentes inalcanzables y bases de datos sin replicación mencionada. Claude
las trata como pistas que verificar, no como conclusiones. Después de escribir la revisión, `validate_review.py` comprueba
cada id, gravedad, puntuación y operación de cambio antes de que la pizarra la muestre.

<a id="rubric"></a>
### Rúbrica

Cada revisión puntúa ocho criterios de 1 (ausente) a 4 (excelente): requisitos y alcance, estimaciones, API y modelo de
datos, arquitectura general, escalabilidad, fiabilidad, datos y consistencia, y compromisos y comunicación. Las
expectativas dependen de tu nivel: a un junior le basta un camino de extremo a extremo que funcione, mientras que de un
sénior se espera que trate los cuellos de botella, los modos de fallo y las decisiones de consistencia. La rúbrica
completa, los errores comunes y la escalera de pistas están en [references/rubric.md](references/rubric.md).

<a id="problem-bank"></a>
## Banco de problemas

| Problema | Nivel |
|---|---|
| Acortador de URL | junior, intermedio |
| Limitador de tasa | intermedio |
| Sistema de notificaciones | intermedio |
| Autocompletado de búsqueda | intermedio |
| Chat / mensajería | intermedio, sénior |
| Feed de noticias | intermedio, sénior |
| Rastreador web | intermedio, sénior |
| Reserva de entradas / hoteles | intermedio, sénior |
| Plataforma de vídeo (tipo YouTube) | sénior |
| Viajes compartidos (tipo Uber) | sénior |
| Almacén clave-valor distribuido | sénior |
| Tu propio sistema | cualquiera |

Cada problema incluye cifras de escala y lo que cubre una buena respuesta: [references/problems.md](references/problems.md).

<a id="security"></a>
## Seguridad

La pizarra es una herramienta local. Solo escucha en `127.0.0.1` y solo lee y escribe sus propios archivos de sesión.

- Las peticiones cuyo encabezado `Host` no es local se rechazan, lo que bloquea ataques de DNS rebinding desde otros sitios web.
- Los datos de las sesiones se quedan en `~/.system-design-coach/` en tu equipo. Tu diagrama llega a Claude igual que el
  resto de tu conversación de Claude Code.
- Sin telemetría. El lienzo carga sus fuentes (IBM Plex) desde Google Fonts y no hace ninguna otra petición externa.
- En la vista de nube, Claude solo escribe código en tu repositorio cuando se lo pides, y nunca crea ni cambia recursos
  en la nube por su cuenta.

Para informar de una vulnerabilidad, consulta [SECURITY.md](SECURITY.md).

<a id="development"></a>
## Desarrollo

```bash
git clone https://github.com/kb019/system-design-coach.git && cd system-design-coach
python3 scripts/server.py --dir /tmp/sdc-test --open                   # la pizarra sobre una carpeta de prueba
python3 scripts/wait_for_submission.py --dir /tmp/sdc-test --current   # muestra el borrador como texto
python3 scripts/validate_review.py --dir /tmp/sdc-test                 # comprueba un review.json escrito a mano
python3 scripts/server.py --dir /tmp/sdc-test --stop
```

| Ruta | Función |
|---|---|
| `SKILL.md` | las instrucciones que sigue Claude para llevar una sesión |
| `assets/board/` | la pizarra: `index.html`, estilos en `css/` y scripts en `js/` (ver su README) |
| `scripts/server.py` | servidor local y API JSON |
| `scripts/wait_for_submission.py` | espera un envío y lo muestra como texto |
| `scripts/validate_review.py` | comprueba `review.json` |
| `scripts/sdlib.py` | funciones compartidas y la lista de tipos de componentes |
| `scripts/uninstall.py` | conserva o borra las sesiones y luego quita el skill |
| `references/` | rúbrica, banco de problemas y los formatos de `review.json` y `cloud.json` |

Para probar un cambio en la pizarra, maneja el lienzo con Playwright (Chromium sin interfaz), escribe un `review.json` de
ejemplo en la carpeta de la sesión, haz capturas de ambos temas y comprueba que la página no muestra errores. Si añades un
tipo de componente, añádelo tanto a `NODE_TYPES` en `scripts/sdlib.py` como a `TYPES` en `assets/board/js/catalog.js`: las dos
listas deben coincidir.

<a id="roadmap"></a>
## Hoja de ruta

- **Modo repositorio.** Claude convierte tu código real en un diagrama, con una referencia `file:line` en cada componente.
  Tú dibujas el sistema de memoria y Claude marca en rojo las diferencias con el código.
- **Precios reales de la nube.** Usar el servidor MCP AWS Pricing o Infracost en lugar de estimaciones aproximadas.

<a id="contributing"></a>
## Contribuir

Las issues y pull requests son bienvenidas, incluidos problemas nuevos para practicar. Consulta [CONTRIBUTING.md](CONTRIBUTING.md)
(en inglés) para la instalación, las reglas básicas y cómo probar un cambio. Para informar de un problema de seguridad en
privado, consulta [SECURITY.md](SECURITY.md).

<a id="license"></a>
## Licencia

MIT. Consulta [LICENSE](LICENSE).
