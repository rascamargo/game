// The browser keeps the existing UI and PeerJS transport. Godot owns match rules.
let godotCall;
let godotResult;
window.registerRotaGodot = callback => {
  godotCall = callback;
  byId('engine-status').textContent = 'Godot pronto.';
  byId('start').disabled = false;
  byId('multiplayer').disabled = false;
  byId('player-form').querySelector('button[type="submit"]').disabled = false;
  if (typeof online !== 'undefined') online.refreshEngine();
};
window.receiveRotaGodot = json => { godotResult = JSON.parse(json); };

function runGodot(request) {
  godotResult = undefined;
  godotCall(JSON.stringify(request));
  return godotResult;
}

function startGodot() {
  const status = byId('engine-status');
  if (typeof Engine === 'undefined' || !Engine.isWebGLAvailable()) {
    status.textContent = 'Godot precisa de WebGL 2. Abra o jogo em um navegador compatível e recarregue.';
    return;
  }
  const engine = new Engine({ canvas: byId('godot-canvas'), canvasResizePolicy: 0 });
  engine.startGame({ executable: './engine/rota', mainPack: './engine/rota.pck' }).catch(error => {
    console.error(error);
    status.textContent = 'Não foi possível carregar o Godot. Recarregue a página para tentar novamente.';
  });
}

window.addEventListener('DOMContentLoaded', startGodot);
