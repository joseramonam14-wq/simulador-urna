const somTecla = new Audio('sons/tecla.mp3');
const somConfirma = new Audio('sons/confirma.mp3');
let voto = '';

function digitar(num) {
    somTecla.currentTime = 0;
    somTecla.play();
    voto += num;
    document.getElementById('numero').innerText = voto;
}

function corrigir() {
    somTecla.currentTime = 0;
    somTecla.play();
    voto = '';
    document.getElementById('numero').innerText = '';
}

function confirmar() {
    somConfirma.play();
    document.getElementById('tela').innerHTML = '<h1>FIM</h1>';
}