const mysql = require("mysql2")

// Cria a conexão com o banco
const db = mysql.createConnection({
  host: "localhost",
  port: 3306, // Porta padrão do MySQL
  user: "root", // Usuário do MySQL
  password: "ROOT", // senha do MySQL
  database: "Sigeas", // Nome do banco 
})

// Testa a conexão
db.connect((err) => {
  if (err) {
    console.error("Erro ao conectar ao banco de dados:", err.message)
    return
  }
  console.log("Conectado ao MySQL (Sigeas) com sucesso!")
})

module.exports = db
