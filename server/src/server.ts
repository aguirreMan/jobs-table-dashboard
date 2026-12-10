import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import router from './Routes/application.route'
import { createExpressMiddleware } from '@trpc/server/adapters/express'
import { appRouter } from './trpc/trpc'


const app = express()
const PORT = process.env.PORT || 3000

const vitePort = process.env.VITE_PORT || 5173

const corsOption = {
  origin: process.env.CLIENT_URL || `http://localhost:${vitePort}`,
}

app.use(express.json())
app.use(cors(corsOption))
app.use('/trpc', createExpressMiddleware({
  router: appRouter,
}))
app.use('/api', router)



app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})
