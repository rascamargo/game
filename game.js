const byId = id => document.getElementById(id);
const { stages, falas, guias } = roteiro;
const penalty = 25;
const questionsPerStage = 2;
const boardSize = 5;
const cells = [
  ...Array.from({ length: boardSize }, (_, col) => [1, col + 1]),
  ...Array.from({ length: boardSize - 1 }, (_, row) => [row + 2, boardSize]),
  ...Array.from({ length: boardSize - 1 }, (_, col) => [boardSize, boardSize - 1 - col]),
  ...Array.from({ length: boardSize - 2 }, (_, row) => [boardSize - 1 - row, 1]),
];
const checkpoints = stages.map((_, index) => Math.round((index + 1) * (cells.length - 1) / stages.length));
const roads = new Map([[2, 'Mirante'], [5, 'Oficina'], [8, 'Ponte'], [11, 'Oficina'], [14, 'Praça']]);
const expeditionCards = new Map([
  [2, [
    { title: 'Olhar de viajante', prompt: 'Escolha um detalhe da paisagem para registrar no seu diário de viagem.', repair: 0 },
    { title: 'Parada no mirante', prompt: 'A Turma aproveitou a pausa para fazer uma revisão rápida no Peugeot.', repair: 5 },
  ]],
  [8, [
    { title: 'Duas margens', prompt: 'Imagine como uma ponte muda o trajeto de quem mora nas duas margens de um rio.', repair: 0 },
    { title: 'Mãos à obra', prompt: 'Ao atravessar a ponte, a Turma encontra ajuda para acertar um detalhe do carro.', repair: 5 },
  ]],
  [14, [
    { title: 'Memória na praça', prompt: 'Que lembrança da sua comunidade você colocaria em uma placa na praça?', repair: 0 },
    { title: 'Ajuda na praça', prompt: 'Uma parada com a comunidade rende um pequeno reparo no carro da Turma.', repair: 10 },
  ]],
]);
const dice = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
let lastDie;
const stops = cells.map(([row, column], index) => {
  const checkpoint = checkpoints.indexOf(index);
  const stop = document.createElement('li');
  stop.style.gridArea = row + ' / ' + column;
  stop.className = checkpoint !== -1 ? 'checkpoint' : 'track';
  if (checkpoint !== -1) stop.dataset.stage = String(checkpoint);
  if (roads.get(index) === 'Oficina' && checkpoint === -1) stop.classList.add('workshop');
  if (expeditionCards.has(index)) {
    stop.classList.add('expedition-stop');
    stop.title = 'Carta de expedição';
  }
  if ((row === 1 || row === boardSize) && (column === 1 || column === boardSize)) stop.classList.add('corner-stop');
  const number = document.createElement('span');
  number.textContent = index === 0 ? '→' : (expeditionCards.has(index) ? index + ' ◇' : String(index));
  const caption = document.createElement('strong');
  caption.textContent = checkpoint !== -1
    ? (checkpoint === stages.length - 1 ? 'Chegada' : stages[checkpoint].periodo)
    : (index === 0 ? 'Partida' : (roads.get(index) ?? 'Estrada'));
  if (checkpoint !== -1) stop.title = stages[checkpoint].titulo;
  stop.append(number, caption);
  byId('trail').append(stop);
  return stop;
});
const colors = ['#ffce53', '#77dcc9', '#ff967e', '#c0a8fd'];
const episodeDescriptions = [
  'Conheça os povos indígenas e o território das primeiras missões.',
  'Explore as estâncias e as mudanças de domínio do território.',
  'Veja como Vila Rica se organizou no fim do século XIX.',
  'Acompanhe a mudança de nome e a formação da cidade.',
  'Visite as paisagens, a arte e os espaços de memória de hoje.',
];
let state;
let match;
let customCar;
let angle = 0;
let camera3D = !window.matchMedia('(max-width: 48rem), (prefers-reduced-motion: reduce)').matches;
let guideContext;
const garageParts = { body: 'Lataria', hood: 'Capô', wheels: 'Rodas' };
const factoryPaint = { body: '#f6f0df', hood: '#f6f0df', wheels: '#aebfba' };
const palette = [
  ['Branco do Peugeot', '#f6f0df'], ['Azul rio', '#4b9ec5'], ['Verde campo', '#6d9e63'],
  ['Amarelo da Turma', '#f3bd4d'], ['Vermelho telha', '#cf6955'], ['Cinza pedra', '#aebfba'],
];
const paintKey = 'rota-do-tempo:pintura';
let paint = { ...factoryPaint };
try {
  const saved = JSON.parse(localStorage.getItem(paintKey));
  for (const part of Object.keys(garageParts)) {
    if (palette.some(([, color]) => color === saved?.[part])) paint[part] = saved[part];
  }
} catch {
  // A garagem permanece disponível quando o armazenamento está bloqueado.
}

