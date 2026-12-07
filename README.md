# Social Color: demo de consulta de Instagram

Demo mínimo con Flask e Instaloader. Permite escribir un username y consultar algunos datos del perfil. La aplicación **solo lee metadatos**: no descarga fotos ni publicaciones.

## Requisitos

- Python 3.10 o posterior.
- Conexión a internet.
- Instagram puede limitar o bloquear consultas, pedir inicio de sesión o cambiar los datos que entrega. Instaloader no usa una API oficial de Instagram y la disponibilidad no está garantizada.

## Instalar y ejecutar en Windows

Abre PowerShell en la carpeta del proyecto y ejecuta:

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -r requirements.txt
python app.py
```

Si PowerShell impide activar el entorno virtual, permite scripts para esta sesión y vuelve a activarlo:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.venv\Scripts\Activate.ps1
```

Abre <http://127.0.0.1:5000>. Escribe el username con o sin `@` y pulsa **Consultar**. Para detener el servidor, usa `Ctrl+C` en la terminal.

La exploración cromática está en <http://127.0.0.1:5000/demo>. Pulsa **Cargar perfil** para traer los valores disponibles desde Flask; luego puedes cambiar los campos a mano o elegir un perfil de ejemplo para comparar resultados.

Si ya instalaste dependencias antes, actualízalas desde el entorno virtual y reinicia Flask:

```powershell
python -m pip install --upgrade -r requirements.txt
```

## Datos mostrados

- **Username** y **nombre** (`username`, `full_name`).
- **Biografía** (`biography`).
- **Verificación** (`verified`): cuenta verificada, no verificada o dato no disponible.
- **Seguidores** (`followers`) y **seguidos** (`following`): son contadores, no listas de usuarios.
- **Publicaciones** (`posts`): corresponde a `Profile.mediacount`.
- **Privacidad** (`private`): indica si el perfil es privado.
- **Verificación** (`verified`): indica si Instaloader reporta que el perfil está verificado; se muestra como contexto y no modifica el color.

La biografía y el nombre se insertan como texto en la página; no se interpretan como HTML.

### Cuando publicaciones muestra “No disponible”

Instaloader 4.16 o posterior puede devolver `None` para `mediacount` cuando Instagram no entrega el dato, por ejemplo, si la consulta no tiene una sesión activa. El endpoint representa ese caso como JSON `null` y la página muestra **No disponible**. No significa que la cuenta tenga cero publicaciones. Un valor numérico `0` sí sería el contador que devolvió el servicio.

Prueba primero sin sesión con un perfil público. Si Instagram no entrega el contador, configura una sesión opcional como se explica abajo. Aun con sesión, el resultado depende de que Instagram permita la consulta.

## Lógica del demo

1. El navegador envía el username a `GET /api/profile/<username>`.
2. Flask limpia el `@` inicial, valida el formato y crea Instaloader con las opciones de descarga desactivadas.
3. Si se configuró una sesión, Flask la carga desde el archivo indicado por variables de entorno.
4. `Profile.from_username()` obtiene el perfil. Flask lee sus propiedades y devuelve JSON.
5. La página presenta los valores recibidos o indica que un dato no está disponible.

### Regla de color de exploración

La fórmula de `demo.html` es un punto de partida ajustable, no una regla definitiva:

- **Tono:** parte de una firma estable del username y la desplaza de forma logarítmica según los seguidores. La firma distribuye las cuentas por la rueda cromática y evita que todas con cantidades similares caigan en el mismo tono.
- **Saturación:** depende de la proporción de seguidos respecto al total de seguidores y seguidos.
- **Luminosidad:** la privacidad selecciona una banda más oscura o más clara, pero mantiene suficiente luminosidad para que el tono siga visible. El número de publicaciones mueve el color dentro de esa banda. Si ese conteo no está disponible, usa un punto medio explícito.
- **Familia:** a partir del color principal se generan dos tonos análogos (±30°) y uno complementario (180°) para explorar una pequeña paleta.

Esta asignación hace visibles las relaciones entre datos y color. Es una metáfora visual: no interpreta personalidad, valor ni calidad de una cuenta.

Los errores de perfil inexistente, login requerido o límite de consultas devuelven un mensaje legible. Instagram puede cambiar sus endpoints y controles; si una consulta falla o ciertos campos aparecen vacíos, puede ser un cambio o una restricción temporal del servicio.

## Sesión de Instagram opcional

Prueba primero sin iniciar sesión. Si Instagram requiere autenticación, puedes generar un archivo de sesión con una cuenta tuya. Para ver un perfil privado, esa cuenta debe tener acceso aprobado al perfil. Iniciar sesión no concede acceso automático a cuentas privadas.

En una terminal con el entorno virtual activado:

```powershell
python save_session.py TU_USERNAME
```

Instaloader solicitará la contraseña de forma interactiva y después preguntará dónde guardar el archivo. Puede solicitar pasos adicionales de verificación. Guarda el archivo en una ubicación privada; contiene cookies de sesión. No lo subas al repositorio ni lo compartas.

En la terminal desde la que ejecutarás Flask, define el username y la ruta elegida:

```powershell
$env:INSTAGRAM_SESSION_USER = "TU_USERNAME"
$env:INSTAGRAM_SESSION_FILE = "C:\ruta\privada\instaloader.session"
python app.py
```

Estas variables solo permanecen en esa ventana de PowerShell. Si abres otra terminal, vuelve a definirlas. Para dejar de usar la sesión, cierra esa ventana o elimina las variables con `Remove-Item Env:INSTAGRAM_SESSION_USER` y `Remove-Item Env:INSTAGRAM_SESSION_FILE`.

## Endpoint JSON

La ruta `GET /api/profile/<username>` devuelve una respuesta similar a:

```json
{
  "username": "ejemplo",
  "full_name": "Nombre de ejemplo",
  "biography": "Biografía del perfil",
  "verified": false,
  "followers": 1200,
  "following": 350,
  "posts": null,
  "private": false
}
```

Los números y valores booleanos son ejemplos. `posts: null` significa que el contador no estuvo disponible en esa consulta.

## Archivos principales

- `app.py`: rutas Flask y consulta a Instaloader.
- `demo.html`: explorador de color con carga en vivo desde el endpoint y controles editables.
- `templates/index.html`: formulario y presentación de resultados.
- `save_session.py`: creación interactiva de un archivo de sesión.
- `requirements.txt`: dependencias de Flask e Instaloader.

## Referencias

- [Propiedades de perfiles y publicaciones en Instaloader](https://instaloader.github.io/module/structures.html)
- [Excepciones de Instaloader](https://instaloader.github.io/module/exceptions.html)
