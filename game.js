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
const dice = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const stops = cells.map(([row, column], index) => {
  const checkpoint = checkpoints.indexOf(index);
  const stop = document.createElement('li');
  stop.style.gridArea = row + ' / ' + column;
  stop.className = checkpoint !== -1 ? 'checkpoint' : 'track';
  if (checkpoint !== -1) stop.dataset.stage = String(checkpoint);
  if (roads.get(index) === 'Oficina' && checkpoint === -1) stop.classList.add('workshop');
  const number = document.createElement('span');
  number.textContent = index === 0 ? '→' : String(index);
  const caption = document.createElement('strong');
  caption.textContent = checkpoint !== -1
    ? (checkpoint === stages.length - 1 ? 'Chegada' : stages[checkpoint].periodo)
    : (index === 0 ? 'Partida' : (roads.get(index) ?? 'Estrada'));
  if (checkpoint !== -1) stop.title = stages[checkpoint].titulo;
  stop.append(number, caption);
  byId('trail').append(stop);
  return stop;
});
let state;
let customCar;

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

function begin() {
  const questions = drawQuestions();
  state = {
    stage: 0, question: 0, position: 0, die: 0, roadMessage: 'O Peugeot está na partida.',
    integrity: 100, correct: 0, answered: 0, correctAtStageStart: 0, answeredAtStageStart: 0,
    phase: 'roll', choice: null, questions,
    totalQuestions: questions.reduce((sum, group) => sum + group.length, 0),
  };
  byId('game').hidden = false;
  byId('start').hidden = true;
  render();
  byId('roll').focus();
}

function picture(element, media) {
  element.alt = media.alt;
  element.src = media.src;
}

function renderCar() {
  const car = byId('car');
  picture(car, customCar ? { src: customCar, alt: 'Imagem escolhida para o carro do jogador' } : roteiro.carro);
  byId('token-car').src = car.src;
  byId('token').classList.toggle('custom-car', Boolean(customCar));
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
  const onRoad = phase === 'roll';
  const reviewing = phase === 'feedback' || phase === 'broken';

  for (const [index, stop] of stops.entries()) {
    stop.classList.toggle('visited', index < state.position);
    if (index === state.position) stop.setAttribute('aria-current', 'step');
    else stop.removeAttribute('aria-current');
  }
  const [row, column] = cells[state.position];
  byId('token').style.setProperty('--row', row);
  byId('token').style.setProperty('--column', column);
  byId('die').textContent = state.die ? dice[state.die - 1] : '⚄';
  byId('roll').disabled = !onRoad;
  byId('road-status').textContent = state.roadMessage;

  byId('stage').textContent = finished ? 'Linha de chegada' : `${stage.periodo} · ${stage.data}`;
  byId('prompt').textContent = finished ? 'Viagem concluída!' : (onRoad ? 'Próxima parada: ' + stage.titulo : question.texto);
  byId('roll-instructions').hidden = !onRoad;
  byId('score').textContent = `${state.correct} ${state.correct === 1 ? 'acerto' : 'acertos'} · ${state.answered}/${state.totalQuestions} respondidas`;
  byId('answers').replaceChildren(...(finished || onRoad ? [] : question.opcoes.map((option, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = option;
    button.disabled = reviewing;
    if (reviewing && index === question.correta) {
      button.classList.add('correct');
      button.textContent += ' · Resposta correta';
    } else if (reviewing && index === state.choice) {
      button.classList.add('incorrect');
      button.textContent += ' · Sua resposta';
    }
    button.addEventListener('click', () => answer(index));
    return button;
  })));

  byId('feedback').hidden = !reviewing && !finished;
  byId('explanation').textContent = finished
    ? `Você chegou com ${state.integrity}% de integridade e acertou ${state.correct} de ${state.totalQuestions} perguntas.`
    : question.explicacao;
  byId('sources').replaceChildren(...(reviewing ? question.fontes.map(([name, url]) => {
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.href = url;
    link.textContent = name;
    li.append(link);
    return li;
  }) : []));
  byId('next').hidden = phase !== 'feedback';
  byId('retry').hidden = phase !== 'broken';

  const guide = guias[stage.guia];
  picture(byId('guide-image'), guide.retrato.src ? guide.retrato : roteiro.turma);
  byId('guide-image').classList.toggle('custom-portrait', Boolean(guide.retrato.src));
  byId('guide-name').textContent = guide.nome;
  byId('guide-message').textContent = ({
    roll: state.position === 0 ? falas.inicio : 'Vamos de novo? Role o dado e siga pela estrada.',
    finished: falas.chegada,
    broken: falas.quebra,
    feedback: state.choice === question.correta ? falas.acerto : falas.erro,
    question: state.answered === 0 ? falas.inicio : (stage.fala ?? 'Leia a pergunta e escolha uma alternativa.'),
  })[phase];
  renderCar();
  renderMedia(stage);
}

function answer(choice) {
  if (state.phase !== 'question') return;
  const correct = choice === state.questions[state.stage][state.question].correta;
  state.choice = choice;
  state.answered += 1;
  state.correct += Number(correct);
  if (!correct) state.integrity = Math.max(0, state.integrity - penalty);
  state.phase = state.integrity > 0 ? 'feedback' : 'broken';
  render();
  (state.phase === 'broken' ? byId('retry') : byId('next')).focus();
}

byId('roll').addEventListener('click', () => {
  if (state.phase !== 'roll') return;
  const checkpoint = checkpoints[state.stage];
  state.die = Math.floor(Math.random() * dice.length) + 1;
  state.position = Math.min(checkpoint, state.position + state.die);
  const arrived = state.position === checkpoint;
  const stop = arrived ? stages[state.stage].titulo : (roads.get(state.position) ?? 'Estrada');
  state.roadMessage = `Dado: ${state.die}. Casa ${state.position}: ${stop}.`;

  if (arrived) {
    state.phase = 'question';
    state.roadMessage += ' Responda para seguir.';
  } else if (stop === 'Oficina') {
    const repaired = Math.min(10, 100 - state.integrity);
    state.integrity += repaired;
    state.roadMessage += repaired ? ` Reparo de +${repaired} pontos.` : ' O carro já está inteiro.';
  }

  render();
  if (arrived) byId('prompt').focus();
});

byId('next').addEventListener('click', () => {
  if (state.phase !== 'feedback') return;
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
    state.phase = 'roll';
    state.roadMessage = 'Parada concluída. Role o dado para seguir.';
  } else {
    state.phase = 'finished';
    state.roadMessage = 'Você chegou ao fim da rota!';
  }
  render();
  byId(state.phase === 'roll' ? 'roll' : 'prompt').focus();
});

byId('retry').addEventListener('click', () => {
  if (state.phase !== 'broken') return;
  state.question = 0;
  state.integrity = 100;
  state.correct = state.correctAtStageStart;
  state.answered = state.answeredAtStageStart;
  state.phase = 'question';
  state.choice = null;
  render();
  byId('prompt').focus();
});

byId('start').addEventListener('click', begin);
byId('restart').addEventListener('click', begin);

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
