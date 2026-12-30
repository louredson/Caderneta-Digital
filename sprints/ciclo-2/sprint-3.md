# Sprint 3 — Ciclo 2 (28/12/2026 a 31/12/2026)

## 1. Identificação

- Product Owner — Faustino Miguel
- Scrum Master — Edson Lourenço
- Equipa de desenvolvimento — Faustino Miguel, Edson Lourenço e Dorivaldo Pinto

## 2. Objectivo da Sprint

Dar continuidade às funcionalidades previstas para a Sprint 3 e corrigir os problemas de validação e apresentação identificados na avaliação do sistema.

## 3. Planeamento das tarefas

| Tarefa | Responsável previsto | Revisor previsto | Resultado na Sprint 3 | Justificação e destino |
|---|---|---|---|---|
| #11 — Registar e associar encarregados de educação | Faustino | Edson | Concluída | Registo e associação testados localmente. Correção integrada no PR [#50](https://github.com/louredson/Caderneta-Digital/pull/50). |
| #12 — Registar contactos com encarregados | Faustino | Edson | Concluída | Registei contactos por telefone e presencial e confirmei a consulta na ocorrência. PR [#56](https://github.com/louredson/Caderneta-Digital/pull/56) integrado em 29/12/2026. |
| #35 — Mensagens de validação dos formulários em português | Faustino | Edson | Concluída | As mensagens foram integradas na PR [#60](https://github.com/louredson/Caderneta-Digital/pull/60). As capturas de aluno, ocorrência, turma e utilizador foram integradas na PR [#61](https://github.com/louredson/Caderneta-Digital/pull/61), aprovada por Edson e integrada por Faustino em 30/12/2026. |
| #13 — Agendar reuniões | Edson | Dorivaldo | Concluída | Agendamento, lista e marcação como realizada testados. PR [#52](https://github.com/louredson/Caderneta-Digital/pull/52) integrado em 29/12/2026. |
| #33 — Avisar sobre datas futuras no primeiro passo da ocorrência | Edson | Dorivaldo | Concluída | Bloqueio no primeiro passo e resposta 400 do servidor testados. PR [#54](https://github.com/louredson/Caderneta-Digital/pull/54) integrado em 29/12/2026. |
| #27 — Carregamento do login | Edson | Dorivaldo | Concluída | Botão desativado com indicador durante a espera e mensagem após 8 segundos. PR [#59](https://github.com/louredson/Caderneta-Digital/pull/59) integrado em 30/12/2026. |
| #36 — Rever os dados fictícios publicados | Dorivaldo | Faustino | Por preencher | Confirmar os dados de exemplo. |
| #37 — Mostrar todos os alunos envolvidos na ocorrência | Dorivaldo | Faustino | Integrada; teste manual pendente | A listagem passou a apresentar todos os alunos envolvidos. O PR regista compilação concluída e teste manual pendente por problema de ligação MySQL local. PR [#58](https://github.com/louredson/Caderneta-Digital/pull/58) integrado em 30/12/2026. |

Esta distribuição segue as tarefas actualmente atribuídas à Sprint 3 no quadro. O plano PDF também propõe as issues #37 e #38. No quadro, a #37 está na Sprint 3 e foi integrada no PR #58 em 30/12/2026. A #38 permanece na Sprint 4.

## 4. Reuniões diárias (Daily)

### 28/12/2026

- **Faustino:** Implementei a #11. Testei o registo de um encarregado, a associação a dois alunos e a apresentação nas fichas. Executei os testes automáticos, a compilação e o lint do frontend. Abri o PR #50 e fiz o merge após aprovação.
- **Edson:** Reviu e aprovou o PR #50 da #11.
- **Dorivaldo:** Por preencher.

### 29/12/2026

- **Faustino:** Aprovei o PR #52 da #13 e o PR #54 da #33. Implementei a #12 e testei o registo de contactos por telefone e presencial. Confirmei que os contactos permanecem após recarregar a página. Abri o PR #56 e fiz o merge após aprovação.
- **Edson:** Aprovei o PR #56 da #12. Implementei e testei o agendamento de reuniões na #13. Abri o PR #52 e fiz o merge após a aprovação. Corrigi e testei a validação da data futura na #33. Abri o PR #54 e fiz o merge após a aprovação.
- **Dorivaldo:** Por preencher.

