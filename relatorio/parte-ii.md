# Parte II — Caderneta Digital do Coordenador de Turno

> **Rascunho baseado no histórico remoto visível em 12/12/2026.** A documentação de sprint está incompleta: este texto distingue factos do GitHub de eventos sem registo encontrado. Substituir/actualizar após a equipa verificar o quadro, reuniões, demonstrações e evidências locais.

## 1. Evolução do produto e do grupo

O enunciado define cinco Sprints de quatro dias reais, cada uma correspondente a duas semanas simuladas. O histórico do repositório consultado começa em 03/12/2026, durante a Sprint 3. Por isso, as Sprints 1 e 2 não têm commits ou PRs neste repositório e não é possível comprovar a sua evolução por GitHub.

| Sprint | Duas semanas simuladas | Integrações observáveis | Estado da evidência |
|---|---|---|---|
| 1 | 24–27/11 | Nenhuma no histórico consultado | Repositório ainda não criado; actas e entregas carecem de fonte alternativa. |
| 2 | 28/11–01/12 | Nenhuma no histórico consultado | Sem commits/PRs observáveis. |
| 3 | 02–05/12 | PR #17 (diagramas) e #16 (processo.md), ambos 05/12 | Dois PRs documentais integrados; não comprovam incremento funcional nem revisão substantiva. |
| 4 | 06–09/12 | PR #19 (requisitos), 07/12 | Um PR documental integrado; sem PR de implementação observado. |
| 5 | 10–13/12 | Nenhuma até 12/12, no histórico consultado | Sprint em curso; actualizar depois da entrega. |

## Auditoria das revisões solicitadas

A verificação retrospectiva confirma três PRs de Faustino integrados e nenhum PR #2:

| PR | Conteúdo | Resultado da revisão publicado | Observação |
|---|---|---|---|
| #16 | Actualização de `processo.md` | APPROVED por louredson, corpo vazio | Não há comentário que explique o que foi verificado. |
| #17 | Diagrama de casos de uso e modelo de dados | APPROVED por louredson, corpo vazio | O PR alterou dois PNG; sem comentário textual não há evidência da revisão semântica. |
| #19 | `docs/requisitos.md` | APPROVED por louredson, corpo vazio | Encontrada referência quebrada: a secção 7 aponta para `docs/casos-de-uso.png` e `docs/modelo-de-dados.png`, mas ambos os ficheiros estão na raiz do repositório. A partir de `docs/requisitos.md`, os caminhos relativos correctos são `../casos-de-uso.png` e `../modelo-de-dados.png`. |
| #2 | Não localizado | — | A issue #2 («Autenticação por palavra-passe») permanece aberta; não existe PR #2 no histórico. |

A issue #2 não deve ser confundida com o PR #2: não há PR para rever. Também não há PR de implementação observável para as issues #6–#9, portanto a implementação do PR 3 não pode partir de uma `main` com os PRs anteriores integrados neste repositório.

## 2. Actividade 11 — classificação das revisões

Foram consultadas as revisões submetidas aos PRs #16, #17 e #19. Cada PR tem uma aprovação de `louredson` com o corpo vazio. Não foram encontrados comentários textuais nem comentários inline substantivos nesses PRs. Portanto, a amostra classificada contém **0 comentários**; não há comentários a distribuir pelas categorias de Bacchelli e Bird (2013). Uma aprovação vazia é uma decisão de revisão, não uma explicação do que foi inspeccionado.

| PR | Autor | Revisão observada | Comentários classificáveis |
|---|---|---|---:|
| #16 — processo.md | FaustinoMiguel | APPROVED, corpo vazio | 0 |
| #17 — diagramas | FaustinoMiguel | APPROVED, corpo vazio | 0 |
| #19 — requisitos | FaustinoMiguel | APPROVED, corpo vazio | 0 |
| **Total** |  | 3 aprovações sem texto | **0** |

A actividade não permite inferir que os PRs não tiveram problemas; mostra que a evidência de revisão publicada não explica o raciocínio. Para as próximas revisões, registar comentários accionáveis e a resposta do autor. Bacchelli e Bird (2013) classificaram comentários de revisão em categorias como melhoria do código, compreensão, comunicação social, defeitos, soluções alternativas, transferência de conhecimento, consciência da equipa e melhoria do processo; a amostra deste repositório é vazia, logo não se atribuem categorias.

## 3. Actividade 13 — medidas de fluxo

