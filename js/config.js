/**
 * config.js — Constantes, roles e tabelas de referência do sistema NAD
 * Todas as constantes são imutáveis (Object.freeze).
 */

// Namespace global de páginas (deve ser inicializado antes dos módulos de página)
window.Pages = window.Pages || {};

const ROLES = Object.freeze({
  CORREGEDOR:  { label:'Gabinete / Corregedor',         short:'Corregedor',   canWrite:false, canManageUsers:false, seeAllMPs:true,  color:'#7c3aed', bg:'#ede9fe' },
  COCI:        { label:'Membro Auxiliar COCI',           short:'COCI',         canWrite:true,  canManageUsers:false, seeAllMPs:true,  color:'#1d4ed8', bg:'#dbeafe' },
  CN_READONLY: { label:'Membro CN (leitura)',            short:'CN/Leitura',   canWrite:false, canManageUsers:false, seeAllMPs:true,  color:'#0369a1', bg:'#e0f2fe' },
  PGJ:         { label:'Procuradoria-Geral de Justiça',  short:'PGJ',          canWrite:false, canManageUsers:true,  seeAllMPs:false, color:'#0f766e', bg:'#ccfbf1' },
  CGJ:         { label:'Corregedoria-Geral de Justiça',  short:'CGJ',          canWrite:false, canManageUsers:true,  seeAllMPs:false, color:'#b45309', bg:'#fef3c7' },
  MEMBRO:      { label:'Membro do MP',                   short:'Membro',       canWrite:true,  canManageUsers:false, seeAllMPs:false, writeSelf:true,  color:'#6b21a8', bg:'#ede9fe' },
});

const DEMO_USERS = Object.freeze([
  { id:'u_corregedor', nome:'Dr. Fernando Comin',          cargo:'Corregedor Nacional',          orgao:'CNMP', role:'CORREGEDOR',  avatar:'FC', unidade:null },
  { id:'u_coci',       nome:'Dra. Lívia Pompeu Falcão',    cargo:'Membro Auxiliar / COI',        orgao:'CNMP', role:'COCI',        avatar:'LF', unidade:null },
  { id:'u_cn',         nome:'Dr. Arlindo Queluz Braga',    cargo:'Analista COI',                 orgao:'CNMP', role:'CN_READONLY', avatar:'AQ', unidade:null },
  { id:'u_pgj_sc',     nome:'Dra. Norma Seixas Treviso',   cargo:'Procuradora-Geral de Justiça', orgao:'MPSC', role:'PGJ',         avatar:'NT', mpOrgao:'MPSC', unidade:null },
  { id:'u_cgj_sc',     nome:'Dr. Cássio Drummond Veras',   cargo:'Corregedor-Geral de Justiça',  orgao:'MPSC', role:'CGJ',         avatar:'CD', mpOrgao:'MPSC', unidade:null },
  { id:'u_membro',     nome:'Dra. Iracema Quintela Paz',   cargo:'Promotora de Justiça',         orgao:'MPSC', role:'MEMBRO',      avatar:'IQ', mpOrgao:'MPSC', unidade:'Promotoria Criminal de Joinville', correicionadoId:'c_iracema' },
]);

const MEMBROS_AUXILIARES = Object.freeze([
  { id:1, nome:'Dr. Carlos Eduardo Silva',   iniciais:'CES', area:'COCI' },
  { id:2, nome:'Dra. Ana Paula Oliveira',    iniciais:'APO', area:'COCI' },
  { id:3, nome:'Dr. Roberto Mendes Santos',  iniciais:'RMS', area:'COCI' },
  { id:4, nome:'Dra. Juliana Costa Lima',    iniciais:'JCL', area:'COCI' },
  { id:5, nome:'Dr. Fernando Almeida Cruz',  iniciais:'FAC', area:'COCI' },
  { id:6, nome:'Dra. Lívia Pompeu Falcão',   iniciais:'LF',  area:'COI'  },
]);

const RAMOS_MP = Object.freeze([
  { id:'MPAC',   nome:'MPAC — Ministério Público do Acre',                   uf:'AC' },
  { id:'MPAL',   nome:'MPAL — Ministério Público de Alagoas',                uf:'AL' },
  { id:'MPAM',   nome:'MPAM — Ministério Público do Amazonas',               uf:'AM' },
  { id:'MPAP',   nome:'MPAP — Ministério Público do Amapá',                  uf:'AP' },
  { id:'MPBA',   nome:'MPBA — Ministério Público da Bahia',                  uf:'BA' },
  { id:'MPCE',   nome:'MPCE — Ministério Público do Ceará',                  uf:'CE' },
  { id:'MPDFT',  nome:'MPDFT — Ministério Público do Distrito Federal',      uf:'DF' },
  { id:'MPES',   nome:'MPES — Ministério Público do Espírito Santo',         uf:'ES' },
  { id:'MPGO',   nome:'MPGO — Ministério Público de Goiás',                  uf:'GO' },
  { id:'MPMA',   nome:'MPMA — Ministério Público do Maranhão',               uf:'MA' },
  { id:'MPMG',   nome:'MPMG — Ministério Público de Minas Gerais',           uf:'MG' },
  { id:'MPMS',   nome:'MPMS — Ministério Público do Mato Grosso do Sul',     uf:'MS' },
  { id:'MPMT',   nome:'MPMT — Ministério Público do Mato Grosso',            uf:'MT' },
  { id:'MPPA',   nome:'MPPA — Ministério Público do Pará',                   uf:'PA' },
  { id:'MPPB',   nome:'MPPB — Ministério Público da Paraíba',                uf:'PB' },
  { id:'MPPE',   nome:'MPPE — Ministério Público de Pernambuco',             uf:'PE' },
  { id:'MPPI',   nome:'MPPI — Ministério Público do Piauí',                  uf:'PI' },
  { id:'MPPR',   nome:'MPPR — Ministério Público do Paraná',                 uf:'PR' },
  { id:'MPRJ',   nome:'MPRJ — Ministério Público do Rio de Janeiro',         uf:'RJ' },
  { id:'MPRN',   nome:'MPRN — Ministério Público do Rio Grande do Norte',    uf:'RN' },
  { id:'MPRO',   nome:'MPRO — Ministério Público de Rondônia',               uf:'RO' },
  { id:'MPRR',   nome:'MPRR — Ministério Público de Roraima',                uf:'RR' },
  { id:'MPRS',   nome:'MPRS — Ministério Público do Rio Grande do Sul',      uf:'RS' },
  { id:'MPSC',   nome:'MPSC — Ministério Público de Santa Catarina',         uf:'SC' },
  { id:'MPSE',   nome:'MPSE — Ministério Público de Sergipe',                uf:'SE' },
  { id:'MPSP',   nome:'MPSP — Ministério Público de São Paulo',              uf:'SP' },
  { id:'MPTO',   nome:'MPTO — Ministério Público do Tocantins',              uf:'TO' },
  { id:'MPF',    nome:'MPF — Ministério Público Federal',                    uf:'DF' },
  { id:'MPT',    nome:'MPT — Ministério Público do Trabalho',                uf:'DF' },
  { id:'MPM',    nome:'MPM — Ministério Público Militar',                    uf:'DF' },
]);

