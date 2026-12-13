const CODIGO_ADMIN = "1223215558-SLP";
const somTecla = new Audio('sons/tecla.mp3');
const somConfirma = new Audio('sons/confirma.mp3');

let estado = JSON.parse(localStorage.getItem('sistema_urna_db')) || {
    cargo: "DEPUTADO FEDERAL",
    digitos: 4,
    status: "AGUARDANDO",
    tempoLimiteMin: 5,
    fimTimestamp: null,
    tempoRestantePausado: null,
    candidatos: [
        { numero: "1234", nome: "CANDIDATO EXEMPLO", partido: "PARTIDO DEMO", vice: "", chapa: "", foto: "" }
    ],
    votos: {},
    brancos: 0,
    nulos: 0
};

let votoAtual = "";
let votoBranco = false;
let votoConfirmadoTela = false;

function salvarEstado() {
    localStorage.setItem('sistema_urna_db', JSON.stringify(estado));
    atualizarInterfaceGeral();
}

/* ================= CONTROLE DO BOTÃO # E ADMIN ================= */
function abrirModalCodigo() {
    document.getElementById('input-codigo').value = '';
    document.getElementById('modal-codigo').classList.remove('hidden');
    document.getElementById('input-codigo').focus();
}

function fecharModalCodigo() {
    document.getElementById('modal-codigo').classList.add('hidden');
}

function verificarCodigo() {
    const digitado = document.getElementById('input-codigo').value.trim();
    if (digitado === CODIGO_ADMIN) {
        fecharModalCodigo();
        abrirAdmin();
    } else {
        alert("Código inválido!");
    }
}

function abrirAdmin() {
    document.getElementById('cfg-cargo').value = estado.cargo;
    document.getElementById('cfg-digitos').value = estado.digitos;
    document.getElementById('cfg-tempo').value = estado.tempoLimiteMin;
    renderizarListaCandidatosAdmin();
    document.getElementById('painel-admin').classList.remove('hidden');
}

function fecharAdmin() {
    document.getElementById('painel-admin').classList.add('hidden');
}

function criarVotacao() {
    const cargo = document.getElementById('cfg-cargo').value.trim().toUpperCase();
    const digitos = parseInt(document.getElementById('cfg-digitos').value);
    const tempo = parseInt(document.getElementById('cfg-tempo').value) || 0;

    if (!cargo) return alert("Informe a vaga/cargo em disputa.");

    estado.cargo = cargo;
    estado.digitos = digitos;
    estado.tempoLimiteMin = tempo;
    estado.status = "AGUARDANDO";
    estado.fimTimestamp = null;
    estado.tempoRestantePausado = null;
    estado.votos = {};
    estado.brancos = 0;
    estado.nulos = 0;

    salvarEstado();
    alert("Votação criada e zerada com sucesso!");
}

function iniciarVotacaoAdmin() {
    if (estado.candidatos.length === 0) {
        return alert("Adicione pelo menos um candidato antes de iniciar.");
    }
    if (estado.status === "PAUSADA" && estado.tempoRestantePausado) {
        estado.fimTimestamp = Date.now() + estado.tempoRestantePausado;
    } else if (estado.tempoLimiteMin > 0) {
        estado.fimTimestamp = Date.now() + (estado.tempoLimiteMin * 60 * 1000);
    } else {
        estado.fimTimestamp = null;
    }
    estado.status = "ATIVA";
    salvarEstado();
}

function pausarVotacaoAdmin() {
    if (estado.status !== "ATIVA") return;
    if (estado.fimTimestamp) {
        estado.tempoRestantePausado = Math.max(0, estado.fimTimestamp - Date.now());
    }
    estado.status = "PAUSADA";
    salvarEstado();
}

function fecharVotacaoAdmin() {
    estado.status = "ENCERRADA";
    estado.fimTimestamp = null;
    salvarEstado();
    voltarParaLobby();
}

function adicionarCandidato() {
    const numero = document.getElementById('cand-numero').value.trim();
    const nome = document.getElementById('cand-nome').value.trim().toUpperCase();
    const partido = document.getElementById('cand-partido').value.trim().toUpperCase();
    const chapa = document.getElementById('cand-chapa').value.trim().toUpperCase();
    const vice = document.getElementById('cand-vice').value.trim().toUpperCase();
    const fileInput = document.getElementById('cand-foto');

    if (numero.length !== estado.digitos || isNaN(numero)) {
        return alert(`O número deve ter exatamente ${estado.digitos} dígitos numéricos.`);
    }
    if (!nome || !partido) {
        return alert("Preencha pelo menos Número, Nome e Partido.");
    }
    if (estado.candidatos.some(c => c.numero === numero)) {
        return alert("Já existe um candidato com esse número.");
    }

    const finalizarCadastro = (fotoBase64) => {
        estado.candidatos.push({ numero, nome, partido, chapa, vice, foto: fotoBase64 });
        document.getElementById('cand-numero').value = '';
        document.getElementById('cand-nome').value = '';
        document.getElementById('cand-partido').value = '';
        document.getElementById('cand-chapa').value = '';
        document.getElementById('cand-vice').value = '';
        fileInput.value = '';
        salvarEstado();
        renderizarListaCandidatosAdmin();
    };

    if (fileInput.files && fileInput.files[0]) {
        const reader = new FileReader();
        reader.onload = (e) => finalizarCadastro(e.target.result);
        reader.readAsDataURL(fileInput.files[0]);
    } else {
        finalizarCadastro("");
    }
}

