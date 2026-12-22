import express from 'express'
import cors from 'cors'
import { PORT, CORS_ORIGINS, TRUST_PROXY, validarConfig } from  './config/config.js'
import { conectarDB } from './config/db.js'
import categoryRoutes from './routes/categoryRoute.js'
import productRoutes from './routes/productRoute.js'
import userRoute from './routes/userRoute.js'
import orderRoutes from './routes/orderRoute.js'
import healthRoutes from './routes/healthRoute.js'
import { errorHandler } from './middleware/errorHandler.js'

validarConfig()
await conectarDB()

const app = express()

// Necesario para que el límite de login vea la IP real detrás de un proxy
app.set('trust proxy', TRUST_PROXY)

app.use(cors({ origin: CORS_ORIGINS }))
app.use(express.json())


//rutas
app.use('/categories', categoryRoutes)

app.use('/products', productRoutes)

app.use('/users', userRoute)

app.use('/orders', orderRoutes)

app.use('/health', healthRoutes)



app.use((req, res)=> {
  res.status(404).json({
    error: "Esa direccion no existe"
  })
})

app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`Servidor corriendo http://localhost:${PORT}`)
})