### 30/12/2026

- **Faustino:** Implementei a #35 e abri o PR #60. Edson reviu e aprovou; fiz o merge. Capturei os formulários de aluno, ocorrência, turma e utilizador, abri o PR #61 e fiz o merge após a aprovação de Edson. Aprovei os PRs #58 do Dorivaldo e #59 do Edson.
- **Edson:** Implementei a #27, abri o PR #59 e fiz o merge após aprovação do Faustino.
- **Dorivaldo:** Corrigi a listagem da #37, abri o PR #58 e fiz o merge após aprovação do Faustino.

### 31/12/2026

- **Faustino:** Por preencher.
- **Edson:** Por preencher.
- **Dorivaldo:** Por preencher.

## 5. Contribuições individuais

| Membro | Trabalho registado | Issue | Evidência |
|---|---|---|---|
| Faustino | Implementei e testei a #11. Abri o PR e fiz o merge após aprovação. | #11 | [Commit ff15365](https://github.com/louredson/Caderneta-Digital/commit/ff153655cb678cdb942b764eeb1915f1b4ae6835) · [PR #50](https://github.com/louredson/Caderneta-Digital/pull/50) |
| Edson | Reviu e aprovou o PR #50 da #11. | #11 | [PR #50](https://github.com/louredson/Caderneta-Digital/pull/50) |
| Edson | Implementei e testei a #13. Abri o PR e fiz o merge após aprovação. | #13 | [PR #52](https://github.com/louredson/Caderneta-Digital/pull/52) |
| Faustino | Aprovei o PR #52. | #13 | [PR #52](https://github.com/louredson/Caderneta-Digital/pull/52) |
| Edson | Corrigi e testei a validação da data futura no primeiro passo e no servidor. Abri o PR e fiz o merge após aprovação. | #33 | [PR #54](https://github.com/louredson/Caderneta-Digital/pull/54) |
| Faustino | Aprovei o PR #54. | #33 | [PR #54](https://github.com/louredson/Caderneta-Digital/pull/54) |
| Faustino | Implementei e testei o registo e a consulta de contactos com encarregados. Abri o PR e fiz o merge após aprovação. | #12 | [Commit 556450f](https://github.com/louredson/Caderneta-Digital/commit/556450f3c8cefef043d007f5b6814ae37bbdb9e2) · [PR #56](https://github.com/louredson/Caderneta-Digital/pull/56) |
| Edson | Reviu e aprovou o PR #56 da #12. | #12 | [PR #56](https://github.com/louredson/Caderneta-Digital/pull/56) |
| Edson | Implementei o indicador de carregamento e o aviso de espera prolongada no login. Abri o PR e fiz o merge após aprovação. | #27 | [PR #59](https://github.com/louredson/Caderneta-Digital/pull/59) |
| Faustino | Aprovei o PR #59. | #27 | [PR #59](https://github.com/louredson/Caderneta-Digital/pull/59) |
| Dorivaldo | Corrigi a listagem para apresentar todos os alunos envolvidos na ocorrência. Abri o PR e fiz o merge após aprovação. | #37 | [PR #58](https://github.com/louredson/Caderneta-Digital/pull/58) |
| Faustino | Aprovei o PR #58. | #37 | [PR #58](https://github.com/louredson/Caderneta-Digital/pull/58) |
| Faustino | Implementei as mensagens de validação em português e fiz o merge da PR #60 após aprovação. Capturei os quatro formulários e fiz o merge da PR #61 após aprovação de Edson. | #35 | [PR #60](https://github.com/louredson/Caderneta-Digital/pull/60) · [PR #61](https://github.com/louredson/Caderneta-Digital/pull/61) · [Commit 4c720f5](https://github.com/louredson/Caderneta-Digital/commit/4c720f58b5ab8967040d5fba79b292e6acf6ffcd) |
| Edson | Reviu e aprovou o PR #60 da #35. | #35 | [PR #60](https://github.com/louredson/Caderneta-Digital/pull/60) |
| Edson | Reviu e aprovou o PR #61 das capturas da #35. | #35 | [PR #61](https://github.com/louredson/Caderneta-Digital/pull/61) |

