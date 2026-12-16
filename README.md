# Rota do Tempo

Jogo educativo de História Local com a Turma do Julinho. A rota percorre cinco etapas do século XVII ao XXI em um tabuleiro com 16 casas. O dado avança o Peugeot até a próxima parada histórica. Casas de oficina recuperam até 10 pontos de integridade. Cada erro reduz a integridade em 25 pontos. A cada partida, o jogo sorteia duas perguntas por etapa a partir de 35 disponíveis e embaralha as alternativas. Ao retomar uma etapa, as mesmas perguntas são mantidas. Ao chegar a zero, o jogador pode recomeçar a etapa com o carro revisado ou reiniciar a viagem.

## Modos de jogo

- **Solo** mantém uma viagem individual.
- **Neste aparelho** permite até quatro jogadores, alternando a vez após o dado ou a parada histórica.
- **Online** permite de dois a quatro jogadores por convite. O anfitrião mantém a partida aberta e valida os movimentos. O PeerJS Cloud estabelece conexões WebRTC. Escolas com redes que bloqueiam WebRTC podem usar o modo local.
- Em multiplayer, a classificação prioriza acertos, integridade e menor número de panes, nessa ordem.
- A câmera permite inclinar e girar o tabuleiro ou voltar à vista 2D.

## Executar

As partidas são processadas no Godot 4.8. A interface HTML mantém o tabuleiro, a garagem, a instalação e o transporte das salas online. Abra `godot/project.godot` no editor para editar as regras em `godot/rules.gd`.

Com o Godot 4.8 e seus modelos de exportação instalados, execute na raiz:

```sh
mkdir -p engine
godot --headless --path godot --export-release Web ../engine/rota.html
python -m http.server 8000
```

Abra [localhost:8000](http://localhost:8000/). O preset Web usa o renderizador Compatibility e mantém as threads desativadas para funcionar no GitHub Pages.

## Editar o conteúdo e as imagens

- `roteiro.js` reúne etapas, perguntas, fontes, falas e retratos. O índice da resposta correta começa em zero.
- Em cada etapa, use `midias.historica` e `midias.atual` com `src`, `alt`, `legenda` e `contexto`.
- Para trocar o carro padrão, ajuste `roteiro.carro`. Durante a partida, o jogador também pode escolher uma imagem local de até 10 MB. Essa imagem fica na sessão do navegador.
- Para personalizar os retratos, use `guias.julinho.retrato` e `guias.turma.retrato`.
- Ao atualizar recursos estáticos, incremente a versão do cache em `sw.js`. Acrescente ao conjunto de recursos do service worker as novas imagens locais que devam funcionar offline.

## Publicar no GitHub Pages

A automação em `.github/workflows/pages.yml` exporta e publica a versão Web a cada alteração em `main`. Em **Settings → Pages → Build and deployment**, escolha **GitHub Actions** como fonte para ativar esse fluxo. O site mantém o endereço https://rascamargo.github.io/game/.
