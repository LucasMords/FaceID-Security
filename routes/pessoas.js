const express = require('express');
const router = express.Router();
const db = require('../database');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { temRosto, gerarEncodings, adicionarEncodingUnico } = require('../faceUtils');

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir)
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname)
    }
});

const upload = multer({ storage: storage });

// Rota de cadastro
router.post('/', upload.array('fotos', 10), async (req, res) => {
    const { nome, cpf } = req.body;
    const fotos = req.files;

    if (!nome || !cpf || !fotos || fotos.length === 0) {
        return res.status(400).json({ erro: 'Nome, CPF e pelo menos uma foto são obrigatórios.' });
    }

    try {
        // Validar rostos nas imagens antes de salvar no banco
        const imagensComRosto = [];
        for (const foto of fotos) {
            const pathImg = foto.path;
            const hasFace = await temRosto(pathImg);
            if (!hasFace) {
                // Remove imagem sem rosto
                fs.unlinkSync(pathImg);
            } else {
                imagensComRosto.push(pathImg);
            }
        }

        if (imagensComRosto.length === 0) {
            return res.status(400).json({ erro: 'Nenhum rosto detectado nas imagens enviadas.' });
        }

        // Inserir no banco
        const insertPessoa = db.prepare('INSERT INTO pessoas (nome, cpf) VALUES (?, ?)');
        const infoPessoa = insertPessoa.run(nome, cpf);
        const pessoaId = infoPessoa.lastInsertRowid;

        const insertImagem = db.prepare('INSERT INTO imagens (pessoa_id, caminho_imagem) VALUES (?, ?)');
        for (const caminho of imagensComRosto) {
            insertImagem.run(pessoaId, caminho);
        }

        // Após salvar, processa a face apenas desta pessoa (O(1))
        await adicionarEncodingUnico({ id: pessoaId, nome: nome }, imagensComRosto);

        res.json({ sucesso: true, mensagem: 'Pessoa cadastrada com sucesso!', id: pessoaId });
    } catch (error) {
        if (error.code && error.code.includes('UNIQUE')) {
            return res.status(400).json({ erro: 'CPF já cadastrado.' });
        }
        res.status(500).json({ erro: 'Erro interno no servidor: ' + error.message });
    }
});

router.get('/', (req, res) => {
    try {
        const pessoas = db.prepare(`
            SELECT p.id, p.nome, p.cpf, p.data_cadastro, COUNT(i.id) as qtd_fotos
            FROM pessoas p
            LEFT JOIN imagens i ON p.id = i.pessoa_id
            GROUP BY p.id
        `).all();
        res.json(pessoas);
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

router.delete('/:id', async (req, res) => {
    const id = req.params.id;
    try {
        const imagens = db.prepare('SELECT caminho_imagem FROM imagens WHERE pessoa_id = ?').all(id);
        
        db.prepare('DELETE FROM pessoas WHERE id = ?').run(id);

        for (const img of imagens) {
            if (fs.existsSync(img.caminho_imagem)) {
                fs.unlinkSync(img.caminho_imagem);
            }
        }

        const dbPessoas = db.prepare('SELECT * FROM pessoas').all();
        dbPessoas.forEach(p => {
            p.imagens = db.prepare('SELECT caminho_imagem FROM imagens WHERE pessoa_id = ?').all(p.id).map(img => img.caminho_imagem);
        });
        await gerarEncodings(dbPessoas);

        res.json({ sucesso: true });
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

module.exports = router;
