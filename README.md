# Sistema NAD — Nucleo de Acompanhamento de Decisoes

O Sistema NAD e uma aplicacao web desenvolvida pela COCI (Coordenadoria de Atividades de Controle Interno) da Corregedoria Nacional do CNMP para acompanhar o cumprimento de proposicoes correcionais (determinacoes e recomendacoes) por parte dos Ministerios Publicos brasileiros.

O sistema permite registrar correicoes, publicar proposicoes, acompanhar movimentacoes enviadas pelos membros do MP, avaliar o cumprimento e gerar relatorios de acompanhamento — tudo em uma interface web responsiva, sem necessidade de instalacao.

## Perfis de Acesso

| Perfil | Descricao | Permissoes |
|--------|-----------|------------|
| **CORREGEDOR** | Gabinete / Corregedor Nacional | Visao executiva de todos os MPs (leitura) |
| **COCI** | Membro Auxiliar da COCI | Gestao completa: correicoes, proposicoes, avaliacao, publicacao |
| **CN_READONLY** | Membro do CN / Analista | Visao consolidada de todos os MPs (leitura) |
| **PGJ** | Procuradoria-Geral de Justica | Visao e gestao de usuarios do seu MP |
| **CGJ** | Corregedoria-Geral de Justica | Visao e gestao de usuarios do seu MP |
| **MEMBRO** | Membro do MP | Portal pessoal: informar movimentacoes das suas proposicoes |

## Como Rodar Localmente

O projeto e HTML/CSS/JS puro — nao ha build step, npm ou dependencias para instalar.

1. Clone o repositorio
2. Abra o arquivo `index.html` diretamente no navegador

A unica dependencia externa e o Chart.js, carregado via CDN automaticamente.

## Deploy no Netlify

O projeto esta configurado para deploy estatico no Netlify:

- O arquivo `netlify.toml` define `publish = "."` (raiz do projeto)
- Nao ha comando de build — o Netlify serve os arquivos diretamente
- Headers de seguranca (X-Frame-Options, X-Content-Type-Options) sao configurados automaticamente

Para fazer deploy: conecte o repositorio ao Netlify e ele publicara automaticamente a cada push.

## Documentacao

A documentacao negocial completa do sistema (modelos de dados, fluxos, regras de negocio e glossario) esta disponivel em:

- [`docs/documentacao-negocial.md`](docs/documentacao-negocial.md)

## Aviso

Este e um **prototipo funcional** para demonstracao e validacao de requisitos. Os dados sao armazenados no `localStorage` do navegador e sao perdidos ao limpar os dados do navegador. Nao se destina a uso em producao sem integracao com backend e sistema de autenticacao adequados.
