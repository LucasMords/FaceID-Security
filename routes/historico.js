const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
    try {
        const historico = db.prepare(`
            SELECT h.id, IFNULL(p.nome, 'Desconhecido') as nome, h.confianca, h.data_reconhecimento, h.origem
            FROM historico h
            LEFT JOIN pessoas p ON h.pessoa_id = p.id
            ORDER BY h.data_reconhecimento DESC
            LIMIT 100
        `).all();
        res.json(historico);
    } catch (error) {
        res.status(500).json({ erro: error.message });
    }
});

module.exports = router;