function removerCandidato(numero) {
    estado.candidatos = estado.candidatos.filter(c => c.numero !== numero);
    salvarEstado();
    renderizarListaCandidatosAdmin();
}

function renderizarListaCandidatosAdmin() {
    const container = document.getElementById('lista-candidatos-admin');
    container.innerHTML = estado.candidatos.map(c => `
        <div class="item-cand-admin">
            <div class="item-cand-info">
                ${c.foto ? `<img src="${c.foto}">` : ''}
                <div>
                    <strong>${c.numero} - ${c.nome}</strong><br>
                    <small>${c.partido} ${c.chapa ? '| Chapa: ' + c.chapa : ''} ${c.vice ? '| Vice: ' + c.vice : ''}</small>
                </div>
            </div>
            <button class="btn-remover" onclick="removerCandidato('${c.numero}')">Remover</button>
        </div>
    `).join('');
}

/* ================= NAVEGAÇÃO LOBBY <-> URNA ================= */
function irParaUrna() {
    if (estado.status !== "ATIVA") return alert("A votação não está aberta no momento.");
    document.getElementById('view-lobby').classList.add('hidden');
    document.getElementById('view-urna').classList.remove('hidden');
    resetarTelaUrna();
}

function voltarParaLobby() {
    document.getElementById('view-urna').classList.add('hidden');
    document.getElementById('view-lobby').classList.remove('hidden');
    atualizarInterfaceGeral();
}

/* ================= LÓGICA DA URNA ================= */
function resetarTelaUrna() {
    votoAtual = "";
    votoBranco = false;
    votoConfirmadoTela = false;
    renderizarTelaUrna();
}

function renderizarTelaUrna() {
    const tela = document.getElementById('tela');

    if (votoConfirmadoTela) {
        tela.innerHTML = `<div class="tela-fim">FIM</div>`;
        return;
    }

    let quadradosHTML = '';
    for (let i = 0; i < estado.digitos; i++) {
        if (votoAtual[i]) {
            quadradosHTML += `<div class="quadrado">${votoAtual[i]}</div>`;
        } else if (i === votoAtual.length && !votoBranco) {
            quadradosHTML += `<div class="quadrado pisca"></div>`;
        } else {
            quadradosHTML += `<div class="quadrado"></div>`;
        }
    }

    let nomeTxt = "";
    let partidoTxt = "";
    let extraTxt = "";
    let fotoHTML = `<svg width="65" height="80" viewBox="0 0 24 24" fill="#111"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6"/></svg>`;

    if (votoBranco) {
        nomeTxt = "VOTO EM BRANCO";
        quadradosHTML = '';
    } else if (votoAtual.length === estado.digitos) {
        const cand = estado.candidatos.find(c => c.numero === votoAtual);
        if (cand) {
            nomeTxt = cand.nome;
            partidoTxt = cand.partido;
            if (cand.vice) extraTxt += `<div class="campo-texto">VICE: <span>${cand.vice}</span></div>`;
            if (cand.chapa) extraTxt += `<div class="campo-texto">CHAPA: <span>${cand.chapa}</span></div>`;
            if (cand.foto) fotoHTML = `<img src="${cand.foto}" alt="Foto">`;
        } else {
            nomeTxt = "NÚMERO ERRADO";
            partidoTxt = "VOTO NULO";
        }
    }

    tela.innerHTML = `
        <div class="tela-principal-grid">
            <div class="tela-esq">
                <div class="tela-topo">SEU VOTO PARA</div>
                <div class="tela-cargo">${estado.cargo}</div>
                
                <div class="linha-numero">
                    <span class="label-campo">NÚMERO</span>
                    <div class="tela-numeros">${quadradosHTML}</div>
                </div>

                <div class="campo-texto">NOME: <span>${nomeTxt}</span></div>
                <div class="campo-texto">PARTIDO: <span>${partidoTxt}</span></div>
                ${extraTxt}
            </div>

            <div class="tela-dir">
                <div class="foto-box">${fotoHTML}</div>
            </div>
        </div>

        <div class="tela-rodape">
            APERTE A TECLA:<br>
            VERDE PARA CONFIRMAR<br>
            LARANJA PARA CORRIGIR
        </div>
    `;
}

function digitar(num) {
    if (estado.status !== "ATIVA" || votoConfirmadoTela || votoBranco) return;
    if (votoAtual.length < estado.digitos) {
        somTecla.currentTime = 0;
        somTecla.play();
        votoAtual += num;
        renderizarTelaUrna();
    }
}

