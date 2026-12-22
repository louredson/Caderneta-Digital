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


## Eventos Scrum (actividade 3)

A equipa adopta cinco eventos: a Sprint, que contém os restantes, o Planeamento da Sprint, a reunião diária, a Revisão da Sprint e a Retrospectiva da Sprint. O Planeamento define porquê a Sprint é valiosa (Objectivo da Sprint), o que pode ser concluído e como o trabalho será feito. Na reunião diária, os Developers inspeccionam o progresso em direcção ao Objectivo da Sprint e ajustam o plano. Na Revisão, a equipa e os intervenientes inspeccionam o Incremento e adaptam a Lista do Produto. Na Retrospectiva, inspecciona-se a forma de trabalhar e escolhe-se uma melhoria.

**Adaptação ao calendário do laboratório.** Cada Sprint dura quatro dias reais e representa duas semanas simuladas, conforme o enunciado. A reunião diária é registada no próprio dia no ficheiro da Sprint, com três linhas por membro: o que fez, o que fará e impedimentos. Planeamento, Revisão e Retrospectiva são eventos distintos; a Revisão e a Retrospectiva podem ocorrer na mesma sessão, mas ficam registadas em secções separadas. A Revisão inclui a demonstração ao coordenador de turno e o retorno recebido. As adaptações servem o calendário comprimido e não substituem o propósito de cada evento.

| Evento | Propósito | Quem participa | Máximo no Guia (sprint de 1 mês) | Duração escolhida (sprint de 4 dias) | O que sai do evento |
|---|---|---|---|---|---|
| Sprint | Conter todos os outros eventos e produzir um Incremento | Toda a equipa | 1 mês ou menos | 4 dias reais (2 semanas simuladas) | Incremento a funcionar |
| Planeamento | Definir porquê a Sprint é valiosa, o que se faz e como | Toda a equipa | 8 horas | 1 hora | Objectivo da Sprint e Lista da Sprint (issues) |
| Reunião diária | Inspeccionar o progresso para o Objectivo da Sprint e ajustar o plano | Developers (os três) | 15 minutos | 10 minutos, escrita no ficheiro da sprint | Plano para o dia seguinte e impedimentos |
| Revisão | Inspeccionar o Incremento com os intervenientes e adaptar a Lista do Produto | Equipa e coordenador de turno (o Product Owner representa-o se não houver retorno) | 4 horas | 30 minutos | Incremento demonstrado e Lista do Produto actualizada |
| Retrospectiva | Inspeccionar a forma de trabalhar e escolher uma melhoria | Toda a equipa | 3 horas | 30 minutos (na mesma sessão da Revisão, em secção separada) | Uma melhoria acordada |

**Justificação das durações.** Uma sprint de 4 dias é cerca de um sétimo e meio de uma sprint de um mês, por isso reduzimos os tempos máximos do Guia na mesma proporção e arredondámos: 8 h passam a 1 h, 4 h a 30 min e 3 h a 30 min. A reunião diária passa de 15 para 10 minutos e é escrita, porque o grupo tem três membros.

## Regras do quadro Kanban (actividade 5)

- O quadro é a fonte visível do estado das issues. Cada issue em trabalho tem responsável e Iteration da Sprint correspondente.
- O fluxo usa as colunas do GitHub Projects: **Backlog** (não iniciado), **Todo** (escolhido para a sprint actual), **In Progress** (em trabalho), **In Review** (pull request aberto à espera de revisão) e **Done** (concluído). O cartão muda de coluna quando o trabalho muda de estado.
- O limite de trabalho em curso é três cartões em «In Progress» (o quadro mostra o limite 3 e fica a vermelho quando é excedido). Escolhemos três porque o grupo tem três membros: um item em curso por pessoa. Antes de puxar trabalho novo, a equipa ajuda a concluir ou rever os cartões existentes.
- Cada alteração de código parte de uma `main` actualizada, usa um ramo por issue e abre um pull request com `Closes #n`. Um membro diferente revê o PR; sem aprovação de outra pessoa não há merge.
- Issues concluídas só passam a «Done» depois de satisfeitos os critérios de aceitação, aprovação de revisão e integração. O ramo do PR pode ser eliminado automaticamente após o merge.
- Dados de alunos, encarregados e funcionários usados no desenvolvimento e demonstração são sempre fictícios.

## Como combinamos Scrum e Kanban; ferramentas (actividade 7)

Usamos Scrum para orientar o trabalho por Objectivo do Produto e por Objectivo da Sprint, inspeccionar o Incremento e melhorar a forma de trabalhar a cada retrospectiva. Usamos Kanban para visualizar cada issue no fluxo, limitar o trabalho em curso e observar o tempo até à conclusão. A Sprint dá um horizonte e eventos de inspecção; o quadro Kanban mantém o fluxo visível todos os dias.

