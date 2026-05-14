// Helpers
function showAlert(elementId, type, message) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.className = `alert alert-${type} mb-4`;
    el.innerHTML = message;
    el.classList.remove('d-none');
}

// ==========================================
// CADASTRO
// ==========================================
let capturasAtuais = [];

const cadastroForm = document.getElementById('cadastroForm');
if (cadastroForm) {
    cadastroForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btnSubmit = document.getElementById('btnSubmit');
        btnSubmit.disabled = true;
        btnSubmit.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Processando...';

        const formData = new FormData(cadastroForm);

        // Adiciona as capturas da webcam ao FormData
        for (let i = 0; i < capturasAtuais.length; i++) {
            const blob = await fetch(capturasAtuais[i]).then(r => r.blob());
            formData.append('fotos', blob, `webcam-${i}.jpg`);
        }

        try {
            const res = await fetch('/api/pessoas', {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            
            if (res.ok) {
                showAlert('alertMsg', 'success', data.mensagem || 'Cadastro realizado com sucesso!');
                cadastroForm.reset();
                capturasAtuais = [];
                renderCapturas();
            } else {
                showAlert('alertMsg', 'danger', data.erro || 'Erro ao realizar cadastro.');
            }
        } catch (error) {
            showAlert('alertMsg', 'danger', 'Erro na requisição: ' + error.message);
        } finally {
            btnSubmit.disabled = false;
            btnSubmit.innerHTML = '<i class="bi bi-person-plus-fill me-2"></i> Salvar Cadastro';
        }
    });
}

function setupCadastroWebcam() {
    const btnLigar = document.getElementById('btnLigarWebcam');
    const btnDesligar = document.getElementById('btnDesligarWebcam');
    const btnCapturar = document.getElementById('btnCapturar');
    const video = document.getElementById('videoCadastro');
    const container = document.getElementById('webcamCadastroContainer');
    
    if (!btnLigar) return;

    let stream = null;

    btnLigar.addEventListener('click', async () => {
        try {
            stream = await navigator.mediaDevices.getUserMedia({ video: true });
            video.srcObject = stream;
            container.classList.remove('d-none');
            btnLigar.classList.add('d-none');
            btnDesligar.classList.remove('d-none');
            btnCapturar.classList.remove('d-none');
        } catch (err) {
            alert('Erro ao acessar webcam: ' + err.message);
        }
    });

    btnDesligar.addEventListener('click', () => {
        if (stream) {
            stream.getTracks().forEach(t => t.stop());
        }
        container.classList.add('d-none');
        btnLigar.classList.remove('d-none');
        btnDesligar.classList.add('d-none');
        btnCapturar.classList.add('d-none');
    });

    btnCapturar.addEventListener('click', () => {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0);
        
        const dataUrl = canvas.toDataURL('image/jpeg');
        capturasAtuais.push(dataUrl);
        renderCapturas();
    });
}

function renderCapturas() {
    const container = document.getElementById('previewCapturas');
    if (!container) return;
    
    container.innerHTML = '';
    capturasAtuais.forEach((cap, idx) => {
        const div = document.createElement('div');
        div.className = 'position-relative';
        div.innerHTML = `
            <img src="${cap}" class="rounded shadow-sm" style="width: 100px; height: 75px; object-fit: cover;">
            <button type="button" class="btn btn-danger btn-sm position-absolute top-0 end-0 p-1" style="line-height: 1;" onclick="removerCaptura(${idx})">
                <i class="bi bi-x"></i>
            </button>
        `;
        container.appendChild(div);
    });
}

window.removerCaptura = function(idx) {
    capturasAtuais.splice(idx, 1);
    renderCapturas();
};

// ==========================================
// LISTA DE PESSOAS
// ==========================================
async function listarPessoas() {
    const tbody = document.getElementById('tabelaPessoas');
    if (!tbody) return;

    try {
        const res = await fetch('/api/pessoas');
        const pessoas = await res.json();
        
        tbody.innerHTML = '';
        if (pessoas.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-muted">Nenhuma pessoa cadastrada.</td></tr>';
            return;
        }

        pessoas.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${p.id}</td>
                <td class="fw-bold">${p.nome}</td>
                <td>${p.cpf}</td>
                <td>${new Date(p.data_cadastro).toLocaleString()}</td>
                <td><span class="badge bg-secondary">${p.qtd_fotos} foto(s)</span></td>
                <td class="text-end">
                    <button class="btn btn-sm btn-outline-danger" onclick="excluirPessoa(${p.id})">
                        <i class="bi bi-trash"></i> Excluir
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center text-danger">Erro ao carregar dados: ${error.message}</td></tr>`;
    }
}

