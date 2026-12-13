const somTecla = new Audio('sons/tecla.mp3');
const somConfirma = new Audio('sons/confirma.mp3');

let iniciou = false;
let voto = '';
let votoBranco = false;
let finalizado = false;

function tocarTecla() {
    somTecla.currentTime = 0;
    somTecla.play();
}

function iniciarVotacao() {
    if (iniciou) return;
    iniciou = true;
    tocarTecla();
    document.getElementById('tela').innerHTML = `
        <div class="tela-topo">SEU VOTO PARA</div>
        <div class="tela-cargo">PRESIDENTE</div>
        <div class="tela-numeros" id="numeros">
            <div class="quadrado pisca"></div>
            <div class="quadrado"></div>
        </div>
        <div class="tela-info" id="info">
            Digite o número do seu candidato
        </div>
        <div class="tela-rodape">
            Aperte a tecla:<br>
            <b>CONFIRMA</b> para CONFIRMAR este voto<br>
            <b>CORRIGE</b> para REINICIAR este voto
        </div>
    `;
}

function atualizarTela() {
    const containerNumeros = document.getElementById('numeros');
    const info = document.getElementById('info');
    if (!containerNumeros) return;

    if (votoBranco) {
        containerNumeros.innerHTML = '';
        info.innerHTML = '<h2 style="margin:8px 0;">VOTO EM BRANCO</h2>';
        return;
    }

    let html = '';
    for (let i = 0; i < 2; i++) {
        if (voto[i]) {
            html += `<div class="quadrado">${voto[i]}</div>`;
        } else if (i === voto.length) {
            html += `<div class="quadrado pisca"></div>`;
        } else {
            html += `<div class="quadrado"></div>`;
        }
    }
    containerNumeros.innerHTML = html;

    if (voto.length === 2) {
        info.innerHTML = `<strong>Número ${voto}</strong><br>Aperte CONFIRMA para finalizar.`;
    } else {
        info.innerHTML = 'Digite o número do seu candidato';
    }
}

function digitar(num) {
    if (!iniciou) {
        iniciarVotacao();
        return;
    }
    if (finalizado || votoBranco || voto.length >= 2) return;
    tocarTecla();
    voto += num;
    atualizarTela();
}

function votarBranco() {
    if (!iniciou) {
        iniciarVotacao();
        return;
    }
    if (finalizado || voto.length > 0) return;
    tocarTecla();
    votoBranco = true;
    atualizarTela();
}

function corrigir() {
    if (!iniciou || finalizado) return;
    tocarTecla();
    voto = '';
    votoBranco = false;
    atualizarTela();
}

function confirmar() {
    if (!iniciou || finalizado) return;
    if (voto.length === 2 || votoBranco) {
        somConfirma.play();
        finalizado = true;
        document.getElementById('tela').innerHTML = '<div class="tela-fim">FIM</div>';
    }
}