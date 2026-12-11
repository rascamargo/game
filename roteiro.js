const fontes = {
  historia: ['Prefeitura de Júlio de Castilhos · História', 'https://www.juliodecastilhos.rs.gov.br/portal/servicos/1001/historia/'],
  estado: ['Turismo RS · Júlio de Castilhos', 'https://www.turismo.rs.gov.br/turismo/municipio/visualizar/177'],
  ibge: ['IBGE · Formação administrativa', 'https://www.ibge.gov.br/biblioteca/visualizacao/dtb/riograndedosul/juliodecastilhos.pdf'],
  arquivo: ['Arquivo Público do RS · Tabelionatos', 'https://apers.rs.gov.br/upload/arquivos/201904/05174134-1314037899-isad-tabelionatos.pdf#page=76'],
  fepam: ['FEPAM · Histórico regional', 'https://ww3.fepam.rs.gov.br/biblioteca/PACUERA_CCV_%2828-01-2022%29.pdf#page=64'],
  turismo: ['Prefeitura de Júlio de Castilhos · Pontos turísticos', 'https://www.juliodecastilhos.rs.gov.br/portal/servicos/1006/pontos-turisticos'],
  rota: ['Prefeitura de Nova Palma · Rota das Esculturas', 'https://www.novapalma.rs.gov.br/turismo/pontos-turisticos-e-patrimonio-cultural/rota-das-esculturas/1055'],
};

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
      ],
    },
    {
      periodo: 'Séculos XVIII–XIX', titulo: 'Território missioneiro', data: '1801', guia: 'julinho',
      questions: [
        { texto: 'O que aconteceu em 1801 na região das Missões?', opcoes: ['Forças portuguesas conquistaram o território missioneiro', 'O município de Vila Rica foi emancipado', 'O Jardim das Esculturas foi inaugurado'], correta: 0, explicacao: 'A conquista portuguesa de 1801 ampliou o domínio português sobre território antes ligado à Coroa espanhola. No século XIX, chegaram à região famílias vindas de áreas como São Paulo e Paraná, em um território já habitado por povos indígenas.', fontes: [fontes.estado] },
      ],
    },
    {
      periodo: 'Fim do século XIX', titulo: 'Vila Rica e a Reserva', data: '1889–1896', guia: 'turma',
      questions: [
        { texto: 'Qual acontecimento de 1889 é lembrado por um monumento na Fazenda da Reserva?', opcoes: ['A primeira eleição municipal', 'A Convenção da Reserva', 'A mudança do nome do município'], correta: 1, explicacao: 'A Convenção da Reserva ocorreu em 1889. O monumento guarda a transcrição de sua ata e permite trabalhar com um documento do acontecimento.', fontes: [fontes.turismo] },
        { texto: 'A primeira eleição municipal ocorreu em 1896. Como se chamava o município naquele momento?', opcoes: ['São Martinho', 'Júlio de Castilhos', 'Vila Rica'], correta: 2, explicacao: 'O município foi emancipado com o nome de Vila Rica em 1891. Na eleição municipal de 1896, venceu o capitão Luiz Gonzaga de Azevedo.', fontes: [fontes.ibge, fontes.fepam] },
      ],
    },
    {
      periodo: 'Século XX', titulo: 'Uma cidade, um novo nome', data: '1904–1938', guia: 'julinho',
      questions: [
        { texto: 'Quando o Conselho Municipal decidiu trocar o nome de Vila Rica para Júlio de Castilhos?', opcoes: ['31 de dezembro de 1904', '14 de julho de 1891', '31 de março de 1938'], correta: 0, explicacao: 'A decisão do Conselho foi em 31 de dezembro de 1904. O ato municipal nº 1, registrado pelo IBGE em 1º de janeiro de 1905, formalizou o nome em homenagem a Júlio Prates de Castilhos.', fontes: [fontes.ibge, fontes.arquivo] },
        { texto: 'Em que ano um decreto estadual elevou a vila de Júlio de Castilhos à categoria de cidade?', opcoes: ['1905', '1938', '1896'], correta: 1, explicacao: 'O Decreto Estadual nº 7.199, de 31 de março de 1938, elevou a vila à categoria de cidade. A mudança de categoria e a mudança de nome aconteceram em momentos diferentes.', fontes: [fontes.arquivo, fontes.ibge] },
      ],
    },
    {
      periodo: 'Séculos XX–XXI', titulo: 'Arte, cultura e paisagem', data: 'Hoje', guia: 'turma',
      questions: [
        { texto: 'Que lugar, na comunidade de São João dos Mellos, reúne esculturas em pedra em meio à natureza?', opcoes: ['O Museu Vila Rica', 'A Fonte Pública', 'O Jardim das Esculturas'], correta: 2, explicacao: 'O Jardim das Esculturas reúne obras de Rogério Bertoldo e integra um roteiro entre Júlio de Castilhos e Nova Palma. Trilhas, espaços culturais e turismo rural também ajudam a conhecer o município hoje.', fontes: [fontes.turismo, fontes.rota] },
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
