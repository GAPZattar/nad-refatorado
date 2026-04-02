# Sistema NAD — Documentação de Negócio
**Núcleo de Acompanhamento de Decisões**  
**COCI / Corregedoria Nacional do CNMP**  
Versão 2.1 · 2025

---

## Sumário

1. [Contexto e Propósito](#1-contexto-e-propósito)
2. [Atores e Personas](#2-atores-e-personas)
3. [Modelo de Dados](#3-modelo-de-dados)
4. [Fluxo Principal de Negócio](#4-fluxo-principal-de-negócio)
5. [Módulos Funcionais](#5-módulos-funcionais)
6. [Integração SCI / XML](#6-integração-sci--xml)
7. [Regras de Negócio](#7-regras-de-negócio)
8. [Glossário](#8-glossário)

---

## 1. Contexto e Propósito

### 1.1 O que é o Sistema NAD

O **Sistema NAD** é a plataforma de gestão do Núcleo de Acompanhamento de Decisões da COCI — Coordenadoria de Atividades de Controle Interno da Corregedoria Nacional do CNMP. Seu propósito é **acompanhar o cumprimento das proposições** (determinações e recomendações) emanadas dos atos correcionais realizados pelo CNMP junto aos ramos do Ministério Público.

### 1.2 O Problema que Resolve

Antes do NAD, o acompanhamento de proposições era feito de forma dispersa: planilhas Excel, e-mails, anotações internas. O resultado era perda de rastreabilidade, dificuldade em identificar inadimplências e impossibilidade de geração de relatórios consolidados para a alta gestão.

O NAD centraliza todo o ciclo de vida de uma proposição — da origem no ato correcional ao encerramento formal — e permite que os próprios correicionados informem movimentações diretamente no sistema, reduzindo o trabalho manual da COCI.

### 1.3 Escopo do Protótipo v2.1

Esta versão é um **protótipo funcional de alta fidelidade** para demonstração e validação. Os dados são persistidos em `localStorage` do navegador. A versão de produção será integrada ao backend CNMP, SIGA e SCI.

---

## 2. Atores e Personas

O sistema opera com seis perfis de acesso com capacidades distintas:

### 2.1 Gabinete / Corregedor

| Atributo | Valor |
|----------|-------|
| Exemplo demo | Dr. Fernando Comin |
| Escopo de visão | Todos os MPs, todas as correições |
| Pode cadastrar/editar | Não |
| Pode aprovar movimentações | Não |
| Módulos disponíveis | Painel Executivo, Por Unidade, Por Situação, Membros Auxiliares, Proposições (leitura), Correições (leitura), Relatórios |

**Finalidade:** Visão executiva do programa correcional. Acompanha KPIs, identifica inadimplentes, monitora desempenho dos Membros Auxiliares e exporta relatórios para despacho.

### 2.2 Membro Auxiliar COCI

| Atributo | Valor |
|----------|-------|
| Exemplo demo | Dra. Lívia Pompeu Falcão |
| Escopo de visão | Todos os MPs |
| Pode cadastrar/editar | Sim (escrita plena) |
| Módulos exclusivos | Fila de Validação, Avaliação, Comprovação, Publicação, Importar SCI/XML |

**Finalidade:** Perfil operacional central do NAD. Realiza toda a gestão do ciclo de vida das proposições: cadastra (ou importa do SCI), publica, valida movimentações dos correicionados, avalia cumprimento e encerra.

### 2.3 Membro CN (Leitura)

| Atributo | Valor |
|----------|-------|
| Exemplo demo | Dr. Arlindo Queluz Braga |
| Escopo de visão | Todos os MPs |
| Pode cadastrar/editar | Não |
| Módulos disponíveis | Dashboard, Correições, Proposições, Membros Auxiliares, Relatórios |

**Finalidade:** Membros do CNMP com necessidade de acompanhamento amplo mas sem papel operacional. Típico para o COI (Coordenadoria de Inovações, Inteligência e Estágio Probatório) e assessores.

### 2.4 Procuradoria-Geral de Justiça (PGJ)

| Atributo | Valor |
|----------|-------|
| Exemplo demo | Dra. Norma Seixas Treviso |
| Escopo de visão | Apenas seu MP (ex: MPSC) |
| Pode cadastrar/editar | Não (proposições são criadas pela COCI) |
| Pode gerenciar usuários | Sim — cria membros com escrita ou leitura |
| Módulos disponíveis | Painel do MP, Proposições do MP, Correições do MP, Gestão de Usuários, Relatórios |

**Finalidade:** Visão gerencial das proposições do seu MP. Administra quais membros de seu MP terão acesso ao portal. Permite a filosofia da CN de enviar proposições diretamente para o órgão correcional, com possibilidade de cópia para a Corregedoria local.

### 2.5 Corregedoria-Geral de Justiça (CGJ)

| Atributo | Valor |
|----------|-------|
| Exemplo demo | Dr. Cássio Drummond Veras |
| Escopo de visão | Apenas seu MP |
| Pode gerenciar usuários | Sim |
| Módulos disponíveis | Iguais ao PGJ |

**Finalidade:** Mesmo papel do PGJ na dimensão da gestão interna do MP. Recebe cópia das proposições quando a Corregedoria Nacional decide enviar diretamente ao órgão responsável, permitindo que a Corregedoria local acompanhe o cumprimento sem ser o destinatário principal.

### 2.6 Membro do MP

| Atributo | Valor |
|----------|-------|
| Exemplo demo | Dra. Iracema Quintela Paz |
| Escopo de visão | Apenas suas próprias proposições |
| Pode enviar movimentações | Sim — para validação do NAD |
| Pode editar dados da proposição | Não |
| Módulos disponíveis | Meu Painel, Minhas Proposições, Informar Movimentação, Histórico |

**Finalidade:** Portal pessoal do correicionado. O membro visualiza apenas as proposições vinculadas a seu perfil (via matrícula SCI ou `correicionadoId`), acompanha alertas de prazo, envia informes de cumprimento e recebe notas do NAD quando uma movimentação é devolvida para complementação.

---

## 3. Modelo de Dados

### 3.1 Entidades Principais

```
Correição ──┐
            ├──< Proposição >──┐
                               ├──< Movimentação (correicionado) >── validação NAD
                               ├──< Histórico (oficial NAD) >
                               └── status: [processual, valoração]
```

### 3.2 Correição

Representa o ato fiscalizatório formal realizado pela Corregedoria Nacional.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | int | Identificador interno |
| `numero` | string | Ex: `COR-2024-01` |
| `numeroElo` | string | Número do processo no ELO (chave de deduplicação SCI) |
| `tipo` | enum | Ordinária / Extraordinária / Inspeção / OCD / Por Iniciativa do Membro |
| `ramoMP` | string | Sigla do MP correicionado (ex: `MPSC`) |
| `tematica` | string | Descrição da temática da correição |
| `dataInicio` / `dataFim` | date | Período de realização |
| `membroAuxiliar` | int | ID do membro da COCI responsável |
| `origemSCI` | bool | Se foi importada do SCI via XML |
| `dataImportacaoSCI` | date | Data da importação |

### 3.3 Proposição

Determinação ou recomendação emanada de uma correição.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | int | Identificador interno |
| `numero` | string | Ex: `PROP-2024-0001` |
| `correicaoId` | int | FK → Correição |
| `tipo` | enum | Determinação / Recomendação / Recomendação Correcional / Determinação Cautelar |
| `orgaoResponsavel` | string | Sigla do MP (ex: `MPSC`) |
| `unidade` | string | Unidade específica destinatária |
| `membro` | string | Nome do membro responsável |
| `matriculaMembro` | string | Matrícula SCI (chave de vinculação ao usuário) |
| `correicionadoId` | string | ID do usuário vinculado para acesso ao portal |
| `descricao` | text | Texto integral da proposição |
| `prazoComprovacao` | date | Prazo para envio de comprovação |
| `dataPublicacao` | datetime | Quando foi publicada pelo NAD |
| `status` | tuple | `[processual, valoracao]` — ver seção 3.5 |
| `prioridade` | enum | urgente / alta / normal |
| `tags` | string[] | Etiquetas temáticas |
| `rascunhos` | object[] | Rascunhos de comprovação (pré-envio) |
| `movimentacoes` | object[] | Informes enviados pelo correicionado |
| `historico` | object[] | Registros oficiais do NAD |

### 3.4 Movimentação

Informe de cumprimento enviado pelo correicionado, sujeito a validação do NAD.

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | int | Identificador |
| `data` | date | Data da movimentação |
| `descricao` | text | Relato das ações realizadas |
| `status` | string | Em Andamento / Cumprida / Não Cumprida |
| `responsavel` | string | Quem enviou |
| `origem` | enum | `correicionado` / `nad` |
| `validacao` | enum | `pendente` / `aprovada` / `devolvida` |
| `notaNAD` | text | Nota de devolução do NAD (quando `devolvida`) |

### 3.5 Duplo Status da Proposição

O sistema adota um modelo **bidimensional** para avaliar proposições:

**Status Processual** — onde está no workflow:

| Valor | Significado |
|-------|-------------|
| `pendente` | Aguardando publicação ou ação do NAD |
| `aguardando_comprovacao` | Publicada; aguarda informe do correicionado |
| `em_analise` | Comprovação recebida; NAD está analisando |
| `encerrada` | Ciclo encerrado (finalizada ou prejudicada) |

**Valoração** — qualidade do cumprimento:

| Valor | Significado |
|-------|-------------|
| `nova` | Ainda sem histórico de cumprimento |
| `em_andamento` | Cumprimento iniciado mas incompleto |
| `parcial` | Cumprimento parcial reconhecido |
| `finalizada` | Cumprida integralmente |
| `prejudicada` | Extinta por fato superveniente |

---

## 4. Fluxo Principal de Negócio

O ciclo de vida de uma proposição no sistema NAD percorre as seguintes etapas:

### Etapa 1 — Origem no Ato Correcional

A Corregedoria Nacional realiza um ato fiscalizatório (correição ordinária, extraordinária, inspeção ou OCD). O **SCI (Sistema de Correições e Inspeções)** registra o ato e gera um **arquivo XML** contendo todas as proposições emanadas.

### Etapa 2 — Importação para o NAD

O Membro Auxiliar COCI acessa o módulo **Importar SCI/XML**, faz o upload do arquivo, revisa a prévia (novos registros vs. atualizações), e confirma a importação. O sistema:
- Cria a entidade `Correição` com os dados do ato
- Cria as `Proposições` vinculadas com status inicial `[pendente, nova]`
- Registra log de importação com data, usuário e arquivo
- Deduplica por `numeroElo` (correição) e `numero` (proposição) para reimportações

Proposições também podem ser cadastradas manualmente pelo Membro COCI quando não provêm do SCI.

### Etapa 3 — Publicação

O Membro COCI acessa o módulo **Publicação**, seleciona as proposições, define o prazo de comprovação e publica em lote. O sistema:
- Registra `dataPublicacao` e `prazoComprovacao`
- Altera status para `[aguardando_comprovacao, nova]`
- Cria entrada no histórico oficial (`tipo: 'publicacao'`)

### Etapa 4 — Informe do Correicionado

O membro do MP destinatário acessa seu **portal pessoal** e visualiza as proposições publicadas. Ele preenche uma movimentação descrevendo as ações realizadas e envia para o NAD. O sistema:
- Cria registro em `movimentacoes` com `validacao: 'pendente'`
- Incrementa contador da **Fila de Validação**

### Etapa 5 — Validação pelo NAD

O Membro COCI acessa a **Fila de Validação** e analisa cada movimentação:

**Aprovação:** o informe é aceito. O sistema marca `validacao: 'aprovada'`. Se o status da movimentação for "Cumprida", o status processual avança para `em_analise`.

**Devolução:** o informe é devolvido com nota explicando o que falta. O sistema marca `validacao: 'devolvida'` e registra a `notaNAD`. O membro recebe alerta visual no painel e pode reenviar.

### Etapa 6 — Avaliação Qualitativa (NAD)

Após receber comprovação satisfatória, o Membro COCI acessa **Avaliação**, analisa o cumprimento e registra:
- O novo **status processual** (encerrada ou nova publicação)
- A **valoração** (finalizada, parcial, em andamento, prejudicada)
- A **fundamentação** da decisão (obrigatória)

A entrada é registrada no histórico oficial com `tipo: 'avaliacao'`.

### Etapa 7 — Republicação (quando necessário)

Se o cumprimento for parcial ou insuficiente, o NAD publica novamente a proposição com novo prazo. O ciclo retorna à Etapa 3. Cada publicação gera nova entrada no histórico, mantendo o rastreamento completo das iterações.

### Etapa 8 — Encerramento

A proposição é encerrada quando:
- **Finalizada:** `status = [encerrada, finalizada]` — cumprimento integral aceito
- **Prejudicada:** `status = [encerrada, prejudicada]` — fato superveniente extingue a obrigação

---

## 5. Módulos Funcionais

### 5.1 Painel Executivo (Corregedor)

Visão gerencial consolidada:
- 5 KPIs: total, finalizadas, em andamento, prazo vencido, aguardando validação
- Gráfico de rosca (distribuição de status)
- Gráfico de barras (proposições por MP)
- Tabela de alertas críticos (proposições vencidas)
- Exportação PDF / JSON

### 5.2 Por Unidade

Tabela comparativa de todos os MPs com: total, finalizadas, vencidas, urgentes e barra de progresso de cumprimento (%). Permite identificar rapidamente os MPs com maior inadimplência.

### 5.3 Por Situação

Agrupamento automático por criticidade:
- Prazo Vencido
- Urgentes
- Aguardando Comprovação
- Em Análise
- Finalizadas recentes

### 5.4 Membros Auxiliares

Dashboard de desempenho por membro da COCI: número de correições, proposições acompanhadas e taxa de finalização com barra de progresso.

### 5.5 Importar SCI/XML

Módulo central de entrada de dados. Aceita arquivos `.xml` gerados pelo SCI por arrastar-e-soltar ou seleção. Exibe prévia estruturada antes da confirmação, com distinção entre novos registros e atualizações. Preserva dados editados pelo NAD em reimportações. Mantém log histórico de todas as importações.

### 5.6 Fila de Validação (COCI exclusivo)

Lista todas as movimentações com `validacao: 'pendente'` enviadas pelos correicionados. Para cada item: aprovar (valida e avança o status) ou devolver com nota. Badge na sidebar indica quantidade pendente.

### 5.7 Comprovação com Rascunhos

Workflow de comprovação em dois tempos: (1) salvar rascunho para revisão interna; (2) assinar e enviar ao NAD, registrando no histórico oficial.

### 5.8 Portal do Membro (role MEMBRO)

Interface simplificada para o correicionado:
- Alertas de prazos vencidos e movimentações devolvidas
- Lista das próprias proposições com status em tempo real
- Formulário de envio de movimentação com seleção de status
- Visualização das notas de devolução do NAD
- Histórico completo de todas as movimentações enviadas

### 5.9 Gestão de Usuários (PGJ/CGJ)

Criação e remoção de usuários externos (membros do MP) com definição de permissão: escrita (pode enviar movimentações) ou somente leitura.

---

## 6. Integração SCI / XML

### 6.1 Schema Esperado

O sistema NAD espera um XML com a seguinte estrutura (a ser validada com o schema oficial do SCI/CNMP):

```xml
<RelatorioSCI>
  <Correicao>
    <NumeroProcesso>1234567-89.2024.1.01.0001</NumeroProcesso>
    <NumeroCorreicao>COR-2024-01</NumeroCorreicao>
    <TipoCorreicao>Ordinária</TipoCorreicao>
    <OrgaoCorreicionado>MPSC</OrgaoCorreicionado>
    <DataInicio>2024-01-15</DataInicio>
    <DataFim>2024-01-30</DataFim>
    <Tematica>Inovação e tecnologia</Tematica>
    <Proposicoes>
      <Proposicao>
        <NumeroProposicao>PROP-2024-0001</NumeroProposicao>
        <TipoAto>Determinação</TipoAto>
        <TextoIntegral>Texto completo da proposição...</TextoIntegral>
        <Unidade>Procuradoria-Geral de Justiça</Unidade>
        <NomeMembro>Dr. Nome Sobrenome</NomeMembro>
        <MatriculaMembro>MPSC-0001</MatriculaMembro>
        <Prioridade>alta</Prioridade>
      </Proposicao>
    </Proposicoes>
  </Correicao>
</RelatorioSCI>
```

O mapeamento está definido em `js/config.js` na constante `SCI_SCHEMA`. Quando o schema real do SCI for disponibilizado, basta atualizar esse mapeamento sem alterar a lógica de importação.

### 6.2 Deduplicação

| Entidade | Chave de deduplicação | Comportamento em reimportação |
|----------|----------------------|-------------------------------|
| Correição | `numeroElo` (NumeroProcesso) | Atualiza campos origem SCI; preserva `membroAuxiliar`, `observacoes` |
| Proposição | `numero` (NumeroProposicao) | Atualiza `descricao`, `unidade`, `membro`; preserva `status`, `historico`, `movimentacoes` |

### 6.3 Vinculação Automática ao Portal do Membro

Quando o campo `MatriculaMembro` do XML corresponde a um usuário cadastrado no sistema (campo `matriculaMembro`), a proposição é automaticamente vinculada ao portal desse membro via `correicionadoId`. Isso elimina a necessidade de vinculação manual após cada importação.

### 6.4 Roadmap de Integração

Para a versão de produção, recomenda-se:

1. **API REST do SCI:** substituir upload de arquivo por chamada periódica à API do SCI para buscar novas correições (polling diário ou webhook)
2. **Integração SIGA:** notificações por e-mail ao membro quando uma proposição é publicada no portal
3. **Retorno ao SCI:** exportar status de cumprimento de volta ao SCI para fechar o ciclo informacional

---

## 7. Regras de Negócio

### RN-01 — Hierarquia de escrita
Membros com role `CN_READONLY`, `CORREGEDOR`, `PGJ` e `CGJ` não podem editar proposições ou correições. Apenas `COCI` e `MEMBRO` (nas próprias proposições) têm permissão de escrita.

### RN-02 — Isolamento por MP
Usuários com role `PGJ`, `CGJ` e `MEMBRO` visualizam exclusivamente dados do seu `mpOrgao`. Não é possível acessar proposições de outros MPs.

### RN-03 — Imutabilidade do histórico oficial
Entradas no array `historico` de uma proposição não podem ser editadas ou removidas. Representam o registro permanente e auditável de todos os atos do NAD.

### RN-04 — Movimentação aprovada não pode ser revertida
Uma vez que uma movimentação tem `validacao: 'aprovada'`, não é possível devolvê-la retroativamente. Para corrigir, o NAD deve criar nova movimentação via módulo próprio.

### RN-05 — Deduplicação SCI respeita dados do NAD
Reimportações do SCI não sobrescrevem campos editados pelo NAD: `status`, `historico`, `movimentacoes`, `prazoComprovacao` e `tags` são sempre preservados.

### RN-06 — Publicação cria histórico imutável
O ato de publicar uma proposição gera automaticamente entrada no histórico oficial com `tipo: 'publicacao'`. Não é possível publicar sem registrar.

### RN-07 — Avaliação requer fundamentação
O campo `descricao` da avaliação é obrigatório. O sistema bloqueia o salvamento se estiver vazio.

### RN-08 — Prazo vencido não encerra automaticamente
Proposições com prazo vencido permanecem em seu status atual. O encerramento é sempre ato deliberado do NAD (avaliação formal). O sistema apenas sinaliza visualmente com badge de alerta.

---

## 8. Glossário

| Termo | Definição |
|-------|-----------|
| **COCI** | Coordenadoria de Atividades de Controle Interno — setor da Corregedoria Nacional responsável pelo acompanhamento das proposições |
| **COI** | Coordenadoria de Inovações, Inteligência e Estágio Probatório |
| **Correição** | Ato fiscalizatório formal realizado pela Corregedoria Nacional junto a um MP |
| **Correicionado** | MP ou membro do MP que é objeto da correição e destinatário das proposições |
| **Determinação** | Proposição de caráter obrigatório; descumprimento pode ensejar medidas administrativas |
| **ELO** | Sistema de processo eletrônico do CNMP; o `numeroElo` é a chave processual |
| **Membro Auxiliar** | Membro do MP cedido à Corregedoria Nacional para atuar na COCI |
| **Movimentação** | Informe de cumprimento enviado pelo correicionado, sujeito a validação do NAD |
| **NAD** | Núcleo de Acompanhamento de Decisões — unidade de gestão dentro da COCI |
| **OCD** | Organização e Controle Documental — modalidade de ato correcional |
| **PCA** | Procedimento de Controle Administrativo |
| **Proposição** | Determinação ou recomendação emanada de um ato correcional |
| **Recomendação** | Proposição de caráter orientativo; descumprimento não gera sanção direta, mas é monitorado |
| **SCI** | Sistema de Correições e Inspeções do CNMP — sistema de origem das proposições |
| **Status Processual** | Posição da proposição no fluxo de trabalho do NAD |
| **Valoração** | Avaliação qualitativa do grau de cumprimento da proposição pelo correicionado |
