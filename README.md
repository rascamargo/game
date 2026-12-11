# Rota do Tempo

Jogo educativo de História Local com a Turma do Julinho. A rota percorre cinco etapas do século XVII ao XXI em um tabuleiro com 16 casas. O dado avança o Peugeot até a próxima parada histórica. Casas de oficina recuperam até 10 pontos de integridade. Cada erro reduz a integridade em 25 pontos. A cada partida, o jogo sorteia duas perguntas por etapa a partir de 35 disponíveis e embaralha as alternativas. Ao retomar uma etapa, as mesmas perguntas são mantidas. Ao chegar a zero, o jogador pode recomeçar a etapa com o carro revisado ou reiniciar a viagem.

## Modos de jogo

- **Solo** mantém uma viagem individual.
- **Neste aparelho** permite até quatro jogadores, alternando a vez após o dado ou a parada histórica.
- **Online** permite de dois a quatro jogadores por convite. O anfitrião mantém a partida aberta e valida os movimentos. O PeerJS Cloud estabelece conexões WebRTC. Escolas com redes que bloqueiam WebRTC podem usar o modo local.
- Em multiplayer, a classificação prioriza acertos, integridade e menor número de panes, nessa ordem.
- A câmera permite inclinar e girar o tabuleiro ou voltar à vista 2D.

## Executar

Na raiz do repositório, rode `python -m http.server 8000` e abra [localhost:8000](http://localhost:8000/). O GitHub Pages publica a raiz da branch `main`.

## Editar o conteúdo e as imagens

- `roteiro.js` reúne etapas, perguntas, fontes, falas e retratos. O índice da resposta correta começa em zero.
- Em cada etapa, use `midias.historica` e `midias.atual` com `src`, `alt`, `legenda` e `contexto`.
- Para trocar o carro padrão, ajuste `roteiro.carro`. Durante a partida, o jogador também pode escolher uma imagem local de até 10 MB. Essa imagem fica na sessão do navegador.
- Para personalizar os retratos, use `guias.julinho.retrato` e `guias.turma.retrato`.
- Ao atualizar recursos estáticos, incremente a versão do cache em `sw.js`. Acrescente ao conjunto de recursos do service worker as novas imagens locais que devam funcionar offline.
