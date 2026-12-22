import dotenv from 'dotenv'

dotenv.config()

export const MONGO_URI = process.env.MONGO_URI
export const PORT = process.env.PORT || 3000

// Dominios del front-end que pueden llamar a la API, separados por coma
export const CORS_ORIGINS = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origen) => origen.trim().replace(/\/$/, ''))

// Cantidad de proxies delante de la app (en un hosting suele ser 1)
export const TRUST_PROXY = Number(process.env.TRUST_PROXY) || 0

export const JWT_SECRET = process.env.JWT_SECRET

// Este valor es público (está en el repositorio): con él cualquiera podría
// fabricar un token de administrador
const CLAVE_DE_EJEMPLO = 'clave_secreta_de_ejemplo_cambiar'

// Corta el arranque si la clave de los tokens falta o no es segura.
// La de ejemplo solo se acepta en desarrollo con una base local
export const validarConfig = () => {
  const esLocal =
    process.env.NODE_ENV !== 'production' &&
    /^mongodb:\/\/(127\.0\.0\.1|localhost)[:/]/.test(MONGO_URI ?? '')

  if (!JWT_SECRET) {
    console.error('Falta JWT_SECRET en las variables de entorno')
    process.exit(1)
  }

  if (JWT_SECRET === CLAVE_DE_EJEMPLO && !esLocal) {
    console.error('JWT_SECRET tiene el valor de ejemplo: usá una clave larga y aleatoria')
    process.exit(1)
  }
}