let localNames = [];

const episodeCards = stages.map((stage, index) => {
  const card = document.createElement('details');
  card.className = 'episode';
  const summary = document.createElement('summary');
  const period = document.createElement('span');
  const title = document.createElement('strong');
  const description = document.createElement('p');
  period.textContent = stage.periodo + ' · ' + stage.data;
  title.textContent = stage.titulo;
  description.textContent = episodeDescriptions[index] ?? stage.periodo;
  summary.append(period, title);
  card.append(summary, description);
  return card;
});
byId('episodes').append(...episodeCards);

// Sorteia sem alterar o banco. Cada alternativa leva consigo sua condição de acerto.
function shuffle(items) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function drawQuestions() {
  return stages.map(stage => shuffle(stage.questions).slice(0, questionsPerStage).map(question => {
    const options = shuffle(question.opcoes.map((text, index) => ({ text, correct: index === question.correta })));
    return {
      ...question,
      opcoes: options.map(option => option.text),
      correta: options.findIndex(option => option.correct),
    };
  }));
}

function newPlayer(name, index) {
  const questions = drawQuestions();
  return {
    name, color: colors[index], stage: 0, question: 0, position: 0, die: 0,
    roadMessage: 'O Peugeot está na partida.', integrity: 100, correct: 0, answered: 0,
    correctAtStageStart: 0, answeredAtStageStart: 0, phase: 'roll', choice: null,
    questions, totalQuestions: questions.reduce((sum, group) => sum + group.length, 0),
    breakdowns: 0, rolls: 0, expedition: null,
  };
}

function begin(names, mode) {
  setMatch({ mode, active: 0, players: names.map(newPlayer) });
  focusTurn();
}

function showGame(visible) {
  byId('home').hidden = visible;
  byId('game').hidden = !visible;
  byId('resume').hidden = visible || !match;
  byId('episodes-link').hidden = visible;
  window.scrollTo(0, 0);
}

function setMatch(nextMatch) {
  const next = !match || match.mode !== nextMatch.mode;
  match = nextMatch;
  state = match.players[match.active];
  if (next) showGame(true);
  render();
}

function canPlay() {
  return match.mode !== 'online' || online.playerIndex() === match.active;
}

function focusTurn() {
  if (!canPlay() || allFinished()) return byId('turn-title').focus();
  const target = {
    roll: 'roll', pass: 'pass', question: 'prompt', feedback: 'next', broken: 'retry',
  }[state.phase];
  byId(target).focus();
}

function allFinished() {
  return match.players.every(player => ['finished','left'].includes(player.phase));
}

function passTurn() {
  for (let step = 1; step <= match.players.length; step++) {
    const index = (match.active + step) % match.players.length;
    const next = match.players[index];
    if (next.phase !== 'finished' && next.phase !== 'left') {
      match.active = index;
      state = next;
      return;
    }
  }
}

