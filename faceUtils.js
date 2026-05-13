const faceapi = require('@vladmandic/face-api');
const canvas = require('canvas');
const { Canvas, Image, ImageData } = canvas;
const fs = require('fs');
const path = require('path');

// Patch faceapi para rodar no Node com canvas
faceapi.env.monkeyPatch({ Canvas, Image, ImageData });

const MODELS_PATH = path.join(__dirname, 'models');
const ENCODINGS_FILE = path.join(__dirname, 'encodings', 'encodings.json');

// Carrega os modelos pré-treinados (SSD MobileNetV1 + FaceLandmark + FaceRecognition)
async function carregarModelos() {
  await faceapi.nets.ssdMobilenetv1.loadFromDisk(MODELS_PATH);
  await faceapi.nets.faceLandmark68Net.loadFromDisk(MODELS_PATH);
  await faceapi.nets.faceRecognitionNet.loadFromDisk(MODELS_PATH);
}

// Gera e salva os descritores de todas as pessoas cadastradas
async function gerarEncodings(dbPessoas) {
  const encodings = [];
  for (const pessoa of dbPessoas) {
    for (const imgPath of pessoa.imagens) {
      if (!fs.existsSync(imgPath)) continue;
      const img = await canvas.loadImage(imgPath);
      const deteccao = await faceapi
        .detectSingleFace(img)
        .withFaceLandmarks()
        .withFaceDescriptor();
      if (deteccao) {
        encodings.push({
          id: pessoa.id,
          nome: pessoa.nome,
          descriptor: Array.from(deteccao.descriptor)
        });
      }
    }
  }
  const encDir = path.dirname(ENCODINGS_FILE);
  if (!fs.existsSync(encDir)) {
    fs.mkdirSync(encDir, { recursive: true });
  }
  fs.writeFileSync(ENCODINGS_FILE, JSON.stringify(encodings));
}

// Reconhece rostos em uma imagem (Buffer ou path)
async function reconhecer(imagemInput, tolerancia = 0.5) {
  if (!fs.existsSync(ENCODINGS_FILE)) return [];
  const data = JSON.parse(fs.readFileSync(ENCODINGS_FILE, 'utf8'));
  if (data.length === 0) return [];

  // Cria LabeledFaceDescriptors por pessoa
  const labeledDescriptors = data.map(p =>
    new faceapi.LabeledFaceDescriptors(
      `${p.nome}||${p.id}`,
      [new Float32Array(p.descriptor)]
    )
  );
  
  const matcher = new faceapi.FaceMatcher(labeledDescriptors, tolerancia);
  const img = await canvas.loadImage(imagemInput);
  
  const deteccoes = await faceapi
    .detectAllFaces(img)
    .withFaceLandmarks()
    .withFaceDescriptors();
    
  return deteccoes.map(d => {
    const match = matcher.findBestMatch(d.descriptor);
    if (match.label === 'unknown') {
      return { nome: 'Desconhecido', encontrado: false, localizacao: d.detection.box };
    }
    const [nome, id] = match.label.split('||');
    const confianca = ((1 - match.distance) * 100).toFixed(1);
    return { nome, id: parseInt(id), confianca: parseFloat(confianca), encontrado: true, localizacao: d.detection.box };
  });
}

// Função auxiliar para verificar se tem rosto em uma foto
async function temRosto(imagemInput) {
  const img = await canvas.loadImage(imagemInput);
  const deteccao = await faceapi.detectSingleFace(img);
  return !!deteccao;
}

// Exporta as funções
async function adicionarEncodingUnico(pessoa, caminhosImagens) {
  let encodings = [];
  if (fs.existsSync(ENCODINGS_FILE)) {
    try {
      encodings = JSON.parse(fs.readFileSync(ENCODINGS_FILE, 'utf8'));
    } catch(e) {}
  }

  for (const imgPath of caminhosImagens) {
    if (!fs.existsSync(imgPath)) continue;
    const img = await canvas.loadImage(imgPath);
    const deteccao = await faceapi
      .detectSingleFace(img)
      .withFaceLandmarks()
      .withFaceDescriptor();
    if (deteccao) {
      encodings.push({
        id: pessoa.id,
        nome: pessoa.nome,
        descriptor: Array.from(deteccao.descriptor)
      });
    }
  }

  const encDir = path.dirname(ENCODINGS_FILE);
  if (!fs.existsSync(encDir)) {
    fs.mkdirSync(encDir, { recursive: true });
  }
  fs.writeFileSync(ENCODINGS_FILE, JSON.stringify(encodings));
}

module.exports = { carregarModelos, gerarEncodings, reconhecer, temRosto, adicionarEncodingUnico };