async function excluirPessoa(id) {
    if (!confirm('Deseja realmente excluir esta pessoa e suas fotos?')) return;
    
    try {
        const res = await fetch(`/api/pessoas/${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (res.ok) {
            listarPessoas();
        } else {
            alert('Erro: ' + data.erro);
        }
    } catch (error) {
        alert('Erro: ' + error.message);
    }
}

async function retreinarModelos() {
    const btn = document.getElementById('btnRetreinar');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Retreinando...';
    
    try {
        const res = await fetch('/api/treinar', { method: 'POST' });
        const data = await res.json();
        if (res.ok) {
            showAlert('alertMsgLista', 'success', data.mensagem);
        } else {
            showAlert('alertMsgLista', 'danger', data.erro);
        }
    } catch (error) {
        showAlert('alertMsgLista', 'danger', error.message);
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="bi bi-cpu-fill me-1"></i> Retreinar Inteligência';
        setTimeout(() => document.getElementById('alertMsgLista').classList.add('d-none'), 3000);
    }
}

// ==========================================
// HISTÓRICO
// ==========================================
async function carregarHistorico() {
    const tbody = document.getElementById('tabelaHistorico');
    if (!tbody) return;

    try {
        const res = await fetch('/api/historico');
        const historico = await res.json();
        
        tbody.innerHTML = '';
        if (historico.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-muted">Nenhum histórico encontrado.</td></tr>';
            return;
        }

        historico.forEach(h => {
            const statusClass = h.nome !== 'Desconhecido' ? 'success' : 'danger';
            const statusText = h.nome !== 'Desconhecido' ? 'Identificado' : 'Desconhecido';
            const iconOrigem = h.origem === 'webcam' ? '<i class="bi bi-camera-video"></i> Webcam' : '<i class="bi bi-image"></i> Upload';

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${new Date(h.data_reconhecimento).toLocaleString()}</td>
                <td class="fw-bold text-${statusClass}">${h.nome}</td>
                <td>${h.confianca > 0 ? h.confianca + '%' : '-'}</td>
                <td>${iconOrigem}</td>
                <td><span class="badge bg-${statusClass}">${statusText}</span></td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center text-danger">Erro ao carregar dados: ${error.message}</td></tr>`;
    }
}

// ==========================================
// UPLOAD E RECONHECIMENTO
// ==========================================
function setupUploadPage() {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fotoUpload');
    const preview = document.getElementById('previewUpload');
    const form = document.getElementById('uploadForm');
    const btnUpload = document.getElementById('btnUpload');
    const resultado = document.getElementById('resultadoUpload');

    if (!dropZone) return;

    dropZone.addEventListener('click', () => fileInput.click());

    ['dragover', 'dragenter'].forEach(evt => {
        dropZone.addEventListener(evt, e => {
            e.preventDefault();
            dropZone.classList.add('dragover');
        });
    });

    ['dragleave', 'drop'].forEach(evt => {
        dropZone.addEventListener(evt, e => {
            e.preventDefault();
            dropZone.classList.remove('dragover');
        });
    });

    dropZone.addEventListener('drop', e => {
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            fileInput.files = e.dataTransfer.files;
            showPreview(file);
        }
    });

    fileInput.addEventListener('change', e => {
        if (e.target.files.length > 0) {
            showPreview(e.target.files[0]);
        }
    });

    function showPreview(file) {
        const reader = new FileReader();
        reader.onload = e => {
            preview.src = e.target.result;
            preview.style.display = 'block';
            btnUpload.disabled = false;
        };
        reader.readAsDataURL(file);
    }

    form.addEventListener('submit', async e => {
        e.preventDefault();
        btnUpload.disabled = true;
        btnUpload.innerHTML = '<span class="spinner-border spinner-border-sm"></span> Analisando...';
        resultado.classList.add('d-none');

        const formData = new FormData(form);

        try {
            const res = await fetch('/api/reconhecer_imagem', {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            
            resultado.classList.remove('d-none');
            if (data.erro) {
                resultado.innerHTML = `<div class="alert alert-danger">${data.erro}</div>`;
            } else if (data.length === 0) {
                resultado.innerHTML = `<div class="alert alert-warning">Nenhum rosto detectado na imagem.</div>`;
            } else {
                let html = '<h4 class="mb-3">Resultados:</h4>';
                data.forEach(r => {
                    const color = r.encontrado ? 'success' : 'danger';
                    html += `
                        <div class="card mb-2 border-${color} shadow-sm">
                            <div class="card-body py-2">
                                <strong class="fs-5 text-${color}">${r.nome}</strong>
                                ${r.encontrado ? `<br><small class="text-muted">ID: ${r.id} | Confiança: ${r.confianca}%</small>` : ''}
                            </div>
                        </div>
                    `;
                });
                resultado.innerHTML = html;
                
                // Mostra o veredito para o primeiro resultado encontrado
                const melhorMatch = data.find(r => r.encontrado) || data[0];
                if (melhorMatch) {
                    showVeredito(melhorMatch, preview.src);
                }
            }
        } catch (error) {
            resultado.classList.remove('d-none');
            resultado.innerHTML = `<div class="alert alert-danger">Erro: ${error.message}</div>`;
        } finally {
            btnUpload.disabled = false;
            btnUpload.innerHTML = '<i class="bi bi-search me-2"></i> Iniciar Reconhecimento';
        }
    });
}

// ==========================================
// WEBCAM
// ==========================================
const btnStartWebcam = document.getElementById('btnStartWebcam');
const btnStopWebcam = document.getElementById('btnStopWebcam');
const videoElement = document.getElementById('videoElement');
const webcamContainer = document.getElementById('webcamContainer');
const resultadoWebcam = document.getElementById('resultadoWebcam');
const overlayCanvas = document.getElementById('overlayCanvas');

let videoStream = null;
let detectionInterval = null;

if (btnStartWebcam) {
    btnStartWebcam.addEventListener('click', async () => {
        try {
            videoStream = await navigator.mediaDevices.getUserMedia({ video: true });
            videoElement.srcObject = videoStream;
            
            btnStartWebcam.disabled = true;
            btnStopWebcam.disabled = false;
            webcamContainer.style.display = 'block';
            resultadoWebcam.innerHTML = '<p class="text-primary"><span class="spinner-border spinner-border-sm"></span> Analisando rostos...</p>';

            videoElement.addEventListener('play', () => {
                // Ensure canvas size matches video
                overlayCanvas.width = videoElement.videoWidth;
                overlayCanvas.height = videoElement.videoHeight;
                
                detectionInterval = setInterval(enviarFrame, 1000);
            });

        } catch (error) {
            alert('Erro ao acessar webcam: ' + error.message);
        }
    });

    btnStopWebcam.addEventListener('click', () => {
        if (videoStream) {
            videoStream.getTracks().forEach(track => track.stop());
        }
        clearInterval(detectionInterval);
        
        btnStartWebcam.disabled = false;
        btnStopWebcam.disabled = true;
        webcamContainer.style.display = 'none';
        resultadoWebcam.innerHTML = '<p class="text-muted">Câmera parada.</p>';
        
        const ctx = overlayCanvas.getContext('2d');
        ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
        tentativasDesconhecido = 0;
    });
}

async function enviarFrame() {
    if (!videoStream || videoElement.paused || videoElement.ended) return;

    const canvas = document.createElement('canvas');
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
    
    const base64 = canvas.toDataURL('image/jpeg', 0.8);

    try {
        const res = await fetch('/api/reconhecer_frame', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imageBase64: base64 })
        });
        
        const data = await res.json();
        renderResultadosWebcam(data);
    } catch (error) {
        console.error('Erro na análise de frame:', error);
    }
}