function renderPlayers() {
  const multiplayer = match.mode !== 'solo';
  const finished = allFinished();
  byId('match-mode').textContent = ({ solo: 'Viagem solo', local: 'Multiplayer local', online: 'Multiplayer online' })[match.mode];
  byId('turn-title').textContent = finished && multiplayer ? 'Fim da partida' : (multiplayer ? state.name : 'Rota do Tempo');
  byId('turn-status').textContent = !multiplayer || finished ? '' : (canPlay() ? 'Sua vez de jogar' : 'Aguarde a vez deste jogador.');
  byId('players').hidden = !multiplayer;
  byId('players').replaceChildren(...match.players.map((player, index) => {
    const entry = document.createElement('li');
    const name = document.createElement('strong');
    const details = document.createElement('span');
    entry.style.setProperty('--player-color', player.color);
    if (!finished && match.active === index) entry.setAttribute('aria-current', 'true');
    name.textContent = player.name;
    details.textContent = player.phase === 'left' ? 'Saiu da sala' : `${player.correct} acertos · ${player.integrity}%`;
    entry.append(name, details);
    return entry;
  }));

  const tokens = byId('tokens');
  if (tokens.children.length !== match.players.length) {
    tokens.replaceChildren(...match.players.map(() => {
      const token = document.createElement('span');
      token.className = 'token';
      const piece = document.createElement('span');
      piece.className = 'car-piece';
      token.append(piece);
      return token;
    }));
  }
  for (const [index, player] of match.players.entries()) {
    const token = tokens.children[index];
    const [row, column] = cells[player.position];
    token.hidden = player.phase === 'left';
    token.classList.toggle('active', match.active === index);
    token.style.setProperty('--player-color', player.color);
    const personal = index === (match.mode === 'online' ? online.playerIndex() : 0);
    token.style.setProperty('--piece-body', personal ? paint.body : factoryPaint.body);
    token.style.setProperty('--piece-hood', personal ? paint.hood : factoryPaint.hood);
    token.style.setProperty('--piece-wheels', personal ? paint.wheels : factoryPaint.wheels);
    token.style.setProperty('--row', row);
    token.style.setProperty('--column', column);
    token.style.setProperty('--dx', match.players.length === 1 ? '0%' : (index % 2 ? '3.5%' : '-3.5%'));
    token.style.setProperty('--dy', index > 1 ? '-4.5%' : '0%');
  }

  byId('results').hidden = !finished || !multiplayer;
  byId('question').hidden = finished && multiplayer;
  byId('restart').hidden = match.mode === 'online';
  byId('leave-online').hidden = match.mode !== 'online';
  if (finished && multiplayer) {
    const ranking = match.players.filter(player => player.phase === 'finished')
      .sort((a, b) => b.correct - a.correct || b.integrity - a.integrity || a.breakdowns - b.breakdowns);
    const entries = ranking.map(player => {
      const entry = document.createElement('li');
      entry.textContent = `${player.name} · ${player.correct} acertos · ${player.integrity}% · ${player.breakdowns} panes`;
      return entry;
    });
    byId('ranking').replaceChildren(...entries);
  }
}

function picture(element, media) {
  element.alt = media.alt;
  element.src = media.src;
}

function renderCar() {
  const car = byId('car');
  picture(car, customCar ? { src: customCar, alt: 'Imagem escolhida para o carro do jogador' } : roteiro.carro);
  byId('vehicle-picture').classList.toggle('custom-car', Boolean(customCar));
  byId('restore').hidden = !customCar;
  const value = state.integrity;
  byId('integrity').value = value;
  byId('percent').textContent = `${value}%`;
  byId('damage').hidden = value === 100;
  byId('vehicle-picture').dataset.damage = String(value);
}

function renderMedia(stage) {
  const figures = Object.entries(stage.midias).map(([type, media]) => {
    const figure = document.createElement('figure');
    const title = document.createElement('strong');
    title.textContent = type === 'historica' ? 'Imagem histórica' : 'Imagem atual';
    const caption = document.createElement('figcaption');
    caption.textContent = [media.legenda, media.contexto].filter(Boolean).join(' · ');
    figure.append(title);
    if (media.src) {
      const image = document.createElement('img');
      image.loading = 'lazy';
      picture(image, media);
      figure.append(image);
    }
    figure.append(caption);
    return figure;
  });
  byId('media').replaceChildren(...figures);
}

