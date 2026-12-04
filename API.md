# Contrato API · Social Color

Consulta los datos públicos de un perfil de Instagram a partir de su username.
Este documento es para implementar el cliente en un proyecto estático (HTML + JavaScript ES5, sin build).

## 1. Endpoint

```
GET https://centro.juanfuent.es/api/social_color/{username}
```

| Elemento        | Valor                                                    |
|-----------------|----------------------------------------------------------|
| Método          | `GET`                                                    |
| Autenticación   | Ninguna                                                  |
| Cuerpo          | Ninguno                                                  |
| Cabeceras       | Ninguna obligatoria. No envíes `Content-Type` en un GET. |
| Formato         | Siempre JSON (`application/json`)                        |

### Parámetro `{username}`

- Se acepta con o sin `@` delante y en mayúsculas o minúsculas: el servidor lo normaliza (quita espacios y el `@`, pasa a minúsculas).
- Después de normalizarlo debe cumplir `^[a-z0-9._]{1,30}$`.
- **Valídalo en el cliente antes de llamar.** Si va vacío o contiene `/`, la petición no llega al endpoint y el servidor responde un 404 en **HTML**, no en JSON.
- Pásalo siempre por `encodeURIComponent`.

## 2. Respuesta correcta · `200 OK`

```json
{
  "username": "juan.fuentes",
  "followers": 1200,
  "following": 300,
  "posts": 45,
  "is_private": false,
  "profile_pic_url": "https://scontent.cdninstagram.com/..."
}
```

| Campo             | Tipo             | Descripción                                                    |
|-------------------|------------------|----------------------------------------------------------------|
| `username`        | string           | Username tal como lo devuelve Instagram.                       |
| `followers`       | integer \| null  | Número de seguidores.                                          |
| `following`       | integer \| null  | Número de cuentas seguidas.                                    |
| `posts`           | integer \| null  | Número de publicaciones.                                       |
| `is_private`      | boolean          | `true` si el perfil es privado, `false` si es público.         |
| `profile_pic_url` | string \| null   | URL de la foto de perfil (la de mayor resolución disponible).  |

Notas:

- Los números pueden llegar como `null` si Instagram cambia su respuesta. El cliente debe mostrar un valor de reserva (p. ej. `—`) y no romperse.
- En los perfiles **privados** los contadores y la foto también se devuelven; solo cambia `is_private`.
- Los números vienen sin formatear (`1200`, no `"1,2 mil"`): el formato es cosa del cliente.

## 3. Errores

Todos los errores generados por el endpoint tienen este cuerpo:

```json
{ "error": "<código>" }
```

| HTTP | `error`                 | Significado                                                  | Qué hacer en el cliente                     |
|------|-------------------------|--------------------------------------------------------------|---------------------------------------------|
| 400  | `invalid_username`      | El username no cumple el formato.                            | Mensaje de "username no válido". No reintentar. |
| 404  | `user_not_found`        | La cuenta no existe.                                         | Mensaje de "usuario no encontrado".         |
| 503  | `instagram_unavailable` | Instagram ha bloqueado, limitado o no ha respondido.         | Mensaje de "inténtalo más tarde". Reintento manual. |

Casos que el cliente también debe cubrir:

| Situación                          | Cómo se ve                                    |
|------------------------------------|-----------------------------------------------|
| Error de red o CORS bloqueado      | `xhr.status === 0`                            |
| Tiempo de espera agotado           | Evento `ontimeout`                            |
| 404 de ruta (username vacío o con `/`) | 404 con cuerpo HTML: `JSON.parse` falla  |
| Error inesperado del servidor      | 500 con cuerpo HTML                           |

Regla general: si el cuerpo no es JSON válido, trátalo como error genérico.

## 4. Tiempos y caché

- El servidor puede tardar **hasta ~11 s** si Instagram va lento. Usa un timeout de cliente de **15 s** y muestra un estado de carga.
- El servidor guarda cada perfil en caché **10 minutos**: los datos pueden tener hasta ese retraso.
- No hay límite de peticiones en nuestro lado, pero Instagram sí limita. No llames al endpoint en cada pulsación de tecla: solo al enviar el formulario.

## 5. CORS

La página que consume la API tiene que estar en un origen permitido. Ahora mismo se aceptan:

- `http://localhost:5500` (Live Server para desarrollo)
- Cualquier `https://<usuario>.github.io`

Si el proyecto estático se publica en otro dominio, hay que añadirlo en `config/initializers/cors.rb` de este proyecto y desplegar. Abrir el HTML con `file://` **no funciona**: sírvelo siempre por HTTP.

## 6. Foto de perfil

- Las URLs del CDN de Instagram están firmadas y **caducan** (horas o días). No las guardes: pídelas de nuevo cuando las necesites.
- El CDN de Instagram puede negarse a servir la imagen incrustada en otro dominio. Pon siempre un `onerror` en el `<img>` con una imagen de reserva. Si falla siempre, habrá que añadir un proxy de imágenes en el backend (no existe todavía).