let tentativasDesconhecido = 0;

function renderResultadosWebcam(data) {
    const ctx = overlayCanvas.getContext('2d');
    ctx.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);

    if (!data || data.length === 0) {
        resultadoWebcam.innerHTML = '<p class="text-muted">Buscando rostos...</p>';
        tentativasDesconhecido = 0; // Reseta se não houver ninguém
        return;
    }

    let html = '';
    let algumEncontrado = false;

    data.forEach(r => {
        const colorHtml = r.encontrado ? 'success' : 'danger';
        const strokeColor = r.encontrado ? '#198754' : '#dc3545';
        
        if (r.encontrado) algumEncontrado = true;

        // Se encontrar alguém com confiança razoável, pausa e mostra o veredito
        if (r.encontrado && r.confianca > 60 && !document.getElementById('vereditoModal').classList.contains('show')) {
            // Pausa a detecção para o usuário ver o resultado e gerar relatório
            clearInterval(detectionInterval);
            
            // Captura o frame atual para o relatório
            const canvasCap = document.createElement('canvas');
            canvasCap.width = videoElement.videoWidth;
            canvasCap.height = videoElement.videoHeight;
            const ctxCap = canvasCap.getContext('2d');
            ctxCap.drawImage(videoElement, 0, 0);
            const frameBase64 = canvasCap.toDataURL('image/jpeg');
            
            showVeredito(r, frameBase64);
            
            // Adiciona evento para retomar quando fechar o modal
            const modalEl = document.getElementById('vereditoModal');
            modalEl.addEventListener('hidden.bs.modal', () => {
                if (videoStream && !videoElement.paused) {
                    clearInterval(detectionInterval);
                    detectionInterval = setInterval(enviarFrame, 1000);
                }
            }, { once: true });
        }

        // Draw box on canvas
        if (r.localizacao) {
            const { x, y, width, height } = r.localizacao;
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = 3;
            ctx.strokeRect(x, y, width, height);
            
            ctx.fillStyle = strokeColor;
            ctx.fillRect(x, y - 30, width, 30);
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '16px Arial';
            ctx.fillText(r.nome, x + 5, y - 10);
        }

        html += `
            <div class="card d-inline-block m-2 border-${colorHtml} shadow-sm text-start" style="min-width: 200px;">
                <div class="card-body py-2 px-3 bg-${colorHtml} text-white rounded">
                    <h5 class="m-0 fw-bold">${r.nome}</h5>
                    ${r.encontrado ? `<small>ID: ${r.id} | Confiança: ${r.confianca}%</small>` : ''}
                </div>
            </div>
        `;
    });

    // Lógica para Desconhecidos: Se detectou rosto mas ninguém foi identificado por 5 segundos
    if (!algumEncontrado && data.length > 0) {
        tentativasDesconhecido++;
        if (tentativasDesconhecido >= 5 && !document.getElementById('vereditoModal').classList.contains('show')) {
            tentativasDesconhecido = 0;
            clearInterval(detectionInterval);
            
            const canvasCap = document.createElement('canvas');
            canvasCap.width = videoElement.videoWidth;
            canvasCap.height = videoElement.videoHeight;
            const ctxCap = canvasCap.getContext('2d');
            ctxCap.drawImage(videoElement, 0, 0);
            const frameBase64 = canvasCap.toDataURL('image/jpeg');

            showVeredito({ encontrado: false, nome: 'Desconhecido', confianca: 0 }, frameBase64);

            const modalEl = document.getElementById('vereditoModal');
            modalEl.addEventListener('hidden.bs.modal', () => {
                if (videoStream && !videoElement.paused) {
                    clearInterval(detectionInterval);
                    detectionInterval = setInterval(enviarFrame, 1000);
                }
            }, { once: true });
        }
    } else if (algumEncontrado) {
        tentativasDesconhecido = 0;
    }
    
    resultadoWebcam.innerHTML = html;
}