function render() {
  const stage = stages[state.stage];
  const question = state.questions[state.stage][state.question];
  const { phase } = state;
  const finished = phase === 'finished';
  const onRoad = phase === 'roll' || phase === 'pass';
  const reviewing = phase === 'feedback' || phase === 'broken';

  for (const [index, stop] of stops.entries()) {
    stop.classList.toggle('visited', index < state.position);
    if (index === state.position) stop.setAttribute('aria-current', 'step');
    else stop.removeAttribute('aria-current');
  }
  renderPlayers();
  const die = byId('die');
  die.textContent = state.die ? dice[state.die - 1] : '⚄';
  if (lastDie?.player === match.active && lastDie.rolls < state.rolls &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    die.animate?.(
      [{ transform: 'rotate(-22deg) scale(.85)' }, { transform: 'rotate(12deg) scale(1.1)' }, { transform: 'none' }],
      { duration: 270, easing: 'ease-out' },
    );
  }
  lastDie = { player: match.active, rolls: state.rolls };
  byId('roll').hidden = phase === 'pass' || allFinished();
  byId('roll').disabled = phase !== 'roll' || !canPlay();
  byId('pass').hidden = phase !== 'pass';
  byId('pass').disabled = !canPlay();
  byId('road-status').textContent = state.roadMessage;
  const expedition = state.expedition;
  byId('expedition').hidden = !expedition;
  if (expedition) {
    byId('expedition-title').textContent = expedition.title;
    byId('expedition-text').textContent = expedition.text;
  }

  byId('stage').textContent = finished ? 'Linha de chegada' : `${stage.periodo} · ${stage.data}`;
  byId('prompt').textContent = finished ? 'Viagem concluída!' : (onRoad ? 'Próxima parada: ' + stage.titulo : question.texto);
  byId('roll-instructions').hidden = !onRoad;
  byId('score').textContent = `${state.correct} ${state.correct === 1 ? 'acerto' : 'acertos'} · ${state.answered}/${state.totalQuestions} respondidas`;
  byId('trip-progress').max = state.totalQuestions;
  byId('trip-progress').value = state.answered;
  byId('trip-count').textContent = `${state.answered} de ${state.totalQuestions}`;
  byId('answers').replaceChildren(...(finished || onRoad ? [] : question.opcoes.map((option, index) => {
    const button = document.createElement('button');
    const letter = document.createElement('span');
    const label = document.createElement('span');
    button.type = 'button';
    letter.className = 'option-letter';
    letter.setAttribute('aria-hidden', 'true');
    letter.textContent = String.fromCharCode(65 + index);
    label.textContent = option;
    button.append(letter, label);
    button.disabled = reviewing || !canPlay();
    if (reviewing && index === question.correta) {
      button.classList.add('correct');
      label.textContent += ' · Resposta correta';
    } else if (reviewing && index === state.choice) {
      button.classList.add('incorrect');
      label.textContent += ' · Sua resposta';
    }
    button.addEventListener('click', () => action('answer', index));
    return button;
  })));

  byId('feedback').hidden = !reviewing && !finished;
  byId('explanation').textContent = finished
    ? `Você chegou com ${state.integrity}% de integridade e acertou ${state.correct} de ${state.totalQuestions} perguntas.`
    : question.explicacao;
  byId('sources').replaceChildren(...(reviewing ? question.fontes.map(([name, url]) => {
    const li = document.createElement('li');
    const link = document.createElement('a');
    const source = new URL(url, location.href);
    if (source.protocol === 'https:' || source.protocol === 'http:') link.href = source.href;
    link.textContent = name;
    li.append(link);
    return li;
  }) : []));
  byId('next').hidden = phase !== 'feedback';
  byId('retry').hidden = phase !== 'broken';
  byId('next').disabled = !canPlay();
  byId('retry').disabled = !canPlay();

  const guide = guias[stage.guia];
  picture(byId('guide-image'), guide.retrato.src ? guide.retrato : roteiro.turma);
  byId('guide-image').classList.toggle('custom-portrait', Boolean(guide.retrato.src));
  byId('guide-name').textContent = guide.nome;
  byId('guide-message').textContent = ({
    roll: state.position === 0 ? (match.mode === 'solo' ? falas.inicio : state.name + ', você está ao volante. Vamos começar?') : 'Já conferiu o próximo destino? Role o dado para seguir.',
    pass: 'Agora é a vez do próximo motorista.',
    left: 'Este jogador saiu da sala.',
    finished: falas.chegada,
    broken: falas.quebra,
    feedback: state.choice === question.correta ? falas.acerto : falas.erro,
    question: state.answered === 0 ? falas.inicio : (stage.fala ?? 'Leia a pergunta e escolha uma alternativa.'),
  })[phase];
  const context = [match.active, state.stage, state.question, phase, state.rolls].join('/');
  if (guideContext !== context) {
    closeGuideReply();
    if (speechAvailable) window.speechSynthesis.cancel();
  }
  guideContext = context;
  byId('guide-hint').hidden = phase !== 'question';
  byId('read-question').hidden = phase !== 'question' || !speechAvailable;
  renderCar();
  renderMedia(stage);
}