## 7. Cliente de referencia (ES5)

Sin `fetch`, Promesas, `let`/`const`, funciones flecha ni template literals: funciona en cualquier navegador.

```js
var SocialColor = (function () {
  var BASE_URL = 'https://centro.juanfuent.es/api/social_color/';
  var USERNAME_FORMAT = /^[a-z0-9._]{1,30}$/;
  var TIMEOUT_MS = 15000;

  function normalize(username) {
    return String(username || '').replace(/^\s+|\s+$/g, '').replace(/^@/, '').toLowerCase();
  }

  // callback(error, profile)
  // error: null o { code: string, status: number }
  function getProfile(username, callback) {
    var name = normalize(username);
    if (!USERNAME_FORMAT.test(name)) {
      callback({ code: 'invalid_username', status: 0 }, null);
      return;
    }

    var xhr = new XMLHttpRequest();
    var done = false;
    function finish(error, data) {
      if (done) return;
      done = true;
      callback(error, data);
    }

    xhr.open('GET', BASE_URL + encodeURIComponent(name), true);
    xhr.timeout = TIMEOUT_MS;
    xhr.setRequestHeader('Accept', 'application/json');

    xhr.onload = function () {
      var body = null;
      try { body = JSON.parse(xhr.responseText); } catch (e) {}

      if (xhr.status === 200 && body) {
        finish(null, body);
      } else {
        finish({ code: (body && body.error) || 'unexpected_error', status: xhr.status }, null);
      }
    };
    xhr.onerror = function () { finish({ code: 'network_error', status: 0 }, null); };
    xhr.ontimeout = function () { finish({ code: 'timeout', status: 0 }, null); };

    xhr.send();
  }

  return { getProfile: getProfile, normalize: normalize };
})();
```

### Ejemplo de uso

```html
<form id="sc-form">
  <input id="sc-username" placeholder="@usuario" autocomplete="off">
  <button type="submit">Buscar</button>
</form>
<p id="sc-status"></p>
<div id="sc-card" hidden>
  <img id="sc-pic" alt="" width="96" height="96">
  <h2 id="sc-username-out"></h2>
  <span id="sc-visibility"></span>
  <ul>
    <li><strong id="sc-posts"></strong> posts</li>
    <li><strong id="sc-followers"></strong> seguidores</li>
    <li><strong id="sc-following"></strong> seguidos</li>
  </ul>
</div>

<script src="social-color.js"></script>
<script>
  var MESSAGES = {
    invalid_username: 'Ese username no es válido.',
    user_not_found: 'No existe ninguna cuenta con ese username.',
    instagram_unavailable: 'Instagram no responde ahora mismo. Inténtalo en unos minutos.',
    timeout: 'La consulta ha tardado demasiado. Inténtalo de nuevo.',
    network_error: 'No se pudo conectar con el servidor.'
  };
  var FALLBACK_PIC = 'img/avatar.png';

  function $(id) { return document.getElementById(id); }
  function count(n) { return typeof n === 'number' ? n.toLocaleString('es') : '—'; }

  $('sc-form').onsubmit = function (event) {
    event.preventDefault();
    var button = this.querySelector('button');
    button.disabled = true;
    $('sc-status').textContent = 'Buscando…';
    $('sc-card').hidden = true;

    SocialColor.getProfile($('sc-username').value, function (error, profile) {
      button.disabled = false;
      if (error) {
        $('sc-status').textContent = MESSAGES[error.code] || 'Algo salió mal. Inténtalo de nuevo.';
        return;
      }
      $('sc-status').textContent = '';
      $('sc-username-out').textContent = '@' + profile.username;
      $('sc-visibility').textContent = profile.is_private ? 'Privado' : 'Público';
      $('sc-posts').textContent = count(profile.posts);
      $('sc-followers').textContent = count(profile.followers);
      $('sc-following').textContent = count(profile.following);
      $('sc-pic').onerror = function () { this.onerror = null; this.src = FALLBACK_PIC; };
      $('sc-pic').src = profile.profile_pic_url || FALLBACK_PIC;
      $('sc-card').hidden = false;
    });
  };
</script>
```

Usa siempre `textContent` (nunca `innerHTML`) para pintar datos que vienen de Instagram.

## 8. Checklist de implementación

- [ ] Validar el username en el cliente con la misma regla que el servidor.
- [ ] Estado de carga y botón desactivado mientras se espera.
- [ ] Mensaje para cada código de error de la sección 3, más uno genérico.
- [ ] Contadores `null` mostrados como `—`.
- [ ] `<img>` con `onerror` e imagen de reserva.
- [ ] Origen del sitio estático añadido a CORS si no es `localhost:5500` ni `*.github.io`.
- [ ] Probado servido por HTTP, no con `file://`.
