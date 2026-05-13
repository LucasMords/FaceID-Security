const express = require('express');
const router = express.Router();
const db = require('../database');
const { reconhecer, gerarEncodings } = require('../faceUtils');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const tempDir = path.join(__dirname, '..', 'uploads', 'temp');
if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
}

const upload = multer({ dest: tempDir });

function registrarHistorico(resultados, origem) {
    const insert = db.prepare('INSERT INTO historico (pessoa_id, confianca, origem) VALUES (?, ?, ?)');
    if (resultados.length === 0) {
        insert.run(null, 0, origem);
    } else {
        resultados.forEach(r => {
            if (r.encontrado) {
                insert.run(r.id, r.confianca, origem);
            } else {
                insert.run(null, 0, origem);
            }
        });
    }
}

// Reconhecimento por Frame (Webcam Base64)
router.post('/reconhecer_frame', async (req, res) => {
    try {
        const { imageBase64 } = req.body;
        if (!imageBase64) return res.status(400).json({ erro: 'Imagem não fornecida' });

        const base64Data = imageBase64.replace(/^data:image\/png;base64,/, "").replace(/^data:image\/jpeg;base64,/, "");
        const buffer = Buffer.from(base64Data, 'base64');
        
        const resultados = await reconhecer(buffer);
        registrarHistorico(resultados, 'webcam');

        res.json(resultados);
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// Reconhecimento por Imagem (Upload)
router.post('/reconhecer_imagem', upload.single('imagem'), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ erro: 'Imagem não fornecida' });
        
        const resultados = await reconhecer(req.file.path);
        registrarHistorico(resultados, 'upload');
        
        fs.unlinkSync(req.file.path); // Remove temp file

        res.json(resultados);
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

// Retreinar
router.post('/treinar', async (req, res) => {
    try {
        const dbPessoas = db.prepare('SELECT * FROM pessoas').all();
        dbPessoas.forEach(p => {
            p.imagens = db.prepare('SELECT caminho_imagem FROM imagens WHERE pessoa_id = ?').all(p.id).map(img => img.caminho_imagem);
        });
        await gerarEncodings(dbPessoas);
        res.json({ sucesso: true, mensagem: 'Modelos retreinados com sucesso.' });
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

module.exports = router;
