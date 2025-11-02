require('dotenv').config()
const express = require('express')
const cors = require('cors')
const app = express()

const port = 3000
app.use(cors())
app.use(express.json())

const productRouter = require('./routes/products.routes')
const usuariosRouter = require('./routes/users.routes')
const ventasRouter = require('./routes/sales.routes')
const authRouter = require('./routes/auth.routes')
const roomsRouter = require('./routes/rooms.routes')
const clientsRouter = require('./routes/clients.routes')
const reservationsRouter = require('./routes/reservations.routes')

app.use('/productos', productRouter)
app.use('/usuarios', usuariosRouter)
app.use('/ventas', ventasRouter)
app.use('/auth', authRouter)
app.use('/rooms', roomsRouter)
app.use('/clients', clientsRouter)
app.use('/reservations', reservationsRouter)

app.listen(port, () => {
  console.log(`servidor corriendo en localhost:${port}`)
})