function answer(choice) {
  const question = state.questions[state.stage][state.question];
  if (state.phase !== 'question' || !Number.isInteger(choice) || choice < 0 || choice >= question.opcoes.length) return false;
  const correct = choice === question.correta;
  state.choice = choice;
  state.answered += 1;
  state.correct += Number(correct);
  if (!correct) state.integrity = Math.max(0, state.integrity - penalty);
  state.phase = state.integrity > 0 ? 'feedback' : 'broken';
  if (state.phase === 'broken') state.breakdowns += 1;
  return true;
}

function rollDie() {
  if (state.phase !== 'roll') return false;
  const checkpoint = checkpoints[state.stage];
  state.die = Math.floor(Math.random() * dice.length) + 1;
  state.rolls = (state.rolls ?? 0) + 1;
  state.expedition = null;
  state.position = Math.min(checkpoint, state.position + state.die);
  const arrived = state.position === checkpoint;
  const stop = arrived ? stages[state.stage].titulo : (roads.get(state.position) ?? 'Estrada');
  state.roadMessage = `Dado: ${state.die}. Casa ${state.position}: ${stop}.`;

  if (arrived) {
    state.phase = 'question';
    state.roadMessage += ' Responda para seguir.';
  } else {
    if (stop === 'Oficina') {
      const repaired = Math.min(10, 100 - state.integrity);
      state.integrity += repaired;
      state.roadMessage += repaired ? ` Reparo de +${repaired} pontos.` : ' O carro já está inteiro.';
    }
    const deck = expeditionCards.get(state.position);
    if (deck) {
      const card = deck[Math.floor(Math.random() * deck.length)];
      const recovered = Math.min(card.repair, 100 - state.integrity);
      state.integrity += recovered;
      let effect = '';
      if (recovered) effect = ` +${recovered} pontos de integridade.`;
      else if (card.repair) effect = ' O carro já está com 100% de integridade.';
      state.expedition = { title: card.title, text: card.prompt + effect };
      state.roadMessage += ' Carta de expedição.';
    }
    if (match.mode !== 'solo') state.phase = 'pass';
  }
  return true;
}

function nextQuestion() {
  if (state.phase !== 'feedback') return false;
  const questions = state.questions[state.stage];
  state.phase = 'question';
  state.choice = null;
  if (state.question + 1 < questions.length) {
    state.question += 1;
  } else if (state.stage + 1 < stages.length) {
    state.stage += 1;
    state.question = 0;
    state.correctAtStageStart = state.correct;
    state.answeredAtStageStart = state.answered;
    state.phase = match.mode === 'solo' ? 'roll' : 'pass';
    state.roadMessage = 'Parada concluída.';
  } else {
    state.phase = 'finished';
    state.roadMessage = 'Você chegou ao fim da rota!';
    if (!allFinished()) passTurn();
  }
  return true;
}

function retryStage() {
  if (state.phase !== 'broken') return false;
  state.question = 0;
  state.integrity = 100;
  state.correct = state.correctAtStageStart;
  state.answered = state.answeredAtStageStart;
  state.phase = 'question';
  state.choice = null;
  return true;
}

function pass() {
  if (state.phase !== 'pass') return false;
  state.phase = 'roll';
  state.expedition = null;
  passTurn();
  return true;
}

