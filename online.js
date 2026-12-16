const online = (() => {
  const prefix = 'rota-tempo-v2-';
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const peerSource = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
  const integrity = 'sha512-XEKeWX+mI3Ov+tg2evDlVQFzVOIp4T8J3cNcCEPaEUGpxJV3eZaN8rHuvnFPvQpGJBHPmrozJDMpm2xcDvtmyQ==';
  let loadLibrary;
  let room;

  function status(message) {
    byId('room-status').textContent = message;
  }

  function nameFor(value, fallback) {
    return typeof value === 'string' && value.trim() ? value.trim().slice(0, 24) : fallback;
  }

  function invitation(code) {
    const url = new URL('./', location.href);
    url.searchParams.set('sala', code);
    return url.href;
  }

  function selectMode(isOnline) {
    byId('choose-online').setAttribute('aria-pressed', String(isOnline));
    byId('choose-local').setAttribute('aria-pressed', String(!isOnline));
    byId('online-panel').hidden = !isOnline;
    byId('player-form').hidden = isOnline;
  }

  function showLobby() {
    selectMode(true);
    if (!byId('lobby').open) byId('lobby').showModal();
  }

  function loadPeer() {
    if (window.Peer) return Promise.resolve(window.Peer);
    if (!loadLibrary) {
      loadLibrary = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = peerSource;
        script.integrity = integrity;
        script.crossOrigin = 'anonymous';
        script.onload = () => window.Peer ? resolve(window.Peer) : reject(new Error('Biblioteca indisponível'));
        script.onerror = () => {
          script.remove();
          reject(new Error('Biblioteca indisponível'));
        };
        document.head.append(script);
      }).catch(error => {
        loadLibrary = null;
        throw error;
      });
    }
    return loadLibrary;
  }

  function renderRoom(names) {
    byId('room-entry').hidden = Boolean(room);
    byId('room-waiting').hidden = !room;
    const start = byId('launch-room');
    start.hidden = !room?.host;
    start.disabled = !godotCall || names.length < 2;
    byId('invitation').value = room ? invitation(room.code) : '';
    byId('room-players').replaceChildren(...names.map(name => {
      const item = document.createElement('li');
      item.textContent = name;
      return item;
    }));
  }

  function send(connection, message) {
    if (connection?.open) connection.send(message);
  }

  function broadcast(message) {
    for (const member of room.members) send(member.connection, message);
  }

  function roster() {
    const names = [room.name, ...room.members.map(member => member.name)];
    broadcast({ type: 'roster', names });
    renderRoom(names);
    status(names.length < 2 ? 'Compartilhe o convite para receber jogadores.' : 'Quando todos chegarem, comece a partida.');
  }

  function leave(message) {
    const previous = room;
    room = null;
    if (previous) {
      clearTimeout(previous.timeout);
      if (previous.host) {
        for (const member of previous.members) send(member.connection, { type: 'closed' });
      }
      previous.peer?.destroy();
    }
    renderRoom([]);
    status(message ?? '');
  }

  function returnToLobby(message) {
    leave(message);
    if (match?.mode === 'online') {
      match = undefined;
      showGame(false);
    }
    showLobby();
  }

  function addMember(connection, current) {
    let member;
    connection.on('data', message => {
      if (room !== current || !message || typeof message !== 'object') return;
      if (!member && message.type === 'join') {
        if (current.started || current.members.length >= 3) {
          send(connection, { type: 'rejected', message: current.started ? 'Essa partida já começou.' : 'A sala está cheia.' });
          return;
        }
        member = { connection, name: nameFor(message.name, 'Jogador ' + (current.members.length + 2)) };
        current.members.push(member);
        roster();
      } else if (member && message.type === 'action' && current.started && match?.mode === 'online' &&
          message.revision === match.revision) {
        applyAction(message.action, message.value, member.index);
      }
    });
    connection.on('close', () => {
      if (room !== current || !member) return;
      if (!current.started) {
        current.members = current.members.filter(value => value !== member);
        roster();
        return;
      }
      if (match?.mode !== 'online' || match.players[member.index].phase === 'finished') return;
      match.players[member.index].phase = 'left';
      if (match.active === member.index && !allFinished()) passTurn();
      render();
      publish(match);
    });
    connection.on('error', () => connection.close());
  }

  function connectToHost(current) {
    const connection = current.peer.connect(prefix + current.code, { reliable: true });
    current.connection = connection;
    connection.on('open', () => {
      if (room === current) send(connection, { type: 'join', name: current.name });
    });
    connection.on('data', message => {
      if (room !== current || !message || typeof message !== 'object') return;
      if (message.type === 'roster' && Array.isArray(message.names)) {
        clearTimeout(current.timeout);
        renderRoom(message.names.slice(0, 4).map(name => nameFor(name, 'Jogador')));
        status('Aguarde quem criou a sala iniciar a partida.');
      } else if (message.type === 'match' && Number.isInteger(message.index) &&
          message.match?.mode === 'online' && Array.isArray(message.match.players) &&
          message.index >= 1 && message.index < message.match.players.length) {
        current.index = message.index;
        const first = !current.started;
        current.started = true;
        setMatch(message.match);
        if (first) {
          byId('lobby').close();
          showGame(true);
        }
        if (canPlay() && !byId('game').hidden) focusTurn();
      } else if (message.type === 'rejected') {
        returnToLobby(nameFor(message.message, 'Não foi possível entrar.'));
      } else if (message.type === 'closed') {
        returnToLobby('Quem criou a sala encerrou a partida.');
      }
    });
    connection.on('close', () => {
      if (room === current) returnToLobby('A conexão com a sala foi encerrada.');
    });
    connection.on('error', () => {
      if (room === current) returnToLobby('Não foi possível conectar aos outros jogadores.');
    });
  }

  async function openRoom(host, code) {
    leave();
    const current = { host, code, name: nameFor(byId('online-name').value, host ? 'Motorista 1' : 'Motorista'), members: [] };
    room = current;
    renderRoom(host ? [current.name] : []);
    status(host ? 'Criando a sala…' : 'Conectando à sala…');
    current.timeout = setTimeout(() => {
      if (room === current) returnToLobby('A conexão demorou demais. Confira o código, a conexão e tente novamente.');
    }, 20000);

    try {
      const Peer = await loadPeer();
      if (room !== current) return;
      const peer = host ? new Peer(prefix + code) : new Peer();
      current.peer = peer;
      peer.on('open', () => {
        if (room !== current) return;
        if (host) {
          clearTimeout(current.timeout);
          roster();
        } else {
          connectToHost(current);
        }
      });
      peer.on('connection', connection => {
        if (room === current && host) addMember(connection, current);
        else connection.close();
      });
      peer.on('error', error => {
        if (room !== current || current.started) return;
        const message = error.type === 'peer-unavailable' ? 'Sala indisponível. Confira o código e peça para o anfitrião manter a aba aberta.'
          : 'O serviço de conexão está indisponível. Tente novamente ou jogue neste aparelho.';
        returnToLobby(message);
      });
    } catch {
      if (room === current) returnToLobby('Não foi possível acessar o serviço de conexão. Tente novamente ou jogue neste aparelho.');
    }
  }

  function publish(currentMatch) {
    if (!room?.host || !room.started) return;
    currentMatch.revision = (currentMatch.revision ?? 0) + 1;
    for (const member of room.members) {
      send(member.connection, { type: 'match', index: member.index, match: currentMatch });
    }
  }

  function act(action, value, currentMatch) {
    if (!room?.started) return;
    if (room.host) applyAction(action, value, 0);
    else send(room.connection, { type: 'action', action, value, revision: currentMatch.revision });
  }

  byId('choose-local').addEventListener('click', () => {
    if (room && !room.started) leave();
    selectMode(false);
  });
  byId('choose-online').addEventListener('click', () => selectMode(true));
  byId('host-room').addEventListener('click', () => {
    const bytes = crypto.getRandomValues(new Uint8Array(8));
    openRoom(true, Array.from(bytes, byte => alphabet[byte % alphabet.length]).join(''));
  });
  byId('join-form').addEventListener('submit', event => {
    event.preventDefault();
    openRoom(false, byId('room-code').value.trim().toUpperCase());
  });
  byId('copy-invite').addEventListener('click', async () => {
    const invite = byId('invitation');
    try {
      await navigator.clipboard.writeText(invite.value);
      status('Convite copiado.');
    } catch {
      invite.select();
      status('Copie o endereço selecionado e envie o convite.');
    }
  });
  byId('launch-room').addEventListener('click', () => {
    if (!godotCall || !room?.host || room.members.length < 1 || room.started) return;
    room.started = true;
    for (const [index, member] of room.members.entries()) member.index = index + 1;
    begin([room.name, ...room.members.map(member => member.name)], 'online');
    byId('lobby').close();
    publish(match);
    showGame(true);
    focusTurn();
  });
  byId('lobby').addEventListener('close', () => {
    if (room && !room.started) leave();
  });
  byId('leave-online').addEventListener('click', () => returnToLobby('Você saiu da sala.'));

  const inviteCode = new URL(location.href).searchParams.get('sala')?.toUpperCase();
  if (inviteCode && /^[A-Z2-9]{8}$/.test(inviteCode)) {
    byId('room-code').value = inviteCode;
    showLobby();
  }

  return { refreshEngine() {
    byId('launch-room').disabled = !room?.host || room.members.length < 1;
  }, leave, publish, act, playerIndex: () => (room?.host ? 0 : room?.index) };
})();
