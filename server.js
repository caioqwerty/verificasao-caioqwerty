const express = require('express')
const sqlite3 = require('sqlite3').verbose()

const app = express()

app.use(express.json())

// Libera a pasta 'public' para acesso do navegador 
app.use(express.static(__dirname + '/public'));
app.use(express.static(__dirname + '/views'));


// ====================================
// BANCO DE DADOS
// ====================================

const db = new sqlite3.Database('banco.db', (err) => {
    if (err) {
        console.error(err.message)
    } else {
        console.log('Banco conectado.')
    }
})

// ====================================
// CRIAR TABELA
// ====================================

db.run(`CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    senha TEXT NOT NULL
)`)


// ====================================
// ROTA INICIAL
// ====================================

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/views/login.html')
})


// ====================================
// GET TODOS
// ====================================

app.get('/api/usuarios', (req, res) => {

    db.all(
        'SELECT * FROM usuarios',
        [],
        (err, usuarios) => {

            if (err) {
                return res.status(500).json({
                    erro: err.message
                })
            }

            res.status(200).json(usuarios)
        }
    )

})

// ====================================
// GET POR ID
// ====================================

app.get('/api/usuarios/:id', (req, res) => {

    const id = req.params.id

    db.get(
        'SELECT * FROM usuarios WHERE id = ?',
        [id],
        (err, usuario) => {

            if (err) {
                return res.status(500).json({
                    erro: err.message
                })
            }

            if (!usuario) {
                return res.status(404).json({
                    erro: 'Usuário não encontrado'
                })
            }

            res.json(usuario)
        }
    )

})

// ====================================
// CREATE
// ====================================

app.post('/api/usuarios', (req, res) => {

    const { nome, senha } = req.body

    if (!nome) {
        return res.status(400).json({
            erro: 'Nome obrigatório'
        })
    }

    if (!senha) {
        return res.status(400).json({
            erro: 'Senha obrigatória'
        })
    }

    db.run(
        'INSERT INTO usuarios(nome, senha) VALUES (?, ?)',
        [nome, senha],
        function (err) {

            if (err) {
                return res.status(500).json({
                    erro: err.message
                })
            }

            res.status(201).json({
                mensagem: 'Usuário cadastrado',
                id: this.lastID
            })
        }
    )

})

// ====================================
// LOGIN - VALIDAR USUÁRIO
// ====================================

app.post('/api/login', (req, res) => {

    const { nome, senha } = req.body

    if (!nome) {
        return res.status(400).json({
            erro: 'Nome obrigatório'
        })
    }

    if (!senha) {
        return res.status(400).json({
            erro: 'Senha obrigatória'
        })
    }

    db.get(
        'SELECT * FROM usuarios WHERE nome = ? AND senha = ?',
        [nome, senha],
        (err, usuario) => {

            if (err) {
                return res.status(500).json({
                    erro: err.message
                })
            }

            if (!usuario) {
                return res.status(401).json({
                    erro: 'Usuário ou senha inválidos'
                })
            }

            res.status(200).json({
                mensagem: 'Login realizado com sucesso',
                id: usuario.id,
                nome: usuario.nome
            })
        }
    )

})

// ====================================
// UPDATE
// ====================================

app.put('/api/usuarios/:id', (req, res) => {

    const id = req.params.id

    const { nome, senha } = req.body

    if (!nome) {
        return res.status(400).json({
            erro: 'Nome obrigatório'
        })
    }

    if (!senha) {
        return res.status(400).json({
            erro: 'Senha obrigatória'
        })
    }

    db.run(
        'UPDATE usuarios SET nome = ?, senha = ? WHERE id = ?',
        [nome, senha, id],
        function (err) {

            if (err) {
                return res.status(500).json({
                    erro: err.message
                })
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    erro: 'Usuário não encontrado'
                })
            }

            res.json({
                mensagem: 'Usuário atualizado'
            })
        }
    )

})

// ====================================
// DELETE
// ====================================

app.delete('/api/usuarios/:id', (req, res) => {

    const id = req.params.id

    db.run(
        'DELETE FROM usuarios WHERE id = ?',
        [id],
        function (err) {

            if (err) {
                return res.status(500).json({
                    erro: err.message
                })
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    erro: 'Usuário não encontrado'
                })
            }

            res.json({
                mensagem: 'Usuário removido'
            })
        }
    )

})


// ====================================
// SERVIDOR
// ====================================

const PORT = 3000

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`)
})