const fontes = {
  historia: ['Prefeitura de Júlio de Castilhos · História', 'https://www.juliodecastilhos.rs.gov.br/portal/servicos/1001/historia/'],
  estado: ['Turismo RS · Júlio de Castilhos', 'https://www.turismo.rs.gov.br/turismo/municipio/visualizar/177'],
  ibge: ['IBGE · Formação administrativa', 'https://www.ibge.gov.br/biblioteca/visualizacao/dtb/riograndedosul/juliodecastilhos.pdf'],
  arquivo: ['Arquivo Público do RS · Tabelionatos', 'https://apers.rs.gov.br/upload/arquivos/201904/05174134-1314037899-isad-tabelionatos.pdf#page=76'],
  fepam: ['FEPAM · Histórico regional', 'https://ww3.fepam.rs.gov.br/biblioteca/PACUERA_CCV_%2828-01-2022%29.pdf#page=64'],
  turismo: ['Prefeitura de Júlio de Castilhos · Pontos turísticos', 'https://www.juliodecastilhos.rs.gov.br/portal/servicos/1006/pontos-turisticos'],
  rota: ['Prefeitura de Nova Palma · Rota das Esculturas', 'https://www.novapalma.rs.gov.br/turismo/pontos-turisticos-e-patrimonio-cultural/rota-das-esculturas/1055'],
};

// Nas perguntas novas, a primeira alternativa do arquivo é a correta.
function pergunta(texto, opcoes, explicacao, fontes) {
  return { texto, opcoes, correta: 0, explicacao, fontes };
}