function applyAction(type, value, actor) {
  if (!match || actor !== match.active || allFinished()) return;
  const actions = new Map([
    ['roll', rollDie], ['pass', pass], ['next', nextQuestion],
    ['retry', retryStage], ['answer', answer],
  ]);
  if (!actions.get(type)?.(value)) return;
  render();
  if (match.mode === 'online') online.publish(match);
  focusTurn();
}

function action(type, value) {
  if (!canPlay()) return;
  if (match.mode === 'online') online.act(type, value, match);
  else applyAction(type, value, match.active);
}

for (const id of ['roll', 'pass', 'next', 'retry']) {
  byId(id).addEventListener('click', () => action(id));
}

function playerFields() {
  const form = byId('player-fields');
  Array.from(form.querySelectorAll('input')).forEach((input, index) => { localNames[index] = input.value; });
  const count = Number(byId('player-count').value);
  form.replaceChildren(...Array.from({ length: count }, (_, index) => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    label.textContent = 'Jogador ' + (index + 1);
    input.maxLength = 24;
    input.placeholder = label.textContent;
    input.value = localNames[index] ?? '';
    label.append(input);
    return label;
  }));
}

byId('start').addEventListener('click', () => {
  online.leave();
  begin(['Motorista'], 'solo');
  showGame(true);
  focusTurn();
});
byId('restart').addEventListener('click', () => begin(match.players.map(player => player.name), match.mode));
byId('multiplayer').addEventListener('click', () => {
  playerFields();
  byId('lobby').showModal();
});
byId('player-count').addEventListener('change', playerFields);
byId('close-lobby').addEventListener('click', () => byId('lobby').close());
byId('player-form').addEventListener('submit', event => {
  event.preventDefault();
  const names = Array.from(byId('player-fields').querySelectorAll('input'), (input, index) =>
    input.value.trim() || 'Jogador ' + (index + 1));
  byId('lobby').close();
  online.leave();
  begin(names, 'local');
  showGame(true);
  focusTurn();
});

for (const id of ['home-link', 'episodes-link']) {
  byId(id).addEventListener('click', () => showGame(false));
}
byId('resume').addEventListener('click', () => {
  showGame(true);
  focusTurn();
});

function renderCamera() {
  byId('scene').classList.toggle('flat', !camera3D);
  byId('scene').style.setProperty('--angle', angle + 'deg');
  byId('view-toggle').textContent = 'Vista 3D';
  byId('view-toggle').setAttribute('aria-pressed', String(camera3D));
  byId('rotate-left').disabled = !camera3D || angle === -14;
  byId('rotate-right').disabled = !camera3D || angle === 14;
}

byId('view-toggle').addEventListener('click', () => {
  camera3D = !camera3D;
  renderCamera();
});
for (const [id, adjustment] of [['rotate-left', -7], ['rotate-right', 7]]) {
  byId(id).addEventListener('click', () => {
    angle = Math.min(14, Math.max(-14, angle + adjustment));
    renderCamera();
  });
}
renderCamera();

function clearCarUpload() {
  if (customCar) URL.revokeObjectURL(customCar);
  customCar = undefined;
  byId('car-upload').value = '';
}

byId('restore').addEventListener('click', () => {
  clearCarUpload();
  renderCar();
  byId('upload-message').textContent = 'Carro oficial restaurado.';
  byId('car-upload').focus();
});

byId('car-upload').addEventListener('change', async event => {
  const file = event.currentTarget.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/') || file.size > 10 * 1024 * 1024) {
    byId('upload-message').textContent = 'Escolha uma imagem de até 10 MB.';
    return;
  }

  const url = URL.createObjectURL(file);
  const probe = new Image();
  probe.src = url;
  try {
    await probe.decode();
    if (byId('car-upload').files[0] !== file) {
      URL.revokeObjectURL(url);
      return;
    }
    if (customCar) URL.revokeObjectURL(customCar);
    customCar = url;
    renderCar();
    byId('upload-message').textContent = 'Imagem do carro atualizada neste aparelho.';
  } catch {
    URL.revokeObjectURL(url);
    if (byId('car-upload').files[0] === file) {
      byId('upload-message').textContent = 'Não foi possível abrir essa imagem.';
    }
  }
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(error => {
    console.warn('O cache para uso offline está indisponível.', error);
  });
}

