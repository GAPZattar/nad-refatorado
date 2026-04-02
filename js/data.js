/**
 * data.js — Dados de demonstração do Sistema NAD
 * Chamado apenas quando não há dados no localStorage.
 */

function initSampleData() {
  const S = State.get();

  S.correicoes = [
    { id:1, numero:'COR-2024-01', ramoMP:'MPBA', ramoMPNome:'MPBA — Ministério Público da Bahia',
      tematica:'Correição de direitos fundamentais e meio ambiente',
      tipo:'Ordinária', uf:['BA'], status:'ativo', membroAuxiliar:1,
      dataInicio:'2024-01-15', dataFim:'2024-01-30',
      numeroElo:'1234567-89.2024.1.01.0001', observacoes:'Correição ordinária 2024',
      origemSCI: true, dataImportacaoSCI: '2024-02-10' },

    { id:2, numero:'COR-2024-02', ramoMP:'MPRJ', ramoMPNome:'MPRJ — Ministério Público do Rio de Janeiro',
      tematica:'Combate à corrupção e transparência pública',
      tipo:'Extraordinária', uf:['RJ'], status:'ativo', membroAuxiliar:2,
      dataInicio:'2024-02-10', dataFim:'2024-02-28',
      numeroElo:'2345678-90.2024.2.02.0002', observacoes:'Correição extraordinária 2024',
      origemSCI: true, dataImportacaoSCI: '2024-03-05' },

    { id:3, numero:'COR-2024-03', ramoMP:'MPMG', ramoMPNome:'MPMG — Ministério Público de Minas Gerais',
      tematica:'Gestão administrativa e recursos humanos',
      tipo:'OCD', uf:['MG'], status:'ativo', membroAuxiliar:3,
      dataInicio:'2024-03-05', dataFim:'2024-03-20',
      numeroElo:'3456789-01.2024.3.03.0003', observacoes:'Organização e Controle Documental',
      origemSCI: true, dataImportacaoSCI: '2024-04-01' },

    { id:4, numero:'COR-2024-04', ramoMP:'MPSP', ramoMPNome:'MPSP — Ministério Público de São Paulo',
      tematica:'Inspeção de unidades regionais',
      tipo:'Inspeção', uf:['SP'], status:'ativo', membroAuxiliar:4,
      dataInicio:'2024-04-01', dataFim:'2024-04-15',
      numeroElo:'4567890-12.2024.4.04.0004', observacoes:'',
      origemSCI: true, dataImportacaoSCI: '2024-04-20' },

    { id:5, numero:'COR-2024-05', ramoMP:'MPSC', ramoMPNome:'MPSC — Ministério Público de Santa Catarina',
      tematica:'Inovação, tecnologia e governança de dados',
      tipo:'Ordinária', uf:['SC'], status:'ativo', membroAuxiliar:6,
      dataInicio:'2024-05-01', dataFim:'2024-05-30',
      numeroElo:'5678901-23.2024.5.05.0005', observacoes:'Correição com foco em IA e LGPD',
      origemSCI: true, dataImportacaoSCI: '2024-06-05' },
  ];

  S.proposicoes = [
    {
      id:1, numero:'PROP-2024-0001', correicaoId:1, tipo:'Determinação',
      orgaoResponsavel:'MPBA', correicionadoId:null,
      unidade:'Procuradoria-Geral de Justiça', membro:'Dr. Benedito Távora Salles',
      matriculaMembro: null,
      descricao:'Implementar sistema digital de protocolo de documentos com integração ao sistema de gestão institucional.',
      prazoComprovacao:null, dataPublicacao:null, origem:'Correição Ordinária',
      status:['encerrada','finalizada'], prioridade:'alta',
      tags:['tecnologia','gestao-documental'], rascunhos:[], movimentacoes:[],
      historico:[
        { tipo:'comprovacao', data:'2024-11-15T10:30:00', usuario:'MPBA',
          descricao:'Sistema implementado e em funcionamento desde 01/11/2024.',
          arquivos:['sistema_protocolo.pdf','prints_sistema.pdf'] },
        { tipo:'avaliacao', data:'2024-11-20T14:00:00', usuario:'Corregedoria Nacional',
          descricao:'Comprovação aceita. Sistema implementado conforme especificado.',
          statusAnterior:['em_analise','nova'], statusNovo:['encerrada','finalizada'] }
      ]
    },
    {
      id:2, numero:'PROP-2024-0002', correicaoId:1, tipo:'Recomendação',
      orgaoResponsavel:'MPBA', correicionadoId:null,
      unidade:'Promotoria de Justiça de Cachoeira', membro:'Dra. Rosalba Tenório Vaz',
      matriculaMembro: null,
      descricao:'Adequar instalações físicas conforme normas de acessibilidade (NBR 9050/2015), incluindo rampas, sanitários adaptados, sinalização tátil e elevador acessível.',
      prazoComprovacao:'2025-01-31', dataPublicacao:'2024-12-01T10:00:00', origem:'Correição Ordinária',
      status:['aguardando_comprovacao','em_andamento'], prioridade:'normal',
      tags:['infraestrutura','compliance','acessibilidade'], rascunhos:[], movimentacoes:[],
      historico:[
        { tipo:'publicacao', data:'2024-06-15T09:00:00', usuario:'Corregedoria Nacional',
          descricao:'Proposição publicada. Necessário adequar instalações físicas conforme NBR 9050/2015.',
          prazoComprovacao:'2024-08-15', statusAnterior:['pendente','nova'], statusNovo:['aguardando_comprovacao','nova'] },
        { tipo:'comprovacao', data:'2024-08-10T14:30:00', usuario:'MPBA',
          descricao:'Obras parcialmente concluídas: rampa de acesso, 1 banheiro adaptado e sinalização tátil instalados. Elevador em processo licitatório (previsão set/2024).',
          arquivos:['relatorio_fotografico.pdf','cronograma_obras.xlsx'] },
        { tipo:'avaliacao', data:'2024-08-20T11:15:00', usuario:'Corregedoria Nacional',
          descricao:'Execução PARCIAL. Elevador e demais banheiros pendentes. Determinada republicação com novo prazo para conclusão integral.',
          statusAnterior:['em_analise','nova'], statusNovo:['pendente','em_andamento'] },
        { tipo:'publicacao', data:'2024-09-01T10:00:00', usuario:'Corregedoria Nacional',
          descricao:'REPUBLICAÇÃO: Exige-se a conclusão integral das adequações, especialmente a instalação do elevador acessível.',
          prazoComprovacao:'2025-01-31', statusAnterior:['pendente','em_andamento'], statusNovo:['aguardando_comprovacao','em_andamento'] },
      ]
    },
    {
      id:3, numero:'PROP-2024-0003', correicaoId:2, tipo:'Determinação',
      orgaoResponsavel:'MPRJ', correicionadoId:null,
      unidade:'Corregedoria-Geral de Justiça', membro:'Dr. Waldo Ciprianos Fortuna',
      matriculaMembro: null,
      descricao:'Regularizar processos de gestão de pessoas conforme Resolução CNMP nº 35/2009.',
      prazoComprovacao:null, dataPublicacao:null, origem:'Correição Extraordinária',
      status:['pendente','nova'], prioridade:'urgente',
      tags:['recursos-humanos','administrativo'], rascunhos:[], movimentacoes:[], historico:[]
    },
    {
      id:4, numero:'PROP-2024-0004', correicaoId:3, tipo:'Recomendação',
      orgaoResponsavel:'MPMG', correicionadoId:null,
      unidade:'Promotoria de Justiça de Caculé', membro:'Dra. Zelinda Porfíria Bueno',
      matriculaMembro: null,
      descricao:'Atualizar inventário patrimonial conforme padrões normativos do CNMP.',
      prazoComprovacao:null, dataPublicacao:null, origem:'OCD',
      status:['pendente','parcial'], prioridade:'normal',
      tags:['financeiro','administrativo'], rascunhos:[], movimentacoes:[],
      historico:[
        { tipo:'comprovacao', data:'2024-11-10T09:00:00', usuario:'MPMG',
          descricao:'Inventário 60% concluído.', arquivos:['inventario_parcial.xlsx'] },
        { tipo:'avaliacao', data:'2024-11-12T15:30:00', usuario:'Corregedoria Nacional',
          descricao:'Adimplemento parcial aceito. Necessário completar os 40% restantes.',
          statusAnterior:['em_analise','nova'], statusNovo:['pendente','parcial'] }
      ]
    },
    {
      id:5, numero:'PROP-2024-0005', correicaoId:5, tipo:'Determinação',
      orgaoResponsavel:'MPSC', correicionadoId:'c_iracema',
      unidade:'Procuradoria-Geral de Justiça', membro:'Dra. Iracema Quintela Paz',
      matriculaMembro: 'MPSC-7842',
      descricao:'Implementar política institucional de uso de inteligência artificial por membros e servidores, com diretrizes éticas, procedimentais e de governança, incluindo mecanismo de auditoria de decisões automatizadas e avaliação de impacto algorítmico (AIA).',
      prazoComprovacao:'2025-06-01', dataPublicacao:'2024-12-01T10:00:00', origem:'Correição Ordinária',
      status:['aguardando_comprovacao','nova'], prioridade:'alta',
      tags:['tecnologia','IA','compliance'], rascunhos:[], movimentacoes:[
        { id:101, data:'2024-12-10', descricao:'Grupo de Trabalho instituído por Portaria PGJ nº 210/2024. Primeira reunião realizada com 7 membros da área de inovação.', responsavel:'Dra. Iracema Quintela Paz', unidade:'COI/MPSC', status:'Em Andamento', origem:'correicionado', validacao:'aprovada', notaNAD:'', arquivos:[] },
        { id:102, data:'2025-01-15', descricao:'Rascunho da política de IA concluído e submetido para consulta pública interna. Documento contempla uso de LLMs, chatbots e análise preditiva.', responsavel:'Dra. Iracema Quintela Paz', unidade:'COI/MPSC', status:'Em Andamento', origem:'correicionado', validacao:'devolvida', notaNAD:'O rascunho precisa incluir explicitamente: (1) mecanismo de auditoria de decisões automatizadas; (2) previsão de Avaliação de Impacto Algorítmico (AIA); (3) calendário de revisão anual. Por favor reenviar com essas inclusões.', arquivos:[] },
      ],
      historico:[
        { tipo:'publicacao', data:'2024-12-01T10:00:00', usuario:'Corregedoria Nacional',
          descricao:'Proposição publicada para o MPSC. Prazo de comprovação: 01/06/2025.',
          prazoComprovacao:'2025-06-01', statusAnterior:['pendente','nova'], statusNovo:['aguardando_comprovacao','nova'] }
      ]
    },
    {
      id:6, numero:'PROP-2024-0006', correicaoId:5, tipo:'Recomendação Correcional',
      orgaoResponsavel:'MPSC', correicionadoId:'c_iracema',
      unidade:'Promotoria Criminal de Joinville', membro:'Dra. Iracema Quintela Paz',
      matriculaMembro: 'MPSC-7842',
      descricao:'Criar programa de capacitação continuada em direito digital e crimes cibernéticos para membros da comarca de Joinville.',
      prazoComprovacao:'2025-03-31', dataPublicacao:'2024-12-01T10:00:00', origem:'Correição Ordinária',
      status:['aguardando_comprovacao','nova'], prioridade:'normal',
      tags:['capacitacao','tecnologia'], rascunhos:[], movimentacoes:[
        { id:201, data:'2025-01-20', descricao:'Parceria firmada com UNISUL para oferta de curso de especialização em crimes cibernéticos. Cronograma de turmas para março e junho/2025 elaborado.', responsavel:'Dra. Iracema Quintela Paz', unidade:'Promotoria Criminal de Joinville', status:'Em Andamento', origem:'correicionado', validacao:'pendente', notaNAD:'', arquivos:[] },
      ],
      historico:[]
    },
    {
      id:7, numero:'PROP-2024-0007', correicaoId:4, tipo:'Determinação',
      orgaoResponsavel:'MPSP', correicionadoId:null,
      unidade:'Promotoria de Justiça de Osasco', membro:'Dra. Jussara Teixeira Mondim',
      matriculaMembro: null,
      descricao:'Modernizar infraestrutura de TI da unidade com substituição de equipamentos defasados.',
      prazoComprovacao:null, dataPublicacao:null, origem:'Inspeção',
      status:['encerrada','finalizada'], prioridade:'alta',
      tags:['tecnologia','infraestrutura'], rascunhos:[], movimentacoes:[], historico:[]
    },
    {
      id:8, numero:'PROP-2024-0008', correicaoId:2, tipo:'Recomendação',
      orgaoResponsavel:'MPRJ', correicionadoId:null,
      unidade:'Promotoria de Justiça de Niterói', membro:'Dr. Osvaldo Bragança Meireles',
      matriculaMembro: null,
      descricao:'Reorganizar estrutura administrativa — proposição prejudicada por nova legislação.',
      prazoComprovacao:null, dataPublicacao:null, origem:'Correição Extraordinária',
      status:['encerrada','prejudicada'], prioridade:'normal',
      tags:['administrativo'], rascunhos:[], movimentacoes:[],
      historico:[
        { tipo:'avaliacao', data:'2024-10-05T11:00:00', usuario:'Corregedoria Nacional',
          descricao:'Proposição prejudicada em razão da Lei nº 14.133/2021 que torna desnecessária a reorganização proposta.',
          statusAnterior:['pendente','nova'], statusNovo:['encerrada','prejudicada'] }
      ]
    },
    {
      id:9, numero:'PROP-2024-0009', correicaoId:1, tipo:'Determinação',
      orgaoResponsavel:'MPBA', correicionadoId:null,
      unidade:'Procuradoria-Geral de Justiça', membro:'Dra. Filomena Coutrim Bastos',
      matriculaMembro: null,
      descricao:'Implementar política de gestão documental e arquivística com sistema de arquivo digital.',
      prazoComprovacao:null, dataPublicacao:null, origem:'Correição Ordinária',
      status:['em_analise','nova'], prioridade:'alta',
      tags:['gestao-documental','tecnologia','compliance'], rascunhos:[], movimentacoes:[
        { id:301, data:'2024-11-25', descricao:'Política implementada via Portaria nº 456/2024. Sistema de arquivo digital em funcionamento desde novembro.', responsavel:'Assessoria Jurídica MPBA', unidade:'PGJ/MPBA', status:'Cumprida', origem:'correicionado', validacao:'pendente', notaNAD:'', arquivos:['portaria_456.pdf','manual_arquivo.pdf'] },
      ],
      historico:[]
    },
    {
      id:10, numero:'PROP-2024-0010', correicaoId:5, tipo:'Determinação',
      orgaoResponsavel:'MPSC', correicionadoId:'c_iracema',
      unidade:'Procuradoria-Geral de Justiça', membro:'Dra. Iracema Quintela Paz',
      matriculaMembro: 'MPSC-7842',
      descricao:'Estabelecer política de segurança da informação e proteção de dados pessoais em conformidade com a LGPD (Lei nº 13.709/2018).',
      prazoComprovacao:'2025-04-30', dataPublicacao:'2024-12-01T10:00:00', origem:'Correição Ordinária',
      status:['aguardando_comprovacao','nova'], prioridade:'urgente',
      tags:['tecnologia','LGPD','compliance'], rascunhos:[], movimentacoes:[],
      historico:[
        { tipo:'publicacao', data:'2024-12-01T10:00:00', usuario:'Corregedoria Nacional',
          descricao:'Proposição publicada. Foco em conformidade com LGPD e boas práticas de segurança da informação.',
          prazoComprovacao:'2025-04-30', statusAnterior:['pendente','nova'], statusNovo:['aguardando_comprovacao','nova'] }
      ]
    },
  ];

  S.usuarios = [
    { id:'u_mp1', nome:'Dr. Libório Esteves Mourão', cargo:'Promotor de Justiça',  orgao:'MPSC', mpOrgao:'MPSC', role:'MEMBRO', canWrite:true,  avatar:'LE', unidade:'Promotoria Cível de Joinville',    createdBy:'u_pgj_sc' },
    { id:'u_mp2', nome:'Dra. Cleonice Furtado Rêgo', cargo:'Promotora de Justiça', orgao:'MPSC', mpOrgao:'MPSC', role:'MEMBRO', canWrite:false, avatar:'CF', unidade:'Promotoria de Família de Joinville', createdBy:'u_cgj_sc' },
  ];

  S.importLog = [
    { data:'2024-06-05T14:22:00', fonte:'SCI/XML', usuario:'Dra. Lívia Pompeu Falcão', correicoes:1, atualizadas:0, arquivo:'rel_correicao_SC_2024-05.xml' },
    { data:'2024-04-20T09:15:00', fonte:'SCI/XML', usuario:'Dra. Lívia Pompeu Falcão', correicoes:1, atualizadas:0, arquivo:'rel_correicao_SP_2024-04.xml' },
    { data:'2024-04-01T11:00:00', fonte:'SCI/XML', usuario:'Dr. Arlindo Queluz Braga', correicoes:1, atualizadas:0, arquivo:'rel_correicao_MG_2024-03.xml' },
    { data:'2024-03-05T16:40:00', fonte:'SCI/XML', usuario:'Dr. Arlindo Queluz Braga', correicoes:1, atualizadas:0, arquivo:'rel_correicao_RJ_2024-02.xml' },
    { data:'2024-02-10T08:55:00', fonte:'SCI/XML', usuario:'Dra. Lívia Pompeu Falcão', correicoes:1, atualizadas:0, arquivo:'rel_correicao_BA_2024-01.xml' },
  ];

  State.save();
}
