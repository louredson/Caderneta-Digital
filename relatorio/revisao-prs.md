# Revisão retrospectiva dos PRs do Faustino

> Auditoria feita em 12/12/2026. Os PRs estavam fechados e integrados; por isso, esta análise documenta o histórico e não tenta submeter uma revisão tardia como se tivesse ocorrido antes do merge.

## PR #16 — processo.md

- **Alteração:** valores do Manifesto Ágil, equipa, objectivo do produto e Definição de Pronto.
- **Histórico:** integrado em 05/12/2026 às 19:47 UTC.
- **Revisão no GitHub:** uma aprovação de `louredson`, com corpo vazio; zero comentários substantivos encontrados.
- **Conclusão retrospectiva:** a aprovação não deixa critérios observáveis. O ficheiro agora ganha eventos, políticas do quadro, combinação Scrum/Kanban e ferramentas no PR #21.

## PR #17 — diagramas

- **Alteração:** dois ficheiros PNG, diagrama de casos de uso e modelo de dados.
- **Histórico:** integrado em 05/12/2026 às 19:43 UTC.
- **Revisão no GitHub:** uma aprovação de `louredson`, com corpo vazio; zero comentários substantivos encontrados.
- **Limite da auditoria:** o diff é binário e não há comentário que descreva validações de cardinalidade, cobertura de actores ou relação com os requisitos. A revisão publicada não permite confirmar esses pontos.

## PR #19 — requisitos

- **Alteração:** `docs/requisitos.md`, com actores, requisitos, prioridade, histórias e decisões de produto.
- **Histórico:** integrado em 07/12/2026 às 08:39 UTC.
- **Revisão no GitHub:** uma aprovação de `louredson`, com corpo vazio; zero comentários substantivos encontrados.
- **Defeito encontrado:** na secção «Diagramas», os caminhos `docs/casos-de-uso.png` e `docs/modelo-de-dados.png` não correspondem à árvore do repositório: os PNG estão na raiz. Os caminhos relativos ao documento deveriam ser `../casos-de-uso.png` e `../modelo-de-dados.png`.

## PR 2 e PR 3

Não foi localizado PR #2. A issue #2 continua aberta, portanto não há PR de autenticação para rever no histórico actual. Também não foram encontrados PRs de implementação para as issues #6–#9 (ocorrências e medidas). A branch `feat/issue-3-backend-mvp` contém apenas `README.md`; não constitui a base técnica das ocorrências/medidas.

**Acção para as próximas revisões:** cada aprovação deve explicar sucintamente o que foi conferido; para diagramas, indicar requisitos e relações verificados; para documentação, testar ligações relativas; para código, comentar critérios de aceitação e casos de erro. Uma aprovação vazia não fornece evidência avaliável.