## 6. Revisões dos PRs

| Revisor | Autor | PR | Resultado |
|---|---|---|---|
| Edson (@louredson) | Faustino | [#50](https://github.com/louredson/Caderneta-Digital/pull/50) | Aprovado em 28/12/2026. Fiz o merge após a aprovação. |
| Faustino | Edson | [#52](https://github.com/louredson/Caderneta-Digital/pull/52) | Aprovei em 29/12/2026. Edson fez o merge. |
| Faustino | Edson | [#54](https://github.com/louredson/Caderneta-Digital/pull/54) | Aprovei em 29/12/2026. Edson fez o merge. |
| Edson (@louredson) | Faustino | [#56](https://github.com/louredson/Caderneta-Digital/pull/56) | Aprovado em 29/12/2026. Fiz o merge após a aprovação. |
| Faustino (@FaustinoMiguel) | Edson (@louredson) | [#59](https://github.com/louredson/Caderneta-Digital/pull/59) | Aprovado em 30/12/2026. Edson fez o merge. |
| Faustino (@FaustinoMiguel) | Dorivaldo (@realdolpin) | [#58](https://github.com/louredson/Caderneta-Digital/pull/58) | Aprovado em 30/12/2026. Dorivaldo fez o merge. |
| Edson (@louredson) | Faustino | [#60](https://github.com/louredson/Caderneta-Digital/pull/60) | Aprovado em 30/12/2026. Fiz o merge após a aprovação. |
| Edson (@louredson) | Faustino | [#61](https://github.com/louredson/Caderneta-Digital/pull/61) | Aprovado em 30/12/2026. Fiz o merge após a aprovação. |

## 7. Revisão da Sprint

- Concluído e integrado até 30/12/2026 — #11 ([PR #50](https://github.com/louredson/Caderneta-Digital/pull/50)), #12 ([PR #56](https://github.com/louredson/Caderneta-Digital/pull/56)), #13 ([PR #52](https://github.com/louredson/Caderneta-Digital/pull/52)), #27 ([PR #59](https://github.com/louredson/Caderneta-Digital/pull/59)), #33 ([PR #54](https://github.com/louredson/Caderneta-Digital/pull/54)), #37 ([PR #58](https://github.com/louredson/Caderneta-Digital/pull/58)) e #35 ([PR #60](https://github.com/louredson/Caderneta-Digital/pull/60)).
- Evidências da #35 — Quatro capturas integradas na PR [#61](https://github.com/louredson/Caderneta-Digital/pull/61), aprovada por Edson e integrada por Faustino em 30/12/2026.
- Não concluído — Registar as issues, a justificação e a sprint de destino.
- Demonstração — Por preencher.
- Retorno do coordenador — Por preencher.

## 8. Medidas de fluxo

- WIP máximo — Por preencher. O limite acordado é de 3 issues em «Em curso».
- Issues com implementação integrada — 7 até 30/12/2026: #11, #12, #13, #27, #33, #35 e #37. As quatro capturas da #35 também foram integradas na PR [#61](https://github.com/louredson/Caderneta-Digital/pull/61). O PR da #37 indica que o teste manual ficou pendente.
- Issue mais antiga em curso — Por preencher.
- Tempo de ciclo de três issues — Por preencher com as datas reais de início e conclusão.

## 9. Retrospectiva

- Correu bem — Por preencher.
- Correu mal — Por preencher.
- Melhorar na próxima sprint — Por preencher.

## 10. Fecho

- Último commit integrado no período — Por preencher.
- Último commit que alterou o ficheiro da Sprint 3 no período — Por preencher.
- Etiqueta Git da Sprint 3 — Por preencher.
- Data do fecho documental — Por preencher.
- PR do fecho — Por preencher.
