# FaceID Security 🛡️👤

Sistema fullstack de reconhecimento facial biométrico desenvolvido com **Node.js**, **Express**, **SQLite** e **face-api.js**. O projeto permite o cadastro de pessoas (via upload ou webcam), identificação em tempo real e consulta de histórico de acessos.

---

## 🚀 Funcionalidades

- **Cadastro Completo:** Registro de pessoas com Nome e CPF.
- **Captura Híbrida:** Suporte para upload de fotos ou captura direta via webcam no cadastro.
- **Reconhecimento Real-time:** Identificação de rostos via webcam com sobreposição de nomes (Bounding Boxes).
- **Análise por Imagem:** Upload de fotos para identificação de pessoas cadastradas.
- **Histórico de Acessos:** Registro automático de todas as tentativas de reconhecimento (Data, Nome, Confiança e Origem).
- **Gestão de Dados:** Listagem de usuários cadastrados com opção de exclusão e retreino da IA.

---

## 🛠️ Tecnologias Utilizadas

- **Backend:** Node.js, Express.
- **Banco de Dados:** SQLite (better-sqlite3).
- **IA/Visão Computacional:** face-api.js (TensorFlow.js), Canvas, Sharp.
- **Frontend:** HTML5, CSS3, JavaScript (Vanilla), Bootstrap 5.

---

## 📁 Estrutura de Pastas e Arquivos

### 📂 Raiz do Projeto
- `server.js`: Ponto de entrada da aplicação. Configura o servidor Express, as rotas e inicializa os modelos de IA.
- `database.js`: Configuração e inicialização do banco de dados SQLite. Define as tabelas `pessoas`, `imagens` e `historico`.
- `faceUtils.js`: Coração da inteligência artificial. Contém funções para carregar modelos, gerar encodings faciais, reconhecer rostos e verificar a presença de faces em imagens.
- `download-models.js`: Script utilitário para baixar os modelos pré-treinados do TensorFlow necessários para o funcionamento da IA.
- `package.json`: Gerenciador de dependências e scripts do Node.js.

### 📂 models/
Contém os modelos pré-treinados da biblioteca `face-api.js`:
- `ssd_mobilenetv1`: Detecção de rostos.
- `face_landmark_68`: Detecção de pontos faciais.
- `face_recognition`: Geração de descritores (vetores) faciais.

### 📂 data/
- `faceid.db`: Arquivo do banco de dados SQLite onde são armazenados os registros textuais.

### 📂 encodings/
- `encodings.json`: Armazena os "vetores matemáticos" de cada rosto cadastrado. É o arquivo que a IA consulta para comparar rostos em tempo real.

### 📂 uploads/
Pasta onde ficam fisicamente armazenadas as fotos enviadas durante o cadastro.

### 📂 routes/
Separação da lógica de backend por responsabilidade:
- `pessoas.js`: Rotas para criar, listar e deletar pessoas.
- `reconhecimento.js`: Rotas que recebem imagens (upload ou frame de webcam) e retornam a identificação.
- `historico.js`: Rota para consultar os logs de reconhecimento.

### 📂 public/ (Frontend)
- `index.html`: Dashboard principal com atalhos para as funções.
- `cadastro.html`: Interface para cadastrar novos usuários (Webcam + Upload).
- `lista.html`: Tabela de gestão de usuários cadastrados.
- `webcam.html`: Tela de reconhecimento facial por câmera em tempo real.
- `upload.html`: Tela de reconhecimento por envio de arquivo.
- `historico.html`: Exibição do log de acessos.
- `css/`: Estilização personalizada do sistema.
- `js/app.js`: Lógica de frontend (integração com a câmera, chamadas à API e manipulação do DOM).

---

## ⚙️ Como Executar

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Baixe os modelos de IA:**
   ```bash
   node download-models.js
   ```

3. **Inicie o servidor:**
   ```bash
   npm start
   ```

4. **Acesse no navegador:**
   `http://localhost:3000`

---

## ⚖️ Requisitos Acadêmicos Atendidos
- ✅ Banco de Dados Relacional (SQLite).
- ✅ Separação Backend (Express) e Frontend.
- ✅ Upload e Manipulação de Imagens.
- ✅ Algoritmo de Inteligência Artificial para Reconhecimento.
- ✅ CRUD Completo e Histórico.