| Ferramenta | Uso no grupo |
|---|---|
| Git e GitHub | Histórico de código e documentos, ramos, pull requests, revisões e integração. |
| GitHub Projects | Lista do produto, iterações, responsáveis, estados do fluxo e limite de trabalho em curso. |
| WhatsApp | Enviar ao coordenador a demonstração curta e recolher o retorno, guardando o registo na Sprint. |
| Inteligência artificial | Apoio a explicações, rascunhos e código; os membros verificam respostas nas fontes indicadas e explicam individualmente o trabalho. |

## Desafio a vigiar

O início tardio do grupo comprimiu o calendário e reduziu o tempo disponível para desenvolver, testar e rever o produto. O trabalho decorre, por isso, em modo de recuperação: manter o limite de WIP, terminar e rever uma issue antes de abrir demasiadas frentes, registar diariamente o trabalho real e reservar tempo para a demonstração, testes e retrospectiva. As sprints anteriores sem evidência contemporânea devem ser assinaladas como lacuna, não preenchidas com reuniões reconstruídas como se tivessem acontecido.

## Regras de uso da IA (actividade 8)

- A IA é uma ferramenta de apoio (explicar conceitos, sugerir código, rever texto). Não substitui as fontes oficiais.
- Tudo o que a IA disser é verificado na fonte: Scrum Guide 2020, Kanban Guide, Kanban Guide for Scrum Teams e GitHub Docs.
- Código sugerido pela IA só entra no repositório depois de um membro o ler, executar e ser capaz de o explicar. O pull request indica quando houve apoio de IA.
- O relatório declara a ferramenta, a data e a finalidade de cada uso.
- Cada membro tem de conseguir explicar, sozinho, qualquer parte do código e do relatório.
- Issues, ramos, revisões e registos de sprint são feitos pelos membros e ficam no GitHub. A IA não reconstrói reuniões ou revisões como se fossem contemporâneas.
- **Verificação feita (Actividade 8):** a pergunta «Quais são os papéis do Scrum e os seus eventos?» recebeu uma resposta correcta no conteúdo, mas que usa «papéis», enquanto o Scrum Guide 2020 fala em *responsabilidades* (secção «Scrum Team»). Confirmámos também que a Sprint contém os outros quatro eventos (secção «Scrum Events»).

## Desvios em relação a este acordo (registo de 13/12/2026)

Este acordo descreve como queríamos trabalhar. Na prática, o grupo começou tarde e não o cumpriu em tudo:

- O repositório foi criado a 03/12. O quadro não foi mantido durante as sprints: as issues foram criadas e atribuídas às iterações no fim do projecto.
- O limite de três cartões em «In Progress» foi excedido (11 cartões a 13/12) porque o quadro só foi actualizado no fim.
- As reuniões diárias e as demonstrações ao coordenador não têm registo contemporâneo. Os ficheiros `sprints/sprint-N.md` assinalam essa lacuna e não a preenchem com reuniões reconstruídas.
- Os PRs #24 e #25 foram integrados sem revisão formal de outro membro, contra a regra acima. Os PRs #16, #17 e #19 têm aprovações sem comentário.
- A aplicação entrou na `main` num único PR (#24), a partir de uma pasta local.

**Melhorias para a próxima vez:** criar o repositório e o quadro no primeiro dia; mover os cartões no dia em que o trabalho muda de estado; escrever a reunião diária no próprio dia; escrever revisões com comentários concretos; criar a etiqueta `sprint-N` no fim de cada sprint.




## Novo ciclo de melhoria (20/12/2026 – 10/01/2027)

Na sequência da oportunidade dada pelo docente para repetir o ciclo de desenvolvimento aplicando Scrum e Kanban, o grupo inicia um segundo ciclo focado em melhorias no âmbito da Caderneta Digital, mantendo intacto o histórico anterior (`sprints/sprint-1.md` a `sprint-5.md`).

- **Janela:** 20/12/2026 a 10/01/2027 (22 dias reais em 5 sprints: 20–23/12, 24–27/12, 28–31/12, 01–05/01 e 06–10/01).
- **Registos das novas sprints:** `sprints/ciclo-2/sprint-N.md`.
- **Quadro Kanban:** novo quadro público no GitHub Projects com as vistas *Lista do produto* e *Sprint actual* e acesso de escrita para `judsonp`.
- **Regras reforçadas:** registo diário no próprio dia via PR, revisões de código com comentários concretos (`Closes #n`), respeito ao limite de WIP e etiqueta Git no fim de cada sprint.