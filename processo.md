## Valores do grupo

| Valor do Manifesto Ágil | Decisão concreta do grupo | O que continua a ter valor (lado direito) |
|---|---|---|
| Indivíduos e interacções mais do que processos e ferramentas | Fazemos uma reunião diária curta (10 minutos) e escrevemos o resultado no ficheiro da sprint; quando há dúvida, falamos antes de abrir uma discussão escrita. | O quadro Kanban e o GitHub continuam a organizar o trabalho. |
| Software funcional mais do que documentação abrangente | No fim de cada sprint mostramos ao coordenador de turno uma versão a funcionar, em vez de lhe enviar um documento extenso. | O README, os requisitos e os diagramas continuam a existir, mas só com o necessário. |
| Colaboração com o cliente mais do que negociação de contratos | Enviamos uma demonstração curta ao coordenador a cada sprint e perguntamos o que mudaria. | Os pedidos iniciais do coordenador continuam a ser o ponto de partida da lista do produto. |
| Responder à mudança mais do que seguir um plano | Reordenamos a lista do produto na retrospectiva quando o retorno do coordenador ou o atraso o justificam. | O Objectivo do Produto e o calendário das sprints continuam a orientar o trabalho. |

**«Mais do que» não significa «em vez de».** O Manifesto afirma que os itens da direita têm valor, mas que os da esquerda têm mais. No nosso projecto, por exemplo, não deixamos de escrever documentação: escrevemos o README e o documento de requisitos, porque sem eles ninguém instala nem usa a aplicação. O que fazemos é não gastar tempo em documentação extensa antes de termos software que o coordenador possa experimentar.

## Equipa

| Membro | Responsabilidade | Tarefas no projecto |
|---|---|---|
| Faustino Miguel | Product Owner | Gere a lista do produto e a sua ordem; escreve as histórias de utilizador e os critérios de aceitação; representa o coordenador de turno; envia as demonstrações; elabora os requisitos e o diagrama de casos de uso. |
| Edson Lourenço | Scrum Master | Cuida do quadro, do `processo.md` e dos ficheiros das sprints; garante que os eventos acontecem e são registados; calcula as medidas de fluxo; ajuda a remover impedimentos. |
| Dorivaldo Pinto | Developers (com foco técnico) | Prepara a base técnica (estrutura, base de dados, autenticação). |
| Os três | Developers | Todos programam, testam, fazem revisões de código e documentam. |

**Responsabilidades e papéis.** O Scrum Guide 2020 fala em *responsabilidades* (accountabilities) e não em *papéis*. Um papel sugere um cargo fixo e uma hierarquia; uma responsabilidade indica pelo que alguém responde, sem criar chefias. O Guia define a Scrum Team como uma unidade coesa, sem subequipas nem hierarquias. Por isso, o Product Owner, o Scrum Master e os Developers respondem por coisas diferentes, mas todos pertencem à mesma equipa. Além disso, no nosso grupo os três são também Developers, porque Developers são todos os que se comprometem a criar qualquer parte do Incremento.

## Objectivo do Produto e Definição de Pronto

**Objectivo do Produto.** Disponibilizar uma aplicação web, responsiva e acessível, que centralize o trabalho do coordenador de turno (alunos, turmas, ocorrências, medidas e histórico), substituindo os cadernos, documentos e folhas de cálculo dispersos.

**Objectivo da Sprint 1.** Ter a base do projecto a funcionar localmente e permitir que um utilizador entre com palavra-passe e veja apenas o que o seu perfil permite.

**Definição de Pronto.** Uma issue só está concluída quando:
- cumpre todos os critérios de aceitação da issue;
- o código foi revisto e aprovado por outro membro através de um pull request;
- o pull request foi juntado à `main` e fecha a issue (`Closes #n`);
- funciona localmente, seguindo o README;
- os formulários têm etiquetas claras e mensagens de erro compreensíveis;
- foi experimentada no computador e no telemóvel;
- usa apenas dados fictícios.

**Porque cada artefacto tem um compromisso.** Segundo o Scrum Guide 2020, cada artefacto tem um compromisso que lhe dá foco e mede o progresso: a Lista do Produto tem o Objectivo do Produto, a Lista da Sprint tem o Objectivo da Sprint e o Incremento tem a Definição de Pronto. Assim, cada artefacto fica ligado a um objectivo claro e a equipa sabe o que significa «estar pronto».

**O que acontece a um item que não cumpre a Definição de Pronto.** Não faz parte do Incremento, não pode ser apresentado na Revisão da Sprint e volta à Lista do Produto, onde será reconsiderado para uma sprint futura.
