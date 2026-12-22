# Publicar la app

Al terminar vas a tener la base en **MongoDB Atlas** y la API y el catálogo en **Render**, configurados por [`render.yaml`](render.yaml). Los comandos son para PowerShell, desde la carpeta del proyecto.

> Los nombres de los botones pueden cambiar un poco: guiate por lo que hace cada paso.

## Qué da el plan gratis

| | Límite | Qué significa |
|---|---|---|
| API en Render | Se duerme tras 15 minutos sin visitas | La primera visita después tarda cerca de un minuto. **Antes de una demo, abrí el catálogo unos minutos antes** |
| Base en Atlas | 0,5 GB; se pausa tras 30 días sin conexiones | Alcanza para una demo. No cuentes con copias de seguridad |

Para un comercio que lo use todos los días conviene un plan pago de la API y una base con copias de seguridad. Sumá ese costo a la mensualidad.

## 1. Subir el código a GitHub

```powershell
git add -A -- . ":!ejemplo.js"
```

```powershell
git status
```

Revisá que `.env` figure solo como **eliminado** (*deleted*): se saca del repo, pero sigue en tu PC.

```powershell
git commit -m "Pedidos, catálogo, panel y configuración para publicar"
```

```powershell
git push -u origin arreglos-backend
```

`master` queda como estaba.

## 2. Crear la base en MongoDB Atlas

1. Creá una cuenta en [mongodb.com/atlas](https://www.mongodb.com/atlas) y un cluster **Free**.
2. En **Database Access**, creá un usuario con permiso de lectura y escritura. Usá una contraseña larga de **solo letras y números**: los símbolos rompen la dirección de conexión.
3. En **Network Access**, agregá tu IP actual, para poder crear el administrador desde tu PC.
4. En **Connect → Drivers**, copiá la dirección de conexión y agregale `panaderia` antes del `?`:

```
mongodb+srv://USUARIO:CONTRASEÑA@cluster0.xxxxx.mongodb.net/panaderia?retryWrites=true&w=majority
```

Sin ese nombre, los datos van a parar a una base llamada `test`. Esta dirección contiene la contraseña: no la subas al repo ni la compartas.

## 3. Crear los servicios en Render

1. Creá una cuenta en [render.com](https://render.com) y conectá tu GitHub.
2. Elegí **New → Blueprint**, tu repositorio y la rama `arreglos-backend`.
3. Completá las variables que pide:

| Variable | Valor |
|---|---|
| `MONGO_URI` | La dirección del paso 2 |
| `CORS_ORIGIN` | `https://panaderia-catalogo.onrender.com` |
| `VITE_API_URL` | `https://panaderia-api.onrender.com` |
| `VITE_NOMBRE_COMERCIO` | El nombre que se ve en el catálogo |
| `VITE_WHATSAPP` | Código de país y número, sin signos (ej: `5491155550000`). Vacío: sin botón |

`JWT_SECRET` lo genera Render.

El primer despliegue de la API **va a fallar**, porque Atlas todavía no deja entrar a Render. Se arregla en el paso siguiente.

## 4. Conectar todo

1. **Permitir a Render en Atlas.** En el servicio `panaderia-api`, abrí **Connect → Outbound** y copiá los rangos de IP. Agregá cada uno en **Network Access** de Atlas.
2. **Volver a desplegar la API:** **Manual Deploy → Deploy latest commit**.
3. **Revisar las direcciones.** Si los nombres estaban ocupados, Render asigna otros. Mirá la dirección real de cada servicio y, si no coincide, corregí en **Environment**:
   - `CORS_ORIGIN` en la API, con la dirección del catálogo.
   - `VITE_API_URL` en el catálogo, con la dirección de la API. Las variables `VITE_` se graban al compilar: después de cambiarlas hay que volver a desplegar el catálogo.
4. **Comprobar:** `https://TU-API.onrender.com/health` tiene que mostrar `{"ok":true}`.

## 5. Ajustar `TRUST_PROXY` (no lo saltees)

La API limita pedidos y logins por IP. Si este valor queda bajo, ve a todos los clientes como si fueran uno solo y **bloquea los pedidos de todos** al llegar a 20 en 15 minutos.

1. Buscá tu IP pública (por ejemplo, "cuál es mi IP" en Google).
2. Abrí `https://TU-API.onrender.com/health/ip` desde la misma conexión.
3. Si `ip` es la tuya, no hay nada que cambiar.
4. Si no, buscá tu IP en `recorrido` y contá **cuántas direcciones tiene a la derecha**. Poné ese número en `TRUST_PROXY` y volvé a mirar.

Ejemplo: si tu IP es `203.0.113.9` y ves `["203.0.113.9", "10.0.0.5", "10.0.0.6"]`, va `2`.

Si tu IP aparece como IPv6 (con letras y `:`), compará con esa. No pongas un número más alto del necesario: permitiría falsear la IP y saltear los límites.

## 6. Crear el administrador

1. En tu `.env`, cambiá `MONGO_URI` por la dirección de Atlas.
2. Corré:

```powershell
npm run crear-admin
```

3. **Volvé a poner la dirección local en `.env`**, para no tocar los datos reales mientras programás.

## 7. Cargar productos y probar

1. Entrá a `https://TU-CATALOGO.onrender.com/#admin`.
2. En **Productos**, creá las categorías y después los productos con su stock.
3. Desde el celular, hacé un pedido de prueba.
4. En el panel, comprobá que llegó y que bajó el stock. Cancelalo y fijate que vuelva.

## Si algo falla

| Qué ves | Qué revisar |
|---|---|
| `Could not connect` en los logs de la API | Los rangos de IP en Atlas, y el usuario y la contraseña de `MONGO_URI` |
| `Falta JWT_SECRET` o `JWT_SECRET tiene el valor de ejemplo` | La variable `JWT_SECRET` en Render |
| El catálogo dice "No pudimos conectar" | Que `/health` responda; después `VITE_API_URL` y `CORS_ORIGIN`, con `https://` |
| "Demasiados pedidos" sin haber pedido | `TRUST_PROXY` (paso 5) |
| El catálogo tarda mucho en cargar | La API estaba dormida: esperá un minuto |

## Publicar cambios

Cada `git push` a la rama vuelve a desplegar lo que cambió.

## Otro comercio

Cada comercio necesita **su propia base y sus propios servicios**: la app no separa datos entre comercios. Cambiá los nombres en `render.yaml` y usá otra base.