// Para incluir uma imagem, preencha src, alt e legenda em mídia ou retrato.
const roteiro = {
  carro: { src: './icons/turma.svg', alt: 'Peugeot 207 Escapade branco, carro oficial da Turma do Julinho.' },
  turma: { src: './icons/turma.svg', alt: 'A Turma do Julinho apresenta seu carro oficial na praça.' },
  guias: {
    julinho: { nome: 'Julinho', retrato: { src: '', alt: 'Julinho' } },
    turma: { nome: 'Turma do Julinho', retrato: { src: '', alt: 'Turma do Julinho' } },
  },
  falas: {
    inicio: 'Oi! Embarque com a gente. Cada parada conta um pedaço da história de Júlio de Castilhos.',
    acerto: 'Boa! O carro continua firme. Olha só o que aconteceu nessa época.',
    erro: 'O carro sofreu desgaste. Vamos conferir a explicação antes de seguir?',
    quebra: 'Pifou! Podemos recomeçar esta etapa com o carro revisado ou sair de novo da primeira parada.',
    chegada: 'Chegamos! Qual parada da viagem você gostaria de conhecer de perto?',
  },
  stages: [
    {
      periodo: 'Século XVII', titulo: 'Tapes e missões', data: '1633', guia: 'julinho',
      questions: [
        { texto: 'Que povos indígenas já viviam na região quando os jesuítas chegaram no século XVII?', opcoes: ['Os incas', 'Os tapes', 'Os maias'], correta: 1, explicacao: 'Os tapes já viviam na região. As reduções jesuíticas passaram a fazer parte de um território com história indígena anterior à chegada dos europeus.', fontes: [fontes.historia] },
        { texto: 'Qual redução foi fundada na região em 1633?', opcoes: ['São Miguel Arcanjo', 'São Lourenço das Missões', 'Nossa Senhora de Natividade'], correta: 2, explicacao: 'Nossa Senhora de Natividade foi fundada em 1633. Segundo a Prefeitura, ficava na região do atual município de Pinhal Grande. A ameaça de ataques bandeirantes levou ao deslocamento de seus moradores.', fontes: [fontes.historia, fontes.estado] },
        pergunta("Quem é associado à fundação da Redução de Natividade em 1633?", ["Padre Pedro Álvarez", "Júlio Prates de Castilhos", "Rogério Bertoldo"], "A história regional associa o jesuíta Pedro Álvarez à fundação da redução.", [fontes.estado]),
        pergunta("Que tipo de registro ajudaria a comparar a localização provável da redução com os limites municipais atuais?", ["Um mapa histórico acompanhado de um mapa atual", "Um boletim de trânsito atual", "Uma lista de resultados eleitorais"], "A Prefeitura aponta para a região do atual Pinhal Grande. Comparar mapas de épocas diferentes ajuda a perceber que os limites municipais mudaram.", [fontes.historia, fontes.estado]),
        pergunta("Qual ameaça levou ao deslocamento de moradores de Natividade?", ["Expedições bandeirantes que capturavam indígenas", "Construção de uma ferrovia", "Divisão do município de Tupanciretã"], "A captura e escravização de indígenas ameaçavam as reduções. O relato municipal registra um deslocamento para além do rio Uruguai.", [fontes.historia, fontes.estado]),
        pergunta("Para que servia o rebanho reservado em 1636, segundo a história do município?", ["Para abastecer comunidades que precisassem fugir de ataques", "Para puxar os primeiros trens da região", "Para expor em uma feira industrial"], "O gado ficava disponível para alimentar pessoas de reduções vizinhas que precisassem se deslocar.", [fontes.historia]),
        pergunta("Qual local do município atual conserva no nome a memória do rincão onde foi separado o rebanho?", ["Fazenda da Reserva", "Centro Cultural Álvaro Pinto", "Praça João Alvarenga"], "A narrativa da Prefeitura liga o rincão reservado para o gado à atual Fazenda da Reserva.", [fontes.historia]),
      ],
    },
    {
      periodo: 'Séculos XVIII–XIX', titulo: 'Território missioneiro', data: '1801', guia: 'julinho',
      questions: [
        { texto: 'O que aconteceu em 1801 na região das Missões?', opcoes: ['Forças portuguesas conquistaram o território missioneiro', 'O município de Vila Rica foi emancipado', 'O Jardim das Esculturas foi inaugurado'], correta: 0, explicacao: 'A conquista portuguesa de 1801 ampliou o domínio português sobre território antes ligado à Coroa espanhola. No século XIX, chegaram à região famílias vindas de áreas como São Paulo e Paraná, em um território já habitado por povos indígenas.', fontes: [fontes.estado] },
        pergunta("A qual povo missioneiro estavam ligadas as estâncias de São Pedro e de Santo Antônio na região?", ["São Lourenço das Missões", "São Borja", "São Nicolau"], "A Prefeitura relaciona São Pedro e parte de Santo Antônio ao povo de São Lourenço das Missões.", [fontes.historia]),
        pergunta("O que a presença de estâncias missioneiras permite entender sobre a região antes de 1801?", ["Que a criação de gado já fazia parte da ocupação do território", "Que toda atividade econômica começou com a estrada de ferro", "Que a região já dependia do turismo urbano"], "As estâncias ligadas aos povos missioneiros mostram a importância da pecuária antes da conquista portuguesa.", [fontes.historia, fontes.estado]),
        pergunta("A qual domínio colonial as fontes oficiais associam a região missioneira antes da conquista portuguesa de 1801?", ["Espanhol", "Francês", "Holandês"], "O portal de Turismo do Rio Grande do Sul descreve a passagem do domínio espanhol ao domínio português em 1801.", [fontes.estado]),
        pergunta("Qual nome identifica as aldeias missioneiras às quais as grandes estâncias estavam ligadas?", ["Sete Povos das Missões", "Sete Municípios da Quarta Colônia", "Sete Vilas da Campanha"], "O rebanho e as estâncias ligavam diferentes áreas do território aos Sete Povos das Missões.", [fontes.historia]),
        pergunta("Que procedências são citadas para famílias que chegaram na ocupação luso-brasileira da região no século XIX?", ["São Paulo e Paraná", "Pará e Amazonas", "Sergipe e Alagoas"], "O portal Turismo RS menciona famílias paulistas e paranaenses nessa fase, em terras já habitadas por povos indígenas.", [fontes.estado]),
        pergunta("Qual sequência representa melhor a história regional descrita nas fontes?", ["Presença indígena, experiência missioneira, conquista portuguesa", "Conquista portuguesa, ferrovia, chegada dos primeiros indígenas", "Primeira eleição, fundação das missões, conquista portuguesa"], "A presença indígena antecede a atuação dos jesuítas. A conquista portuguesa aconteceu mais tarde, em 1801.", [fontes.historia, fontes.estado]),
      ],
    },
    {
      periodo: 'Fim do século XIX', titulo: 'Vila Rica e a Reserva', data: '1889–1896', guia: 'turma',
      questions: [
        { texto: 'Qual acontecimento de 1889 é lembrado por um monumento na Fazenda da Reserva?', opcoes: ['A primeira eleição municipal', 'A Convenção da Reserva', 'A mudança do nome do município'], correta: 1, explicacao: 'A Convenção da Reserva ocorreu em 1889. O monumento guarda a transcrição de sua ata e permite trabalhar com um documento do acontecimento.', fontes: [fontes.turismo] },
        { texto: 'A primeira eleição municipal ocorreu em 1896. Como se chamava o município naquele momento?', opcoes: ['São Martinho', 'Júlio de Castilhos', 'Vila Rica'], correta: 2, explicacao: 'O município foi emancipado com o nome de Vila Rica em 1891. Na eleição municipal de 1896, venceu o capitão Luiz Gonzaga de Azevedo.', fontes: [fontes.ibge, fontes.fepam] },
        pergunta("De qual município Vila Rica se emancipou em 1891?", ["São Martinho", "Nova Palma", "Tupanciretã"], "O Ato nº 607, de 14 de julho de 1891, elevou Vila Rica a vila e a desmembrou de São Martinho.", [fontes.ibge]),
        pergunta("Qual nome antecedeu o de Vila Rica na formação do povoado?", ["Povo Novo", "Igrejinha", "Nova Udine"], "O IBGE registra a mudança de Povo Novo para Vila Rica pela Lei Provincial nº 1.530, de 1885.", [fontes.ibge]),
        pergunta("Quem venceu a primeira eleição municipal, realizada em 1896?", ["Capitão Luiz Gonzaga de Azevedo", "Padre Pedro Álvarez", "Rogério Bertoldo"], "O histórico regional disponível na FEPAM identifica Luiz Gonzaga de Azevedo como vencedor da eleição de 1896.", [fontes.fepam]),
        pergunta("Que fonte permite ler o que ficou registrado na Convenção da Reserva?", ["A ata da convenção", "O manifesto de instalação do jogo", "A planta do Jardim das Esculturas"], "O monumento à Convenção da Reserva traz uma transcrição da ata, um documento que pode ser analisado em aula.", [fontes.turismo]),
        pergunta("Qual evento veio primeiro?", ["A Convenção da Reserva", "A emancipação de Vila Rica", "A primeira eleição municipal"], "A Convenção ocorreu em 1889, a emancipação em 1891 e a primeira eleição em 1896.", [fontes.turismo, fontes.ibge, fontes.fepam]),
      ],
    },
    {
      periodo: 'Século XX', titulo: 'Uma cidade, um novo nome', data: '1904–1938', guia: 'julinho',
      questions: [
        { texto: 'Quando o Conselho Municipal decidiu trocar o nome de Vila Rica para Júlio de Castilhos?', opcoes: ['31 de dezembro de 1904', '14 de julho de 1891', '31 de março de 1938'], correta: 0, explicacao: 'A decisão do Conselho foi em 31 de dezembro de 1904. O ato municipal nº 1, registrado pelo IBGE em 1º de janeiro de 1905, formalizou o nome em homenagem a Júlio Prates de Castilhos.', fontes: [fontes.ibge, fontes.arquivo] },
        { texto: 'Em que ano um decreto estadual elevou a vila de Júlio de Castilhos à categoria de cidade?', opcoes: ['1905', '1938', '1896'], correta: 1, explicacao: 'O Decreto Estadual nº 7.199, de 31 de março de 1938, elevou a vila à categoria de cidade. A mudança de categoria e a mudança de nome aconteceram em momentos diferentes.', fontes: [fontes.arquivo, fontes.ibge] },
        pergunta("A mudança de Vila Rica para Júlio de Castilhos homenageou quem?", ["Júlio Prates de Castilhos", "João Vieira de Alvarenga", "Luiz Gonzaga de Azevedo"], "O novo nome homenageou Júlio Prates de Castilhos, político republicano nascido na região.", [fontes.ibge]),
        pergunta("Por que aparecem as datas de 1904 e 1905 na mudança de nome?", ["Uma registra a decisão do Conselho e a outra registra o ato municipal", "Cada data identifica uma eleição diferente", "Uma marca a emancipação de São Martinho e a outra a primeira eleição"], "A deliberação ocorreu em 31 de dezembro de 1904 e o ato municipal foi registrado em 1º de janeiro de 1905.", [fontes.ibge, fontes.arquivo]),
        pergunta("Qual município foi criado em 1928 com áreas desmembradas de Júlio de Castilhos?", ["Tupanciretã", "Santa Maria", "Porto Alegre"], "O Decreto Estadual nº 4.200 desmembrou áreas de Júlio de Castilhos para constituir o município de Tupanciretã.", [fontes.ibge]),
        pergunta("Qual patrimônio de 1911 está ligado à memória do trabalho das lavadeiras?", ["A Fonte Pública", "O Jardim das Esculturas", "O Monumento à Convenção da Reserva"], "A página municipal de turismo associa a Fonte Pública ao trabalho das antigas lavadeiras.", [fontes.turismo]),
        pergunta("O que mudou em 1938 segundo o Decreto Estadual nº 7.199?", ["A vila de Júlio de Castilhos passou à categoria de cidade", "Vila Rica recebeu seu primeiro nome", "O território voltou a pertencer a São Martinho"], "O decreto mudou a categoria da sede municipal. O nome Júlio de Castilhos já era usado desde a mudança de 1904–1905.", [fontes.arquivo, fontes.ibge]),
      ],
    },
    {
      periodo: 'Séculos XX–XXI', titulo: 'Arte, cultura e paisagem', data: 'Hoje', guia: 'turma',
      questions: [
        { texto: 'Que lugar, na comunidade de São João dos Mellos, reúne esculturas em pedra em meio à natureza?', opcoes: ['O Museu Vila Rica', 'A Fonte Pública', 'O Jardim das Esculturas'], correta: 2, explicacao: 'O Jardim das Esculturas reúne obras de Rogério Bertoldo e integra um roteiro entre Júlio de Castilhos e Nova Palma. Trilhas, espaços culturais e turismo rural também ajudam a conhecer o município hoje.', fontes: [fontes.turismo, fontes.rota] },
        pergunta("Qual artista é associado ao Jardim das Esculturas?", ["Rogério Bertoldo", "Carlos Prates de Castilhos", "Álvaro Pinto"], "A Prefeitura de Nova Palma identifica Rogério Bertoldo como o autor das obras esculpidas em pedra exibidas no Jardim.", [fontes.rota]),
        pergunta("Que município vizinho também integra o percurso da Rota das Esculturas?", ["Nova Palma", "Pelotas", "Rio Grande"], "A rota descrita pela Prefeitura de Nova Palma liga esse município ao Jardim das Esculturas, em Júlio de Castilhos.", [fontes.rota]),
        pergunta("Qual instituição local reúne um acervo útil para pesquisar objetos e memórias do município?", ["Museu Vila Rica", "Jardim das Esculturas", "Caminhódromo"], "O Museu Vila Rica conserva peças que ajudam a estudar a história e as práticas sociais do município.", [fontes.turismo]),
        pergunta("Como se chama a praça central descrita pela Prefeitura como calçada em mosaico português?", ["Praça João Alvarenga", "Praça da Matriz de Porto Alegre", "Praça da Alfândega"], "A Praça João Alvarenga é a praça central mencionada no roteiro municipal. Seu calçamento é um detalhe para observar em uma visita.", [fontes.turismo]),
        pergunta("Que equipamento associado ao trabalho com grãos pode ser conhecido em São João dos Mellos?", ["O moinho Vó Pierina", "O Monumento à Convenção da Reserva", "A Fonte Pública"], "O moinho Vó Pierina é citado no roteiro municipal. Um moinho ajuda a relacionar trabalho rural, processamento de grãos e patrimônio.", [fontes.turismo]),
        pergunta("Quais rios são citados no roteiro de turismo do município?", ["Soturno e Toropi", "Guaíba e Jacuí", "Camaquã e Gravataí"], "Soturno e Toropi fazem parte das paisagens que a Prefeitura associa às possibilidades de turismo de natureza na região.", [fontes.turismo]),
      ],
    },
  ],
};

for (const stage of roteiro.stages) {
  stage.midias = {
    historica: { src: '', alt: '', legenda: 'Documento, mapa ou imagem de época', contexto: stage.data },
    atual: { src: '', alt: '', legenda: 'Registro atual da cidade ou da paisagem', contexto: 'Júlio de Castilhos e região' },
    ...stage.midias,
  };
}
