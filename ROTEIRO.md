# Roteiro de Apresentação: FaceID Security 🛡️👤

Este roteiro foi criado para guiar uma apresentação técnica ou defesa de projeto, explicando a lógica por trás de cada componente.

---

## 1. Introdução e Objetivo
"O FaceID Security é um sistema fullstack de reconhecimento facial biométrico. O objetivo é fornecer uma solução de segurança que identifique pessoas em tempo real ou via fotos, mantendo um log rigoroso de acessos para auditoria."

---

## 2. A "Fundação" (Backend)

### 📂 `server.js` (O Maestro)
- **O que faz:** É o ponto de entrada. Ele inicializa o servidor Express, define as pastas estáticas (HTML/CSS) e carrega os modelos de IA na memória antes de abrir a porta 3000.
- **Destaque:** O uso de `async/await` garante que o servidor só aceite conexões quando o "cérebro" da IA estiver pronto.

### 📂 `database.js` (A Memória)
- **O que faz:** Gerencia o banco de dados SQLite. Cria as tabelas de pessoas, imagens e histórico.
- **Destaque:** Ativamos o `PRAGMA foreign_keys = ON`, o que permite o **Delete Cascade**. Se você deletar um usuário, o banco apaga automaticamente todas as fotos vinculadas a ele, mantendo a integridade.

### 📂 `faceUtils.js` (O Cérebro)
- **O que faz:** Aqui reside a lógica da `face-api.js`. Ele carrega os modelos de detecção de pontos faciais e gera os "descriptors" (vetores numéricos que representam o rosto).
- **Destaque:** Implementamos o **Encoding Incremental (O(1))**. Em vez de retreinar todo o banco de dados a cada novo cadastro, o sistema processa apenas a foto nova e a anexa ao arquivo de cache, garantindo performance constante.

---

## 3. As Engrenagens (Rotas de API)

### 📂 `routes/pessoas.js` (Gestão)
- Gerencia o CRUD de usuários. Quando alguém é cadastrado, ele salva os dados no banco, move as fotos para a pasta `/uploads` e chama a IA para gerar o encoding.

### 📂 `routes/reconhecimento.js` (Inteligência)
- Possui dois fluxos:
    1. **Frame a Frame:** Recebe imagens Base64 da webcam em tempo real.
    2. **Upload:** Recebe arquivos de imagem e faz a comparação.
- **Destaque:** Toda vez que alguém é detectado (mesmo que desconhecido), a função `registrarHistorico` salva o evento no banco de dados.

---

## 4. A Experiência do Usuário (Frontend)

### 📂 `public/js/app.js` (A Lógica do Cliente)
- **O que faz:** Controla a webcam do navegador (`getUserMedia`), desenha os quadrados (Bounding Boxes) no Canvas sobre o rosto das pessoas e gerencia o **Veredito**.
- **Destaque:** Implementamos um contador de "Tentativas Desconhecidas". Se um rosto não é identificado em 5 segundos, o frontend decide dar o veredito de "Acesso Negado".

### 📂 `public/cadastro.html` & `public/webcam.html`
- Interfaces modernas usando **Bootstrap 5**.
- **Novidade:** A tela de cadastro agora permite tirar fotos na hora, enviando o `Blob` da imagem via AJAX para o servidor.

---

## 5. Diferencial Técnico: O Relatório Biométrico
- "Um dos maiores diferenciais do projeto é a capacidade de gerar um **veredito formal**."
- Ao identificar uma pessoa, o sistema pausa a análise e oferece a geração de um relatório. Usamos CSS específico para impressão (`@media print`) para transformar um elemento da tela em um documento oficial formatado para PDF ou papel.

---

## 6. Conclusão
"O projeto une IA de ponta com práticas de desenvolvimento fullstack modernas, priorizando a performance e a usabilidade em um cenário de segurança real."
