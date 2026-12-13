# Sprint 5 (10/12/2026–13/12/2026)

> **executada em modo de recuperação, por início tardio do grupo**

## Planeamento

- **Objectivo da Sprint (rascunho a validar pela equipa):** Fechar os módulos prioritários, executar testes, reunir evidências e preparar a defesa. A formulação final deve ser acordada pela equipa.
- **Issues/itens seleccionados:** Plano de recuperação partilhado: PRs de base, gestão de turmas/alunos/histórico/utilizadores, ocorrências/medidas e acesso por perfil. PRs de implementação ainda não aparecem no histórico remoto consultado.
- **Período simulado:** Semana 9 (10–11/12) e Semana 10 (12–13/12; entrega até às 23h59 de 13/12)
- **Definição de Pronto:** critérios de aceitação satisfeitos, revisão aprovada por outro membro, integração na `main`, execução local conforme README, testes aplicáveis e dados fictícios.

## Reuniões diárias

O enunciado pede três linhas por membro (o que fiz / o que vou fazer / impedimentos), anotadas no próprio dia. A evidência abaixo resume apenas o histórico remoto consultado; não substitui os registos pessoais da equipa.

| Data | Evidência GitHub verificável | Diário original |
|---|---|---|
| 10/12/2026–13/12/2026 | Sprint em curso em 12/12/2026. Ainda não há PR de implementação ou etiqueta sprint-5 no histórico consultado. A Revisão, Retrospectiva, testes e estado da entrega devem ser preenchidos após acontecerem. | **Por completar com os registos reais de cada membro.** Não reconstruir falas ou impedimentos de memória como se fossem contemporâneos. |

## Revisão da Sprint

- **Incremento demonstrado:** não foi localizado registo que confirme a demonstração ou o retorno do coordenador.
- **Pull requests/integrações observáveis:** Plano de recuperação partilhado: PRs de base, gestão de turmas/alunos/histórico/utilizadores, ocorrências/medidas e acesso por perfil. PRs de implementação ainda não aparecem no histórico remoto consultado.
- **Retorno do coordenador:** por confirmar; anexar a captura ou transcrição autorizada e resumir o feedback real.

## Retrospectiva

- **O que correu bem:** o histórico remoto permite identificar alterações e integrações quando existem; isso dá uma base verificável para reconstruir parte da evolução.
- **O que dificultou:** o início tardio e a ausência de registos contemporâneos dificultam demonstrar a evolução semanal e confirmar eventos.
- **Acção de melhoria:** usar o diário no próprio dia, manter issues atribuídas e com Iteration, guardar a evidência da revisão e retrospectiva e não iniciar novo trabalho acima do limite de três.
- **Desafio a vigiar:** consultar a secção correspondente em `processo.md`; actualizar com os resultados reais desta retrospectiva.

## Evidências a anexar

- [ ] Captura do quadro com as issues desta Sprint e respectivos estados/Iteration.
- [ ] Capturas dos PRs e revisões feitas por outro membro.
- [ ] Capturas do diário, Revisão e Retrospectiva realmente registados.
- [ ] Saída de `git log --oneline --graph` correspondente ao período.
- [ ] Demonstração ao coordenador e retorno, se efectivamente realizados.

## Actualização final (13/12/2026)

Actualização de 13/12/2026, depois de integrados os PRs #24, #25, #21 e #23.

- **PR #24** (12/12): aplicação completa (API, frontend, schema e seeds fictícios). A CI passou.
- **PR #25** (13/12): compatibilidade com MariaDB (`GROUP_CONCAT`). A CI passou.
- **PR #21** (13/12): ficheiros das sprints, auditoria e caminhos dos diagramas. **PR #23** (13/12): ligações dos diagramas em `requisitos.md`.
- Issues #1 a #10 e #18 implementadas; #11 a #15 não implementadas e ficam em Backlog.
- Os PRs #24 e #25 foram integrados sem revisão formal de outro membro.
- No quadro, 11 cartões estavam em «In Progress» com o limite em 3, porque o quadro só foi actualizado no fim.
- Testes automáticos de 13/12: 110 testes do backend passaram; builds e lint sem erros. Testes manuais: ver README.

## Contribuições e revisões por membro

| Membro | Contribuição (segundo o histórico Git) | Revisão feita |
|---|---|---|
| Faustino Miguel | Integração dos PRs #21 e #23 | Nenhuma registada |
| Edson Lourenço | Ficheiros das sprints e auditoria (PR #21); correcção da configuração do Jest; conta `louredson` publicou a aplicação no PR #24 | Nenhuma registada nos PRs de implementação |
| Dorivaldo Pinto | README final; integração dos PRs #24 e #25 | Nenhuma registada |

Autoria por módulo: o código existia numa pasta local antes do PR #24 e o histórico não identifica quem escreveu cada parte; o grupo deve confirmá-la. O autor Git `realdolpin` (commit do PR #25) deve ser associado a um membro pelo grupo.

Etiqueta `sprint-5`: criar no último commit da `main` depois de integrar a actualização final.
