const byId = id => document.getElementById(id);
const { stages, falas, guias } = roteiro;
const penalty = 25;
const totalQuestions = stages.reduce((sum, stage) => sum + stage.questions.length, 0);
let state;
let customCar;

function begin() {
  state = { stage: 0, question: 0, integrity: 100, correct: 0, answered: 0, correctAtStageStart: 0, answeredAtStageStart: 0, phase: 'question', choice: null };
  byId('game').hidden = false;
  byId('start').hidden = true;
  render();
  byId('prompt').focus();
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
  const question = stage.questions[state.question];
  const { phase } = state;
  const finished = phase === 'finished';
  const reviewing = phase === 'feedback' || phase === 'broken';

  byId('trail').replaceChildren(...stages.map(({ periodo, titulo, data }, index) => {
    const stop = document.createElement('li');
    const date = document.createElement('span');
    const name = document.createElement('strong');
    date.textContent = `${periodo} · ${data}`;
    name.textContent = titulo;
    stop.append(date, name);
    if (finished || index < state.stage) stop.classList.add('visited');
    if (!finished && index === state.stage) stop.setAttribute('aria-current', 'step');
    return stop;
  }));

  byId('stage').textContent = finished ? 'Linha de chegada' : `${stage.periodo} · ${stage.titulo}`;
  byId('prompt').textContent = finished ? 'Viagem concluída!' : question.texto;
  byId('score').textContent = `${state.correct} acertos · ${state.answered} de ${totalQuestions} perguntas respondidas`;
  byId('answers').replaceChildren(...(finished ? [] : question.opcoes.map((option, index) => {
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
    ? `Você chegou com ${state.integrity}% de integridade e acertou ${state.correct} de ${totalQuestions} perguntas.`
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
  const correct = choice === stages[state.stage].questions[state.question].correta;
  state.choice = choice;
  state.answered += 1;
  state.correct += Number(correct);
  if (!correct) state.integrity = Math.max(0, state.integrity - penalty);
  state.phase = state.integrity > 0 ? 'feedback' : 'broken';
  render();
  (state.phase === 'broken' ? byId('retry') : byId('next')).focus();
}

byId('next').addEventListener('click', () => {
  const stage = stages[state.stage];
  state.phase = 'question';
  state.choice = null;
  if (state.question + 1 < stage.questions.length) {
    state.question += 1;
  } else if (state.stage + 1 < stages.length) {
    state.stage += 1;
    state.question = 0;
    state.correctAtStageStart = state.correct;
    state.answeredAtStageStart = state.answered;
  } else {
    state.phase = 'finished';
  }
  render();
  byId('prompt').focus();
});

byId('retry').addEventListener('click', () => {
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