// As falas ajudam a observar o período e a usar os controles da própria vez.
const studyHints = [
  'Procure nas alternativas as que fazem sentido para a região e para o século XVII. Quem já vivia aqui antes da chegada dos jesuítas?',
  'Compare o que existia na região das Missões antes de 1801 com as mudanças que vieram depois.',
  'Separe a reunião na Reserva, a emancipação da vila e a primeira eleição. São três momentos diferentes.',
  'Preste atenção ao que a pergunta pede. A mudança do nome, a organização do território e a categoria de cidade tiveram atos diferentes.',
  'Repare se a pergunta fala de obras de arte, atividades de trabalho ou um lugar para guardar a memória da comunidade.',
];

function closeGuideReply() {
  byId('guide-reply').hidden = true;
  byId('guide-hint').setAttribute('aria-expanded', 'false');
  byId('guide-help').setAttribute('aria-expanded', 'false');
}

for (const id of ['guide-hint', 'guide-help']) {
  byId(id).addEventListener('click', () => {
    const control = byId(id);
    const wasOpen = control.getAttribute('aria-expanded') === 'true';
    closeGuideReply();
    if (wasOpen) return;
    const next = {
      roll: 'Role o dado abaixo do tabuleiro. Seu Peugeot para quando chega a uma etapa histórica.',
      pass: 'Use Passar a vez para entregar a direção ao próximo jogador.',
      question: 'Leia as opções e escolha uma resposta. Se quiser, peça uma pista antes de decidir.',
      feedback: 'Veja a explicação e a fonte. Quando terminar a leitura, siga viagem.',
      broken: 'Recomece a etapa com o Peugeot revisado para tentar as perguntas de novo.',
      finished: 'Visite a Garagem para conversar sobre uma das histórias da viagem.',
      left: 'Aguarde a vez do próximo jogador.',
    }[state.phase];
    const reply = byId('guide-reply');
    reply.textContent = id === 'guide-hint' ? studyHints[state.stage]
      : (canPlay() ? next : 'Aguarde seu turno. Você pode acompanhar a pergunta ou visitar a Garagem.');
    reply.hidden = false;
    control.setAttribute('aria-expanded', 'true');
  });
}

const garageStops = [
  ['Natividade', 0, 1, 'Julinho pergunta: por que vale comparar um mapa antigo com um atual para localizar a redução?'],
  ['Missões', 1, 0, 'A Turma quer saber: o domínio do território mudou. Quem já vivia na região antes dessa disputa?'],
  ['Reserva', 2, 0, 'Julinho pergunta: o que a ata de uma reunião pode contar que uma fotografia do monumento não mostra?'],
  ['Vila Rica', 3, 0, 'A Turma quer saber: por que a data da decisão do Conselho e a data do ato municipal aparecem lado a lado?'],
  ['Esculturas', 4, 0, 'Julinho pergunta: que lembrança de Júlio de Castilhos você representaria em uma escultura?'],
];
let selectedPart = 'body';
let selectedHistory = 0;

function renderGaragePaint() {
  const drawing = byId('paint-car');
  for (const [part, color] of Object.entries(paint)) drawing.style.setProperty('--car-' + part, color);
  for (const button of byId('paint-parts').querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.part === selectedPart));
  }
  for (const button of byId('paint-palette').children) {
    button.setAttribute('aria-pressed', String(button.dataset.color === paint[selectedPart]));
  }
}

function updatePaint(message) {
  try {
    localStorage.setItem(paintKey, JSON.stringify(paint));
  } catch {
    // A pintura segue disponível durante a sessão.
  }
  renderGaragePaint();
  byId('paint-status').textContent = message;
  if (match) renderPlayers();
}

for (const [name, color] of palette) {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.color = color;
  button.style.setProperty('--swatch', color);
  button.textContent = name;
  button.addEventListener('click', () => {
    paint[selectedPart] = color;
    updatePaint(garageParts[selectedPart] + ' · ' + name);
  });
  byId('paint-palette').append(button);
}

