# Caderneta Digital do Coordenador de Turno

Projecto integrador de Engenharia de Software I (ISPTEC), Lab #02: Scrum, Kanban, Git e GitHub.

| | |
|---|---|
| Grupo / turma | Grupo 13 · turma M3 |
| Membros | Faustino Miguel (n.º 20230749) · Edson Lourenço (n.º 20232243) · Dorivaldo Pinto (n.º 20232033) |
| Repositório | https://github.com/louredson/Caderneta-Digital |
| Quadro Kanban (GitHub Projects) | https://github.com/users/louredson/projects/1 |
| Aplicação publicada (opcional) | Não publicada |

Aplicação web responsiva (computador e telemóvel) para coordenadores de turno gerirem alunos, turmas, ocorrências escolares, medidas aplicadas e o histórico de cada aluno.
**Todos os dados incluídos são fictícios** (Lei n.º 22/11, Lei da Protecção de Dados Pessoais).

## Documentação do projecto

| Documento | Onde está |
|---|---|
| Acordo de trabalho do grupo (Scrum e Kanban) | [`processo.md`](processo.md) |
| Requisitos, histórias de utilizador e critérios de aceitação | [`docs/requisitos.md`](docs/requisitos.md) e as issues do GitHub |
| Diagrama de casos de uso | [`casos-de-uso.png`](casos-de-uso.png) |
| Modelo de dados | [`modelo-de-dados.png`](modelo-de-dados.png) (gerado a partir de `database/schema.sql`) |
| Protótipo da interface | Não foi produzido um protótipo separado; a interface implementada em `frontend/` (capturas no relatório) cumpre essa função |
| Registo das sprints | [`sprints/`](sprints/) (`sprint-1.md` a `sprint-5.md`, integrados no PR #21) |

## Estrutura

```
caderneta-digital/
├── backend/     API Express + TypeScript + MySQL: um controller e um ficheiro de rotas por módulo
├── frontend/    Interface React + Vite + Tailwind
├── database/    schema.sql (tabelas) e seeds.sql (dados fictícios)
├── docs/        diagramas e documentos
└── .github/     integração contínua (testes, acessibilidade e build) e modelo de pull request
```

## 1. Documentação técnica (instalar e executar localmente)

Requisitos: **Node.js 20.6 ou superior** e **MySQL ou MariaDB** (XAMPP ou Laragon servem). A aplicação funciona sem internet (não usa fontes nem scripts externos).

### Base de dados

Importe `database/schema.sql` e depois `database/seeds.sql`, por esta ordem.

- **phpMyAdmin (XAMPP):** separador *Importar* → escolher cada ficheiro.
- **Linha de comandos (cmd ou Linux/macOS):** `mysql -u root -p < database/schema.sql` e depois `mysql -u root -p < database/seeds.sql`.
- No **PowerShell** o `<` não funciona; use o phpMyAdmin ou o `cmd`.

> O `schema.sql` **apaga e recria** as tabelas da base `caderneta_digital`. Para recomeçar do zero, corra outra vez o `schema.sql` e depois o `seeds.sql`.

### Backend

```bash
cd backend
cp .env.example .env        # ajuste DB_PASSWORD e troque o JWT_SECRET
npm install
npm run dev                 # API em http://localhost:5000
```

### Frontend

```bash
cd frontend
cp .env.example .env        # VITE_API_URL (por defeito http://localhost:5000/api)
npm install
npm run dev                 # interface em http://localhost:5173
```

### Comandos úteis

| Comando | Para quê |
|---|---|
| `cd backend && npm test` | testes automáticos da API (não precisam de base de dados) |
| `cd backend && npm run build` | compilar o TypeScript |
| `cd frontend && npm run lint` | verificação automática de acessibilidade do código (jsx-a11y) |
| `cd frontend && npm run build` | build de produção da interface |

### Contas de teste

Palavra-passe de todas: `Caderneta2026!` (só para desenvolvimento; em produção, o administrador cria as contas reais).

| E-mail | Perfil |
|---|---|
| admin@escola.ao | Administrador |
| coordenador@escola.ao | Coordenador de turno |
| direcao@escola.ao | Direcção (só consulta) |

### Estado do produto

| Issue | Módulo | Estado |
|---|---|---|
| #1 | Estrutura do projecto e base de dados | Feito |
| #2 | Autenticação por palavra-passe (JWT) | Feito |
| #3 | Acesso por perfil | Feito |
| #4 | Turnos, cursos, classes e turmas | Feito |
| #5 | Registar e consultar alunos (criar, editar, desactivar) | Feito |
| #6 | Registar ocorrências | Feito |
| #7 | Vários alunos na mesma ocorrência | Feito |
| #8 | Testemunhas e intervenientes | Feito, como texto livre no registo da ocorrência |
| #9 | Medidas e acompanhamento do cumprimento | Feito |
| #10 | Histórico do aluno | Feito |
| #18 | Gestão de utilizadores (criar, perfil, suspender, repor palavra-passe) | Feito |
| #11 a #15 | Encarregados com ecrã próprio, contactos, reuniões, relatórios, notificações | Por fazer |

### Rotas da API

Todas em `/api`. Excepto o login, exigem `Authorization: Bearer <token>`.

| Método e rota | Quem pode |
|---|---|
| `POST /auth/login`, `GET /auth/me` | todos |
| `GET /turmas`, `/turmas/opcoes`, `/alunos`, `/alunos/:id`, `/ocorrencias`, `/ocorrencias/:id`, `/medidas` | todos os perfis |
| `POST /alunos`, `PATCH /alunos/:id`, `POST /ocorrencias`, `PATCH /ocorrencias/:id/estado`, `POST /medidas`, `PATCH /medidas/:id` | administrador, coordenador |
| `POST /turmas`, `PATCH /turmas/:id`, `GET/POST /utilizadores`, `PATCH /utilizadores/:id` | administrador |

### Decisões de segurança

- Palavras-passe guardadas com *hash* (bcrypt); o hash nunca sai da API.
- Sessão por JWT; o **perfil é lido da base de dados em cada pedido**, por isso suspender uma conta ou mudar um perfil tem efeito imediato.
- Resposta igual para e-mail inexistente, palavra-passe errada e conta suspensa, e limite de 10 tentativas de login por IP em 15 minutos.
- Consultas SQL sempre com parâmetros; ocorrência e ligações aos alunos gravadas numa transacção (ou grava tudo, ou nada).
- Os dados de entrada são validados no servidor (datas reais, tamanhos máximos, ids existentes) e os erros respondem 400, 403, 404 ou 409 com mensagem clara, nunca 500.

## 2. Manual do utilizador

1. **Entrar** com o e-mail e a palavra-passe fornecidos pelo administrador (não há registo público).
2. **Painel:** resumo das ocorrências, medidas por cumprir, alunos com reincidência e calendário do mês.
3. **Alunos e turmas:** pesquisar e filtrar; abrir o perfil de um aluno para ver o histórico de ocorrências e medidas.
4. **Nova ocorrência:** 5 passos (dados gerais, alunos envolvidos, intervenientes, descrição, revisão). Pode associar vários alunos.
5. **Medidas:** adicione medidas no detalhe da ocorrência e acompanhe o cumprimento (Pendente, Cumprida, Incumprida). Pode também alterar o estado da ocorrência (Nova, Em curso, Resolvida). A linha do tempo mostra o registo da ocorrência e as suas medidas.
6. **Turmas** (só administrador): criar e editar turmas; curso, turno e classe novos escrevem-se directamente.
7. **Utilizadores** (só administrador): criar contas, mudar perfis, suspender acessos e repor palavras-passe.
8. **Direcção:** só consulta; não vê botões de escrita.
9. **Teclado:** a ligação «Saltar para o conteúdo» aparece com a tecla Tab; a tecla Escape fecha os menus.

## 3. Relatório de testes

### Testes automáticos (reproduzíveis)

| Comando | O que verifica | Resultado (execução de 13/12/2026) |
|---|---|---|
| `cd backend && npm test` | Testes automatizados dos módulos e dos erros da API | 10 suites, **110 testes passaram** |
| `cd backend && npm run build` | Compilação TypeScript do backend | Compilou sem erros |
| `cd frontend && npm run lint` | Regras automáticas de acessibilidade no código (jsx-a11y) | Sem erros |
| `cd frontend && npm run build` | Compilação da interface | Compilou (aviso: ficheiro JS acima de 500 kB) |

Execução em ambiente limpo (`npm ci`, Node 22) a 13/12/2026, com apoio de IA (ver a declaração no fim). A integração contínua (`.github/workflows/ci.yml`) corre os mesmos comandos em cada pull request e passou nos PRs #24 e #25. Estes testes não substituem os testes manuais abaixo.

### Teste da API contra a base de dados real

**A registar antes da entrega:** importar `schema.sql` e `seeds.sql` numa instalação MariaDB local, testar login dos três perfis, registo de ocorrência com vários alunos, criação de medida, histórico e respostas de erro. O PR #25 corrigiu uma incompatibilidade com MariaDB (`JSON_ARRAYAGG` passou a `GROUP_CONCAT`). Resultado desta execução: [preencher]

### Casos para executar no navegador

Preencher a coluna «Obtido» ao testar (no computador e no telemóvel).

| Caso | Passos | Resultado esperado | Obtido |
|---|---|---|---|
| Login correcto | Entrar com `coordenador@escola.ao` | Abre o painel com o nome do utilizador | ☐ Passou ☐ Falhou — [preencher] |
| Login errado | Palavra-passe errada | Mensagem «E-mail ou palavra-passe incorrectos…» | ☐ Passou ☐ Falhou — [preencher] |
| Sessão exigida | Abrir `/alunos` sem sessão | Redirecciona para o login | ☐ Passou ☐ Falhou — [preencher] |
| Ocorrência com 2 alunos | Nova ocorrência, escolher 2 alunos | Aparece no histórico dos dois alunos | ☐ Passou ☐ Falhou — [preencher] |
| Medida | No detalhe da ocorrência, adicionar medida e marcar como cumprida | O estado muda e fica gravado ao recarregar | ☐ Passou ☐ Falhou — [preencher] |
| Direcção | Entrar com `direcao@escola.ao` | Não vê botões de criar, editar nem alterar estados | ☐ Passou ☐ Falhou — [preencher] |
| Administrador | Criar turma e utilizador | Aparecem nas listas; o novo utilizador consegue entrar | ☐ Passou ☐ Falhou — [preencher] |
| Telemóvel (largura 360 px) | Percorrer painel, alunos e ocorrências | Sem barra de deslocamento horizontal na página; tabelas deslocam-se dentro da própria caixa | ☐ Passou ☐ Falhou — [preencher] |

### Acessibilidade

O lint de acessibilidade está configurado na CI. A verificação manual da interface continua pendente:

A confirmar manualmente (marcar quando feito):

- [ ] Percorrer login, alunos e nova ocorrência só com o teclado (Tab, Enter, Escape).
- [ ] Ampliar a página a 200 % sem perder conteúdo.
- [ ] Experimentar com um leitor de ecrã (por exemplo, NVDA) o login e o formulário de ocorrência.

## Declaração de uso de inteligência artificial

**Ferramenta:** OpenAI ChatGPT/Codex. **Data:** 12/12/2026. **Finalidade nesta integração:** preparar a ligação da pasta local ao repositório, organizar os ficheiros de código num ramo e PR, corrigir referências do README e descrever com transparência o estado dos testes. O código já existia na pasta local antes deste PR; o histórico disponível não identifica quem escreveu ou adaptou cada módulo. O grupo deve confirmar essa autoria, rever o código e registar a contribuição de cada membro. Cada membro tem de conseguir explicar a parte que apresenta na defesa.

**Ferramenta:** Claude (Anthropic). **Data:** 13/12/2026. **Finalidade:** rever o repositório e a documentação, executar os testes automáticos e o build, regenerar o modelo de dados a partir de `docs/modelo-de-dados.dot`, completar `processo.md`, os ficheiros das sprints e este README, e redigir o relatório. O grupo é responsável por rever e verificar este conteúdo e por explicar individualmente o trabalho na defesa.