const TIPOS_PROPOSICAO = Object.freeze(['Determinação','Recomendação','Recomendação Correcional','Determinação Cautelar']);
const TIPOS_CORREICAO  = Object.freeze(['Ordinária','Extraordinária','Inspeção','OCD','Correição por Iniciativa do Membro']);
const ORIGENS          = Object.freeze(['Correição Ordinária','Correição Extraordinária','Inspeção','Deliberação Plenária','PCA','Reclamação Disciplinar']);
const TAGS             = Object.freeze(['tecnologia','gestao-documental','recursos-humanos','administrativo','infraestrutura','compliance','financeiro','capacitacao','transparencia','processual','IA','LGPD','acessibilidade']);

/**
 * STATUS_PROCESSUAL: estado do workflow da proposição no NAD
 * STATUS_VALORACAO:  avaliação qualitativa do cumprimento pelo Membro do MP
 *
 * Proposição carrega ambos: status = [processual, valoracao]
 */
const STATUS_PROCESSUAL = Object.freeze({
  pendente:                { label:'🎯 MP Precisa Agir',    cls:'badge-blue'  },
  em_analise:              { label:'⏳ NAD Avaliando',       cls:'badge-amber' },
  aguardando_comprovacao:  { label:'🎯 MP Precisa Agir',    cls:'badge-blue'  },
  encerrada:               { label:'Encerrada',             cls:'badge-gray'  },
});
const STATUS_VALORACAO = Object.freeze({
  nova:         { label:'Nova',                       cls:'badge-gray'   },
  em_andamento: { label:'⏳ NAD Avaliando',            cls:'badge-amber'  },
  parcial:      { label:'🔄 Em Andamento Parcial',     cls:'badge-purple' },
  finalizada:   { label:'✅ Cumprida',                  cls:'badge-green'  },
  prejudicada:  { label:'⊘ Não se Aplica Mais',       cls:'badge-gray'   },
});

/**
 * SCHEMA SCI — Mapeamento esperado dos campos do XML exportado pelo SCI
 * (a ser validado com o schema real do SCI/CNMP)
 *
 * Estrutura esperada:
 * <RelatorioSCI>
 *   <Correicao>
 *     <NumeroProcesso>    → correicao.numeroElo
 *     <NumeroCorreicao>   → correicao.numero
 *     <TipoCorreicao>     → correicao.tipo
 *     <OrgaoCorreicionado>→ correicao.ramoMP
 *     <DataInicio>        → correicao.dataInicio  (YYYY-MM-DD)
 *     <DataFim>           → correicao.dataFim
 *     <Tematica>          → correicao.tematica
 *     <Proposicoes>
 *       <Proposicao>
 *         <NumeroProposicao>  → proposicao.numero
 *         <TipoAto>           → proposicao.tipo
 *         <TextoIntegral>     → proposicao.descricao
 *         <Unidade>           → proposicao.unidade
 *         <NomeMembro>        → proposicao.membro
 *         <MatriculaMembro>   → proposicao.matriculaMembro  (chave vinculação usuário)
 *         <Prioridade>        → proposicao.prioridade
 *       </Proposicao>
 *     </Proposicoes>
 *   </Correicao>
 * </RelatorioSCI>
 */
const SCI_SCHEMA = Object.freeze({
  correicao: {
    numeroElo:   'NumeroProcesso',
    numero:      'NumeroCorreicao',
    tipo:        'TipoCorreicao',
    ramoMP:      'OrgaoCorreicionado',
    dataInicio:  'DataInicio',
    dataFim:     'DataFim',
    tematica:    'Tematica',
  },
  proposicao: {
    numero:           'NumeroProposicao',
    tipo:             'TipoAto',
    descricao:        'TextoIntegral',
    unidade:          'Unidade',
    membro:           'NomeMembro',
    matriculaMembro:  'MatriculaMembro',
    prioridade:       'Prioridade',
  },
});

const TODAY = () => new Date().toISOString().split('T')[0];