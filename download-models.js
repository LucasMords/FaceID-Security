const fs = require('fs');
const path = require('path');
const https = require('https');

const modelsDir = path.join(__dirname, 'models');

if (!fs.existsSync(modelsDir)) {
    fs.mkdirSync(modelsDir);
}

const baseUrl = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/';
const files = [
    'ssd_mobilenetv1_model-weights_manifest.json',
    'ssd_mobilenetv1_model-shard1',
    'face_landmark_68_model-weights_manifest.json',
    'face_landmark_68_model-shard1',
    'face_recognition_model-weights_manifest.json',
    'face_recognition_model-shard1'
];

async function downloadFile(filename) {
    return new Promise((resolve, reject) => {
        const filePath = path.join(modelsDir, filename);
        if (fs.existsSync(filePath)) {
            console.log(`[OK] ${filename} já existe.`);
            return resolve();
        }
        
        console.log(`Baixando ${filename}...`);
        const file = fs.createWriteStream(filePath);
        https.get(baseUrl + filename, (response) => {
            if (response.statusCode !== 200) {
                reject(new Error(`Falha ao baixar ${filename}. Código: ${response.statusCode}`));
                return;
            }
            response.pipe(file);
            file.on('finish', () => {
                file.close();
                console.log(`[OK] ${filename} baixado.`);
                resolve();
            });
        }).on('error', (err) => {
            fs.unlink(filePath, () => {});
            reject(err);
        });
    });
}

async function start() {
    try {
        console.log('Iniciando download dos modelos pré-treinados do face-api.js...\n');
        for (const file of files) {
            await downloadFile(file);
        }
        console.log('\nTodos os modelos foram baixados com sucesso!');
    } catch (e) {
        console.error('Erro durante o download:', e);
    }
}

start();
