const mysql = require('mysql2/promise')

const crearBaseDeDatos = async () => {
  try {
    const connection = await mysql.createConnection({
      host: '127.0.0.1',
      port: 3306,     // si tu MySQL está en 3307, cambialo acá también
      user: 'root',
      password: ''    // <— sin contraseña
    })

    await connection.query('CREATE DATABASE IF NOT EXISTS crud_db')
    console.log("base de datos creada exitosamente")
    await connection.end()
  } catch (error) {
    console.error("Error creando la base de datos", error.message)
  }
}

crearBaseDeDatos()