function votarBranco() {
    if (estado.status !== "ATIVA" || votoConfirmadoTela || votoAtual.length > 0) return;
    somTecla.currentTime = 0;
    somTecla.play();
    votoBranco = true;
    renderizarTelaUrna();
}

function corrigir() {
    if (estado.status !== "ATIVA" || votoConfirmadoTela) return;
    somTecla.currentTime = 0;
    somTecla.play();
    votoAtual = "";
    votoBranco = false;
    renderizarTelaUrna();
}

function confirmar() {
    if (estado.status !== "ATIVA" || votoConfirmadoTela) return;

    if (votoBranco) {
        estado.brancos++;
    } else if (votoAtual.length === estado.digitos) {
        const cand = estado.candidatos.find(c => c.numero === votoAtual);
        if (cand) {
            estado.votos[cand.numero] = (estado.votos[cand.numero] || 0) + 1;
        } else {
            estado.nulos++;
        }
    } else {
        return;
    }

    somConfirma.play();
    votoConfirmadoTela = true;
    salvarEstado();
    renderizarTelaUrna();

    setTimeout(() => {
        if (estado.status === "ATIVA") {
            resetarTelaUrna();
        }
    }, 3000);
}

/* ================= ATUALIZAÇÃO DO LOBBY, TV E CRONÔMETRO ================= */
function atualizarInterfaceGeral() {
    document.getElementById('admin-status-label').innerText = estado.status;
    document.getElementById('lobby-vaga-titulo').innerText = `Vaga em disputa: ${estado.cargo}`;

    const lobbyAguardando = document.getElementById('lobby-aguardando');
    const lobbyVotando = document.getElementById('lobby-votando');
    const lobbyTv = document.getElementById('lobby-tv');

    lobbyAguardando.classList.add('hidden');
    lobbyVotando.classList.add('hidden');
    lobbyTv.classList.add('hidden');

    if (estado.status === "AGUARDANDO" || estado.status === "PAUSADA") {
        lobbyAguardando.classList.remove('hidden');
        document.getElementById('lobby-msg-status').innerText =
            estado.status === "PAUSADA" ? "⏸ Votação Pausada Temporariamente" : "Aguardando início da votação...";
        if (!document.getElementById('view-urna').classList.contains('hidden')) {
            voltarParaLobby();
        }
    } else if (estado.status === "ATIVA") {
        lobbyVotando.classList.remove('hidden');
    } else if (estado.status === "ENCERRADA") {
        lobbyTv.classList.remove('hidden');
        renderizarTvResultados();
        if (!document.getElementById('view-urna').classList.contains('hidden')) {
            voltarParaLobby();
        }
    }
}

function renderizarTvResultados() {
    document.getElementById('tv-cargo-titulo').innerText = `APURAÇÃO: ${estado.cargo}`;
    const lista = document.getElementById('tv-resultados-lista');

    let totalValidos = Object.values(estado.votos).reduce((a, b) => a + b, 0);
    let totalGeral = totalValidos + estado.brancos + estado.nulos;

    const ranking = [...estado.candidatos].sort((a, b) => (estado.votos[b.numero] || 0) - (estado.votos[a.numero] || 0));

    lista.innerHTML = ranking.map((c, idx) => {
        const qtd = estado.votos[c.numero] || 0;
        const pct = totalValidos > 0 ? ((qtd / totalValidos) * 100).toFixed(1) : "0.0";
        return `
            <div class="tv-item">
                ${c.foto ? `<img src="${c.foto}" alt="Foto">` : ''}
                <div class="tv-item-dados">
                    <div style="display:flex; justify-content:space-between;">
                        <strong>${idx === 0 && qtd > 0 ? '🏆 ' : ''}${c.nome} (${c.partido}) — Nº ${c.numero}</strong>
                        <span><strong>${pct}%</strong> (${qtd} votos)</span>
                    </div>
                    <div class="tv-barra-bg">
                        <div class="tv-barra-fill" style="width: ${pct}%"></div>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    document.getElementById('tv-resumo-votos').innerText =
        `Votos Válidos: ${totalValidos} | Brancos: ${estado.brancos} | Nulos: ${estado.nulos} | Total: ${totalGeral}`;
}

setInterval(() => {
    if (estado.status === "ATIVA" && estado.fimTimestamp) {
        const restante = estado.fimTimestamp - Date.now();
        if (restante <= 0) {
            fecharVotacaoAdmin();
        } else {
            const min = Math.floor(restante / 60000);
            const seg = Math.floor((restante % 60000) / 1000);
            const texto = `Tempo restante: ${String(min).padStart(2, '0')}:${String(seg).padStart(2, '0')}`;
            document.getElementById('lobby-timer').innerText = texto;
            document.getElementById('urna-timer').innerText = texto;
        }
    } else {
        document.getElementById('lobby-timer').innerText = "Votação sem limite de tempo";
        document.getElementById('urna-timer').innerText = "";
    }
}, 1000);

atualizarInterfaceGeral();
