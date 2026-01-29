const express = require('express')
const path = require('path')

const app = express()
const PORT = 8080

// Servir les fichiers du site public
app.use(express.static(path.join(__dirname, 'public')))

// Route par défaut
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'))
})

app.listen(PORT, () => {
  console.log(`🚀 Site public démarré sur http://localhost:${PORT}`)
})
