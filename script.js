const somTecla = new Audio('sons/tecla.mp3');
const somConfirma = new Audio('sons/confirma.mp3');

let voto = '';
let votoBranco = false;
let finalizado = false;

function tocarTecla() {
    somTecla.currentTime = 0;
    somTecla.play();
}

function atualizarTela() {
    const containerNumeros = document.getElementById('numeros');
    const info = document.getElementById('info');
    if (!containerNumeros) return;

    if (votoBranco) {
        containerNumeros.innerHTML = '';
        info.innerHTML = '<h2 style="margin:10px 0;">VOTO EM BRANCO</h2>';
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
    if (finalizado || votoBranco || voto.length >= 2) return;
    tocarTecla();
    voto += num;
    atualizarTela();
}

function votarBranco() {
    if (finalizado || voto.length > 0) return;
    tocarTecla();
    votoBranco = true;
    atualizarTela();
}

function corrigir() {
    if (finalizado) return;
    tocarTecla();
    voto = '';
    votoBranco = false;
    atualizarTela();
}

function confirmar() {
    if (finalizado) return;
    if (voto.length === 2 || votoBranco) {
        somConfirma.play();
        finalizado = true;
        document.getElementById('tela').innerHTML = '<div class="tela-fim">FIM</div>';
    }
}