function choosePart(part) {
  selectedPart = part;
  renderGaragePaint();
  byId('paint-status').textContent = garageParts[part] + ' selecionado(a). Escolha uma cor.';
}

for (const button of byId('paint-parts').querySelectorAll('button')) {
  button.addEventListener('click', () => choosePart(button.dataset.part));
}

byId('paint-car').addEventListener('click', event => {
  const part = event.target.closest('[data-car-part]')?.dataset.carPart;
  if (part) choosePart(part);
});

byId('paint-reset').addEventListener('click', () => {
  paint = { ...factoryPaint };
  updatePaint('Cores originais restauradas.');
});

function showHistory(index) {
  selectedHistory = index;
  const [title, stageIndex, questionIndex, dialogue] = garageStops[index];
  const stage = stages[stageIndex];
  const question = stage.questions[questionIndex];
  byId('history-period').textContent = stage.periodo + ' · ' + stage.data;
  byId('history-heading').textContent = title;
  byId('history-excerpt').textContent = question.explicacao;
  byId('history-reply').textContent = dialogue;
  byId('history-reply').hidden = true;
  byId('history-talk').setAttribute('aria-expanded', 'false');
  const [sourceName, sourceUrl] = question.fontes[0];
  byId('history-source').textContent = sourceName;
  byId('history-source').href = sourceUrl;
  for (const [position, button] of Array.from(byId('history-tabs').children).entries()) {
    button.setAttribute('aria-pressed', String(position === index));
  }
}

for (const [index, [name]] of garageStops.entries()) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = name;
  button.addEventListener('click', () => showHistory(index));
  byId('history-tabs').append(button);
}

byId('history-talk').addEventListener('click', () => {
  const reply = byId('history-reply');
  reply.hidden = !reply.hidden;
  byId('history-talk').setAttribute('aria-expanded', String(!reply.hidden));
});

for (const id of ['garage-open', 'garage-hero']) {
  byId(id).addEventListener('click', () => {
    renderGaragePaint();
    showHistory(!byId('game').hidden && state ? state.stage : selectedHistory);
    byId('garage').showModal();
  });
}
byId('garage-close').addEventListener('click', () => byId('garage').close());

const installDialog = byId('install-dialog');
const nativeInstall = byId('install-native');
let installPrompt;
let installed = navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;

function updateInstall() {
  nativeInstall.hidden = installed || !installPrompt;
  byId('install-instructions').hidden = installed;
  byId('install-state').textContent = installed ? 'O jogo já está na tela inicial.'
    : 'Adicione o jogo à tela inicial para abrir com um toque.';
}

window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installPrompt = event;
  updateInstall();
});

window.addEventListener('appinstalled', () => {
  installed = true;
  installPrompt = undefined;
  updateInstall();
});

function showInstall() {
  updateInstall();
  if (!installDialog.open && !byId('lobby').open) installDialog.showModal();
}

byId('install-open').addEventListener('click', showInstall);
byId('install-close').addEventListener('click', () => installDialog.close());
nativeInstall.addEventListener('click', async () => {
  if (!installPrompt) return;
  const event = installPrompt;
  installPrompt = undefined;
  updateInstall();
  try {
    await event.prompt();
    const { outcome } = await event.userChoice;
    if (outcome === 'accepted') byId('install-state').textContent = 'Você aceitou a instalação.';
  } catch {
    byId('install-state').textContent = 'Use as opções do navegador para adicionar o jogo.';
  }
});

if (new URLSearchParams(location.search).get('instalar') === '1' &&
    !new URLSearchParams(location.search).has('sala')) showInstall();

const speechAvailable = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
byId('read-question').addEventListener('click', () => {
  if (!speechAvailable || state.phase !== 'question') return;
  const question = state.questions[state.stage][state.question];
  const words = [question.texto, ...question.opcoes.map((option, index) =>
    'Opção ' + 'ABC'[index] + '. ' + option)];
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(words.join(' '));
  utterance.lang = 'pt-BR';
  utterance.rate = 0.88;
  window.speechSynthesis.speak(utterance);
});