function showVeredito(resultado, imagemBase64) {
    const modalEl = document.getElementById('vereditoModal');
    if (!modalEl) return;

    // Remove instâncias anteriores do modal se existirem
    const existingModal = bootstrap.Modal.getInstance(modalEl);
    if (existingModal) existingModal.dispose();

    const modal = new bootstrap.Modal(modalEl);
    
    const header = document.getElementById('vereditoHeader');
    const icon = document.getElementById('vereditoIcon');
    const nome = document.getElementById('vereditoNome');
    const status = document.getElementById('vereditoStatus');
    const confianca = document.getElementById('vereditoConfianca');
    const data = document.getElementById('vereditoData');
    const imgEl = document.getElementById('vereditoImagem');

    if (resultado.encontrado) {
        header.className = 'modal-header bg-success text-white';
        icon.innerHTML = '<i class="bi bi-check-circle-fill text-success" style="font-size: 5rem;"></i>';
        nome.innerText = resultado.nome;
        nome.className = 'fw-bold mb-1 text-success';
        status.innerText = 'ACESSO AUTORIZADO';
        status.className = 'lead mb-4 fw-bold text-success';
    } else {
        header.className = 'modal-header bg-danger text-white';
        icon.innerHTML = '<i class="bi bi-x-circle-fill text-danger" style="font-size: 5rem;"></i>';
        nome.innerText = 'Desconhecido';
        nome.className = 'fw-bold mb-1 text-danger';
        status.innerText = 'ACESSO NEGADO';
        status.className = 'lead mb-4 fw-bold text-danger';
    }

    if (imagemBase64 && imgEl) {
        imgEl.src = imagemBase64;
        imgEl.style.display = 'inline-block';
    } else if (imgEl) {
        imgEl.style.display = 'none';
    }

    confianca.innerText = (resultado.confianca || 0) + '%';
    data.innerText = new Date().toLocaleString();

    modal.show();
}

window.imprimirRelatorio = function() {
    window.print();
};
