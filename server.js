const express = require('express');
const cors = require('cors');
const path = require('path');
const { carregarModelos } = require('./faceUtils');

const pessoasRoutes = require('./routes/pessoas');
const reconhecimentoRoutes = require('./routes/reconhecimento');
const historicoRoutes = require('./routes/historico');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rotas da API
app.use('/api/pessoas', pessoasRoutes);
app.use('/api', reconhecimentoRoutes);
app.use('/api/historico', historicoRoutes);

// Rotas do Frontend
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/cadastro', (req, res) => res.sendFile(path.join(__dirname, 'public', 'cadastro.html')));
app.get('/lista', (req, res) => res.sendFile(path.join(__dirname, 'public', 'lista.html')));
app.get('/webcam', (req, res) => res.sendFile(path.join(__dirname, 'public', 'webcam.html')));
app.get('/upload', (req, res) => res.sendFile(path.join(__dirname, 'public', 'upload.html')));
app.get('/historico', (req, res) => res.sendFile(path.join(__dirname, 'public', 'historico.html')));

async function iniciarServidor() {
    try {
        console.log('Carregando modelos de IA...');
        await carregarModelos();
        console.log('Modelos carregados!');

        app.listen(PORT, () => {
            console.log(`Servidor rodando em http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Erro ao iniciar o servidor:', error);
    }
}

iniciarServidor();