O Kanban Guide define quatro medidas: WIP, throughput, idade do item e tempo de ciclo. O quadro histórico não estava acessível nesta verificação e os issues não têm datas observáveis de início/conclusão por Sprint. Assim, só é possível calcular **throughput de PRs integrados** e tempo entre abertura e merge dos PRs documentais. Estes números não representam todos os itens de trabalho da equipa.

### Throughput e tempo de ciclo observáveis

| Sprint | PRs integrados (throughput de PR) | PRs e tempo abertura→merge |
|---|---:|---|
| 1 | 0 observáveis | Sem registos no repositório consultado. |
| 2 | 0 observáveis | Sem registos no repositório consultado. |
| 3 | 2 | #17: 33h 08m 05s; #16: 33h 28m 22s. |
| 4 | 1 | #19: 12h 40m 30s. |
| 5 (até 12/12) | 0 | Sprint ainda em curso; actualizar em 13/12. |

O intervalo de abertura a merge é usado aqui como aproximação do tempo de ciclo do **PR**, pois não há histórico de quando os cartões começaram a ser trabalhados. O tempo de ciclo Kanban do item (desde o início do trabalho até concluído) não pode ser calculado com esta fonte. WIP histórico e idade dos itens também não podem ser reconstruídos sem datas de entrada nas colunas e um retrato do quadro por dia.

### Interpretação e acções

A actividade rastreável concentra-se nas Sprints 3 e 4 e consiste em documentação. Não se deve interpretar o zero das Sprints 1, 2 ou 5 como prova de que ninguém trabalhou: indica ausência de integração observável no repositório consultado. A acção de melhoria é registar cada mudança no quadro no próprio dia, preencher Iteration, guardar datas de início/fim e limitar Em curso a três itens. Na próxima retrospectiva, comparar throughput por tipo de item e tempo de ciclo de ponta a ponta.

## 4. Etiquetas de Sprint e alvos verificáveis

O enunciado pede uma etiqueta Git no último commit de cada Sprint. A listagem de referências consultada em 12/12 mostra apenas `sprint-3`, actualmente apontada para `2c2b6ac` (actualização do README em 03/12), que não é o último merge da Sprint 3.

| Sprint | Situação da etiqueta | Commit que o histórico permite identificar |
|---|---|---|
| 1 | Sem merge na janela 24–27/11; não foi localizado commit da Sprint no repositório | Sem alvo comprovável. |
| 2 | Sem merge na janela 28/11–01/12; o repositório só começa em 03/12 | Sem alvo comprovável. |
| 3 | `sprint-3` existe, mas aponta para `2c2b6ac`; precisa de correcção | Último merge da janela: `10d1698` (PR #16, 05/12). |
| 4 | Etiqueta não localizada | Último merge da janela: `c9877d1` (PR #19, 07/12). |
| 5 | Sprint em curso em 12/12 | Confirmar o último merge depois de 13/12. |

As etiquetas das Sprints 1 e 2 não devem ser apontadas para commits posteriores como se esses commits tivessem ocorrido naquelas datas. O conector GitHub disponível para esta sessão permite consultar referências, mas não criar ou actualizar etiquetas; a pasta de trabalho aberta também não contém um repositório Git. O responsável com acesso local pode corrigir/criar as etiquetas da Sprint 3 e 4 depois de confirmar estes alvos e fazer `git push --tags`. Não criar a etiqueta sprint-5 antes do fecho da Sprint.

## 5. Evidências visuais a inserir antes da entrega

As capturas ainda não estão anexadas a este rascunho. Inserir apenas capturas reais, com dados fictícios e sem expor credenciais:

1. Quadro Kanban: estado das issues, Iteration e limite WIP.
2. PRs #16, #17, #19 com revisão visível.
3. Ficheiros das Sprints com os registos reais da equipa.
4. Resultado de `git log --oneline --graph --decorate`.
5. Estado do produto em execução no fim de cada Sprint, se houver captura correspondente.

## Referências

- Schwaber, K.; Sutherland, J. (2020). [The Scrum Guide](https://scrumguides.org/scrum-guide.html).
- Kanban Guides. [The Kanban Guide, version 2020](https://kanbanguides.org/the-kanban-guide/2020.7/).
- Bacchelli, A.; Bird, C. (2013). [Expectations, Outcomes, and Challenges of Modern Code Review](https://doi.org/10.1109/ICSE.2013.6606617).
