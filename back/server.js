const express = require("express")
const cors = require("cors")
const db = require("./dbconfig") // importa o arquivo acima

const app = express()
app.use(cors())
app.use(express.json())

// Rota simples
app.get("/", (req, res) => {
  res.send("🚀 API rodando com banco MySQL conectado!")
})

// Testa conexão com query
app.get("/teste-db", (req, res) => {
  db.query("SELECT NOW() AS data", (err, result) => {
    if (err) {
      return res.status(500).json({ erro: err.message })
    }
    res.json({ agora: result[0].data })
  })
})

const PORT = 3000
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`))
