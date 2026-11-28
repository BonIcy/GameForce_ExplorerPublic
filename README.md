# GameForce Explorer

GameForce Explorer es una pequeña aplicación web para descubrir videojuegos. La idea es tener un catálogo visual y fácil de recorrer: puedes buscar títulos, filtrar por género, ordenar los resultados, consultar una ficha y guardar los juegos que te interesen.

El proyecto funciona de dos maneras. Al abrirlo muestra una selección local de juegos, sin necesidad de registrarse ni configurar nada. Si quieres consultar el catálogo actualizado de RAWG, puedes conectar tu propia clave API desde la página.

## ¿Para qué sirve?

Además de servir como catálogo para explorar videojuegos, el proyecto reúne ejemplos prácticos de desarrollo web en el navegador: estructura semántica con HTML, estilos adaptables con CSS, interacción con JavaScript, consumo de una API HTTP y almacenamiento local.

No hay un servidor propio ni una base de datos. La aplicación se ejecuta en el navegador y, cuando se conecta a RAWG, consulta directamente su API pública.

## Funcionalidades

- **Catálogo de muestra:** incluye una selección local para probar la aplicación sin una clave API.
- **Búsqueda y filtros:** busca por nombre, filtra por género y ordena por valoración, fecha de lanzamiento o nombre.
- **Catálogo en vivo:** conecta una clave personal de RAWG para consultar juegos y géneros, con paginación.
- **Fichas de juego:** muestra portada, fecha, puntuación, géneros y, cuando RAWG ofrece el dato, una descripción.
- **Juegos guardados:** agrega o quita favoritos y consulta la colección desde la navegación superior.
- **Diseño adaptable:** la interfaz se ajusta a pantallas pequeñas y grandes, e incluye estados de carga, error y resultados vacíos.

## Tecnologías

| Tecnología | Uso en el proyecto |
| --- | --- |
| HTML5 | Estructura de la página, formularios, navegación y diálogos. |
| CSS3 | Diseño visual, tarjetas, animaciones y adaptación a distintos tamaños de pantalla. |
| JavaScript (ES6+) | Filtros, renderizado, eventos, almacenamiento y solicitudes HTTP. |
| RAWG Video Games Database API | Fuente opcional de juegos y géneros en tiempo real. |
| Web Storage | `localStorage` conserva los juegos guardados; `sessionStorage` mantiene la clave API durante la sesión de la pestaña. |

No se necesita instalar dependencias para usar la versión actual.

## Cómo iniciar el proyecto

1. Descarga o clona el proyecto y abre la carpeta `GameForce_Explorer-main` en Visual Studio Code.
2. Inicia un servidor web local. Por ejemplo, si tienes Python instalado:

   ```bash
   python -m http.server 8000
   ```

3. Abre `http://localhost:8000` en el navegador.

También puedes usar la extensión **Live Server** de Visual Studio Code y abrir `index.html` con ella. Usar un servidor local evita restricciones que algunos navegadores aplican al abrir archivos directamente con `file://`.

La selección de muestra funciona sin conexión a RAWG. Para el catálogo en vivo sí se necesita conexión a Internet.

## Conectar RAWG

La conexión a RAWG es opcional:

1. Crea o consulta tu cuenta en [RAWG API](https://rawg.io/apidocs) y obtén una clave personal.
2. En GameForce Explorer, selecciona **Conectar RAWG**.
3. Pega tu clave en el formulario y elige **Validar y conectar**.
4. Si la clave es válida, la aplicación carga los géneros disponibles y reemplaza la selección de muestra por resultados de RAWG.
5. Para volver al catálogo local, abre el formulario de conexión y selecciona **Desconectar clave**.

Para probar la interfaz sin una clave real, deja que cargue la selección local. Si solo necesitas probar el formulario, el valor `TU_CLAVE_API_DE_RAWG` sirve como ejemplo de texto, pero no es una clave válida.

**No publiques claves API reales en el README, en el código fuente ni en repositorios compartidos.** La clave introducida se guarda en `sessionStorage` durante la sesión de la pestaña y se envía a RAWG desde el navegador como parte de la solicitud. Esto es práctico para una demostración local, pero no protege una clave como lo haría un backend. Para un servicio público, la comunicación con la API debería pasar por un servidor que mantenga la clave fuera del navegador.

## Qué se puede explorar

La selección local contiene juegos como Minecraft, VALORANT, Roblox, The Binding of Isaac: Rebirth, Terraria, League of Legends, The Sims 4, Fall Guys, Left 4 Dead 2, Apex Legends, Hogwarts Legacy, Rocket League, ARK: Survival Evolved, Call of Duty, Grand Theft Auto V y Among Us.

Sin conexión a RAWG, los filtros se aplican sobre esa selección. Con RAWG conectado, la búsqueda, los géneros, el orden y la paginación se solicitan al catálogo remoto.

## Estructura del proyecto

```text
GameForce_Explorer-main/
├── index.html   # Contenido de la página y elementos de la interfaz
├── styles.css   # Diseño, estilos adaptables y animaciones
├── app.js       # Datos de muestra y lógica de la aplicación
└── img/         # Portadas, logotipos y recursos gráficos
```

### Archivos principales

- **`index.html`** define la navegación, el catálogo, los filtros, el diálogo de conexión y el diálogo de detalles.
- **`styles.css`** contiene los estilos de la interfaz, sus puntos de adaptación para móvil y la preferencia de movimiento reducido.
- **`app.js`** contiene los juegos de muestra, la conexión con RAWG, el renderizado de tarjetas, filtros, favoritos y fichas.
- **`img/`** agrupa los recursos gráficos referenciados por la página.

## Cómo se organiza la lógica

Al cargar la página, `app.js` restaura los juegos guardados, prepara las opciones de género y muestra el catálogo. Las solicitudes a RAWG se realizan con `fetch`; para evitar que una búsqueda anterior sobrescriba una más reciente, la carga del catálogo utiliza `AbortController`.

La API se usa para estas operaciones:

| Solicitud | Propósito |
| --- | --- |
| `GET /games` | Buscar y paginar juegos; admite texto, género y orden. |
| `GET /genres` | Obtener las opciones de género de RAWG. |
| `GET /games/{id}` | Consultar los detalles de un juego. |

La URL base utilizada por el proyecto es `https://api.rawg.io/api`. La clave se añade a las solicitudes de RAWG; no existe una API propia del proyecto.

## Datos guardados en el navegador

- La lista de identificadores y los datos de los juegos guardados se conservan en `localStorage`. Permanecen después de cerrar la pestaña en el mismo navegador.
- La clave de RAWG se conserva en `sessionStorage`. Se elimina al cerrar la sesión de la pestaña o al desconectarla desde la interfaz.
- Estos datos pertenecen al navegador y al dispositivo donde se está usando la aplicación; no se sincronizan con una cuenta.

## Solución de problemas

- **No aparecen resultados:** prueba otro término o usa **Limpiar filtros**.
- **RAWG rechaza la clave:** revisa que sea una clave válida y que tengas acceso a la API. La selección local continúa disponible.
- **Se alcanza el límite de solicitudes:** espera un momento antes de volver a intentarlo; RAWG puede limitar temporalmente las consultas.
- **Las portadas no cargan:** algunas imágenes remotas o locales pueden no estar disponibles. La interfaz incluye una imagen de respaldo para las tarjetas.
- **Los cambios no se reflejan:** recarga la página y comprueba que abriste la carpeta correcta mediante el servidor local.

## Créditos

La información del catálogo en vivo proviene de [RAWG](https://rawg.io/). Las imágenes y marcas de videojuegos pertenecen a sus respectivos titulares y se utilizan aquí como recursos visuales del proyecto.
